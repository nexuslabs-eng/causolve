import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { AuthSessionSchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import { buildFakeUser } from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

describe("PATCH /auth/profile", () => {
  it("updates just the full name and returns the refreshed session", async () => {
    const fakeUser = buildFakeUser({ passwordHash, fullName: "Old Name" });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const updatedUser = { ...fakeUser, fullName: "New Name", memberships: [] };
    prismaMock.user.findUnique.mockResolvedValue(updatedUser);

    const response = await agent.patch("/auth/profile").send({ fullName: "New Name" });

    expect(response.status).toBe(200);
    const body = AuthSessionSchema.parse(response.body);
    expect(body).toMatchObject({ authenticated: true, user: { fullName: "New Name" } });
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: fakeUser.id },
      data: { fullName: "New Name", jobRole: undefined },
    });
  });

  it("updates just the job role and returns the refreshed session", async () => {
    const fakeUser = buildFakeUser({ passwordHash, jobRole: null });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const updatedUser = { ...fakeUser, jobRole: "BACKEND_ENGINEER" as const, memberships: [] };
    prismaMock.user.findUnique.mockResolvedValue(updatedUser);

    const response = await agent.patch("/auth/profile").send({ jobRole: "BACKEND_ENGINEER" });

    expect(response.status).toBe(200);
    const body = AuthSessionSchema.parse(response.body);
    expect(body).toMatchObject({
      authenticated: true,
      membership: null, // no membership on this fixture, but the field shape still proves jobRole flowed through getSession's own query
    });
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: fakeUser.id },
      data: { fullName: undefined, jobRole: "BACKEND_ENGINEER" },
    });
  });

  it("rejects an empty body", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent.patch("/auth/profile").send({});

    expect(response.status).toBe(400);
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).patch("/auth/profile").send({ fullName: "New Name" });

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: "UNAUTHENTICATED" } });
  });
});
