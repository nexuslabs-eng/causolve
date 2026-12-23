# Teams API

Base path: `/organizations/:organizationId/teams`. Request/response shapes
are defined in `packages/contracts/src/teams/team.schema.ts`.

Every route here requires an authenticated session (`401 UNAUTHENTICATED`
otherwise), **and** that the user has a `Membership` in the organization
named by `:organizationId` (`404 ORGANIZATION_NOT_FOUND` otherwise —
deliberately a bare 404, not 403: tenant isolation means never confirming
an organization exists to someone who has no business knowing about it).
Creating, renaming, and deleting a team additionally require the `ADMIN`
role (`403 FORBIDDEN` otherwise); viewing is open to any member regardless
of role.

---

## POST /organizations/:organizationId/teams

**Role required:** `ADMIN`

**Request body** (`CreateTeamRequestSchema`): `{ name: string }` — 2–100 chars.

**Success — `201`**

```json
{
  "id": "...",
  "organizationId": "...",
  "name": "...",
  "memberCount": 0,
  "createdAt": "...",
  "updatedAt": "..."
}
```

**Errors**

| Status | Code              | Meaning                                                 |
| ------ | ----------------- | ------------------------------------------------------- |
| 400    | (validation)      | malformed body                                          |
| 409    | `TEAM_NAME_TAKEN` | another team in this organization already has this name |

---

## GET /organizations/:organizationId/teams

**Role required:** none beyond membership — any role can list.

**Query:** `?page=1&limit=10` (`PaginationQuerySchema` — `page` defaults to
1, `limit` defaults to 10, max 100).

**Success — `200`**

```json
{
  "items": [
    {
      "id": "...",
      "organizationId": "...",
      "name": "...",
      "memberCount": 0,
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "page": 1,
  "limit": 10,
  "totalCount": 1,
  "totalPages": 1
}
```

**Errors**

| Status | Code              | Meaning                         |
| ------ | ----------------- | ------------------------------- |
| 400    | `INVALID_REQUEST` | malformed pagination parameters |

---

## GET /organizations/:organizationId/teams/:teamId

**Role required:** none beyond membership — any role can view.

**Success — `200`**: same shape as a single item from the list response above.

**Errors**

| Status | Code             | Meaning                                                                                                                       |
| ------ | ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 404    | `TEAM_NOT_FOUND` | no team with this ID exists in this organization (also returned if the team exists but belongs to a _different_ organization) |

---

## PATCH /organizations/:organizationId/teams/:teamId

**Role required:** `ADMIN`

**Request body** (`UpdateTeamRequestSchema`): `{ name: string }` — same validation as create.

**Success — `200`**: the updated team, same shape as `GET`.

**Errors:** same as `POST` (`TEAM_NAME_TAKEN`) plus `404 TEAM_NOT_FOUND` (same meaning as `GET`).

---

## DELETE /organizations/:organizationId/teams/:teamId

**Role required:** `ADMIN`

**Success — `200`**: `{ "deleted": true }`

**Errors**

| Status | Code             | Meaning               |
| ------ | ---------------- | --------------------- |
| 404    | `TEAM_NOT_FOUND` | same meaning as `GET` |

---

## Team membership

Request/response shapes for these five routes are defined in
`packages/contracts/src/teams/team-members.schema.ts`. A `WorkspaceMember`
always carries `membershipId` (not `userId`) as its primary identifier — it's
what the other membership routes take and return, since a `Membership` is the
actual record being added to or removed from a team, not the `User` itself.

---

## GET /organizations/:organizationId/members

**Role required:** none beyond membership — any role can list.

Every accepted member of the organization — not pending invitations (see
`docs/api/invitations/invitations.md` for those).

**Query:** `?page=1&limit=10` (`PaginationQuerySchema`, same as the teams list above).

**Success — `200`** (`WorkspaceMemberListResponseSchema`)

```json
{
  "items": [
    {
      "membershipId": "...",
      "userId": "...",
      "fullName": "...",
      "email": "...",
      "role": "ENGINEER",
      "jobRole": "SOFTWARE_ENGINEER",
      "joinedAt": "..."
    }
  ],
  "page": 1,
  "limit": 10,
  "totalCount": 1,
  "totalPages": 1
}
```

**Errors:** same as `GET /organizations/:organizationId/teams` above.

---

## GET /organizations/:organizationId/teams/:teamId/members

**Role required:** none beyond membership — any role can view.

**Query:** same pagination as above.

**Success — `200`**: same `WorkspaceMemberListResponseSchema` shape, scoped to this team's members only.

**Errors:** `404 TEAM_NOT_FOUND` (same meaning as `GET /organizations/:organizationId/teams/:teamId`).

---

## POST /organizations/:organizationId/teams/:teamId/members

**Role required:** `ADMIN`

**Request body** (`AddTeamMemberRequestSchema`): `{ membershipId: string }` — a UUID.
Must belong to a `Membership` in this same organization; a `membershipId` from
a different organization is rejected identically to one that doesn't exist at
all, for the same tenant-isolation reason the rest of this API never
distinguishes "wrong org" from "doesn't exist."

Sends a best-effort "you've been added to this team" email to the member.
A failed send never fails the request.

**Success — `201`** (`AddTeamMemberResponseSchema`)

```json
{
  "added": true,
  "member": {
    "membershipId": "...",
    "userId": "...",
    "fullName": "...",
    "email": "...",
    "role": "ENGINEER",
    "jobRole": "SOFTWARE_ENGINEER",
    "joinedAt": "..."
  }
}
```

**Errors**

| Status | Code                         | Meaning                                                            |
| ------ | ---------------------------- | ------------------------------------------------------------------ |
| 400    | (validation)                 | malformed body                                                     |
| 404    | `TEAM_NOT_FOUND`             | same meaning as `GET /organizations/:organizationId/teams/:teamId` |
| 404    | `WORKSPACE_MEMBER_NOT_FOUND` | `membershipId` doesn't belong to a member of this organization     |
| 409    | `TEAM_MEMBER_ALREADY_EXISTS` | this member is already on this team                                |

---

## DELETE /organizations/:organizationId/teams/:teamId/members/:membershipId

**Role required:** `ADMIN`

Sends a best-effort "you've been removed from this team" email to the member.
A failed send never fails the request.

**Success — `200`**: `{ "removed": true }`

**Errors**

| Status | Code                    | Meaning                                                            |
| ------ | ----------------------- | ------------------------------------------------------------------ |
| 404    | `TEAM_NOT_FOUND`        | same meaning as `GET /organizations/:organizationId/teams/:teamId` |
| 404    | `TEAM_MEMBER_NOT_FOUND` | this member is not currently on this team                          |
