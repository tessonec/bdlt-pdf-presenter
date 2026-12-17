# Changelog

## 2.3.0 (17 December 2026)

### Changed
- **A two-finger pinch over a widget zooms the page** (Claudio, 17 Dec: "9: yes"). One finger
  stays the widget's (sliders, buttons, dragging). From the second finger on, the helper hands
  both fingers to the page, which zooms and pans as over films and anywhere else; the widget gets
  a `pointercancel` for its first finger. A widget that uses two fingers itself keeps them with
  `bdlt.pinch = 'widget'`. Existing decks change without a rebuild, because the helper comes from
  the Viewer; the lecture workers were told before this release (17 Dec). Proposed with
  `bdlt-doc-widgets` (8 Dec).
- Media spec (marked *2.3*): `bdlt.pinch` in section 4, section 5 item 3. Additive for markers and
  widgets (a new helper key, only the two values `'page'` and `'widget'`); the new default changes
  the behaviour of widgets that zoom with two fingers themselves, until they add the line.
- Browser check 4c: over the test deck's widget, a pinch zooms the page; with `bdlt.pinch =
  'widget'` it does not.

## 2.2.0 (8 December 2026)

### Fixed
- **Films took the fingers.** A video or frame animation kept every finger touch on its picture,
  so over a film nothing worked: no pinch, no pan, no swipe, no tap to turn the slide. With
  several films filling most of the screen (Petrobras deck, iPad, 30 Nov) the slides could not be
  zoomed at all. Now a film's picture belongs to the page: pinch, pan, swipe, double tap and the
  tap zones work over it as anywhere else, and the film zooms with the page. Only its control bar
  and its play button take touches. Every film, with or without controls, plays and pauses with
  a tap in the middle third of the screen (the side thirds turn the slide, as everywhere; Tero's
  request of 8 Dec). Widgets and audio keep their touches as before. Ctrl/⌘ + wheel and trackpad
  pinches zoom over films too. Media spec (compatible, marked *2.2*), section 5 item 3 and the
  `controls` key, says so. Browser check added (4b, over a film without controls: a middle tap
  pauses and plays, a pinch zooms, a double tap zooms back out, a swipe turns the slide).

### Changed
- Media spec (compatible, marked *2.2*): a host that draws no ink starts `bdlt.pen` as `'widget'`,
  so a widget is not told that the host takes the Pencil when it does not. Asked for by the
  PowerPoint add-in through `bdlt-doc-widgets` (21 Nov). Only the two values `'presenter'` and
  `'widget'` exist.
- The app itself: with the ink hidden (`?hide=ink`, `bdltConfig`, packer `--hide ink`) a widget's
  `bdlt.pen` starts as `'widget'`, so the Pencil works the widget instead of being lost (the app
  draws no ink then). With ink shown, unchanged.

## 2.1.1 (21 November 2026)

### Fixed
- Welcome slide: the two buttons had different heights ("Open a PDF" has a letter below the line,
  "How to use it" none); both now have the same height (`welcome.tex`).

## 2.1.0 (21 November 2026)

A lighter start, as Claudio asked: a first visit downloads about 486 kB instead of about 780 kB.

### Changed
- The app opens on a **welcome slide** (`public/welcome.pdf`, one vector page, 53 kB) with the app's
  icon and two buttons, **Open a PDF** and **How to use it**. The guide (`public/guide.pdf`, 141 kB;
  until 2.0 `sample.pdf`) loads only when asked for: from the welcome slide, or Settings › About ›
  How to use it. ⌘W or Ctrl+W on the guide goes back to the welcome slide.
- **pdf-lib** (166 kB sent) is loaded on the first Save, not at every start.
- The splash and About show `icon.svg` (5 kB) instead of `icon.png` (45 kB); the Home Screen icon is
  still `icon.png`.
- The browser tab names the open file ("lecture3.pdf · BDLT PDF Viewer").

### Added
- Links to `bdlt-viewer:open` and `bdlt-viewer:guide` in a PDF are buttons of the app (other viewers
  ignore them); the welcome slide uses them.

### Removed (what 1.7.0 left of the separate views)
- The widget helper still sent the projector copy a clock message every two seconds and every
  state change, and still had branches for the projector role; the app ignored them. Removed,
  with the host's side. `bdlt.role` stays `single` (media spec, compatible).
- The guide's two live figures (gestures, "Slides that run") had the same branches; removed.

## 2.0.1 (20 November 2026)

### Added
- **`presenter.html`**: the same app, always in presenter mode, whatever is saved on the device and
  also when the stored settings are lost. Lecturers install the app from there (iPad: Share › Add
  to Home Screen, "BDLT Presenter"; computer: install from Chrome, Edge or Brave, "BDLT PDF Viewer
  (Presenter)"). Its own install identity (`manifest-presenter.webmanifest`), so an installed
  presenter opens `presenter.html` every time and is offered in Open With. The deployments make it
  as a copy of `index.html`, as they do `viewer.html`. README: "Install it as a presenter".
- Settings says, on `presenter.html`, that this address always opens in presenter mode; on the
  other addresses it points lecturers to it. Guide slide S18 names it.
- Browser checks for it (55 checks).

### Fixed
- `source/guide-deck/outline.md` of 2.0.0 had not been committed.

## 2.0.0 (20 November 2026)

One app: **BDLT PDF Viewer**, a PDF viewer for slides with live media that has a **presenter
mode**, as Claudio decided. The presenter and the viewer edition were already one code base; now
they are one program, one name, one guide and one set of settings, and what the toolbar shows is a
matter of mode and configuration.

### Changed
- The name is BDLT PDF Viewer everywhere (title, splash, About, installed app, Open With), with the
  same icon. The repository keeps its name for now (renaming is planned with the coordinator).
- The app opens as a viewer. **Presenter mode** (Settings › Presenter mode, remembered on the
  device) adds the laser pointer, Reload, the status row of the overview and the slide strip and
  input log settings; the splash says "Presenter mode" when it is on. `?mode=presenter` or
  `?mode=viewer` choose it for one visit; `?viewer=1` and `?profile=viewer` still work.
- One settings store (`bdlt-pdf-settings`). The first time 2.0 opens on a device it takes over the
  settings of 1.x once: the presenter's (and then starts in presenter mode), or else the viewer's.
- `viewer.html` is the same app, kept for old links; the deployments copy it without renaming.
  Apps installed from it keep their identity (`manifest-viewer.webmanifest`, now also named BDLT
  PDF Viewer).
- Packed pages open as a viewer, or in presenter mode with `--presenter`
  (`data-edition="presenter"`).
- Embedding interface: `edition` now reports the mode. Reload, and with it the `reload` event,
  exists in presenter mode only: a host that answers `reload` frames the app with
  `?mode=presenter` (`docs/embedding.md`).
- **One guide deck** (`public/sample.pdf`, 13 slides): the slides everyone needs, then a section
  "Presenter mode" (new slides S19 and S18) with only what it adds. The title slide shows the app's
  icon instead of the bare BDLT logo. The live figure "Slides that run" names BDLT PDF Viewer.

### Removed
- `public/sample-viewer.pdf` and `source/guide-deck/deck-viewer.tex` (the second guide).

## 1.7.0 (20 November 2026)

One view only: the separate views (projector window and lecturer view) are gone, as Claudio
decided. They were never used, and on other set-ups they showed controls and messages that did
not apply. To present, mirror the screen.

### Removed
- Separate views: the toolbar button (same view / separate views), the projector window
  (`#audience`) with its menu, hint and full-screen button, the "Open the projector window"
  panel, the "Presenter mode (two screens)" setting, the projector status and button of the
  overview, and all the messages that kept the two copies in step (page, zoom, ink, laser,
  media, widget state). An old `#audience` address now opens the normal app.
- The control name `projector` (`?hide=`, `?show=`, `bdltConfig`): ignored with a note in the
  console; the packer leaves it out with a note instead of refusing it.
- Guide deck: the slide "Present with the same view, or with separate views" (S10, ID retired).
  The presenter's guide has 10 slides, the viewer's 11.

### Kept
- The laser pointer, Reload and the status row of the overview (elapsed time, clock, slide
  number) in the presenter edition; the viewer edition is unchanged.
- The media specification stays compatible (`docs/media-spec.md`, changes marked *1.7*):
  `bdlt.role` is now always `single`; `sync` is accepted and has no effect; `setState`,
  `onState`, `seed`, `random` and `now` work as before.

### Fixed
- A page packed with `--artifact` (as shown in a chat) opened with every hidden panel drawn on
  the slide: Settings, About, Save, the projector hint, the update bar, the drop zone. The rule
  that hides them was only in `<head>`, which `--artifact` leaves out; it is now in the page's
  own stylesheet too. Found by Claudio on 20 November (reported by `bdlt-lib-analytics`).

### Added
- Open With: installed as an app from Chrome, Edge or Brave on a computer, the presenter and the
  viewer are offered for PDF files in the Finder (or the Explorer). Each file opens in its own
  window, and Reload follows changes to it. New `public/manifest.webmanifest` and
  `manifest-viewer.webmanifest`; the deployments point viewer.html to the second.
- Embedding interface: a page that shows the app in a frame (BDLT TeX Studio's deck panel, a
  learning platform) drives it with messages instead of patching it: after `hello`, the commands
  `goto`, `next`, `prev`, `first`, `last`, `open` (PDF bytes, optionally keeping slide and ink)
  and `state`; the app reports `page`, `loaded`, `reload` and `error`, to the host only.
  Described in `docs/embedding.md`; `test/embed-host.html` tries it by hand.
- Browser checks in the repository: `test/browser/checks.js` (both editions, keys, overview,
  ink, open and close, packed pages, old addresses, every embedding command), as the coordinator
  decided on 15 November. The guide deck's `check.mjs` now operates its figures in the one view.
- Guide deck build: `build.sh` links the theme's `bdltplots/` and `widgets/lib/` itself, so it
  builds from a fresh clone (both links are ignored by git).

### Changed
- A PDF asked for later now always wins over one still being read (the guide deck no longer
  replaces a file opened at the start).
- Packed pages carry no manifest: they are not installed as an app.

## 1.6.3 (9 October 2026)

### Added
- ⌘W or Ctrl+W closes the PDF that was opened and goes back to the guide deck. When there is
  ink not yet saved, the first press only warns; a second press within four seconds closes
  without it (⌘S or Ctrl+S saves it). A page with one packed PDF says it has nothing to close.
- Browsers keep ⌘W and Ctrl+W to close the tab, so the app hears them only where the browser
  lets it: in full screen, Chrome and Edge now hand these keys to the app (Keyboard Lock). In a
  tab, the browser closes it, and now asks first when there is ink not yet saved.
- ⌘O or Ctrl+O opens a PDF, as before; checked again in both editions.
- Guide decks: the toolbar slide gives both shortcuts ("Ctrl/⌘ O opens a PDF, Ctrl/⌘ W closes it").

## 1.6.2 (9 October 2026)

### Fixed
- The slide overview closed by itself while the strip of slides was dragged to the left or the
  right, as soon as the finger or the mouse drifted a little downwards. It now closes only on a
  swipe that goes mainly down; a drag along the strip never closes it. Opening it still brings
  the slide shown into the middle of the strip, and a tap on a slide still jumps to it.

## 1.6.1 (6 October 2026)

### Changed
- Guide decks: the two static slides of the right and left third are gone; the live slide is
  the only one on the gestures, titled "The four tap zones of a slide: try them here". "A slide
  that runs" is now the third slide, titled "Slides that run".
- Guide decks: "Save keeps your notes" follows the tools slide. "Same view" and "Separate
  views" are one slide with two columns. The wording no longer names a make of device where it
  is not needed: "With a pencil", "With a mouse", "With a finger"; shortcuts read "Ctrl/⌘".
  On the slide about presenting, both blue blocks have their title at the top and numbered
  steps below. The toolbar slide, now "The other buttons of the toolbar", lists only the buttons
  that no other slide explains. 11 slides in each guide (presenter 140 kB, viewer 138 kB).

## 1.6.0 (6 October 2026)

### Added
- `tools/bdlt-pdf-pack.py` packs one PDF and the viewer (or, with `--presenter`, the presenter)
  into a single web page that opens directly on that PDF and needs no other file: a hand-out, or
  a page shown in a chat (`--artifact`).
- Inside another page (a chat, a learning platform) the app takes the keyboard when it opens
  and after every tap, so the arrow keys turn the slides without a click first.

- Select tool (toolbar, next to Navigate; the S key), in the presenter and the viewer, for the
  mouse. A drag over the words of a slide selects them, and they are copied as text in the usual
  way. A rectangle drawn next to the words, or anywhere with Alt held, is copied to the clipboard
  as a picture: that part of the slide drawn afresh at up to three times its size on screen, with
  the ink on it. Where the browser does not let a page copy pictures, the picture is saved as a
  file. The words come from the text layer of PDF.js, which is only built while the tool is on.
- Which controls are shown can be chosen, with one list of names (`open`, `reload`, `nav`,
  `counter`, `overview`, `select`, `ink`, `laser`, `save`, `fullscreen`, `projector`, `settings`, `hide`,
  `toolbar`, `splash`): in the address (`?hide=open,save` or `?show=nav,counter,fullscreen`), in
  the page (a `bdltConfig` block), or in a packed page (`--hide`, `--show`). A control that is
  off is not drawn and its shortcut does nothing.

### Changed
- The page itself can no longer scroll, whatever it is shown in.
- Guide decks: the live gestures figure is now the page itself, on slide 6. It is drawn like
  the three gesture slides before it, with a hand and its words in each of the four zones, no
  device frame, no bar below and no text at the side; the separate "Try the gestures" slide is
  gone (14 slides in the presenter's guide, 13 in the viewer's).
  The static slide of the toolbar zone went too: the live slide shows it, under the title
  "Toolbar at the top, overview below: try all four zones". The tools slide lists Select, and
  a new slide explains copy and paste with it. The title slide and the footers name the release
  the guide describes (read from the presenter by `build.sh`). The Save slide no longer speaks
  of the iPad only: Save works on every device. 14 slides in the presenter's guide, 13 in the
  viewer's.
- The guide decks are 144 kB (presenter) and 142 kB (viewer), in place of 202 kB and 200 kB. The pictures that other PDF readers show in place of the two live figures
  are now TikZ drawings read off the figures themselves, with the text in the deck's own
  typeface (12 kB in place of 45 kB), and the figures carry Source Sans only for the characters
  of the keyboard (17 kB in place of 34 kB). `./build.sh check` in `source/guide-deck/` compares
  each picture with its live figure.

### Fixed
- With the mouse or a finger on a drawing tool, a hidden toolbar could not be brought back
  except with the T key: a tap at the top centre drew a dot. A small tab now appears at the top
  edge in that case; a click on it shows the toolbar. In Navigate and in Pencil mode nothing
  changes: the tap at the top centre does it, and the slide stays clean.

## 1.5.0 (5 October 2026)

### Added
- About panel (Settings › About): icon, version and build, the group, the author, the credit
  to Claude and the libraries used.
- The guide decks have two live figures that document the presenter by being operated: "Try
  the gestures", a small screen whose four tap zones light up like the lamps of the Simon game,
  and "A slide that runs", one figure that is a picture on the left and runs on the right.
- Keys pressed after a click in a live figure still turn the page (arrows, Page Up and Down,
  Home, End, Esc): the figure hands them back to the presenter.

### Changed
- The guide decks are written in LaTeX Beamer on the BDLT26 theme (`source/guide-deck/`), in
  place of PowerPoint, and hold vector drawings only: 202 kB in place of 678 kB (viewer: 200 kB
  in place of 662 kB). A first visit downloads about a third less.

### Removed
- `source/guide-deck.pptx` and `source/guide-deck-viewer.pptx`, the PowerPoint sources of the
  earlier guide decks (they are in the history up to 1.4.0).

## 1.4.0 (5 October 2026)

### Changed
- The toolbar no longer changes width, so every button keeps its place whichever tool is
  selected. The colours have moved out of the toolbar: pen, highlighter and laser show their
  current colour as a dot on the button, and a tap on the tool that is already selected opens
  its colours in a small menu below it.
- The slide counter has a fixed width, so the buttons next to it stay put from slide 9 to 10.
- The laser colour can be picked from the laser button as well as in Settings.
- Guide decks: the tools slide says how to choose a colour.

## 1.3.0 (4 October 2026)

### Added
- Viewer edition for students, `viewer.html` (BDLT PDF Viewer): the same app without separate
  views, laser pointer, Reload button, the overview's status row (elapsed time, clock, slide
  number) and the fine-tuning settings; opening,
  navigating, media, pen, highlighter, eraser and saving stay. It has its own guide deck
  (`sample-viewer.pdf`) and keeps its own settings. The deployment makes it from
  `index.html`; `index.html?viewer=1` shows it locally.

## 1.2.0 (3 October 2026)

### Added
- First and last slide: « and » buttons in the toolbar and thin ones at the two ends of the
  slide overview.
- Reload button in the toolbar (next to Open): reads the PDF again, keeping the slide and the
  ink. A green dot on it shows that the PDF is watched and reloads by itself.
- Desktop shortcuts: ⌘O open, ⌘R reload the PDF (not the app), ⌘S save, ⌘Z undo, ⇧⌘Z or
  Ctrl+Y redo (Ctrl instead of ⌘ on Windows and Linux).
- Redo.
- A PDF that was opened with Open or dropped on the window in Chrome or Edge reloads by
  itself when the file changes on disk, without the preview script.
- `index.html?pdf=<address>` opens a PDF named in the address; `&watch=1` reloads it whenever
  the file changes, keeping the current slide and the ink.
- `tools/bdlt-pdf-preview.sh <file.pdf>`: live preview on your own computer while editing
  slides.
- Guide deck: the toolbar slide shows the new buttons and shortcuts.

### Fixed
- Opening a local file while a PDF from the address is being watched no longer lets the
  watched PDF replace it.

## 1.1.2 (2 October 2026)

### Fixed
- Videos were greyed out on the iPad: Safari draws its own player controls as a grey layer over
  the whole picture. Videos now have the presenter's own slim bar (play/pause, position slider,
  time), which fades while playing; a tap on the picture plays and pauses, and a clear play
  button shows before the first play. Audio keeps the native player. (To be confirmed on the
  device.)

## 1.1.1 (2 October 2026)

### Fixed
- Apple Pencil ink inside media boxes on the iPad: the ink layers are stacked explicitly above
  video and widget layers, and a Pencil stroke that starts on media is no longer taken for a
  pan. (Changed for Safari on the iPad; to be confirmed on the device.)
- A widget's first messages (`setState`, `bdlt.asset()`) sent while it starts are no longer lost.
- The `rate` option of videos now takes effect.
- Media that cannot be loaded (web source unreachable, unsupported format) give way to the
  poster with a short message instead of an empty player.

### Added
- Widgets can take the Pencil themselves with `bdlt.pen = 'widget'` (for example the network
  pad); the default stays the presenter's ink on top.
- `design=<px>` for widgets: laid out at a fixed width and scaled, so a widget looks like its
  poster on every screen.
- A projector window that connects late receives the current state of widgets, frame
  animations and videos.
- Settings › Input log: shows the last touch, mouse and Pencil events on screen for
  troubleshooting.
- Media spec clarified (marked 1.1) and `docs/NOTES-from-presenter.md` with answers for
  `bdlt-beamer-media`.

## 1.1.0 (2 October 2026)

### Added
- Mouse and finger input alongside the Apple Pencil: a Navigate tool, drawing with the mouse
  or a finger, and Pencil mode that switches on at the first Pencil touch.
- Laser that follows the mouse, wheel panning and zooming, and keyboard shortcuts for tools.
- Media in slides (spec v1): video, audio, animated images, frame animations and interactive
  widgets, mirrored to the projector; test deck `public/media-test-v1.pdf`.
- Splash screen with the icon and version; the version is also shown in Settings.
- Update check that offers to reload when a newer version is online.
- Projector window menu (fill the screen, exit full screen, close).
- The slide overview shows elapsed time, the clock and the slide number.

### Changed
- Guide deck: "Three ways to use it", the Navigate tool, media and separate-views steps.

## 1.0 (1 October 2026)

- First version: full-screen PDF presenter for iPad with tap zones, slide overview, pinch
  zoom, pen, highlighter, laser and eraser in UZH colours, saving ink into a new PDF,
  settings, and separate views with a lecturer view and a projector window.
