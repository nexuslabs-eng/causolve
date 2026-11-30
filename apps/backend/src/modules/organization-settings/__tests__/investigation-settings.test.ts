import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { InvestigationSettingsSchema, type InvestigationSettings } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import {
  buildFakeUser,
  buildFakeMembership,
  buildFakeInvestigationSettings,
  MOCK_ORGANIZATION_ID,
} from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

const ENDPOINT = `/organizations/${MOCK_ORGANIZATION_ID}/investigation-settings`;

// The request/response shape - evidenceCollectionTimeout nested, per the contract.
const VALID_BODY: InvestigationSettings = {
  autoStartInvestigations: false,
  evidenceCollectionTimeout: { value: 45, unit: "SECONDS" },
  maxEvidenceItems: 250,
  requireEvidenceAttribution: false,
};

// What that body becomes once flattened for Prisma's two separate columns.
const EXPECTED_UPSERT_DATA = {
  autoStartInvestigations: false,
  evidenceCollectionTimeoutValue: 45,
  evidenceCollectionTimeoutUnit: "SECONDS",
  maxEvidenceItems: 250,
  requireEvidenceAttribution: false,
} as const;

describe("GET /organizations/:organizationId/investigation-settings", () => {
  it("creates and returns the defaults for a workspace that's never touched these settings", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.investigationSettings.upsert.mockResolvedValue(buildFakeInvestigationSettings());

    const response = await agent.get(ENDPOINT);

    expect(response.status).toBe(200);
    const body = InvestigationSettingsSchema.parse(response.body);
    expect(body).toMatchObject({
      autoStartInvestigations: true,
      evidenceCollectionTimeout: { value: 15, unit: "MINUTES" },
      maxEvidenceItems: 100,
      requireEvidenceAttribution: true,
    });
    expect(prismaMock.investigationSettings.upsert).toHaveBeenCalledWith({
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

describe("PATCH /organizations/:organizationId/investigation-settings", () => {
  it("flattens the nested timeout into two columns and replaces the settings", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.investigationSettings.upsert.mockResolvedValue(
      buildFakeInvestigationSettings(EXPECTED_UPSERT_DATA),
    );

    const response = await agent.patch(ENDPOINT).send(VALID_BODY);

    expect(response.status).toBe(200);
    const body = InvestigationSettingsSchema.parse(response.body);
    expect(body).toMatchObject(VALID_BODY);
    expect(prismaMock.investigationSettings.upsert).toHaveBeenCalledWith({
      where: { organizationId: MOCK_ORGANIZATION_ID },
      create: { organizationId: MOCK_ORGANIZATION_ID, ...EXPECTED_UPSERT_DATA },
      update: EXPECTED_UPSERT_DATA,
    });
  });

  it("reassembles a MINUTES timeout correctly on round-trip", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.investigationSettings.upsert.mockResolvedValue(
      buildFakeInvestigationSettings({
        evidenceCollectionTimeoutValue: 30,
        evidenceCollectionTimeoutUnit: "MINUTES",
      }),
    );

    const response = await agent.patch(ENDPOINT).send({
      ...VALID_BODY,
      evidenceCollectionTimeout: { value: 30, unit: "MINUTES" },
    });

    expect(response.status).toBe(200);
    const body = InvestigationSettingsSchema.parse(response.body);
    expect(body.evidenceCollectionTimeout).toEqual({ value: 30, unit: "MINUTES" });
  });

  it("applies a second update instead of leaving the row unchanged", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.investigationSettings.upsert.mockResolvedValue(
      buildFakeInvestigationSettings(EXPECTED_UPSERT_DATA),
    );

    await agent.patch(ENDPOINT).send(VALID_BODY);

    expect(prismaMock.investigationSettings.upsert).toHaveBeenLastCalledWith({
      where: { organizationId: MOCK_ORGANIZATION_ID },
      create: { organizationId: MOCK_ORGANIZATION_ID, ...EXPECTED_UPSERT_DATA },
      update: EXPECTED_UPSERT_DATA,
    });
  });

  it("rejects when the user's role is below ADMIN", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ENGINEER" }));

    const response = await agent.patch(ENDPOINT).send(VALID_BODY);

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
    expect(prismaMock.investigationSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects a timeout value out of range for its unit", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent.patch(ENDPOINT).send({
      ...VALID_BODY,
      // SECONDS requires a minimum of 30.
      evidenceCollectionTimeout: { value: 10, unit: "SECONDS" },
    });

    expect(response.status).toBe(400);
    expect(prismaMock.investigationSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects an unknown timeout unit", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent.patch(ENDPOINT).send({
      ...VALID_BODY,
      evidenceCollectionTimeout: { value: 15, unit: "HOURS" },
    });

    expect(response.status).toBe(400);
    expect(prismaMock.investigationSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects an incomplete request body", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent.patch(ENDPOINT).send({ autoStartInvestigations: false });

    expect(response.status).toBe(400);
    expect(prismaMock.investigationSettings.upsert).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).patch(ENDPOINT).send(VALID_BODY);

    expect(response.status).toBe(401);
  });
});
