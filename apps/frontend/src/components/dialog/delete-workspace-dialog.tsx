import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader, RefreshCw, Trash2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import type { WorkspaceDeletionEligibility } from "contracts/account-management/workspace-deletion.schema";
import { DeleteWorkspaceRequestSchema } from "contracts/account-management/workspace-deletion.schema";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getAccountManagementErrorMessage } from "@/lib/api/account-management-error-messages";

type DeleteWorkspaceDialogProps = {
  open: boolean;
  workspaceName: string;
  eligibility?: WorkspaceDeletionEligibility;
  loading: boolean;
  deleting: boolean;
  error: unknown;
  deletionError: unknown;
  onOpenChange: (open: boolean) => void;
  onRetry: () => void;
  onConfirm: (confirmation: string) => void;
};

type DeleteWorkspaceFormValues = {
  confirmation: string;
  acknowledgeDataLoss: boolean;
};

const DeleteWorkspaceFormSchema = z.object({
  confirmation: z.string().trim().min(1, "Enter the workspace name to continue."),
  acknowledgeDataLoss: z.boolean().refine((value) => value, {
    message: "Acknowledge the permanent data loss to continue.",
  }),
});

export const DeleteWorkspaceDialog = ({
  open,
  workspaceName,
  eligibility,
  loading,
  deleting,
  error,
  deletionError,
  onOpenChange,
  onRetry,
  onConfirm,
}: DeleteWorkspaceDialogProps) => {
  const form = useForm<DeleteWorkspaceFormValues>({
    resolver: zodResolver(DeleteWorkspaceFormSchema),
    mode: "onChange",
    defaultValues: {
      confirmation: "",
      acknowledgeDataLoss: false,
    },
  });

  const expectedConfirmation = workspaceName;
  const { control, handleSubmit, register, reset } = form;
  const { isValid } = form.formState;
  const confirmation = useWatch({ control, name: "confirmation" });
  const deletionErrorMessage = deletionError
    ? getAccountManagementErrorMessage(deletionError, "Unable to complete workspace deletion.")
    : null;

  useEffect(() => {
    if (open) {
      reset({ confirmation: "", acknowledgeDataLoss: false });
    }
  }, [open, reset]);

  const submit = handleSubmit((values) => {
    if (values.confirmation.trim() !== expectedConfirmation) return;

    const request = DeleteWorkspaceRequestSchema.parse({
      confirmation: values.confirmation,
      acknowledgeDataLoss: values.acknowledgeDataLoss,
    });

    onConfirm(request.confirmation);
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!loading && !deleting) onOpenChange(nextOpen);
      }}
    >
      <DialogPortal>
        <DialogBackdrop />

        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <DialogTitle>Delete {workspaceName}</DialogTitle>
            <DialogDescription>
              This permanently deletes the workspace and all of its associated data.
            </DialogDescription>

            <form onSubmit={submit}>
              {loading && (
                <div
                  className="mt-5 flex items-center gap-3 text-sm text-muted-foreground"
                  role="status"
                >
                  <Loader aria-hidden="true" className="size-4 animate-spin" />
                  Checking workspace deletion requirements
                </div>
              )}

              {!loading && (error || !eligibility) && (
                <div className="mt-5 space-y-4">
                  <p className="text-sm leading-relaxed text-destructive">
                    {getAccountManagementErrorMessage(
                      error,
                      "Unable to determine whether this workspace can be deleted.",
                    )}
                  </p>
                  <Button type="button" variant="subtle" onClick={onRetry}>
                    <RefreshCw aria-hidden="true" />
                    Try again
                  </Button>
                </div>
              )}

              {!loading && !error && eligibility && (
                <div className="mt-5 space-y-5">
                  <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-4">
                    <AlertTriangle
                      aria-hidden="true"
                      className="mt-0.5 size-5 shrink-0 text-destructive"
                    />
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      This cannot be undone. All members, teams, incidents, investigations, and
                      invitations will be removed.
                    </p>
                  </div>

                  {!eligibility.allowed && (
                    <p className="text-sm leading-relaxed text-destructive" role="alert">
                      Workspace deletion is currently unavailable.
                    </p>
                  )}

                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Members</dt>
                      <dd className="font-medium text-foreground">
                        {eligibility.impact.memberCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Teams</dt>
                      <dd className="font-medium text-foreground">
                        {eligibility.impact.teamCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Incidents</dt>
                      <dd className="font-medium text-foreground">
                        {eligibility.impact.incidentCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Investigations</dt>
                      <dd className="font-medium text-foreground">
                        {eligibility.impact.investigationCount}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Invitations</dt>
                      <dd className="font-medium text-foreground">
                        {eligibility.impact.invitationCount}
                      </dd>
                    </div>
                  </dl>

                  <label className="flex items-start gap-3 text-sm text-foreground">
                    <Controller
                      name="acknowledgeDataLoss"
                      control={control}
                      render={({ field }) => (
                        <Checkbox
                          checked={field.value}
                          onBlur={field.onBlur}
                          onCheckedChange={(value) => field.onChange(value === true)}
                          ref={field.ref}
                          className="cursor-pointer"
                        />
                      )}
                    />
                    <span>
                      I understand that this action permanently deletes the workspace data.
                    </span>
                  </label>

                  <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                    <p>
                      Type <span className="font-mono">{expectedConfirmation}</span> to confirm.
                    </p>

                    <Input
                      {...register("confirmation")}
                      placeholder={expectedConfirmation}
                      autoComplete="off"
                      spellCheck={false}
                      aria-label="Workspace name confirmation"
                      className="h-10 focus-visible:border-destructive focus-visible:ring-destructive/20"
                    />
                  </label>

                  {deletionErrorMessage && (
                    <p className="text-sm text-destructive" role="alert">
                      {deletionErrorMessage}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-6 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="subtle"
                  disabled={loading || deleting}
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={
                    eligibility?.allowed !== true ||
                    !isValid ||
                    confirmation?.trim() !== expectedConfirmation ||
                    deleting
                  }
                >
                  {deleting ? (
                    <>
                      <Loader aria-hidden="true" className="animate-spin" /> Deleting workspace
                    </>
                  ) : (
                    <>
                      <Trash2 aria-hidden="true" /> Delete workspace
                    </>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </div>
      </DialogPortal>
    </Dialog>
  );
};
