// node shot.mjs <url> <out.png> <w> <h> [steps...]  headless Helium over CDP, one run drives a whole sequence
// steps: a KeyboardEvent key (ArrowDown, Escape, ']') | wait<ms> | js:<expr> prints its value | snap:<file.png> mid-run
//   pad:<index> press + release on a stub standard gamepad | hold:<index>:<ms> | axis:<n>:<value> | index is by position, table in references/console.md
//   floor or floor:<minText>,<minTarget> prints the floor.js audit of the page as it stands, defaults 14 and 44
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
await cmd('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: +W < 761 });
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
for (const k of keys) {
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
