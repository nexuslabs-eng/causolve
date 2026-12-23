import type { Role } from "contracts/common/enums";
import type { WorkspaceMember } from "contracts/teams/team-members.schema";

import { MOCK_WORKSPACE_MEMBERS } from "@/mocks/fixtures/workspace-members";

let workspaceMembers: WorkspaceMember[] = MOCK_WORKSPACE_MEMBERS.map((member) => ({ ...member }));

export const resetMockWorkspaceMembers = () => {
  workspaceMembers = MOCK_WORKSPACE_MEMBERS.map((member) => ({ ...member }));
};

export const getMockWorkspaceMembers = (): WorkspaceMember[] => workspaceMembers;

export const getMockWorkspaceMember = (membershipId: string) =>
  workspaceMembers.find((member) => member.membershipId === membershipId);

export const updateMockWorkspaceMemberRole = (membershipId: string, role: Role) => {
  const member = getMockWorkspaceMember(membershipId);

  if (!member) {
    return null;
  }

  member.role = role;

  return member;
};
