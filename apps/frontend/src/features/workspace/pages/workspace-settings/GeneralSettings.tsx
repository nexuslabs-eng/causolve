import { useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DeleteWorkspaceDialog } from "@/components/dialog/delete-workspace-dialog";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import { GeneralSettingsForm } from "@/features/workspace/components/GeneralSettingsForm";
import { SettingsLoadError } from "@/features/workspace/components/SettingsLoadError";
import { SettingsPageLoading } from "@/features/workspace/components/SettingsPageLoading";
import {
  useDeleteWorkspace,
  useWorkspaceDeletionEligibility,
} from "@/features/workspace/hooks/use-workspace-deletion";

export const GeneralSettings = () => {
  const sessionQuery = useAuthSession();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const workspace = sessionQuery.data?.authenticated ? sessionQuery.data.activeWorkspace : null;
  const organizationId = workspace?.organizationId ?? "";
  const isAdmin =
    sessionQuery.data?.authenticated && sessionQuery.data.membership?.role === "ADMIN";
  const deletionEligibilityQuery = useWorkspaceDeletionEligibility(organizationId);
  const deleteWorkspaceMutation = useDeleteWorkspace();

  const sessionError = sessionQuery.error instanceof Error ? sessionQuery.error.message : undefined;

  const showSessionError =
    Boolean(sessionError) && !sessionQuery.isPending && !sessionQuery.isFetching;

  if (sessionQuery.isPending) {
    return (
      <SettingsPageLoading
        title="General"
        description="Manage the basic configuration for this workspace."
      />
    );
  }

  return (
    <div className="min-w-0">
      {showSessionError && sessionError && (
        <SettingsLoadError
          message="Workspace settings could not be loaded."
          reason={sessionError}
          retrying={sessionQuery.isFetching}
          onRetry={() => void sessionQuery.refetch()}
        />
      )}

      <GeneralSettingsForm settings={workspace} canEdit={Boolean(workspace) && !sessionError} />

      {isAdmin && workspace && (
        <section className="mt-10 rounded-lg border border-destructive/30 bg-destructive/5 p-5">
          <div className="flex flex-col justify-between gap-5 @[580px]/settings:flex-row @[580px]/settings:items-center">
            <div className="flex items-start gap-3">
              <Trash2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-destructive" />
              <div>
                <h2 className="font-medium text-foreground">Delete workspace</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Permanently remove this workspace and all of its associated data.
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="destructive"
              className="w-fit"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 aria-hidden="true" />
              Delete workspace
            </Button>
          </div>
        </section>
      )}

      {workspace && (
        <DeleteWorkspaceDialog
          open={deleteDialogOpen}
          workspaceName={workspace.name}
          eligibility={deletionEligibilityQuery.data}
          loading={deletionEligibilityQuery.isPending}
          deleting={deleteWorkspaceMutation.isPending}
          error={deletionEligibilityQuery.error}
          deletionError={deleteWorkspaceMutation.error}
          onOpenChange={setDeleteDialogOpen}
          onRetry={() => void deletionEligibilityQuery.refetch()}
          onConfirm={(confirmation) => {
            deleteWorkspaceMutation.mutate({
              organizationId,
              input: {
                confirmation,
                acknowledgeDataLoss: true,
              },
            });
          }}
        />
      )}
    </div>
  );
};
