import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { AiEvidenceSettingsSchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import {
  buildFakeUser,
  buildFakeMembership,
  buildFakeAiEvidenceSettings,
  MOCK_ORGANIZATION_ID,
} from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

const ENDPOINT = `/organizations/${MOCK_ORGANIZATION_ID}/ai-evidence-settings`;

const VALID_BODY = {
  aiAssistanceEnabled: false,
  humanApprovalRequired: true,
  externalEvidenceAllowed: true,
  evidenceRetentionDays: 180,
} as const;

describe("GET /organizations/:organizationId/ai-evidence-settings", () => {
  it("creates and returns the defaults for a workspace that's never touched these settings", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.aiEvidenceSettings.upsert.mockResolvedValue(buildFakeAiEvidenceSettings());

    const response = await agent.get(ENDPOINT);

    expect(response.status).toBe(200);
    const body = AiEvidenceSettingsSchema.parse(response.body);
    expect(body).toMatchObject({
      aiAssistanceEnabled: true,
      humanApprovalRequired: true,
      externalEvidenceAllowed: false,
      evidenceRetentionDays: 90,
    });
    expect(prismaMock.aiEvidenceSettings.upsert).toHaveBeenCalledWith({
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

describe("PATCH /organizations/:organizationId/ai-evidence-settings", () => {
  it("replaces the settings when the user is an admin", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.aiEvidenceSettings.upsert.mockResolvedValue(buildFakeAiEvidenceSettings(VALID_BODY));

    const response = await agent.patch(ENDPOINT).send(VALID_BODY);

    expect(response.status).toBe(200);
    const body = AiEvidenceSettingsSchema.parse(response.body);
    expect(body).toMatchObject(VALID_BODY);
    expect(prismaMock.aiEvidenceSettings.upsert).toHaveBeenCalledWith({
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
    expect(prismaMock.aiEvidenceSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects a malformed request body", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent.patch(ENDPOINT).send({ ...VALID_BODY, evidenceRetentionDays: 10 });

    expect(response.status).toBe(400);
    expect(prismaMock.aiEvidenceSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects an incomplete request body", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent.patch(ENDPOINT).send({ aiAssistanceEnabled: false });

    expect(response.status).toBe(400);
    expect(prismaMock.aiEvidenceSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).patch(ENDPOINT).send(VALID_BODY);

    expect(response.status).toBe(401);
  });
});
