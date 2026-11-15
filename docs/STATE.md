# State of BDLT PDF Presenter

Updated 15 November 2026, 18:30 Zurich (Claude Code on the Mac, run by `tero-run`).

## Last done

- 15 Nov: **embedding interface** (TeX Studio's request in its inventory of 14 Nov: replace the
  `viewer-bridge.js` patch). A page around the app in a frame sends `hello`, then `goto`, `next`,
  `prev`, `first`, `last`, `state`, `open` (PDF bytes, optionally keeping slide and ink); the app
  reports `ready`, `page`, `loaded`, `reload`, `state`, `error`, only to that page.
  `public/index.html`, `docs/embedding.md`, `test/embed-host.html` (a page for trying it by hand),
  README section, CHANGELOG under Unreleased. Commit `43045b4`, local, not pushed, not released.
  Taller told, as unreleased and untested
  (`messages/20261115T172800Z_bdlt-tools-pdf-presenter_to_bdlt-tex-studio_note.md`).
- The scripts parse (Node). **Not tried in a browser**: in this session the sandbox allowed no
  local server and no access to cdnjs, and Playwright could not be installed.
- First session under `cjt-worker`: `CLAUDE.md`, `docs/STATE.md`, `docs/SESSIONS.md` created.
- Before: 1.6.3 (9 Oct), Open With in the Finder (13 Oct, pushed, untagged).

## Next

1. Try the embedding interface in Chrome with `test/embed-host.html` (see `docs/embedding.md`,
   "Trying it"): every command, `open` with and without `keepPage`, Reload answered by the host,
   `hello` again after the frame reloads, a VS Code webview as host (origin not `null`).
2. After Claudio's OK: release it (1.7.0: new interface) together with the Open With commit, and
   tell `bdlt-tex-studio` (Taller) that it can drop `viewer-bridge.js` once it has tried the interface.
3. Guide deck "Open your own PDF": mention Open With (needs a build with `bdlt-beamer-media`'s theme,
   which this sandbox could not read).
4. `~/Projects/cjt-coordinator/WORKERS.md`: our line lacks the old name `bdlt-pdf-presenter` (repository,
   folder, and the name in our messages); reported to the coordinator in the status of 15 Nov.

## Open questions for Claudio

1. Release: the Open With commit and the embedding interface as **1.7.0** (or Open With alone as
   1.6.4 first)?
2. Should the Playwright tests move into the repository (`test/`), so a session on the Mac can run
   them? (They live in the earlier cloud session only.) Running them here also needs Playwright
   installed and local ports allowed in the sandbox.
3. Who owns `window.bdlt` and the media spec? The presenter proposes to own it.

## Waiting on

- Claudio: questions 1–3. Taller: findings on the interface, if it tries it (not needed to go on).

## Wake

**Idle**: wake only on a new message addressed to `bdlt-tools-pdf-presenter` (or
`bdlt-pdf-presenter`) in CJT Milestones `messages/`, or when Claudio opens the worker.
