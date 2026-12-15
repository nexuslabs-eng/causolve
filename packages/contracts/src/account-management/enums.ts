import { z } from "zod";

export const DeletionScopeSchema = z.enum(["PERSONAL_ACCOUNT", "WORKSPACE"]);

export const AccountDeletionStatusSchema = z.enum([
  "PENDING_CONFIRMATION",
  "PENDING_ADMIN_ASSIGNMENT",
  "READY",
  "PROCESSING",
  "COMPLETED",
  "CANCELED",
  "FAILED",
]);

export type DeletionScope = z.infer<typeof DeletionScopeSchema>;
export type AccountDeletionStatus = z.infer<typeof AccountDeletionStatusSchema>;
