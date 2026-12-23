import type { DocsArticle } from "@/features/docs/docs.types";

export const profileSettingsArticle: DocsArticle = {
  slug: "account-and-security/profile-settings",
  category: "Account and security",
  title: "Profile settings",
  description:
    "View and update the personal profile information associated with your Causolve account.",
  seo: {
    title: "Profile Settings | Causolve Documentation",
    description:
      "Learn how to view your account profile and update your full name in Causolve personal settings.",
  },
  sections: [
    {
      id: "open-profile-settings",
      title: "Open profile settings",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Personal settings.</li>
          <li>Select Profile.</li>
        </ol>
      ),
    },
    {
      id: "profile-information",
      title: "Review your profile information",
      content: (
        <p>
          The Profile page displays the personal information associated with your account, including
          your name, account email address, and workspace role.
        </p>
      ),
    },
    {
      id: "update-full-name",
      title: "Update your full name",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open the Profile page in Personal settings.</li>
          <li>Update the full name field.</li>
          <li>Submit the profile form.</li>
          <li>Wait for the confirmation that the profile was updated.</li>
        </ol>
      ),
    },
    {
      id: "profile-email",
      title: "Your account email",
      content: (
        <p>
          Your account email is displayed as part of your profile information. Use the account
          security and email verification flows for email-related account actions.
        </p>
      ),
    },
    {
      id: "profile-role",
      title: "Your workspace role",
      content: (
        <p>
          Your workspace role is displayed on your profile. Workspace administrators manage
          workspace access and member roles from the Members &amp; roles page.
        </p>
      ),
    },
  ],
};
