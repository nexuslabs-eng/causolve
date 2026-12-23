import type { DocsArticle } from "@/features/docs/docs.types";

export const troubleshootingNotificationPreferencesArticle: DocsArticle = {
  slug: "troubleshooting/notification-preferences",
  category: "Troubleshooting",
  title: "Notification preference issues",
  description:
    "Troubleshoot notification preferences that do not save or appear to have no effect.",
  seo: {
    title: "Notification Preference Issues | Causolve Documentation",
    description:
      "Learn how to troubleshoot notification preference updates and missing in-app notifications in Causolve.",
  },
  sections: [
    {
      id: "preference-not-saved",
      title: "A preference does not save",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Personal settings.</li>
          <li>Select Notifications.</li>
          <li>Change the preference again.</li>
          <li>Wait for the update to finish.</li>
        </ol>
      ),
    },
    {
      id: "update-error",
      title: "An update displays an error",
      content: (
        <p>
          Review the message shown on the Notifications page and retry the change. The previous
          preference remains active until the update succeeds.
        </p>
      ),
    },
    {
      id: "preference-resets",
      title: "A preference appears to reset",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Refresh the Notifications page.</li>
          <li>Confirm that the saved preference is displayed.</li>
          <li>Change it again if the previous update did not persist.</li>
        </ol>
      ),
    },
    {
      id: "missing-notification",
      title: "A notification does not appear",
      content: (
        <p>
          Check that the relevant notification preference is enabled. Then refresh the page and
          confirm that you are signed in to the expected account and workspace.
        </p>
      ),
    },
    {
      id: "notification-delay",
      title: "Notification updates may take time",
      content: (
        <p>
          A preference controls whether its corresponding in-app notification is enabled. Changing a
          preference does not create a notification retroactively for an event that has already
          occurred.
        </p>
      ),
    },
    {
      id: "persistent-notification-problem",
      title: "When the problem continues",
      content: (
        <p>
          If preferences still cannot be saved or expected notifications remain missing, record the
          setting, action, and message shown by Causolve and contact your workspace support contact.
        </p>
      ),
    },
  ],
};
