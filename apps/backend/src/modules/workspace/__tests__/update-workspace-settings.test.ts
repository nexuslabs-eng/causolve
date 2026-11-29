import { beforeAll, describe, expect, it } from "vite-plus/test";
import request from "supertest";
import argon2 from "argon2";
import { Prisma } from "@causolve/database";
import { WorkspaceSettingsSchema } from "contracts";
import app from "../../../app.js";
import { prismaMock } from "../../../test/mocks/prisma.js";
import {
  buildFakeUser,
  buildFakeMembership,
  buildFakeOrganization,
} from "../../../test/fixtures.js";
import { loginAsFakeUser } from "../../../test/helpers.js";

const CORRECT_PASSWORD = "Causolve!123";
let passwordHash: string;

beforeAll(async () => {
  passwordHash = await argon2.hash(CORRECT_PASSWORD);
});

const VALID_BODY = {
  name: "NexusLabs Engineering",
  slug: "nexuslabs-engineering",
  teamSize: "SIX_TO_TWENTY",
} as const;

describe("PATCH /workspace/settings/general", () => {
  it("updates the active workspace when the user is an admin", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    const updatedOrganization = buildFakeOrganization(VALID_BODY);
    prismaMock.organization.update.mockResolvedValue(updatedOrganization);

    const response = await agent.patch("/workspace/settings/general").send(VALID_BODY);

    expect(response.status).toBe(200);
    const body = WorkspaceSettingsSchema.parse(response.body);
    expect(body).toMatchObject(VALID_BODY);
    expect(prismaMock.organization.update).toHaveBeenCalledWith({
      where: { id: updatedOrganization.id },
      data: VALID_BODY,
    });
  });

  it("reflects the rename immediately in the acting admin's own session instead of a stale cached value", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    const membership = buildFakeMembership({ role: "ADMIN" });
    prismaMock.membership.findFirst.mockResolvedValue(membership);

    // Prime the session cache with the pre-rename workspace.
    const staleOrganization = buildFakeOrganization({ name: "Old Name" });
    const userWithStaleOrganization = {
      ...fakeUser,
      memberships: [{ role: membership.role, organization: staleOrganization }],
    };
    prismaMock.user.findUnique.mockResolvedValue(userWithStaleOrganization);
    const primed = await agent.get("/auth/session");
    expect(primed.body).toMatchObject({ activeWorkspace: { name: "Old Name" } });

    const updatedOrganization = buildFakeOrganization(VALID_BODY);
    prismaMock.organization.update.mockResolvedValue(updatedOrganization);

    const patchResponse = await agent.patch("/workspace/settings/general").send(VALID_BODY);
    expect(patchResponse.status).toBe(200);

    // The database would now report the renamed org on any fresh read.
    const userWithUpdatedOrganization = {
      ...fakeUser,
      memberships: [{ role: membership.role, organization: updatedOrganization }],
    };
    prismaMock.user.findUnique.mockResolvedValue(userWithUpdatedOrganization);

    const sessionResponse = await agent.get("/auth/session");
    expect(sessionResponse.body).toMatchObject({
      activeWorkspace: { name: VALID_BODY.name, slug: VALID_BODY.slug },
    });
  });

  it("rejects when the user has no active workspace", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(null);

    const response = await agent.patch("/workspace/settings/general").send(VALID_BODY);

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: "ORGANIZATION_NOT_FOUND" } });
  });

  it("rejects when the user's role is below ADMIN", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ENGINEER" }));

    const response = await agent.patch("/workspace/settings/general").send(VALID_BODY);

    expect(response.status).toBe(403);
    expect(response.body).toMatchObject({ error: { code: "FORBIDDEN" } });
    expect(prismaMock.organization.update).not.toHaveBeenCalled();
  });

  it("rejects a slug already used by another organization", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));
    prismaMock.organization.update.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
        code: "P2002",
        clientVersion: "7.10.0",
        meta: { target: ["slug"] },
      }),
    );

    const response = await agent.patch("/workspace/settings/general").send(VALID_BODY);

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: "SLUG_TAKEN" } });
  });

  it("rejects a malformed request body", async () => {
    const fakeUser = buildFakeUser({ passwordHash });
    const agent = await loginAsFakeUser(app, fakeUser, CORRECT_PASSWORD);

    prismaMock.membership.findFirst.mockResolvedValue(buildFakeMembership({ role: "ADMIN" }));

    const response = await agent
      .patch("/workspace/settings/general")
      .send({ name: "", slug: "x", teamSize: "SIX_TO_TWENTY" });

    expect(response.status).toBe(400);
    expect(prismaMock.organization.update).not.toHaveBeenCalled();
  });

  it("rejects an unauthenticated request", async () => {
    const response = await request(app).patch("/workspace/settings/general").send(VALID_BODY);

    expect(response.status).toBe(401);
  });
});
