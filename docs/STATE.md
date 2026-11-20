# State of BDLT PDF Presenter

Updated 20 November 2026, 22:45 Zurich (claude.ai chat linked to the Mac).

## Last done

- 20 Nov: **release 1.7.0** (commit and tag local, **not pushed**):
  - **One view only** (Claudio, 20 Nov: separate views were never used and showed irrelevant
    controls elsewhere): projector window, lecturer view, their toolbar button, setting, panels,
    hint and every message between the copies removed (`public/index.html` 2160 → 1893 lines).
    Laser, Reload and the overview's status row stay. Control name `projector` ignored (packer:
    left out with a note). Guide slide S10 removed and its ID retired (presenter guide 10 slides).
  - **Fix of `--artifact`** (bdlt-lib-analytics' note of 20 Nov): the `[hidden]` rule is now in the
    body stylesheet too, so packed chat pages no longer show every hidden panel.
  - With it: Open With (13 Oct) and the embedding interface (15 Nov), now **tried in Chromium**.
  - `test/browser/checks.js`: 39 browser checks (both editions, keys, overview, ink, Ctrl+O/W,
    packed pages incl. `--artifact`, `?hide=projector`, every embedding command). All pass; the
    `--artifact` check fails on 1.6.3, as it should.
  - Guide decks rebuilt with BDLT26 v3.4.1 (and `widgets/lib/bdlt-icons.js` of the theme's HEAD,
    as the earlier build had); `build.sh check` passes (posters, both figures in the one view).
    `build.sh` now links the theme's `bdltplots/` and `widgets/lib/` itself.
  - `docs/media-spec.md` (owned here, coordinator 17 Nov): marked *1.7*, compatible (`bdlt.role`
    always `single`, `sync` without effect).
  - Skill `bdlt-tools-pdf-presenter` reworked (no `projector`; `--artifact` only from 1.7.0) and
    posted to CJT Milestones `skills-inbox/bdlt-tools-pdf-presenter/SKILL.md` for `cjt-skills`.

## Next

1. **Claudio pushes**: `cd ~/Projects/bdlt-pdf-presenter && git push origin master --tags`. Until
   then chats pack 1.6.3 from GitHub (the skill tells them to skip `--artifact`).
2. After the push: tell Taller (`bdlt-tools-tex-studio`) the embedding interface is released and
   tested, so it can drop `viewer-bridge.js`; tell `bdlt-doc-widgets` and `bdlt-tools-powerpoint-live`
   about the spec's *1.7* marks (no projector copies).
3. Not tested on devices: Safari and Firefox on the Mac, the iPad with Pencil.
4. `~/Projects/cjt-coordinator/WORKERS.md`: our line still lacks the old name `bdlt-pdf-presenter`
   (reported 15 Nov).

## Open questions for Claudio

- None. (The three of 15 Nov were settled by the coordinator on 17 Nov.)

## Waiting on

- Claudio: the push.

## Wake

**Idle**: wake only on a new message addressed to `bdlt-tools-pdf-presenter` (or
`bdlt-pdf-presenter`) in CJT Milestones `messages/`, or when Claudio opens the worker.
