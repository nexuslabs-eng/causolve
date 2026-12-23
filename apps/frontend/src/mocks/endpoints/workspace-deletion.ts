import {
  DeleteWorkspaceRequestSchema,
  DeleteWorkspaceResponseSchema,
  WorkspaceDeletionEligibilitySchema,
} from "contracts/account-management/workspace-deletion.schema";
import { http, HttpResponse } from "msw";

import { apiEndpoint } from "@/lib/api/api-config";
import { getAuthSession, clearMockSession } from "@/mocks/auth-state";
import { getMockWorkspaceMembers } from "@/mocks/state/workspace-members";
import { apiError } from "@/mocks/utils";

const requireAdminWorkspace = (organizationId: string) => {
  const session = getAuthSession();

  if (!session.authenticated) {
    return HttpResponse.json(apiError("UNAUTHENTICATED", "You must be signed in."), {
      status: 401,
    });
  }

  if (
    session.activeWorkspace?.organizationId !== organizationId ||
    session.membership?.role !== "ADMIN"
  ) {
    return HttpResponse.json(apiError("FORBIDDEN", "Administrator access is required."), {
      status: 403,
    });
  }

  return null;
};

const getImpact = (organizationId: string) => {
  const session = getAuthSession();
  let teamCount = 0;
  let invitationCount = 0;

  try {
    const teams = JSON.parse(globalThis.localStorage?.getItem("causolve_mock_teams") ?? "[]");
    teamCount = Array.isArray(teams)
      ? teams.filter((team) => team?.organizationId === organizationId).length
      : 0;

    const invitations = JSON.parse(
      globalThis.localStorage?.getItem("causolve_mock_invitations") ?? "[]",
    );
    invitationCount = Array.isArray(invitations) ? invitations.length : 0;
  } catch {
    teamCount = 0;
    invitationCount = 0;
  }

  return {
    organizationId,
    workspaceName: session.authenticated
      ? (session.activeWorkspace?.name ?? "Workspace")
      : "Workspace",
    memberCount: getMockWorkspaceMembers().length,
    teamCount,
    incidentCount: 0,
    investigationCount: 0,
    invitationCount,
  };
};

export const getWorkspaceDeletionEligibility = http.get(
  apiEndpoint("/organizations/:organizationId/deletion-eligibility"),
  ({ params }) => {
    const organizationId = String(params.organizationId);
    const error = requireAdminWorkspace(organizationId);
    if (error) return error;

    const impact = getImpact(organizationId);
    return HttpResponse.json(WorkspaceDeletionEligibilitySchema.parse({ allowed: true, impact }));
  },
);

export const deleteWorkspace = http.delete(
  apiEndpoint("/organizations/:organizationId"),
  async ({ params, request }) => {
    const organizationId = String(params.organizationId);
    const error = requireAdminWorkspace(organizationId);
    if (error) return error;

    const result = DeleteWorkspaceRequestSchema.safeParse(await request.json());
    if (!result.success) {
      return HttpResponse.json(
        apiError("INVALID_REQUEST", "Workspace deletion confirmation is invalid."),
        { status: 400 },
      );
    }

    const session = getAuthSession();
    if (
      !session.authenticated ||
      !session.activeWorkspace ||
      result.data.confirmation !== session.activeWorkspace.name
    ) {
      return HttpResponse.json(
        apiError("INVALID_REQUEST", "Workspace name confirmation does not match."),
        { status: 400 },
      );
    }

    const response = DeleteWorkspaceResponseSchema.parse({
      deleted: true,
      organizationId,
      deletedAt: new Date().toISOString(),
    });

    globalThis.localStorage?.removeItem("causolve_mock_teams");
    globalThis.localStorage?.removeItem("causolve_mock_team_members");
    globalThis.localStorage?.removeItem("causolve_mock_invitations");
    clearMockSession();

    return HttpResponse.json(response);
  },
);
