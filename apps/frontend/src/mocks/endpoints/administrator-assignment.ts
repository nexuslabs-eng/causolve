import { http, HttpResponse } from "msw";

import {
  CreateAdministratorAssignmentRequestSchema,
  CreateAdministratorAssignmentResponseSchema,
  AdministratorAssignmentSchema,
} from "contracts/account-management/administrator-assignment.schema";

import { apiEndpoint } from "@/lib/api/api-config";
import { getAuthSession } from "@/mocks/auth-state";
import {
  getMockWorkspaceMember,
  updateMockWorkspaceMemberRole,
} from "@/mocks/state/workspace-members";
import { apiError } from "@/mocks/utils";

export const createAdministratorAssignment = http.post(
  apiEndpoint("/account/administrator-assignments"),
  async ({ request }) => {
    const session = getAuthSession();

    if (!session.authenticated) {
      return HttpResponse.json(apiError("UNAUTHENTICATED", "You must be signed in."), {
        status: 401,
      });
    }

    const workspace = session.activeWorkspace;
    const membership = session.membership;

    if (!workspace || !membership) {
      return HttpResponse.json(
        apiError("WORKSPACE_NOT_FOUND", "An active workspace is required."),
        { status: 404 },
      );
    }

    if (membership.role !== "ADMIN") {
      return HttpResponse.json(
        apiError(
          "ADMINISTRATOR_ASSIGNMENT_NOT_AUTHORIZED",
          "Only administrators can add another administrator.",
        ),
        { status: 403 },
      );
    }

    const result = CreateAdministratorAssignmentRequestSchema.safeParse(await request.json());

    if (!result.success) {
      return HttpResponse.json(
        apiError("ADMINISTRATOR_ASSIGNMENT_TARGET_INVALID", "Select a valid workspace member."),
        { status: 400 },
      );
    }

    const target = getMockWorkspaceMember(result.data.target.membershipId);

    if (!target) {
      return HttpResponse.json(
        apiError(
          "TARGET_NOT_ACTIVE_MEMBER",
          "The selected member is not active in this workspace.",
        ),
        { status: 404 },
      );
    }

    if (target.membershipId === membership.membershipId || target.email === session.user.email) {
      return HttpResponse.json(
        apiError(
          "TARGET_CANNOT_BE_CURRENT_ADMIN",
          "You cannot add administrator access to yourself.",
        ),
        { status: 409 },
      );
    }

    if (target.role === "ADMIN") {
      return HttpResponse.json(
        apiError("TARGET_ALREADY_ADMIN", "The selected member is already an administrator."),
        { status: 409 },
      );
    }

    const previousRole = target.role;

    const assignedMember = updateMockWorkspaceMemberRole(target.membershipId, "ADMIN");

    if (!assignedMember) {
      return HttpResponse.json(
        apiError(
          "TARGET_NOT_ACTIVE_MEMBER",
          "The selected member is no longer active in this workspace.",
        ),
        { status: 404 },
      );
    }

    const assignment = AdministratorAssignmentSchema.parse({
      membership: {
        membershipId: assignedMember.membershipId,
        organizationId: workspace.organizationId,
        role: "ADMIN",
      },
      member: {
        userId: assignedMember.userId,
        fullName: assignedMember.fullName,
        email: assignedMember.email,
        previousRole,
      },
    });

    return HttpResponse.json(
      CreateAdministratorAssignmentResponseSchema.parse({
        assigned: true,
        assignment,
      }),
      { status: 201 },
    );
  },
);
