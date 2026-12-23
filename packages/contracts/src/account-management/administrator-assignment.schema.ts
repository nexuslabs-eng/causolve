import { z } from "zod";

import { RoleSchema } from "../common/enums.js";
import { IdSchema, NonEmptyStringSchema } from "../common/primitives.js";

export const AdministratorAssignmentTargetSchema = z.object({
  membershipId: IdSchema,
});

export const CreateAdministratorAssignmentRequestSchema = z.object({
  target: AdministratorAssignmentTargetSchema,
  deletionRequestId: IdSchema.nullable().optional(),
});

export const AdministratorAssignmentMembershipSchema = z.object({
  membershipId: IdSchema,
  organizationId: IdSchema,
  role: z.literal("ADMIN"),
});

export const AdministratorAssignmentSchema = z.object({
  membership: AdministratorAssignmentMembershipSchema,
  member: z.object({
    userId: IdSchema,
    fullName: NonEmptyStringSchema,
    email: z.email(),
    previousRole: RoleSchema,
  }),
});

export const CreateAdministratorAssignmentResponseSchema = z.object({
  assigned: z.literal(true),
  assignment: AdministratorAssignmentSchema,
});

export type AdministratorAssignmentTarget = z.infer<typeof AdministratorAssignmentTargetSchema>;

export type CreateAdministratorAssignmentRequest = z.infer<
  typeof CreateAdministratorAssignmentRequestSchema
>;

export type AdministratorAssignment = z.infer<typeof AdministratorAssignmentSchema>;

export type CreateAdministratorAssignmentResponse = z.infer<
  typeof CreateAdministratorAssignmentResponseSchema
>;
