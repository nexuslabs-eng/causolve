// @vitest-environment node

import { describe, expect, it } from "vite-plus/test";
import { getAccountDeletionEligibility } from "@/features/auth/api/account-deletion";
import { createAdministratorAssignment } from "@/features/auth/api/administrator-assignment";
import { resetMockWorkspaceMembers } from "@/mocks/state/workspace-members";
import { setAuthSession } from "@/mocks/utils";

const organizationId = "17171717-1717-4717-8717-171717171717";
const adminMembershipId = "61616161-6161-4616-8616-616161616161";
const targetMembershipId = "18181818-1818-4818-8818-181818181818";

const setSession = (role: "ADMIN" | "ENGINEER") => {
  resetMockWorkspaceMembers();
  setAuthSession({
    authenticated: true,
    user: {
      id: "16161616-1616-4616-8616-161616161616",
      fullName: "Samuel Oso",
      email: "workspace.admin@example.com",
      emailVerified: true,
    },
    activeWorkspace: {
      organizationId,
      name: "Acme Engineering",
      slug: "acme-engineering",
      teamSize: "SIX_TO_TWENTY",
    },
    membership: {
      membershipId: adminMembershipId,
      role,
      jobRole: "SITE_RELIABILITY_ENGINEER",
    },
    onboarding: {
      status: "COMPLETED",
      nextStep: "COMPLETE",
      emailVerified: true,
      workspaceCreated: true,
      profileCompleted: true,
      completedAt: "2026-01-12T09:00:00.000Z",
    },
  });
};

describe("account-management flows", () => {
  it("blocks sole-admin deletion until another administrator is added", async () => {
    setSession("ADMIN");

    await expect(getAccountDeletionEligibility()).resolves.toMatchObject({
      allowed: false,
      requiresAdministratorAssignment: true,
      workspaces: [{ activeAdminCount: 1, isSoleAdmin: true }],
    });

    await expect(
      createAdministratorAssignment({
        target: { membershipId: targetMembershipId },
      }),
    ).resolves.toMatchObject({
      assigned: true,
      assignment: {
        member: {
          fullName: "Samuel Oso",
          previousRole: "INCIDENT_COMMANDER",
        },
      },
    });

    await expect(getAccountDeletionEligibility()).resolves.toMatchObject({
      allowed: true,
      requiresAdministratorAssignment: false,
      workspaces: [{ activeAdminCount: 2, isSoleAdmin: false }],
    });
  });

  it("rejects administrator assignment from non-administrators", async () => {
    setSession("ENGINEER");

    await expect(
      createAdministratorAssignment({
        target: { membershipId: targetMembershipId },
      }),
    ).rejects.toMatchObject({
      code: "ADMINISTRATOR_ASSIGNMENT_NOT_AUTHORIZED",
      status: 403,
    });
  });

  it("rejects assigning a member who is already an administrator", async () => {
    setSession("ADMIN");

    await createAdministratorAssignment({
      target: { membershipId: targetMembershipId },
    });

    await expect(
      createAdministratorAssignment({
        target: { membershipId: targetMembershipId },
      }),
    ).rejects.toMatchObject({
      code: "TARGET_ALREADY_ADMIN",
      status: 409,
    });
  });
});
