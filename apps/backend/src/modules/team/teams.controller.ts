import { Request, Response } from "express";
import { Prisma, prisma, type Role, type JobRole } from "@causolve/database";
import {
  type CreateTeamRequest,
  type UpdateTeamRequest,
  type Team,
  type TeamListResponse,
  type DeleteTeamResponse,
  type WorkspaceMember,
  type WorkspaceMemberListResponse,
  type AddTeamMemberRequest,
  type AddTeamMemberResponse,
  type RemoveTeamMemberResponse,
  PaginationQuerySchema,
} from "contracts";
import tryCatchWrapper from "../../infrastructure/tryCatchWrapper.js";
import { sendSuccess, sendError } from "../../infrastructure/responseHandler.js";
import { env } from "../../infrastructure/keys.js";
import { logger } from "../../infrastructure/logger.js";
import { sendEmail } from "../../infrastructure/email.service.js";
import { teamAddedTemplate } from "../../infrastructure/templates/teamAdded.template.js";
import { teamRemovedTemplate } from "../../infrastructure/templates/teamRemoved.template.js";

const toTeamResponse = (team: {
  id: string;
  organizationId: string;
  name: string;
  memberCount: number;
  createdAt: Date;
  updatedAt: Date;
}): Team => ({
  ...team,
  createdAt: team.createdAt.toISOString(),
  updatedAt: team.updatedAt.toISOString(),
});

const toWorkspaceMemberResponse = (membership: {
  id: string;
  role: Role;
  createdAt: Date;
  user: {
    id: string;
    fullName: string;
    email: string;
    jobRole: JobRole | null;
  };
}): WorkspaceMember => ({
  membershipId: membership.id,
  userId: membership.user.id,
  fullName: membership.user.fullName,
  email: membership.user.email,
  role: membership.role,
  jobRole: membership.user.jobRole,
  joinedAt: membership.createdAt.toISOString(),
});

export const createTeam = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string }, unknown, CreateTeamRequest>,
    res: Response,
  ): Promise<void> => {
    const { organizationId } = req.params;
    const { name } = req.body;

    let team;
    try {
      team = await prisma.team.create({
        data: { organizationId, name },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        sendError(
          res,
          409,
          "TEAM_NAME_TAKEN",
          "A team with this name already exists in this organization",
        );
        return;
      }
      throw error;
    }
    // Brand new - the join table has no rows for it yet.
    const response: Team = toTeamResponse({ ...team, memberCount: 0 });
    sendSuccess(res, 201, response);
  },
);

export const listTeams = tryCatchWrapper(
  async (req: Request<{ organizationId: string }>, res: Response): Promise<void> => {
    const { organizationId } = req.params;

    const result = PaginationQuerySchema.safeParse(req.query);
    if (!result.success) {
      sendError(res, 400, "INVALID_REQUEST", "Invalid pagination parameters.");
      return;
    }
    const { page, limit } = result.data;

    const [teams, totalCount] = await Promise.all([
      prisma.team.findMany({
        where: { organizationId },
        orderBy: { createdAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        include: { _count: { select: { memberships: true } } },
      }),
      prisma.team.count({ where: { organizationId } }),
    ]);

    const response: TeamListResponse = {
      items: teams.map((team) => toTeamResponse({ ...team, memberCount: team._count.memberships })),
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    };
    sendSuccess(res, 200, response);
  },
);

export const getTeam = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string; teamId: string }>,
    res: Response,
  ): Promise<void> => {
    const { organizationId, teamId } = req.params;

    const team = await prisma.team.findFirst({
      where: { id: teamId, organizationId },
      include: { _count: { select: { memberships: true } } },
    });

    if (!team) {
      sendError(res, 404, "TEAM_NOT_FOUND", "Team not found.");
      return;
    }

    const response: Team = toTeamResponse({ ...team, memberCount: team._count.memberships });
    sendSuccess(res, 200, response);
  },
);

export const updateTeam = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string; teamId: string }, unknown, UpdateTeamRequest>,
    res: Response,
  ): Promise<void> => {
    const { organizationId, teamId } = req.params;
    const { name } = req.body;

    const existingTeam = await prisma.team.findFirst({
      where: { id: teamId, organizationId },
    });

    if (!existingTeam) {
      sendError(res, 404, "TEAM_NOT_FOUND", "Team not found.");
      return;
    }

    let team;
    try {
      team = await prisma.team.update({
        where: { id: teamId },
        data: { name },
        include: { _count: { select: { memberships: true } } },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        sendError(
          res,
          409,
          "TEAM_NAME_TAKEN",
          "A team with this name already exists in this organization.",
        );
        return;
      }
      throw error;
    }

    const response: Team = toTeamResponse({ ...team, memberCount: team._count.memberships });
    sendSuccess(res, 200, response);
  },
);

export const deleteTeam = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string; teamId: string }>,
    res: Response,
  ): Promise<void> => {
    const { organizationId, teamId } = req.params;

    const existingTeam = await prisma.team.findFirst({
      where: { id: teamId, organizationId },
    });

    if (!existingTeam) {
      sendError(res, 404, "TEAM_NOT_FOUND", "Team not found.");
      return;
    }

    await prisma.team.delete({ where: { id: teamId } });

    const response: DeleteTeamResponse = { deleted: true };

    sendSuccess(res, 200, response);
  },
);

export const listWorkspaceMembers = tryCatchWrapper(
  async (req: Request<{ organizationId: string }>, res: Response): Promise<void> => {
    const { organizationId } = req.params;

    const result = PaginationQuerySchema.safeParse(req.query);
    if (!result.success) {
      sendError(res, 400, "INVALID_REQUEST", "Invalid pagination parameters.");
      return;
    }
    const { page, limit } = result.data;

    const [memberships, totalCount] = await Promise.all([
      prisma.membership.findMany({
        where: { organizationId },
        orderBy: { createdAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          role: true,
          createdAt: true,
          user: {
            select: { id: true, fullName: true, email: true, jobRole: true },
          },
        },
      }),
      prisma.membership.count({ where: { organizationId } }),
    ]);

    const response: WorkspaceMemberListResponse = {
      items: memberships.map(toWorkspaceMemberResponse),
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    };
    sendSuccess(res, 200, response);
  },
);

export const listTeamMembers = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string; teamId: string }>,
    res: Response,
  ): Promise<void> => {
    const { organizationId, teamId } = req.params;

    const team = await prisma.team.findFirst({
      where: { id: teamId, organizationId },
    });
    if (!team) {
      sendError(res, 404, "TEAM_NOT_FOUND", "Team not found.");
      return;
    }

    const result = PaginationQuerySchema.safeParse(req.query);
    if (!result.success) {
      sendError(res, 400, "INVALID_REQUEST", "Invalid pagination parameters.");
      return;
    }
    const { page, limit } = result.data;

    const [teamMemberships, totalCount] = await Promise.all([
      prisma.teamMembership.findMany({
        where: { teamId },
        orderBy: { createdAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          membership: {
            select: {
              id: true,
              role: true,
              createdAt: true,
              user: {
                select: {
                  id: true,
                  fullName: true,
                  email: true,
                  jobRole: true,
                },
              },
            },
          },
        },
      }),
      prisma.teamMembership.count({ where: { teamId } }),
    ]);

    const response: WorkspaceMemberListResponse = {
      items: teamMemberships.map((teamMembership) =>
        toWorkspaceMemberResponse(teamMembership.membership),
      ),
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    };
    sendSuccess(res, 200, response);
  },
);

export const addTeamMember = tryCatchWrapper(
  async (
    req: Request<{ organizationId: string; teamId: string }, unknown, AddTeamMemberRequest>,
    res: Response,
  ): Promise<void> => {
    const { organizationId, teamId } = req.params;
    const { membershipId } = req.body;

    const team = await prisma.team.findFirst({
      where: { id: teamId, organizationId },
      include: { organization: { select: { name: true } } },
    });
    if (!team) {
      sendError(res, 404, "TEAM_NOT_FOUND", "Team not found.");
      return;
    }

    // Tenant safety: this membershipId must belong to the SAME organization
    // as the team - never trust it just because it parsed as a valid id.
    const membership = await prisma.membership.findFirst({
      where: { id: membershipId, organizationId },
      select: {
        id: true,
        role: true,
        createdAt: true,
        user: {
          select: { id: true, fullName: true, email: true, jobRole: true },
        },
      },
    });
    if (!membership) {
      sendError(
        res,
        404,
        "WORKSPACE_MEMBER_NOT_FOUND",
        "This member does not belong to this organization.",
      );
      return;
    }

    try {
      await prisma.teamMembership.create({ data: { teamId, membershipId } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        sendError(res, 409, "TEAM_MEMBER_ALREADY_EXISTS", "This member is already on this team.");
        return;
      }
      throw error;
    }

    try {
      const { subject, text, html } = teamAddedTemplate(
        membership.user.fullName,
        team.name,
        team.organization.name,
        env.CLIENT_URL,
      );
      await sendEmail({ to: membership.user.email, subject, text, html });
    } catch (error) {
      logger.error({ err: error }, "Failed to send team-added email");
    }

    const response: AddTeamMemberResponse = {
      added: true,
      member: toWorkspaceMemberResponse(membership),
    };
    sendSuccess(res, 201, response);
  },
);

export const removeTeamMember = tryCatchWrapper(
  async (
    req: Request<{
      organizationId: string;
      teamId: string;
      membershipId: string;
    }>,
    res: Response,
  ): Promise<void> => {
    const { organizationId, teamId, membershipId } = req.params;

    const team = await prisma.team.findFirst({
      where: { id: teamId, organizationId },
      include: { organization: { select: { name: true } } },
    });
    if (!team) {
      sendError(res, 404, "TEAM_NOT_FOUND", "Team not found.");
      return;
    }

    const existing = await prisma.teamMembership.findUnique({
      where: { teamId_membershipId: { teamId, membershipId } },
      select: {
        id: true,
        membership: { select: { user: { select: { fullName: true, email: true } } } },
      },
    });
    if (!existing) {
      sendError(res, 404, "TEAM_MEMBER_NOT_FOUND", "This member is not on this team.");
      return;
    }

    await prisma.teamMembership.delete({ where: { id: existing.id } });

    try {
      const { subject, text, html } = teamRemovedTemplate(
        existing.membership.user.fullName,
        team.name,
        team.organization.name,
      );
      await sendEmail({ to: existing.membership.user.email, subject, text, html });
    } catch (error) {
      logger.error({ err: error }, "Failed to send team-removed email");
    }

    const response: RemoveTeamMemberResponse = { removed: true };
    sendSuccess(res, 200, response);
  },
);
