import { beforeAll, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { Prisma } from "@causolve/database";
import {
  WorkspaceMemberListResponseSchema,
  AddTeamMemberResponseSchema,
  RemoveTeamMemberResponseSchema,
} from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import {
  buildFakeUser,
  buildFakeMembership,
  buildFakeTeam,
  buildFakeOrganization,
  MOCK_ORGANIZATION_ID,
  MOCK_TEAM_ID,
} from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const { sendEmailMock } = vi.hoisted(() => ({
  sendEmailMock: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("../../../infrastructure/email.service.js", () => ({
  sendEmail: sendEmailMock,
}));

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

beforeEach(() => {
  sendEmailMock.mockClear();
});

const TARGET_MEMBERSHIP_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const targetMembership = {
  id: TARGET_MEMBERSHIP_ID,
  role: "ENGINEER" as const,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  user: {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    fullName: "Jane Target",
    email: "jane.target@example.com",
    jobRole: "SOFTWARE_ENGINEER" as const,
  },
};

describe("GET /organizations/:organizationId/members", () => {
  it("lists workspace members", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.membership.findMany.mockResolvedValue([targetMembership] as never);
    prismaMock.membership.count.mockResolvedValue(1);

    const response = await agent.get(`/organizations/${MOCK_ORGANIZATION_ID}/members`);

    expect(response.status).toBe(200);
    const body = WorkspaceMemberListResponseSchema.parse(response.body);
    expect(body.items).toMatchObject([
      { membershipId: TARGET_MEMBERSHIP_ID, fullName: "Jane Target", role: "ENGINEER" },
    ]);
    expect(body).toMatchObject({ page: 1, limit: 10, totalCount: 1, totalPages: 1 });
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).get(`/organizations/${MOCK_ORGANIZATION_ID}/members`);

    expect(response.status).toBe(401);
  });
});

describe("GET /organizations/:organizationId/teams/:teamId/members", () => {
  it("lists the team's members", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ENGINEER" }));
    prismaMock.team.findFirst.mockResolvedValue(buildFakeTeam());
    prismaMock.teamMembership.findMany.mockResolvedValue([
      { membership: targetMembership } as never,
    ]);
    prismaMock.teamMembership.count.mockResolvedValue(1);

    const response = await agent.get(
      `/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members`,
    );

    expect(response.status).toBe(200);
    const body = WorkspaceMemberListResponseSchema.parse(response.body);
    expect(body.items).toMatchObject([
      { membershipId: TARGET_MEMBERSHIP_ID, fullName: "Jane Target" },
    ]);
  });

  it("rejects when the team doesn't exist", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ENGINEER" }));
    prismaMock.team.findFirst.mockResolvedValue(null);

    const response = await agent.get(
      `/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members`,
    );

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "TEAM_NOT_FOUND" } });
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).get(
      `/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members`,
    );

    expect(response.status).toBe(401);
  });
});

describe("POST /organizations/:organizationId/teams/:teamId/members", () => {
  const teamWithOrganization = {
    ...buildFakeTeam(),
    organization: buildFakeOrganization(),
  };

  it("adds the member to the team and sends a confirmation email", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst
      .mockResolvedValueOnce(buildFakeMembership({ role: "ADMIN" })) // requireOrganizationMembership
      .mockResolvedValueOnce(targetMembership as never); // the target member lookup
    prismaMock.team.findFirst.mockResolvedValue(teamWithOrganization);
    prismaMock.teamMembership.create.mockResolvedValue({} as never);

    const response = await agent
      .post(`/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members`)
      .send({ membershipId: TARGET_MEMBERSHIP_ID });

    expect(response.status).toBe(201);
    const body = AddTeamMemberResponseSchema.parse(response.body);
    expect(body).toMatchObject({
      added: true,
      member: { membershipId: TARGET_MEMBERSHIP_ID, fullName: "Jane Target" },
    });
    expect(prismaMock.teamMembership.create).toHaveBeenCalledWith({
      data: { teamId: MOCK_TEAM_ID, membershipId: TARGET_MEMBERSHIP_ID },
    });
    expect(sendEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({ to: "jane.target@example.com" }),
    );
  });

  it("rejects when the team doesn't exist", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.team.findFirst.mockResolvedValue(null);

    const response = await agent
      .post(`/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members`)
      .send({ membershipId: TARGET_MEMBERSHIP_ID });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "TEAM_NOT_FOUND" } });
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it("rejects a membershipId that belongs to a different organization", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst
      .mockResolvedValueOnce(buildFakeMembership({ role: "ADMIN" }))
      .mockResolvedValueOnce(null);
    prismaMock.team.findFirst.mockResolvedValue(teamWithOrganization);

    const response = await agent
      .post(`/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members`)
      .send({ membershipId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd" });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "WORKSPACE_MEMBER_NOT_FOUND" } });
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it("rejects a member who is already on the team", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst
      .mockResolvedValueOnce(buildFakeMembership({ role: "ADMIN" }))
      .mockResolvedValueOnce(targetMembership as never);
    prismaMock.team.findFirst.mockResolvedValue(teamWithOrganization);
    prismaMock.teamMembership.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
        code: "P2002",
        clientVersion: "7.10.0",
        meta: { target: ["teamId", "membershipId"] },
      }),
    );

    const response = await agent
      .post(`/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members`)
      .send({ membershipId: TARGET_MEMBERSHIP_ID });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: "TEAM_MEMBER_ALREADY_EXISTS" } });
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it("rejects when the caller's role is below ADMIN", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ENGINEER" }));

    const response = await agent
      .post(`/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members`)
      .send({ membershipId: TARGET_MEMBERSHIP_ID });

    expect(response.status).toBe(403);
    expect(prismaMock.teamMembership.create).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app)
      .post(`/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members`)
      .send({ membershipId: TARGET_MEMBERSHIP_ID });

    expect(response.status).toBe(401);
  });
});

describe("DELETE /organizations/:organizationId/teams/:teamId/members/:membershipId", () => {
  const teamWithOrganization = {
    ...buildFakeTeam(),
    organization: buildFakeOrganization(),
  };

  it("removes the member from the team and sends a notification email", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.team.findFirst.mockResolvedValue(teamWithOrganization);
    prismaMock.teamMembership.findUnique.mockResolvedValue({
      id: "team-membership-row-id",
      membership: { user: { fullName: "Jane Target", email: "jane.target@example.com" } },
    } as never);
    prismaMock.teamMembership.delete.mockResolvedValue({} as never);

    const response = await agent.delete(
      `/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members/${TARGET_MEMBERSHIP_ID}`,
    );

    expect(response.status).toBe(200);
    const body = RemoveTeamMemberResponseSchema.parse(response.body);
    expect(body).toMatchObject({ removed: true });
    expect(prismaMock.teamMembership.delete).toHaveBeenCalledWith({
      where: { id: "team-membership-row-id" },
    });
    expect(sendEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({ to: "jane.target@example.com" }),
    );
  });

  it("rejects when the team doesn't exist", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.team.findFirst.mockResolvedValue(null);

    const response = await agent.delete(
      `/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members/${TARGET_MEMBERSHIP_ID}`,
    );

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "TEAM_NOT_FOUND" } });
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it("rejects when the member isn't on this team", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.team.findFirst.mockResolvedValue(teamWithOrganization);
    prismaMock.teamMembership.findUnique.mockResolvedValue(null);

    const response = await agent.delete(
      `/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members/${TARGET_MEMBERSHIP_ID}`,
    );

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "TEAM_MEMBER_NOT_FOUND" } });
    expect(sendEmailMock).not.toHaveBeenCalled();
  });

  it("rejects when the caller's role is below ADMIN", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ENGINEER" }));

    const response = await agent.delete(
      `/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members/${TARGET_MEMBERSHIP_ID}`,
    );

    expect(response.status).toBe(403);
    expect(prismaMock.teamMembership.delete).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).delete(
      `/organizations/${MOCK_ORGANIZATION_ID}/teams/${MOCK_TEAM_ID}/members/${TARGET_MEMBERSHIP_ID}`,
    );

    expect(response.status).toBe(401);
  });
});
