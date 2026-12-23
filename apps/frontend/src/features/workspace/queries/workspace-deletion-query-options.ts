import { queryOptions } from "@tanstack/react-query";

import { getWorkspaceDeletionEligibility } from "@/features/workspace/api/workspace-deletion";

export const workspaceDeletionEligibilityQueryKey = (organizationId: string) =>
  ["workspace", organizationId, "deletion", "eligibility"] as const;

export const workspaceDeletionEligibilityQueryOptions = (organizationId: string) =>
  queryOptions({
    queryKey: workspaceDeletionEligibilityQueryKey(organizationId),
    queryFn: () => getWorkspaceDeletionEligibility(organizationId),
    enabled: Boolean(organizationId),
    staleTime: 0,
    retry: false,
  });
