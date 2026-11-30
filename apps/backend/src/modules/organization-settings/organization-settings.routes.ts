import { Router } from "express";
import {
  UpdateAiEvidenceSettingsRequestSchema,
  UpdateApprovalSettingsRequestSchema,
  UpdateAuditSettingsRequestSchema,
  UpdateInvestigationSettingsRequestSchema,
} from "contracts";
import { validateFormData } from "../../middleware/formValidate.middleware.js";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import { requireOrganizationMembership } from "../../middleware/organization.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import {
  getAiEvidenceSettings,
  getApprovalSettings,
  getAuditSettings,
  getInvestigationSettings,
  updateAiEvidenceSettings,
  updateApprovalSettings,
  updateAuditSettings,
  updateInvestigationSettings,
} from "./organization-settings.controller.js";

const router = Router();

router.get(
  "/organizations/:organizationId/ai-evidence-settings",
  isAuthenticated,
  requireOrganizationMembership,
  getAiEvidenceSettings,
);

router.patch(
  "/organizations/:organizationId/ai-evidence-settings",
  isAuthenticated,
  requireOrganizationMembership,
  requireRole("ADMIN"),
  validateFormData(UpdateAiEvidenceSettingsRequestSchema),
  updateAiEvidenceSettings,
);

router.get(
  "/organizations/:organizationId/approval-settings",
  isAuthenticated,
  requireOrganizationMembership,
  getApprovalSettings,
);

router.patch(
  "/organizations/:organizationId/approval-settings",
  isAuthenticated,
  requireOrganizationMembership,
  requireRole("ADMIN"),
  validateFormData(UpdateApprovalSettingsRequestSchema),
  updateApprovalSettings,
);

router.get(
  "/organizations/:organizationId/audit-settings",
  isAuthenticated,
  requireOrganizationMembership,
  getAuditSettings,
);

router.patch(
  "/organizations/:organizationId/audit-settings",
  isAuthenticated,
  requireOrganizationMembership,
  requireRole("ADMIN"),
  validateFormData(UpdateAuditSettingsRequestSchema),
  updateAuditSettings,
);

router.get(
  "/organizations/:organizationId/investigation-settings",
  isAuthenticated,
  requireOrganizationMembership,
  getInvestigationSettings,
);

router.patch(
  "/organizations/:organizationId/investigation-settings",
  isAuthenticated,
  requireOrganizationMembership,
  requireRole("ADMIN"),
  validateFormData(UpdateInvestigationSettingsRequestSchema),
  updateInvestigationSettings,
);

export default router;
