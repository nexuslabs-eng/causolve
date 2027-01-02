import { forwardRef, useImperativeHandle, useState } from "react";
import { toast } from "sonner";
import type { Team } from "contracts/teams/team.schema";

import { TeamFormDialog } from "@/components/dialog/team-form";
import { TeamMembersDialog } from "@/components/dialog/team-members";
import { useCreateTeam, useUpdateTeam } from "@/features/workspace/hooks/use-teams";
import { isApiClientError } from "@/lib/api/api-client-error";

export type TeamsSettingsDialogsHandle = {
  openCreate: () => void;
  openEdit: (teamId: string) => void;
  openMembers: (teamId: string) => void;
};

type TeamsSettingsDialogsProps = {
  organizationId: string;
  teams: Team[];
};

export const TeamsSettingsDialogs = forwardRef<
  TeamsSettingsDialogsHandle,
  TeamsSettingsDialogsProps
>(({ organizationId, teams }, ref) => {
  const [formOpen, setFormOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team>();
  const [membersTeam, setMembersTeam] = useState<Team>();

  const createMutation = useCreateTeam();
  const updateMutation = useUpdateTeam();

  useImperativeHandle(ref, () => ({
    openCreate: () => {
      setEditingTeam(undefined);
      setFormOpen(true);
    },

    openEdit: (teamId: string) => {
      const team = teams.find((item) => item.id === teamId);

      if (!team) {
        return;
      }

      setEditingTeam(team);
      setFormOpen(true);
    },

    openMembers: (teamId: string) => {
      const team = teams.find((item) => item.id === teamId);

      if (!team) {
        return;
      }

      setMembersTeam(team);
      setMembersOpen(true);
    },
  }));

  const formError = createMutation.error ?? updateMutation.error;

  const errorMessage = formError
    ? isApiClientError(formError)
      ? formError.message
      : "Unable to save the team."
    : undefined;

  const handleSubmit = (values: { name: string }) => {
    if (!organizationId) {
      return;
    }

    const callbacks = {
      onSuccess: () => {
        setFormOpen(false);
        toast.success(editingTeam ? "Team renamed successfully." : "Team created successfully.");
      },
      onError: (error: unknown) => {
        toast.error(isApiClientError(error) ? error.message : "Unable to save the team.");
      },
    };

    if (editingTeam) {
      updateMutation.mutate(
        {
          organizationId,
          teamId: editingTeam.id,
          input: values,
        },
        callbacks,
      );
      return;
    }

    createMutation.mutate(
      {
        organizationId,
        input: values,
      },
      callbacks,
    );
  };

  return (
    <>
      <TeamFormDialog
        open={formOpen}
        team={editingTeam}
        saving={createMutation.isPending || updateMutation.isPending}
        error={errorMessage}
        onOpenChange={setFormOpen}
        onSubmit={handleSubmit}
      />

      <TeamMembersDialog
        open={membersOpen}
        organizationId={organizationId}
        team={membersTeam}
        onOpenChange={(open) => {
          setMembersOpen(open);

          if (!open) {
            setMembersTeam(undefined);
          }
        }}
      />
    </>
  );
});

TeamsSettingsDialogs.displayName = "TeamsSettingsDialogs";
