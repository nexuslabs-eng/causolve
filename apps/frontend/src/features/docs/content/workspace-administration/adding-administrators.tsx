import type { DocsArticle } from "@/features/docs/docs.types";

export const addingAdministratorsArticle: DocsArticle = {
  slug: "workspace-administration/adding-administrators",
  category: "Workspace administration",
  title: "Adding administrators",
  description:
    "Add administrator access to an existing workspace member or invite a new administrator.",
  seo: {
    title: "Adding Administrators | Causolve Documentation",
    description:
      "Learn how administrators can promote an existing workspace member or invite a new administrator in Causolve.",
  },
  sections: [
    {
      id: "administrator-access",
      title: "Who can add administrators",
      content: (
        <p>
          An existing administrator can add another administrator from the Members &amp; roles page
          in Workspace settings.
        </p>
      ),
    },
    {
      id: "open-add-administrator",
      title: "Open Add administrator",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Workspace settings.</li>
          <li>Select Members &amp; roles.</li>
          <li>Select Add administrator.</li>
        </ol>
      ),
    },
    {
      id: "existing-member",
      title: "Add an existing member",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Select Existing member.</li>
          <li>Choose a current workspace member.</li>
          <li>Submit the administrator assignment.</li>
          <li>Confirm that the member now has the Administrator role.</li>
        </ol>
      ),
    },
    {
      id: "new-member",
      title: "Invite a new administrator",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Select New member.</li>
          <li>Complete the invitation form.</li>
          <li>Enter the person's email address.</li>
          <li>Select their professional role.</li>
          <li>Send the invitation.</li>
        </ol>
      ),
    },
    {
      id: "administrator-role-lock",
      title: "Administrator role for new members",
      content: (
        <p>
          When the invitation is opened through Add administrator, the Workspace role is set to
          Administrator automatically. The role cannot be changed in that invitation flow.
        </p>
      ),
    },
    {
      id: "existing-access",
      title: "Existing administrator access",
      content: (
        <p>
          Adding another administrator does not remove administrator access from the administrator
          who started the action. Both administrators can continue managing the workspace according
          to their access.
        </p>
      ),
    },
    {
      id: "invitation-completion",
      title: "New administrator invitations",
      content: (
        <p>
          A newly invited person must complete the invitation acceptance flow before becoming a
          member of the workspace.
        </p>
      ),
    },
  ],
};
