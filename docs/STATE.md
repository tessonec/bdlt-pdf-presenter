# State of BDLT PDF Viewer (until 1.7 BDLT PDF Presenter)

Updated 20 November 2026, 23:30 Zurich (claude.ai chat linked to the Mac).

## Last done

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

1. **Claudio pushes** 2.0.0 and 2.0.1 (1.7.0 is pushed): `cd ~/Projects/bdlt-pdf-presenter && git push origin master --tags`.
   Then he reinstalls the app on his iPad and Mac from `presenter.html` (README, "Install it as a presenter").
2. **Rename** (plan agreed with Claudio on 20 Nov; sent to the coordinator):
   1. after the push, Claudio renames the repositories to `bdlt-pdf-viewer` (GitHub, GitLab);
   2. this worker updates remotes, README, deployments, the skill's clone address;
   3. a forwarding site under the old name `bdlt-pdf-presenter` keeps old addresses working
      (redirect pages that keep `?pdf=` and the options, presenter.html included; "moved" note for
      installed apps, which must be installed again from the new presenter.html);
   4. coordinator: worker id `bdlt-tools-pdf-viewer`, skill `bdlt-tools-pdf-viewer`, WORKERS.md,
      registry, release note to users; old names as aliases;
   5. Claudio renames `~/Projects/bdlt-pdf-presenter` → `~/Projects/bdlt-pdf-viewer` (link under the
      old name for a while) and reconnects the folder.
3. After the push: tell Taller (embedding released; use `?mode=presenter` to keep Reload),
   `bdlt-doc-widgets` and `bdlt-tools-powerpoint-live` (spec *1.7*, name).
4. Not tested on devices: Safari, Firefox, the iPad with Pencil.

## Open questions for Claudio

- Forwarding site for the old addresses (step 2.3): yes or no? (Proposed; not yet answered.)

## Waiting on

- Claudio: the push; the answer on the forwarding site. Coordinator: the rename round.

## Wake

**Idle**: wake only on a new message addressed to `bdlt-tools-pdf-presenter` (or
`bdlt-pdf-presenter`, `bdlt-tools-pdf-viewer`) in CJT Milestones `messages/`, or when Claudio opens
the worker.
