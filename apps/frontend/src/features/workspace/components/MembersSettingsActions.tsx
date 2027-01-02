import { useState } from "react";
import { ShieldCheck, UserPlus } from "lucide-react";
import type { CreateInvitationRequest } from "contracts/invitations/create-invitation.schema";

import { AddAdministratorDialog } from "@/components/dialog/add-administrator-dialog";
import InviteMembersDialog from "@/components/dialog/invite-members";
import { Button } from "@/components/ui/button";
import { useCreateAdministratorAssignment } from "@/features/auth/hooks/use-administrator-assignment";
import { useSendWorkspaceInvitations } from "@/features/workspace/hooks/use-invitations";
import { workspaceMembersQueryOptions } from "@/features/workspace/queries/team-members-query";
import { useQuery } from "@tanstack/react-query";

type MembersSettingsActionsProps = {
  organizationId: string;
  workspaceName?: string;
  isAdmin: boolean;
};

export const MembersSettingsActions = ({
  organizationId,
  workspaceName,
  isAdmin,
}: MembersSettingsActionsProps) => {
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [administratorInviteMode, setAdministratorInviteMode] = useState(false);

  const membersQuery = useQuery(workspaceMembersQueryOptions(organizationId));
  const assignmentMutation = useCreateAdministratorAssignment();
  const invitationMutation = useSendWorkspaceInvitations();

  const openInviteDialog = () => {
    setAdministratorInviteMode(false);
    setInviteDialogOpen(true);
  };

  const openNewAdministratorInvitation = () => {
    setAdminDialogOpen(false);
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

  const sendInvitations = async (invitations: CreateInvitationRequest[]) => {
    if (!organizationId) {
      throw new Error("No active workspace was found.");
    }

    await invitationMutation.mutateAsync({
      organizationId,
      invitations,
    });
  };

  return (
    <>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button type="button" variant="brand" onClick={openInviteDialog}>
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

      <InviteMembersDialog
        open={inviteDialogOpen}
        onOpenChange={handleInviteDialogChange}
        onSend={sendInvitations}
        sending={invitationMutation.isPending}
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
    </>
  );
};
