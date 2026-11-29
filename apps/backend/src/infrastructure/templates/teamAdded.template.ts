interface TeamAddedEmailContent {
  subject: string;
  text: string;
  html: string;
}

export const teamAddedTemplate = (
  fullName: string,
  teamName: string,
  organizationName: string,
  workspaceUrl: string,
): TeamAddedEmailContent => {
  const subject = `You've been added to ${teamName}`;

  const text = `Hi ${fullName},\n\nYou've been added to the ${teamName} team in ${organizationName} on Causolve.\n\nYou can view your teams anytime from your workspace: ${workspaceUrl}`;

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e5e5ec; border-radius: 14px; overflow: hidden;">
      <div style="padding: 28px 32px; background-color: #0b0d13;">
        <span style="font-size: 20px; font-weight: 800; letter-spacing: -0.3px; color: #ffffff;">Causolve</span>
      </div>
      <div style="padding: 32px; background-color: #ffffff;">
        <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 800; color: #1b1e27;">You're on a new team</h1>
        <p style="margin: 0 0 20px; font-size: 15px; color: #1b1e27;">${fullName.split(" ")[0]}, you've been added to a team in ${organizationName}.</p>
        <div style="margin: 0 0 24px; padding: 16px 20px; background-color: #f4f4f8; border-radius: 10px;">
          <p style="margin: 0 0 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #6b7280;">Workspace</p>
          <p style="margin: 0 0 14px; font-size: 15px; font-weight: 700; color: #1b1e27;">${organizationName}</p>
          <p style="margin: 0 0 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #6b7280;">Team</p>
          <p style="margin: 0; font-size: 15px; font-weight: 700; color: #1b1e27;">${teamName}</p>
        </div>
        <div style="text-align: center; margin: 0 0 24px;">
          <a href="${workspaceUrl}" style="display: inline-block; padding: 12px 28px; font-size: 14px; font-weight: 700; color: #ffffff; background-color: #6355e0; border-radius: 8px; text-decoration: none;">
            Go to workspace
          </a>
        </div>
        <p style="margin: 0 0 6px; font-size: 13px; color: #6b7280;">Or copy and paste this link into your browser:</p>
        <p style="margin: 0; font-size: 13px; word-break: break-all;"><a href="${workspaceUrl}" style="color: #6355e0;">${workspaceUrl}</a></p>
      </div>
      <div style="padding: 18px 32px; background-color: #fafafa; border-top: 1px solid #e5e5ec;">
        <p style="margin: 0; font-size: 12px; color: #9ca3af;">Causolve — evidence-aware incident investigation.</p>
      </div>
    </div>
  `.trim();

  return { subject, text, html };
};
