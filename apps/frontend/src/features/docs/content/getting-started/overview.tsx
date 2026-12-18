import { Link } from "react-router-dom";
import type { DocsArticle } from "@/features/docs/docs.types";

export const gettingStartedOverview: DocsArticle = {
  slug: "getting-started",
  category: "Getting started",
  title: "Getting started with Causolve",
  description:
    "Set up your Causolve account, verify your email, create a workspace, and prepare your team.",
  seo: {
    title: "Getting Started with Causolve | Causolve Documentation",
    description:
      "Set up your Causolve account, verify your email, create a workspace, and prepare your team.",
  },
  sections: [
    {
      id: "overview",
      title: "Overview",
      content: (
        <p>
          Causolve helps engineering teams organize workspace access and coordinate evidence-aware
          incident response. Start by completing the onboarding flow, then configure your workspace
          for your team.
        </p>
      ),
    },
    {
      id: "recommended-setup",
      title: "Recommended setup",
      content: (
        <>
          <p>Follow these steps to prepare your Causolve workspace:</p>

          <ol className="mt-4 list-decimal space-y-3 pl-5">
            <li>
              Create your{" "}
              <Link
                to="/docs/getting-started/workspace-setup"
                className="text-primary underline underline-offset-4"
              >
                Causolve account
              </Link>
              .
            </li>
            <li>Verify your email address.</li>
            <li>Create your workspace.</li>
            <li>Complete your professional profile.</li>
            <li>
              Invite your teammates{" "}
              <Link
                to="/docs/getting-started/inviting-members"
                className="text-primary underline underline-offset-4"
              >
                See here
              </Link>
              .
            </li>
            <li>
              Assign workspace roles{" "}
              <Link
                to="/docs/getting-started/assigning-roles"
                className="text-primary underline underline-offset-4"
              >
                See here
              </Link>
              .
            </li>
            <li>
              Create teams from Workspace settings{" "}
              <Link
                to="/docs/getting-started/creating-teams"
                className="text-primary underline underline-offset-4"
              >
                See here
              </Link>
              .
            </li>
          </ol>
        </>
      ),
    },
  ],
};
