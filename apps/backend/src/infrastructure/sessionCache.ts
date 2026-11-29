import type { AuthenticatedAuthSession } from "contracts";
import { cacheGet, cacheSet, cacheDel } from "./cache.js";

// Short enough that any staleness is invisible in practice, long enough to
// absorb repeat GET /auth/session calls from the same user (route
// transitions, tab refocus, etc.) without re-querying Postgres every time.
const SESSION_CACHE_TTL_SECONDS = 30;

const sessionCacheKey = (userId: string): string => `auth-session:${userId}`;

export const getCachedSession = (userId: string): AuthenticatedAuthSession | undefined =>
  cacheGet<AuthenticatedAuthSession>(sessionCacheKey(userId));

export const setCachedSession = (userId: string, session: AuthenticatedAuthSession): void => {
  cacheSet(sessionCacheKey(userId), session, SESSION_CACHE_TTL_SECONDS);
};

// Call before any write that changes what GET /auth/session would return for
// this user (profile fields, or - on the acting admin's own entry only -
// their workspace's general settings). See apps/backend/CLAUDE.local.md-level note in workspace.controller.ts for why this doesn't sweep every member.
export const invalidateCachedSession = (userId: string): void => {
  cacheDel(sessionCacheKey(userId));
};
