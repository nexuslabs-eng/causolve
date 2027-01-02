import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { WorkspaceDeletionEligibilitySchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import {
  buildFakeUser,
  buildFakeMembership,
  buildFakeOrganization,
  MOCK_ORGANIZATION_ID,
} from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

const ENDPOINT = `/organizations/${MOCK_ORGANIZATION_ID}/deletion-eligibility`;

describe("GET /organizations/:organizationId/deletion-eligibility", () => {
  it("returns the impact preview for an admin", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.organization.findUnique.mockResolvedValue(fakeOrganization);
    prismaMock.membership.count.mockResolvedValue(4);
    prismaMock.team.count.mockResolvedValue(2);
    prismaMock.incident.count.mockResolvedValue(10);
    prismaMock.investigation.count.mockResolvedValue(6);
    prismaMock.invitation.count.mockResolvedValue(1);

    const response = await agent.get(ENDPOINT);

    expect(response.status).toBe(200);
    const body = WorkspaceDeletionEligibilitySchema.parse(response.body);
    expect(body).toMatchObject({
      allowed: true,
      impact: {
        organizationId: MOCK_ORGANIZATION_ID,
        workspaceName: fakeOrganization.name,
        memberCount: 4,
        teamCount: 2,
        incidentCount: 10,
        investigationCount: 6,
        invitationCount: 1,
      },
    });
    expect(prismaMock.invitation.count).toHaveBeenCalledWith({
      where: {
        organizationId: MOCK_ORGANIZATION_ID,
        status: "PENDING",
        expiresAt: { gt: expect.any(Date) },
      },
    });
    expect(prismaMock.investigation.count).toHaveBeenCalledWith({
      where: { incident: { organizationId: MOCK_ORGANIZATION_ID } },
    });
  });

  it("rejects when the user's role is below ADMIN", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ENGINEER" }));

    const response = await agent.get(ENDPOINT);

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
    expect(prismaMock.organization.findUnique).not.toHaveBeenCalled();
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
