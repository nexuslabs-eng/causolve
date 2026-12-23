import type { DocsArticle } from "@/features/docs/docs.types";

export const assigningRolesArticle: DocsArticle = {
  slug: "getting-started/assigning-roles",
  category: "Getting started",
  title: "Assigning workspace roles",
  description: "Understand workspace roles and how access is assigned to members.",
  seo: {
    title: "Workspace Roles | Causolve Documentation",
    description:
      "Learn what each Causolve workspace role means and how to assign roles when inviting members or adding administrators.",
  },
  sections: [
    {
      id: "role-overview",
      title: "How workspace roles work",
      content: (
        <p>
          A workspace role determines the level of access a person has within the workspace. Assign
          the role that best matches the person's responsibilities.
        </p>
      ),
    },
    {
      id: "available-roles",
      title: "Available workspace roles",
      content: (
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Administrator:</strong> manages workspace members, teams, workspace settings,
            invitations, and other administrative actions.
          </li>
          <li>
            <strong>Engineer:</strong> participates in engineering and incident-response work.
          </li>
          <li>
            <strong>Incident commander:</strong> coordinates incident-response activity.
          </li>
          <li>
            <strong>Observer:</strong> provides visibility without administrative control.
          </li>
        </ul>
      ),
    },
    {
      id: "assign-role-during-invitation",
      title: "Assign a role during an invitation",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Workspace settings.</li>
          <li>Go to Members &amp; roles.</li>
          <li>Select Invite members.</li>
          <li>Enter the person's email address.</li>
          <li>Select a workspace role.</li>
          <li>Select the person's professional role.</li>
          <li>Send the invitation.</li>
        </ol>
      ),
    },
    {
      id: "add-administrator",
      title: "Add an administrator",
      content: (
        <>
          <p>
            Administrator access is granted through the Add administrator action on the Members
            &amp; roles page.
          </p>

          <ol className="mt-4 list-decimal space-y-3 pl-5">
            <li>Select Add administrator.</li>
            <li>Choose whether the person is an existing or new member.</li>
          </ol>

          <ul className="mt-4 list-disc space-y-3 pl-5">
            <li>
              <strong>Existing member:</strong> select the member and confirm the assignment. Their
              workspace role changes to Administrator.
            </li>
            <li>
              <strong>New member:</strong> select New member. The invitation form opens with
              Administrator selected as the workspace role.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "professional-role",
      title: "Workspace role and professional role",
      content: (
        <p>
          The workspace role controls access within Causolve. The professional role describes the
          person's area of expertise. These are separate values and serve different purposes.
        </p>
      ),
    },
    {
      id: "role-changes",
      title: "Changing a member's role",
      content: (
        <p>
          The current Members &amp; roles flow provides a dedicated path for promoting an existing
          member to Administrator. General workspace role changes for existing members are not
          performed through the standard invitation form.
        </p>
      ),
    },
  ],
};
