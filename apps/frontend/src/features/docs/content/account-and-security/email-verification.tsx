import type { DocsArticle } from "@/features/docs/docs.types";

export const emailVerificationArticle: DocsArticle = {
  slug: "account-and-security/email-verification",
  category: "Account and security",
  title: "Email verification",
  description: "Verify your account email and understand how verification affects account access.",
  seo: {
    title: "Email Verification | Causolve Documentation",
    description:
      "Learn how to verify your Causolve account email and complete the verification step during signup.",
  },
  sections: [
    {
      id: "why-verify-email",
      title: "Why email verification is required",
      content: (
        <p>
          Email verification confirms that you can access the email address associated with your
          Causolve account.
        </p>
      ),
    },
    {
      id: "verification-during-signup",
      title: "Verify your email during signup",
      content: (
        <ol className="list-decimal space-y-3 pl-5">
          <li>Complete the account details during signup.</li>
          <li>Submit the signup form.</li>
          <li>Open the verification message sent to your account email.</li>
          <li>Enter the verification code in Causolve.</li>
          <li>Submit the code to continue.</li>
        </ol>
      ),
    },
    {
      id: "verification-code",
      title: "Enter the verification code",
      content: (
        <p>
          Enter the code exactly as it appears in the verification message. Codes are associated
          with the email verification request and should not be shared with other people.
        </p>
      ),
    },
    {
      id: "resend-code",
      title: "Request another code",
      content: (
        <p>
          If the verification message does not arrive, use the available resend action on the
          verification page. Check that you are using the same email address entered during signup.
        </p>
      ),
    },
    {
      id: "verification-status",
      title: "Check your verification status",
      content: (
        <p>
          After verification is complete, your account security settings show the email as verified.
        </p>
      ),
    },
    {
      id: "verification-problems",
      title: "If verification does not complete",
      content: (
        <p>
          Confirm that the code is current and that it belongs to the email address used during
          signup. Request a new code if necessary and submit it from the active verification page.
        </p>
      ),
    },
  ],
};
