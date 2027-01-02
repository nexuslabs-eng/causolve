import { Router } from "express";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import {
  confirmAccountDeletion,
  createAccountDeletionRequest,
  createAdministratorAssignment,
  deleteWorkspace,
  getAccountDeletionEligibility,
  getWorkspaceDeletionEligibility,
} from "./account-management.controller.js";
import { validateFormData } from "../../middleware/formValidate.middleware.js";
import {
  ConfirmAccountDeletionRequestSchema,
  CreateAccountDeletionRequestSchema,
  CreateAdministratorAssignmentRequestSchema,
  DeleteWorkspaceRequestSchema,
} from "contracts";
import { requireOrganizationMembership } from "../../middleware/organization.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";

const router = Router();

router.get("/account/deletion/eligibility", isAuthenticated, getAccountDeletionEligibility);

router.post(
  "/account/deletion",
  isAuthenticated,
  validateFormData(CreateAccountDeletionRequestSchema),
  createAccountDeletionRequest,
);

router.post(
  "/account/deletion/confirm",
  isAuthenticated,
  validateFormData(ConfirmAccountDeletionRequestSchema),
  confirmAccountDeletion,
);

router.post(
  "/account/administrator-assignments",
  isAuthenticated,
  validateFormData(CreateAdministratorAssignmentRequestSchema),
  createAdministratorAssignment,
);

router.get(
  "/organizations/:organizationId/deletion-eligibility",
  isAuthenticated,
  requireOrganizationMembership,
  requireRole("ADMIN"),
  getWorkspaceDeletionEligibility,
);

router.delete(
  "/organizations/:organizationId",
  isAuthenticated,
  requireOrganizationMembership,
  requireRole("ADMIN"),
  validateFormData(DeleteWorkspaceRequestSchema),
  deleteWorkspace,
);

export default router;
