import type { DocsArticle } from "@/features/docs/docs.types";

export const workspaceRolesArticle: DocsArticle = {
  slug: "workspace-administration/workspace-roles",
  category: "Workspace administration",
  title: "Workspace roles",
  description:
    "Understand the workspace roles available in Causolve and how they affect member access.",
  seo: {
    title: "Workspace Roles and Permissions | Causolve Documentation",
    description:
      "Understand the Administrator, Engineer, Incident commander, and Observer roles available in Causolve.",
  },
  sections: [
    {
      id: "role-purpose",
      title: "What workspace roles control",
      content: (
        <p>
          A workspace role describes a person's responsibilities and access within the workspace.
          Choose the role that best matches the person's work.
        </p>
      ),
    },
    {
      id: "administrator",
      title: "Administrator",
      content: (
        <p>
          Administrators can manage workspace members, invitations, teams, workspace settings, and
          other administrative actions available to them.
        </p>
      ),
    },
    {
      id: "engineer",
      title: "Engineer",
      content: (
        <p>Engineers participate in engineering and incident-response work within the workspace.</p>
      ),
    },
    {
      id: "incident-commander",
      title: "Incident commander",
      content: (
        <p>
          Incident commanders coordinate incident-response activity and help guide the investigation
          process.
        </p>
      ),
    },
    {
      id: "observer",
      title: "Observer",
      content: (
        <p>
          Observers can view workspace information without the administrative control assigned to
          administrators.
        </p>
      ),
    },
    {
      id: "assign-roles",
      title: "Assign a workspace role",
      content: (
        <p>
          Select a workspace role when inviting a new member. To give an existing member
          administrator access, use Add administrator from the Members &amp; roles page.
        </p>
      ),
    },
    {
      id: "professional-role",
      title: "Workspace role and professional role",
      content: (
        <p>
          The workspace role determines access within Causolve. The professional role describes the
          person's area of expertise. These values are separate and serve different purposes.
        </p>
      ),
    },
  ],
};
