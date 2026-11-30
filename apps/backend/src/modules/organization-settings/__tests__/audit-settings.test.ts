import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { AuditSettingsSchema, type AuditSettings } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import {
  buildFakeUser,
  buildFakeMembership,
  buildFakeAuditSettings,
  MOCK_ORGANIZATION_ID,
} from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

const ENDPOINT = `/organizations/${MOCK_ORGANIZATION_ID}/audit-settings`;

const VALID_BODY: AuditSettings = {
  retentionPeriodDays: 180,
  exportPermission: "ADMINS_AND_AUDITORS",
  eventCategories: ["MEMBERSHIP", "INCIDENTS"],
  complianceArchivalEnabled: true,
};

describe("GET /organizations/:organizationId/audit-settings", () => {
  it("creates and returns the defaults for a workspace that's never touched these settings", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.auditSettings.upsert.mockResolvedValue(buildFakeAuditSettings());

    const response = await agent.get(ENDPOINT);

    expect(response.status).toBe(200);
    const body = AuditSettingsSchema.parse(response.body);
    expect(body).toMatchObject({
      retentionPeriodDays: 365,
      exportPermission: "ADMINS_ONLY",
      eventCategories: [
        "MEMBERSHIP",
        "SETTINGS",
        "INTEGRATIONS",
        "INCIDENTS",
        "INVESTIGATIONS",
        "REMEDIATION",
      ],
      complianceArchivalEnabled: false,
    });
    expect(prismaMock.auditSettings.upsert).toHaveBeenCalledWith({
      where: { organizationId: MOCK_ORGANIZATION_ID },
      create: { organizationId: MOCK_ORGANIZATION_ID },
      update: {},
    });
  });

  it("rejects when the user has no membership in this organization", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(null);

    const response = await agent.get(ENDPOINT);

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "ORGANIZATION_NOT_FOUND" } });
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).get(ENDPOINT);

    expect(response.status).toBe(401);
  });
});

describe("PATCH /organizations/:organizationId/audit-settings", () => {
  it("replaces the settings when the user is an admin", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.auditSettings.upsert.mockResolvedValue(buildFakeAuditSettings(VALID_BODY));

    const response = await agent.patch(ENDPOINT).send(VALID_BODY);

    expect(response.status).toBe(200);
    const body = AuditSettingsSchema.parse(response.body);
    expect(body).toMatchObject(VALID_BODY);
    expect(prismaMock.auditSettings.upsert).toHaveBeenCalledWith({
      where: { organizationId: MOCK_ORGANIZATION_ID },
      create: { organizationId: MOCK_ORGANIZATION_ID, ...VALID_BODY },
      update: VALID_BODY,
    });
  });

  it("applies a second update instead of leaving the row unchanged", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.auditSettings.upsert.mockResolvedValue(buildFakeAuditSettings(VALID_BODY));

    await agent.patch(ENDPOINT).send(VALID_BODY);

    expect(prismaMock.auditSettings.upsert).toHaveBeenLastCalledWith({
      where: { organizationId: MOCK_ORGANIZATION_ID },
      create: { organizationId: MOCK_ORGANIZATION_ID, ...VALID_BODY },
      update: VALID_BODY,
    });
  });

  it("rejects when the user's role is below ADMIN", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ENGINEER" }));

    const response = await agent.patch(ENDPOINT).send(VALID_BODY);

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
    expect(prismaMock.auditSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects an invalid exportPermission value", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent
      .patch(ENDPOINT)
      .send({ ...VALID_BODY, exportPermission: "EVERYONE" });

    expect(response.status).toBe(400);
    expect(prismaMock.auditSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects an empty eventCategories array", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent.patch(ENDPOINT).send({ ...VALID_BODY, eventCategories: [] });

    expect(response.status).toBe(400);
    expect(prismaMock.auditSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects an incomplete request body", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent.patch(ENDPOINT).send({ retentionPeriodDays: 180 });

    expect(response.status).toBe(400);
    expect(prismaMock.auditSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).patch(ENDPOINT).send(VALID_BODY);

    expect(response.status).toBe(401);
  });
});
