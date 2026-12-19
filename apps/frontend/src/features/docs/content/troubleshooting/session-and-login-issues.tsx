import type { DocsArticle } from "@/features/docs/docs.types";

export const sessionAndLoginIssuesArticle: DocsArticle = {
  slug: "troubleshooting/session-and-login-issues",
  category: "Troubleshooting",
  title: "Session and login issues",
  description: "Troubleshoot common login, session, and authentication problems in Causolve.",
  seo: {
    title: "Session and Login Issues | Causolve Documentation",
    description:
      "Learn how to troubleshoot login failures, unavailable sessions, verification issues, and authentication problems in Causolve.",
  },
  sections: [
    {
      id: "login-flow",
      title: "Complete the login flow",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Open the Causolve sign-in page.</li>
          <li>Enter the email address associated with your account.</li>
          <li>Enter your password.</li>
          <li>Submit the sign-in form.</li>
          <li>Wait for Causolve to establish your session.</li>
        </ol>
      ),
    },
    {
      id: "session-establishment",
      title: "When a session cannot be established",
      content: (
        <p>
          After successful authentication, Causolve establishes a session before opening the
          workspace. If the session cannot be established, the application displays an error and
          does not continue to the workspace.
        </p>
      ),
    },
    {
      id: "retry-session",
      title: "Retry the login",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Return to the sign-in page.</li>
          <li>Submit the login form again.</li>
          <li>Wait for the session request to complete.</li>
        </ol>
      ),
    },
    {
      id: "check-account-details",
      title: "Check your account details",
      content: (
        <p>
          Confirm that you are using the email address and password associated with the account.
          Check for accidental spaces or typing errors before submitting the form.
        </p>
      ),
    },
    {
      id: "unverified-account",
      title: "Unverified accounts",
      content: (
        <p>
          If your email has not been verified, complete the email verification flow before trying to
          use the workspace.
        </p>
      ),
    },
    {
      id: "browser-session",
      title: "When the browser has an old session",
      content: (
        <p>
          If the application appears to be using an outdated session, sign out if possible and start
          the login flow again. Closing and reopening the browser can also restart the
          authentication flow.
        </p>
      ),
    },
    {
      id: "persistent-login-problem",
      title: "When the problem continues",
      content: (
        <p>
          If login continues to fail after checking your account details and retrying the flow,
          record the message shown by Causolve and contact your workspace support contact.
        </p>
      ),
    },
  ],
};
