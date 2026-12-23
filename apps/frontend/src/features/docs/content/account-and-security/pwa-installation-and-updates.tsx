import type { DocsArticle } from "@/features/docs/docs.types";

export const pwaInstallationAndUpdatesArticle: DocsArticle = {
  slug: "account-and-security/pwa-installation-and-updates",
  category: "Account and security",
  title: "PWA installation and updates",
  description:
    "Install Causolve as a progressive web app and manage available application updates.",
  seo: {
    title: "PWA Installation and Updates | Causolve Documentation",
    description:
      "Learn how to install Causolve on supported devices and apply available progressive web app updates.",
  },
  sections: [
    {
      id: "what-is-pwa",
      title: "Using Causolve as an installed app",
      content: (
        <p>
          Causolve can be installed as a progressive web app on supported browsers and devices. An
          installed app provides a direct way to open Causolve from your device.
        </p>
      ),
    },
    {
      id: "install-on-supported-browser",
      title: "Install Causolve",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Causolve in a supported browser.</li>
          <li>Open the installation prompt shown by the application or browser.</li>
          <li>Choose the option to install Causolve.</li>
          <li>Complete the installation confirmation.</li>
        </ol>
      ),
    },
    {
      id: "install-on-ios",
      title: "Install on iPhone or iPad",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open Causolve in Safari.</li>
          <li>Open the browser share menu.</li>
          <li>Choose the option to add the site to your Home Screen.</li>
          <li>Confirm the installation.</li>
        </ol>
      ),
    },
    {
      id: "installation-availability",
      title: "When installation is unavailable",
      content: (
        <p>
          Installation options depend on the browser, device, and current installation state. If
          Causolve is already installed, the installation prompt may not be shown.
        </p>
      ),
    },
    {
      id: "available-updates",
      title: "Application updates",
      content: (
        <p>
          Causolve can notify you when a newer application version is available. The update prompt
          allows you to choose when to apply the update.
        </p>
      ),
    },
    {
      id: "apply-update",
      title: "Apply an available update",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Review the update notification.</li>
          <li>Choose the update action when you are ready.</li>
          <li>Allow Causolve to reload with the latest version.</li>
        </ol>
      ),
    },
    {
      id: "update-timing",
      title: "Choose an appropriate time to update",
      content: (
        <p>
          Apply updates when it is safe for your current work to reload. If you are in the middle of
          an investigation, finish or save your work before confirming the update.
        </p>
      ),
    },
  ],
};
