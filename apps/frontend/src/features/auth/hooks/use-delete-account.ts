import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { queryClient } from "@/lib/query-client";

import {
  confirmAccountDeletion,
  createAccountDeletionRequest,
} from "@/features/auth/api/account-deletion";
import { authSessionQueryKey } from "@/features/auth/queries/auth-session-query-options";
import { signupCompletionQueryKey } from "@/features/auth/queries/signup-completion-query-options";

import { accountDeletionEligibilityQueryOptions } from "@/features/auth/queries/account-deletion-query-options";

export const useAccountDeletionEligibility = () =>
  useQuery(accountDeletionEligibilityQueryOptions());

export const useDeleteAccount = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async () => {
      await createAccountDeletionRequest({ acknowledgeDataLoss: true });

      return confirmAccountDeletion({ confirmation: "DELETE MY ACCOUNT" });
    },

    onSuccess: async () => {
      queryClient.setQueryData(authSessionQueryKey, {
        authenticated: false,
        oauthError: null,
      });

      queryClient.removeQueries({
        queryKey: signupCompletionQueryKey,
      });

      await navigate("/", {
        replace: true,
        flushSync: true,
      });
    },
  });
};
