// Helper to safely await a Prisma query and return a fallback on error.
// Prevents the whole page from crashing if the DB is unreachable.

export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    console.error("[safe-query]", e);
    return fallback;
  }
}
