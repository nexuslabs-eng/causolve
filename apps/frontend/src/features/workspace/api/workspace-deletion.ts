import {
  DeleteWorkspaceRequestSchema,
  DeleteWorkspaceResponseSchema,
  WorkspaceDeletionEligibilitySchema,
  type DeleteWorkspaceRequest,
  type DeleteWorkspaceResponse,
  type WorkspaceDeletionEligibility,
} from "contracts/account-management/workspace-deletion.schema";

import { axiosClient } from "@/lib/api/axios-client";

const workspaceDeletionEndpoint = (organizationId: string) =>
  `/organizations/${encodeURIComponent(organizationId)}`;

const workspaceDeletionEligibilityEndpoint = (organizationId: string) =>
  `${workspaceDeletionEndpoint(organizationId)}/deletion-eligibility`;

export const getWorkspaceDeletionEligibility = async (
  organizationId: string,
): Promise<WorkspaceDeletionEligibility> => {
  const response = await axiosClient.get<unknown, unknown>(
    workspaceDeletionEligibilityEndpoint(organizationId),
  );

  return WorkspaceDeletionEligibilitySchema.parse(response);
};

export const deleteWorkspace = async (
  organizationId: string,
  input: DeleteWorkspaceRequest,
): Promise<DeleteWorkspaceResponse> => {
  const response = await axiosClient.delete<unknown, unknown>(
    workspaceDeletionEndpoint(organizationId),
    { data: DeleteWorkspaceRequestSchema.parse(input) },
  );

  return DeleteWorkspaceResponseSchema.parse(response);
};
