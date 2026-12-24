# Overhaul 2026

Working notes for the `overhaul/2026` branch: what was measured, what was found, what changed and what is left.
Kept current so the work can be picked up from here.

- [Status](#status)
- [Baseline](#baseline)
- [Findings](#findings)
- [Log](#log)

## Status

| Stage | State |
|---|---|
| 0. Read and measure | done |
| 1. Dependencies | done |
| 2. Architecture and unit tests | done |
| 3. Design and experience | done |
| 4. Performance | done |
| 5. Security | done |
| 6. SEO and content | done |
| 7. Growth | done; measurement proposed, not built |
| 8. Cloudflare | reviewed; two settings changed, the rest waits for a decision |

## Baseline

Measured on 2026-12-24 at commit `fe12647`, on a production build (`pnpm build`, `pnpm start -p 3100`) with a local
Redis, on a developer laptop (Node 26.15.1; CI and the image run Node 24).

### Checks

| Check | Result |
|---|---|
| `pnpm typecheck`, `pnpm lint` | clean |
| `pnpm check:compiler` | 103 components and hooks in 67 files, none skipped |
| `pnpm build` | passes (see finding 2: the first run of a session stops on Next's own advisory notice) |
| `pnpm test:e2e` | 143 passed, 1 failed (finding 1) |
| `pnpm audit` | 14 advisories: 1 critical, 2 high, 11 moderate (finding 2) |
| Unit tests | none |

### Lighthouse (mobile profile, headless Chrome)

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0.9 s | 0 | 10 ms |
| `/tr` | 100 | 100 | 100 | 100 | 1.0 s | 0 | 10 ms |
| `/ar` | 100 | 100 | 100 | 100 | 1.0 s | 0.002 | 20 ms |
| `/guide` | 100 | 100 | 100 | 100 | 1.0 s | 0 | 10 ms |
| `/blog/what-is-planning-poker` | 100 | 100 | 100 | 100 | 1.0 s | 0 | 10 ms |
| `/room/<code>` (the join form) | 95 | 98 | 100 | 63 (noindex, not counted) | 2.9 s | 0 | 20 ms |

The home page scored 82 once (730 ms of blocking time) and 100 on two repeats: noise from the machine, not the page.

### Page weight (`node scripts/measure-pages.mjs --room`)

Bytes. `css` and `inline script` are parts of the raw HTML; `inline script` is the RSC payload and the dictionary.

| Page | HTML | HTML gzip | of it CSS | of it inline script | JS gzip | JS files |
|---|---|---|---|---|---|---|
| `/` | 340,299 | 62,644 | 108,217 | 141,625 | 215,070 | 12 |
| `/tr` | 339,597 | 63,497 | 108,217 | 140,899 | 215,073 | 12 |
| `/ar` | 337,459 | 65,170 | 108,217 | 139,564 | 215,073 | 12 |
| `/guide` | 296,632 | 56,032 | 103,639 | 149,999 | 193,336 | 10 |
| `/blog/what-is-planning-poker` | 338,871 | 65,091 | 103,639 | 172,998 | 194,424 | 11 |
| `/demo` | 294,959 | 55,197 | 108,217 | 148,040 | 193,336 | 10 |
| `/pricing` | 272,766 | 50,706 | 103,639 | 135,716 | 193,336 | 10 |
| `/room/<code>` | 255,544 | 51,745 | 108,217 | 141,371 | 254,250 | 14 |

### Load (`node scripts/loadtest.mjs --rooms 100 --people 10 --seconds 60`, local only)

Server started with the production heap limit (`--max-old-space-size=448`).

| Requests | p50 | p95 | p99 | Max | Errors | Memory idle | Memory peak |
|---|---|---|---|---|---|---|---|
| 14,441 (230/s) | 1.7 ms | 5.8 ms | 15.5 ms | 86 ms | none | 200 MB | 347 MB |

A first run without the heap limit gave p99 8.1 ms: the p99 moves between runs by a factor of two on this machine.

### In a browser

Two people (a 1366×768 desktop host, a 390×844 phone guest) created a room, joined, voted, revealed, started a new
round and reached consensus. Everything worked and the console stayed clean.

## Findings

Ordered by effect for the effort. The numbered claims of the brief are marked *confirmed* or *corrected*.

| # | Finding | Effect | Effort | Stage |
|---|---|---|---|---|
| 1 | **A chunked body over the limit was answered 400, not 413, depending on how its chunks arrived.** Next buffered such a body up to 128 KB and dropped the chunk that crossed it; the rest fell short of the limit and read as broken JSON. Always refused, but with the wrong answer; the existing test passed only where chunks happened to line up (Node 24) and failed on Node 26. Fixed: the buffer is twice the limit. | correctness | small | done |
| 2 | **Next 16.4.3 has seven moderate advisories fixed in 16.4.5**; `cross-spawn` (critical, Windows only), `semver` and `minimatch` come in through dev tooling. `next build` stops once per session to say so. | security | small | 1 |
| 3 | **Home: the main button is under the fold** (*confirmed*): "Create Room" sits at y=875 on 1470×801 and 1366×768, and at 826–874 on 390×844. Name, 16 avatars, room name and 5 decks come first. | conversion | medium | 3 |
| 4 | **The "Live Demo" is a picture** (*confirmed*): `/demo` shows a revealed round; nothing can be clicked. | conversion | medium | 3 |
| 5 | **No unit tests** (*confirmed*): the pure logic (text cleaning, decks, statistics, import/export, rate limits, tokens, `cleanRestoredRoom`) is reached only through a running server. | safety of change | medium | 2 |
| 6 | **`RoomClient.tsx` is 3,543 lines** (*confirmed*; `lib/store.ts` 1,573, `app/HomeView.tsx` 793). | maintainability | large | 2 |
| 7 | **Page weight** (*corrected*): the home page is 340 KB of HTML, 63 KB gzipped. 108 KB is the inlined stylesheet and 142 KB inline script (RSC payload and dictionary); the visible markup is the smaller part. | speed | medium | 4 |
| 8 | **The room's join form**: LCP 2.9 s and accessibility 98 on mobile, the only page under target. | speed, a11y | small | 3, 4 |
| 9 | **Sitemap** (*confirmed*): `/`, `/pricing`, `/demo`, `/privacy` and `/terms` share one hand-written date. | SEO | small | 6 |
| 10 | **Menu** (*confirmed*): the pricing page is called "Free" in the header. | clarity | small | 3 |
| 11 | **Manifest** (*confirmed*): English only. | polish | small | 6 |
| 12 | **Dependencies** (*confirmed*): `next` and `eslint-config-next` 16.4.3 → 16.5.3, `ioredis` 6.0.0 → 6.2.0, Playwright, ESLint, Tailwind and types behind by patch or minor versions; TypeScript 7 and `@types/node` 26 are the held majors. Node 26 is the current LTS; the image runs 24. | hygiene | small | 1 |

## Log

- **Stage 0.** Baseline above. Added `scripts/measure-pages.mjs` (page weight of a running build). Fixed finding 1
  (`proxyClientMaxBodySize` in `next.config.ts`), with a test that sends a chunked body in chunks that don't line up
  with the limit.
- **Stage 1.** Everything on the latest stable release that fits together:

  | What | From | To |
  |---|---|---|
  | `next`, `eslint-config-next` | 16.4.3 | 16.5.3 |
  | `ioredis` | 6.0.0 | 6.2.0 |
  | `@playwright/test` | 1.64.1 | 1.66.1 |
  | `eslint` | 10.13.0 | 10.17.0 |
  | `tailwindcss`, `@tailwindcss/postcss` | 4.3.3 | 4.3.5 |
  | `@axe-core/playwright` | 4.14.0 | 4.14.1 |
  | `@types/react` | 19.3.0 | 19.3.4 |
  | `@types/node` | 24.19.2 | 26.6.12 |
  | pnpm | 12.16.1 | 12.30.1 |
  | Node (image, CI, `engines`) | 24.22.2 | 26.15.1, the current LTS |
  | Redis (production, CI) | 8.10.3, `8-alpine` in CI | 8.12.2, pinned by digest in CI |
  | `pnpm/action-setup`, `actions/setup-node` | 6.1.0, 7.1.0 | 6.1.1, 7.2.0 |

  Transitive packages were refreshed inside their ranges, which took in the patched `cross-spawn`, `semver` and
  `minimatch`: `pnpm audit` reports nothing.

  Held back, with the reason:
  - **TypeScript 7** (7.1.2 is out): `typescript-eslint` 8.77, which `eslint-config-next` brings, accepts
    `typescript <6.1.0`. 6.0.3 is the newest it lints.
  - `react`, `react-dom`, `pino`, `qrcode`, `server-only`, `babel-plugin-react-compiler`, `@types/react-dom` and
    `@types/qrcode` were already the latest.
  - `eslint-plugin-import`, `-react` and `-jsx-a11y` (from `eslint-config-next`) still declare ESLint 9 at most as
    their peer; they run on 10, and `pnpm install` says so. Nothing here can change that.

  Node's images no longer ship Corepack from Node 25 on, so the `Dockerfile` installs pnpm with npm, at the version
  `packageManager` names. The image was built and run as production runs it (read-only, unprivileged, Redis 8.12.2
  beside it): health check, a room created, the container replaced, the room still there.

  For the deploy: the Redis bump takes effect only with `shipwick deploy redis`; a routine `shipwick deploy
  scrum-poker` leaves the running 8.10.3 alone.
- **Stage 2, unit tests.** `pnpm test:unit`: 221 tests of the logic in `lib/`, in a third of a second, with no new
  dependency (Node's test runner runs the TypeScript as it is; `scripts/test-hooks.mjs` resolves `@/…` and stands in
  for the Next request APIs). They cover the text and deck rules, every room action and refusal, what a viewer is
  sent, presence and its grace periods, `cleanRestoredRoom`, statistics and the suggested estimate, import and
  export, rate limits and code guessing, the client address, the room cookie and the request helpers. CI runs them
  before the build.

  The statistics, exports and name tags moved out of `RoomClient.tsx` into `lib/room/` unchanged, so they could be
  tested (3,543 → 3,254 lines).

  Noticed while writing them, behaviour left as it is:
  - Halfway between two T-shirt sizes the suggestion is the smaller size (S and XL give M), while halfway between
    two numbers it is the larger card (5 and 8 give 8).
  - A lock request after a reveal that followed a countdown answers with the room, not `round_changed`: the room is
    still marked locked. Harmless (nothing changes), but not what the error table says.
- **Stage 2, the room page split.** `RoomClient.tsx` was one component of 3,543 lines holding about a hundred
  pieces of state. Why a split and not smaller fixes: every change to one part of the room meant reading all of it,
  and nothing in it could be tested or measured alone. It is now 380 lines (the round and the layout), beside
  `useRoomSession.ts` (joining, the stream, sending actions: 580 lines) and a file per part of the screen; the
  longest component is `StoryPanel.tsx` at 396. The list is in ARCHITECTURE.md, "Front end".

  How behaviour was kept: the code was moved by line range with a script, not retyped; only the wrappers (props,
  imports) are new. State moved down only where one part alone used it (the queue's drafts, the history's
  switches, the chat's input). No test was changed for it: 221 unit, 145 browser and 151 layout tests pass, the
  two-person tour shows no console error, and the React Compiler still optimizes everything (117 components and
  hooks, none skipped).

  Differences worth knowing:
  - If a room is reported gone and then comes back on the same stream, the queue's unsent text and the chat's
    unsent message are now lost with the screen they were in (they used to live above it). The stream is not
    reopened once a room is gone, so this was not reachable in testing.
  - The room's JavaScript grew: 254,250 → 261,828 bytes gzipped, of which about 2,000 came with Next 16.5 (every
    page grew by that) and the rest with the split (more components, each with its own memo cache). Stage 4 has
    to bring it under the baseline.
- **Stage 3, the first screen.** The home form asked for a name, a room name, an avatar and a deck before its
  button, which sat below the first screen (finding 3). Now a name is all it needs: the room name is optional (an
  unnamed room is called "Planning session", in the page's language), and the avatar and deck sit behind one line
  under the button that shows the deck in use. The button's lower edge: 923 → 719 px at 1366x768, 874 → 611 px at
  390x844; a test holds both. Joining by code is the other tab of the same card: a name, the code, the button.
- **Stage 3, a demo to play.** `/demo` showed a picture of a revealed round. It is now a round: pick a card, four
  simulated teammates put theirs down, reveal, read the result (the room's own arithmetic, `roundView`), then a
  second round that ends in consensus, and "Start your free room" beside "New Round". It runs on timers in the
  browser; a test checks that it sends nothing. Title, description and the text under it follow in all seven
  languages.
- **Stage 3, the room in its harder states** (each looked at in a screenshot, desktop and phone):
  - *Alone:* the place beside ours is an invitation, "Invite your team" with a copy-link button, until someone
    joins.
  - *Fifty people:* from 13 people on the seats are smaller and more to a row (6 on desktop, 3 on a phone). The
    page with a full room and the host's controls: 2,866 → 2,050 px at 1366 wide. The hand is still below the
    table; a full room on a phone remains a long scroll.
  - *Lost connection:* the notice was part of the page and scrolled away with it, and it waited for the stream to
    fail, which offline can take a long time. The bar and its notices now stay in view together, the browser's
    own offline event raises the notice at once, and coming back online opens a fresh stream. Test first: it
    failed before the change.
  - *Long room name, long names, names in other scripts:* truncate with the full text in the title, as before; no
    change needed.
  - The join screens had no `main` landmark (Lighthouse accessibility 98): they have one now.
  - The header's "Free" is "Pricing" in every language (finding 10); the page still says it is free.

  Not done in this stage: no change to the reveal and consensus animations (they already turn the cards seat by
  seat and mark consensus; reduced motion switches them off), and no manual screen-reader pass; the automated axe
  checks in the browser tests pass.
- **Stage 4, performance.** Measured on a production build, mobile Lighthouse, gzipped bytes.

  A correction to the baseline first: `measure-pages.mjs` counted Next's polyfill file (39,627 bytes), which is
  `nomodule` and no current browser fetches. The script skips it now; the "before" column below is the baseline
  minus that file.

  | Page | HTML before → after | CSS file | JavaScript before → after |
  |---|---|---|---|
  | `/` | 62,644 → 24,193 | 20,534 | 175,443 → 171,606 |
  | `/guide` | 56,032 → 17,362 | 19,151 | 153,709 → 154,984 |
  | blog article | 65,091 → 26,098 | 19,151 | 154,797 → 156,083 |
  | `/room/<code>` | 51,745 → 12,289 | 20,534 | 214,623 → 216,134 |

  HTML and CSS together are 27 to 37% lighter on a first visit, and the CSS is fetched once. **JavaScript is
  not under the baseline everywhere:** the home page is 2.2% lighter, the content pages and the room 0.7 to 0.8%
  heavier. Next 16.5 added about 2,000 bytes to every page (measured right after the upgrade); what was taken
  out since did not cover it on those pages. Kept honest in `scripts/page-budget.json`.

  What changed:
  - *The stylesheet is a file.* Inlined (`inlineCss`) it was in every page twice. LCP on the content pages went
    from 1.0 to 1.1 s; the score stays 100.
  - *The room's join form is in the HTML.* It used to appear only once the page's code had run (LCP 2.9 s). Now
    LCP 0.9 s, performance 95 → 100, accessibility 98 → 100. Found on the way: a card that fades in from
    transparent is never counted as painted (the fade runs without a repaint); the form no longer does.
  - *The home page's sections are rendered on the server*, and the chat panel, profile dialog, session history
    and the phone's story menu load when first used.
  - *A budget in CI*: `pnpm check:weight`.

  Lighthouse now: `/`, `/tr`, `/ar`, `/guide`, blog 100/100/100/100, LCP 1.1 s, CLS ≤ 0.01, TBT ≤ 40 ms; room
  join 100/100/100 (SEO not counted, it is noindex), LCP 0.9 s.

  **Load test**, repeated on a quiet machine (a first run was taken while other programs held the load average
  at 42 and is discarded: p99 3,257 ms, errors). Four runs, the last after the security stage:

  | | Requests | p50 | p95 | p99 | Errors | Memory idle | Memory peak |
  |---|---|---|---|---|---|---|---|
  | Baseline (one run) | 14,441 | 1.7 ms | 5.8 ms | 15.5 ms | none | 200 MB | 347 MB |
  | Now (four runs) | 14,487 to 14,562 | 1.5 to 1.7 ms | 3.8 to 4.6 ms | 6.0 to 7.2 ms | none | 139 to 207 MB | 352 to 367 MB |

  Latency is not worse. Peak memory reads 1 to 6% above the baseline's single run; the four runs differ among
  themselves by 15 MB, so this is inside what one run can tell, and not shown to be better either.

- **Stage 5, security.** Checks: typecheck, lint, compiler (120, none skipped), unit 230 passed (was 221),
  build, weight budget, e2e 150 passed, layout 151 passed.

  A review of the server against the threat model (authorization on every route, code guessing, owner key,
  room cookie, event streams, input, limits, headers, logs, exports, links, service worker, Redis restore),
  each claim tried against a local server. What held is listed in ARCHITECTURE.md as before; what did not:

  | Finding | Severity | Fix | Test written first |
  |---|---|---|---|
  | A client that opens the event stream and stops reading had every update queued for it without limit: enough such streams could fill the heap of the one process that holds every room. | medium | A stream with 512 KB unread is dropped and its backlog freed (`lib/eventStream.ts`). Tried against the built server: a stalled reader was cut off after 0.9 MB of 3.3 MB; a load test dropped none. | `test/eventStream.test.ts` |
  | The caps on rooms and streams per address counted an IPv6 /64, and a provider hands out /56s and /48s: one customer could take all 2,000 rooms or 6,000 streams. | medium | The same caps per network (IPv4 /24, IPv6 /48): 100 rooms, 500 streams, and a create limit. Someone with many networks is still Cloudflare's to stop. | `test/store.test.ts` |
  | In an anonymous round, removing someone (or their leaving) after the reveal took their card out of the list: the one that went missing was theirs. | low | The card stays until the next round. | `test/store.test.ts` |
  | An id whose seat had lapsed (15 to 90 s away) could be taken by anyone in the room who had seen it, without its cookie. | low | A room remembers the last 200 ids that left; they need their cookie like the ones present. A browser without it gets a fresh id, as before. | `test/store.test.ts` |
  | A Markdown export kept a story such as `![](https://…)` live where it was pasted. | info | Brackets, `<` and backticks are escaped. | `test/roomExport.test.ts` |
  | Without a proxy in front (the plain Docker example), the client names its own address in `X-Forwarded-For`. | low, deployment | Documented under *Running your own instance*; production is behind Cloudflare and Shipwick's proxy. | none: documentation |

  Two statements in ARCHITECTURE.md were wrong and are corrected: story links may be `http` too, and the home
  page does show text a visitor typed (their own room names, from their own storage).

  *Content-Security-Policy.* Styles now come from our files only on every page (`style-src 'self'`, with
  `style-src-attr 'unsafe-inline'` for the style attribute React writes): possible since Stage 4 took the
  stylesheet out of the HTML. Tests: the policy itself, and a walk through the static pages and the demo with
  no violation. **The static pages keep `script-src 'unsafe-inline'`**: each carries 27 to 36 inline scripts
  from Next that differ per page and build; why neither a nonce nor hashes fit is in ARCHITECTURE.md.

  *CI.* CodeQL (JavaScript/TypeScript and the workflows, `security-extended`) on pushes, pull requests and
  weekly; dependency review on pull requests (fails on a moderate or higher advisory). Both pinned by commit.
  **Not run yet**: they run on GitHub, and nothing has been pushed.

  Not changed, noted: a dropped stream makes Next log "failed to pipe response" with a stack once; log lines
  carry room codes with participant ids (no names, text, keys or addresses), so log access is room access. (Both changed later: see the last entry.)

- **Stage 6, SEO and content.**

  *Audit.* A script walked all 133 addresses of the sitemap on the built site: title and description present
  and of sane length, canonical to itself, eight hreflang alternates that include the page and exist in the
  sitemap, Open Graph and Twitter tags, one `h1`, the right `lang`, JSON-LD that parses and carries no rating
  or review, every page linked from another. Found: the demo's description was 171 to 195 characters in
  Turkish, German, French and Italian (written in Stage 3; shortened). Nothing else.

  *Sitemap.* `/`, `/pricing`, `/demo`, `/privacy` and `/terms` each have their own date now. The repository's
  history starts on 2026-10-30, so that date stands for pages not touched since.

  *Three new pages, in seven languages* (21 addresses; 154 in the sitemap), each built on something the
  product does, none a list of keywords:

  | Page | What it is |
  |---|---|
  | `/printable-planning-poker-cards` | A tool: pick a deck or type one, print. A print style sheet leaves only the cards on the paper, nine a page; the browser's "Save as PDF" makes the file. No PDF library, nothing uploaded. |
  | `/sprint-velocity-calculator` | A tool: average, range and a forecast in sprints (and weeks) from the points of past sprints. Worked out in the page (`lib/tools/velocity.ts`, unit-tested); plural forms and number formats per language. |
  | `/jira-planning-poker` | A guide to estimating Jira issues through the CSV import, issue links and CSV export the room already has. Says plainly that it is not an integration, what it doesn't do, and carries the Atlassian trademark note. |

  English written first; the other six languages by one translator pass each, briefed to follow the terms,
  tone and typography of that language's existing pages and to use the interface's own strings for buttons.
  **Not reviewed by native speakers.** Linked from the home page, the footer and related pages.

  Found while translating: the story import knew only English column names, and a tracker with a German or
  French interface exports them in that language. Test first, then the common German, French, Italian and
  Turkish names were added (`lib/storyImport.ts`).

  Left as it was at this stage (changed later, see the last entry): the web app manifest is English only (one manifest per site; a per-language one would need
  an address per language for little gain).

- **Stage 7, growth.** Checks for stages 6 and 7 together: typecheck, lint, compiler (128, none skipped),
  unit 239 passed, build, weight budget, e2e 161 passed, layout 172 passed (21 new addresses).

  | Change | Detail |
  |---|---|
  | Link preview | The room page's title and description named the room and its code, so every chat the link was pasted into showed them. Now an invitation without either, with Open Graph tags and the site's image; the tab names the room once someone is in it. Test first. |
  | Invite | Alone in a room on a phone, the invite button opens the share sheet (the chat the team is in); on a desktop it copies the link, as before. |
  | Summary to share | In the history, "Share summary": the session in a few lines of plain text (story and estimate, total points, no names or votes), to the share sheet or the clipboard. Its last line names the site. |
  | Keep the room | After three finished rounds the host of a room that isn't kept is told, once, that it can be. "Not now" is remembered for the visit. |

  Nothing here needs an account, a cookie or a third party.

  **Proposed, not built: counting the funnel.** To know whether any of this works, three numbers a day
  would do: rooms opened, rooms a second person joined, rooms that reached a first reveal.
  - *How:* three counters in the server's memory, added to at those three moments (each room once), written
    to Redis as one hash per day (`HINCRBY`), kept for 400 days. Read through an endpoint that answers only
    with a secret from the environment, or from a daily log line.
  - *What is not kept:* no address, no id, no room code or name, no browser, no referrer, no time finer than
    the day. Three integers a day cannot be traced to a room or a person.
  - *What changes for visitors:* nothing in the browser (no script, no cookie, no request). The privacy page
    gets a sentence saying that these three daily totals are counted.
  - *Needs a decision:* it is new measurement, and reading it needs a new secret.

- **Stage 8, Cloudflare** (the `scrumpokerplay.com` zone only, through the dashboard; Free plan).

  *Backup first.* DNS records, zone settings and every rule list were read and written to a file outside this
  repository, and the DNS records exported from the panel. Not read: Email Routing's rules, the value of
  Challenge passage, the per-crawler switches of AI Crawl Control, the paths of security events, anything at
  account level.

  *Changed* (each followed by the home page, `/tr`, `/api/health` and a real two-person round on the live
  site, with the browser console watched: all clean):

  | Setting | Old | New | Why |
  |---|---|---|---|
  | Minimum TLS Version | TLS 1.0 | TLS 1.2 | 1.0 and 1.1 are broken protocols; the last 24 hours had no request below 1.2 |
  | Tiered Cache | off | Smart Tiered Cache | Static files reach the origin from one upper tier instead of every data centre |

  *Checked and left as it was:*
  - Both address records are proxied; no dangling record; mail records (MX, SPF, DKIM, DMARC) are present.
  - Encryption mode Full (strict), TLS 1.3, Always Use HTTPS, HTTP/3, 0-RTT, Early Hints: on. Brotli and
    Zstandard are served. The certificate is valid into February 2027.
  - HSTS comes from the application only; Cloudflare's own is off, so the two cannot disagree.
  - Rocket Loader is off. No Page Rule, Worker route, redirect, transform or cache rule exists: nothing caches
    or challenges `/api/*` or `/room/*` by rule, HTML is not cached, and the event stream arrived unbuffered
    in the live round. Static files are cache hits.
  - `http://` on the bare domain takes two redirects (to https, then to www). That order is what HSTS
    preloading requires; `https://` takes one.
  - robots.txt is ours (no managed robots.txt); search engine crawlers are allowed.
  - Web Analytics: the beacon is in the page once, and reports.
  - `lib/clientIp.ts` matches Cloudflare's published address ranges exactly (15 IPv4, 7 IPv6).
  - Security events of the last day come in bursts of a few seconds from single addresses, blocked by the
    managed rules: scanners. No sign of a real visitor being blocked; the paths were not read.
  - Cloudflare changes the HTML in two ways today: Email Address Obfuscation (a script on every page) and
    the bot check's script. Both run under the room's nonce policy without a violation.

  *Changed after the owner's decision* (same checks after them: home page, `/tr`, `/api/health` and a real
  two-person round on the live site, all clean):

  | Setting | Old | New | Why |
  |---|---|---|---|
  | DMARC policy | none | quarantine | The domain only receives mail (Email Routing); a week of reports showed nobody sending as it |
  | SPF | soft fail (`~all`) | fail (`-all`) | Same: no other sender exists |
  | CAA | none | Let's Encrypt, next to the CAs Cloudflare adds for its own certificates | Only the CAs in use may issue; every certificate ever logged for the domain came from them |
  | DNSSEC | off | on | Signed answers; the registrar is Cloudflare, so the DS record is added by it, not by hand |
  | Certificate Transparency Monitoring | off | on | An e-mail when anyone issues a certificate for the domain |
  | Email Address Obfuscation | on | off | It put a script into every page to hide one address that is public anyway |
  | Crawler Hints | off | on | Search engines are told when a page changes |

  *Decided against*: a rate limiting rule. Whole teams reach the site from one address (an office, a VPN), and
  the application's own limits already count per person where they can.

  *Not possible on this plan*: taking Bot Fight Mode off `/api/*`. It has not blocked a room so far.

- **After the stages: what the final report listed as open.** Checks: typecheck, lint, compiler (128, none
  skipped), unit tests (244), build, page weight within budget, e2e (163 passed), layout (172 passed); the
  browser console of a two-person round is clean.

  - *Translations.* The three new pages and the new interface text were read again in each of the six
    languages against the English and against the terms the site already uses: 111 strings changed. Labels
    of a browser's print dialog are quoted only where they are certain ("Save as PDF" and its field);
    "Fit to page", which Chrome does not show for web pages, became a description in all seven languages.
    Still true: no native speaker has read them. The README, CONTRIBUTING and a new issue form ask for one.
  - *Jira exports in other languages.* The import reads Chinese column names too, and the German, French and
    Italian pages now say that their Jira's own column names work.
  - *Logs.* Room codes and participant ids are logged as tags keyed with the room secret (`lib/logTag.ts`).
  - *A dropped event stream* ends as an abort, which Next closes without logging a stack. Measured on the
    built server with a reader that stops reading: cut at 0.92 MB of 3.3 MB, no "failed to pipe" line.
  - *Restore.* After an anonymous reveal the cards of people who left survive a restart as well.
  - *T-shirt sizes.* Halfway between two sizes the suggestion is now the larger one, as with numbers.
  - *Lock after reveal.* Answers `round_changed`, as the error table says.
  - *Manifest.* One per language (`lib/webManifest.ts`).
  - *CodeQL.* The repository already runs GitHub's default CodeQL setup; the workflow file added in stage 5
    would have been refused next to it and is removed. The default setup now runs the extended query suite.
  - *CI.* The first job keeps the name the branch ruleset requires.
  - *JavaScript weight.* Looked at chunk by chunk: of the 155 KB a content page loads, about 16 KB is this
    project's code and the rest is React and Next. The 0.9 percent over the baseline is the framework's own
    growth between 16.4 and 16.5; it was not hidden by cutting features. The budget holds it where it is.
  - *Memory under load.* One more run: 14,510 requests, p50 1.6 ms, p95 4.7 ms, p99 10.7 ms, no errors, peak
    365 MB (baseline 347 MB in its single run; five runs since range from 352 to 367). Not worse beyond
    noise, not better.
  - *Still open*: a native speaker's reading of the translations; an attacker spread over many networks is
    Cloudflare's to stop, not the application's.

- **Released.** Merged as #13 and deployed on 2026-12-24 as 2.0.0, onto a server set up again from an empty
  disk (Ubuntu 24.04, key-only SSH, Shipwick 1.1.0, a new room secret). By the owner's choice the old Redis
  was not carried over: rooms kept before that day are gone. After the deploy the home page, `/tr`,
  `/api/health`, the new pages and a real two-person round were checked on the live site: clean. The sitemap
  was submitted to Search Console again (154 pages read); it reports no manual action and no security issue.
