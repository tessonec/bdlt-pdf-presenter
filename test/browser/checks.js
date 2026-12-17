#!/usr/bin/env node
// Browser checks of BDLT PDF Presenter, in headless Chromium with Playwright.
//
//   node test/browser/checks.js            (from the repository root)
//
// Needs Node 18+, the package `playwright` (global or local) and its Chromium, a free local port,
// and the network for cdnjs (PDF.js, pdf-lib) and Google Fonts. The port is 18093 on 127.0.0.1
// (BDLT_CHECKS_PORT=<n>, or 0 for any free one); `--chrome` (or BDLT_CHECKS_CHANNEL=chrome) uses
// the installed Google Chrome instead of Playwright's Chromium; `--sockdir=<folder>` puts Chrome's
// socket there (MAC_CHROMIUM_TMPDIR), for sandboxes; `--exec=<path>` launches that browser binary
// (e.g. Playwright's chrome-headless-shell). Playwright may also sit in
// test/browser/node_modules (git-ignored). Builds what the deployment builds
// (viewer.html) and what the packer writes into a scratch folder; changes nothing in the repository.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { console.error('Playwright is missing: npm i -g playwright (or set NODE_PATH=$(npm root -g)).'); process.exit(2); }

const ROOT = path.resolve(__dirname, '..', '..');
const PUB = path.join(ROOT, 'public');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'bdlt-checks-'));
const MEDIA_PDF = path.join(ROOT, 'test', 'media', 'media-test-v1.pdf');

// --- what the deployment and the packer make, into the scratch folder
const index = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
fs.writeFileSync(path.join(TMP, 'viewer.html'), index.replace('href="manifest.webmanifest"', 'href="manifest-viewer.webmanifest"'));   // as the deployment makes it
fs.writeFileSync(path.join(TMP, 'test-blank.html'), '');
fs.writeFileSync(path.join(TMP, 'presenter.html'), index.replace('href="manifest.webmanifest"', 'href="manifest-presenter.webmanifest"'));   // as the deployment makes it
const pack = (args, out) => execFileSync('python3', [path.join(ROOT, 'tools', 'bdlt-pdf-pack.py'), ...args, '-o', path.join(TMP, out)], { stdio: 'pipe' });
pack([path.join(PUB, 'guide.pdf'), '--artifact', '--title', 'Packed'], 'art-body.html');
// a chat shows a page written with --artifact inside a skeleton of its own: imitate that
fs.writeFileSync(path.join(TMP, 'art.html'), '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' +
  fs.readFileSync(path.join(TMP, 'art-body.html'), 'utf8') + '</body></html>');
pack([MEDIA_PDF, '--title', 'Media'], 'packed-media.html');
pack([path.join(PUB, 'guide.pdf'), '--show', 'nav,counter'], 'packed-min.html');
pack([path.join(PUB, 'guide.pdf'), '--presenter'], 'packed-pres.html');
let packerRefuses = '';
try { pack([path.join(PUB, 'guide.pdf'), '--hide', 'nosuchcontrol'], 'x.html'); } catch (e) { packerRefuses = String(e.stderr); }

// --- a static server: the scratch folder first, then public/, then the repository root (test/)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.pdf': 'application/pdf', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
  for (const base of [TMP, PUB, ROOT]) {
    const f = path.join(base, u);
    if (f.startsWith(base) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); return fs.createReadStream(f).pipe(r);
    }
  }
  r.writeHead(404); r.end();
});

let failed = 0;
const ok = (cond, what, extra) => { console.log((cond ? 'ok   ' : 'FAIL ') + what + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); if (!cond) failed++; };

(async () => {
  // a fixed port, so a sandbox can grant the browser's connection by port (Workbench, 5 Dec)
  const PORT = process.env.BDLT_CHECKS_PORT !== undefined ? Number(process.env.BDLT_CHECKS_PORT) : 18093;
  await new Promise((r, j) => { server.once('error', j); server.listen(PORT, '127.0.0.1', r); });
  const BASE = `http://127.0.0.1:${server.address().port}/`;
  const CHANNEL = process.argv.includes('--chrome') ? 'chrome' : process.env.BDLT_CHECKS_CHANNEL;
  // --sockdir=<folder>: where Chrome on macOS puts its ProcessSingleton socket (MAC_CHROMIUM_TMPDIR),
  // for sandboxes that allow sockets only there (Workbench, 5 Dec)
  const SOCK = (process.argv.find(a => a.startsWith('--sockdir=')) || '').slice('--sockdir='.length);
  if (SOCK) fs.mkdirSync(SOCK, { recursive: true });
  // --exec=<path>: a browser binary to launch (e.g. Playwright's chrome-headless-shell, no app bundle)
  const EXEC = (process.argv.find(a => a.startsWith('--exec=')) || '').slice('--exec='.length);
  const browser = await chromium.launch({ ...(EXEC ? { executablePath: EXEC } : CHANNEL ? { channel: CHANNEL } : {}),
    ...(SOCK ? { env: { ...process.env, MAC_CHROMIUM_TMPDIR: SOCK } } : {}) });
  const newPage = async (url, vp = { width: 1280, height: 800 }) => {
    const p = await browser.newPage({ viewport: vp }); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) p.errs.push(m.text()); });
    await p.goto(BASE + url); await p.waitForFunction(() => /\d+ \/ \d+/.test((document.querySelector('#counter') || {}).textContent || ''), null, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(600);
    return p;
  };
  const counter = p => p.textContent('#counter');
  const shownHidden = p => p.evaluate(() => [...document.querySelectorAll('[hidden]')].filter(e => getComputedStyle(e).display !== 'none' && !e.classList.contains('media')).map(e => e.id || e.className));

  // 1. one app, BDLT PDF Viewer: viewer by default, presenter mode by the address or the setting
  const vis = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none'; }, sel);
  const presTools = async p => [await vis(p, '[data-tool="laser"]'), await vis(p, '#bReload')];
  {
    const p = await newPage('index.html');
    ok(await counter(p) === '1 / 1' && await p.title() === 'BDLT PDF Viewer', 'app: opens on the welcome slide (one page)', await counter(p));
    ok(await p.evaluate(() => typeof window.PDFLib) === 'undefined', 'app: pdf-lib is not loaded at the start');
    ok(await p.evaluate(() => [...document.querySelectorAll('.media .cmd')].map(b => b.getAttribute('aria-label')).join()) === 'Open a PDF,How to use it', 'welcome: two buttons, Open a PDF and How to use it');
    ok(await p.title() === 'BDLT PDF Viewer' && await p.textContent('#aboutTitle') === 'BDLT PDF Viewer', 'app: its name is BDLT PDF Viewer', await p.title());
    ok((await presTools(p)).join() === 'false,false', 'app: opens as a viewer (no laser, no Reload)', await presTools(p));
    ok(!(await shownHidden(p)).length, 'app: no hidden panel shows', await shownHidden(p));
    const gone = await p.evaluate(() => ['#bPresent', '#projPanel', '#audHint', '#audBtn', '#projSt', '#bProj'].filter(s => document.querySelector(s)));
    ok(!gone.length, 'app: no projector or separate-views elements', gone);
    await p.click('#bSettings'); await p.waitForTimeout(200);
    const sets = await p.evaluate(() => [...document.querySelectorAll('#setPanel h3')].filter(h => h.offsetParent).map(h => h.textContent));
    ok(sets[0] === 'Presenter mode' && !sets.some(t => /two screens/i.test(t)), 'settings: a Presenter mode switch, first; no two screens', sets);
    await p.click('#presSet .switch'); await p.waitForTimeout(200); await p.click('#bSetDone');
    ok((await presTools(p)).join() === 'true,true', 'settings: presenter mode adds laser and Reload at once', await presTools(p));
    await p.reload(); await p.waitForTimeout(2500);
    ok((await presTools(p)).join() === 'true,true' && await p.textContent('#splashMode').catch(() => 'Presenter mode') === 'Presenter mode', 'settings: presenter mode is remembered on this device', await presTools(p));
    await p.goto(BASE + 'index.html?mode=viewer'); await p.waitForTimeout(2500);
    ok((await presTools(p)).join() === 'false,false', '?mode=viewer: a viewer for this visit, whatever the setting');
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(2500);
    await p.click('#bSettings'); await p.waitForTimeout(200); await p.click('#presSet .switch'); await p.click('#bSetDone');
    await p.reload(); await p.waitForTimeout(2500);
    ok((await presTools(p)).join() === 'false,false', 'settings: presenter mode off is remembered too');
    await p.goto(BASE + 'index.html#audience'); await p.waitForTimeout(2500);
    ok(/^1 \/ \d+$/.test(await counter(p)) && await p.isVisible('#bar'), 'old #audience address: opens the normal app', await counter(p));
    ok(!p.errs.length, 'app: no errors', p.errs);
    await p.close();
  }
  // 1b. the settings of 1.x are carried over once: the presenter's settings start in presenter mode
  for (const [key, want] of [['bdlt-pdf-presenter-settings', 'true,true'], ['bdlt-pdf-viewer-settings', 'false,false']]) {
    const ctx = await browser.newContext(); const p = await ctx.newPage();
    await p.goto(BASE + 'test-blank.html'); await p.evaluate(k => { localStorage.clear(); localStorage.setItem(k, JSON.stringify({ pen: ['#BF0D3E'], laser: 'green' })); }, key);
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(2500);
    await p.evaluate(() => document.querySelector('#bSettings').click()); await p.waitForTimeout(100); await p.evaluate(() => document.querySelector('#bSetDone').click());
    const st = await p.evaluate(() => JSON.parse(localStorage.getItem('bdlt-pdf-settings') || 'null'));
    ok((await presTools(p)).join() === want && st && st.pen[0] === '#BF0D3E', 'settings of 1.x: ' + key + ' carried over' + (want === 'true,true' ? ', in presenter mode' : ''), [await presTools(p), st && st.pen]);
    await ctx.close();
  }

  // 2. keys, overview, ink, open and close
  {
    const p = await newPage('index.html?mode=presenter');
    await p.click('.media .cmd[aria-label="How to use it"]'); await p.waitForTimeout(2500);
    ok(/^1 \/ 1[0-9]$/.test(await counter(p)) && (await p.title()).startsWith('guide.pdf'), 'welcome: How to use it loads the guide', await counter(p));
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400);
    ok((await counter(p)).startsWith('2 /'), 'keys: → turns to slide 2', await counter(p));
    await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(400);
    ok((await counter(p)).startsWith('1 /'), 'keys: ← back to slide 1');
    await p.keyboard.press('g'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.querySelector('#sheet').classList.contains('open')), 'overview: G opens it');
    const lect = await p.evaluate(() => { const l = document.querySelector('#lect'); return l && getComputedStyle(l).display !== 'none' ? l.innerText.replace(/\s+/g, ' ') : null; });
    ok(lect && /Elapsed/.test(lect) && /Slide 1 \//.test(lect) && !/Projector/.test(lect), 'overview: status row with elapsed time, clock, slide; no projector', lect);
    const box = await p.evaluate(() => { const r = document.querySelector('#strip').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await p.mouse.move(box.x, box.y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(box.x - i * 25, box.y + i * 3); await p.mouse.up(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.querySelector('#sheet').classList.contains('open')), 'overview: a drag along the strip keeps it open');
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    ok(!(await p.evaluate(() => document.querySelector('#sheet').classList.contains('open'))), 'overview: Esc closes it');
    await p.keyboard.press('p'); await p.mouse.move(500, 380); await p.mouse.down(); for (let i = 1; i < 10; i++) await p.mouse.move(500 + i * 15, 380 + i * 4); await p.mouse.up(); await p.waitForTimeout(300);
    const strokes = () => p.evaluate(() => document.querySelectorAll('.thumb.has-ink').length);
    ok(await strokes() === 1, 'ink: a pen stroke marks the slide');
    await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
    ok(await strokes() === 0, 'ink: Ctrl+Z undoes it');
    await p.keyboard.press('l'); await p.mouse.move(600, 400); await p.mouse.down(); await p.mouse.move(640, 420); await p.mouse.up();
    ok(!p.errs.length, 'laser: works in the one view', p.errs);
    await p.keyboard.press('Escape');
    await p.evaluate(async () => {
      const A = new Uint8Array(await (await fetch('/test/media/media-test-v1.pdf')).arrayBuffer());
      window.showOpenFilePicker = async () => [{ kind: 'file', name: 'mine.pdf', getFile: async () => new File([A], 'mine.pdf', { type: 'application/pdf', lastModified: 1 }) }];
    });
    await p.keyboard.press('Control+o'); await p.waitForTimeout(2500);
    ok(/mine/.test(await p.title()) || (await counter(p)).startsWith('1 /'), 'files: Ctrl+O opens a PDF', [await p.title(), await counter(p)]);
    await p.keyboard.press('Control+w'); await p.waitForTimeout(2000);
    const closed = await p.textContent('#toast');
    ok(/Closed/.test(closed) && await counter(p) === '1 / 1', 'files: Ctrl+W closes it and goes back to the welcome slide', [closed, await counter(p)]);
    await p.click('.media .cmd[aria-label="Open a PDF"]'); await p.waitForTimeout(2500);
    ok(/^mine/.test(await p.title()), 'welcome: Open a PDF opens the file chooser', await p.title());
    await p.keyboard.press('Control+s'); await p.waitForTimeout(3000);
    ok(await p.evaluate(() => typeof window.PDFLib) === 'object', 'save: pdf-lib is loaded on the first Save');
    await p.keyboard.press('Escape'); await p.keyboard.press('Control+w'); await p.waitForTimeout(400); await p.keyboard.press('Control+w'); await p.waitForTimeout(1500);
    await p.click('#bSettings'); await p.click('#bAbout'); await p.waitForTimeout(200); await p.click('#bGuide'); await p.waitForTimeout(2500);
    ok((await p.title()).startsWith('guide.pdf'), 'About: How to use it loads the guide', await p.title());
    ok(!p.errs.length, 'keys and files: no errors', p.errs);
    await p.close();
  }

  // 3. viewer.html: the same app, kept for old links
  {
    const p = await newPage('viewer.html');
    ok(await counter(p) === '1 / 1' && await p.title() === 'BDLT PDF Viewer', 'viewer.html: opens the same app', await counter(p));
    const hidden = await p.evaluate(() => ['[data-tool="laser"]', '#bReload', '#lect'].map(s => { const e = document.querySelector(s); return !e || getComputedStyle(e).display === 'none'; }));
    ok(hidden.every(Boolean), 'viewer.html: no laser, no Reload, no status row', hidden);
    ok(await p.evaluate(() => document.querySelector('link[rel="manifest"]').getAttribute('href')) === 'manifest-viewer.webmanifest', 'viewer.html: keeps its install identity');
    ok(!p.errs.length, 'viewer.html: no errors', p.errs);
    await p.close();
  }

  // 3b. presenter.html: always presenter mode, even with the setting off or the settings gone
  {
    const ctx = await browser.newContext(); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + 'test-blank.html'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('bdlt-pdf-settings', JSON.stringify({ presenter: false })); });
    await p.goto(BASE + 'presenter.html'); await p.waitForTimeout(3000);
    ok((await presTools(p)).join() === 'true,true', 'presenter.html: presenter mode although the setting is off', await presTools(p));
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(3000);
    ok((await presTools(p)).join() === 'true,true', 'presenter.html: presenter mode with the saved settings gone', await presTools(p));
    const id = await p.evaluate(() => [document.querySelector('link[rel="manifest"]').getAttribute('href'), document.querySelector('meta[name="apple-mobile-web-app-title"]').content]);
    ok(id.join() === 'manifest-presenter.webmanifest,BDLT Presenter', 'presenter.html: its own install identity (manifest, home-screen name)', id);
    const s = await ctx.newCDPSession(p); const m = await s.send('Page.getAppManifest'); const ie = await s.send('Page.getInstallabilityErrors');
    const j = JSON.parse(m.data || '{}');
    // Playwright's contexts are off-the-record profiles: Chrome (--chrome) then reports 'in-incognito', which says
    // nothing about the app (8 Dec, run by Tero on af5b8f8). Every other installability error still fails the check.
    const instErr = ie.installabilityErrors.filter(e => e.errorId !== 'in-incognito');
    ok(j.start_url && j.start_url.endsWith('/presenter.html') && !instErr.length, 'presenter.html: installable (the test profile\'s in-incognito aside), and the installed app opens presenter.html', [j.start_url, ie.installabilityErrors]);
    await p.click('#bSettings'); await p.waitForTimeout(200);
    ok(/always opens in presenter mode/.test(await p.textContent('#presNote')), 'presenter.html: Settings says that this address always opens in presenter mode');
    await p.click('#bSetDone');
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(2500);
    ok((await presTools(p)).join() === 'false,false', 'presenter.html changes nothing for index.html on the same device', await presTools(p));
    ok(!errs.length, 'presenter.html: no errors', errs);
    await ctx.close();
  }

  // 4. packed pages
  {
    const p = await newPage('art.html', { width: 1400, height: 900 });
    ok(/^1 \/ \d+$/.test(await counter(p)), 'packed --artifact: opens its PDF', await counter(p));
    ok(!(await shownHidden(p)).length, 'packed --artifact: no hidden panel shows (bug of 20 Nov)', await shownHidden(p));
    ok(!p.errs.length, 'packed --artifact: no errors', p.errs);
    await p.close();
    const q = await newPage('packed-media.html');
    const kinds = new Set();
    for (let i = 0; i < 9; i++) {
      await q.waitForTimeout(1200);
      (await q.evaluate(() => [...document.querySelectorAll('.media:not([hidden])')].map(m => m.firstElementChild ? m.firstElementChild.tagName.toLowerCase() : 'empty'))).forEach(k => kinds.add(k));
      await q.keyboard.press('ArrowRight');
    }
    ok(['video', 'img', 'iframe'].every(k => kinds.has(k)), 'packed media deck: video, image or frames, and widget boxes appear on their slides', [...kinds]);
    ok(!q.errs.length, 'packed media deck: no errors', q.errs);
    await q.close();
    const pp = await newPage('packed-pres.html');
    ok((await presTools(pp)).join() === 'true,true', 'packed --presenter: opens in presenter mode', await presTools(pp));
    await pp.close();
    const r = await newPage('packed-min.html');
    const vis = await r.evaluate(() => [...document.querySelectorAll('#bar button')].filter(b => getComputedStyle(b).display !== 'none' && b.offsetParent).map(b => b.id || b.dataset.tool));
    ok(vis.join() === 'bFirst,bPrev,bNext,bLast' || vis.every(v => /First|Prev|Next|Last/.test(v)), 'packed --show nav,counter: only the page buttons', vis);
    await r.close();
    ok(/Unknown control/.test(packerRefuses), 'packer: refuses an unknown control name');
  }

  // 4b. films are pictures on the page: over a film without controls (muted, autoplay, loop, as on the
  // Petrobras deck of 30 Nov), a pinch zooms the page with the film and a swipe turns the slide
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + 'packed-media.html'); await p.waitForTimeout(2500);
    const filmBox = () => p.evaluate(() => {
      const f = [...document.querySelectorAll('.media.film:not([hidden])')].find(m => !m.querySelector('.fbar, .mplay'));
      if (!f) return null; const r = f.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height };
    });
    let box = null, slide = '';
    for (let i = 0; i < 12 && !(box = await filmBox()); i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900); }
    slide = await counter(p);
    ok(!!box, 'films: the test deck has a film without controls (autoplay, muted, loop)', slide);
    if (box) {
      const s = await ctx.newCDPSession(p);
      const touch = (type, pts) => s.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
      const cx = box.x + box.w / 2, cy = box.y + box.h * 0.4;
      const hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e && e.closest('.media.film') ? e.tagName.toLowerCase() : null; }, [cx, cy]);
      ok(hit === 'video', 'films: the point under test is on the film picture', hit);
      // a tap on the film in the middle third pauses it and a second tap plays it again, with controls=0 too
      const paused = () => p.evaluate(([x, y]) => document.elementFromPoint(x, y).paused, [cx, cy]);
      if (cx > 1280 * 0.34 && cx < 1280 * 0.65) {
        await p.waitForTimeout(800); const p0 = await paused();
        await p.touchscreen.tap(cx, cy); await p.waitForTimeout(500); const p1 = await paused();
        await p.touchscreen.tap(cx, cy); await p.waitForTimeout(500); const p2 = await paused();
        ok(p0 === false && p1 === true && p2 === false, 'films: a middle-third tap pauses a film without controls, a second plays it', [p0, p1, p2]);
      } else ok(false, 'films: the test film is not in the middle third (move the check)', cx);
      const scale = () => p.evaluate(() => { const m = /scale\(([\d.]+)\)/.exec(document.querySelector('#page').style.transform || ''); return m ? +m[1] : 1; });
      await touch('touchStart', [[cx - 40, cy], [cx + 40, cy]]);
      for (let k = 1; k <= 8; k++) { await touch('touchMove', [[cx - 40 - k * 15, cy], [cx + 40 + k * 15, cy]]); await p.waitForTimeout(16); }
      await touch('touchEnd', []); await p.waitForTimeout(500);
      const z = await scale();
      ok(z > 1.5, 'films: a pinch on a film zooms the page (the film with it)', z);
      // a double tap on the film zooms back out; then a swipe left across the film
      await p.touchscreen.tap(cx, cy); await p.waitForTimeout(80); await p.touchscreen.tap(cx, cy); await p.waitForTimeout(700);
      ok(await scale() < 1.02, 'films: a double tap on a zoomed film zooms back out', await scale());
      const before = await counter(p);
      await touch('touchStart', [[cx + 100, cy]]);
      for (let k = 1; k <= 8; k++) { await touch('touchMove', [[cx + 100 - k * 30, cy]]); await p.waitForTimeout(16); }
      await touch('touchEnd', []); await p.waitForTimeout(900);
      ok(await counter(p) !== before && (await counter(p)).startsWith(String(parseInt(before, 10) + 1) + ' /'), 'films: a swipe across a film turns to the next slide', [before, await counter(p)]);
    }
    ok(!errs.length, 'films: no errors', errs);
    await ctx.close();
  }

  // 4c. bdlt.pinch (2.3, Claudio 17 Dec): a two-finger pinch over a widget zooms the page; a widget that
  // sets bdlt.pinch = 'widget' keeps it
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + 'packed-media.html'); await p.waitForTimeout(2500);
    const wBox = () => p.evaluate(() => {
      const f = [...document.querySelectorAll('.media:not([hidden]) iframe')][0];
      if (!f) return null; const r = f.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height };
    });
    let box = null;
    for (let i = 0; i < 12 && !(box = await wBox()); i++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900); }
    ok(!!box && box.w > 120 && box.h > 60, 'pinch: the test deck has a widget', [await counter(p), box]);
    if (box) {
      await p.waitForTimeout(1200);   // the widget's helper is running
      const frame = await (await p.$('.media:not([hidden]) iframe')).contentFrame();
      ok(await frame.evaluate(() => window.bdlt && window.bdlt.pinch) === 'page', 'pinch: bdlt.pinch starts as page');
      const s = await ctx.newCDPSession(p);
      const touch = (type, pts) => s.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
      const scale = () => p.evaluate(() => { const m = /scale\(([\d.]+)\)/.exec(document.querySelector('#page').style.transform || ''); return m ? +m[1] : 1; });
      const cx = box.x + box.w / 2, cy = box.y + box.h / 2, d = Math.min(box.w, box.h) / 6;
      const pinch = async () => {
        await touch('touchStart', [[cx - d, cy]]); await p.waitForTimeout(30);
        await touch('touchStart', [[cx - d, cy], [cx + d, cy]]); await p.waitForTimeout(30);
        for (let k = 1; k <= 8; k++) { await touch('touchMove', [[cx - d - k * 15, cy], [cx + d + k * 15, cy]]); await p.waitForTimeout(30); }
        await touch('touchEnd', []); await p.waitForTimeout(600);
      };
      const hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? e.tagName.toLowerCase() : null; }, [cx, cy]);
      ok(hit === 'iframe', 'pinch: the point under test is on the widget', hit);
      await pinch();
      const z = await scale();
      ok(z > 1.4, 'pinch: two fingers over a widget zoom the page', z);
      // back to scale 1: turn away and back
      await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(1500);
      const f2 = await (await p.$('.media:not([hidden]) iframe')).contentFrame();
      await f2.evaluate(() => { window.bdlt.pinch = 'widget'; });
      const z0 = await scale(); await pinch();
      ok(z0 < 1.02 && await scale() < 1.02, "pinch: with bdlt.pinch = 'widget' the widget keeps it (the page does not zoom)", [z0, await scale()]);
    }
    ok(!errs.length, 'pinch: no errors', errs);
    await ctx.close();
  }

  // 5. old addresses with ?hide=projector still work
  {
    const p = await newPage('index.html?hide=projector,save');
    ok(/^1 \/ \d+$/.test(await counter(p)) && !(await p.isVisible('#bSave')), '?hide=projector,save: opens, projector ignored, save hidden');
    ok(!p.errs.length, '?hide=projector: no errors', p.errs);
    await p.close();
  }

  // 6. embedding interface (docs/embedding.md)
  {
    const p = await browser.newPage({ viewport: { width: 1200, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.setContent(`<iframe id="f" src="${BASE}index.html" style="width:1000px;height:600px"></iframe>`);
    await p.goto(BASE + 'test/embed-host.html').catch(() => {});
    await p.evaluate(src => { document.body.innerHTML = ''; const f = document.createElement('iframe'); f.id = 'ef'; f.src = src; f.style.cssText = 'width:1000px;height:600px'; document.body.appendChild(f);
      window.evs = []; addEventListener('message', e => { if (e.data && e.data.bdltEmbed === 1 && e.source === f.contentWindow) evs.push(e.data); }); }, BASE + 'index.html?pdf=guide.pdf');
    await p.waitForTimeout(4000);
    const send = m => p.evaluate(m => document.getElementById('ef').contentWindow.postMessage(Object.assign({ bdltEmbed: 1 }, m), '*'), m);
    await send({ cmd: 'hello' }); await p.waitForTimeout(400);
    let ev = await p.evaluate(() => evs.map(e => e.ev));
    ok(ev.includes('ready'), 'embed: hello is answered with ready', ev);
    ok((await p.evaluate(() => evs[0].edition)) === 'viewer', 'embed: reports the mode as edition (viewer by default)');
    await send({ cmd: 'next' }); await p.waitForTimeout(600);
    let last = await p.evaluate(() => evs[evs.length - 1]);
    ok(last.ev === 'page' && last.page === 2, 'embed: next turns the page and reports it', last);
    await send({ cmd: 'goto', page: 999 }); await p.waitForTimeout(600);
    last = await p.evaluate(() => evs[evs.length - 1]);
    ok(last.page === last.pages, 'embed: goto past the end shows the last slide', last);
    const bytes = [...fs.readFileSync(MEDIA_PDF)];
    await p.evaluate(b => document.getElementById('ef').contentWindow.postMessage({ bdltEmbed: 1, cmd: 'open', bytes: new Uint8Array(b), name: 'media.pdf', quiet: true }, '*'), bytes);
    await p.waitForTimeout(2500);
    ev = await p.evaluate(() => evs.slice(-3));
    ok(ev.some(e => e.ev === 'loaded' && e.name === 'media.pdf'), 'embed: open loads the PDF sent', ev.map(e => [e.ev, e.name, e.page]));
    await send({ cmd: 'open', bytes: new Uint8Array([1, 2, 3]), name: 'x.pdf' }); await p.waitForTimeout(800);
    last = await p.evaluate(() => evs[evs.length - 1]);
    ok(last.ev === 'error', 'embed: bytes that are not a PDF give error', last);
    await send({ cmd: 'nonsense' }); await p.waitForTimeout(300);
    last = await p.evaluate(() => evs[evs.length - 1]);
    ok(last.ev === 'error' && /unknown/.test(last.error), 'embed: an unknown command gives error', last);
    ok(!errs.length, 'embed: no errors', errs);
    await p.close();
  }

  await browser.close(); server.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log(failed ? `\n${failed} check(s) failed.` : '\nAll checks passed.');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
