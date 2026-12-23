import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { createAdministratorAssignment } from "@/features/auth/api/administrator-assignment";
import { queryClient } from "@/lib/query-client";
import { accountDeletionEligibilityQueryKey } from "@/features/auth/queries/account-deletion-query-options";

export const useCreateAdministratorAssignment = () =>
  useMutation({
    mutationFn: createAdministratorAssignment,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: accountDeletionEligibilityQueryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: ["workspace", "members"],
        }),
      ]);

      toast.success("Administrator access added successfully.");
    },
  });
