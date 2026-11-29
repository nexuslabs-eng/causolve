import { beforeEach } from "vite-plus/test";
import { cacheFlushAll } from "../../infrastructure/cache.js";

// A real in-process cache, not something the global Prisma-mock reset
// touches - different test files share the same cache instance (module
// isolation is off for speed), so without this, a session cached by one
// test would leak into the next one that happens to reuse the same fixture
// user id.
beforeEach(() => {
  cacheFlushAll();
});
