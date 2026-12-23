import type { DocsArticle } from "@/features/docs/docs.types";

export const workspaceSetupArticle: DocsArticle = {
  slug: "getting-started/workspace-setup",
  category: "Getting started",
  title: "Workspace setup",
  description:
    "Complete account onboarding and create the workspace your team will use in Causolve.",
  seo: {
    title: "Workspace Setup | Causolve Documentation",
    description:
      "Create your Causolve account, verify your email, configure your workspace, and complete your professional profile.",
  },
  sections: [
    {
      id: "create-account",
      title: "Create your account",
      content: (
        <p>
          Start at the account step by providing your work email, full name, password, and password
          confirmation. Your password must contain at least 10 characters, including uppercase and
          lowercase letters, a number, and a special character.
        </p>
      ),
    },
    {
      id: "verify-email",
      title: "Verify your email",
      content: (
        <p>
          After your account is created, Causolve sends a six-digit verification code to your email
          address. Enter the code to continue onboarding. You can request a new code or restart
          signup if you used the wrong email address.
        </p>
      ),
    },
    {
      id: "workspace-details",
      title: "Enter workspace details",
      content: (
        <p>
          Provide a workspace name, workspace URL, and engineering team size. The workspace URL is
          normalized to lowercase and checked for availability while you type.
        </p>
      ),
    },
    {
      id: "workspace-url",
      title: "Choose a workspace URL",
      content: (
        <p>
          The workspace URL must use three to sixty-three lowercase letters or numbers separated by
          single hyphens. Causolve checks that the URL is valid and available before allowing the
          workspace to be created.
        </p>
      ),
    },
    {
      id: "professional-profile",
      title: "Complete your professional profile",
      content: (
        <p>
          After the workspace is created, select the professional job role that best represents your
          work. This is separate from your workspace role, which controls access within Causolve.
        </p>
      ),
    },
    {
      id: "workspace-ready",
      title: "Finish onboarding",
      content: (
        <p>
          After your profile is saved, Causolve confirms that your workspace is ready. You can
          invite teammates immediately or enter the workspace and invite them later from Workspace
          settings.
        </p>
      ),
    },
  ],
};
