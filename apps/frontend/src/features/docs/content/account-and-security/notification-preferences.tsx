import type { DocsArticle } from "@/features/docs/docs.types";

export const notificationPreferencesArticle: DocsArticle = {
  slug: "account-and-security/notification-preferences",
  category: "Account and security",
  title: "Notification preferences",
  description: "Control the in-app notifications that appear for your Causolve account.",
  seo: {
    title: "Notification Preferences | Causolve Documentation",
    description: "Learn how to review and update your Causolve in-app notification preferences.",
  },
  sections: [
    {
      id: "open-notification-settings",
      title: "Open notification preferences",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Personal settings.</li>
          <li>Select Notifications.</li>
        </ol>
      ),
    },
    {
      id: "review-preferences",
      title: "Review your preferences",
      content: (
        <p>
          The Notifications page displays the notification preferences available for your account.
          Each preference controls whether its corresponding in-app notification is enabled.
        </p>
      ),
    },
    {
      id: "update-preference",
      title: "Update a notification preference",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Find the notification preference you want to change.</li>
          <li>Use its control to enable or disable it.</li>
          <li>Wait for the preference update to complete.</li>
        </ol>
      ),
    },
    {
      id: "saved-preferences",
      title: "Preference updates",
      content: (
        <p>
          Notification preference changes are saved to your account. The updated setting remains
          active when you return to the Notifications page.
        </p>
      ),
    },
    {
      id: "preference-errors",
      title: "When an update fails",
      content: (
        <p>
          If a preference cannot be updated, review the message shown on the page and try the change
          again. The previous preference remains in effect until the update succeeds.
        </p>
      ),
    },
  ],
};
