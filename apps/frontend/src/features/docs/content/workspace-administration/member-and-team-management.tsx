import type { DocsArticle } from "@/features/docs/docs.types";

export const memberAndTeamManagementArticle: DocsArticle = {
  slug: "workspace-administration/member-and-team-management",
  category: "Workspace administration",
  title: "Member and team management",
  description:
    "Manage workspace members, invitations, and team membership from Workspace settings.",
  seo: {
    title: "Member and Team Management | Causolve Documentation",
    description:
      "Learn how to review workspace members, manage invitations, and organize members into teams in Causolve.",
  },
  sections: [
    {
      id: "open-member-management",
      title: "Open member management",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Workspace settings.</li>
          <li>Select Members &amp; roles.</li>
        </ol>
      ),
    },
    {
      id: "review-members",
      title: "Review workspace members",
      content: (
        <p>
          The Members &amp; roles page displays the people who belong to the workspace, along with
          their assigned workspace role and professional role.
        </p>
      ),
    },
    {
      id: "manage-invitations",
      title: "Manage invitations",
      content: (
        <p>
          Pending invitations are displayed on the Members &amp; roles page. Administrators can
          resend an invitation or revoke it from the invitations list.
        </p>
      ),
    },
    {
      id: "workspace-and-team-membership",
      title: "Workspace and team membership",
      content: (
        <p>
          Workspace membership and team membership are separate. A person must be a workspace member
          before they can be added to a team.
        </p>
      ),
    },
    {
      id: "open-team-management",
      title: "Open team management",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Workspace settings.</li>
          <li>Select Teams.</li>
          <li>Choose the team whose membership you want to manage.</li>
        </ol>
      ),
    },
    {
      id: "add-team-member",
      title: "Add a member to a team",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open the team's member management dialog.</li>
          <li>Select a workspace member from the member selector.</li>
          <li>Select the add action.</li>
          <li>Confirm that the person appears under Current members.</li>
        </ol>
      ),
    },
    {
      id: "remove-team-member",
      title: "Remove a member from a team",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open the team's member management dialog.</li>
          <li>Find the person under Current members.</li>
          <li>Select the remove action.</li>
        </ol>
      ),
    },
    {
      id: "team-membership-effect",
      title: "What removing a team member does",
      content: (
        <p>
          Removing someone from a team only changes their membership in that team. It does not
          remove them from the workspace.
        </p>
      ),
    },
  ],
};
