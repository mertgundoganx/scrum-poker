// Lets `node --test` run the TypeScript in lib/ as it is (Node strips the
// types itself), without a bundler or a test framework:
// - `@/lib/x` is the repository root's lib/x, as in tsconfig.json;
// - imports without an extension get their .ts;
// - `server-only` (which throws outside a React server build) is empty;
// - `next/headers` and `next/navigation`, which need a request, are the
//   stand-ins in test/doubles/next.ts.
// Loaded with --import by `pnpm test:unit`. Logging is off unless LOG_LEVEL says otherwise.

import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const EMPTY_MODULE = 'data:text/javascript,export {}';
const HAS_EXTENSION = /\.(?:[cm]?[jt]sx?|json)$/;
const NEXT_DOUBLE = new URL('test/doubles/next.ts', ROOT).href;

process.env.LOG_LEVEL ??= 'silent';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'server-only') return { url: EMPTY_MODULE, shortCircuit: true };
    if (specifier === 'next/headers' || specifier === 'next/navigation') return nextResolve(NEXT_DOUBLE, context);
    const alias = specifier.startsWith('@/');
    // Only our own files import this way; packages resolve as they always do.
    const ours = alias || (specifier.startsWith('.') && !context.parentURL?.includes('/node_modules/'));
    if (!ours) return nextResolve(specifier, context);
    const url = alias ? new URL(specifier.slice(2), ROOT) : new URL(specifier, context.parentURL);
    if (!HAS_EXTENSION.test(url.pathname)) {
      for (const ending of ['.ts', '/index.ts']) {
        const candidate = new URL(url.pathname + ending, url);
        if (existsSync(fileURLToPath(candidate))) return nextResolve(candidate.href, context);
      }
    }
    return nextResolve(url.href, context);
  },
});
