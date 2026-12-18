import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ShieldCheck, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AddAdministratorDialog } from "@/components/dialog/add-administrator-dialog";
import { DeleteAccountDialog } from "@/components/dialog/delete-account-dialog";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useCreateAdministratorAssignment } from "@/features/auth/hooks/use-administrator-assignment";
import {
  useAccountDeletionEligibility,
  useDeleteAccount,
} from "@/features/auth/hooks/use-delete-account";
import { useAccountOwnershipStore } from "@/features/auth/stores/account-ownership-store";
import { PasswordForm } from "@/features/workspace/components/PasswordForm";
import { workspaceMembersQueryOptions } from "@/features/workspace/queries/team-members-query";
import { useState } from "react";
import { useMembersSettings } from "@/features/workspace/hooks/use-members-settings";
import InviteMembersDialog from "@/components/dialog/invite-members";

export const SecuritySettings = () => {
  const { data: session } = useAuthSession();

  const [administratorInviteMode, setAdministratorInviteMode] = useState(false);

  const { inviteDialogOpen, setInviteDialogOpen, workspaceName, sendInvitations, sending } =
    useMembersSettings();

  const deleteDialogOpen = useAccountOwnershipStore((state) => state.deleteDialogOpen);
  const administratorDialogOpen = useAccountOwnershipStore(
    (state) => state.administratorDialogOpen,
  );
  const openDeleteDialog = useAccountOwnershipStore((state) => state.openDeleteDialog);
  const closeDeleteDialog = useAccountOwnershipStore((state) => state.closeDeleteDialog);
  const openAdministratorDialog = useAccountOwnershipStore(
    (state) => state.openAdministratorDialog,
  );
  const closeAdministratorDialog = useAccountOwnershipStore(
    (state) => state.closeAdministratorDialog,
  );

  const {
    data: eligibility,
    error: eligibilityError,
    isLoading: eligibilityLoading,
    refetch: refetchEligibility,
  } = useAccountDeletionEligibility();

  const assignmentMutation = useCreateAdministratorAssignment();
  const deleteAccountMutation = useDeleteAccount();

  const user = session?.authenticated ? session.user : undefined;

  const organizationId = session?.authenticated
    ? (session.activeWorkspace?.organizationId ?? "")
    : "";

  const membersQuery = useQuery(workspaceMembersQueryOptions(organizationId));

  const openAdministratorAssignment = () => {
    assignmentMutation.reset();
    openAdministratorDialog();
  };

  const submitAdministratorAssignment = async (
    input: Parameters<typeof assignmentMutation.mutateAsync>[0],
  ) => {
    await assignmentMutation.mutateAsync(input);
    closeAdministratorDialog();
  };

  const openNewAdministratorInvitation = () => {
    closeAdministratorDialog();
    setAdministratorInviteMode(true);

    window.setTimeout(() => {
      setInviteDialogOpen(true);
    }, 0);
  };

  const handleInviteDialogChange = (open: boolean) => {
    setInviteDialogOpen(open);

    if (!open) {
      setAdministratorInviteMode(false);
    }
  };

  return (
    <div className="@container/security">
      <header className="border-b border-border pb-6">
        <h1 className="mt-2 text-2xl font-semibold text-foreground">Account & security</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Manage your account security and authentication settings.
        </p>
      </header>

      <section className="mt-8 border-b border-border pb-6">
        <div className="flex items-start gap-3">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />

          <div>
            <h2 className="font-medium text-foreground">Email verification</h2>

            <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>

            <div className="mt-3 flex items-center gap-2 text-sm">
              <CheckCircle2 aria-hidden="true" className="size-4 text-emerald-500" />

              <span className="text-emerald-500">
                {user?.emailVerified ? "Verified" : "Not verified"}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border py-8">
        <div>
          <h2 className="font-medium text-foreground">Change password</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Use a strong password that you do not use elsewhere.
          </p>
        </div>

        <PasswordForm />
      </section>

      <section className="mt-8 flex flex-col justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-5 @[580px]/security:flex-row @[580px]/security:items-center">
        <div className="flex items-start gap-3">
          <Trash2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />

          <div className="min-w-0 flex-1">
            <h2 className="font-medium text-foreground">Delete account</h2>

            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Permanently delete your account and its associated data.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="destructive"
          className="mt-4 w-fit @[580px]/security:mt-0"
          disabled={!user}
          onClick={openDeleteDialog}
        >
          <Trash2 aria-hidden="true" />
          Delete account
        </Button>
      </section>

      <DeleteAccountDialog
        open={deleteDialogOpen}
        eligibility={eligibility}
        loading={eligibilityLoading}
        deleting={deleteAccountMutation.isPending}
        error={eligibilityError}
        deletionError={deleteAccountMutation.error}
        onOpenChange={(open) => {
          if (open) {
            openDeleteDialog();
          } else {
            closeDeleteDialog();
          }
        }}
        onRetry={() => {
          void refetchEligibility();
        }}
        onAddAdministrator={openAdministratorAssignment}
        onDelete={() => deleteAccountMutation.mutate()}
      />

      <AddAdministratorDialog
        open={administratorDialogOpen}
        members={membersQuery.data?.items ?? []}
        loadingMembers={membersQuery.isPending}
        membersError={membersQuery.error}
        assigning={assignmentMutation.isPending}
        assignmentError={assignmentMutation.error}
        onOpenChange={(open) => {
          if (open) {
            openAdministratorDialog();
          } else {
            closeAdministratorDialog();
          }
        }}
        onRetryMembers={() => {
          void membersQuery.refetch();
        }}
        onSubmit={submitAdministratorAssignment}
        onInviteNewMember={openNewAdministratorInvitation}
      />

      <InviteMembersDialog
        open={inviteDialogOpen}
        onOpenChange={handleInviteDialogChange}
        onSend={sendInvitations}
        sending={sending}
        workspaceName={workspaceName}
        initialRole={administratorInviteMode ? "ADMIN" : undefined}
        roleLocked={administratorInviteMode}
      />
    </div>
  );
};
