import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { Prisma } from "@causolve/database";
import { CreateAccountDeletionRequestResponseSchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import { buildFakeUser, buildFakeOrganization } from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

const fakeDeletionRequest = {
  id: "ffffffff-1111-4111-8111-111111111111",
  userId: "ignored-in-response",
  status: "PENDING_CONFIRMATION" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("POST /account/deletion", () => {
  it("creates a pending deletion request when the user has no workspace", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(null);
    prismaMock.accountDeletionRequest.create.mockResolvedValue(fakeDeletionRequest);

    const response = await agent.post("/account/deletion").send({ acknowledgeDataLoss: true });

    expect(response.status).toBe(201);
    const body = CreateAccountDeletionRequestResponseSchema.parse(response.body);
    expect(body).toMatchObject({
      deletionRequest: {
        id: fakeDeletionRequest.id,
        scope: "PERSONAL_ACCOUNT",
        status: "PENDING_CONFIRMATION",
        requiresAdministratorAssignment: false,
        blockingOrganizationIds: [],
        completedAt: null,
      },
    });
  });

  it("creates a pending deletion request when the user is an admin but not the only one", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const membershipWithOrganization = {
      role: "ADMIN" as const,
      organization: { id: fakeOrganization.id, name: fakeOrganization.name },
    };
    prismaMock.membership.findFirst.mockResolvedValue(membershipWithOrganization as never);
    prismaMock.membership.count.mockResolvedValue(2);
    prismaMock.accountDeletionRequest.create.mockResolvedValue(fakeDeletionRequest);

    const response = await agent.post("/account/deletion").send({ acknowledgeDataLoss: true });

    expect(response.status).toBe(201);
  });

  it("rejects when the user is the sole admin of their workspace", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);
    const fakeOrganization = buildFakeOrganization();

    const membershipWithOrganization = {
      role: "ADMIN" as const,
      organization: { id: fakeOrganization.id, name: fakeOrganization.name },
    };
    prismaMock.membership.findFirst.mockResolvedValue(membershipWithOrganization as never);
    prismaMock.membership.count.mockResolvedValue(1);

    const response = await agent.post("/account/deletion").send({ acknowledgeDataLoss: true });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({
      error: { code: "ADMINISTRATOR_ASSIGNMENT_REQUIRED" },
    });
    expect(prismaMock.accountDeletionRequest.create).not.toHaveBeenCalled();
  });

  it("rejects when a deletion request is already pending", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(null);
    prismaMock.accountDeletionRequest.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
        code: "P2002",
        clientVersion: "test",
      }),
    );

    const response = await agent.post("/account/deletion").send({ acknowledgeDataLoss: true });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({
      error: { code: "ACCOUNT_DELETION_ALREADY_PENDING" },
    });
  });

  it("rejects a body missing acknowledgeDataLoss", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const response = await agent.post("/account/deletion").send({});

    expect(response.status).toBe(400);
    expect(prismaMock.accountDeletionRequest.create).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app)
      .post("/account/deletion")
      .send({ acknowledgeDataLoss: true });

    expect(response.status).toBe(401);
  });
});
