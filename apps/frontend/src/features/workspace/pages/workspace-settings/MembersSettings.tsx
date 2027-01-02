import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { MembersInvitations } from "@/features/workspace/components/MembersInvitations";
import { useMembersSettings } from "@/features/workspace/hooks/use-members-settings";
import { MembersSettingsActions } from "@/features/workspace/components/MembersSettingsActions";

const MembersSettings = () => {
  const { data: session } = useAuthSession();

  const organizationId = session?.authenticated
    ? (session.activeWorkspace?.organizationId ?? "")
    : "";

  const workspaceName = session?.authenticated
    ? (session.activeWorkspace?.organizationId ?? "")
    : "";

  const isAdmin = session?.authenticated && session.membership?.role === "ADMIN";

  const {
    invitationsQuery,
    page,
    setPage,
    workspaceName: invitationWorkspaceName,
    resendInvitation,
    revokeInvitation,
    changingInvitation,
    activeInvitationAction,
  } = useMembersSettings({ organizationId, workspaceName });

  return (
    <div className="@container min-w-0">
      <header className="flex flex-col min-w-0 gap-6 border-b pb-5 justify-between rounded-lg @[680px]:flex-row @[680px]:items-start">
        <div className="min-w-0 flex-1">
          <h1 className="mt-2 text-2xl font-semibold text-foreground">Invitations</h1>

          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Manage invitations sent to the members of this organization.
          </p>
        </div>

        <MembersSettingsActions
          organizationId={organizationId}
          workspaceName={invitationWorkspaceName}
          isAdmin={Boolean(isAdmin)}
        />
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
    </div>
  );
};

export { MembersSettings };
