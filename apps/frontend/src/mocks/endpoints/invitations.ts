import {
  CreateInvitationRequestSchema,
  CreateInvitationResponseSchema,
  InvitationListResponseSchema,
  InvitationSchema,
  ResendInvitationResponseSchema,
  RevokeInvitationResponseSchema,
  type InvitationListItem,
} from "contracts/invitations/index";
import { http, HttpResponse } from "msw";
import { apiEndpoint } from "@/lib/api/api-config";
import { getAuthSession } from "@/mocks/auth-state";
import { getMockWorkspaceMembers } from "@/mocks/state/workspace-members";
import { apiError } from "@/mocks/utils";

const STORAGE_KEY = "causolve_mock_invitations";
const DAY_MS = 24 * 60 * 60 * 1000;

const createId = () => globalThis.crypto?.randomUUID?.() ?? `mock-${Date.now()}`;

const requireWorkspace = (organizationId: string) => {
  const session = getAuthSession();

  if (!session.authenticated) {
    return HttpResponse.json(apiError("UNAUTHENTICATED", "You must be signed in."), {
      status: 401,
    });
  }

  if (session.activeWorkspace?.organizationId !== organizationId) {
    return HttpResponse.json(apiError("ORGANIZATION_NOT_FOUND", "Organization not found."), {
      status: 404,
    });
  }

  if (session.membership?.role !== "ADMIN") {
    return HttpResponse.json(apiError("FORBIDDEN", "Administrator access is required."), {
      status: 403,
    });
  }

  return null;
};

const seedInvitations = (organizationId: string): InvitationListItem[] => {
  const workspaceMembers = getMockWorkspaceMembers();

  const invitedBy = {
    id: workspaceMembers[0]?.userId ?? "00000000-0000-4000-8000-000000000000",
    fullName: workspaceMembers[0]?.fullName ?? "Causolve administrator",
  };

  return workspaceMembers.map((member, index) => {
    const createdAt = member.joinedAt;
    const invitation = InvitationSchema.parse({
      id: `26262626-2626-4626-8626-${String(index + 1).padStart(12, "0")}`,
      organizationId,
      email: member.email,
      role: member.role,
      jobRole: member.jobRole,
      status: "ACCEPTED",
      invitedBy,
      createdAt,
      expiresAt: new Date(Date.parse(createdAt) + 30 * DAY_MS).toISOString(),
      acceptedAt: createdAt,
      revokedAt: null,
    });

    return {
      id: invitation.id,
      email: invitation.email,
      role: invitation.role,
      jobRole: invitation.jobRole,
      status: invitation.status,
      invitedBy: invitation.invitedBy,
      createdAt: invitation.createdAt,
      expiresAt: invitation.expiresAt,
    };
  });
};

const readInvitations = (organizationId: string): InvitationListItem[] => {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;

    if (!Array.isArray(parsed)) return seedInvitations(organizationId);

    const result = parsed.filter(
      (item): item is InvitationListItem =>
        InvitationListResponseSchema.shape.invitations.element.safeParse(item).success,
    );

    return result.length > 0 ? result : seedInvitations(organizationId);
  } catch {
    return seedInvitations(organizationId);
  }
};

const writeInvitations = (invitations: InvitationListItem[]) => {
  globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(invitations));
};

const listResponse = (invitations: InvitationListItem[], page: number, limit: number) => {
  const start = (page - 1) * limit;
  return InvitationListResponseSchema.parse({
    invitations: invitations.slice(start, start + limit),
    page,
    limit,
    totalCount: invitations.length,
    totalPages: Math.ceil(invitations.length / limit),
  });
};

export const listInvitations = http.get(
  apiEndpoint("/organizations/:organizationId/invitations"),
  ({ params, request }) => {
    const organizationId = String(params.organizationId);
    const authenticationError = requireWorkspace(organizationId);
    if (authenticationError) return authenticationError;

    const url = new URL(request.url);
    const page = Math.max(Number(url.searchParams.get("page") ?? 1), 1);
    const limit = Math.max(Number(url.searchParams.get("limit") ?? 10), 1);

    return HttpResponse.json(listResponse(readInvitations(organizationId), page, limit));
  },
);

export const createInvitation = http.post(
  apiEndpoint("/organizations/:organizationId/invitations"),
  async ({ params, request }) => {
    const organizationId = String(params.organizationId);
    const authenticationError = requireWorkspace(organizationId);
    if (authenticationError) return authenticationError;

    const session = getAuthSession();
    if (!session.authenticated) {
      return HttpResponse.json(apiError("UNAUTHENTICATED", "You must be signed in."), {
        status: 401,
      });
    }

    const result = CreateInvitationRequestSchema.safeParse(await request.json());
    if (!result.success) {
      return HttpResponse.json(apiError("INVALID_REQUEST", "Invitation details are invalid."), {
        status: 400,
      });
    }

    const invitations = readInvitations(organizationId);
    const now = new Date().toISOString();
    const invitation = InvitationSchema.parse({
      id: createId(),
      organizationId,
      ...result.data,
      status: "PENDING",
      invitedBy: {
        id: session.user.id,
        fullName: session.user.fullName,
      },
      createdAt: now,
      expiresAt: new Date(Date.now() + 7 * DAY_MS).toISOString(),
      acceptedAt: null,
      revokedAt: null,
    });
    const next = [...invitations, invitation];
    writeInvitations(next);

    return HttpResponse.json(CreateInvitationResponseSchema.parse({ invitation }), { status: 201 });
  },
);

export const resendInvitation = http.post(
  apiEndpoint("/organizations/:organizationId/invitations/:invitationId/resend"),
  ({ params }) => {
    const organizationId = String(params.organizationId);
    const authenticationError = requireWorkspace(organizationId);
    if (authenticationError) return authenticationError;

    const invitationId = String(params.invitationId);
    const invitations = readInvitations(organizationId);
    const invitation = invitations.find((item) => item.id === invitationId);
    if (!invitation) {
      return HttpResponse.json(apiError("INVITATION_NOT_FOUND", "Invitation not found."), {
        status: 404,
      });
    }

    const expiresAt = new Date(Date.now() + 7 * DAY_MS).toISOString();
    writeInvitations(
      invitations.map((item) => (item.id === invitationId ? { ...item, expiresAt } : item)),
    );

    return HttpResponse.json(ResendInvitationResponseSchema.parse({ invitationId, expiresAt }));
  },
);

export const revokeInvitation = http.post(
  apiEndpoint("/organizations/:organizationId/invitations/:invitationId/revoke"),
  ({ params }) => {
    const organizationId = String(params.organizationId);
    const authenticationError = requireWorkspace(organizationId);
    if (authenticationError) return authenticationError;

    const invitationId = String(params.invitationId);
    const invitations = readInvitations(organizationId);
    const invitation = invitations.find((item) => item.id === invitationId);
    if (!invitation) {
      return HttpResponse.json(apiError("INVITATION_NOT_FOUND", "Invitation not found."), {
        status: 404,
      });
    }

    const revokedAt = new Date().toISOString();
    writeInvitations(
      invitations.map((item) =>
        item.id === invitationId ? { ...item, status: "REVOKED", revokedAt } : item,
      ),
    );

    return HttpResponse.json(
      RevokeInvitationResponseSchema.parse({ invitationId, status: "REVOKED", revokedAt }),
    );
  },
);
