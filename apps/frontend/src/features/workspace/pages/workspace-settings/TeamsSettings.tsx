import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TeamsList } from "@/features/workspace/components/TeamsList";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { useDeleteTeam, useTeams } from "@/features/workspace/hooks/use-teams";
import { isApiClientError } from "@/lib/api/api-client-error";
import {
  TeamsSettingsDialogs,
  type TeamsSettingsDialogsHandle,
} from "@/features/workspace/components/TeamsSettingsDialogs";

const TeamsSettings = () => {
  const [page, setPage] = useState(1);

  const [deletingTeamId, setDeletingTeamId] = useState<string | null>(null);
  const { data: session } = useAuthSession();
  const organizationId = session?.authenticated
    ? (session.activeWorkspace?.organizationId ?? "")
    : "";
  const teamsQuery = useTeams(organizationId, page);
  const deleteMutation = useDeleteTeam();

  const dialogsRef = useRef<TeamsSettingsDialogsHandle>(null);

  const openCreate = () => {
    dialogsRef.current?.openCreate();
  };

  const openEdit = (teamId: string) => {
    dialogsRef.current?.openEdit(teamId);
  };

  const handleDelete = (teamId: string) => {
    if (!organizationId || !window.confirm("Delete this team?")) return;
    setDeletingTeamId(teamId);
    deleteMutation.mutate(
      { organizationId, teamId },
      {
        onSuccess: () => {
          setDeletingTeamId(null);
          toast.success("Team deleted successfully.");
        },
        onError: (error: unknown) => {
          setDeletingTeamId(null);
          toast.error(isApiClientError(error) ? error.message : "Unable to delete the team.");
        },
      },
    );
  };

  const openMembers = (teamId: string) => {
    dialogsRef.current?.openMembers(teamId);
  };

  return (
    <div className="min-w-0">
      <header className="flex min-w-0 items-center justify-between gap-4 border-b border-border pb-5">
        <div className="min-w-0 flex-1">
          <h1 className="mt-2 text-2xl font-semibold text-foreground">Teams</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Organize workspace members into teams for operational work.
          </p>
        </div>

        {!!teamsQuery.data?.items.length && (
          <Button className="shrink-0" type="button" variant="brand" onClick={openCreate}>
            <Plus aria-hidden="true" />
            Create team
          </Button>
        )}
      </header>

      <section className="mt-6 min-w-0">
        <TeamsList
          data={teamsQuery.data}
          loading={teamsQuery.isPending}
          failed={teamsQuery.isError}
          page={page}
          onPageChange={setPage}
          onCreate={openCreate}
          onEdit={openEdit}
          onDelete={handleDelete}
          deletingTeamId={deletingTeamId}
          onManageMembers={openMembers}
          onRetry={() => void teamsQuery.refetch()}
          retrying={teamsQuery.isFetching}
        />
      </section>

      <TeamsSettingsDialogs
        ref={dialogsRef}
        organizationId={organizationId}
        teams={teamsQuery.data?.items ?? []}
      />
    </div>
  );
};

export { TeamsSettings };
