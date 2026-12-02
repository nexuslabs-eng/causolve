import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { PasswordInput } from "@/features/auth/components/PasswordInput";
import { useChangePassword } from "@/features/auth/hooks/use-change-password";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChangePasswordFormSchema,
  type ChangePasswordForm,
} from "contracts/auth/password-change.schema";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export const PasswordForm = () => {
  const changePassword = useChangePassword();

  const passwordForm = useForm<ChangePasswordForm>({
    resolver: zodResolver(ChangePasswordFormSchema),
    mode: "onSubmit",
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const submitPassword = async (values: ChangePasswordForm) => {
    changePassword.reset();

    try {
      await changePassword.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      passwordForm.reset();
      toast.success("Password changed successfully.");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Unable to change your password.");
    }
  };

  return (
    <form className="mt-6 max-w-xl space-y-5" onSubmit={passwordForm.handleSubmit(submitPassword)}>
      <Field
        name="currentPassword"
        invalid={passwordForm.formState.errors.currentPassword ? true : undefined}
      >
        <FieldLabel>Current password</FieldLabel>

        <PasswordInput
          autoComplete="current-password"
          placeholder="Enter current password"
          {...passwordForm.register("currentPassword")}
        />

        <FieldError match={Boolean(passwordForm.formState.errors.currentPassword)}>
          {passwordForm.formState.errors.currentPassword?.message}
        </FieldError>
      </Field>

      <Field
        name="newPassword"
        invalid={passwordForm.formState.errors.newPassword ? true : undefined}
      >
        <FieldLabel>New password</FieldLabel>

        <PasswordInput
          autoComplete="new-password"
          placeholder="Enter new password"
          {...passwordForm.register("newPassword")}
        />

        <p className="mt-2 text-xs text-muted-foreground">
          Use at least 10 characters with uppercase, lowercase, number, and special character.
        </p>

        <FieldError match={Boolean(passwordForm.formState.errors.newPassword)}>
          {passwordForm.formState.errors.newPassword?.message}
        </FieldError>
      </Field>

      <Field
        name="confirmPassword"
        invalid={passwordForm.formState.errors.confirmPassword ? true : undefined}
      >
        <FieldLabel>Confirm new password</FieldLabel>

        <PasswordInput
          autoComplete="new-password"
          placeholder="Confirm new password"
          {...passwordForm.register("confirmPassword")}
        />

        <FieldError match={Boolean(passwordForm.formState.errors.confirmPassword)}>
          {passwordForm.formState.errors.confirmPassword?.message}
        </FieldError>
      </Field>

      <Button
        type="submit"
        variant="subtle"
        disabled={changePassword.isPending || passwordForm.formState.isSubmitting}
      >
        {changePassword.isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
        Change password
      </Button>
    </form>
  );
};
