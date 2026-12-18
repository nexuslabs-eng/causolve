import { useState } from "react";
import { ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddAdministratorDialog } from "@/components/dialog/add-administrator-dialog";
import InviteMembersDialog from "@/components/dialog/invite-members";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useCreateAdministratorAssignment } from "@/features/auth/hooks/use-administrator-assignment";
import { MembersInvitations } from "@/features/workspace/components/MembersInvitations";
import { useMembersSettings } from "@/features/workspace/hooks/use-members-settings";
import { workspaceMembersQueryOptions } from "@/features/workspace/queries/team-members-query";
import { useQuery } from "@tanstack/react-query";

const MembersSettings = () => {
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);
  const [administratorInviteMode, setAdministratorInviteMode] = useState(false);

  const { data: session } = useAuthSession();
  const assignmentMutation = useCreateAdministratorAssignment();

  const organizationId = session?.authenticated
    ? (session.activeWorkspace?.organizationId ?? "")
    : "";

  const membersQuery = useQuery(workspaceMembersQueryOptions(organizationId));

  const isAdmin = session?.authenticated && session.membership?.role === "ADMIN";

  const {
    invitationsQuery,
    page,
    setPage,
    inviteDialogOpen,
    setInviteDialogOpen,
    workspaceName,
    openInviteDialog,
    sendInvitations,
    resendInvitation,
    revokeInvitation,
    sending,
    changingInvitation,
    activeInvitationAction,
  } = useMembersSettings();

  const openNewAdministratorInvitation = () => {
    setAdminDialogOpen(false);
    setAdministratorInviteMode(true);

    window.setTimeout(() => setInviteDialogOpen(true), 0);
  };

  const handleInviteDialogChange = (open: boolean) => {
    setInviteDialogOpen(open);

    if (!open) {
      setAdministratorInviteMode(false);
    }
  };

  return (
    <div className="@container min-w-0">
      <header className="flex flex-col min-w-0 gap-6 border-b pb-5 justify-between rounded-lg @[680px]:flex-row @[680px]:items-start">
        <div className="min-w-0 flex-1">
          <h1 className="mt-2 text-2xl font-semibold text-foreground">Members & roles</h1>

          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Manage workspace invitations and the roles assigned to invited members.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Button
            type="button"
            variant="brand"
            onClick={() => {
              setAdministratorInviteMode(false);
              openInviteDialog();
            }}
          >
            <UserPlus />
            Invite members
          </Button>
          {isAdmin && (
            <Button type="button" variant="outline" onClick={() => setAdminDialogOpen(true)}>
              <ShieldCheck />
              Add administrator
            </Button>
          )}
        </div>
      </header>

      <section className="mt-6 min-w-0">
        <MembersInvitations
          data={invitationsQuery.data}
          loading={invitationsQuery.isPending}
          failed={invitationsQuery.isError}
          page={page}
          onPageChange={setPage}
          onResend={resendInvitation}
          onRevoke={revokeInvitation}
          changingInvitation={changingInvitation}
          activeInvitationAction={activeInvitationAction}
          retrying={invitationsQuery.isFetching}
          onRetry={() => void invitationsQuery.refetch()}
        />
      </section>

      <InviteMembersDialog
        open={inviteDialogOpen}
        onOpenChange={handleInviteDialogChange}
        onSend={sendInvitations}
        sending={sending}
        workspaceName={workspaceName}
        initialRole={administratorInviteMode ? "ADMIN" : undefined}
        roleLocked={administratorInviteMode}
      />

      <AddAdministratorDialog
        open={adminDialogOpen}
        members={membersQuery.data?.items ?? []}
        loadingMembers={membersQuery.isPending}
        membersError={membersQuery.error}
        assigning={assignmentMutation.isPending}
        assignmentError={assignmentMutation.error}
        onOpenChange={setAdminDialogOpen}
        onRetryMembers={() => void membersQuery.refetch()}
        onInviteNewMember={openNewAdministratorInvitation}
        onSubmit={async (input) => {
          await assignmentMutation.mutateAsync(input);
          setAdminDialogOpen(false);
        }}
      />

      <AddAdministratorDialog
        open={adminDialogOpen}
        members={membersQuery.data?.items ?? []}
        loadingMembers={membersQuery.isPending}
        membersError={membersQuery.error}
        assigning={assignmentMutation.isPending}
        assignmentError={assignmentMutation.error}
        onOpenChange={setAdminDialogOpen}
        onRetryMembers={() => void membersQuery.refetch()}
        onSubmit={async (input) => {
          await assignmentMutation.mutateAsync(input);
          setAdminDialogOpen(false);
        }}
      />
    </div>
  );
};

export { MembersSettings };
