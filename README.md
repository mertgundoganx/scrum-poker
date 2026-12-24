<div align="center">

<img src="public/icons/icon-192.png" alt="" width="80" height="80">

# Scrum Poker Online

Free, real-time planning poker for agile teams, in the browser.

**[scrumpokerplay.com](https://www.scrumpokerplay.com)**

[![CI](https://github.com/mertgundoganx/scrum-poker/actions/workflows/ci.yml/badge.svg)](https://github.com/mertgundoganx/scrum-poker/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/mertgundoganx/scrum-poker?color=23262d)](https://github.com/mertgundoganx/scrum-poker/releases)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-23262d)](LICENSE)

<img src="docs/screenshots/room.png" alt="A revealed round in a room of five: three fives, an eight and a thirteen, with eight as the suggested estimate" width="820">

</div>

Create a room, share the link, and everyone votes in private; the cards are revealed together. There are no
accounts and nothing to install. This repository holds the whole app that runs
[scrumpokerplay.com](https://www.scrumpokerplay.com): a Next.js server that keeps rooms in memory, pushes every
change to the room over Server-Sent Events, and copies it to Redis.

## Features

- **A room in seconds**: type your name and share the link; a demo round on the home page shows how it goes
- **Decks**: Scrum, Fibonacci, T-shirt sizes, powers of 2, or your own cards
- **Real-time voting**: votes stay hidden until the reveal, then show consensus, a suggested estimate and the spread
- **Story queue**: paste a list or import a CSV from Jira, Linear or a spreadsheet; export the results as CSV
  or Markdown, or share a short summary of the session
- **Vote before the meeting**: play a card on any waiting story whenever it suits you; stories everyone already
  agrees on are recorded in one step, and the meeting is spent on the rest
- **Better decisions**: reference stories for every card, a second vote that says whether the team came closer,
  and after the session the most debated stories, the typical time per story and the sprints the work will take
- **Presentation view** for a shared screen, five card backs, and the result as an image for the team chat
- **A link that sets a room up**: `/new?name=Sprint+42&deck=fibonacci` fills the form in (also `deck=custom&cards=S,M,L`)
- **Shared timer** that counts up or down, plus chat, emoji reactions and nudges
- **Host controls**: remove people, hand over the host role, run the round alone, close the room to newcomers;
  anonymous voting and auto-reveal
- **Kept rooms**: the same link every sprint, with its setup and story queue; the owner link opens it as host on
  any device
- **7 languages**: English, Türkçe, Deutsch, Français, Italiano, العربية (right to left) and 中文
- **Tools beside the room**: [printable cards](https://www.scrumpokerplay.com/printable-planning-poker-cards)
  for any deck, a [sprint velocity calculator](https://www.scrumpokerplay.com/sprint-velocity-calculator), a
  [sprint capacity calculator](https://www.scrumpokerplay.com/sprint-capacity-calculator), and
  a [guide for Jira issues](https://www.scrumpokerplay.com/jira-planning-poker)
- **Light and dark theme**, keyboard shortcuts, accessibility checked with axe (WCAG 2.1 AA), installable as an
  app
- **No account, no ads, no tracking cookies**: no e-mail addresses or passwords are stored

## Quick start

You need [Node.js](https://nodejs.org) 26 or later and [pnpm](https://pnpm.io) (pinned in `package.json`;
`corepack enable` installs that version; where Node comes without Corepack, `npm install -g corepack` first).

```bash
git clone https://github.com/mertgundoganx/scrum-poker.git
cd scrum-poker
corepack enable
pnpm install
cp .env.example .env    # then set ROOM_TOKEN_SECRET, see below
pnpm dev                # http://localhost:3000
```

`ROOM_TOKEN_SECRET` signs the room cookies and is required, also in development. Generate one with
`openssl rand -base64 32`, or with Node:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

Redis is optional. Without it everything works, but rooms and kept rooms live in memory and end when the server
stops. With it, rooms survive a restart: start one with `docker run -d -p 6379:6379 redis:8.12.2-alpine` and uncomment
`REDIS_URL` in `.env`. All settings are described in [`.env.example`](.env.example).

## Tests

| Command | What it checks |
|---|---|
| `pnpm typecheck` | TypeScript, in strict mode |
| `pnpm lint` | ESLint |
| `pnpm test:unit` | Unit tests of the logic in `lib/`: text and deck rules, room state, statistics, import and export, limits, the room cookie (under a second) |
| `pnpm check:compiler` | That the React Compiler optimizes every component and hook in `app/` |
| `pnpm check:weight` | Page weight of the running build against `scripts/page-budget.json` |
| `pnpm test:e2e` | Playwright end-to-end tests on desktop and phone: rooms, the API, kept rooms, every page, accessibility |
| `pnpm test:layout` | Layout audit of every page and the room, 320 to 1536 px wide (slow) |
| `node scripts/loadtest.mjs` | Load test: many rooms of people voting, with latency percentiles (your own server only) |

The Playwright tests run against a production build on port 3100;
[CONTRIBUTING.md](CONTRIBUTING.md#running-the-tests) shows how to start one; the unit tests need nothing running. [CI](.github/workflows/ci.yml) runs all
but the load test on every push to `master` and every pull request, next to a review of new dependencies and
GitHub's CodeQL analysis.

## Deployment

The [`Dockerfile`](Dockerfile) builds a self-contained image that runs as a non-root user on port 3000, next to a
Redis. The public site runs it on one server with [Shipwick](https://shipwick.com), described in
[`shipwick.yaml`](shipwick.yaml); a deploy replaces the app without ending the rooms in it. Behind Cloudflare, keep
Rocket Loader off, or the room page's Content-Security-Policy blocks its scripts.
[Deployment](docs/ARCHITECTURE.md#deployment) in the architecture notes has the commands for both.

### Your own instance

Each release is published as an image, `ghcr.io/mertgundoganx/scrum-poker`, for linux/amd64 and linux/arm64.
[`docker-compose.yml`](docker-compose.yml) runs it next to a Redis, with Docker and nothing else:

```bash
curl -fsSLO https://raw.githubusercontent.com/mertgundoganx/scrum-poker/master/docker-compose.yml
echo "ROOM_TOKEN_SECRET=$(openssl rand -base64 32)" > .env
docker compose up -d    # http://127.0.0.1:3000
```

The app listens on the server's loopback only: put a reverse proxy with HTTPS in front of it. To build the image
from the source instead, clone the repository and use `build: .` in `docker-compose.yml`, or follow the `docker`
commands in [With Docker](docs/ARCHITECTURE.md#with-docker).

What to know before you run it:

- **One instance only**: rooms live in the process's memory. Grow with a bigger server.
- **HTTPS is required**: in production the room cookie is `Secure`, so over plain HTTP nobody can join.
- **Replace the site's details**: its domain, contact address, and the terms and privacy policy, which describe
  scrumpokerplay.com ([what to change](docs/ARCHITECTURE.md#running-your-own-instance)).
- **Link to your source**: if you change the code, point the footer's "Source code" link at your version, as the
  AGPL asks.

## Project structure

```
app/(en)/          English pages and the room (/room/<code>)
app/[lang]/        The same pages in the other six languages (/tr, /de/guide, …)
app/api/rooms/     The room API
app/tools/         The tools inside content pages (printable cards, velocity and capacity calculators)
lib/               Room state (store.ts), kept rooms, limits, security checks, translations
test/              Unit tests of lib/
proxy.ts           Guards in front of the API, and the room page's Content-Security-Policy
e2e/               Playwright tests
scripts/           React Compiler check, load test, page weight, unit test setup
```

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains how a room works, identity and kept rooms, the security
measures and limits, and where each piece of code lives. [CHANGELOG.md](CHANGELOG.md) lists what changed in each
release.

## Contributing

Bug reports, translations, ideas and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains the
setup, the conventions and the checks, and the [Code of Conduct](CODE_OF_CONDUCT.md) applies everywhere.

Native speakers are especially welcome: the six translations were written with machine help, and a sentence that
reads wrong in your language is worth a [translation fix](https://github.com/mertgundoganx/scrum-poker/issues/new?template=translation.yml).
[SUPPORT.md](SUPPORT.md) says where to go with everything else.

## Security

Please report vulnerabilities privately, as [SECURITY.md](SECURITY.md) describes, not in a public issue.

## License

Copyright (C) 2026 Mert Gündoğan

[GNU AGPL v3.0](LICENSE) (AGPL-3.0-only): if you run a changed version as a service for others, offer them its
source code under the same license.

The public site is deployed with [Shipwick](https://shipwick.com) and monitored by
[ReliableUptime](https://reliableuptime.com), both made by the author of this project.

"Planning Poker" is a registered trademark of Mountain Goat Software, LLC; this project is not affiliated with it.
