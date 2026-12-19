# Leafnote

**A quiet, local notebook for thoughts worth keeping.**

![leafnote sample interface](docs/screenshots/en.png)

[繁體中文](README.zh-TW.md) · [User guide](docs/GUIDE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

Leafnote is a small browser notebook with full-text search, tags, pins, archive, and portable JSON backups. The server only serves application files on loopback; notes stay in your browser's localStorage. No account, cloud, telemetry, API key or runtime dependency.

**v0.1.0 — early-stage.** This is an independent implementation inspired by demand for personal note tools such as [Memos](https://github.com/usememos/memos), not a fork or an equivalent replacement. No upstream source was copied. Popularity belongs to the reference project, not this new repository.

## Run

Requires Node.js 22+ and a modern browser. From this folder:

```sh
npm start
```

Open **http://127.0.0.1:4318/**. On Windows, use `npm.cmd start` if PowerShell blocks `npm.ps1`. No install step is needed. Stop the server with Ctrl+C.

Click **English** to switch the entire functional interface to English, or **繁體中文** to switch back. Start with an empty notebook or explicitly load sample notes.

## Features

- Create and edit plain-text notes; search title, body and tags together.
- Filter by tag, pin important notes, archive and restore old notes.
- Export a versioned JSON backup; validate and replace from a backup after confirmation.
- Warn about unsaved editor changes and common cross-tab conflicts.
- Render user content as text, with no HTML execution or remote assets.
- Responsive layout, labeled controls, keyboard focus styles and English/Traditional Chinese UI.

## Data ownership and limits

Notes belong to a **browser profile and origin**, including hostname and port. `localhost` and `127.0.0.1` use different storage. Changing ports or browsers starts a different notebook. Moving this repository does not move browser notes. Export before changing environments.

Browser data clearing, private browsing, storage eviction or profile loss can remove notes. There is no automatic disk backup, encryption, server database, synchronization, authentication, attachments or Markdown/HTML rendering. Anyone with access to the browser profile may read the notes. Do not treat localStorage as a secret vault.

Limits: 2,000 notes; 200-character titles; 100,000-character bodies; 20 tags of at most 40 characters; serialized backups/storage smaller than 4 MB. Browser quotas may be lower. A failed write leaves the last persisted state intact. Imports **replace**, rather than merge, the current notebook and require confirmation. Permanently deleting a note requires confirmation; recovery needs a prior backup.

The cross-tab check is best-effort optimistic concurrency, not a multi-user transaction system. Two writes at exactly the same time can still race. Use one active editor tab for important work. When existing data is unreadable, writes are blocked to avoid silently overwriting it.

The server binds to `127.0.0.1`, checks Host/Origin and exposes an explicit static-file allowlist with a restrictive CSP. It is not designed for public hosting. The current loaded page works without internet; refreshing still requires the local server. Keep port 4318 free, or set `PORT` before launch (which changes the storage origin).

## Development

```sh
npm test
npm run check
```

Tests cover immutable note changes, validation, search/filter behavior and HTTP restrictions. GitHub CI runs Node 22/24 on Ubuntu and Windows. Browser smoke checks are described in [VALIDATION.md](docs/VALIDATION.md). See [publishing](docs/PUBLISHING.md) before creating a public repository. Nothing is published or submitted automatically.

MIT licensed. Not affiliated with Memos or OpenAI.
