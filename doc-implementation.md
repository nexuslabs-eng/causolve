1. **Getting started**
   - Workspace setup
   - Inviting members
   - Assigning roles
   - Creating teams
   - Starting an investigation

2. **Incident investigations**
   - Creating and updating incidents
   - Adding evidence
   - Creating hypotheses
   - Comparing competing hypotheses
   - Understanding investigation integrity and recommendations

3. **Workspace administration**
   - Member and team management
   - Workspace roles
   - Adding administrators
   - Account deletion requirements
   - Workspace deletion

4. **Account and security**
   - Profile settings
   - Password changes
   - Email verification
   - Notification preferences
   - PWA installation and updates

5. **Troubleshooting**
   - Session and login issues
   - Invitation problems
   - Missing or stale workspace data
   - Notification issues
   - Browser/PWA refresh guidance

6. **Contact support**
   - Report a problem
   - Contact support
   - Include workspace, incident, and request details automatically where appropriate

I read `doc-implementation.md` and compared it with the current frontend. The documentation should follow the planned structure, but only include workflows users can currently access.

## Current scope

### 1. Getting started

Keep this topic with these subtopics:

```text
/docs/getting-started/workspace-setup
/docs/getting-started/inviting-members
/docs/getting-started/assigning-roles
/docs/getting-started/creating-teams
```

Remove:

```text
Starting an investigation
```

The current frontend does not have a complete user-facing investigation workflow. The command-center flow is currently a data-flow implementation, not a finished product workflow.

#### Workspace setup

Document:

- Creating an account.
- Completing profile setup.
- Verifying the email address.
- Creating the first workspace.
- What happens after workspace setup.
- Reaching the workspace overview.

#### Inviting members

Document:

- Opening the member management page.
- Adding one or multiple invitations.
- Entering email addresses.
- Selecting workspace roles.
- Selecting professional job roles.
- Sending invitations.
- Invitation states users may encounter:
  - Pending.
  - Accepted.
  - Expired.
  - Revoked.
- What an invited user must do to join.

#### Assigning roles

Document the currently available roles:

- Administrator.
- Engineer.
- Incident commander.
- Observer.

Explain:

- What administrators can manage.
- Why roles should match responsibilities.
- That inviting a user as an administrator grants administrator access.
- That assigning a role is different from adding a user to a team.

#### Creating teams

Document:

- Opening workspace team settings.
- Creating a team.
- Naming the team.
- Viewing the team list.
- Viewing the member count.
- Opening team member management.
- Adding existing workspace members to a team.
- Removing members from a team.

---

### 2. Workspace administration

Use this as the main administration topic:

```text
/docs/workspace-administration/member-and-team-management
/docs/workspace-administration/workspace-roles
/docs/workspace-administration/adding-administrators
/docs/workspace-administration/account-deletion-requirements
/docs/workspace-administration/workspace-deletion
```

#### Member and team management

Document:

- Viewing workspace members.
- Viewing member names, roles, job roles, and status.
- Opening team settings.
- Managing team membership.
- Difference between workspace membership and team membership.

#### Workspace roles

Document the role behavior without claiming permissions that are not implemented:

| Role               | Current documentation                              |
| ------------------ | -------------------------------------------------- |
| Administrator      | Manages workspace configuration and members        |
| Engineer           | Participates in engineering workflows              |
| Incident commander | Coordinates incident response                      |
| Observer           | Provides visibility without administrative control |

Avoid documenting permissions such as billing, audit export, or advanced access control unless they exist in the UI.

#### Adding administrators

Document the implemented behavior:

- An administrator can add an existing workspace member as an administrator.
- The selected member’s workspace role changes to `Administrator`.
- The current administrator remains an administrator.
- An administrator can invite a new person with the `Administrator` role.
- Inviting a new administrator follows the existing invitation flow.
- Adding an administrator is not ownership transfer.

Do not use “transfer ownership” terminology because that feature was removed from the current implementation.

#### Account deletion requirements

Document:

- A user can delete their personal account from Security settings.
- An administrator cannot delete their account if they are the only active administrator in the workspace.
- They must add another administrator first.
- The account becomes eligible for deletion only when another administrator is active.
- Adding a normal member or team member is not sufficient.

#### Workspace deletion

Document:

- Workspace deletion is separate from personal account deletion.
- Only an administrator can start workspace deletion.
- The confirmation dialog displays the impact of deletion.
- Workspace deletion is destructive and cannot be treated as removing the current user only.
- Members, invitations, teams, and workspace data affected by deletion should be clearly listed in the confirmation UI.

Only describe the exact impact returned by the current contract.

---

### 3. Account and security

Use these subtopics:

```text
/docs/account-and-security/profile-settings
/docs/account-and-security/password-changes
/docs/account-and-security/email-verification
/docs/account-and-security/notification-preferences
/docs/account-and-security/pwa-installation-and-updates
```

#### Profile settings

Document:

- Updating the user’s full name.
- Viewing the current email address.
- Viewing the current workspace role.
- Saving profile changes.
- What happens when the profile request fails.

Do not document avatar uploads or username changes if they are not implemented.

#### Password changes

Document:

- Opening Security settings.
- Entering the current password.
- Entering a new password.
- Confirming the new password.
- Password visibility controls.
- Validation errors.
- The shared password mismatch message.
- What happens after a successful password change.

#### Email verification

Document:

- How email verification status is displayed.
- What happens when the email is verified.
- Resending a verification code if that action exists in the current UI.
- What to do when the verification code expires.

Do not document email verification actions that are not exposed in the current frontend.

#### Notification preferences

Document the currently implemented preferences:

- Email notifications.
- Incident alerts.
- Investigation updates.

Clarify that these are notification delivery preferences. Do not document an in-app notification center yet because it is not implemented.

#### PWA installation and updates

Document user-facing behavior only:

- Installing Causolve on Android.
- Installing Causolve on iOS through Safari’s Share menu.
- Installing Causolve on desktop browsers where supported.
- Opening the app in standalone mode.
- Update prompts.
- Why an update may require a reload.
- Why users should not clear site data as a normal update process.

Do not document service-worker internals, `registerType`, Workbox configuration, or cache implementation details.

---

### 4. Troubleshooting

Keep these subtopics:

```text
/docs/troubleshooting/session-and-login-issues
/docs/troubleshooting/invitation-problems
/docs/troubleshooting/missing-or-stale-workspace-data
/docs/troubleshooting/notification-preferences
/docs/troubleshooting/browser-and-pwa-refresh
```

#### Session and login issues

Document:

- Refreshing the page.
- Signing out and signing back in.
- Checking whether the browser blocks cookies.
- Checking whether the browser is using an old application version.
- Retrying after a temporary network failure.
- What information to provide when reporting the issue.

Avoid promising that clearing storage will always fix the problem.

#### Invitation problems

Document:

- Expired invitation.
- Revoked invitation.
- Already accepted invitation.
- Invitation email mismatch.
- Asking an administrator to resend an invitation.

#### Missing or stale workspace data

Document:

- Using the page retry action.
- Refreshing the affected page.
- Checking that the user belongs to the correct workspace.
- Reopening the workspace or settings page.
- Waiting for the request to finish before retrying.

Do not claim that the frontend has real-time synchronization if it does not.

#### Notification preferences

Rename this from “Notification issues” because an in-app notification center does not currently exist.

Document:

- Preferences failing to load.
- Preferences failing to save.
- Retrying the request.
- Difference between incident alerts, investigation updates, and email notifications.

#### Browser and PWA refresh

Document:

- Reloading the current page.
- Closing and reopening the installed app.
- Updating the browser.
- Opening the browser version if the installed app is stale.
- Using the visible Causolve update prompt when available.

Do not instruct normal users to unregister service workers or clear cache.

---

## Remove from the current documentation

These should not appear in the initial documentation:

```text
Incident investigation workflow
Adding evidence
Creating hypotheses
Comparing hypotheses
Investigation integrity
Recommendations
Contact support workflow
Automatic workspace/incident/request metadata collection
Real-time in-app notifications
Integrations
Approval and remediation workflows
```

The backend may have contracts or modules for some of these, but the frontend does not currently expose complete user workflows for them. Documentation should describe what users can actually do, not what the architecture may support later.

## Revised navigation tree

```ts
export const docsNavigation = [
  {
    title: "Getting started",
    slug: "getting-started",
    children: [
      {
        title: "Workspace setup",
        slug: "getting-started/workspace-setup",
      },
      {
        title: "Inviting members",
        slug: "getting-started/inviting-members",
      },
      {
        title: "Assigning roles",
        slug: "getting-started/assigning-roles",
      },
      {
        title: "Creating teams",
        slug: "getting-started/creating-teams",
      },
    ],
  },
  {
    title: "Workspace administration",
    slug: "workspace-administration",
    children: [
      {
        title: "Member and team management",
        slug: "workspace-administration/member-and-team-management",
      },
      {
        title: "Workspace roles",
        slug: "workspace-administration/workspace-roles",
      },
      {
        title: "Adding administrators",
        slug: "workspace-administration/adding-administrators",
      },
      {
        title: "Account deletion requirements",
        slug: "workspace-administration/account-deletion-requirements",
      },
      {
        title: "Workspace deletion",
        slug: "workspace-administration/workspace-deletion",
      },
    ],
  },
  {
    title: "Account and security",
    slug: "account-and-security",
    children: [
      {
        title: "Profile settings",
        slug: "account-and-security/profile-settings",
      },
      {
        title: "Password changes",
        slug: "account-and-security/password-changes",
      },
      {
        title: "Email verification",
        slug: "account-and-security/email-verification",
      },
      {
        title: "Notification preferences",
        slug: "account-and-security/notification-preferences",
      },
      {
        title: "PWA installation and updates",
        slug: "account-and-security/pwa-installation-and-updates",
      },
    ],
  },
  {
    title: "Troubleshooting",
    slug: "troubleshooting",
    children: [
      {
        title: "Session and login issues",
        slug: "troubleshooting/session-and-login-issues",
      },
      {
        title: "Invitation problems",
        slug: "troubleshooting/invitation-problems",
      },
      {
        title: "Missing or stale workspace data",
        slug: "troubleshooting/missing-or-stale-workspace-data",
      },
      {
        title: "Notification preferences",
        slug: "troubleshooting/notification-preferences",
      },
      {
        title: "Browser and PWA refresh",
        slug: "troubleshooting/browser-and-pwa-refresh",
      },
    ],
  },
] as const;
```
