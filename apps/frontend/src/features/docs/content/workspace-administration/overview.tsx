import type { DocsArticle } from "@/features/docs/docs.types";

export const workspaceAdministrationOverview: DocsArticle = {
  slug: "workspace-administration",
  category: "Workspace administration",
  title: "Workspace administration",
  description: "Manage workspace members, teams, roles, and administrative actions.",
  seo: {
    title: "Workspace Administration | Causolve Documentation",
    description:
      "Learn how to manage workspace members, roles, teams, administrators, and workspace deletion in Causolve.",
  },
  sections: [
    {
      id: "overview",
      title: "Overview",
      content: (
        <p>
          Workspace administration gives administrators control over workspace membership, roles,
          teams, and workspace-level settings.
        </p>
      ),
    },
    {
      id: "administrative-responsibility",
      title: "Administrative responsibility",
      content: (
        <p>
          Administrative actions can affect every member of the workspace. Review changes carefully
          before saving or confirming them.
        </p>
      ),
    },
    {
      id: "available-guides",
      title: "Administration guides",
      content: (
        <p>
          Use the navigation to learn about member management, workspace roles, administrator
          access, account deletion, and workspace deletion.
        </p>
      ),
    },
  ],
};
