import type { DocsArticle } from "@/features/docs/docs.types";

export const passwordChangesArticle: DocsArticle = {
  slug: "account-and-security/password-changes",
  category: "Account and security",
  title: "Password changes",
  description:
    "Change your account password from Personal settings while keeping your account secure.",
  seo: {
    title: "Change Your Password | Causolve Documentation",
    description:
      "Learn how to change your Causolve account password and resolve common password form validation errors.",
  },
  sections: [
    {
      id: "open-security-settings",
      title: "Open security settings",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Personal settings.</li>
          <li>Select Security.</li>
          <li>Find the Change password section.</li>
        </ol>
      ),
    },
    {
      id: "change-password",
      title: "Change your password",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Enter your current password.</li>
          <li>Enter a new password.</li>
          <li>Confirm the new password.</li>
          <li>Submit the password form.</li>
        </ol>
      ),
    },
    {
      id: "password-validation",
      title: "Password validation",
      content: (
        <p>
          The form validates the password fields before submitting the request. Make sure the new
          password satisfies the displayed requirements and that the confirmation matches the new
          password.
        </p>
      ),
    },
    {
      id: "password-mismatch",
      title: "When passwords do not match",
      content: (
        <p>
          If the new password and confirmation are different, the form displays a validation message
          and prevents the password from being changed. Correct the confirmation field and submit
          the form again.
        </p>
      ),
    },
    {
      id: "password-errors",
      title: "When the password change fails",
      content: (
        <p>
          If the request cannot be completed, review the message shown in the form and correct the
          relevant field before trying again.
        </p>
      ),
    },
  ],
};
