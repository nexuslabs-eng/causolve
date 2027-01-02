import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { AccountDeletionEligibilitySchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import { buildFakeUser, buildFakeOrganization } from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

describe("GET /account/deletion/eligibility", () => {
  it("allows deletion when the user has no workspace at all", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(null);

    const response = await agent.get("/account/deletion/eligibility");

    expect(response.status).toBe(200);
    const body = AccountDeletionEligibilitySchema.parse(response.body);
    expect(body).toMatchObject({
      allowed: true,
      requiresAdministratorAssignment: false,
      workspaces: [],
    });
  });

  it("allows deletion when the user is a non-admin member", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const membershipWithOrganization = {
      role: "ENGINEER" as const,
      organization: { id: fakeOrganization.id, name: fakeOrganization.name },
    };
    prismaMock.membership.findFirst.mockResolvedValue(membershipWithOrganization as never);
    prismaMock.membership.count.mockResolvedValue(1);

    const response = await agent.get("/account/deletion/eligibility");

    expect(response.status).toBe(200);
    const body = AccountDeletionEligibilitySchema.parse(response.body);
    expect(body).toMatchObject({ allowed: true, requiresAdministratorAssignment: false });
  });

  it("allows deletion when the user is an admin but not the only one", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const membershipWithOrganization = {
      role: "ADMIN" as const,
      organization: { id: fakeOrganization.id, name: fakeOrganization.name },
    };
    prismaMock.membership.findFirst.mockResolvedValue(membershipWithOrganization as never);
    prismaMock.membership.count.mockResolvedValue(2);

    const response = await agent.get("/account/deletion/eligibility");

    expect(response.status).toBe(200);
    const body = AccountDeletionEligibilitySchema.parse(response.body);
    expect(body).toMatchObject({ allowed: true, requiresAdministratorAssignment: false });
  });

  it("blocks deletion when the user is the sole admin of their workspace", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const membershipWithOrganization = {
      role: "ADMIN" as const,
      organization: { id: fakeOrganization.id, name: fakeOrganization.name },
    };
    prismaMock.membership.findFirst.mockResolvedValue(membershipWithOrganization as never);
    prismaMock.membership.count.mockResolvedValue(1);

    const response = await agent.get("/account/deletion/eligibility");

    expect(response.status).toBe(200);
    const body = AccountDeletionEligibilitySchema.parse(response.body);
    expect(body).toMatchObject({
      allowed: false,
      requiresAdministratorAssignment: true,
      workspaces: [
        {
          organizationId: fakeOrganization.id,
          currentRole: "ADMIN",
          activeAdminCount: 1,
          isSoleAdmin: true,
          requiresAdministratorAssignment: true,
        },
      ],
    });
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).get("/account/deletion/eligibility");

    expect(response.status).toBe(401);
  });
});
