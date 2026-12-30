// Engine: canvas, drawing kit, camera + auto beats, captions, mascot, chapter cards, OP capture API.
const W = 1920, H = 1080;
const cv = document.getElementById('cv'); cv.width = W; cv.height = H;
const c = cv.getContext('2d');
const COL = { bg: '#0d1120', panel: '#161c2f', panel2: '#1d2440', line: '#2c3558', txt: '#eef1f8', mute: '#8a93ad',
  green: '#3ddc97', yellow: '#ffd43b', blue: '#5aa9ff', purple: '#c792ea', orange: '#ff8a4c', red: '#ff5c7a', cyan: '#4fd6e8', pink: '#ff9cac' };
const TL = window.TL;
const CUE = TL.cues;
const cueT = (n) => { if (!(n in CUE)) throw new Error('unknown cue ' + n); return CUE[n]; };
const GAP = 2.0;
const SCENES = {};       // filled by scenes.js
const ORDER = TL.scenes.map((s) => s.id);

// ---------- text ----------
function font(kind, size, w = 600) {
  if (kind === 'h') return `${size}px InterX, "Segoe UI", sans-serif`;
  if (kind === 'hb') return `${size}px InterB, "Segoe UI", sans-serif`;
  if (kind === 'm') return `${w} ${size}px Consolas, "Cascadia Mono", monospace`;
  return `${w} ${size}px "Segoe UI", sans-serif`;
}
function txt(s, x, y, o = {}) {
  const { size = 32, kind = 'ui', w = 600, color = COL.txt, align = 'left', base = 'middle', alpha = 1, maxW } = o;
  c.save(); c.globalAlpha *= alpha; c.font = font(kind, size, w); c.fillStyle = color; c.textAlign = align; c.textBaseline = base;
  if (maxW) { const m = c.measureText(s).width; if (m > maxW) { const f = maxW / m; c.translate(x, y); c.scale(f, 1); c.fillText(s, 0, 0); c.restore(); return maxW; } }
  c.fillText(s, x, y); const m = c.measureText(s).width; c.restore(); return m;
}
function tw(s, kind = 'ui', size = 32, w = 600) { c.save(); c.font = font(kind, size, w); const m = c.measureText(s).width; c.restore(); return m; }

// ---------- shapes ----------
function rr(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function box(x, y, w, h, o = {}) {
  const { fill = COL.panel, stroke = COL.line, r = 18, lw = 2, glow, alpha = 1, dash } = o;
  c.save(); c.globalAlpha *= alpha;
  if (glow) { c.shadowColor = glow; c.shadowBlur = 30; }
  rr(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); }
  c.shadowBlur = 0;
  if (stroke) { if (dash) c.setLineDash(dash); c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(); }
  c.restore();
}
function pop(p, cx, cy, fn) {
  if (p <= 0.001) return;
  c.save(); c.globalAlpha *= clamp(p * 1.8); c.translate(cx, cy); c.scale(Math.max(0, p), Math.max(0, p)); c.translate(-cx, -cy); fn(); c.restore();
}
function slide(p, dx, dy, fn) {
  if (p <= 0.001) return;
  c.save(); c.globalAlpha *= clamp(p * 1.5); c.translate((1 - p) * dx, (1 - p) * dy); fn(); c.restore();
}
function fade(a, fn) { if (a <= 0.001) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); }
function arrow(x1, y1, x2, y2, p = 1, o = {}) {
  const { color = COL.mute, lw = 4, head = 16, dash } = o;
  if (p <= 0) return;
  const x = lerp(x1, x2, clamp(p)), y = lerp(y1, y2, clamp(p)), a = Math.atan2(y2 - y1, x2 - x1);
  c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw; c.lineCap = 'round';
  if (dash) c.setLineDash(dash);
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x - Math.cos(a) * head * .6, y - Math.sin(a) * head * .6); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(a - .45) * head, y - Math.sin(a - .45) * head); c.lineTo(x - Math.cos(a + .45) * head, y - Math.sin(a + .45) * head); c.closePath(); c.fill();
  c.restore();
}
function line(x1, y1, x2, y2, o = {}) {
  const { color = COL.line, lw = 3, dash } = o; c.save(); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round'; if (dash) c.setLineDash(dash);
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
}
function chip(s, x, y, o = {}) {      // centred pill
  const { color = COL.blue, size = 26, fill, tcolor, kind = 'ui', w = 700, pad = 18, h = size * 1.7 } = o;
  const wd = tw(s, kind, size, w) + pad * 2;
  box(x - wd / 2, y - h / 2, wd, h, { fill: fill || hexA(color, .16), stroke: color, r: h / 2, lw: 2 });
  txt(s, x, y + 1, { size, kind, w, color: tcolor || color, align: 'center' });
  return wd;
}
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function badge(x, y, ok, p, r = 34) {
  pop(p, x, y, () => {
    c.save(); c.fillStyle = ok ? COL.green : COL.red; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.strokeStyle = '#0d1120'; c.lineWidth = r * .22; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (ok) { c.moveTo(x - r * .42, y + r * .02); c.lineTo(x - r * .1, y + r * .34); c.lineTo(x + r * .45, y - r * .32); }
    else { c.moveTo(x - r * .35, y - r * .35); c.lineTo(x + r * .35, y + r * .35); c.moveTo(x + r * .35, y - r * .35); c.lineTo(x - r * .35, y + r * .35); }
    c.stroke(); c.restore();
  });
}
function win(x, y, w, h, title, o = {}) {   // window chrome
  const { color = COL.line, fill = '#11162a' } = o;
  box(x, y, w, h, { fill, stroke: color, r: 16, lw: 2 });
  c.save(); rr(x, y, w, 44, [16, 16, 0, 0]); c.fillStyle = '#1b2238'; c.fill(); c.restore();
  ['#ff5f57', '#febc2e', '#28c840'].forEach((cc, i) => { c.fillStyle = cc; c.beginPath(); c.arc(x + 24 + i * 22, y + 22, 7, 0, 7); c.fill(); });
  if (title) txt(title, x + w / 2, y + 23, { size: 20, color: COL.mute, align: 'center', kind: 'm', w: 400 });
}
function ticket(x, y, w, h, o = {}) {
  const { id = '#1042', text = 'I was charged twice', tag = 'billing', color = COL.orange, size = 34 } = o;
  box(x, y, w, h, { fill: '#f6f3ea', stroke: null, r: 16 });
  c.save(); rr(x, y, 14, h, [16, 0, 0, 16]); c.fillStyle = color; c.fill(); c.restore();
  txt('TICKET ' + id, x + 36, y + h * .26, { size: size * .55, color: '#7b7f8e', w: 800 });
  txt('"' + text + '"', x + 36, y + h * .55, { size, color: '#1b1f2e', w: 700, maxW: w - 60 });
  if (tag) { c.save(); c.font = font('ui', size * .5, 700); const tw2 = c.measureText(tag).width + 24; c.restore();
    box(x + 36, y + h * .74, tw2, size * .8, { fill: hexA(color, .2), stroke: null, r: 8 }); txt(tag, x + 48, y + h * .74 + size * .4, { size: size * .5, color, w: 800 }); }
}
function folderIcon(x, y, s, color) {
  c.save(); c.fillStyle = color; rr(x - s * .5, y - s * .36, s * .42, s * .2, 5); c.fill(); rr(x - s * .5, y - s * .26, s, s * .64, 8); c.fill(); c.restore();
}
function fileIcon(x, y, s, color) {
  c.save(); c.fillStyle = '#e9ecf5'; c.beginPath(); c.moveTo(x - s * .36, y - s * .48); c.lineTo(x + s * .16, y - s * .48); c.lineTo(x + s * .36, y - s * .28); c.lineTo(x + s * .36, y + s * .48); c.lineTo(x - s * .36, y + s * .48); c.closePath(); c.fill();
  c.fillStyle = color; for (let i = 0; i < 3; i++) c.fillRect(x - s * .22, y - s * .12 + i * s * .17, s * (i === 2 ? .3 : .44), s * .07); c.restore();
}
function icon(kind, x, y, r, color) {
  c.save();
  c.fillStyle = hexA(color, .14); c.strokeStyle = color; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = color; c.fillStyle = color; c.lineWidth = r * .09; c.lineCap = 'round'; c.lineJoin = 'round';
  const s = r * .5;
  if (kind === 'term') { c.strokeRect(x - s * 1.1, y - s * .8, s * 2.2, s * 1.6); c.beginPath(); c.moveTo(x - s * .7, y - s * .35); c.lineTo(x - s * .25, y); c.lineTo(x - s * .7, y + s * .35); c.stroke(); c.beginPath(); c.moveTo(x, y + s * .4); c.lineTo(x + s * .6, y + s * .4); c.stroke(); }
  if (kind === 'py') { c.fillStyle = '#4b8bbe'; rr(x - s * .95, y - s * .95, s * 1.15, s * 1.15, s * .35); c.fill(); c.fillStyle = '#ffd43b'; rr(x - s * .2, y - s * .2, s * 1.15, s * 1.15, s * .35); c.fill();
    c.fillStyle = '#0d1120'; c.beginPath(); c.arc(x - s * .6, y - s * .6, s * .13, 0, 7); c.arc(x + s * .6, y + s * .6, s * .13, 0, 7); c.fill(); }
  if (kind === 'db') { for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x, y - s * .7 + i * s * .7, s * .9, s * .3, 0, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(x - s * .9, y - s * .7); c.lineTo(x - s * .9, y + s * .7); c.moveTo(x + s * .9, y - s * .7); c.lineTo(x + s * .9, y + s * .7); c.stroke(); }
  if (kind === 'http') { c.beginPath(); c.arc(x, y, s, 0, 7); c.stroke(); c.beginPath(); c.ellipse(x, y, s * .45, s, 0, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.stroke(); }
  if (kind === 'git') { c.beginPath(); c.moveTo(x - s * .5, y - s * .8); c.lineTo(x - s * .5, y + s * .8); c.moveTo(x - s * .5, y + s * .2); c.quadraticCurveTo(x + s * .55, y + s * .2, x + s * .55, y - s * .4); c.stroke();
    [[-.5, -.8], [-.5, .8], [.55, -.45]].forEach(([a, b]) => { c.beginPath(); c.arc(x + a * s, y + b * s, s * .26, 0, 7); c.fillStyle = '#0d1120'; c.fill(); c.stroke(); }); }
  c.restore();
}

// ---------- code with syntax colours ----------
const SYN = { com: '#6b7394', str: '#a5e075', num: '#f78c6c', kw: '#c792ea', self: '#ff9cac', dec: '#ffcb6b', call: '#82aaff', id: '#e6e9f5', p: '#89ddff', key: '#82aaff', cmd: '#82aaff', flag: '#ffcb6b', pipe: '#ff5370', out: '#a6accd', prompt: '#3ddc97', head: '#ffcb6b' };
function tokens(s, lang) {
  const out = [], push = (t, k) => out.push([t, k]);
  if (lang === 'sh') {
    if (!s.startsWith('$')) { push(s, s.startsWith('#') ? 'com' : 'out'); return out; }
    push('$ ', 'prompt'); let first = true;
    for (const m of s.slice(2).matchAll(/("[^"]*")|(\|)|(-{1,2}[\w-]+)|(#.*$)|(\S+)|(\s+)/g)) {
      if (m[1]) push(m[0], 'str'); else if (m[2]) { push(m[0], 'pipe'); first = true; } else if (m[3]) push(m[0], 'flag'); else if (m[4]) push(m[0], 'com');
      else if (m[5]) { push(m[0], first ? 'cmd' : 'id'); first = false; } else push(m[0], 'id');
    } return out;
  }
  const re = {
    py: /(#.*$)|("[^"]*"|'[^']*')|(\b\d+(?:\.\d+)?\b)|(\b(?:def|class|return|if|else|in|import|from|as|True|False|None|and|or|not|assert|for|with|print)\b)|(\bself\b)|(@\w+)|([A-Za-z_]\w*(?=\())|([A-Za-z_]\w*)|(\s+)|(.)/g,
    sql: /(--.*$)|('[^']*')|(\b\d+\b)|(\b(?:SELECT|FROM|WHERE|GROUP|BY|ORDER|LIMIT|JOIN|LEFT|INNER|ON|AS|COUNT|AND|DESC|NULL)\b)|(\b_\b)|(@\w+)|(\b_\b)|([A-Za-z_][\w.]*)|(\s+)|(.)/g,
    json: /(#.*$)|("[^"]*"(?=\s*:))|("[^"]*")|(-?\b\d+(?:\.\d+)?\b)|(\b(?:true|false|null|True|False|None)\b)|(\s+)|(.)/g,
    toml: /(#.*$)|(\[[^\]]*\](?=\s*$))|("[^"]*")|(\b\d+(?:\.\d+)*\b)|([\w-]+(?=\s*=))|(\s+)|(.)/g,
  };
  if (lang === 'http') {
    if (/^(GET|POST|PUT|PATCH|DELETE)\b/.test(s)) { const i = s.indexOf(' '); push(s.slice(0, i), 'head'); push(s.slice(i), 'id'); return out; }
    if (/^HTTP\//.test(s)) { push(s, 'num'); return out; }
    const h = s.match(/^([\w-]+):(.*)$/); if (h && !s.trim().startsWith('{') && !s.trim().startsWith('"')) { push(h[1] + ':', 'key'); push(h[2], 'str'); return out; }
    lang = 'json';
  }
  const r = re[lang] || re.py;
  for (const m of s.matchAll(r)) {
    const t = m[0];
    if (lang === 'json') { if (m[1]) push(t, 'com'); else if (m[2]) push(t, 'key'); else if (m[3]) push(t, 'str'); else if (m[4]) push(t, 'num'); else if (m[5]) push(t, 'kw'); else if (m[6]) push(t, 'id'); else push(t, 'p'); continue; }
    if (lang === 'toml') { if (m[1]) push(t, 'com'); else if (m[2]) push(t, 'dec'); else if (m[3]) push(t, 'str'); else if (m[4]) push(t, 'num'); else if (m[5]) push(t, 'key'); else if (m[6]) push(t, 'id'); else push(t, 'p'); continue; }
    if (m[1]) push(t, 'com'); else if (m[2]) push(t, 'str'); else if (m[3]) push(t, 'num'); else if (m[4]) push(t, 'kw'); else if (m[5]) push(t, 'self');
    else if (m[6]) push(t, 'dec'); else if (m[7]) push(t, 'call'); else if (m[8]) push(t, 'id'); else if (m[9]) push(t, 'id'); else push(t, 'p');
  }
  return out;
}
// lines: array of string | {s, cue}. returns geometry for marks.
function code(k, x, y, lines, o = {}) {
  const { size = 30, lh = size * 1.55, lang = 'py', dimOthers = null } = o;
  c.save(); c.font = font('m', size, 500); const cw = c.measureText('M').width; c.restore();
  const g = { x, y, size, lh, cw, lines: lines.map((l) => typeof l === 'string' ? l : l.s) };
  lines.forEach((l, i) => {
    const s = typeof l === 'string' ? l : l.s, cue = typeof l === 'string' ? null : l.cue;
    const dl = (typeof l === 'string' ? 0 : l.d) || 0;
    let p = 1; if (cue) { if (!k.on(cue) || k.since(cue) < dl) return; p = eout((k.since(cue) - dl) / .45); }
    const ly = y + i * lh + lh / 2;
    c.save(); c.globalAlpha *= p * (dimOthers && !dimOthers.includes(i) ? .35 : 1); c.translate((1 - p) * -30, 0);
    c.font = font('m', size, 500); c.textBaseline = 'middle'; let cx = x;
    for (const [t, kk] of tokens(s, lang)) { c.fillStyle = SYN[kk] || SYN.id; c.fillText(t, cx, ly); cx += cw * t.length; }
    c.restore();
  });
  return g;
}
function span(g, li, sub, occ = 0) {
  const s = g.lines[li]; let i = -1; for (let n = 0; n <= occ; n++) i = s.indexOf(sub, i + 1);
  if (i < 0) i = 0;
  return { x: g.x + i * g.cw - 6, y: g.y + li * g.lh + 2, w: sub.length * g.cw + 12, h: g.lh - 4 };
}
function mark(r, p, color, label, pos = 'below', lsize = 24) {
  if (p <= 0.001) return;
  c.save(); c.globalAlpha *= clamp(p * 1.6);
  const gr = 1 + (1 - Math.min(p, 1.2)) * .3;
  c.translate(r.x + r.w / 2, r.y + r.h / 2); c.scale(gr, gr); c.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
  box(r.x, r.y, r.w, r.h, { fill: hexA(color, .18), stroke: color, r: 8, lw: 3 });
  c.restore();
  if (label) {
    const ly = pos === 'below' ? r.y + r.h + 34 : pos === 'above' ? r.y - 34 : r.y + r.h / 2;
    const lx = pos === 'right' ? r.x + r.w + 20 + tw(label, 'ui', lsize, 800) / 2 + 18 : r.x + r.w / 2;
    pop(p, lx, ly, () => chip(label, lx, ly, { color, size: lsize, fill: '#0d1120' }));
  }
}
function terminalLines(k, x, y, lines, o = {}) { return code(k, x, y, lines, { ...o, lang: 'sh' }); }

// ---------- camera & beats ----------
const NUDGES = [];  // {t}
const BEATS = [];
function buildBeats() {
  TL.scenes.forEach((s, si) => {
    const sc = SCENES[s.id]; if (!sc) return;
    const pts = [s.start, ...Object.entries(CUE).filter(([n, t]) => t >= s.start - .1 && t <= s.end + .1).map(([n, t]) => t)];
    (sc.extraBeats || []).forEach((b) => pts.push(typeof b === 'number' ? b : cueT(b[0]) + b[1]));
    (sc.cam || []).forEach(([n]) => pts.push(cueT(n)));
    pts.sort((a, b) => a - b); pts.push(si + 1 < TL.scenes.length ? TL.scenes[si + 1].start - GAP : TL.duration);
    const uniq = pts.filter((t, i) => i === 0 || t - pts[i - 1] > .05);
    for (let i = 0; i < uniq.length; i++) {
      BEATS.push(uniq[i]);
      if (i + 1 < uniq.length) { const g = uniq[i + 1] - uniq[i]; if (g > 1.8) { const n = Math.ceil(g / 1.55); for (let j = 1; j < n; j++) { const t = uniq[i] + g * j / n; NUDGES.push(t); BEATS.push(t); } } }
    }
    if (si > 0) BEATS.push(s.start - GAP + .2, s.start - GAP + 1.1);
  });
  BEATS.sort((a, b) => a - b); NUDGES.sort((a, b) => a - b);
}
function camAt(t, sid) {
  if (!window.MOVING_CAMERA) return { z: 1, x: 0, y: 0 };   // camera locked: content never shifts
  const sc = SCENES[sid], s0 = TL.scenes.find((s) => s.id === sid).start;
  let v = { z: 1, x: 0, y: 0 };
  for (const [n, tv] of (sc.cam || [])) { const kt = cueT(n); if (t < kt) break; const f = softBack((t - kt) / 1.1); v = { z: lerp(v.z, tv.z ?? 1, f), x: lerp(v.x, tv.x ?? 0, f), y: lerp(v.y, tv.y ?? 0, f) }; }
  // nudges inside this scene: alternate small push-in / pull-back + drift
  let m = 1, dx = 0, idx = 0;
  for (const nt of NUDGES) { if (nt < s0) continue; if (nt > t) break; idx++; const f = softBack((t - nt) / .9);
    const tm = 1 + (idx % 2 ? .022 : 0), tdx = ((idx % 3) - 1) * 12; m = lerp(m, tm, f); dx = lerp(dx, tdx, f); }
  return { z: v.z * m, x: v.x + dx, y: v.y };
}

// ---------- background ----------
function background(t, color) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f1426'); g.addColorStop(1, '#0a0d19'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const gx = W * .5 + Math.sin(t * .13) * 500, gy = H * .45 + Math.cos(t * .11) * 200;
  const rg = c.createRadialGradient(gx, gy, 0, gx, gy, 900); rg.addColorStop(0, hexA(color, .10)); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(140,155,200,.10)'; const off = (t * 9) % 48;
  for (let x = -48; x < W + 48; x += 48) for (let y = -48; y < H + 48; y += 48) c.fillRect(x + off, y + off * .5, 2.2, 2.2);
}

// ---------- captions ----------
const PHRASES = [];
(function () {
  let cur = [];
  TL.words.forEach((w, i) => {
    const prev = cur[cur.length - 1];
    if (prev && (prev.sc !== w.sc || cur.length >= 9 || (prev.br && cur.length >= 3) || w.s - prev.e > .5)) { PHRASES.push(cur); cur = []; }
    cur.push(w);
  });
  if (cur.length) PHRASES.push(cur);
})();
function captions(t, color) {
  let ph = null;
  for (let i = 0; i < PHRASES.length; i++) { const p = PHRASES[i], nx = PHRASES[i + 1]; if (t >= p[0].s - .08 && t < Math.min(p[p.length - 1].e + .4, nx ? nx[0].s - .08 : 1e9)) { ph = p; break; } }
  if (!ph) return;
  const size = 34; c.save(); c.font = font('ui', size, 700);
  const parts = ph.map((w) => w.w), sp = c.measureText(' ').width, ws = parts.map((p) => c.measureText(p).width);
  const total = ws.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
  const x0 = W / 2 - total / 2, y = 1012;
  const ap = popIn(t, ph[0].s - .08, .5);
  c.globalAlpha = clamp(ap * 1.6);
  box(x0 - 26, y - 30, total + 52, 60, { fill: 'rgba(8,10,20,.78)', stroke: null, r: 14 });
  let x = x0; c.textBaseline = 'middle';
  ph.forEach((w, i) => { const on = t >= w.s - .03 && t < w.e + .08, past = t >= w.e;
    c.fillStyle = on ? color : past ? '#ffffff' : 'rgba(255,255,255,.62)'; c.fillText(parts[i], x, y + 1); x += ws[i] + sp; });
  c.restore();
}

// ---------- mascot "Bit" ----------
const MOODS = [];
function moodAt(t) { let m = 'idle', mt = -9; for (const [mt2, e] of MOODS) { if (mt2 > t) break; m = e; mt = mt2; } return [m, mt]; }
function mascot(t, color) {
  const [mood, mt] = moodAt(t), x = 1812, y0 = 952;
  let bt = mt; for (const nt of NUDGES) { if (nt > t) break; if (nt > bt) bt = nt; }   // beats now bounce the mascot, not the layout
  const b = popIn(t, bt, .6), squash = bt > 0 ? (1 - clamp(b)) * .18 : 0;
  const y = y0 + Math.sin(t * 2.1) * 5;
  c.save(); c.translate(x, y); c.scale(1 + squash, 1 - squash);
  // antenna
  c.strokeStyle = '#c8d1ee'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -52); c.lineTo(0, -74); c.stroke();
  c.fillStyle = color; c.shadowColor = color; c.shadowBlur = 18 + 8 * Math.sin(t * 4); c.beginPath(); c.arc(0, -80, 9, 0, 7); c.fill(); c.shadowBlur = 0;
  // head
  c.fillStyle = '#dfe6ff'; rr(-66, -54, 132, 104, 30); c.fill();
  c.fillStyle = '#151b31'; rr(-54, -42, 108, 74, 20); c.fill();
  // eyes
  const blink = (hash(Math.floor(t / 3.3)) > .2 && (t % 3.3) < .12) ? .12 : 1;
  c.fillStyle = color; c.strokeStyle = color; c.lineWidth = 6; c.lineCap = 'round';
  let ex = 0, ey = 0; if (mood === 'think') { ex = 6; ey = -6; }
  if (mood === 'happy') { [-22, 22].forEach((dx) => { c.beginPath(); c.arc(dx, -2, 10, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }); }
  else if (mood === 'oops') { [-22, 22].forEach((dx) => { c.beginPath(); c.moveTo(dx - 8, -14); c.lineTo(dx + 8, -2); c.moveTo(dx + 8, -14); c.lineTo(dx - 8, -2); c.stroke(); }); }
  else { const r = mood === 'wow' ? 12 : 9; [-22, 22].forEach((dx) => { c.beginPath(); c.ellipse(dx + ex, -8 + ey, r, r * 1.15 * blink, 0, 0, 7); c.fill(); }); }
  // mouth
  c.beginPath();
  if (mood === 'wow') { c.arc(0, 16, 7, 0, 7); c.stroke(); }
  else if (mood === 'think') { c.moveTo(-10, 18); c.lineTo(12, 14); c.stroke(); }
  else if (mood === 'oops') { c.moveTo(-14, 18); c.quadraticCurveTo(-7, 12, 0, 18); c.quadraticCurveTo(7, 24, 14, 18); c.stroke(); }
  else { const r = mood === 'happy' ? 14 : 10; c.arc(0, 10, r, .15 * Math.PI, .85 * Math.PI); c.stroke(); }
  // cheeks for happy
  if (mood === 'happy') { c.fillStyle = 'rgba(255,120,150,.5)'; c.beginPath(); c.arc(-36, 12, 6, 0, 7); c.arc(36, 12, 6, 0, 7); c.fill(); }
  c.restore();
  if (mood === 'think') { const p = popIn(t, mt, .6); pop(p, x - 92, y - 70, () => { box(x - 130, y - 96, 76, 48, { fill: '#dfe6ff', stroke: null, r: 24 }); [0, 1, 2].forEach((i) => { c.fillStyle = '#151b31'; c.beginPath(); c.arc(x - 112 + i * 19, y - 72, 5, 0, 7); c.fill(); }); }); }
}

// ---------- frame ----------
let CUR_K = null;
function makeK(t, sid) {
  const k = {
    t, sid,
    c: cueT,
    on: (n) => t >= cueT(n),
    since: (n) => t - cueT(n),
    p: (n, d = .7, delay = 0) => popIn(t, cueT(n) + delay, d),
    e: (n, d = .8, delay = 0) => eout((t - cueT(n) - delay) / d),
    io: (n, d = 1, delay = 0) => eio((t - cueT(n) - delay) / d),
    phase: (a, b, fn) => {
      if (t < cueT(a) - .02) return;
      const out = b ? eout((t - cueT(b)) / .45) : 0; if (out >= 1) return;
      c.save(); c.globalAlpha *= 1 - out; fn(); c.restore();
    },
  };
  return k;
}
function sceneIndexAt(t) {
  let i = 0; TL.scenes.forEach((s, j) => { if (t >= s.start - GAP + .45) i = j; }); return i;
}
function chapterCard(t) {
  for (let i = 1; i < TL.scenes.length; i++) {
    const s = TL.scenes[i], g0 = s.start - GAP; if (t < g0 || t > s.start + .6) continue;
    const meta = SCENES[s.id].meta;
    const inn = eio((t - g0) / .45), out = eio((t - s.start + .05) / .55);
    const x = W * (1 - inn) - W * out;
    c.save(); c.translate(x, 0);
    c.fillStyle = '#0b0f1d'; c.fillRect(0, 0, W, H);
    c.fillStyle = meta.color; c.fillRect(0, 0, 18, H);
    const p = popIn(t, g0 + .25, .7), p2 = popIn(t, g0 + .5, .7);
    pop(p, 520, 540, () => { icon(meta.icon, 520, 540, 150, meta.color); });
    pop(p, 760, 420, () => txt('PART ' + meta.num + ' / ' + String(TL.scenes.length - 1).padStart(2, '0'), 760, 420, { kind: 'hb', size: 64, color: meta.color }));
    slide(p2, 80, 0, () => { txt(meta.title, 760, 530, { kind: 'hb', size: 104 }); txt(meta.sub, 764, 630, { size: 40, color: COL.mute, w: 600 }); });
    c.restore();
  }
}
function progressBar(t) {
  const y = H - 6, total = TL.duration; c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, y, W, 6);
  TL.scenes.forEach((s) => { const meta = SCENES[s.id].meta; const x0 = s.start / total * W, x1 = s.end / total * W;
    c.fillStyle = hexA(meta.color, .35); c.fillRect(x0, y, x1 - x0 - 3, 6);
    if (t > s.start) { c.fillStyle = meta.color; c.fillRect(x0, y, Math.min(x1, t / total * W) - x0, 6); } });
}
function draw(t) {
  const si = sceneIndexAt(t), s = TL.scenes[si], sc = SCENES[s.id], meta = sc.meta;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  background(t, meta.color);
  const cam = camAt(t, s.id);
  c.save(); c.translate(W / 2, H / 2); c.scale(cam.z, cam.z); c.translate(-W / 2 - cam.x, -H / 2 - cam.y);
  const k = makeK(t, s.id); CUR_K = k;
  sc.draw(k);
  c.restore();
  // HUD
  if (s.id !== 'intro') {
    const tp = clamp((t - (s.start - GAP + .8)) * 2);
    fade(tp, () => { c.fillStyle = meta.color; c.beginPath(); c.arc(60, 54, 9, 0, 7); c.fill(); txt('PART ' + meta.num + '  ·  ' + meta.title.toUpperCase(), 82, 55, { kind: 'h', size: 24, color: COL.mute }); });
  }
  captions(t, meta.color);
  mascot(t, meta.color);
  chapterCard(t);
  progressBar(t);
}

// ---------- capture API ----------
window.OP = {
  ready: false, bootError: null,
  duration: () => TL.duration,
  shots: () => TL.scenes.map((s) => ({ id: s.id, at: s.start, end: s.end, note: SCENES[s.id].meta.title })),
  captions: () => PHRASES.map((p) => ({ s: p[0].s, e: p[p.length - 1].e, text: p.map((w) => w.w).join(' ') })),
  draw: (t) => { draw(t); return true; },
  frame: (t, q) => { draw(t); return cv.toDataURL('image/jpeg', q); },
  beats: () => BEATS,
  cues: () => Object.entries(CUE).map(([n, t]) => ({ n, t })),
};
async function boot() {
  try {
    await Promise.all([document.fonts.load('40px InterX'), document.fonts.load('40px InterB'), document.fonts.load('30px Consolas')]);
    TL.scenes.forEach((s) => { if (!SCENES[s.id]) throw new Error('no scene ' + s.id); (SCENES[s.id].mood || []).forEach(([n, e]) => MOODS.push([cueT(n), e])); });
    MOODS.sort((a, b) => a[0] - b[0]);
    buildBeats();
    draw(0); OP.ready = true;
    if (!location.search.includes('capture')) {   // live preview with audio
      const au = new Audio('data/mix.wav'); let t0 = null;
      document.body.onclick = () => { if (au.paused) { au.play(); } else au.pause(); };
      const loop = () => { draw(au.currentTime || 0); requestAnimationFrame(loop); }; loop();
    }
  } catch (e) { OP.bootError = e.stack || String(e); console.error(e); }
}
