import type { DocsArticle } from "@/features/docs/docs.types";

export const missingOrStaleWorkspaceDataArticle: DocsArticle = {
  slug: "troubleshooting/missing-or-stale-workspace-data",
  category: "Troubleshooting",
  title: "Missing or stale workspace data",
  description:
    "Troubleshoot workspace pages that do not show the latest members, teams, invitations, or settings.",
  seo: {
    title: "Missing or Stale Workspace Data | Causolve Documentation",
    description:
      "Learn how to refresh workspace data and troubleshoot delayed updates for members, teams, invitations, and settings in Causolve.",
  },
  sections: [
    {
      id: "identify-stale-data",
      title: "Identify stale workspace data",
      content: (
        <p>
          Workspace data may appear stale when a recent change is not yet visible. This can affect
          member lists, team membership, invitations, roles, or workspace settings.
        </p>
      ),
    },
    {
      id: "retry-request",
      title: "Retry the page request",
      content: (
        <p>
          If the page displays a retry action, select it to request the latest data again. Review
          the page after the request completes.
        </p>
      ),
    },
    {
      id: "refresh-page",
      title: "Refresh the page",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Finish or save any work currently in progress.</li>
          <li>Refresh the current Causolve page.</li>
          <li>Return to the workspace page that showed stale data.</li>
        </ol>
      ),
    },
    {
      id: "member-and-team-changes",
      title: "Check member and team changes",
      content: (
        <p>
          After adding or removing a member, check the relevant Members &amp; roles or Teams page
          again. Team membership and workspace membership are separate, so a change in one place may
          not change the other.
        </p>
      ),
    },
    {
      id: "invitation-changes",
      title: "Check invitation changes",
      content: (
        <p>
          After sending, resending, or revoking an invitation, return to the invitations list and
          confirm that the current invitation status is displayed.
        </p>
      ),
    },
    {
      id: "updated-role",
      title: "Check administrator changes",
      content: (
        <p>
          After promoting an existing member to Administrator, reload the Members &amp; roles page
          and confirm that the member's workspace role has changed.
        </p>
      ),
    },
    {
      id: "persistent-data-problem",
      title: "When the data remains stale",
      content: (
        <p>
          If the latest data still does not appear after retrying and refreshing the page, record
          the page, action, and message shown by Causolve and contact your workspace support
          contact.
        </p>
      ),
    },
  ],
};
