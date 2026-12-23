import type { DocsNavigationItem } from "../docs.types";

export const docsNavigation: DocsNavigationItem[] = [
  {
    title: "Getting started",
    slug: "getting-started",
    description: "Set up your Causolve workspace and invite your team.",
    children: [
      {
        title: "Workspace setup",
        slug: "getting-started/workspace-setup",
      },
      {
        title: "Inviting members",
        slug: "getting-started/inviting-members",
      },
      {
        title: "Assigning roles",
        slug: "getting-started/assigning-roles",
      },
      {
        title: "Creating teams",
        slug: "getting-started/creating-teams",
      },
    ],
  },
  {
    title: "Workspace administration",
    slug: "workspace-administration",
    description: "Manage workspace members, teams, roles, and deletion.",
    children: [
      {
        title: "Member and team management",
        slug: "workspace-administration/member-and-team-management",
      },
      {
        title: "Workspace roles",
        slug: "workspace-administration/workspace-roles",
      },
      {
        title: "Adding administrators",
        slug: "workspace-administration/adding-administrators",
      },
      {
        title: "Account deletion requirements",
        slug: "workspace-administration/account-deletion-requirements",
      },
      {
        title: "Workspace deletion",
        slug: "workspace-administration/workspace-deletion",
      },
    ],
  },
  {
    title: "Account and security",
    slug: "account-and-security",
    description: "Manage your profile, password, email, and notifications.",
    children: [
      {
        title: "Profile settings",
        slug: "account-and-security/profile-settings",
      },
      {
        title: "Password changes",
        slug: "account-and-security/password-changes",
      },
      {
        title: "Email verification",
        slug: "account-and-security/email-verification",
      },
      {
        title: "Notification preferences",
        slug: "account-and-security/notification-preferences",
      },
      {
        title: "PWA installation and updates",
        slug: "account-and-security/pwa-installation-and-updates",
      },
    ],
  },
  {
    title: "Troubleshooting",
    slug: "troubleshooting",
    description: "Resolve common account, workspace, and browser issues.",
    children: [
      {
        title: "Session and login issues",
        slug: "troubleshooting/session-and-login-issues",
      },
      {
        title: "Invitation problems",
        slug: "troubleshooting/invitation-problems",
      },
      {
        title: "Missing or stale workspace data",
        slug: "troubleshooting/missing-or-stale-workspace-data",
      },
      {
        title: "Notification preferences",
        slug: "troubleshooting/notification-preferences",
      },
      {
        title: "Browser and PWA refresh",
        slug: "troubleshooting/browser-and-pwa-refresh",
      },
    ],
  },
];

export const flattenDocsNavigation = (items: DocsNavigationItem[]): DocsNavigationItem[] => {
  return items.flatMap((item) => [
    item,
    ...(item.children ? flattenDocsNavigation(item.children) : []),
  ]);
};
