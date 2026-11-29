import { Request, Response } from "express";
import { Prisma, prisma } from "@causolve/database";
import type { UpdateWorkspaceSettingsRequest, WorkspaceSettings } from "contracts";
import tryCatchWrapper from "../../infrastructure/tryCatchWrapper.js";
import { sendSuccess, sendError } from "../../infrastructure/responseHandler.js";
import { invalidateCachedSession } from "../../infrastructure/sessionCache.js";

export const updateWorkspaceSettings = tryCatchWrapper(
  async (
    req: Request<unknown, unknown, UpdateWorkspaceSettingsRequest>,
    res: Response,
  ): Promise<void> => {
    const { name, slug, teamSize } = req.body;
    const organizationId = req.membership!.organizationId;

    let organization;
    try {
      organization = await prisma.organization.update({
        where: { id: organizationId },
        data: { name, slug, teamSize },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        sendError(res, 409, "SLUG_TAKEN", "This workspace URL is already in use.");
        return;
      }
      throw error;
    }

    // Only the acting admin's own cached GET /auth/session entry - not every
    // other member of this org. A rename is rare and, briefly stale for
    // everyone else, low-stakes; they'll self-correct within the cache's
    // short TTL. Sweeping every member's entry here would need an extra
    // membership query for a benefit that doesn't justify the complexity.
    invalidateCachedSession(req.user!.id);

    const response: WorkspaceSettings = {
      organizationId: organization.id,
      name: organization.name,
      slug: organization.slug,
      teamSize: organization.teamSize,
    };
    sendSuccess(res, 200, response);
  },
);
