import type { DocsArticle } from "@/features/docs/docs.types";

export const accountDeletionRequirementsArticle: DocsArticle = {
  slug: "workspace-administration/account-deletion-requirements",
  category: "Workspace administration",
  title: "Account deletion requirements",
  description:
    "Understand the workspace requirement that may prevent an administrator from deleting their personal account.",
  seo: {
    title: "Account Deletion Requirements | Causolve Documentation",
    description:
      "Learn when an administrator can delete a personal Causolve account and when another administrator must be added first.",
  },
  sections: [
    {
      id: "personal-account-deletion",
      title: "Personal account deletion",
      content: (
        <p>
          Personal account deletion removes your account from Causolve. Before deleting your
          account, review the workspace access requirement for administrators.
        </p>
      ),
    },
    {
      id: "administrator-requirement",
      title: "Administrator requirement",
      content: (
        <p>
          An administrator cannot delete their personal account while they are the only active
          administrator in the workspace. Another active administrator must be available before the
          account can be deleted.
        </p>
      ),
    },
    {
      id: "add-administrator-first",
      title: "Add another administrator",
      content: (
        <>
          <p>
            If you are the only administrator, add another administrator before continuing with
            account deletion.
          </p>

          <ol className="mt-4 list-decimal space-y-3 pl-5">
            <li>Open Workspace settings.</li>
            <li>Go to Members &amp; roles.</li>
            <li>Select Add administrator.</li>
            <li>Promote an existing workspace member or invite a new administrator.</li>
          </ol>
        </>
      ),
    },
    {
      id: "active-administrator",
      title: "When deletion becomes available",
      content: (
        <p>
          Account deletion becomes available after another administrator is active in the workspace.
          A pending administrator invitation does not satisfy this requirement until the invited
          person completes the acceptance flow.
        </p>
      ),
    },
    {
      id: "delete-account",
      title: "Delete your account",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Personal settings.</li>
          <li>Open the Security page.</li>
          <li>Choose the account deletion action.</li>
          <li>Review the confirmation message.</li>
          <li>Confirm the deletion when the requirement is satisfied.</li>
        </ol>
      ),
    },
    {
      id: "blocked-deletion",
      title: "If deletion is blocked",
      content: (
        <p>
          If you are the only active administrator, the deletion dialog explains that another
          administrator must be added first. Use the Add administrator action to complete that
          requirement before trying again.
        </p>
      ),
    },
  ],
};
