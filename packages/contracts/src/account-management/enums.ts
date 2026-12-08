import { z } from "zod";

export const DeletionScopeSchema = z.enum(["PERSONAL_ACCOUNT", "WORKSPACE"]);

export const AccountDeletionStatusSchema = z.enum([
  "PENDING_CONFIRMATION",
  "PENDING_ADMIN_TRANSFER",
  "READY",
  "PROCESSING",
  "COMPLETED",
  "CANCELED",
  "FAILED",
]);

export const AdminTransferStatusSchema = z.enum([
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "EXPIRED",
  "CANCELED",
]);

export const AdminTransferTargetTypeSchema = z.enum(["EXISTING_MEMBER", "NEW_MEMBER"]);

export type DeletionScope = z.infer<typeof DeletionScopeSchema>;
export type AccountDeletionStatus = z.infer<typeof AccountDeletionStatusSchema>;
export type AdminTransferStatus = z.infer<typeof AdminTransferStatusSchema>;
export type AdminTransferTargetType = z.infer<typeof AdminTransferTargetTypeSchema>;
