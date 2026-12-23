import { z } from "zod";
import { IdSchema, NonEmptyStringSchema, DateTimeSchema } from "../common/primitives.js";
import { RoleSchema } from "../common/enums.js";
import { AccountDeletionStatusSchema, DeletionScopeSchema } from "./enums.js";

export const AccountDeletionWorkspaceSchema = z.object({
  organizationId: IdSchema,
  workspaceName: NonEmptyStringSchema,
  currentRole: RoleSchema,
  activeAdminCount: z.number().int().nonnegative(),
  isSoleAdmin: z.boolean(),
  requiresAdministratorAssignment: z.boolean(),
});

export const AccountDeletionEligibilitySchema = z.object({
  allowed: z.boolean(),
  requiresAdministratorAssignment: z.boolean(),
  workspaces: z.array(AccountDeletionWorkspaceSchema),
});

export const CreateAccountDeletionRequestSchema = z.object({
  acknowledgeDataLoss: z.literal(true),
});

export const ConfirmAccountDeletionRequestSchema = z.object({
  confirmation: z.literal("DELETE MY ACCOUNT"),
});

export const CancelAccountDeletionRequestSchema = z.object({
  reason: z.string().trim().max(500).nullable().optional(),
});

export const AccountDeletionRequestSchema = z.object({
  id: IdSchema,
  scope: DeletionScopeSchema,
  status: AccountDeletionStatusSchema,
  requiresAdministratorAssignment: z.boolean(),
  blockingOrganizationIds: z.array(IdSchema),
  createdAt: DateTimeSchema,
  updatedAt: DateTimeSchema,
  completedAt: DateTimeSchema.nullable(),
});

export const CreateAccountDeletionRequestResponseSchema = z.object({
  deletionRequest: AccountDeletionRequestSchema,
});

export const ConfirmAccountDeletionResponseSchema = z.object({
  deleted: z.literal(true),
  loggedOut: z.literal(true),
});

export const CancelAccountDeletionResponseSchema = z.object({
  canceled: z.literal(true),
  deletionRequest: AccountDeletionRequestSchema,
});

export type AccountDeletionWorkspace = z.infer<typeof AccountDeletionWorkspaceSchema>;

export type AccountDeletionEligibility = z.infer<typeof AccountDeletionEligibilitySchema>;

export type CreateAccountDeletionRequest = z.infer<typeof CreateAccountDeletionRequestSchema>;

export type ConfirmAccountDeletionRequest = z.infer<typeof ConfirmAccountDeletionRequestSchema>;

export type CancelAccountDeletionRequest = z.infer<typeof CancelAccountDeletionRequestSchema>;

export type AccountDeletionRequest = z.infer<typeof AccountDeletionRequestSchema>;

export type CreateAccountDeletionRequestResponse = z.infer<
  typeof CreateAccountDeletionRequestResponseSchema
>;

export type ConfirmAccountDeletionResponse = z.infer<typeof ConfirmAccountDeletionResponseSchema>;

export type CancelAccountDeletionResponse = z.infer<typeof CancelAccountDeletionResponseSchema>;
