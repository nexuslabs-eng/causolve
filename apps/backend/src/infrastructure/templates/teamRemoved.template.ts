interface TeamRemovedEmailContent {
  subject: string;
  text: string;
  html: string;
}

export const teamRemovedTemplate = (
  fullName: string,
  teamName: string,
  organizationName: string,
): TeamRemovedEmailContent => {
  const subject = `You've been removed from ${teamName}`;

  const text = `Hi ${fullName},\n\nYou've been removed from the ${teamName} team in ${organizationName} on Causolve.\n\nIf you believe this was a mistake, reach out to an admin in your workspace.`;

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #e5e5ec; border-radius: 14px; overflow: hidden;">
      <div style="padding: 28px 32px; background-color: #0b0d13;">
        <span style="font-size: 20px; font-weight: 800; letter-spacing: -0.3px; color: #ffffff;">Causolve</span>
      </div>
      <div style="padding: 32px; background-color: #ffffff;">
        <h1 style="margin: 0 0 12px; font-size: 20px; font-weight: 800; color: #1b1e27;">You've been removed from a team</h1>
        <p style="margin: 0 0 20px; font-size: 15px; color: #1b1e27;">${fullName.split(" ")[0]}, you no longer have access to the team below in ${organizationName}.</p>
        <div style="margin: 0 0 24px; padding: 16px 20px; background-color: #f4f4f8; border-radius: 10px;">
          <p style="margin: 0 0 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #6b7280;">Workspace</p>
          <p style="margin: 0 0 14px; font-size: 15px; font-weight: 700; color: #1b1e27;">${organizationName}</p>
          <p style="margin: 0 0 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #6b7280;">Team</p>
          <p style="margin: 0; font-size: 15px; font-weight: 700; color: #1b1e27;">${teamName}</p>
        </div>
        <p style="margin: 0; font-size: 13px; color: #6b7280;">If you believe this was a mistake, reach out to an admin in your workspace.</p>
      </div>
      <div style="padding: 18px 32px; background-color: #fafafa; border-top: 1px solid #e5e5ec;">
        <p style="margin: 0; font-size: 12px; color: #9ca3af;">Causolve — evidence-aware incident investigation.</p>
      </div>
    </div>
  `.trim();

  return { subject, text, html };
};
