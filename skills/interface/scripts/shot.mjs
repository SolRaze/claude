// node shot.mjs <url> <out.png> <w> <h> [steps...]  headless Helium over CDP, one run drives a whole sequence
// steps: a KeyboardEvent key (ArrowDown, Escape, ']') | wait<ms> | js:<expr> prints its value | snap:<file.png> mid-run
//   pad:<index> press + release on a stub standard gamepad | hold:<index>:<ms> | axis:<n>:<value> | index is by position, table in references/console.md
//   floor or floor:<minText>,<minTarget> prints the floor.js audit of the page as it stands, defaults 14 and 44
//   sweep or sweep:<from>,<to> prints what scrolls sideways, every 40px from 320 to 1920 plus 1px either side of each width breakpoint
//     desktop layout at height h, so a viewport meta scale is ignored | check: run it on sweep-check.html
// SHOT_PAD_ID sets the stub's Gamepad.id, for code that picks glyphs by pad family
// out.png is taken after the last step. Background throttling is off, so rAF runs; hidden preview tabs pause it.
import { spawn, execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
try { execSync("pkill -f 'user-data-dir=/tmp/shot/profile'"); await new Promise((r) => setTimeout(r, 500)); } catch {}
const [url, out, W, H, ...keys] = process.argv.slice(2);
const bin = process.env.SHOT_BROWSER || '/Applications/Helium.app/Contents/MacOS/Helium';
const p = spawn(bin, ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=/tmp/shot/profile',
  '--ignore-certificate-errors', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tabs;
for (let i = 0; i < 50; i++) { try { tabs = await (await fetch('http://127.0.0.1:9333/json')).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const wait = {};
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (wait[d.id]) { wait[d.id](d.result); delete wait[d.id]; } });
const cmd = (method, params = {}) => new Promise((r) => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const size = (width, mobile) => cmd('Emulation.setDeviceMetricsOverride', { width, height: +H, deviceScaleFactor: 1, mobile });
await size(+W, +W < 761);
// The stub answers getGamepads only once a pad step has run, so a page with no pad step sees no pad.
const padId = process.env.SHOT_PAD_ID || 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)';
await cmd('Page.enable');
await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
  // CLS as the vitals count it: worst burst, gaps under 1s, 5s at most, shifts within 500ms of input left out
  const cls = window.__cls = { value: 0, worst: [] }; let sum = 0, first = 0, last = 0, els = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) {
    if (e.hadRecentInput) continue;
    if (e.startTime - last > 1000 || e.startTime - first > 5000) { sum = 0; first = e.startTime; els = []; }
    last = e.startTime; sum += e.value;
    for (const { node } of e.sources) if (node && node.nodeType === 1) els.push(node.tagName.toLowerCase() + (node.id ? '#' + node.id : ''));
    if (sum > cls.value) { cls.value = sum; cls.worst = [...new Set(els)].slice(0, 5); }
  } }).observe({ type: 'layout-shift', buffered: true });
  const pad = { id: ${JSON.stringify(padId)}, index: 0, connected: false, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })) };
  const real = navigator.getGamepads.bind(navigator);
  navigator.getGamepads = () => (pad.connected ? [pad, null, null, null] : real());
  const plug = () => { if (pad.connected) return; pad.connected = true; window.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: pad })); };
  window.__pad = {
    button: (i, on) => { plug(); pad.buttons[i] = { pressed: on, touched: on, value: on ? 1 : 0 }; pad.timestamp = performance.now(); },
    axis: (n, v) => { plug(); pad.axes[n] = v; pad.timestamp = performance.now(); },
  };
})()` });
const page = (expression) => cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
await cmd('Page.bringToFront'); await cmd('Page.navigate', { url });
await sleep(3000);
const snap = async (f) => { const { data } = await cmd('Page.captureScreenshot', { format: 'png' }); writeFileSync(f, Buffer.from(data, 'base64')); console.log(f); };
// Runs in the page: every width, in px, a media condition compares against, and how many sheets could not be read.
const breakpoints = () => {
  const found = new Set(); let unread = 0;
  const media = (text) => { for (const [f] of text.matchAll(/\([^()]*width[^()]*\)/g)) for (const [, n, u] of f.matchAll(/([\d.]+)(px|r?em)/g)) found.add(Math.round(n * (u === 'px' ? 1 : 16))); };
  const walk = (rules) => { for (const r of rules) { if (r.media) media(r.media.mediaText); if (r.styleSheet) sheet(r.styleSheet); else if (r.cssRules) walk(r.cssRules); } };
  const sheet = (s) => { media(s.media.mediaText); let rules; try { rules = s.cssRules; } catch { unread++; return; } walk(rules); };
  [...document.styleSheets, ...document.adoptedStyleSheets].forEach(sheet);
  return { found: [...found], unread };
};
// Runs in the page: sideways scroll of the document and of any pane that scrolls the page for it (an app shell hides it from the document).
const sideways = () => {
  const root = document.documentElement, all = [...document.body.querySelectorAll('*')], css = (el) => getComputedStyle(el);
  const name = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + [...el.classList].slice(0, 2).map((c) => '.' + c).join('');
  // own text counts: a nowrap line runs past a box that itself fits
  const right = (el) => Math.max(el.getBoundingClientRect().right, ...(css(el).overflowX === 'visible' ? [...el.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()).map((n) => { const r = document.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().right; }) : []));
  // an absolute box is clipped only from its containing block up, a fixed one scrolls nothing
  const clipped = (el, box) => {
    for (let n = el, skip = false; n && n !== box; n = n.parentElement) {
      const s = css(n);
      if (n !== el && n !== document.body && !(skip && s.position === 'static')) { if (s.overflowX !== 'visible') return true; skip = false; }
      if (s.position === 'fixed') return true;
      if (s.position === 'absolute') skip = true;
    }
    return false;
  };
  const edge = (box) => (box === root ? 0 : box.getBoundingClientRect().left + box.clientLeft) + box.clientWidth;
  const panes = all.filter((el) => /auto|scroll/.test(css(el).overflowY) && css(el).overflowX !== 'hidden' && el.clientWidth >= innerWidth / 2 && el.clientHeight >= innerHeight / 2);
  return [root, ...panes].filter((box) => box.scrollWidth > box.clientWidth).flatMap((box) => {
    const past = all.filter((el) => box.contains(el) && el !== box && el.getClientRects().length && right(el) > edge(box) + 1 && !clipped(el, box));
    const deepest = past.filter((el) => !past.some((o) => o !== el && el.contains(o))).sort((a, b) => right(b) - right(a)).slice(0, 3);
    const pane = box === root ? '' : name(box) + ' > ';
    return deepest.length ? deepest.map((el) => ({ px: Math.round(right(el) - edge(box)), el: pane + name(el) })) : [{ px: box.scrollWidth - box.clientWidth, el: pane + 'no element, look for a pseudo-element' }];
  });
};
for (const k of keys) {
  if (k === 'sweep' || k.startsWith('sweep:')) {
    const [from, to] = k.slice(6).split(','), lo = +from || 320, hi = +to || 1920;
    const { found, unread } = (await page(`(${breakpoints})()`)).result.value;
    const widths = [...new Set([hi, ...Array.from({ length: Math.ceil((hi - lo) / 40) }, (_, i) => lo + i * 40), ...found.flatMap((b) => [b - 1, b, b + 1])])].filter((w) => w >= lo && w <= hi).sort((a, b) => a - b);
    const runs = []; let open = new Map(), bad = 0;
    for (const w of widths) {
      await size(w, false); await sleep(200);
      const hits = (await page(`(${sideways})()`)).result.value, next = new Map();
      if (hits.length) bad++;
      for (const { el, px } of hits) { const run = open.get(el) || { el, a: w, px: 0 }; run.b = w; run.px = Math.max(run.px, px); if (!open.has(el)) runs.push(run); next.set(el, run); }
      open = next;
    }
    await size(+W, +W < 761); await sleep(200);
    console.log(`sweep ${lo} to ${hi}, ${widths.length} widths, breakpoints ${found.sort((a, b) => a - b).join(' ') || 'none'}${unread ? `, ${unread} sheets unreadable` : ''}: ${bad ? `FAIL at ${bad}` : 'pass'}`);
    for (const r of runs) console.log(`  ${r.a === r.b ? r.a : r.a + ' to ' + r.b} | up to ${r.px}px | ${r.el}`);
    continue;
  }
  if (k.startsWith('wait')) { await sleep(+k.slice(4)); continue; }
  if (k.startsWith('snap:')) { await sleep(600); await snap(k.slice(5)); continue; }
  if (k.startsWith('pad:')) { await page(`__pad.button(${+k.slice(4)}, true)`); await sleep(120); await page(`__pad.button(${+k.slice(4)}, false)`); await sleep(250); continue; }
  if (k.startsWith('hold:')) { const [i, ms] = k.slice(5).split(':'); await page(`__pad.button(${+i}, true)`); await sleep(+ms); await page(`__pad.button(${+i}, false)`); await sleep(250); continue; }
  if (k.startsWith('axis:')) { const [n, v] = k.slice(5).split(':'); await page(`__pad.axis(${+n}, ${+v})`); await sleep(250); continue; }
  if (k === 'floor' || k.startsWith('floor:')) {
    const [text, target] = k.slice(6).split(',');
    const src = readFileSync(new URL('./floor.js', import.meta.url), 'utf8');
    const r = (await page(`(${src})(${+text || 14}, ${+target || 44})`)).result.value;
    const cls = (await page('window.__cls')).result.value, shifty = cls.value >= 0.1;
    console.log(`floor ${r.viewport.join('x')} text ${r.floor.minText} target ${r.floor.minTarget}: ${r.pass && !shifty ? 'pass' : 'FAIL'}`);
    console.log(`  overflow ${r.overflow.px}px | h1 ${r.structure.h1} | main ${r.structure.main} | lang ${r.structure.lang} | viewport meta ${r.structure.viewportMeta} | controls ${r.targets.controls} | cls ${cls.value.toFixed(3)}${cls.value ? ' ' + cls.worst.join(' ') : ''}`);
    const lists = { overflow: { n: r.overflow.culprits.length, worst: r.overflow.culprits }, targets: r.targets, text: r.text, names: r.names, images: r.images, contrast: r.contrast, 'aria-hidden but focusable': r.ariaHiddenFocus, 'heading level skipped': r.headingSkips, 'input under 16px on a phone': r.inputZoom, 'input edge': r.inputEdges };
    for (const [name, v] of Object.entries(lists)) if (v.n) { console.log(`  ${name} ${v.n}`); for (const w of v.worst) console.log('    ' + (typeof w === 'string' ? w : JSON.stringify(w))); }
    console.log(`  not judged: ${r.targets.inlineLinksSkipped} inline links | ${r.contrast.paintedTextSkipped} canvas-painted text | ${r.contrast.imageBackdropSkipped} text on an image backdrop | ${r.contrast.hiddenSkipped} hidden text | ${r.targets.hiddenSkipped} hidden controls | ${r.inputEdges.skipped} input edges`);
    continue;
  }
  if (k.startsWith('js:')) { console.log(JSON.stringify((await cmd('Runtime.evaluate', { expression: k.slice(3), awaitPromise: true, returnByValue: true })).result.value)); continue; }
  await cmd('Runtime.evaluate', { expression: `document.dispatchEvent(new KeyboardEvent('keydown',{key:${JSON.stringify(k)},bubbles:true}))` });
  await sleep(250);
}
await sleep(900);
await snap(out);
ws.close(); p.kill();
