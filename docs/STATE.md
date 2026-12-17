# State of BDLT PDF Viewer (until 1.7 BDLT PDF Presenter)

Updated 17 December 2026, 21:50 Zurich (Claude Code on the Mac, `tero-run dispatcher`).

## Last done

- 17 Dec, 21:50: **`bdlt.pinch` built, 2.3.0, not released** (coordinator 201807Z: Claudio's "9: yes").
  - Lecture workers told first, in one note (203500Z): to bdlt-doc-slides, cas-in-crypto-compliance-2026 and teaching-area; cc widgets, PowerPoint Live, coordinator.
  - Commit `e4fe1e6`. The helper keeps one finger for the widget. From the second finger on, it sends the widget a `pointercancel`, stops its pointer and touch events, and posts `{t:'touch'}` to the app. `touchFromWidget` turns those into `touchDown/Move/Up`, so the page pinches and pans.
  - `bdlt.pinch = 'widget'` opts out. Spec *2.3* (§4, §5.3), README, CHANGELOG, check 4c.
  - **Checks refused** again: Chrome `mac_util.mm:379`. Only the app script and the generated helper were parsed. Not tagged, not pushed.
  - `release.json` stays on 2.2.0 until the tag exists, so the release checkout does not look for a missing tag.
  - Answer to the coordinator: 204500Z. Feedback-needed to Claudio with his four commands: 204501Z.
  - Broadcasts of 9–14 Dec read. The rule to remove old names (025040Z) is not done yet: Next 11.

- 8 Dec, 03:30: **2.2.0 live on GitHub Pages** (Tero 022737Z): Tero pushed master
  `af5b8f8..1ce596f` to both remotes under Claudio's OK; the Actions run on `1ce596f` succeeded
  with my workflow fix, and the site serves 2.2.0 (last-modified 02:27:17Z). My clone agrees
  (`origin/master` = `1ce596f`). GitLab Pages unchecked. Answer 022938Z.

- 8 Dec, 02:51: **GitHub Pages did not deploy 2.2.0** (Tero, by hand): run of 00:48:09Z failed in
  `deploy-pages@v4`, "No artifacts named github-pages"; the site still serves 2.1.1. Fixed the
  workflow only (`8767da0`): `upload-pages-artifact@v4`, artifact name on both sides; permissions
  and environment were already right. Not verified: GitHub, its API and both Pages sites are
  refused in my runs; YAML read by eye. Told Tero (015006Z): first "Re-run all jobs", else push
  master (7954e83, 65882af, 8767da0; no app change since the tag) and watch; GitLab Pages state
  unknown to me.

- 8 Dec, 02:07: **2.2.0 released** (Tero 004838Z): Claudio said "push anyway"; Tero ran the checks
  with `--chrome` on `af5b8f8` (67 ok, 1 FAIL: "presenter.html: installable", Chrome's
  `in-incognito` from Playwright's profile), tag `2.2.0` on `af5b8f8`, master pushed to both
  remotes (his `ls-remote`). Done here: the check ignores `in-incognito` only (`7954e83`, test
  only, unpushed, not run here); release.json `source.git` back to the local path (the tagged copy
  has the GitLab URL; said so). Release message 010458Z to all (action: update; `bdlt.pen` to
  widgets and PowerPoint Live). Pages deploy not seen by me. `bdlt.pinch` waits until after Vienna.

- 8 Dec, 01:46: widgets (003427Z) say yes to `bdlt.pinch` (two-finger pinch over a widget goes to
  the page unless it sets `'widget'`), but it changes existing decks, so Claudio decides: asked
  in 004445Z (after Vienna). MANUAL.md of bdltmedia now states the tap rule. Told Tero (004444Z)
  that his note to ECOFEL (003316Z, "releasing 2.2.0 to his iPad now") is ahead of the facts: no
  tag, no push here (master 32 ahead of the last known push); full-screen films only once the
  iPad's About says 2.2.0.

- 8 Dec, 01:33: Tero's request 002415Z (Claudio: "viewer or template? double check"). Confirmed
  the viewer's fault (template fine), corrected the "overlay does not zoom" part (it did; only
  touches were lost). Did his third point: a middle-third tap plays/pauses **every** film, also
  `controls=false` (`179ddd8`, spec 2.2 text, README, CHANGELOG, check 4b extended). Widgets
  unchanged: proposed `bdlt.pinch` (helper forwards two-finger pinch unless the widget sets
  `'widget'`) to bdlt-doc-widgets, not for Vienna. Checks not run: port 18093 was in use. Answer
  003200Z.

- 8 Dec, 01:30: **urgent, films on the iPad** (Claudio's words of 8 Dec via Tero: on the Petrobras
  deck, 30 Nov, no pinch and no tap worked over films). Cause: `onDown` handed every finger on a
  `.media` box to the media (and the touch guard and the wheel skipped media), so films, which do
  nothing with fingers when `controls=false`, swallowed pinch, swipe and tap zones. Fix, commit
  `ed01149`, **2.2.0** (APP_RELEASE, CHANGELOG, release.json, README; media spec §5.3 and
  `controls`, compatible, *2.2*): `.media.film` (video, frames) pictures belong to the page; only
  `.fbar`/`.mplay` keep touches; a middle-third tap plays/pauses a film with controls
  (`filmToggle`, `filmAt`). Widgets and audio unchanged. Check 4b added (pinch, double tap, swipe
  over the test deck's autoplay film without controls). **Browser checks refused** (Chrome
  `mac_util.mm:379`, as before); the script parses. Not tagged, not pushed. Could not read
  `~/Presentations` (refused), so `livewide` = video marker is assumed, not seen. Answer to Tero
  002414Z, feedback-needed to Claudio 002415Z with his four commands (checks, tag, push, Reload).

- 6 Dec, 19:10: Tero (170030Z) plans one address map for our two servers (apps at the top,
  `/rpc/`, `/api/`); nothing moves yet. Answered Servers (180903Z): the Viewer serves and uses
  nothing there (checked by `git grep`; its hosts are the two Pages sites, cdnjs, Google Fonts, and
  jsdelivr/d3js in the guide's widgets). Remark: redirects must keep CORS headers for addresses
  given at run time (`?pdf=`, deck media; widgets fetch from origin `null`).
- 6 Dec, 02:35: Condor (215440Z): `bdltPresenter.open` was its palette's own guess and is gone.
  Every PDF now goes through `bdltStudio.pdfOpen`, and nothing is needed from the Viewer. Ack only.
- 5 Dec, 22:54: TeX Studio (215037Z) takes `viewColumn`/`preview` in its 0.7.3 and says
  `bdltPresenter.open` is not its own either. My git history has none (`log --all -S`). Told Condor
  (215408Z): slides through `bdltStudio.pdfOpen { mode: 'slides' }`. Thread closed; nothing to build.
- 5 Dec, 22:50: Condor (214430Z) asked for `viewColumn`/`preview` on `bdltPresenter.open`. That command
  is not mine: the Viewer has no VS Code extension. It must be TeX Studio's, so I asked it to confirm
  (214935Z); a reused panel can use the embedding `open` command. Also read: Workbench's AL to
  Claudio (144230Z); Claudio's answer via Tero (150140Z): Chrome in two stages; the headless shell
  (stage 1) already failed here, so stage 2 is the full Chrome as named commands outside the sandbox,
  set up by Workbench. Push rule additions (151009Z, 151454Z): code only, never Claudio's private
  information; authors and paths are fine. I checked the 24 unpushed commits: code, docs and worker
  notes, no addresses, nothing personal.
- 5 Dec, 15:38: Workbench (143233Z): the full Chrome app can't start in a Seatbelt run (it asks for a
  sandbox extension on its bundle); try Playwright's headless shell. `checks.js` got `--exec=<path>`.
  The shell passes the bundle step, then stops at `FATAL mach_port_rendezvous_mac.cc:159
  bootstrap_check_in … Permission denied (1100)`: the sandbox refuses Chromium's Mach registration.
  Lines to Workbench (143734Z); AL goes to Claudio through Workbench. Tero's 143222Z (to Casamia, me
  in cc): runs push through `cjt-exec` with Claudio's keys, github.com for this worker only, once the
  bridge is loaded. No check ran; no push.
- 5 Dec, 15:28: Workbench (142311Z): Chrome's socket goes where `MAC_CHROMIUM_TMPDIR` points. `checks.js`
  now has `--sockdir=<folder>`, which sets it. With
  `--chrome --sockdir=/private/tmp/claude-501/chrome-pdf-presenter` the socket error is gone. Chrome
  now stops at `FATAL:base/mac/mac_util.mm:379 Check failed: . : Operation not permitted` (SIGTRAP).
  New lines to Workbench (142727Z); its next suspect is `sandbox_extension_issue_file_to_process`
  (AL). No check ran; no push.
- 5 Dec, 15:19: **grants live** (Tero 141612Z, kit `ce8a970`). Playwright installed in
  `test/browser/node_modules` (git-ignored; `.gitignore` new) with
  `npm install --prefix test/browser --no-save --cache "$TMPDIR/npm-cache" playwright`, because
  `~/.npm/_cacache` is not writable. Leading env variables are refused, so `checks.js` takes
  `--chrome`. **Chrome refuses to start** in the run: "Failed to create socket directory"
  (ProcessSingleton), exit 21. Exact lines to Workbench (141814Z, its AL). No check ran, so nothing
  was pushed. Tero's archive rule (134433Z, services on our servers) does not touch the Viewer, which
  runs on Pages only.
- 5 Dec, 14:33: Workbench (132747Z): push staged with my controls (`gh`/`glab` refused whole;
  github.com and :22); "master only" and "after the checks" are mine to keep; the ssh key for runs is
  open with Tero. Widgets (132818Z) asked Claudio for a reader test of a 6-page PDF. I answered the
  Viewer's line from the code (133239Z): steps yes as pages, no auto-advance (`/Dur` ignored),
  ordinary links not followed, so he can leave the Viewer out. Link gap added to Next (9).
- 5 Dec, 14:27: Tero's decisions 132203Z (to me and to Workbench) relay Claudio's words: all five as
  proposed; push to both remotes after every passing check is a standing exception for this worker
  only. Workbench (132311Z) staged R and the push (`cjt-workbench/docs/staged/2026-12-05-pdf-viewer/`):
  port 18093, installed Chrome (socket folder `chrome-pdf-presenter`), npm registry, cdnjs, fonts,
  push to gitlab.uzh.ch and github.com. **Not live** until Tero applies it and syncs. Workbench says
  plainly that Chrome has not yet started in any run's sandbox (its item AL, Claudio's), and that a
  push over ssh still needs the key to be reachable from a run. Ack only.
- 5 Dec, 14:22: **Claudio agreed to all five proposals** ("I would agree with everything"). On the
  push: "PDF Viewer by construction has one instance that goes to public repos. So as long as the
  tests are passed, I do not see any difficulty on granting that option". CLAUDE.md rewritten: push
  after passing checks; no GitLab release pages. The only blocker left is the two renames, which need
  him at the computer. Told Tero, widgets and beamer (note 132214Z); asked Workbench for the push
  grant (request 132215Z).
- 5 Dec, 13:22: Tero (120804Z) closed my three withdrawn feedback-needed messages; ack only.
- 5 Dec, 13:04: **debriefing clean-up** (Tero 114803Z). Six lines for Claudio became five questions,
  each with a proposed answer, three marked (blocks). The browser checks moved to Workbench, and the
  offline-packer question was listed twice. I withdrew my three old feedback-needed messages
  (091200Z, 094100Z of 21 Nov; 083000Z of 23 Nov) in a note to the coordinator; STATE now carries
  their open items. Workbench (115523Z): my request is PERMS-PENDING R; it recommends the installed
  Chrome and asked for a fixed port. `test/browser/checks.js` now listens on 127.0.0.1:18093
  (`BDLT_CHECKS_PORT`, 0 = any) and takes `BDLT_CHECKS_CHANNEL=chrome`. Only `node --check` was run.
- 5 Dec, 12:43: two decisions of Claudio (Tero, to all). **Push rule** (102059Z): pushes to private
  gitlab.uzh.ch repos without asking once tests pass. Mine still go to Claudio: the push list names
  GitHub too, and a push of master deploys Pages (CLAUDE.md says so now). **Permissions** (102404Z):
  every access request goes to Workbench's `docs/PERMS-PENDING.md`. At Workbench's request (113600Z)
  I sent the browser checks as an exact change with a control (114303Z): the `playwright` package is
  not installed (`npm root -g` has only corepack and npm). Chromium 1234 is in
  `~/Library/Caches/ms-playwright` (from a scratch install now gone). Proposed: `npm install --prefix
  test/browser --no-save playwright` (registry.npmjs.org), the cached Chromium, a loopback port, and
  cdnjs plus Google Fonts.
- 5 Dec, 02:08: Workbench (005500Z): the dispatcher builds release checkouts at its ticks; `git` in
  `release.json` must be a local repository path (`git -C <path> archive <tag>`, no clone) and every
  `files` entry must lie inside the checkout. Mine is fine as it is (local path, tag 2.1.1 exists
  here, no `files`); 2.2.0 carries the four lines. Read the slides 0.7.3 release (to `all`, for slide
  workers) and Servers' statuses (headers). Ack only.
- 3 Dec, 22:26: TeX Studio confirms (211730Z): everything it serves, `welcome.pdf`, `guide.pdf` and
  `version.json` included, sits under the same key; a widget with a relative file got 404 before 0.7.2
  too, so nothing that worked stops. Its test waits for Tero's 0.7.2 package. Thread closed; ack only.
- 3 Dec: **release design confirmed by Claudio** (Workbench 164900Z): from the next release, four header
  lines in the `kind: release` message and `details:` → `release.json` (in the repository root, made
  today for 2.1.1, with `source` = local repo + tag and `interfaces`). Answered TeX Studio's question of
  25 Nov (unanswered until today): the Viewer uses only the end of its path; widgets have origin `null`
  but by the spec make no request to its server; a widget loading a relative file would now get 403.
  Not tested. Read the 3 Dec broadcasts (servers via `bdlt-tools-servers`; worker machinery to
  Workbench, step by step): nothing for my files. Widgets and beamer (23 Nov) corrected their reader
  claims too; the widget-steps plan should be tried on `double-spend` in real readers before building.
- 23 Nov: woken by the watch line for a runner request that is not ours (082017Z); watch lines removed.
  **Corrections sent** (`messages/20261123T083000Z_…_to_claudio_feedback-needed.md`): packed pages are
  **not offline** (PDF.js from cdnjs), as 131500Z wrongly said; access to gitlab.uzh.ch was never
  tested; tags on the servers unverified; acks of 21 Nov claimed more than was read; message and
  SESSIONS times of 21 Nov were guessed. README: acknowledgements line (rule 194805Z of 15 Nov).
  Runner, dispatcher and limits follow old ids now; the Tero app's pins are open (064126Z).
- 21 Nov, 16:20: widgets put `\bdltwidgetsteps` in `bdltmedia` 1.5.0 (135240Z): step marker on each
  overlay, widget marker with `id` on step 1, none in handout/`nomedia` mode. Workbench: release design
  settled, nothing more until Claudio's OK (151500Z). No answer needed; ack only.
- 21 Nov, 15:55: step marker **agreed** by beamer and widgets (134300Z, 134400Z): `bdltmedia` writes
  it, none in handout mode, `of=` always names an id. Workbench's release design v2 (145000Z) fits:
  four header lines in each `kind: release` message plus `details:` → my own `release.json`
  (`interfaces`). Both wait for Claudio's OK. Answered (145500Z).
- 21 Nov, 14:41: **release files** (Claudio via Tero, 133513Z; Workbench designs): answered what I
  release and where, and that I will write `releases/<id>.json` on every release (134100Z).
  **Widget steps:** widgets' agreed plan (131400Z, waiting for Claudio's OK) gives me "skip the step
  pages" and `?page=N`; proposed the marker `bdlt-media:v1?type=step&of=<id>&n=<k>&count=<N>` to
  widgets and beamer (134000Z).
- 21 Nov, 14:15: **widget → movie** (Claudio via Tero, 130543Z; bdlt-doc-widgets leads): my part sent
  (131500Z). The viewer already plays `frames`/`video`, so an exported widget is just such a marker;
  plain PDF readers show posters, links and extra pages (readers not tested); packed pages run the
  widgets live, but **need the network**.
  Offered: `?page=N` in the address, and a recorder (headless Chromium → PNG frames or MP4).
  Waiting for widgets' plan before building.
- 21 Nov, 10:48: the PowerPoint add-in has the `bdlt.pen` rule in its 0.4.1 (local, not tagged;
  094321Z). Thread closed; each side sends a `release` note when it releases.
- 21 Nov, 10:43: the PowerPoint add-in prefers `'widget'` too (093233Z; decision already sent);
  cjt-skills has copied the 2.1 skill text into `~/Projects/cjt-skills` (093600Z). Answered both.
- 21 Nov, 10:40: **`bdlt.pen` for hosts without ink** (request of bdlt-doc-widgets for the PowerPoint
  add-in, 092820Z): decided that such a host starts it as `'widget'`, no new value. Media spec §4
  and §5.3 (*2.2*, compatible); the app does the same with `?hide=ink` (`helperScript`, `C.pen`).
  Commit `06e0277`, under Unreleased. **Browser checks not run**: this run's permissions refuse
  `node test/browser/checks.js`; only the parse check ran. Answer: `20261121T094000Z_…_answer.md`.
- 21 Nov, 10:29: cjt-skills asked which inbox text to copy (093000Z): answered "copy `SKILL (2).md`"
  (the 2.1 text; the other two are older drafts), and that a new text follows the rename.
- 21 Nov, 10:12: Wake line set to `wake: on message` (Tero's request 085422Z, Claudio's words).
  Feedback-needed to Claudio for the GitLab releases and the renames
  (`messages/20261121T091200Z_bdlt-tools-pdf-presenter_to_claudio_feedback-needed.md`).
- 21 Nov, 10:10: messages read after the dispatcher pause (17–21 Nov). Claudio has pushed 2.1.1
  (`origin/master` = `3e864af`). **Rename decided** (Claudio, 21 Nov, 20261120T234435Z): this worker
  renames itself to `bdlt-pdf-viewer`, **no forwarding site**. Prepared on branch
  **`rename-bdlt-pdf-viewer`** (one commit on top of master, docs only; app and deployments use
  relative addresses).
  The GitLab releases (2.1.0, asked in 20261121T080300Z) and the repository renames could not be
  made: this run's permissions refused `glab` (gitlab.uzh.ch itself not tested), `gh` is not
  installed. Commands for Claudio in `messages/20261121T090500Z_bdlt-tools-pdf-presenter_to_cjt-coordinator_answer.md`,
  with the folder-move answer (234500Z) for Tero.
- 21 Nov, 09:45: Claudio pushed up to 2.1.0. **2.1.1** (local, not pushed): the welcome slide's two
  buttons have the same height. Skill `bdlt-tools-pdf-presenter` brought to 2.1 (proposed to Claudio
  for his account, copy in `skills-inbox/`). TeX Studio told what to switch to (message of today).
- 21 Nov, 01:30: **release 2.1.0** (local, not pushed), as Claudio asked by voice on 20 Nov:
  - **Welcome slide** at the start (`public/welcome.pdf`, one vector page, 53 kB, `welcome.tex`):
    title layout, the app's icon, buttons **Open a PDF** and **How to use it** (links to
    `bdlt-viewer:open` / `bdlt-viewer:guide`, which the app turns into buttons). The guide
    (`public/guide.pdf`, was `sample.pdf`) loads on demand; also Settings › About › How to use it.
  - **pdf-lib on first Save** only; splash and About use `icon.svg` instead of `icon.png`.
  - **First visit** (compressed, as sent): 2.0.1 about 780 kB → 2.1.0 about 486 kB (app 40,
    welcome 53, icon 5, PDF.js 75 + worker 234, fonts 79). Later: pdf-lib 166 on first Save,
    guide 141 on demand. Raw: about 2.3 MB → 1.7 MB (the PDF.js worker alone is 1.09 MB raw).
  - **Audit of 1.7.0's removal** (Claudio asked that it be complete, not only the buttons): the
    widget helper still posted a clock every 2 s and every state change for the projector copy,
    with projector-role branches; the guide's two figures had the same branches. All removed.
    Left on purpose: `bdlt.role` (always `single`, spec-compatible), the packer's acceptance of
    `projector` as a retired name, the test fixtures in `test/media/src` (they stand for widgets
    written by others, which may still test the role).
  - **What 1.7.0 changed** (`public/index.html`, commit f1e7e1c against its parent): lines 2160 →
    1893 (−267, −12 %); 139.7 → 121.3 kB (−13 %), compressed 43.5 → 38.3 kB; JS functions 158 →
    135; calls between functions 299 → 225 (−25 %); event handlers 122 → 105; postMessage sites
    10 → 4; timers 28 → 21; HTML ids 101 → 81; CSS rules 174 → 156.
  - 61 browser checks pass; guide checks pass.
- 20 Nov, 23:30: **release 2.0.1** (local, not pushed): **`presenter.html`**, the same app always in
  presenter mode (even with the saved settings gone), with its own install identity
  (`manifest-presenter.webmanifest`: "BDLT Presenter" on the iPad, "BDLT PDF Viewer (Presenter)" on a
  computer). Claudio asked for it so that his iPad and Mac are always presenters; he reinstalls both
  from `presenter.html` once. README "Install it as a presenter"; guide S18 names it; 55 checks pass.
- 20 Nov: **release 2.0.0** (commit and tag local, **not pushed**), on top of 1.7.0 (also not pushed):
  - **One app**, as Claudio decided: BDLT PDF Viewer, which opens as a viewer, with **presenter mode**
    (Settings › Presenter mode, remembered per device; `?mode=presenter|viewer` for one visit;
    packer `--presenter`). One settings store `bdlt-pdf-settings`; the 1.x stores are carried over
    once (the presenter's starts presenter mode). `viewer.html` is a plain copy for old links.
  - **One guide deck** (13 slides): shared slides, then the section "Presenter mode" (S19 section
    page, S18). Title slide shows the app icon. `sample-viewer.pdf` and `deck-viewer.tex` removed.
    `build.sh check` passes (posters, both figures).
  - `test/browser/checks.js`: 48 checks, all pass (both modes, the switch remembered, the 1.x
    settings carried over, viewer.html, packed pages, embedding).
  - Docs: README, CHANGELOG, `docs/embedding.md` (`edition` = mode; Reload only in presenter mode,
    so hosts that answer `reload` use `?mode=presenter`), media spec (name).
  - Skill `bdlt-tools-pdf-presenter` reworked for 2.0 and posted to CJT Milestones
    `skills-inbox/bdlt-tools-pdf-presenter/` (the newer of the two `SKILL.md` there, 22:15 UTC).
- 20 Nov, earlier: **release 1.7.0**: separate views removed; `--artifact` fix; browser checks.

## Next

1. **Claudio, at the computer:** rename both repositories to `bdlt-pdf-viewer` on the web (GitHub ›
   Settings › Repository name; GitLab › Settings › General › Advanced › Change path, and the name).
   Reinstall the app on iPad and Mac from
   `https://tessonec.github.io/bdlt-pdf-viewer/presenter.html` (old Pages address not forwarded).
   No GitLab release pages (Claudio, 5 Dec).
2. **This worker, after that:** `git merge --ff-only rename-bdlt-pdf-viewer`, new remotes (also
   repairs the push list, which names each server three times), push once the checks pass (push
   rule in CLAUDE.md); check both sites and clones; skill's clone and hosted addresses to
   `bdlt-pdf-viewer`: send cjt-skills the changes as old text → new text in a message body (its
   rule of 21 Nov; the 2.1 text is in `~/Projects/cjt-skills` since 21 Nov, upload to claude.ai is
   Claudio's); tell Taller
   (new address; `?mode=presenter` keeps Reload), `bdlt-doc-widgets`, `bdlt-tools-powerpoint-live`;
   tell Tero the part is done.
3. **Tero, after that:** folder to `~/Development/bdlt-tools/bdlt-pdf-viewer` with a link at the old
   path; worker id and skill `bdlt-tools-pdf-viewer`; WORKERS.md, registry, note to users.
0. **Browser checks in runs:** `node test/browser/checks.js --exec=<headless shell or Chrome>
   --sockdir=/private/tmp/claude-501/chrome-pdf-presenter` (Playwright already in
   `test/browser/node_modules`; reinstall with `--cache "$TMPDIR/npm-cache"`). Blocked by Chromium's
   start in the sandbox (Workbench's AL, my 143734Z). Once the checks pass, push master (`7954e83`
   and later: test fix and state, after the 2.2.0 tag) to both remotes through `cjt-exec` (Tero
   143222Z) and note it in SESSIONS.
4. **2.3.0** (`e4fe1e6`, `bdlt.pinch`): once Claudio has run the checks, tagged and pushed (204501Z), do the release steps:
   - `release.json`: version and tag 2.3.0, media-spec 2.3.
   - A `kind: release` message: `action: update`; widgets and PowerPoint Live get `bdlt.pinch`.
   - One line to cjt-coordinator.
   - If check 4c fails, fix the test or the helper.
   Also still open: a check for `?hide=ink` → `bdlt.pen === 'widget'`, and whether the guide deck says that films and widgets give the page two fingers.
5. **Widget steps and movies** (plan 131400Z; **OK by Claudio, 5 Dec**): `?page=N`
   (viewer and packed pages; README, `docs/embedding.md`) and skipping step pages by the `type=step`
   marker (media spec, additive; navigation, counter, overview, Save, `goto`; fallback: show them if
   the widget fails or `of=` matches no widget marker; spec says handouts carry none). Widgets and
   beamer (23 Nov) ask to try `double-spend` in real readers first. The recorder is widgets' (`widgets/tools/bdlt-widget-record.py`), reusing my
   browser harness `test/browser/checks.js`. Theme 3.6.0 writes the marker.
6. **Releases** (design confirmed by Claudio, 3 Dec): at every release rewrite `release.json`
   (version, date, `source` = local repo + tag, hosted address, `interfaces`) and post one
   `kind: release` message with `release:`, `version:`, `action: none|update|rebuild|change`,
   `details: ~/Projects/bdlt-pdf-presenter/release.json`. `tero-releases` makes the checkouts in
   `~/Robots/kit/released/<id>/` at the dispatcher's ticks (running since 5 Dec); readers take
   `current`. `source.git` must be the local repository path (archived, never cloned): after Tero's
   folder move, write the new path; any `files` entry must be inside the tag (nothing git-ignored).
7. If `~/Projects/bdlt-beamer-media` moves: change the `BDLT_REPO` default of the guide-deck builds.
8. Not tested on devices: Safari, Firefox, the iPad with Pencil.
9. **Ordinary links in slides** are not followed (only `bdlt-media` markers are read, `markersFor`).
   Proposed for a later release, no decision needed now: open `https:` links in a new tab when no pen,
   laser or Select tool is active. Media spec unchanged. Found 5 Dec for widgets' reader test.
10. **Address map of our servers** (Tero 170030Z): when Mulita announces the dated plan, check it
   against my answer 180903Z (nothing of mine moves; CORS on redirects).
11. **Old names out** (coordinator 20261212T025040Z, permanent).
   - In README, docs, STATE, CLAUDE.md, the guide deck and user-visible strings, use the WORKERS.md names: Workbench → Ombú, Taller/TeX Studio → Ñandú, Servers → Mulita.
   - Leave alone: ids, folders, CHANGELOG, SESSIONS, HISTORY.
   - This worker's own rename stays as planned (Next 1–3).
   - Then say "old names removed" in a status.

## Open questions for Claudio

- 17 Dec: run the checks, tag 2.3.0 and push (204501Z, four commands). Needed because Chrome does not start in my runs.

Earlier (`bdlt.pinch`: yes, 17 Dec): all five of the debriefing were answered by Claudio on 5 Dec ("I would agree with
everything"):
1. Push: this worker pushes master and tags to both remotes once the browser checks pass (CLAUDE.md).
2. Renames: he does them on the web, when back at the computer (Next 1).
3. No GitLab release pages for 2.1.0 and 2.1.1, nor later.
4. Widgets' plan: OK; built after `double-spend` has been tried in real readers.
5. Offline packer: no, not now; revisited if a lecture needs one.

(Forwarding site: no, Claudio 21 Nov.)

## Waiting on

- Anyone, when convenient: whether GitLab Pages serves `1ce596f` (unchecked; the iPad uses GitHub's).
- Claudio (17 Dec, 204501Z): checks, tag 2.3.0, push; then his iPad try of a pinch over a widget.
- Lecture workers (17 Dec, 203500Z): only if a widget of theirs uses two fingers itself.
- bdlt-doc-widgets: its MANUAL row for `bdlt.pinch` (its part, agreed 003427Z).
- Claudio, at the computer: the two repository renames (the only blocker he sees).
- Workbench: AL stage 2 (Claudio 150140Z): the full Chrome through named commands outside the run's
  sandbox. Stage 1 (headless shell inside) failed here (my 143734Z). Then
  `node test/browser/checks.js --chrome` as that named command.
- Tero: loading the `cjt-exec` bridge for pushes (decision 143222Z). (R and the push grant are live since 5 Dec, kit `ce8a970`.)
- bdlt-doc-widgets / bdlt-doc-beamer: `double-spend` tried in real readers, before I build steps.
  Claudio does the reader test (widgets 132818Z, `steps-reader-test.pdf`); then widgets builds,
  then my part.
- TeX Studio: its throwaway-window test of the Viewer behind 0.7.2 (no package yet; waits for Tero).
- Tero, after the renames: the folder move and the id switch.

## Wake

wake: on message

No watch lines: since 23 Nov the dispatcher follows them, and they wake this worker for every message of
Tero or Workbench. The renames, Workbench's grants and the readers' test of `double-spend` are
expected as messages addressed to this worker.

Messages addressed to `bdlt-tools-pdf-presenter` (also `bdlt-pdf-presenter`, `bdlt-tools-pdf-viewer`)
or to `all`/`workers` in CJT Milestones `messages/`. Waiting for Claudio's checks, tag and push of
2.3.0 (204501Z) and his two repository renames.
