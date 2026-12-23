import type { DocsArticle } from "@/features/docs/docs.types";

export const browserAndPwaRefreshArticle: DocsArticle = {
  slug: "troubleshooting/browser-and-pwa-refresh",
  category: "Troubleshooting",
  title: "Browser and PWA refresh",
  description:
    "Troubleshoot outdated application content when using Causolve in a browser or as an installed app.",
  seo: {
    title: "Browser and PWA Refresh | Causolve Documentation",
    description:
      "Learn how to apply Causolve updates and recover from outdated application content in a browser or installed PWA.",
  },
  sections: [
    {
      id: "recognize-outdated-content",
      title: "Recognize outdated content",
      content: (
        <p>
          You may be viewing an older application version if the page does not reflect a recent
          change or if an expected interface update is missing.
        </p>
      ),
    },
    {
      id: "use-update-prompt",
      title: "Use the update prompt",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Review the update notification when it appears.</li>
          <li>Finish or save any work currently in progress.</li>
          <li>Select the update action when it is safe to reload.</li>
          <li>Wait for Causolve to reload with the latest version.</li>
        </ol>
      ),
    },
    {
      id: "refresh-browser-page",
      title: "Refresh the browser page",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Finish or save any work currently in progress.</li>
          <li>Refresh the current Causolve page.</li>
          <li>Wait for the application to load again.</li>
        </ol>
      ),
    },
    {
      id: "installed-pwa",
      title: "Refresh the installed app",
      content: (
        <p>
          If you use Causolve as an installed app, close and reopen the app after applying an
          available update. This allows the updated application version to load.
        </p>
      ),
    },
    {
      id: "avoid-interrupting-work",
      title: "Choose a safe time to reload",
      content: (
        <p>
          Reloading can interrupt the current page. Apply updates or refresh Causolve after
          completing or saving important work, especially during an active investigation.
        </p>
      ),
    },
    {
      id: "persistent-outdated-content",
      title: "When outdated content continues",
      content: (
        <p>
          If the latest interface still does not appear after using the update prompt and refreshing
          the application, record the page and visible behavior and contact your workspace support
          contact.
        </p>
      ),
    },
  ],
};
