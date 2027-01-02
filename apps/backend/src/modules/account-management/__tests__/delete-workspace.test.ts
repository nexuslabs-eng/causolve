import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { DeleteWorkspaceResponseSchema } from "contracts";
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

const ENDPOINT = `/organizations/${MOCK_ORGANIZATION_ID}`;

describe("DELETE /organizations/:organizationId", () => {
  it("deletes the workspace when the confirmation matches the real name", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization({ name: "Acme Engineering" });

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.organization.findUnique.mockResolvedValue(fakeOrganization);
    prismaMock.organization.delete.mockResolvedValue(fakeOrganization);

    const response = await agent
      .delete(ENDPOINT)
      .send({ confirmation: "Acme Engineering", acknowledgeDataLoss: true });

    expect(response.status).toBe(200);
    const body = DeleteWorkspaceResponseSchema.parse(response.body);
    expect(body).toMatchObject({ deleted: true, organizationId: MOCK_ORGANIZATION_ID });
    expect(prismaMock.organization.delete).toHaveBeenCalledWith({
      where: { id: MOCK_ORGANIZATION_ID },
    });
  });

  it("rejects when the confirmation does not match the workspace name", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization({ name: "Acme Engineering" });

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.organization.findUnique.mockResolvedValue(fakeOrganization);

    const response = await agent
      .delete(ENDPOINT)
      .send({ confirmation: "Wrong Name", acknowledgeDataLoss: true });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: "WORKSPACE_DELETION_CONFIRMATION_REQUIRED" },
    });
    expect(prismaMock.organization.delete).not.toHaveBeenCalled();
  });

  it("rejects when the user's role is below ADMIN", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ENGINEER" }));

    const response = await agent
      .delete(ENDPOINT)
      .send({ confirmation: "Acme Engineering", acknowledgeDataLoss: true });

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
    expect(prismaMock.organization.delete).not.toHaveBeenCalled();
  });

  it("rejects when the user has no membership in this organization", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(null);

    const response = await agent
      .delete(ENDPOINT)
      .send({ confirmation: "Acme Engineering", acknowledgeDataLoss: true });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "ORGANIZATION_NOT_FOUND" } });
  });

  it("rejects a body without acknowledging data loss", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent.delete(ENDPOINT).send({ confirmation: "Acme Engineering" });

    expect(response.status).toBe(400);
    expect(prismaMock.organization.delete).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app)
      .delete(ENDPOINT)
      .send({ confirmation: "Acme Engineering", acknowledgeDataLoss: true });

    expect(response.status).toBe(401);
  });
});
