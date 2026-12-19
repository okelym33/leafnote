# User guide

[繁體中文](GUIDE.zh-TW.md)

1. Start the server and always visit the same `http://127.0.0.1:4318/` origin.
2. Click **New note**, enter a title or body, add comma-separated tags, optionally pin it, and save. Closing a changed editor asks before discarding.
3. Search terms are AND-matched across title, body and tags; matching ignores letter case. Chinese text is supported by substring matching. This is not semantic search.
4. Select a tag, Pinned or Archive to change the view. Archive hides a note from active views; Restore brings it back. Delete permanently removes it after confirmation.
5. **Export backup** downloads the entire notebook, including archive. Store the JSON somewhere safe. **Import backup** validates the whole file and asks before replacing existing notes. Export first if you need both sets; merge is not implemented.
6. Switch interface language at the top. Existing note contents are not translated. JSON field names are language-independent.

If another tab changes the notebook while your editor is open, saving is blocked and your draft remains visible. Copy your draft somewhere safe, close the editor, then reopen the latest note. There is no force-overwrite button. If storage is full, export first and free space; do not clear site data before backing up.

## Structure

`public/model.js` validates and transforms note state without browser dependencies. `public/app.js` handles localStorage, text-only rendering and interaction. `server.js` serves four explicitly allowed files and never receives note bodies. The localStorage key is `leafnote.v1`; backup schema is `{version:1, revision:number, notes:[...]}`. Tests use synthetic notes. Future possibilities include Markdown export, merge previews and stronger browser automation, all currently unimplemented.
