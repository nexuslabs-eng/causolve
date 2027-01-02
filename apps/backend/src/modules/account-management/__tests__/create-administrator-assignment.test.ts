import { beforeAll, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { CreateAdministratorAssignmentResponseSchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import { buildFakeUser, buildFakeOrganization } from "../../../test/fixtures.js";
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

const CALLER_MEMBERSHIP_ID = "aaaaaaaa-1111-4111-8111-111111111111";
const TARGET_MEMBERSHIP_ID = "bbbbbbbb-2222-4222-8222-222222222222";

describe("POST /account/administrator-assignments", () => {
  it("promotes an existing member to admin and sends a notification email", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const callerMembership = {
      id: CALLER_MEMBERSHIP_ID,
      role: "ADMIN" as const,
      organizationId: fakeOrganization.id,
      organization: { name: fakeOrganization.name },
    };
    const targetMembership = {
      id: TARGET_MEMBERSHIP_ID,
      role: "ENGINEER" as const,
      user: {
        id: "cccccccc-3333-4333-8333-333333333333",
        fullName: "Target User",
        email: "target@example.com",
      },
    };
    prismaMock.membership.findFirst
      .mockResolvedValueOnce(callerMembership as never)
      .mockResolvedValueOnce(targetMembership as never);
    prismaMock.membership.update.mockResolvedValue(targetMembership as never);

    const response = await agent
      .post("/account/administrator-assignments")
      .send({ target: { membershipId: TARGET_MEMBERSHIP_ID } });

    expect(response.status).toBe(201);
    const body = CreateAdministratorAssignmentResponseSchema.parse(response.body);
    expect(body).toMatchObject({
      assigned: true,
      assignment: {
        membership: {
          membershipId: TARGET_MEMBERSHIP_ID,
          organizationId: fakeOrganization.id,
          role: "ADMIN",
        },
        member: {
          userId: "cccccccc-3333-4333-8333-333333333333",
          fullName: "Target User",
          email: "target@example.com",
          previousRole: "ENGINEER",
        },
      },
    });
    expect(prismaMock.membership.update).toHaveBeenCalledWith({
      where: { id: TARGET_MEMBERSHIP_ID },
      data: { role: "ADMIN" },
    });
    expect(sendEmailMock).toHaveBeenCalledWith(
      expect.objectContaining({ to: "target@example.com" }),
    );
  });

  it("still succeeds when the notification email fails to send", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const callerMembership = {
      id: CALLER_MEMBERSHIP_ID,
      role: "ADMIN" as const,
      organizationId: fakeOrganization.id,
      organization: { name: fakeOrganization.name },
    };
    const targetMembership = {
      id: TARGET_MEMBERSHIP_ID,
      role: "OBSERVER" as const,
      user: {
        id: "cccccccc-3333-4333-8333-333333333333",
        fullName: "Target User",
        email: "target@example.com",
      },
    };
    prismaMock.membership.findFirst
      .mockResolvedValueOnce(callerMembership as never)
      .mockResolvedValueOnce(targetMembership as never);
    prismaMock.membership.update.mockResolvedValue(targetMembership as never);
    sendEmailMock.mockRejectedValueOnce(new Error("SMTP down"));

    const response = await agent
      .post("/account/administrator-assignments")
      .send({ target: { membershipId: TARGET_MEMBERSHIP_ID } });

    expect(response.status).toBe(201);
  });

  it("rejects when the caller has no workspace", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(null);

    const response = await agent
      .post("/account/administrator-assignments")
      .send({ target: { membershipId: TARGET_MEMBERSHIP_ID } });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "WORKSPACE_NOT_FOUND" } });
  });

  it("rejects when the caller is not an admin", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const callerMembership = {
      id: CALLER_MEMBERSHIP_ID,
      role: "ENGINEER" as const,
      organizationId: fakeOrganization.id,
      organization: { name: fakeOrganization.name },
    };
    prismaMock.membership.findFirst.mockResolvedValue(callerMembership as never);

    const response = await agent
      .post("/account/administrator-assignments")
      .send({ target: { membershipId: TARGET_MEMBERSHIP_ID } });

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({
      error: { code: "ADMINISTRATOR_ASSIGNMENT_NOT_AUTHORIZED" },
    });
  });

  it("rejects assigning administrator access to yourself", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const callerMembership = {
      id: CALLER_MEMBERSHIP_ID,
      role: "ADMIN" as const,
      organizationId: fakeOrganization.id,
      organization: { name: fakeOrganization.name },
    };
    prismaMock.membership.findFirst.mockResolvedValue(callerMembership as never);

    const response = await agent
      .post("/account/administrator-assignments")
      .send({ target: { membershipId: CALLER_MEMBERSHIP_ID } });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: "TARGET_CANNOT_BE_CURRENT_ADMIN" } });
    expect(prismaMock.membership.update).not.toHaveBeenCalled();
  });

  it("rejects a target that isn't an active member of this workspace", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const callerMembership = {
      id: CALLER_MEMBERSHIP_ID,
      role: "ADMIN" as const,
      organizationId: fakeOrganization.id,
      organization: { name: fakeOrganization.name },
    };
    prismaMock.membership.findFirst
      .mockResolvedValueOnce(callerMembership as never)
      .mockResolvedValueOnce(null);

    const response = await agent
      .post("/account/administrator-assignments")
      .send({ target: { membershipId: TARGET_MEMBERSHIP_ID } });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "TARGET_NOT_ACTIVE_MEMBER" } });
  });

  it("rejects a target that is already an admin", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const callerMembership = {
      id: CALLER_MEMBERSHIP_ID,
      role: "ADMIN" as const,
      organizationId: fakeOrganization.id,
      organization: { name: fakeOrganization.name },
    };
    const targetMembership = {
      id: TARGET_MEMBERSHIP_ID,
      role: "ADMIN" as const,
      user: {
        id: "cccccccc-3333-4333-8333-333333333333",
        fullName: "Target User",
        email: "target@example.com",
      },
    };
    prismaMock.membership.findFirst
      .mockResolvedValueOnce(callerMembership as never)
      .mockResolvedValueOnce(targetMembership as never);

    const response = await agent
      .post("/account/administrator-assignments")
      .send({ target: { membershipId: TARGET_MEMBERSHIP_ID } });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: "TARGET_ALREADY_ADMIN" } });
    expect(prismaMock.membership.update).not.toHaveBeenCalled();
  });

  it("rejects a body missing the target membershipId", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent.post("/account/administrator-assignments").send({});

    expect(response.status).toBe(400);
    expect(prismaMock.membership.update).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app)
      .post("/account/administrator-assignments")
      .send({ target: { membershipId: TARGET_MEMBERSHIP_ID } });

    expect(response.status).toBe(401);
  });
});
