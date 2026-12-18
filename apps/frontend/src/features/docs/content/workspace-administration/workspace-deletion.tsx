import type { DocsArticle } from "@/features/docs/docs.types";

export const workspaceDeletionArticle: DocsArticle = {
  slug: "workspace-administration/workspace-deletion",
  category: "Workspace administration",
  title: "Workspace deletion",
  description:
    "Learn how workspace deletion works and what must be confirmed before the action can be completed.",
  seo: {
    title: "Workspace Deletion | Causolve Documentation",
    description:
      "Learn how to review workspace deletion requirements, acknowledge data loss, and confirm workspace deletion in Causolve.",
  },
  sections: [
    {
      id: "workspace-deletion-impact",
      title: "What workspace deletion affects",
      content: (
        <p>
          Workspace deletion permanently removes the workspace and its associated data. This
          includes workspace members, teams, incidents, investigations, and invitations.
        </p>
      ),
    },
    {
      id: "who-can-delete",
      title: "Who can delete a workspace",
      content: (
        <p>
          Workspace deletion is restricted to administrators. Causolve checks whether the workspace
          is eligible for deletion before enabling the confirmation form.
        </p>
      ),
    },
    {
      id: "review-deletion-impact",
      title: "Review the deletion impact",
      content: (
        <p>
          The deletion dialog displays the number of members, teams, incidents, investigations, and
          invitations that will be affected. Review these values before continuing.
        </p>
      ),
    },
    {
      id: "acknowledge-data-loss",
      title: "Acknowledge permanent data loss",
      content: (
        <p>
          Select the acknowledgement checkbox to confirm that you understand the workspace data will
          be permanently deleted.
        </p>
      ),
    },
    {
      id: "confirm-workspace-name",
      title: "Confirm the workspace name",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Review the workspace name shown in the dialog.</li>
          <li>Type the exact workspace name into the confirmation field.</li>
          <li>Verify that the Delete workspace action becomes available.</li>
        </ol>
      ),
    },
    {
      id: "complete-deletion",
      title: "Complete workspace deletion",
      content: (
        <p>
          After the deletion requirements are satisfied, select Delete workspace to submit the
          action. This action cannot be undone.
        </p>
      ),
    },
    {
      id: "deletion-unavailable",
      title: "When deletion is unavailable",
      content: (
        <p>
          If the workspace is not eligible for deletion, the confirmation action remains
          unavailable. Review the message shown in the dialog and resolve the requirement before
          trying again.
        </p>
      ),
    },
  ],
};
