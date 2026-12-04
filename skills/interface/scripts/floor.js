// floor.js  the floor in SKILL.md measured on the rendered page | one function expression, no page changes
// run: shot.mjs step `floor` or `floor:<minText>,<minTarget>` | anywhere else evaluate `(<this file>)(14, 44)`
// returns counts + up to 12 worst offenders per list | hit areas grown by a pseudo-element and focus rings are not seen, check those by hand
(minText = 14, minTarget = 44) => {
  const CAP = 12;
  const label = (el) => {
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((c) => '.' + c).join('') : '';
    const txt = (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28);
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + cls + (txt ? ` "${txt}"` : '');
  };
  const shown = (el) => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'; };
  // visually hidden text: the 1px clipped box a skip link sits in until focused
  const clipped = (el) => { for (let n = el; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n), r = n.getBoundingClientRect(); if (/absolute|fixed/.test(s.position) && ((r.width <= 1.5 && r.height <= 1.5) || s.clipPath === 'inset(50%)')) return true; } return false; };
  const off = (el) => !!el.closest(':disabled,[aria-disabled=true]');
  const list = (items) => ({ n: items.length, worst: items.slice(0, CAP) });
  const round = (n) => Math.round(n * 10) / 10;

  // horizontal scroll
  const vw = document.documentElement.clientWidth;
  const over = Math.max(0, document.documentElement.scrollWidth - vw);
  const culprits = over ? [...document.body.querySelectorAll('*')].filter(shown)
    .map((el) => [el, el.getBoundingClientRect().right - vw]).filter(([, d]) => d > 1)
    .sort((a, b) => b[1] - a[1]).slice(0, 5).map(([el, d]) => ({ el: label(el), past: round(d) })) : [];

  // interactive elements: size and accessible name
  const controls = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=switch],[tabindex]:not([tabindex="-1"]),[onclick]')]
    .filter((el) => shown(el) && !el.disabled);
  const small = [], unnamed = [], ghost = []; let inline = 0, hiddenControls = 0;
  for (const el of controls) {
    let r = el.getBoundingClientRect();
    const lab = el.labels && el.labels[0];
    if (lab) { const l = lab.getBoundingClientRect(); if (l.width * l.height > r.width * r.height) r = l; }
    const inText = el.tagName === 'A' && getComputedStyle(el).display === 'inline'
      && [...el.parentNode.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (el.tabIndex >= 0 && el.closest('[aria-hidden=true]') && !el.closest('[inert]')) ghost.push(label(el));
    if (clipped(el) && !lab) hiddenControls++;
    else if (inText) inline++;
    else if (Math.min(r.width, r.height) < minTarget - 0.5) small.push({ el: label(el), w: round(r.width), h: round(r.height) });
    const by = (el.getAttribute('aria-labelledby') || '').split(/\s+/).map((i) => document.getElementById(i)?.textContent || '').join('');
    const name = el.getAttribute('aria-label') || by || lab?.textContent || el.querySelector?.('img[alt]')?.alt || el.title
      || el.textContent || (/^(submit|button|reset)$/.test(el.type) ? el.value : '');
    if (!name || !name.trim()) unnamed.push(label(el));
  }
  small.sort((a, b) => Math.min(a.w, a.h) - Math.min(b.w, b.h));

  // text size and contrast, one entry per element that owns text
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true }); const seen = new Map();
  const rgba = (c) => { if (!seen.has(c)) { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; seen.set(c, [d[0], d[1], d[2], d[3] / 255]); } return seen.get(c); };
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const blend = (top, under) => { const a = top[3] + under[3] * (1 - top[3]); return a ? [...top.slice(0, 3).map((v, i) => (v * top[3] + under[i] * under[3] * (1 - top[3])) / a), a] : [0, 0, 0, 0]; };
  // ratio of a colour to what is behind it, as painted: backgrounds and opacity of every ancestor | null when an image shows through
  const contrast = (fill, from) => {
    let ink = fill, bg = [0, 0, 0, 0];
    for (let n = from; n && n.nodeType === 1; n = n.parentElement) {
      const s = getComputedStyle(n), o = +s.opacity;
      if (s.backgroundImage !== 'none' && bg[3] < 1) return null;
      const c = rgba(s.backgroundColor);
      ink = blend(ink, c); bg = blend(bg, c);
      if (o < 1) { ink = [...ink.slice(0, 3), ink[3] * o]; bg = [...bg.slice(0, 3), bg[3] * o]; }
    }
    const white = [255, 255, 255, 1], a = lum(blend(ink, white).slice(0, 3)), b = lum(blend(bg, white).slice(0, 3));
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  };
  const tiny = [], faint = []; let painted = 0, unknownBg = 0, hiddenText = 0; const owners = new Set();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement;
    if (n.textContent.trim().length < 2 || owners.has(el) || !shown(el) || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) continue;
    owners.add(el);
    if (clipped(el) || !el.checkVisibility({ opacityProperty: true })) { hiddenText++; continue; }
    const s = getComputedStyle(el), px = parseFloat(s.fontSize);
    if (px < minText - 0.05) tiny.push({ el: label(el), px: round(px) });
    const fill = rgba(s.webkitTextFillColor || s.color);
    if (fill[3] === 0) { painted++; continue; }
    if (off(el)) continue;
    const ratio = contrast(fill, el);
    if (ratio === null) { unknownBg++; continue; }
    const big = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
    if (ratio < (big ? 3 : 4.5) - 0.01) faint.push({ el: label(el), ratio: round(ratio), need: big ? 3 : 4.5 });
  }
  // fields: 16px on a phone or iOS zooms the page, placeholder 4.5:1, edge 3:1 by border or fill
  const zoom = [], edges = []; let edgeSkipped = 0;
  for (const el of document.querySelectorAll('input:not([type=hidden],[type=checkbox],[type=radio],[type=range],[type=color],[type=file],[type=submit],[type=button],[type=reset],[type=image]),select,textarea')) {
    if (!shown(el) || clipped(el) || off(el) || !el.checkVisibility({ opacityProperty: true })) continue;
    const s = getComputedStyle(el), px = parseFloat(s.fontSize);
    if (innerWidth <= 760 && px < 15.95) zoom.push({ el: label(el), px: round(px) });
    if (el.placeholder && !el.value) {
      const p = getComputedStyle(el, '::placeholder'), c = rgba(p.color), r = contrast([...c.slice(0, 3), c[3] * +p.opacity], el);
      if (r === null) unknownBg++; else if (r < 4.49) faint.push({ el: label(el) + ' ::placeholder', ratio: round(r), need: 4.5 });
    }
    if (s.boxShadow !== 'none' || s.backgroundImage !== 'none' && s.appearance !== 'none') { edgeSkipped++; continue; }
    const sides = ['Top', 'Right', 'Bottom', 'Left'].filter((d) => parseFloat(s[`border${d}Width`]) > 0 && s[`border${d}Style`] !== 'none').map((d) => s[`border${d}Color`]);
    const marks = [...sides, s.backgroundColor].map((c) => contrast(rgba(c), el.parentElement));
    if (marks.includes(null)) edgeSkipped++; else if (Math.max(...marks) < 2.99) edges.push({ el: label(el), ratio: round(Math.max(...marks)), need: 3 });
  }
  const levels = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(shown);
  const skips = levels.filter((h, i) => i && +h.tagName[1] > +levels[i - 1].tagName[1] + 1).map(label);
  tiny.sort((a, b) => a.px - b.px); faint.sort((a, b) => a.ratio - b.ratio);

  const structure = { h1: document.querySelectorAll('h1').length, main: document.querySelectorAll('main,[role=main]').length, lang: document.documentElement.lang || null, viewportMeta: !!document.querySelector('meta[name=viewport]') };
  const noAlt = [...document.querySelectorAll('img:not([alt])')].filter(shown).map(label);
  return {
    viewport: [innerWidth, innerHeight], floor: { minText, minTarget },
    pass: !over && structure.h1 === 1 && structure.main >= 1 && !!structure.lang && !small.length && !tiny.length && !unnamed.length && !noAlt.length && !faint.length && !ghost.length && !zoom.length && !edges.length && !skips.length,
    overflow: { px: over, culprits }, structure,
    targets: { ...list(small), controls: controls.length, inlineLinksSkipped: inline, hiddenSkipped: hiddenControls },
    text: list(tiny), names: list(unnamed), images: list(noAlt), ariaHiddenFocus: list(ghost), headingSkips: list(skips),
    inputZoom: list(zoom), inputEdges: { ...list(edges), skipped: edgeSkipped },
    contrast: { ...list(faint), paintedTextSkipped: painted, imageBackdropSkipped: unknownBg, hiddenSkipped: hiddenText },
  };
}
