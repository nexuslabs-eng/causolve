import { z } from "zod";
import { DateTimeSchema, IdSchema, NonEmptyStringSchema } from "../common/primitives.js";

export const WorkspaceDeletionImpactSchema = z.object({
  organizationId: IdSchema,
  workspaceName: NonEmptyStringSchema,
  memberCount: z.number().int().nonnegative(),
  teamCount: z.number().int().nonnegative(),
  incidentCount: z.number().int().nonnegative(),
  investigationCount: z.number().int().nonnegative(),
  invitationCount: z.number().int().nonnegative(),
});

export const WorkspaceDeletionEligibilitySchema = z.object({
  allowed: z.boolean(),
  impact: WorkspaceDeletionImpactSchema,
});

export const DeleteWorkspaceRequestSchema = z.object({
  confirmation: NonEmptyStringSchema,
  acknowledgeDataLoss: z.literal(true),
});

export const DeleteWorkspaceResponseSchema = z.object({
  deleted: z.literal(true),
  organizationId: IdSchema,
  deletedAt: DateTimeSchema,
});

export type WorkspaceDeletionImpact = z.infer<typeof WorkspaceDeletionImpactSchema>;

export type WorkspaceDeletionEligibility = z.infer<typeof WorkspaceDeletionEligibilitySchema>;

export type DeleteWorkspaceRequest = z.infer<typeof DeleteWorkspaceRequestSchema>;

export type DeleteWorkspaceResponse = z.infer<typeof DeleteWorkspaceResponseSchema>;
