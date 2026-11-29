import { Router } from "express";
import { UpdateWorkspaceSettingsRequestSchema } from "contracts";
import { validateFormData } from "../../middleware/formValidate.middleware.js";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import { requireActiveWorkspaceMembership } from "../../middleware/organization.middleware.js";
import { requireRole } from "../../middleware/rbac.middleware.js";
import { updateWorkspaceSettings } from "./workspace.controller.js";

const router = Router();

router.patch(
  "/settings/general",
  isAuthenticated,
  requireActiveWorkspaceMembership,
  requireRole("ADMIN"),
  validateFormData(UpdateWorkspaceSettingsRequestSchema),
  updateWorkspaceSettings,
);

export default router;
