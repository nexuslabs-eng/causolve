import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { ServerUserPreferencesSchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import { buildFakeUser, buildFakeUserPreferences } from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

describe("GET /settings/preferences", () => {
  it("creates and returns the defaults for a user who's never touched these settings", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.userPreferences.upsert.mockResolvedValue(buildFakeUserPreferences());

    const response = await agent.get("/settings/preferences");

    expect(response.status).toBe(200);
    const body = ServerUserPreferencesSchema.parse(response.body);
    expect(body).toMatchObject({ timeZone: "Africa/Lagos", dateFormat: "DD_MM_YYYY" });
    expect(prismaMock.userPreferences.upsert).toHaveBeenCalledWith({
      where: { userId: fakeUser.id },
      create: { userId: fakeUser.id },
      update: {},
    });
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).get("/settings/preferences");

    expect(response.status).toBe(401);
  });
});

describe("PATCH /settings/preferences", () => {
  it("replaces both fields together", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const updated = buildFakeUserPreferences({
      timeZone: "America/New_York",
      dateFormat: "MM_DD_YYYY",
    });
    prismaMock.userPreferences.upsert.mockResolvedValue(updated);

    const response = await agent
      .patch("/settings/preferences")
      .send({ timeZone: "America/New_York", dateFormat: "MM_DD_YYYY" });

    expect(response.status).toBe(200);
    const body = ServerUserPreferencesSchema.parse(response.body);
    expect(body).toMatchObject({ timeZone: "America/New_York", dateFormat: "MM_DD_YYYY" });
    expect(prismaMock.userPreferences.upsert).toHaveBeenCalledWith({
      where: { userId: fakeUser.id },
      create: { userId: fakeUser.id, timeZone: "America/New_York", dateFormat: "MM_DD_YYYY" },
      update: { timeZone: "America/New_York", dateFormat: "MM_DD_YYYY" },
    });
  });

  it("rejects a request missing one of the required fields", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent
      .patch("/settings/preferences")
      .send({ timeZone: "America/New_York" });

    expect(response.status).toBe(400);
    expect(prismaMock.userPreferences.upsert).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app)
      .patch("/settings/preferences")
      .send({ timeZone: "Africa/Lagos", dateFormat: "DD_MM_YYYY" });

    expect(response.status).toBe(401);
  });
});
