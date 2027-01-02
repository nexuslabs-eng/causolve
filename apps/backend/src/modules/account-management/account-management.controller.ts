import { Request, Response } from "express";
import { Prisma, prisma } from "@causolve/database";
import {
  type CreateAccountDeletionRequest,
  type CreateAccountDeletionRequestResponse,
  type AccountDeletionEligibility,
  type ConfirmAccountDeletionResponse,
  type ConfirmAccountDeletionRequest,
  type CreateAdministratorAssignmentResponse,
  type CreateAdministratorAssignmentRequest,
  WorkspaceDeletionEligibility,
  DeleteWorkspaceResponse,
  DeleteWorkspaceRequest,
} from "contracts";
import tryCatchWrapper from "../../infrastructure/tryCatchWrapper.js";
import { sendError, sendSuccess } from "../../infrastructure/responseHandler.js";
import { env } from "../../infrastructure/keys.js";
import { logger } from "../../infrastructure/logger.js";
import { sendEmail } from "../../infrastructure/email.service.js";
import { administratorAssignedTemplate } from "../../infrastructure/templates/administratorAssigned.template.js";
import { invalidateCachedSession } from "../../infrastructure/sessionCache.js";

const getEligibilityForUser = async (userId: string): Promise<AccountDeletionEligibility> => {
  const membership = await prisma.membership.findFirst({
    where: { userId },
    select: {
      role: true,
      organization: { select: { id: true, name: true } },
    },
  });

  if (!membership) {
    return {
      allowed: true,
      requiresAdministratorAssignment: false,
      workspaces: [],
    };
  }

  const activeAdminCount = await prisma.membership.count({
    where: { organizationId: membership.organization.id, role: "ADMIN" },
  });
  const isSoleAdmin = membership.role === "ADMIN" && activeAdminCount <= 1;

  return {
    allowed: !isSoleAdmin,
    requiresAdministratorAssignment: isSoleAdmin,
    workspaces: [
      {
        organizationId: membership.organization.id,
        workspaceName: membership.organization.name,
        currentRole: membership.role,
        activeAdminCount,
        isSoleAdmin,
        requiresAdministratorAssignment: isSoleAdmin,
      },
    ],
  };
};

export const getAccountDeletionEligibility = tryCatchWrapper(
  async (req: Request, res: Response): Promise<void> => {
    const eligibility = await getEligibilityForUser(req.user!.id);
    sendSuccess(res, 200, eligibility);
  },
);

export const createAccountDeletionRequest = tryCatchWrapper(
  async (
    req: Request<unknown, unknown, CreateAccountDeletionRequest>,
    res: Response,
  ): Promise<void> => {
    const eligibility = await getEligibilityForUser(req.user!.id);
    if (!eligibility.allowed) {
      sendError(
        res,
        409,
        "ADMINISTRATOR_ASSIGNMENT_REQUIRED",
        "Add another administrator before deleting your account.",
      );
      return;
    }

    let deletionRequest;
    try {
      deletionRequest = await prisma.accountDeletionRequest.create({
        data: { userId: req.user!.id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        sendError(
          res,
          409,
          "ACCOUNT_DELETION_ALREADY_PENDING",
          "An account deletion request is already pending.",
        );
        return;
      }
      throw error;
    }

    const response: CreateAccountDeletionRequestResponse = {
      deletionRequest: {
        id: deletionRequest.id,
        scope: "PERSONAL_ACCOUNT",
        status: deletionRequest.status,
        requiresAdministratorAssignment: false,
        blockingOrganizationIds: [],
        createdAt: deletionRequest.createdAt.toISOString(),
        updatedAt: deletionRequest.updatedAt.toISOString(),
        completedAt: null,
      },
    };
    sendSuccess(res, 201, response);
  },
);

export const confirmAccountDeletion = tryCatchWrapper(
  async (
    req: Request<unknown, unknown, ConfirmAccountDeletionRequest>,
    res: Response,
  ): Promise<void> => {
    const userId = req.user!.id;

    const deletionRequest = await prisma.accountDeletionRequest.findUnique({
      where: { userId },
    });
    if (!deletionRequest) {
      sendError(
        res,
        404,
        "ACCOUNT_DELETION_NOT_FOUND",
        "Create an account deletion request first.",
      );
      return;
    }

    const eligibility = await getEligibilityForUser(userId);
    if (!eligibility.allowed) {
      sendError(
        res,
        409,
        "ADMINISTRATOR_ASSIGNMENT_REQUIRED",
        "Add another administrator before deleting your account.",
      );
      return;
    }

    await prisma.user.delete({ where: { id: userId } });

    req.session.destroy(() => {
      res.clearCookie("sessionId");
      const response: ConfirmAccountDeletionResponse = {
        deleted: true,
        loggedOut: true,
      };
      sendSuccess(res, 200, response);
    });
  },
);

export const createAdministratorAssignment = tryCatchWrapper(
  async (
    req: Request<unknown, unknown, CreateAdministratorAssignmentRequest>,
    res: Response,
  ): Promise<void> => {
    const membership = await prisma.membership.findFirst({
      where: { userId: req.user!.id },
      select: {
        id: true,
        role: true,
        organizationId: true,
        organization: { select: { name: true } },
      },
    });

    if (!membership) {
      sendError(res, 404, "WORKSPACE_NOT_FOUND", "An active workspace is required.");
      return;
    }
    if (membership.role !== "ADMIN") {
      sendError(
        res,
        403,
        "ADMINISTRATOR_ASSIGNMENT_NOT_AUTHORIZED",
        "Only administrators can add another administrator.",
      );
      return;
    }

    const { target } = req.body;

    if (target.membershipId === membership.id) {
      sendError(
        res,
        409,
        "TARGET_CANNOT_BE_CURRENT_ADMIN",
        "You cannot add administrator access to yourself.",
      );
      return;
    }

    const targetMembership = await prisma.membership.findFirst({
      where: {
        id: target.membershipId,
        organizationId: membership.organizationId,
      },
      select: {
        id: true,
        role: true,
        user: { select: { id: true, fullName: true, email: true } },
      },
    });

    if (!targetMembership) {
      sendError(
        res,
        404,
        "TARGET_NOT_ACTIVE_MEMBER",
        "The selected member is not active in this workspace.",
      );
      return;
    }
    if (targetMembership.role === "ADMIN") {
      sendError(
        res,
        409,
        "TARGET_ALREADY_ADMIN",
        "The selected member is already an administrator.",
      );
      return;
    }

    const previousRole = targetMembership.role;
    await prisma.membership.update({
      where: { id: targetMembership.id },
      data: { role: "ADMIN" },
    });

    try {
      const { subject, text, html } = administratorAssignedTemplate(
        targetMembership.user.fullName,
        membership.organization.name,
        env.CLIENT_URL,
      );
      await sendEmail({ to: targetMembership.user.email, subject, text, html });
    } catch (error) {
      logger.error({ err: error }, "Failed to send administrator-assigned email");
    }

    const response: CreateAdministratorAssignmentResponse = {
      assigned: true,
      assignment: {
        membership: {
          membershipId: targetMembership.id,
          organizationId: membership.organizationId,
          role: "ADMIN",
        },
        member: {
          userId: targetMembership.user.id,
          fullName: targetMembership.user.fullName,
          email: targetMembership.user.email,
          previousRole,
        },
      },
    };
    sendSuccess(res, 201, response);
  },
);

export const getWorkspaceDeletionEligibility = tryCatchWrapper(
  async (req: Request<{ organizationId: string }>, res: Response): Promise<void> => {
    const { organizationId } = req.params;

    const [
      organization,
      memberCount,
      teamCount,
      incidentCount,
      investigationCount,
      invitationCount,
    ] = await Promise.all([
      prisma.organization.findUnique({
        where: { id: organizationId },
        select: { name: true },
      }),
      prisma.membership.count({ where: { organizationId } }),
      prisma.team.count({ where: { organizationId } }),
      prisma.incident.count({ where: { organizationId } }),
      prisma.investigation.count({ where: { incident: { organizationId } } }),
      prisma.invitation.count({
        where: {
          organizationId,
          status: "PENDING",
          expiresAt: { gt: new Date() },
        },
      }),
    ]);

    const response: WorkspaceDeletionEligibility = {
      allowed: true,
      impact: {
        organizationId,
        workspaceName: organization!.name,
        memberCount,
        teamCount,
        incidentCount,
        investigationCount,
        invitationCount,
      },
    };
    sendSuccess(res, 200, response);
  },
);

export const deleteWorkspace = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string }, unknown, DeleteWorkspaceRequest>,
    res: Response,
  ): Promise<void> => {
    const { organizationId } = req.params;
    const { confirmation } = req.body;

    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
      select: { name: true },
    });

    if (confirmation !== organization!.name) {
      sendError(
        res,
        400,
        "WORKSPACE_DELETION_CONFIRMATION_REQUIRED",
        "Enter the workspace name exactly to continue.",
      );
      return;
    }

    await prisma.organization.delete({ where: { id: organizationId } });
    invalidateCachedSession(req.user!.id);

    const response: DeleteWorkspaceResponse = {
      deleted: true,
      organizationId,
      deletedAt: new Date().toISOString(),
    };
    sendSuccess(res, 200, response);
  },
);
