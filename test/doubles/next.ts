/**
 * Stand-ins for the Next request APIs that lib/ uses (`next/headers`,
 * `next/navigation`), which only work inside a request: scripts/test-hooks.mjs
 * resolves both to this file. A test fills `cookieJar` and `requestHeaders`
 * with what the request brings and reads from the jar what the code set.
 */

interface StoredCookie { value: string; options?: Record<string, unknown> }

export const cookieJar = new Map<string, StoredCookie>();
export const requestHeaders = new Headers();

export async function cookies() {
  return {
    get(name: string): { name: string; value: string } | undefined {
      const cookie = cookieJar.get(name);
      return cookie ? { name, value: cookie.value } : undefined;
    },
    set(name: string, value: string, options?: Record<string, unknown>): void {
      cookieJar.set(name, { value, options });
    },
  };
}

export async function headers(): Promise<Headers> {
  return requestHeaders;
}

/** Next rethrows its own control-flow errors here; a unit test has none. */
export function unstable_rethrow(): void {}
