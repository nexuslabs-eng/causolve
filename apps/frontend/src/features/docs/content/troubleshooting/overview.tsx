import type { DocsArticle } from "@/features/docs/docs.types";

export const troubleshootingOverview: DocsArticle = {
  slug: "troubleshooting",
  category: "Troubleshooting",
  title: "Troubleshooting Causolve",
  description: "Resolve common account, workspace, invitation, and browser issues.",
  seo: {
    title: "Troubleshooting Causolve | Causolve Documentation",
    description:
      "Troubleshoot common Causolve login, invitation, workspace data, notification, browser, and PWA issues.",
  },
  sections: [
    {
      id: "before-you-start",
      title: "Before you start",
      content: (
        <p>
          Confirm that you have a stable network connection and are using the latest available
          version of Causolve.
        </p>
      ),
    },
    {
      id: "retry-request",
      title: "Retry failed requests",
      content: (
        <p>
          When a page displays a retry action, use it before leaving the page. Temporary network
          failures can often be resolved without restarting the entire application.
        </p>
      ),
    },
    {
      id: "available-guides",
      title: "Troubleshooting guides",
      content: (
        <p>
          Use the navigation to troubleshoot sessions, invitations, workspace data, notification
          preferences, and browser or PWA refresh issues.
        </p>
      ),
    },
  ],
};
