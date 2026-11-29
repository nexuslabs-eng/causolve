import { beforeAll, describe, expect, it } from "vite-plus/test";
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

describe("GET /auth/session caching", () => {
  it("serves a repeat request from cache instead of re-querying the database", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    prismaMock.user.findUnique.mockClear();

    const first = await agent.get("/auth/session");
    expect(first.status).toBe(200);
    expect(prismaMock.user.findUnique).toHaveBeenCalledTimes(1);

    const second = await agent.get("/auth/session");
    expect(second.status).toBe(200);
    expect(prismaMock.user.findUnique).toHaveBeenCalledTimes(1); // still 1 - served from cache
    expect(second.body).toEqual(first.body);
  });

  it("reflects a profile update immediately instead of a stale cached value", async () => {
    const fakeUser = buildFakeUser({ passwordHash, fullName: "Before Update" });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    // Prime the cache with the pre-update name.
    const primed = await agent.get("/auth/session");
    expect(primed.body).toMatchObject({ user: { fullName: "Before Update" } });

    const updatedUser = { ...fakeUser, fullName: "After Update", memberships: [] };
    prismaMock.user.findUnique.mockResolvedValue(updatedUser);

    const patchResponse = await agent.patch("/auth/profile").send({ fullName: "After Update" });
    expect(patchResponse.status).toBe(200);

    const sessionResponse = await agent.get("/auth/session");
    const body = AuthSessionSchema.parse(sessionResponse.body);
    expect(body).toMatchObject({ user: { fullName: "After Update" } });
  });
});
