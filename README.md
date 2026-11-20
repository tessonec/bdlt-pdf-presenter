# BDLT PDF Presenter

A full-screen PDF presenter for iPad and Apple Pencil, by the Blockchain & DLT Research Group, UZH.
It runs in Safari; use Share › Add to Home Screen to install it as a full-screen app.

## What it does

- Tap the right or left third of a slide for the next or previous slide.
- Tap the top centre to show or hide the toolbar. While a drawing tool is in use with the
  mouse or a finger, a tap there draws, so a small tab appears at the top edge when the toolbar
  is hidden: a click on it, or the T key, brings the toolbar back.
- Triple-tap the lower quarter for the slide overview.
- Pinch to zoom, drag with one finger to pan, double-tap to fit.
- First and last slide: the « and » buttons in the toolbar and at the two ends of the slide
  overview.
- Reload (toolbar, next to Open) reads the PDF again and keeps the slide and the ink.
- Select (toolbar, next to Navigate; with the mouse): drag over the words of a slide to select
  them and copy them as text, or draw a rectangle next to them (or anywhere with Alt held) to
  copy that area to the clipboard as a picture, with the ink on it. Esc goes back to Navigate.
- Pen, highlighter, laser pointer and eraser in UZH colours, for Apple Pencil, mouse or finger.
  The toolbar buttons never move: each tool shows its colour as a dot, and a tap on the tool
  that is already selected opens its colours below it.
- Save writes the ink into a new PDF.
- One view: to present, mirror the screen to the projector. The slide overview shows a status
  row with the elapsed time (tap it to restart), the clock and the slide number. (Separate
  projector and lecturer views existed until 1.6; they were removed in 1.7.0, see the
  changelog.)
- About (in Settings): the icon, the version and build, who made it and what it is built on.
- Settings (gear icon): pen colours (up to 10 of the 10 UZH colours), highlighter colours
  (the six UZH accents), laser colour (UZH berry or dark green), and slide strip speed and
  glide; remembered per device.

PDFs are opened and annotated on the iPad only; they are never uploaded.

## Viewer edition for students

`viewer.html`, next to the presenter, is the same app as **BDLT PDF Viewer**: for reading the
slides, playing their videos, animations and widgets, and taking notes on them.

- Kept: Open, turning pages, first and last slide, slide overview, zoom, pen, highlighter,
  eraser, undo, clear, save, full screen, pen and highlighter colours, Pencil mode.
- Left out: the laser pointer, the Reload button,
  the status row of the overview (elapsed time, clock, slide number), and the settings for the
  slide strip and the input log.

Its address is the presenter's address plus `viewer.html`, for example
`https://tessonec.github.io/bdlt-pdf-presenter/viewer.html`. A link can open a PDF straight
away: `viewer.html?pdf=<address of the PDF>` (the PDF's server must allow other sites to read
it, or the PDF sits on the same site). It opens `sample-viewer.pdf` as its guide deck and keeps
its settings apart from the presenter's.

`viewer.html` is not in the repository: the deployment makes it as a copy of `index.html`
with the name changed (see `.gitlab-ci.yml` and `.github/workflows/pages.yml`), so there is
one app to maintain. To try it without deploying, open `index.html?viewer=1`.

## Input: Pencil, mouse or finger

The app works on an iPad with Apple Pencil, on a computer with a mouse and on a phone or
tablet with a finger.

- **Navigate tool** (arrow, the default without a Pencil): a click or tap on the right or left
  third turns the page, on the top centre shows or hides the toolbar; three in the lower
  quarter open the slide overview; dragging pans when zoomed.
- **Mouse or finger** (Pencil mode off): pick pen, highlighter, laser or eraser to draw with
  the mouse or finger; pick Navigate or press Esc to go back. Two fingers always pinch-zoom,
  even while a drawing tool is selected. The laser follows the mouse without pressing.
- **Pencil mode**: switches on by itself the first time an Apple Pencil touches the screen
  (and is remembered); then only the Pencil draws and fingers always navigate. It can be
  switched off in Settings.
- **Mouse wheel**: pans when zoomed; Ctrl/⌘ + wheel or a trackpad pinch zooms at the pointer.

| Key | Action |
|---|---|
| → ↓ Space Enter PageDown / ← ↑ Backspace PageUp | Next / previous slide |
| Home / End | First / last slide |
| V or Esc | Navigate tool |
| S | Select tool: copy words as text, or an area as a picture |
| P / H / L / E | Pen / highlighter / laser / eraser |
| ⌘O or Ctrl+O | Open a PDF |
| ⌘W or Ctrl+W | Close the PDF and go back to the guide; with ink not yet saved, press it twice. In a browser tab the browser closes the tab instead, and asks first when there is ink not yet saved; in full screen, Chrome and Edge leave the keys to the app |
| ⌘R or Ctrl+R | Reload the PDF, keeping the slide and the ink (⇧⌘R reloads the whole app) |
| ⌘S or Ctrl+S | Save a PDF with the ink |
| ⌘Z or Ctrl+Z | Undo on this slide |
| ⇧⌘Z, Ctrl+Shift+Z or Ctrl+Y | Redo |
| G | Slide overview |
| T | Show or hide the toolbar |
| F | Full screen |

## Open PDFs from the Finder (Open With)

Installed as an app from **Chrome or Edge** (or another Chromium browser, such as Brave) on a computer, BDLT PDF Presenter (and BDLT PDF Viewer)
is offered for PDF files: right-click a PDF in the Finder (or the Explorer on Windows), choose
**Open With › BDLT PDF Presenter**. Each file opens in its own window, and Reload reads it again
after it changed on disk. To make it the default for PDFs on a Mac: Get Info on a PDF, Open with,
choose the app, Change All.

1. Open the presenter's address in Chrome or Edge.
2. Install it: in Chrome, the install icon at the right of the address bar, or ⋮ › Cast, save and
   share › Install page as app; in Edge, … › Apps › Install this site as an app.
3. The first time a PDF is opened this way, the browser asks once whether the app may open it.

This comes from `file_handlers` in `public/manifest.webmanifest` (`manifest-viewer.webmanifest`
for the viewer). Only Chromium browsers on computers offer it: an app added with Safari's Add to
Dock, or to an iPad's Home Screen, is not offered for files; there, use Open or drag the file in.
A shortcut made before this release (no manifest then) has to be removed and installed again.

## Live preview while editing slides

```bash
tools/bdlt-pdf-preview.sh lecture03.pdf
```

opens the presenter in your browser, showing that PDF, and reloads it whenever the file
changes on disk (for example each time LaTeX recompiles). The slide you are on and your ink
are kept; a half-written PDF is ignored until the build has finished. The PDF may not exist
yet when you start. Everything is served from your own computer (127.0.0.1); stop with Ctrl+C.

To call it from anywhere, link it into a folder on your `PATH`:

```bash
ln -s ~/Projects/bdlt-pdf-presenter/tools/bdlt-pdf-preview.sh /usr/local/bin/bdlt-pdf-preview.sh
```

The same works on any server: `index.html?pdf=<address of a PDF>` opens that PDF instead of
the guide deck, and adding `&watch=1` reloads it when it changes.

### When does the PDF reload by itself?

A green dot on the Reload button means the open PDF is being watched and reloads by itself.

| How the PDF was opened | Reloads by itself | Reload button, ⌘R |
|---|---|---|
| `tools/bdlt-pdf-preview.sh file.pdf` (any browser) | yes | yes |
| Open or drag and drop, in Chrome or Edge | yes | yes |
| Open or drag and drop, in Safari or Firefox | no | yes, where the browser allows reading the file again; otherwise open it once more with ⌘O |
| `?pdf=<address>` without `&watch=1` | no | yes |

Browsers do not let a web page watch files on disk; Chrome and Edge offer a way for a file
the user picked, Safari and Firefox do not. For Safari, use the preview script.

## One PDF and the viewer in a single page

```bash
tools/bdlt-pdf-pack.py lecture03.pdf            # writes lecture03.html
```

packs BDLT PDF Viewer and that PDF into one web page. The page opens directly on the PDF,
with its live media, pen and highlighter, and needs no other file: send it as a hand-out, or
put it on any web server. It loads PDF.js, pdf-lib and the interface typeface from the
network, as the presenter does. The page is about 150 kB plus four thirds of the PDF.

| Option | Effect |
|---|---|
| `-o page.html` | where to write the page |
| `--title "Lecture 3"` | the name of the page (default: the file name of the PDF) |
| `--presenter` | pack the presenter edition (laser, Reload, status row) in place of the viewer |
| `--artifact` | write the page content only, for a page shown in a chat (at most 16 MB) |
| `--hide open,save` | leave these controls out (names in the next section) |
| `--show nav,counter` | keep these controls only |

Inside another page (a chat, a learning platform) the packed page takes the keyboard when it
opens and after every tap, so the arrow keys turn the slides; the page itself never scrolls.

## Choosing which controls are shown

Every control is shown unless it is switched off. A control that is off is not drawn and its
shortcut does nothing; turning pages with the keys and by tapping always works.

| Name | What it covers |
|---|---|
| `open` | Open button, ⌘O, drag and drop of a PDF |
| `reload` | Reload button, ⌘R |
| `nav` | the four buttons first, previous, next, last |
| `counter` | the slide counter |
| `overview` | slide overview: its button, G, and the gestures that open it |
| `select` | Select tool: its button and S |
| `ink` | pen, highlighter, eraser, undo, clear, and their settings |
| `laser` | laser pointer |
| `save` | Save button, ⌘S |
| `fullscreen` | Full screen button, F |
| `settings` | Settings button (and with it About) |
| `hide` | the button that hides the toolbar |
| `toolbar` | the whole toolbar |
| `splash` | the name and version shown for a moment at the start |

There are three places to say it, with the same names:

```
viewer.html?pdf=lecture03.pdf&hide=open,save            in the address: without these
viewer.html?pdf=lecture03.pdf&show=nav,counter,fullscreen   in the address: these and nothing else
tools/bdlt-pdf-pack.py lecture03.pdf --show nav,counter     in a packed page
```

```html
<script type="application/json" id="bdltConfig">{"hide": ["open", "save"]}</script>
```

The last one goes into the page itself, anywhere before the presenter's own script; the packer
writes it for `--hide` and `--show`. `show` leaves the toolbar itself in place: only `hide`
with `toolbar` removes it. The address can switch off more than the page does; it cannot bring
back what the page has switched off. A name that does not exist is reported in the browser's
console and otherwise ignored; `projector` (separate views, removed in 1.7.0) is such a name
now, and the packer leaves it out with a note.

## Showing the app inside another page

A page that shows the presenter in a frame (BDLT TeX Studio's deck panel, a learning platform)
drives it with messages: it sends `goto`, `next`, `prev` or a PDF (`open`), and the app reports
every change of slide. The messages are described in [`docs/embedding.md`](docs/embedding.md);
`test/embed-host.html` is a page for trying them by hand. Not in a release yet.

## Media in slides (video, animations, interactive widgets)

PDFs can carry live media that the presenter plays on top of the slide: MP4 video, audio,
animated images, frame animations (the replacement for `animate`'s `\animategraphics`) and
interactive HTML widgets (sliders, Plotly, D3 networks). The format is defined in
[`docs/media-spec.md`](docs/media-spec.md) (v1); the LaTeX side lives in `bdlt-beamer-media`.
Other PDF viewers simply show the placeholder image.

`public/media-test-v1.pdf` is a hand-made test deck covering every media type; rebuild it with
`node test/media/make-test-pdf.js` (needs `pdf-lib`).

## Files

| File | Purpose |
|---|---|
| `public/index.html` | The app (HTML, CSS and JavaScript in one file) |
| `public/sample.pdf` | The guide deck that opens first; replace it to change the default deck |
| `public/icon.png` | Home Screen icon (iPad only accepts PNG; at least 180×180 px) |
| `public/icon.svg` | Browser tab icon and editable icon source |
| `public/sample-viewer.pdf` | The guide deck of the viewer edition |
| `source/guide-deck/` | Source of both guide decks, in LaTeX Beamer on the BDLT26 theme, with two live figures; `./build.sh` there builds them and copies them to `public/` (see its `README.md`) |
| `test/browser/checks.js` | Browser checks of the app, both editions, packed pages and the embedding interface (below) |
| `test/embed-host.html` | A page that frames the app and drives it, for trying the embedding interface by hand |

The app loads PDF.js and pdf-lib from cdnjs, so it needs an internet connection when opened.

- Update check: each deployment is stamped with its commit id (see `.gitlab-ci.yml`); the
  app compares it with `version.json` when it opens or comes back to the foreground and
  offers to reload when a newer version is online. A splash screen at start and the Settings
  panel show the version: the release number (`APP_RELEASE` in `index.html`, raised by hand)
  and the first four characters of the deployed commit id.

## Tests

```bash
NODE_PATH=$(npm root -g) node test/browser/checks.js
```

Runs the app in headless Chromium (Playwright: `npm i -g playwright`, then `npx playwright install
chromium`), with the network for cdnjs: the presenter and viewer editions, keys, overview, ink,
open and close, packed pages (also with `--artifact`, inside a page of its own), old addresses
with `?hide=projector`, and every command of the embedding interface. It writes nothing into the
repository. The guide decks have their own checks: `source/guide-deck/build.sh check`.

## Deployment

Every push to the default branch publishes `public/` with GitLab Pages (see `.gitlab-ci.yml`).
The address is shown under Deploy › Pages.

The same push can also publish to GitHub Pages, which needs no login to open
(`.github/workflows/pages.yml`). One-time setup, with `<account>` your GitHub user or
organisation:

1. Create an empty public repository `bdlt-pdf-presenter` on GitHub.
2. Let `git push` send to both servers:
   ```bash
   git remote set-url --add --push origin git@gitlab.uzh.ch:bdlt/bdlt-pdf-presenter.git
   git remote set-url --add --push origin git@github.com:<account>/bdlt-pdf-presenter.git
   git push origin master --tags
   ```
3. On GitHub: Settings › Pages › Source: **GitHub Actions**, then Actions › Pages › Run workflow
   once (later pushes deploy by themselves).

The site is then at `https://<account>.github.io/bdlt-pdf-presenter/`. After changing `icon.png`, remove the app from the
iPad's Home Screen and add it again; iPadOS keeps the old icon otherwise.
