import { z } from "zod";
import { DateTimeSchema, IdSchema, NonEmptyStringSchema } from "../common/primitives.js";
import { RoleSchema } from "../common/enums.js";
import { AdminTransferStatusSchema, AdminTransferTargetTypeSchema } from "./enums.js";

export const ExistingMemberAdminTransferTargetSchema = z.object({
  type: z.literal("EXISTING_MEMBER"),
  membershipId: IdSchema,
});

export const NewMemberAdminTransferTargetSchema = z.object({
  type: z.literal("NEW_MEMBER"),
  email: z.email(),
  fullName: NonEmptyStringSchema,
});

export const AdminTransferTargetSchema = z.discriminatedUnion("type", [
  ExistingMemberAdminTransferTargetSchema,
  NewMemberAdminTransferTargetSchema,
]);

export const AdminTransferTargetSummarySchema = z.object({
  type: AdminTransferTargetTypeSchema,
  membershipId: IdSchema.nullable(),
  userId: IdSchema.nullable(),
  fullName: NonEmptyStringSchema,
  email: z.email(),
  currentRole: RoleSchema.nullable(),
});

export const CreateAdminTransferRequestSchema = z.object({
  target: AdminTransferTargetSchema,
  deletionRequestId: IdSchema.nullable().optional(),
});

export const AdminTransferSchema = z.object({
  id: IdSchema,
  organizationId: IdSchema,
  initiatedByMembershipId: IdSchema,
  target: AdminTransferTargetSummarySchema,
  status: AdminTransferStatusSchema,
  deletionRequestId: IdSchema.nullable(),
  createdAt: DateTimeSchema,
  expiresAt: DateTimeSchema,
  acceptedAt: DateTimeSchema.nullable(),
  declinedAt: DateTimeSchema.nullable(),
  canceledAt: DateTimeSchema.nullable(),
});

export const CreateAdminTransferResponseSchema = z.object({
  transfer: AdminTransferSchema,
});

export const AcceptExistingMemberAdminTransferRequestSchema = z.object({
  confirmation: z.literal("ACCEPT ADMIN TRANSFER"),
});

export const AcceptNewMemberAdminTransferRequestSchema = z.object({
  token: z.string().trim().min(1),
  confirmation: z.literal("ACCEPT ADMIN TRANSFER"),
});

export const AcceptAdminTransferResponseSchema = z.object({
  accepted: z.literal(true),
  transfer: AdminTransferSchema,
  membership: z.object({
    membershipId: IdSchema,
    organizationId: IdSchema,
    role: z.literal("ADMIN"),
  }),
});

export const DeclineAdminTransferRequestSchema = z.object({
  reason: z.string().trim().max(500).nullable().optional(),
});

export const DeclineAdminTransferResponseSchema = z.object({
  declined: z.literal(true),
  transfer: AdminTransferSchema,
});

export const CancelAdminTransferResponseSchema = z.object({
  canceled: z.literal(true),
  transfer: AdminTransferSchema,
});

export type ExistingMemberAdminTransferTarget = z.infer<
  typeof ExistingMemberAdminTransferTargetSchema
>;

export type NewMemberAdminTransferTarget = z.infer<typeof NewMemberAdminTransferTargetSchema>;

export type AdminTransferTarget = z.infer<typeof AdminTransferTargetSchema>;

export type AdminTransferTargetSummary = z.infer<typeof AdminTransferTargetSummarySchema>;

export type CreateAdminTransferRequest = z.infer<typeof CreateAdminTransferRequestSchema>;

export type AdminTransfer = z.infer<typeof AdminTransferSchema>;

export type CreateAdminTransferResponse = z.infer<typeof CreateAdminTransferResponseSchema>;

export type AcceptExistingMemberAdminTransferRequest = z.infer<
  typeof AcceptExistingMemberAdminTransferRequestSchema
>;

export type AcceptNewMemberAdminTransferRequest = z.infer<
  typeof AcceptNewMemberAdminTransferRequestSchema
>;

export type AcceptAdminTransferResponse = z.infer<typeof AcceptAdminTransferResponseSchema>;

export type DeclineAdminTransferRequest = z.infer<typeof DeclineAdminTransferRequestSchema>;

export type DeclineAdminTransferResponse = z.infer<typeof DeclineAdminTransferResponseSchema>;

export type CancelAdminTransferResponse = z.infer<typeof CancelAdminTransferResponseSchema>;
