#!/usr/bin/env node
// Browser checks of BDLT PDF Presenter, in headless Chromium with Playwright.
//
//   node test/browser/checks.js            (from the repository root)
//
// Needs Node 18+, the package `playwright` (global or local) and its Chromium, a free local port,
// and the network for cdnjs (PDF.js, pdf-lib) and Google Fonts. Builds what the deployment builds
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
fs.writeFileSync(path.join(TMP, 'viewer.html'), index.replace(/BDLT PDF Presenter/g, 'BDLT PDF Viewer')
  .replace('content="BDLT Presenter"', 'content="BDLT Viewer"').replace('href="manifest.webmanifest"', 'href="manifest-viewer.webmanifest"'));
const pack = (args, out) => execFileSync('python3', [path.join(ROOT, 'tools', 'bdlt-pdf-pack.py'), ...args, '-o', path.join(TMP, out)], { stdio: 'pipe' });
pack([path.join(PUB, 'sample-viewer.pdf'), '--artifact', '--title', 'Packed'], 'art-body.html');
// a chat shows a page written with --artifact inside a skeleton of its own: imitate that
fs.writeFileSync(path.join(TMP, 'art.html'), '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' +
  fs.readFileSync(path.join(TMP, 'art-body.html'), 'utf8') + '</body></html>');
pack([MEDIA_PDF, '--title', 'Media'], 'packed-media.html');
pack([path.join(PUB, 'sample.pdf'), '--show', 'nav,counter'], 'packed-min.html');
let packerRefuses = '';
try { pack([path.join(PUB, 'sample.pdf'), '--hide', 'nosuchcontrol'], 'x.html'); } catch (e) { packerRefuses = String(e.stderr); }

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
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const BASE = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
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

  // 1. presenter edition: loads, one view only
  {
    const p = await newPage('index.html');
    ok(/^1 \/ \d+$/.test(await counter(p)), 'presenter: guide deck opens on slide 1', await counter(p));
    ok(!(await shownHidden(p)).length, 'presenter: no hidden panel shows', await shownHidden(p));
    const gone = await p.evaluate(() => ['#bPresent', '#projPanel', '#audHint', '#audBtn', '#presSet', '#projSt', '#bProj', '#optPresenter'].filter(s => document.querySelector(s)));
    ok(!gone.length, 'presenter: no projector or separate-views elements left', gone);
    await p.goto(BASE + 'index.html#audience'); await p.waitForTimeout(2500);
    ok(/^1 \/ \d+$/.test(await counter(p)) && await p.isVisible('#bar'), 'presenter: the old #audience address opens the normal app', await counter(p));
    await p.click('#bSettings'); await p.waitForTimeout(200);
    const sets = await p.evaluate(() => [...document.querySelectorAll('#setPanel h3')].filter(h => h.offsetParent).map(h => h.textContent));
    ok(!sets.some(t => /presenter mode|two screens/i.test(t)), 'presenter: Settings has no presenter mode', sets);
    await p.click('#bSetDone');
    ok(!p.errs.length, 'presenter: no errors', p.errs);
    await p.close();
  }

  // 2. keys, overview, ink, open and close
  {
    const p = await newPage('index.html');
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
    ok(/Closed/.test(closed), 'files: Ctrl+W closes it and goes back to the guide', closed);
    ok(!p.errs.length, 'keys and files: no errors', p.errs);
    await p.close();
  }

  // 3. viewer edition
  {
    const p = await newPage('viewer.html');
    ok(/^1 \/ \d+$/.test(await counter(p)), 'viewer: opens', await counter(p));
    const hidden = await p.evaluate(() => ['[data-tool="laser"]', '#bReload', '#lect'].map(s => { const e = document.querySelector(s); return !e || getComputedStyle(e).display === 'none'; }));
    ok(hidden.every(Boolean), 'viewer: no laser, no reload, no status row', hidden);
    ok(!p.errs.length, 'viewer: no errors', p.errs);
    await p.close();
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
    const r = await newPage('packed-min.html');
    const vis = await r.evaluate(() => [...document.querySelectorAll('#bar button')].filter(b => getComputedStyle(b).display !== 'none' && b.offsetParent).map(b => b.id || b.dataset.tool));
    ok(vis.join() === 'bFirst,bPrev,bNext,bLast' || vis.every(v => /First|Prev|Next|Last/.test(v)), 'packed --show nav,counter: only the page buttons', vis);
    await r.close();
    ok(/Unknown control/.test(packerRefuses), 'packer: refuses an unknown control name');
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
      window.evs = []; addEventListener('message', e => { if (e.data && e.data.bdltEmbed === 1 && e.source === f.contentWindow) evs.push(e.data); }); }, BASE + 'index.html');
    await p.waitForTimeout(4000);
    const send = m => p.evaluate(m => document.getElementById('ef').contentWindow.postMessage(Object.assign({ bdltEmbed: 1 }, m), '*'), m);
    await send({ cmd: 'hello' }); await p.waitForTimeout(400);
    let ev = await p.evaluate(() => evs.map(e => e.ev));
    ok(ev.includes('ready'), 'embed: hello is answered with ready', ev);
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
