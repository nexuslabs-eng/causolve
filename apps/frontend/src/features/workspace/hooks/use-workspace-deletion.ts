import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import type { DeleteWorkspaceRequest } from "contracts/account-management/workspace-deletion.schema";

import { deleteWorkspace } from "@/features/workspace/api/workspace-deletion";
import { workspaceDeletionEligibilityQueryOptions } from "@/features/workspace/queries/workspace-deletion-query-options";
import { authSessionQueryKey } from "@/features/auth/queries/auth-session-query-options";
import { queryClient } from "@/lib/query-client";

export const useWorkspaceDeletionEligibility = (organizationId: string) =>
  useQuery(workspaceDeletionEligibilityQueryOptions(organizationId));

export const useDeleteWorkspace = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({
      organizationId,
      input,
    }: {
      organizationId: string;
      input: DeleteWorkspaceRequest;
    }) => deleteWorkspace(organizationId, input),
    onSuccess: async () => {
      queryClient.setQueryData(authSessionQueryKey, {
        authenticated: false,
        oauthError: null,
      });
      queryClient.clear();

      await navigate("/", { replace: true, flushSync: true });
    },
  });
};
