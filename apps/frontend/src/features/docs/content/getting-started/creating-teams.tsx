import type { DocsArticle } from "@/features/docs/docs.types";

export const creatingTeamsArticle: DocsArticle = {
  slug: "getting-started/creating-teams",
  category: "Getting started",
  title: "Creating teams",
  description: "Create teams and organize workspace members for easier management.",
  seo: {
    title: "Creating Teams | Causolve Documentation",
    description:
      "Learn how to create teams, add workspace members, remove members, and view team membership in Causolve.",
  },
  sections: [
    {
      id: "team-overview",
      title: "How teams work",
      content: (
        <p>
          Teams group workspace members together. They help organize people within the workspace and
          make membership easier to manage.
        </p>
      ),
    },
    {
      id: "open-team-settings",
      title: "Open team settings",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Workspace settings.</li>
          <li>Select Teams.</li>
          <li>Review the teams currently available in the workspace.</li>
        </ol>
      ),
    },
    {
      id: "create-team",
      title: "Create a team",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open the Teams page in Workspace settings.</li>
          <li>Select Create team.</li>
          <li>Enter a name for the team.</li>
          <li>Submit the form to create the team.</li>
        </ol>
      ),
    },
    {
      id: "manage-team-members",
      title: "Manage team members",
      content: (
        <p>
          Open the member management action for a team to view and change its membership. The
          workspace member selector contains the people who can be added to that team.
        </p>
      ),
    },
    {
      id: "add-members",
      title: "Add members to a team",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open team member management.</li>
          <li>Select a workspace member.</li>
          <li>Select the add action.</li>
          <li>Review the member under Current members.</li>
        </ol>
      ),
    },
    {
      id: "remove-members",
      title: "Remove members from a team",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open team member management.</li>
          <li>Find the person under Current members.</li>
          <li>Select the remove action for that member.</li>
        </ol>
      ),
    },
    {
      id: "member-count",
      title: "View the team member count",
      content: (
        <p>
          The Teams list displays the current number of members in each team. Open team member
          management when you need to see the members included in a team or change its membership.
        </p>
      ),
    },
  ],
};
