import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { NotificationPreferencesSchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import { buildFakeUser, buildFakeNotificationPreferences } from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

describe("GET /settings/notifications", () => {
  it("creates and returns the defaults for a user who's never touched these settings", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.notificationPreferences.upsert.mockResolvedValue(buildFakeNotificationPreferences());

    const response = await agent.get("/settings/notifications");

    expect(response.status).toBe(200);
    const body = NotificationPreferencesSchema.parse(response.body);
    expect(body).toMatchObject({
      emailNotifications: true,
      incidentAlerts: true,
      investigationUpdates: true,
      workspaceInvitations: true,
    });
    expect(prismaMock.notificationPreferences.upsert).toHaveBeenCalledWith({
      where: { userId: fakeUser.id },
      create: { userId: fakeUser.id },
      update: {},
    });
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).get("/settings/notifications");

    expect(response.status).toBe(401);
  });
});

describe("PATCH /settings/notifications", () => {
  it("updates only the provided fields, leaving the rest untouched", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const updated = buildFakeNotificationPreferences({ incidentAlerts: false });
    prismaMock.notificationPreferences.upsert.mockResolvedValue(updated);

    const response = await agent.patch("/settings/notifications").send({ incidentAlerts: false });

    expect(response.status).toBe(200);
    const body = NotificationPreferencesSchema.parse(response.body);
    expect(body).toMatchObject({
      incidentAlerts: false,
      emailNotifications: true,
      investigationUpdates: true,
      workspaceInvitations: true,
    });
    expect(prismaMock.notificationPreferences.upsert).toHaveBeenCalledWith({
      where: { userId: fakeUser.id },
      create: { userId: fakeUser.id, incidentAlerts: false },
      update: { incidentAlerts: false },
    });
  });

  it("rejects an empty body", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent.patch("/settings/notifications").send({});

    expect(response.status).toBe(400);
    expect(prismaMock.notificationPreferences.upsert).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app)
      .patch("/settings/notifications")
      .send({ incidentAlerts: false });

    expect(response.status).toBe(401);
  });
});
