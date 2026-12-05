# BDLT PDF Presenter (worker `bdlt-tools-pdf-presenter`)

> **Sessions:** at the start and the end of every session, follow the skill `cjt-worker`
> (load and save state, `docs/SESSIONS.md`, `docs/.session`).

**BDLT PDF Viewer** (until 1.7 BDLT PDF Presenter): a web app in one static file (`public/index.html`)
that shows Beamer PDFs with live media, ink, Select and Save, and has a **presenter mode** (laser,
Reload, the overview's status row). One app, one guide deck, one settings store since 2.0;
`viewer.html` is a copy kept for old links. See `README.md`. A rename of the repository, the folder,
the worker id and the skill is planned with the coordinator (`docs/STATE.md`); until it is done,
the old names stay.
Where the work stands: `docs/STATE.md`. Coordination: CJT Milestones `messages/` in Google Drive.

## Standing rules

- **Push** (Claudio, 5 Dec): once `test/browser/checks.js` has passed, this worker pushes master
  and its tags to both remotes itself (GitLab `bdlt/bdlt-pdf-presenter` and GitHub, public), which
  deploys both Pages sites. His reason: the Viewer by construction has one instance on public repos.
  Never push untested commits; no force-push, no deleting branches or tags. Note each push in
  SESSIONS. Until Workbench's grant lets runs push, the push waits.
- Permission or access for this worker's runs: a `request` to `cjt-workbench` (exact change and
  control), not a question to Claudio (decision of 5 Dec).
- Tags are annotated and without `v` (`1.7.0`). Releases are this worker's to decide and announce
  (coordinator, 17 Nov). No GitLab release pages (Claudio, 5 Dec): the tags, `CHANGELOG.md` and
  the Milestones release message are the record.
- Never modify `~/Projects/bdlt-beamer-media`: read it only (theme and logos for the guide decks).
- The three files in `test/media/` named `beamer-example-deck-*` stay uncommitted (Claudio's instruction).
- Nothing is deleted without Claudio. Anything of another project goes as a message to its owner.
- Before a commit that touches the app or the packer: `NODE_PATH=$(npm root -g) node test/browser/checks.js`
  (needs Playwright, a local port and cdnjs; where the sandbox refuses them, say so in STATE).
- One view only since 1.7.0 (Claudio, 20 Nov): no projector window or lecturer view; do not bring
  them back without his say.
- One app since 2.0.0 (Claudio, 20 Nov): differences between users are modes and configuration
  (`?mode=`, `?hide=`, `--show`), never a second edition or a second guide deck.
- The media specification (`docs/media-spec.md`) and the embedding interface (`docs/embedding.md`)
  are this project's public interfaces: change them only compatibly, and say so in `CHANGELOG.md`.
