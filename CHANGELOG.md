# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Paste a path from "Copy path" into ⌘P / Ctrl+P and press Enter to open that
  file or folder.

### Changed

- Quick open lists matching file names as you type, from the first letter, and
  adds matches inside files when the server finds them.
- File search skips Claude Code's own data in `~/.claude`, and hidden files.
  Both can still be browsed or opened by pasting their path.

### Fixed

- A search with few matches could exceed the SSH timeout and make the app treat
  the server as unreachable.
- Searching for text with characters such as `[` or `.` now matches it
  literally.

## [0.8.0] - 2026-10-04

### Added

- Added a Meeting page that transcribes the microphone live with ElevenLabs
  and saves the transcript as Markdown in the workspace (default
  `Process/inbox`). The ElevenLabs API key is managed in the app, checked on
  save, and never leaves this computer; the page streams with single-use
  tokens.
- Saying "Hey Claude" cuts the transcript into a request card. Claude Code runs
  on the SSH server, using its existing install and login, in one session per
  meeting with the conversation so far as context. Requests sent while Claude
  is still working steer it, and a Stop button interrupts it.
- Added "Ingest with Claude" after a meeting: Claude Code starts in the nearest
  folder with its own `CLAUDE.md`, `AGENTS.md` or `.claude/` so that folder's
  skills apply, and offers a command to continue the session in a terminal.
- Added `bun run meeting`, a command-line version of the meeting assistant.

### Security

- The embedded app server now only answers requests addressed to its own host,
  and file uploads reject cross-site requests.

## [0.7.2] - 2026-09-03

### Fixed

- Prevented application shortcuts from firing while users type in editors and
  inputs.
- Kept Reveal slide previews and PDF exports on the same validated, per-deck
  canvas size so print mode no longer stretches or clips full-height slides,
  and made decks full bleed by default.

## [0.7.1] - 2026-09-01

### Added

- Added Reveal.js previews for `.slides.html` files, with presentation controls
  and a clean white workspace canvas.
- Added inline rich-text editing with autosave and an in-memory revert history,
  while keeping editing metadata out of the source HTML.
- Added Reveal's native PDF export flow with authored slide spacing and flex or
  grid layouts preserved in print mode.

## [0.7.0] - 2026-08-25

### Changed

- Reworked the application shell and filesystem data flow so navigation keeps
  the sidebar mounted, folders load lazily, and mutations refresh only affected
  directories instead of invalidating the entire interface.
- Added bounded database pagination and optimistic cache updates, serialized
  Markdown autosaves, and streaming file responses with HTTP byte ranges.
- Made prerelease tags publish as GitHub prereleases so beta builds can be
  tested independently before merging into `main`.

## [0.6.1] - 2026-08-24

### Added

- A restricted `postMessage` file bridge for sandboxed HTML previews. Static
  HTML tools can now read and write existing text companion files in their own
  directory tree, enabling shared persistent state without browser storage.

## [0.6.0] - 2026-08-23

### Added

- A **Cyrus page** for hosts running the [Cyrus](https://github.com/cyrusagents/cyrus)
  AI agent: service status (`cyrus` + `ngrok` systemd units, edge worker
  health), active sessions, and every git worktree with its GitHub PR and
  Linear issue status. A worktree can be archived (removed locally) once its
  work has landed, with safety checks against active sessions and uncommitted
  changes.
- Open-source MIT license and contributor documentation (`README`,
  `CONTRIBUTING`, this changelog).
- Continuous integration workflow running typecheck, lint, prettier, tests, and
  build on pull requests and pushes to `main`.
- Configurable browsed remote root via the `SSHELF_REMOTE_ROOT` environment
  variable (defaults to `/home/ubuntu`).
- Unit tests.

### Changed

- **Renamed the project to Sshelf** (`ssh` + _shelf_). The app, package, app id
  (`com.sshelf.app`), window title, and config file (`~/.sshelf.json`) all use
  the new name; the environment variables are now `SSHELF_SSH_HOST` and
  `SSHELF_REMOTE_ROOT`. The remembered host resets once on upgrade.
- Migrated all data fetching to TanStack Query (React Query) via the router's
  SSR integration: reads are prefetched by loaders and read with
  `useSuspenseQuery`; the tree, search, and all mutations use React Query with
  cache invalidation. SSR, hover-preload, and offline-stale behavior preserved.
- Neutralized branding for the open-source alpha release (removed internal
  server and design-system references; the SSH host is now chosen in-app or via
  `SSHELF_SSH_HOST`).
- Security hardening across the SSH transport and file handling.

## [0.5.6] - 2026-06-23

### Changed

- HTML previews and database tables now fill the visible pane without outer
  margins.
- HTML files now render directly without the preview/source switcher.

## [0.5.5] - 2026

### Added

- Notion-style Kanban board view for databases.

### Changed

- Database views use the full content width.
- Each database's view is persisted in the file (`_codex_views` sidecar).

## [0.5.4]

### Added

- Local image uploads in the markdown editor.
- "New markdown file" action in the folder context menu.

### Fixed

- Release flakiness: the GitHub release is now created before parallel publish.

## [0.5.3]

### Added

- SQLite databases: Notion-style tables, row pages, and a CLI.
- Collapsible database search with ⌘F / Ctrl+F.

### Fixed

- macOS release publish.

## [0.4.0]

### Added

- ⌘P / Ctrl+P quick-open file search palette.
- GitHub Releases auto-update and CI release workflow.

### Fixed

- Markdown editor image paths.
- macOS "app is damaged" launch error (ad-hoc signing of the build).

## [0.3.0]

### Added

- Live preview rendering for HTML files.

## [0.2.0]

### Added

- Inline markdown editing with autosave.
- Improved explorer file navigation.

## [0.1.1]

### Added

- Electron desktop builds.

## [0.1.0]

### Added

- Initial file explorer app over SSH, with offline fail-safe behavior
  (stale-cache serving, offline indicator, and circuit breaker).
