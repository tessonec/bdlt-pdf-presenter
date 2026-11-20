# Embedding BDLT PDF Viewer in another page

For pages that show BDLT PDF Viewer (until 1.7 BDLT PDF Presenter) in a frame and want to drive it: BDLT TeX Studio's
deck panel, a learning platform, a dashboard. This replaces patching the app (TeX Studio's
`viewer-bridge.js`, which reads the slide counter and sends keys): use these messages, not the
app's internals, which change between releases.

Added in 1.7.0. `release` in every reply says which release answers; a release without the
interface never answers `hello`. Checked in a browser by `test/browser/checks.js`.

## Choose the controls with the address

Which controls are drawn is chosen when the frame is loaded, with the same names as everywhere
else (`README.md`, section on controls):

```
index.html?hide=ink,laser,save,settings          the editor's view of TeX Studio
index.html?mode=presenter&hide=save            presenter mode (with Reload), without Save
index.html?show=nav,counter,overview,fullscreen
index.html?pdf=build/deck.pdf&watch=1            open a PDF from the same site, reload when it changes
```

## Messages

Every message is a plain object with `bdltEmbed: 1`. The host sends **commands** (`cmd`) to the
frame's window; the app answers with **events** (`ev`) to the host. The app listens only to the
page directly around it (`window.parent`) and only when it is in a frame.

### Start: `hello`

The app ignores every command until the host has said `hello`. From then on it sends its events
to that page and to the origin that said hello (or to `*` when that origin is opaque, as for
`file:` pages and VS Code webviews).

```js
const app = frame.contentWindow;
frame.addEventListener('load', () => app.postMessage({ bdltEmbed: 1, cmd: 'hello' }, '*'));
addEventListener('message', e => {
  if (e.source !== app || !e.data || e.data.bdltEmbed !== 1) return;
  const { ev, page, pages, name } = e.data;
  if (ev === 'page') counter.textContent = `${page} / ${pages}`;
});
```

Send `hello` again after the frame reloads: a new copy of the app has no host yet.

### Commands

| `cmd` | Fields | What it does |
|---|---|---|
| `hello` | | Makes this page the host; answered with `ready`. |
| `state` | | Answered with `state`. |
| `goto` | `page` (1-based) | Shows that slide; past the last one, the last. |
| `next`, `prev` | | Next or previous slide; at the end nothing moves and `state` is sent. |
| `first`, `last` | | First or last slide. |
| `open` | `bytes` (ArrayBuffer or Uint8Array), `name`, optional `page`, `keepPage`, `quiet` | Opens this PDF. `page` opens it there; `keepPage: true` keeps the slide now shown and the ink, as Reload does (for a rebuilt deck); `quiet: true` shows no "Opening…" message. Without `keepPage` the ink of the earlier PDF is dropped. |

Transfer the buffer to save a copy: `app.postMessage(msg, '*', [msg.bytes])`.

### Events

Every event carries the same fields:

| Field | Meaning |
|---|---|
| `ev` | `ready`, `state`, `page`, `loaded`, `reload` or `error` |
| `page`, `pages` | slide shown (1-based) and number of slides; `0` before a PDF is open |
| `name` | file name of the open PDF, or `null` |
| `release` | release of the app, e.g. `2.0.0` |
| `edition` | `presenter` or `viewer`: since 2.0 the mode the app is in (presenter mode or not); the name of the field is kept |
| `error` | only with `ev: 'error'`: what went wrong |

- `page` comes on every change of slide, however it happened (keys, taps, overview, a command).
- `loaded` comes when a PDF has been opened (after the `page` of its first slide shown), also
  when the lecturer opens or drops one, and on every reload of `?pdf=…&watch=1`.
- `reload`: since 2.0 the Reload button and ⌘R exist in presenter mode only: a host that answers
  `reload` frames the app with `?mode=presenter`. The lecturer pressed Reload (or ⌘R, Ctrl+R) while a PDF sent with `open` is shown.
  Answer with `open` and `keepPage: true`.
- `error`: an unknown command, `open` without bytes, or bytes that are not a PDF.

## What it does not do

- It does not turn the keys of the host into slide changes: the host sends `next` and `prev`.
  Keys pressed inside the frame work as always.
- No ink, laser, save or settings commands; hide those controls with `?hide=` instead.

## Trying it

`test/embed-host.html` frames the app and has a button for every command, a file field for
`open`, and a log of the events; it answers `reload` by sending the PDF again. Serve the
repository root (`python3 -m http.server 8000`) and open
`http://127.0.0.1:8000/test/embed-host.html`; `?app=<address>` frames another copy of the app.
