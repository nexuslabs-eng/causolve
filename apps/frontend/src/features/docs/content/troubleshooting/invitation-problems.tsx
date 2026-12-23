import type { DocsArticle } from "@/features/docs/docs.types";

export const invitationProblemsArticle: DocsArticle = {
  slug: "troubleshooting/invitation-problems",
  category: "Troubleshooting",
  title: "Invitation problems",
  description: "Troubleshoot common problems with workspace invitations and invitation acceptance.",
  seo: {
    title: "Invitation Problems | Causolve Documentation",
    description:
      "Learn how to troubleshoot missing invitations, pending invitations, invitation acceptance, and administrator invitations in Causolve.",
  },
  sections: [
    {
      id: "invitation-not-received",
      title: "An invitation was not received",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Confirm that the invitation was sent to the correct email address.</li>
          <li>Check the email account's spam or filtered folders.</li>
          <li>Ask an administrator to resend the invitation.</li>
        </ol>
      ),
    },
    {
      id: "pending-invitation",
      title: "An invitation is still pending",
      content: (
        <p>
          An invitation remains pending until the invited person completes the acceptance flow. The
          invitation remains visible in the invitations list while it is pending.
        </p>
      ),
    },
    {
      id: "resend-invitation",
      title: "Resend an invitation",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Workspace settings.</li>
          <li>Go to Members &amp; roles.</li>
          <li>Find the pending invitation.</li>
          <li>Select the resend action.</li>
        </ol>
      ),
    },
    {
      id: "revoke-invitation",
      title: "Revoke an invitation",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Workspace settings.</li>
          <li>Go to Members &amp; roles.</li>
          <li>Find the invitation in the invitations list.</li>
          <li>Select the revoke action.</li>
        </ol>
      ),
    },
    {
      id: "acceptance-problem",
      title: "The invitation cannot be accepted",
      content: (
        <p>
          Confirm that you are using the email address associated with the invitation. If the
          invitation is no longer available, ask a workspace administrator to review its status and
          send a new invitation when necessary.
        </p>
      ),
    },
    {
      id: "administrator-invitation",
      title: "Administrator invitation problems",
      content: (
        <p>
          A person invited through Add administrator receives Administrator as their workspace role.
          Administrator access becomes active after the invited person completes the invitation
          acceptance flow.
        </p>
      ),
    },
    {
      id: "already-member",
      title: "The person is already a member",
      content: (
        <p>
          If the person already belongs to the workspace, use the existing member administrator flow
          when administrator access is needed instead of sending another invitation.
        </p>
      ),
    },
  ],
};
