import type { DocsArticle } from "@/features/docs/docs.types";
import {
  assigningRolesArticle,
  creatingTeamsArticle,
  gettingStartedOverview,
  invitingMembersArticle,
  workspaceSetupArticle,
} from "@/features/docs/content/getting-started";
import {
  accountDeletionRequirementsArticle,
  addingAdministratorsArticle,
  memberAndTeamManagementArticle,
  workspaceAdministrationOverview,
  workspaceDeletionArticle,
  workspaceRolesArticle,
} from "@/features/docs/content/workspace-administration";
import {
  accountSecurityOverview,
  emailVerificationArticle,
  notificationPreferencesArticle,
  passwordChangesArticle,
  profileSettingsArticle,
  pwaInstallationAndUpdatesArticle,
} from "@/features/docs/content/account-and-security";

import {
  browserAndPwaRefreshArticle,
  invitationProblemsArticle,
  missingOrStaleWorkspaceDataArticle,
  sessionAndLoginIssuesArticle,
  troubleshootingNotificationPreferencesArticle,
  troubleshootingOverview,
} from "@/features/docs/content/troubleshooting";

export const docsArticles: DocsArticle[] = [
  gettingStartedOverview,
  workspaceSetupArticle,
  invitingMembersArticle,
  assigningRolesArticle,
  creatingTeamsArticle,

  workspaceAdministrationOverview,
  memberAndTeamManagementArticle,
  workspaceRolesArticle,
  addingAdministratorsArticle,
  accountDeletionRequirementsArticle,
  workspaceDeletionArticle,

  accountSecurityOverview,
  profileSettingsArticle,
  passwordChangesArticle,
  emailVerificationArticle,
  notificationPreferencesArticle,
  pwaInstallationAndUpdatesArticle,

  troubleshootingOverview,
  sessionAndLoginIssuesArticle,
  invitationProblemsArticle,
  missingOrStaleWorkspaceDataArticle,
  troubleshootingNotificationPreferencesArticle,
  browserAndPwaRefreshArticle,
];
