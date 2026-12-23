import {
  AddTeamMemberRequestSchema,
  AddTeamMemberResponseSchema,
  RemoveTeamMemberResponseSchema,
  WorkspaceMemberListResponseSchema,
  type WorkspaceMember,
} from "contracts/teams/team-members.schema";
import { http, HttpResponse } from "msw";

import { apiEndpoint } from "@/lib/api/api-config";
import { getAuthSession } from "@/mocks/auth-state";
import { getMockWorkspaceMember, getMockWorkspaceMembers } from "@/mocks/state/workspace-members";
import { apiError } from "@/mocks/utils";

const STORAGE_KEY = "causolve_mock_team_members";

type TeamMembershipRecord = {
  organizationId: string;
  teamId: string;
  membershipIds: string[];
};

const readRecords = (): TeamMembershipRecord[] => {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (record): record is TeamMembershipRecord =>
        typeof record === "object" &&
        record !== null &&
        typeof record.organizationId === "string" &&
        typeof record.teamId === "string" &&
        Array.isArray(record.membershipIds) &&
        record.membershipIds.every((id: unknown) => typeof id === "string"),
    );
  } catch {
    return [];
  }
};

const writeRecords = (records: TeamMembershipRecord[]) => {
  globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(records));
};

const requireWorkspace = (organizationId: string, adminOnly = false) => {
  const session = getAuthSession();

  if (!session.authenticated) {
    return HttpResponse.json(apiError("UNAUTHENTICATED", "You must be signed in."), {
      status: 401,
    });
  }

  if (session.activeWorkspace?.organizationId !== organizationId) {
    return HttpResponse.json(apiError("ORGANIZATION_NOT_FOUND", "Organization not found."), {
      status: 404,
    });
  }

  if (adminOnly && session.membership?.role !== "ADMIN") {
    return HttpResponse.json(apiError("FORBIDDEN", "Administrator access is required."), {
      status: 403,
    });
  }

  return null;
};

const getTeamMembershipIds = (organizationId: string, teamId: string) =>
  readRecords().find(
    (record) => record.organizationId === organizationId && record.teamId === teamId,
  )?.membershipIds ?? [];

const setTeamMembershipIds = (organizationId: string, teamId: string, membershipIds: string[]) => {
  const records = readRecords().filter(
    (record) => !(record.organizationId === organizationId && record.teamId === teamId),
  );

  writeRecords([
    ...records,
    {
      organizationId,
      teamId,
      membershipIds,
    },
  ]);
};

const listResponse = (items: WorkspaceMember[]) =>
  WorkspaceMemberListResponseSchema.parse({
    items,
    page: 1,
    limit: 100,
    totalCount: items.length,
    totalPages: items.length ? 1 : 0,
  });

export const listWorkspaceMembers = http.get(
  apiEndpoint("/organizations/:organizationId/members"),
  ({ params }) => {
    const organizationId = String(params.organizationId);
    const authenticationError = requireWorkspace(organizationId);

    if (authenticationError) {
      return authenticationError;
    }

    return HttpResponse.json(listResponse(getMockWorkspaceMembers()));
  },
);

export const listTeamMembers = http.get(
  apiEndpoint("/organizations/:organizationId/teams/:teamId/members"),
  ({ params }) => {
    const organizationId = String(params.organizationId);
    const teamId = String(params.teamId);
    const authenticationError = requireWorkspace(organizationId);

    if (authenticationError) {
      return authenticationError;
    }

    const membershipIds = new Set(getTeamMembershipIds(organizationId, teamId));

    const members = getMockWorkspaceMembers().filter((member) =>
      membershipIds.has(member.membershipId),
    );

    return HttpResponse.json(listResponse(members));
  },
);

export const addTeamMember = http.post(
  apiEndpoint("/organizations/:organizationId/teams/:teamId/members"),
  async ({ params, request }) => {
    const organizationId = String(params.organizationId);
    const teamId = String(params.teamId);
    const authenticationError = requireWorkspace(organizationId, true);

    if (authenticationError) {
      return authenticationError;
    }

    const result = AddTeamMemberRequestSchema.safeParse(await request.json());

    if (!result.success) {
      return HttpResponse.json(apiError("INVALID_REQUEST", "Select a valid workspace member."), {
        status: 400,
      });
    }

    const member = getMockWorkspaceMember(result.data.membershipId);

    if (!member) {
      return HttpResponse.json(apiError("MEMBERSHIP_NOT_FOUND", "Workspace member not found."), {
        status: 404,
      });
    }

    const membershipIds = getTeamMembershipIds(organizationId, teamId);

    if (membershipIds.includes(member.membershipId)) {
      return HttpResponse.json(
        apiError("TEAM_MEMBER_ALREADY_ADDED", "This member is already part of the team."),
        { status: 409 },
      );
    }

    setTeamMembershipIds(organizationId, teamId, [...membershipIds, member.membershipId]);

    return HttpResponse.json(
      AddTeamMemberResponseSchema.parse({
        added: true,
        member,
      }),
      { status: 201 },
    );
  },
);

export const removeTeamMember = http.delete(
  apiEndpoint("/organizations/:organizationId/teams/:teamId/members/:membershipId"),
  ({ params }) => {
    const organizationId = String(params.organizationId);
    const teamId = String(params.teamId);
    const membershipId = String(params.membershipId);
    const authenticationError = requireWorkspace(organizationId, true);

    if (authenticationError) {
      return authenticationError;
    }

    const membershipIds = getTeamMembershipIds(organizationId, teamId);

    if (!membershipIds.includes(membershipId)) {
      return HttpResponse.json(apiError("TEAM_MEMBER_NOT_FOUND", "Team member not found."), {
        status: 404,
      });
    }

    setTeamMembershipIds(
      organizationId,
      teamId,
      membershipIds.filter((id) => id !== membershipId),
    );

    return HttpResponse.json(RemoveTeamMemberResponseSchema.parse({ removed: true }));
  },
);
