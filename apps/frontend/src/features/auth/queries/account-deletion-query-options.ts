import { queryOptions } from "@tanstack/react-query";
import { getAccountDeletionEligibility } from "@/features/auth/api/account-deletion";

export const accountDeletionEligibilityQueryKey = ["account", "deletion", "eligibility"] as const;

export const accountDeletionEligibilityQueryOptions = () =>
  queryOptions({
    queryKey: accountDeletionEligibilityQueryKey,
    queryFn: getAccountDeletionEligibility,
    staleTime: 0,
    retry: false,
  });
