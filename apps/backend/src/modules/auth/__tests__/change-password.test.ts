import { beforeAll, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { ChangePasswordResponseSchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import { buildFakeUser } from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";
import { destroyAllSessionsForUser } from "../../../infrastructure/session.js";

const { sendEmailMock } = vi.hoisted(() => ({
  sendEmailMock: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("../../../infrastructure/email.service.js", () => ({
  sendEmail: sendEmailMock,
}));

// destroyAllSessionsForUser is already replaced with a vi.fn() by the global
// session mock (src/test/mocks/session.ts) — vi.mocked() just gives it the
// right TypeScript type for assertions below.
const destroyAllSessionsForUserMock = vi.mocked(destroyAllSessionsForUser);

const CORRECT_PASSWORD = "Causolve!123";
const NEW_PASSWORD = "NewCausolve!456";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

beforeEach(() => {
  destroyAllSessionsForUserMock.mockClear();
  sendEmailMock.mockClear();
});

describe("POST /auth/change-password", () => {
  it("changes the password, keeps the caller logged in, signs out every other session, and emails a confirmation", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent.post("/auth/change-password").send({
      currentPassword: CORRECT_PASSWORD,
      newPassword: NEW_PASSWORD,
    });

    expect(response.status).toBe(200);
    const body = ChangePasswordResponseSchema.parse(response.body);
    expect(body).toMatchObject({ changed: true });

    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: fakeUser.id },
      data: { passwordHash: expect.any(String) },
    });
    const newHash = prismaMock.user.update.mock.calls[0]?.[0].data.passwordHash as string;
    expect(newHash).not.toBe(passwordHash);

    expect(destroyAllSessionsForUserMock).toHaveBeenCalledWith(fakeUser.id, expect.any(String));
    expect(sendEmailMock).toHaveBeenCalled();

    // The caller's own session must still work - only *other* sessions were destroyed.
    const sessionResponse = await agent.get("/auth/session");
    expect(sessionResponse.body).toMatchObject({ authenticated: true });
  });

  it("rejects an incorrect current password", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent.post("/auth/change-password").send({
      currentPassword: "TotallyWrong!123",
      newPassword: NEW_PASSWORD,
    });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: "CURRENT_PASSWORD_INVALID" } });
    expect(prismaMock.user.update).not.toHaveBeenCalled();
    expect(destroyAllSessionsForUserMock).not.toHaveBeenCalled();
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it("rejects a new password that matches the current one", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent.post("/auth/change-password").send({
      currentPassword: CORRECT_PASSWORD,
      newPassword: CORRECT_PASSWORD,
    });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: "NEW_PASSWORD_SAME_AS_CURRENT" } });
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it("rejects an OAuth-only account that has no password set", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    // Simulate this session's account having no password at all (signed up
    // via Google/GitHub) - there's no valid "current password" it could supply.
    const oauthOnlyUser = { ...fakeUser, passwordHash: null, memberships: [] };
    prismaMock.user.findUnique.mockResolvedValue(oauthOnlyUser);

    const response = await agent.post("/auth/change-password").send({
      currentPassword: CORRECT_PASSWORD,
      newPassword: NEW_PASSWORD,
    });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: "CURRENT_PASSWORD_INVALID" } });
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it("rejects a new password that doesn't satisfy the password policy", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent.post("/auth/change-password").send({
      currentPassword: CORRECT_PASSWORD,
      newPassword: "weak",
    });

    expect(response.status).toBe(400);
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).post("/auth/change-password").send({
      currentPassword: CORRECT_PASSWORD,
      newPassword: NEW_PASSWORD,
    });

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHENTICATED" } });
  });
});
