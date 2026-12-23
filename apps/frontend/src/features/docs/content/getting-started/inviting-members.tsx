import type { DocsArticle } from "@/features/docs/docs.types";

export const invitingMembersArticle: DocsArticle = {
  slug: "getting-started/inviting-members",
  category: "Getting started",
  title: "Inviting members",
  description:
    "Invite people to your workspace and assign the appropriate workspace and professional roles.",
  seo: {
    title: "Inviting Workspace Members | Causolve Documentation",
    description:
      "Learn how to invite workspace members, assign roles, manage invitations, and add administrators in Causolve.",
  },
  sections: [
    {
      id: "when-to-invite",
      title: "When to invite members",
      content: (
        <p>
          You can invite people during workspace setup or later from Workspace settings. Invitations
          allow people to join your workspace using their email address.
        </p>
      ),
    },
    {
      id: "open-invitation-form",
      title: "Open the invitation form",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Workspace settings.</li>
          <li>Go to Members &amp; roles.</li>
          <li>Select Invite members.</li>
        </ol>
      ),
    },
    {
      id: "complete-invitation",
      title: "Complete an invitation",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Enter the person's email address.</li>
          <li>Select their workspace role.</li>
          <li>Select their professional job role.</li>
          <li>Select Add another to include another invitation, if needed.</li>
          <li>Select Send invitations.</li>
        </ol>
      ),
    },
    {
      id: "workspace-role",
      title: "Choose a workspace role",
      content: (
        <>
          <p>
            The workspace role determines the person's responsibilities and access within the
            workspace.
          </p>

          <ul className="mt-4 list-disc space-y-2 pl-5">
            <li>
              <strong>Administrator:</strong> manages workspace members, settings, teams, and
              administrative actions.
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

          <p className="mt-4">
            The workspace role can be selected in the standard invitation form.
          </p>
        </>
      ),
    },
    {
      id: "professional-role",
      title: "Choose a professional role",
      content: (
        <p>
          The professional role describes the person's area of expertise. It is separate from their
          workspace role and does not determine their workspace permissions.
        </p>
      ),
    },
    {
      id: "multiple-invitations",
      title: "Send multiple invitations",
      content: (
        <p>
          Select Add another in the invitation form to add more invitation rows. Each person can
          have a separate email address, workspace role, and professional role before the
          invitations are sent.
        </p>
      ),
    },
    {
      id: "administrator-invitations",
      title: "Invite an administrator",
      content: (
        <>
          <p>
            Administrators can add another administrator from the Members &amp; roles page. Select
            Add administrator to choose how administrator access should be granted.
          </p>

          <ul className="mt-4 list-disc space-y-3 pl-5">
            <li>
              <strong>Existing member:</strong> select an existing workspace member and confirm the
              administrator assignment. Their workspace role changes to Administrator.
            </li>

            <li>
              <strong>New member:</strong> select New member to open the invitation form. The
              Workspace role is set to Administrator and cannot be changed in that invitation flow.
            </li>
          </ul>

          <p className="mt-4">
            Adding another administrator does not remove administrator access from the administrator
            who started the action.
          </p>
        </>
      ),
    },
    {
      id: "invitation-acceptance",
      title: "After an invitation is sent",
      content: (
        <p>
          The invited person must open the invitation and complete the acceptance flow using the
          invited email address. After acceptance, they become a member of the workspace with the
          assigned role.
        </p>
      ),
    },
    {
      id: "manage-pending-invitations",
      title: "Manage pending invitations",
      content: (
        <p>
          Pending invitations are listed on the Members &amp; roles page. Administrators can resend
          an invitation or revoke it from the invitations list.
        </p>
      ),
    },
  ],
};
