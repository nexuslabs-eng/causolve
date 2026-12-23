import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import type { AccountDeletionEligibility } from "contracts/account-management/account-deletion.schema";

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

interface DeleteAccountDialogProps {
  open: boolean;
  eligibility?: AccountDeletionEligibility;
  loading: boolean;
  deleting: boolean;
  error: unknown;
  deletionError: unknown;
  onOpenChange: (open: boolean) => void;
  onRetry: () => void;
  onAddAdministrator: () => void;
  onDelete: () => void;
}

type DeleteAccountFormValues = {
  confirmation: string;
  acknowledgeDataLoss: boolean;
};

const DeleteAccountFormSchema = z.object({
  confirmation: z.string().trim().min(1, "Enter the confirmation phrase."),
  acknowledgeDataLoss: z.boolean().refine((value) => value, {
    message: "Acknowledge the permanent data loss to continue.",
  }),
});

const CONFIRMATION_PHRASE = "DELETE MY ACCOUNT";

export const DeleteAccountDialog = ({
  open,
  eligibility,
  loading,
  deleting,
  error,
  deletionError,
  onOpenChange,
  onRetry,
  onAddAdministrator,
  onDelete,
}: DeleteAccountDialogProps) => {
  const form = useForm<DeleteAccountFormValues>({
    resolver: zodResolver(DeleteAccountFormSchema),
    mode: "onChange",
    defaultValues: { confirmation: "", acknowledgeDataLoss: false },
  });
  const { control, handleSubmit, register, reset } = form;
  const { isValid } = form.formState;
  const confirmation = useWatch({ control, name: "confirmation" });

  useEffect(() => {
    if (open) reset({ confirmation: "", acknowledgeDataLoss: false });
  }, [open, reset]);

  const blockedWorkspaces =
    eligibility?.workspaces.filter((workspace) => workspace.requiresAdministratorAssignment) ?? [];
  const deletionBlocked =
    eligibility?.requiresAdministratorAssignment === true || blockedWorkspaces.length > 0;
  const deletionErrorMessage = deletionError
    ? getAccountManagementErrorMessage(deletionError, "Unable to complete account deletion.")
    : null;
  const submit = handleSubmit((values) => {
    if (values.confirmation.trim() === CONFIRMATION_PHRASE) onDelete();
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
            <DialogTitle>
              {deletionBlocked ? "Add an administrator first" : "Delete account"}
            </DialogTitle>
            <DialogDescription>
              {deletionBlocked
                ? "Add an administrator to continue."
                : "Review the requirements before continuing with account deletion."}
            </DialogDescription>

            {loading && (
              <div
                className="mt-5 flex items-center gap-3 text-sm text-muted-foreground"
                role="status"
              >
                <Loader aria-hidden="true" className="size-4 animate-spin" />
                Checking account deletion requirements
              </div>
            )}

            {!loading && Boolean(error) && (
              <div className="mt-5 space-y-4">
                <p className="text-sm leading-relaxed text-destructive">
                  {getAccountManagementErrorMessage(
                    error,
                    "Unable to determine whether your account can be deleted.",
                  )}
                </p>
                <Button type="button" variant="subtle" onClick={onRetry}>
                  <RefreshCw aria-hidden="true" /> Try again
                </Button>
              </div>
            )}

            {!loading && !error && eligibility && deletionBlocked && (
              <div className="mt-5 space-y-5">
                <div className="flex items-start gap-3 rounded-md border border-amber-500/30 bg-amber-500/10 p-4">
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-amber-500"
                  />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    You can delete your account once another administrator is active in this
                    workspace. Add an existing member as an administrator or invite a new member
                    with administrator access.
                  </p>
                </div>
              </div>
            )}

            {!loading && !error && eligibility && !deletionBlocked && (
              <form onSubmit={submit} className="mt-5 space-y-5">
                <div className="flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-4">
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-destructive"
                  />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    This action permanently deletes your personal account and its associated data.
                    It cannot be undone.
                  </p>
                </div>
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
                      />
                    )}
                  />
                  <span>
                    I understand that deleting my account permanently removes my account data.
                  </span>
                </label>
                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  Type <span className="font-mono">{CONFIRMATION_PHRASE}</span> to confirm.
                  <Input
                    {...register("confirmation")}
                    aria-label="Account deletion confirmation"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder={CONFIRMATION_PHRASE}
                    className="h-10 focus-visible:border-destructive focus-visible:ring-destructive/20"
                  />
                </label>
                {deletionErrorMessage && (
                  <p className="text-sm text-destructive" role="alert">
                    {deletionErrorMessage}
                  </p>
                )}
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="subtle"
                    disabled={deleting}
                    onClick={() => onOpenChange(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="destructive"
                    disabled={!isValid || confirmation?.trim() !== CONFIRMATION_PHRASE || deleting}
                  >
                    {deleting ? (
                      <>
                        <Loader aria-hidden="true" className="animate-spin" /> Deleting account
                      </>
                    ) : (
                      <>
                        <Trash2 aria-hidden="true" /> Delete account
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {!loading && !error && eligibility && deletionBlocked && (
              <div className="mt-6 flex justify-end gap-2">
                <Button type="button" variant="subtle" onClick={() => onOpenChange(false)}>
                  Close
                </Button>
                <Button type="button" variant="brand" onClick={onAddAdministrator}>
                  <ShieldCheck aria-hidden="true" /> Add administrator
                </Button>
              </div>
            )}
          </DialogContent>
        </div>
      </DialogPortal>
    </Dialog>
  );
};
