import { Request, Response } from "express";
import { prisma } from "@causolve/database";
import type {
  AiEvidenceSettings,
  UpdateAiEvidenceSettingsRequest,
  ApprovalSettings,
  UpdateApprovalSettingsRequest,
  AuditSettings,
  UpdateAuditSettingsRequest,
  InvestigationSettings,
  UpdateInvestigationSettingsRequest,
} from "contracts";
import tryCatchWrapper from "../../infrastructure/tryCatchWrapper.js";
import { sendSuccess } from "../../infrastructure/responseHandler.js";

export const getAiEvidenceSettings = tryCatchWrapper(
  async (req: Request<{ organizationId: string }>, res: Response): Promise<void> => {
    const organizationId = req.membership!.organizationId;

    const settings = await prisma.aiEvidenceSettings.upsert({
      where: { organizationId },
      create: { organizationId },
      update: {},
    });

    const response: AiEvidenceSettings = {
      aiAssistanceEnabled: settings.aiAssistanceEnabled,
      humanApprovalRequired: settings.humanApprovalRequired,
      externalEvidenceAllowed: settings.externalEvidenceAllowed,
      evidenceRetentionDays: settings.evidenceRetentionDays,
    };
    sendSuccess(res, 200, response);
  },
);

export const updateAiEvidenceSettings = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string }, unknown, UpdateAiEvidenceSettingsRequest>,
    res: Response,
  ): Promise<void> => {
    const organizationId = req.membership!.organizationId;
    const update = req.body;

    const settings = await prisma.aiEvidenceSettings.upsert({
      where: { organizationId },
      create: { organizationId, ...update },
      update,
    });

    const response: AiEvidenceSettings = {
      aiAssistanceEnabled: settings.aiAssistanceEnabled,
      humanApprovalRequired: settings.humanApprovalRequired,
      externalEvidenceAllowed: settings.externalEvidenceAllowed,
      evidenceRetentionDays: settings.evidenceRetentionDays,
    };
    sendSuccess(res, 200, response);
  },
);

export const getApprovalSettings = tryCatchWrapper(
  async (req: Request<{ organizationId: string }>, res: Response): Promise<void> => {
    const organizationId = req.membership!.organizationId;

    const settings = await prisma.approvalSettings.upsert({
      where: { organizationId },
      create: { organizationId },
      update: {},
    });

    const response: ApprovalSettings = {
      requireApprovalBeforeRemediation: settings.requireApprovalBeforeRemediation,
      minimumRequiredApprovals: settings.minimumRequiredApprovals,
      automaticRemediationEnabled: settings.automaticRemediationEnabled,
      approvalTimeoutHours: settings.approvalTimeoutHours,
    };
    sendSuccess(res, 200, response);
  },
);

export const updateApprovalSettings = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string }, unknown, UpdateApprovalSettingsRequest>,
    res: Response,
  ): Promise<void> => {
    const organizationId = req.membership!.organizationId;
    const update = req.body;

    const settings = await prisma.approvalSettings.upsert({
      where: { organizationId },
      create: { organizationId, ...update },
      update,
    });

    const response: ApprovalSettings = {
      requireApprovalBeforeRemediation: settings.requireApprovalBeforeRemediation,
      minimumRequiredApprovals: settings.minimumRequiredApprovals,
      automaticRemediationEnabled: settings.automaticRemediationEnabled,
      approvalTimeoutHours: settings.approvalTimeoutHours,
    };
    sendSuccess(res, 200, response);
  },
);

export const getAuditSettings = tryCatchWrapper(
  async (req: Request<{ organizationId: string }>, res: Response): Promise<void> => {
    const organizationId = req.membership!.organizationId;

    const settings = await prisma.auditSettings.upsert({
      where: { organizationId },
      create: { organizationId },
      update: {},
    });

    const response: AuditSettings = {
      retentionPeriodDays: settings.retentionPeriodDays,
      exportPermission: settings.exportPermission,
      eventCategories: settings.eventCategories,
      complianceArchivalEnabled: settings.complianceArchivalEnabled,
    };
    sendSuccess(res, 200, response);
  },
);

export const updateAuditSettings = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string }, unknown, UpdateAuditSettingsRequest>,
    res: Response,
  ): Promise<void> => {
    const organizationId = req.membership!.organizationId;
    const update = req.body;

    const settings = await prisma.auditSettings.upsert({
      where: { organizationId },
      create: { organizationId, ...update },
      update,
    });

    const response: AuditSettings = {
      retentionPeriodDays: settings.retentionPeriodDays,
      exportPermission: settings.exportPermission,
      eventCategories: settings.eventCategories,
      complianceArchivalEnabled: settings.complianceArchivalEnabled,
    };
    sendSuccess(res, 200, response);
  },
);

export const getInvestigationSettings = tryCatchWrapper(
  async (req: Request<{ organizationId: string }>, res: Response): Promise<void> => {
    const organizationId = req.membership!.organizationId;

    const settings = await prisma.investigationSettings.upsert({
      where: { organizationId },
      create: { organizationId },
      update: {},
    });

    const response: InvestigationSettings = {
      autoStartInvestigations: settings.autoStartInvestigations,
      evidenceCollectionTimeout: {
        value: settings.evidenceCollectionTimeoutValue,
        unit: settings.evidenceCollectionTimeoutUnit,
      },
      maxEvidenceItems: settings.maxEvidenceItems,
      requireEvidenceAttribution: settings.requireEvidenceAttribution,
    };
    sendSuccess(res, 200, response);
  },
);

export const updateInvestigationSettings = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string }, unknown, UpdateInvestigationSettingsRequest>,
    res: Response,
  ): Promise<void> => {
    const organizationId = req.membership!.organizationId;
    const { evidenceCollectionTimeout, ...rest } = req.body;

    const update = {
      ...rest,
      evidenceCollectionTimeoutValue: evidenceCollectionTimeout.value,
      evidenceCollectionTimeoutUnit: evidenceCollectionTimeout.unit,
    };

    const settings = await prisma.investigationSettings.upsert({
      where: { organizationId },
      create: { organizationId, ...update },
      update,
    });

    const response: InvestigationSettings = {
      autoStartInvestigations: settings.autoStartInvestigations,
      evidenceCollectionTimeout: {
        value: settings.evidenceCollectionTimeoutValue,
        unit: settings.evidenceCollectionTimeoutUnit,
      },
      maxEvidenceItems: settings.maxEvidenceItems,
      requireEvidenceAttribution: settings.requireEvidenceAttribution,
    };
    sendSuccess(res, 200, response);
  },
);
