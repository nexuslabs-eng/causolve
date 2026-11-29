import NodeCache from "node-cache";

// A single in-process cache. Every caller goes through this interface, never
// node-cache directly - the day this app runs more than one instance, this
// is the one file that gets swapped for a Redis client; nothing else changes.
const store = new NodeCache({ checkperiod: 60 });

export const cacheGet = <T>(key: string): T | undefined => store.get<T>(key);

export const cacheSet = <T>(key: string, value: T, ttlSeconds: number): void => {
  store.set(key, value, ttlSeconds);
};

export const cacheDel = (key: string): void => {
  store.del(key);
};

// Test-only: this is a real in-process store, not something vitest's prisma
// mock reset touches, so without this a value cached by one test is still
// sitting there for the next one. See src/test/mocks/cache.ts.
export const cacheFlushAll = (): void => {
  store.flushAll();
};
