import { Router } from "express";
import {
  UpdateNotificationPreferencesRequestSchema,
  UpdateUserPreferencesRequestSchema,
} from "contracts";
import { validateFormData } from "../../middleware/formValidate.middleware.js";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
  getUserPreferences,
  updateUserPreferences,
} from "./personal-settings.controller.js";

const router = Router();

router.get("/notifications", isAuthenticated, getNotificationPreferences);

router.patch(
  "/notifications",
  isAuthenticated,
  validateFormData(UpdateNotificationPreferencesRequestSchema),
  updateNotificationPreferences,
);

router.get("/preferences", isAuthenticated, getUserPreferences);

router.patch(
  "/preferences",
  isAuthenticated,
  validateFormData(UpdateUserPreferencesRequestSchema),
  updateUserPreferences,
);

export default router;
