import { Request, Response } from "express";
import { prisma } from "@causolve/database";
import type {
  NotificationPreferences,
  UpdateNotificationPreferencesRequest,
  ServerUserPreferences,
  UpdateUserPreferencesRequest,
} from "contracts";
import tryCatchWrapper from "../../infrastructure/tryCatchWrapper.js";
import { sendSuccess } from "../../infrastructure/responseHandler.js";

export const getNotificationPreferences = tryCatchWrapper(
  async (req: Request, res: Response): Promise<void> => {
    const preferences = await prisma.notificationPreferences.upsert({
      where: { userId: req.user!.id },
      create: { userId: req.user!.id },
      update: {},
    });

    const response: NotificationPreferences = {
      emailNotifications: preferences.emailNotifications,
      incidentAlerts: preferences.incidentAlerts,
      investigationUpdates: preferences.investigationUpdates,
      workspaceInvitations: preferences.workspaceInvitations,
    };
    sendSuccess(res, 200, response);
  },
);

export const updateNotificationPreferences = tryCatchWrapper(
  async (
    req: Request<unknown, unknown, UpdateNotificationPreferencesRequest>,
    res: Response,
  ): Promise<void> => {
    const update = req.body;
    const userId = req.user!.id;

    const preferences = await prisma.notificationPreferences.upsert({
      where: { userId },
      create: { userId, ...update },
      update,
    });

    const response: NotificationPreferences = {
      emailNotifications: preferences.emailNotifications,
      incidentAlerts: preferences.incidentAlerts,
      investigationUpdates: preferences.investigationUpdates,
      workspaceInvitations: preferences.workspaceInvitations,
    };
    sendSuccess(res, 200, response);
  },
);

export const getUserPreferences = tryCatchWrapper(
  async (req: Request, res: Response): Promise<void> => {
    const preferences = await prisma.userPreferences.upsert({
      where: { userId: req.user!.id },
      create: { userId: req.user!.id },
      update: {},
    });

    const response: ServerUserPreferences = {
      timeZone: preferences.timeZone,
      dateFormat: preferences.dateFormat,
    };
    sendSuccess(res, 200, response);
  },
);

export const updateUserPreferences = tryCatchWrapper(
  async (
    req: Request<unknown, unknown, UpdateUserPreferencesRequest>,
    res: Response,
  ): Promise<void> => {
    const { timeZone, dateFormat } = req.body;
    const userId = req.user!.id;

    const preferences = await prisma.userPreferences.upsert({
      where: { userId },
      create: { userId, timeZone, dateFormat },
      update: { timeZone, dateFormat },
    });

    const response: ServerUserPreferences = {
      timeZone: preferences.timeZone,
      dateFormat: preferences.dateFormat,
    };
    sendSuccess(res, 200, response);
  },
);
