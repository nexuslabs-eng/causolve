import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { ConfirmAccountDeletionResponseSchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import { buildFakeUser, buildFakeOrganization } from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

const fakeDeletionRequest = {
  id: "ffffffff-1111-4111-8111-111111111111",
  userId: "ignored",
  status: "PENDING_CONFIRMATION" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("POST /account/deletion/confirm", () => {
  it("deletes the account and clears the session when eligible", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.accountDeletionRequest.findUnique.mockResolvedValue(fakeDeletionRequest);
    prismaMock.membership.findFirst.mockResolvedValue(null);
    prismaMock.user.delete.mockResolvedValue(fakeUser);

    const response = await agent
      .post("/account/deletion/confirm")
      .send({ confirmation: "DELETE MY ACCOUNT" });

    expect(response.status).toBe(200);
    const body = ConfirmAccountDeletionResponseSchema.parse(response.body);
    expect(body).toMatchObject({ deleted: true, loggedOut: true });
    expect(prismaMock.user.delete).toHaveBeenCalledWith({ where: { id: fakeUser.id } });

    const sessionResponse = await agent.get("/auth/session");
    expect(sessionResponse.body).toMatchObject({ authenticated: false });
  });

  it("rejects when no deletion request is pending", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.accountDeletionRequest.findUnique.mockResolvedValue(null);

    const response = await agent
      .post("/account/deletion/confirm")
      .send({ confirmation: "DELETE MY ACCOUNT" });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "ACCOUNT_DELETION_NOT_FOUND" } });
    expect(prismaMock.user.delete).not.toHaveBeenCalled();
  });

  it("rejects when the user became the sole admin after the request was created", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const membershipWithOrganization = {
      role: "ADMIN" as const,
      organization: { id: fakeOrganization.id, name: fakeOrganization.name },
    };
    prismaMock.accountDeletionRequest.findUnique.mockResolvedValue(fakeDeletionRequest);
    prismaMock.membership.findFirst.mockResolvedValue(membershipWithOrganization as never);
    prismaMock.membership.count.mockResolvedValue(1);

    const response = await agent
      .post("/account/deletion/confirm")
      .send({ confirmation: "DELETE MY ACCOUNT" });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: "ADMINISTRATOR_ASSIGNMENT_REQUIRED" } });
    expect(prismaMock.user.delete).not.toHaveBeenCalled();
  });

  it("rejects a body with the wrong confirmation phrase", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent
      .post("/account/deletion/confirm")
      .send({ confirmation: "delete my account" });

    expect(response.status).toBe(400);
    expect(prismaMock.accountDeletionRequest.findUnique).not.toHaveBeenCalled();
    expect(prismaMock.user.delete).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app)
      .post("/account/deletion/confirm")
      .send({ confirmation: "DELETE MY ACCOUNT" });

    expect(response.status).toBe(401);
  });
});
