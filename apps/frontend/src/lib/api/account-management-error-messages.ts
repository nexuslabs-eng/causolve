import {
  AccountManagementErrorCodeSchema,
  type AccountManagementErrorCode,
} from "contracts/account-management/account-management-error-codes";

import { isApiClientError } from "@/lib/api/api-client-error";

export const ACCOUNT_MANAGEMENT_ERROR_MESSAGES: Record<AccountManagementErrorCode, string> = {
  SOLE_ADMIN_CANNOT_DELETE: "Add another administrator before deleting your account.",
  ADMINISTRATOR_ASSIGNMENT_REQUIRED: "Add another administrator before deleting your account.",
  ADMINISTRATOR_ASSIGNMENT_NOT_AUTHORIZED: "Only administrators can add another administrator.",
  ADMINISTRATOR_ASSIGNMENT_TARGET_INVALID: "Select a valid workspace member.",
  TARGET_NOT_ACTIVE_MEMBER: "That workspace member is no longer active.",
  TARGET_ALREADY_ADMIN: "That member is already an administrator.",
  TARGET_CANNOT_BE_CURRENT_ADMIN: "You cannot add administrator access to yourself.",
  ACCOUNT_DELETION_NOT_FOUND: "Start the account deletion process again.",
  ACCOUNT_DELETION_ALREADY_PENDING: "An account deletion request is already in progress.",
  ACCOUNT_DELETION_CONFIRMATION_REQUIRED: "Confirm the account deletion details to continue.",
  RECENT_AUTHENTICATION_REQUIRED: "Please sign in again before continuing.",
  WORKSPACE_DELETION_NOT_AUTHORIZED: "Only workspace administrators can delete this workspace.",
  WORKSPACE_DELETION_CONFIRMATION_REQUIRED: "Enter the workspace name exactly to continue.",
  WORKSPACE_NOT_FOUND: "This workspace could not be found.",
};

export const getAccountManagementErrorMessage = (error: unknown, fallback: string): string => {
  if (!isApiClientError(error)) {
    return error instanceof Error ? error.message : fallback;
  }

  const code = AccountManagementErrorCodeSchema.safeParse(error.code);

  return code.success ? ACCOUNT_MANAGEMENT_ERROR_MESSAGES[code.data] : fallback;
};
