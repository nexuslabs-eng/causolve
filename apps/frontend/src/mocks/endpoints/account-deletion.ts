import {
  AccountDeletionEligibilitySchema,
  AccountDeletionRequestSchema,
  ConfirmAccountDeletionRequestSchema,
  ConfirmAccountDeletionResponseSchema,
  CreateAccountDeletionRequestResponseSchema,
  CreateAccountDeletionRequestSchema,
  type AccountDeletionRequest,
} from "contracts/account-management/account-deletion.schema";
import { http, HttpResponse } from "msw";

import { apiEndpoint } from "@/lib/api/api-config";
import { clearMockSession, getAuthSession } from "@/mocks/auth-state";
import { getMockWorkspaceMembers } from "@/mocks/state/workspace-members";
import { apiError } from "@/mocks/utils";

const deletionRequests = new Map<string, AccountDeletionRequest>();

const createId = () => globalThis.crypto?.randomUUID?.() ?? "00000000-0000-4000-8000-000000000000";

const getEligibility = () => {
  const session = getAuthSession();

  if (!session.authenticated) return null;

  const workspace = session.activeWorkspace;
  const membership = session.membership;

  if (!workspace || !membership) {
    return AccountDeletionEligibilitySchema.parse({
      allowed: true,
      requiresAdministratorAssignment: false,
      workspaces: [],
    });
  }

  const members = getMockWorkspaceMembers();
  const activeAdminCount =
    members.filter((member) => member.role === "ADMIN").length +
    (members.some((member) => member.membershipId === membership.membershipId) ? 0 : 1);
  const isSoleAdmin = membership.role === "ADMIN" && activeAdminCount <= 1;

  return AccountDeletionEligibilitySchema.parse({
    allowed: !isSoleAdmin,
    requiresAdministratorAssignment: isSoleAdmin,
    workspaces: [
      {
        organizationId: workspace.organizationId,
        workspaceName: workspace.name,
        currentRole: membership.role,
        activeAdminCount,
        isSoleAdmin,
        requiresAdministratorAssignment: isSoleAdmin,
      },
    ],
  });
};

export const getAccountDeletionEligibility = http.get(
  apiEndpoint("/account/deletion/eligibility"),
  () => {
    const session = getAuthSession();

    if (!session.authenticated) {
      return HttpResponse.json(apiError("UNAUTHENTICATED", "You must be signed in."), {
        status: 401,
      });
    }

    return HttpResponse.json(getEligibility());
  },
);

export const createAccountDeletionRequest = http.post(
  apiEndpoint("/account/deletion"),
  async ({ request }) => {
    const session = getAuthSession();
    if (!session.authenticated) {
      return HttpResponse.json(apiError("UNAUTHENTICATED", "You must be signed in."), {
        status: 401,
      });
    }

    const result = CreateAccountDeletionRequestSchema.safeParse(await request.json());
    if (!result.success) {
      return HttpResponse.json(
        apiError(
          "ACCOUNT_DELETION_CONFIRMATION_REQUIRED",
          "Acknowledge the account deletion impact.",
        ),
        { status: 400 },
      );
    }

    const eligibility = getEligibility();
    if (!eligibility?.allowed) {
      return HttpResponse.json(
        apiError(
          "ADMINISTRATOR_ASSIGNMENT_REQUIRED",
          "Add another administrator before deleting your account.",
        ),
        { status: 409 },
      );
    }

    const now = new Date().toISOString();
    const deletionRequest = AccountDeletionRequestSchema.parse({
      id: createId(),
      scope: "PERSONAL_ACCOUNT",
      status: "PENDING_CONFIRMATION",
      requiresAdministratorAssignment: false,
      blockingOrganizationIds: [],
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    });

    deletionRequests.set(session.user.id, deletionRequest);
    return HttpResponse.json(
      CreateAccountDeletionRequestResponseSchema.parse({ deletionRequest }),
      { status: 201 },
    );
  },
);

export const confirmAccountDeletion = http.post(
  apiEndpoint("/account/deletion/confirm"),
  async ({ request }) => {
    const session = getAuthSession();
    if (!session.authenticated) {
      return HttpResponse.json(apiError("UNAUTHENTICATED", "You must be signed in."), {
        status: 401,
      });
    }

    const result = ConfirmAccountDeletionRequestSchema.safeParse(await request.json());
    if (!result.success) {
      return HttpResponse.json(
        apiError("ACCOUNT_DELETION_CONFIRMATION_REQUIRED", "Type DELETE MY ACCOUNT to confirm."),
        { status: 400 },
      );
    }

    if (!deletionRequests.has(session.user.id)) {
      return HttpResponse.json(
        apiError("ACCOUNT_DELETION_NOT_FOUND", "Create an account deletion request first."),
        { status: 404 },
      );
    }

    deletionRequests.delete(session.user.id);
    clearMockSession();

    return HttpResponse.json(
      ConfirmAccountDeletionResponseSchema.parse({ deleted: true, loggedOut: true }),
    );
  },
);
