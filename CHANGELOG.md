# Changelog

What changed for the people who use the site and for those who run their own instance. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org)
as far as it fits an application: a major version changes what an instance needs to run.

## [2.1.0] - Unreleased

Planning that starts before the meeting and says more after it, and an image of the application to run anywhere.

### Added

- **Votes before the meeting.** Anyone can play a card on a story that is still waiting, whenever it suits
  them; nobody sees it until that story is revealed. Stories on which everyone who voted ahead agrees are
  recorded in one step, so the meeting is spent on the stories that need talking about. In a kept room the cards
  wait with the stories, also for people who are not there when the story comes up.
- **A second vote says whether the team came closer**: after a re-vote the result compares the spread with the
  vote before and says how many people changed their card.
- **Reference stories**: under the hand, the stories the team already gave each card, to compare a new one with.
- **After the session**: the most debated stories, the typical time per story and, with the team's velocity,
  how many sprints the agreed points are.
- **Presentation view** for a shared screen: the table and the result alone, larger, in full screen.
- **Card backs**: five colours, chosen for the room.
- **The result as an image**, shared from a phone or saved, for the team chat.
- **A link that sets a room up**: `/new?name=Sprint+42&deck=fibonacci` (or `deck=custom&cards=S,M,L`) fills the
  home page's form in. It creates nothing until the button is pressed.
- **Sprint capacity calculator** (`/sprint-capacity-calculator`): people, days off and focus into person-days,
  and with a past sprint into points.
- **A Docker image for every release** on GitHub Container Registry (`ghcr.io/mertgundoganx/scrum-poker`, amd64
  and arm64, with a build provenance attestation) and a `docker-compose.yml` that runs it with Redis.

### Changed

- A kept room whose first story was still face down when everyone left opens with that story on the table again.
- The privacy policy says what is new in a kept room (the card back, and the cards played on waiting stories by
  browser identifier, without names) and on the device (the velocity typed into a room's statistics).

### For those who run their own instance

- No new settings, and nothing to migrate: rooms and kept rooms stored by 2.0.0 are read as they are.

## [2.0.0] - 2026-12-24

An overhaul of the whole application: the room and the home page, speed, security, and new pages.
[docs/OVERHAUL.md](docs/OVERHAUL.md) has the measurements behind it.

### Added

- **A room from just a name.** The home page asks for one thing, your name; the room's name, deck and size are
  optional. A demo round can be played on the home page without opening a room.
- **The room alone, full and offline**: what to do next when nobody has joined yet, a clear answer when a room is
  full, and a notice with automatic reconnection when the connection drops.
- **Sharing**: the invite button opens the phone's share sheet; a finished session can be shared as a short text
  summary; after three rounds the host is offered to keep the room. A room link pasted into a chat shows a
  generic invitation, never the room's name or stories.
- **Printable planning poker cards** (`/printable-planning-poker-cards`): any deck, nine cards to a page, printed
  or saved as a PDF from the browser.
- **Sprint velocity calculator** (`/sprint-velocity-calculator`): average, range and a forecast from past sprints.
- **Planning poker for Jira issues** (`/jira-planning-poker`): a guide to the CSV round trip. The story import
  now also reads the column names of German, French, Italian, Turkish and Chinese exports.
- **A web app manifest per language**, so the installed app has a name in the language it was installed from and
  opens there.
- **Unit tests** of the logic in `lib/` (`pnpm test:unit`), a page weight budget (`pnpm check:weight`) and a
  dependency review in CI.

### Changed

- **Lighter pages**: the HTML of every page is 55 to 75 percent smaller, and the join form of a room is in the
  HTML instead of waiting for JavaScript (largest contentful paint on a phone profile from 2.9 s to 1.1 s).
- **Halfway between two T-shirt sizes the suggestion is the larger size**, as it already was halfway between two
  numbers (S and XL now suggest L).
- **Logs carry tags instead of room codes and participant ids** (`lib/logTag.ts`), so reading a log no longer
  gives a way into a room.
- The room page is split into a session hook and a component per part of the screen; nothing changes for visitors.
- Next.js 16.5, React 19.3, TypeScript 6, Tailwind CSS 4 and the latest stable release of every other dependency.

### Fixed

- A chunked request body over the size limit is answered with 413 however its chunks arrive.
- A request to start the countdown after the cards are shown is refused as `round_changed`, also when the
  reveal itself followed a countdown.
- After an anonymous reveal, the cards of people who have left stay on the table across a restart of the server
  as well.

### Security

- An event stream whose reader stopped reading is dropped once 512 KB wait for it, instead of growing in memory.
- Rooms and event streams are capped per network as well as per address, so an IPv6 client cannot step around
  the limits by changing addresses.
- `style-src` no longer allows inline `<style>` elements in production.
- A Markdown export escapes what would turn a story into a link, an image or HTML where it is pasted.
- After an anonymous reveal the card of someone who leaves stays on the table: the one that went missing would
  have been theirs.

### For those who run their own instance

- **Node.js 26 or later** is required (the Docker image brings its own).
- No new settings, and nothing to migrate: rooms and kept rooms stored by 1.0.0 are read as they are, and every
  address, room link and owner link works as before.

## [1.0.0] - 2026-10-30

The first public release: real-time planning poker in the browser with the Scrum, Fibonacci, T-shirt, powers of 2
and custom decks; a story queue with CSV import and export; a shared timer, chat and reactions; host controls,
anonymous voting and auto-reveal; kept rooms with owner links; seven languages; light and dark themes.

[2.1.0]: https://github.com/mertgundoganx/scrum-poker/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/mertgundoganx/scrum-poker/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/mertgundoganx/scrum-poker/releases/tag/v1.0.0
