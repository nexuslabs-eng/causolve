import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader, ShieldCheck } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import {
  CreateAdministratorAssignmentRequestSchema,
  type CreateAdministratorAssignmentRequest,
} from "contracts/account-management/administrator-assignment.schema";
import type { WorkspaceMember } from "contracts/teams/team-members.schema";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_LABELS } from "@/features/workspace/lib/invite-members";
import { getAccountManagementErrorMessage } from "@/lib/api/account-management-error-messages";

interface AddAdministratorDialogProps {
  open: boolean;
  members: WorkspaceMember[];
  loadingMembers: boolean;
  membersError: unknown;
  assigning: boolean;
  assignmentError: unknown;
  onOpenChange: (open: boolean) => void;
  onRetryMembers: () => void;
  onSubmit: (input: CreateAdministratorAssignmentRequest) => Promise<void>;
  onInviteNewMember: () => void;
}

type AddAdministratorFormValues = {
  membershipId: string;
};

const AddAdministratorFormSchema = z.object({
  membershipId: z.string().min(1, "Select a member."),
});

export const AddAdministratorDialog = ({
  open,
  members,
  loadingMembers,
  membersError,
  assigning,
  assignmentError,
  onOpenChange,
  onRetryMembers,
  onSubmit,
  onInviteNewMember,
}: AddAdministratorDialogProps) => {
  const form = useForm<AddAdministratorFormValues>({
    resolver: zodResolver(AddAdministratorFormSchema),
    mode: "onChange",
    defaultValues: {
      membershipId: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        membershipId: "",
      });
    }
  }, [form, open]);

  const selectedMembershipId = useWatch({
    control: form.control,
    name: "membershipId",
  });

  const eligibleMembers = useMemo(
    () => members.filter((member) => member.role !== "ADMIN"),
    [members],
  );

  const selectedMember = eligibleMembers.find(
    (member) => member.membershipId === selectedMembershipId,
  );

  const submitDisabled =
    !selectedMembershipId || assigning || loadingMembers || !form.formState.isValid;

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(
        CreateAdministratorAssignmentRequestSchema.parse({
          target: { membershipId: values.membershipId },
          deletionRequestId: null,
        }),
      );
      form.reset();
    } catch {
      // The mutation error is rendered below so the user can retry.
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!assigning) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogPortal>
        <DialogBackdrop />

        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
            <DialogTitle>Add administrator</DialogTitle>

            <DialogDescription>
              Grant administrator access to an existing workspace member or invite someone new.
            </DialogDescription>

            {loadingMembers && (
              <div
                className="mt-5 flex items-center gap-3 text-sm text-muted-foreground"
                role="status"
              >
                <Loader aria-hidden="true" className="size-4 animate-spin" />
                Loading workspace members
              </div>
            )}

            {!loadingMembers && Boolean(membersError) && (
              <div className="mt-5 space-y-4">
                <p className="text-sm leading-relaxed text-destructive">
                  {getAccountManagementErrorMessage(
                    membersError,
                    "Unable to load workspace members.",
                  )}
                </p>

                <Button type="button" variant="subtle" onClick={onRetryMembers}>
                  Try again
                </Button>
              </div>
            )}

            {!loadingMembers && !membersError && (
              <div className="mt-5 space-y-5">
                <div className="flex gap-2" role="group" aria-label="Administrator access method">
                  <Button type="button" variant="brand" disabled>
                    Existing member
                  </Button>

                  <Button type="button" variant="subtle" onClick={onInviteNewMember}>
                    New member
                  </Button>
                </div>

                <label className="flex flex-col gap-2 text-sm font-medium text-foreground">
                  Existing member
                  <Select
                    value={selectedMembershipId}
                    onValueChange={(value) => {
                      form.setValue("membershipId", value ?? "", {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                    }}
                    disabled={assigning}
                  >
                    <SelectTrigger className="h-9! w-full">
                      <SelectValue placeholder="Select a member">
                        {selectedMember?.fullName}
                      </SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                      {eligibleMembers.map((member) => (
                        <SelectItem key={member.membershipId} value={member.membershipId}>
                          {member.fullName}
                          <span className="px-1 text-primary">&middot;</span>
                          {ROLE_LABELS[member.role]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>

                {eligibleMembers.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    There are no eligible non-administrator members in this workspace.
                  </p>
                )}

                {Boolean(assignmentError) && (
                  <p className="text-sm leading-relaxed text-destructive" role="alert">
                    {getAccountManagementErrorMessage(
                      assignmentError,
                      "Unable to add administrator access.",
                    )}
                  </p>
                )}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="subtle"
                disabled={assigning}
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>

              <Button
                type="button"
                variant="brand"
                disabled={submitDisabled}
                onClick={() => void submit()}
              >
                {assigning ? (
                  <>
                    <Loader aria-hidden="true" className="size-4 animate-spin" />
                    Adding administrator
                  </>
                ) : (
                  <>
                    <ShieldCheck aria-hidden="true" />
                    Add administrator
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </div>
      </DialogPortal>
    </Dialog>
  );
};
