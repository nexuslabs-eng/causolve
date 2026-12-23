import type { DocsArticle } from "@/features/docs/docs.types";

export const accountSecurityOverview: DocsArticle = {
  slug: "account-and-security",
  category: "Account and security",
  title: "Account and security",
  description:
    "Manage your personal profile, authentication, notifications, and application access.",
  seo: {
    title: "Account and Security | Causolve Documentation",
    description:
      "Learn how to manage your Causolve profile, password, email verification, notifications, and application access.",
  },
  sections: [
    {
      id: "overview",
      title: "Overview",
      content: (
        <p>
          Personal settings contain the controls that affect your account, authentication,
          notifications, and access to Causolve.
        </p>
      ),
    },
    {
      id: "security-responsibility",
      title: "Keep your account secure",
      content: (
        <p>
          Use a strong password, keep your email address accessible, and review account changes
          carefully.
        </p>
      ),
    },
    {
      id: "available-guides",
      title: "Account guides",
      content: (
        <p>
          Use the navigation to learn about profile settings, password changes, email verification,
          notification preferences, and PWA updates.
        </p>
      ),
    },
  ],
};
