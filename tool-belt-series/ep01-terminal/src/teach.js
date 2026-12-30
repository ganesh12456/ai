// Teaching kit: type-along terminal, question banner, idea / mistake cards, pictograms.
const BLINK = (k) => Math.floor(k.t * 2.2) % 2 === 0;

// ---------- type-along terminal ----------
// steps: [{cue, d, cmd, out:[str|{s,c}], path, newPath, hl, clear}]  (in cue order)
function termSession(k, x, y, w, h, steps, o = {}) {
  const { size = 28, lh = size * 1.62, title = 'Git Bash', path0 = '~/support-ai', full = false } = o;
  win(x, y, w, h, title);
  const started = steps.filter((s) => k.on(s.cue) && k.since(s.cue) >= (s.d || 0));
  const lines = []; let path = path0;
  started.forEach((s, i) => {
    const latest = i === started.length - 1, st = k.since(s.cue) - (s.d || 0);
    if (s.clear) lines.length = 0;
    const ch = latest ? Math.min(s.cmd.length, Math.floor(st * 16)) : s.cmd.length;
    const typed = ch >= s.cmd.length && (!latest || st > s.cmd.length / 16 + .3);
    lines.push({ kind: 'p', path: s.path || path, cmd: s.cmd, ch, typing: !typed });
    if (typed && s.out) s.out.forEach((ln, j) => { if (!s.stream || st - s.cmd.length / 16 - .3 > j * s.stream) lines.push({ kind: 'o', s: typeof ln === 'string' ? ln : ln.s, c: (typeof ln === 'object' && ln.c) || s.oc || '#b8c0d8', hl: s.hl }); });
    if (s.newPath && typed) path = s.newPath;
    if (s.hold && typed) lines.push({ kind: 'hold' });
  });
  const last = lines[lines.length - 1];
  if (!last || (last.kind !== 'hold' && !last.typing)) lines.push({ kind: 'p', path, cmd: '', ch: 0, cursor: true });
  const maxN = Math.floor((h - 64) / lh), vis = lines.filter((l) => l.kind !== 'hold').slice(-maxN);
  c.save(); rr(x + 2, y + 46, w - 4, h - 48, [0, 0, 14, 14]); c.clip();
  vis.forEach((L, i) => {
    const ly = y + 72 + i * lh;
    if (L.kind === 'p') promptPS(x + 28, ly, size, L.path, L.cmd, L.ch, (L.typing || L.cursor) && BLINK(k), full);
    else hlText(L.s, x + 28, ly, size, L.c, L.hl);
  });
  c.restore();
  return { vis, lineY: (i) => y + 72 + i * lh, lh };
}
function promptPS(x, y, size, path, cmd, chars, cursor, full) {
  c.save(); c.font = font('m', size, 600); c.textBaseline = 'middle'; let cx = x;
  const seg = full ? [['pitan@laptop', COL.green], [':', COL.txt], [path, COL.blue], ['$ ', COL.txt]] : [[path, COL.blue], [' $ ', COL.txt]];
  seg.push([cmd.slice(0, chars), '#ffffff']);
  for (const [s, col] of seg) { c.fillStyle = col; c.fillText(s, cx, y); cx += c.measureText(s).width; }
  if (cursor) { c.fillStyle = COL.green; c.fillRect(cx + 2, y - size * .55, size * .55, size * 1.1); }
  c.restore(); return cx;
}
function hlText(s, x, y, size, color, hl) {
  c.save(); c.font = font('m', size, 500); c.textBaseline = 'middle';
  if (!hl || !s.includes(hl)) { c.fillStyle = color; c.fillText(s, x, y); c.restore(); return; }
  let cx = x; s.split(hl).forEach((part, i, arr) => { c.fillStyle = color; c.fillText(part, cx, y); cx += c.measureText(part).width;
    if (i < arr.length - 1) { const wd = c.measureText(hl).width; c.fillStyle = 'rgba(255,212,59,.25)'; c.fillRect(cx - 2, y - size * .6, wd + 4, size * 1.2); c.fillStyle = COL.yellow; c.fillText(hl, cx, y); cx += wd; } });
  c.restore();
}

// ---------- banners & cards ----------
function question(k, cue, s, color, y = 150) {
  if (!k.on(cue)) return; const p = k.p(cue, .8);
  pop(p, 960, y, () => { const w = tw(s, 'h', 46) + 140;
    box(960 - w / 2, y - 46, w, 92, { fill: '#121830', stroke: color, r: 46, lw: 3 });
    c.fillStyle = color; c.beginPath(); c.arc(960 - w / 2 + 46, y, 30, 0, 7); c.fill(); txt('?', 960 - w / 2 + 46, y + 2, { kind: 'hb', size: 40, color: '#0d1120', align: 'center' });
    txt(s, 960 - w / 2 + 96, y + 2, { kind: 'h', size: 46 }); });
}
function idea(x, y, w, h, title, body, color, o = {}) {
  box(x, y, w, h, { fill: COL.panel, stroke: color, r: 22, lw: 3 });
  txt(title, x + 32, y + 50, { kind: 'h', size: o.ts || 34, color });
  (Array.isArray(body) ? body : [body]).forEach((b, i) => txt(b, x + 32, y + 108 + i * 50, { size: o.bs || 30, color: COL.txt, w: 600, maxW: w - 64 }));
}
function mistake(k, cue, x, y, w, bad, badOut, good, why, o = {}) {
  if (!k.on(cue)) return;
  const p = k.p(cue, .8), h = o.h || 380;
  pop(p, x + w / 2, y + h / 2, () => {
    box(x, y, w, h, { fill: '#141a2e', stroke: COL.red, r: 24, lw: 3 });
    c.fillStyle = COL.red; rr(x + 28, y + 26, 250, 50, 25); c.fill(); txt('BEGINNER MISTAKE', x + 153, y + 52, { kind: 'h', size: 22, color: '#1a0710', align: 'center' });
    badge(x + 60, y + 128, false, k.p(cue, .6, .4), 26); txt(bad, x + 104, y + 128, { kind: 'm', size: 30, w: 600 });
    if (badOut) txt(badOut, x + 104, y + 178, { kind: 'm', size: 24, color: COL.red });
    if (k.since(cue) > (o.goodAt || 1.6)) { const q = popIn(k.t, k.c(cue) + (o.goodAt || 1.6), .6);
      badge(x + 60, y + 250, true, q, 26); fade(q, () => { txt(good, x + 104, y + 250, { kind: 'm', size: 30, w: 600, color: COL.green }); if (why) txt(why, x + 104, y + 305, { size: 26, color: COL.mute, maxW: w - 140 }); }); }
  });
}
function quote(k, cue, lines, color) {
  if (!k.on(cue)) return; dim(k.e(cue, .5) * .9);
  pop(k.p(cue, .9), 960, 500, () => { box(260, 290, 1400, 420, { fill: '#121830', stroke: color, r: 30, lw: 4 });
    txt('“', 330, 380, { kind: 'hb', size: 160, color }); lines.forEach(([s, col], i) => txt(s, 960, 440 + i * 90, { kind: 'h', size: 54, color: col || COL.txt, align: 'center' })); });
}
function keycap(x, y, s, w = 150, color = COL.txt, pressed = 0) {
  const dy = pressed * 8;
  box(x - w / 2, y - 50 + 10, w, 100, { fill: '#0b0f1d', stroke: null, r: 18 });
  box(x - w / 2, y - 50 + dy, w, 92, { fill: '#e8ecf6', stroke: '#9aa3bf', r: 18, lw: 3 });
  txt(s, x, y - 4 + dy, { kind: 'h', size: 40, color: '#1a1f33', align: 'center' });
}

// ---------- pictograms ----------
function person(x, y, s, color, o = {}) {
  c.save(); c.fillStyle = color;
  c.beginPath(); c.arc(x, y - 70 * s, 34 * s, 0, 7); c.fill();
  rr(x - 50 * s, y - 28 * s, 100 * s, 110 * s, 40 * s); c.fill();
  if (o.hat) { c.fillStyle = '#ffffff'; rr(x - 32 * s, y - 128 * s, 64 * s, 34 * s, 10 * s); c.fill(); c.beginPath(); c.arc(x - 18 * s, y - 128 * s, 18 * s, 0, 7); c.arc(x + 18 * s, y - 128 * s, 18 * s, 0, 7); c.arc(x, y - 138 * s, 20 * s, 0, 7); c.fill(); }
  c.fillStyle = '#0d1120'; c.beginPath(); c.arc(x - 11 * s, y - 74 * s, 4.5 * s, 0, 7); c.arc(x + 11 * s, y - 74 * s, 4.5 * s, 0, 7); c.fill();
  c.strokeStyle = '#0d1120'; c.lineWidth = 3.5 * s; c.beginPath(); c.arc(x, y - 64 * s, 11 * s, .2 * Math.PI, .8 * Math.PI); c.stroke();
  c.restore();
}
function bubble(x, y, w, h, s, color = '#e8ecf6', tcolor = '#141a2e', size = 28) {
  box(x - w / 2, y - h / 2, w, h, { fill: color, stroke: null, r: 22 });
  c.fillStyle = color; c.beginPath(); c.moveTo(x - 30, y + h / 2 - 2); c.lineTo(x - 50, y + h / 2 + 30); c.lineTo(x - 4, y + h / 2 - 2); c.fill();
  txt(s, x, y + 1, { size, w: 700, color: tcolor, align: 'center', maxW: w - 30 });
}
function phone(x, y, s, color) {
  box(x - 70 * s, y - 130 * s, 140 * s, 260 * s, { fill: '#1b2238', stroke: color, r: 24 * s, lw: 5 });
  box(x - 56 * s, y - 104 * s, 112 * s, 190 * s, { fill: '#0d1120', stroke: null, r: 10 * s });
  c.fillStyle = color; c.beginPath(); c.arc(x, y + 108 * s, 9 * s, 0, 7); c.fill();
  for (let i = 0; i < 4; i++) { c.fillStyle = hexA(color, .7); c.fillRect(x - 40 * s, y - 80 * s + i * 34 * s, (i % 2 ? 60 : 80) * s, 10 * s); }
}
function sticky(x, y, s, lines, color = '#ffe27a', rot = -.04) {
  c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 16; c.fillStyle = color; c.fillRect(-150 * s, -90 * s, 300 * s, 180 * s); c.shadowBlur = 0;
  lines.forEach((l, i) => txt(l, -130 * s, -36 * s + i * 52 * s, { kind: 'm', size: 30 * s, color: '#3a2f00', w: 700 })); c.restore();
}
function door(x, y, num, open, color) {
  box(x - 70, y - 120, 140, 240, { fill: open ? '#ffe9a8' : '#3a2c22', stroke: color, r: 10, lw: 4 });
  if (open) { c.fillStyle = '#6b4f3a'; c.beginPath(); c.moveTo(x - 70, y - 120); c.lineTo(x - 20, y - 100); c.lineTo(x - 20, y + 140); c.lineTo(x - 70, y + 120); c.fill(); }
  else { c.fillStyle = COL.yellow; c.beginPath(); c.arc(x + 40, y, 9, 0, 7); c.fill(); }
  box(x - 50, y - 160, 100, 44, { fill: '#e8ecf6', stroke: null, r: 8 }); txt(String(num), x, y - 137, { kind: 'm', size: 28, w: 800, color: '#141a2e', align: 'center' });
}
function bin(x, y, s, color) {
  c.save(); c.strokeStyle = color; c.lineWidth = 6; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x - 60 * s, y - 60 * s); c.lineTo(x - 48 * s, y + 80 * s); c.lineTo(x + 48 * s, y + 80 * s); c.lineTo(x + 60 * s, y - 60 * s); c.closePath(); c.stroke();
  c.beginPath(); c.moveTo(x - 76 * s, y - 72 * s); c.lineTo(x + 76 * s, y - 72 * s); c.stroke(); c.beginPath(); c.moveTo(x - 22 * s, y - 72 * s); c.lineTo(x - 18 * s, y - 92 * s); c.lineTo(x + 18 * s, y - 92 * s); c.lineTo(x + 22 * s, y - 72 * s); c.stroke();
  for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 24 * s, y - 36 * s); c.lineTo(x + i * 20 * s, y + 56 * s); c.stroke(); }
  c.restore();
}
function appWindow(x, y, w, h, color) {
  win(x, y, w, h, 'an app');
  [['Open', COL.blue], ['Save', COL.green], ['Print', COL.yellow], ['Share', COL.purple]].forEach(([s, col], i) => {
    const bx = x + 40 + (i % 2) * (w / 2 - 20), by = y + 90 + Math.floor(i / 2) * 120;
    box(bx, by, w / 2 - 80, 90, { fill: hexA(col, .2), stroke: col, r: 16, lw: 3 }); txt(s, bx + (w / 2 - 80) / 2, by + 45, { kind: 'h', size: 30, color: col, align: 'center' }); });
}
function treeNode(x, y, name, kind, color, o = {}) {
  if (kind === 'd') folderIcon(x, y, o.s || 46, color); else fileIcon(x, y, o.s || 42, color);
  txt(name, x + (o.s || 46) * .75, y, { kind: 'm', size: o.size || 30, w: 700, color: o.tc || COL.txt });
}
function pin(x, y, color, label) {
  c.save(); c.fillStyle = color; c.shadowColor = color; c.shadowBlur = 20; c.beginPath(); c.arc(x, y - 38, 20, Math.PI, 0); c.lineTo(x, y); c.closePath(); c.fill(); c.restore();
  c.fillStyle = '#0d1120'; c.beginPath(); c.arc(x, y - 38, 7, 0, 7); c.fill();
  if (label) chip(label, x, y - 92, { color, size: 22, fill: '#0d1120' });
}
function numBadge(x, y, n, color, r = 26) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); txt(String(n), x, y + 1, { kind: 'hb', size: r * 1.1, color: '#0d1120', align: 'center' }); }
