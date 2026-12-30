// Scene kit: tables, gears, devices, swapping cards, mark windows.
function mw(k, cue, next, d = .6) { if (!k.on(cue)) return 0; const p = k.p(cue, d); return next ? p * (1 - k.e(next, .3)) : p; }
function swap(k, entries, cx, cy) {
  let ai = -1; entries.forEach(([n], i) => { if (k.on(n)) ai = i; });
  if (ai < 0) return;
  if (ai > 0) { const f = k.e(entries[ai][0], .3); if (f < 1) fade(1 - f, () => entries[ai - 1][1]()); }
  const p = k.p(entries[ai][0], .7, .12);
  pop(p, cx, cy, () => entries[ai][1]());
}
function table(x, y, cols, rows, o = {}) {
  const { rh = 60, hh = 56, size = 26, color = COL.blue, colAlpha = () => 1, rowAlpha = () => 1, rowFill = () => null, title } = o;
  const widths = cols.map((cc) => cc[1]), w = widths.reduce((a, b) => a + b, 0), h = hh + rows.length * rh;
  const colX = []; let ax = x; widths.forEach((wd) => { colX.push(ax); ax += wd; });
  box(x, y, w, h, { fill: COL.panel, stroke: o.glow ? color : COL.line, lw: o.glow ? 3 : 2, r: 14, glow: o.glow ? color : null });
  c.save(); rr(x, y, w, hh, [14, 14, 0, 0]); c.fillStyle = hexA(color, .18); c.fill(); c.restore();
  cols.forEach(([name], j) => fade(colAlpha(j), () => txt(name, colX[j] + 18, y + hh / 2, { size: size * .78, color, w: 800, kind: 'ui' })));
  rows.forEach((r, i) => {
    const ry = y + hh + i * rh;
    const f = rowFill(i); if (f) box(x + 3, ry + 3, w - 6, rh - 6, { fill: f, stroke: null, r: 8 });
    if (i) line(x + 10, ry, x + w - 10, ry, { color: 'rgba(255,255,255,.06)', lw: 1 });
    fade(rowAlpha(i), () => r.forEach((cell, j) => fade(colAlpha(j), () => {
      const s = String(cell); const isNull = s === 'NULL';
      txt(s, colX[j] + 18, ry + rh / 2, { size, kind: 'm', w: 500, color: isNull ? COL.pink : COL.txt, maxW: widths[j] - 26 });
    })));
  });
  if (title) chip(title, x + tw(title, 'ui', 24, 800) / 2 + 22, y - 30, { color, size: 24, fill: '#0d1120' });
  return { x, y, w, h, colX, widths, rowY: (i) => y + hh + i * rh, rh, hh };
}
function gear(x, y, r, n, a, color) {
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = color; c.beginPath();
  for (let i = 0; i < n * 2; i++) { const rad = i % 2 ? r : r * 1.22, an = i / (n * 2) * Math.PI * 2; c.lineTo(Math.cos(an - .12) * rad, Math.sin(an - .12) * rad); c.lineTo(Math.cos(an + .12) * rad, Math.sin(an + .12) * rad); }
  c.closePath(); c.fill(); c.fillStyle = '#161c2f'; c.beginPath(); c.arc(0, 0, r * .38, 0, 7); c.fill(); c.restore();
}
function laptop(x, y, s, color) {
  box(x - 150 * s, y - 110 * s, 300 * s, 190 * s, { fill: '#1b2238', stroke: color, r: 14 * s, lw: 4 });
  box(x - 132 * s, y - 94 * s, 264 * s, 156 * s, { fill: '#0d1120', stroke: null, r: 8 * s });
  c.save(); c.fillStyle = color; c.beginPath(); c.moveTo(x - 190 * s, y + 92 * s); c.lineTo(x + 190 * s, y + 92 * s); c.lineTo(x + 160 * s, y + 80 * s); c.lineTo(x - 160 * s, y + 80 * s); c.closePath(); c.fill(); c.restore();
  for (let i = 0; i < 4; i++) c.fillStyle = hexA(color, .7), c.fillRect(x - 110 * s, y - 70 * s + i * 30 * s, (i % 2 ? 140 : 200) * s, 12 * s);
}
function server(x, y, s, color, t) {
  for (let i = 0; i < 3; i++) {
    const yy = y - 120 * s + i * 86 * s;
    box(x - 120 * s, yy, 240 * s, 72 * s, { fill: '#1b2238', stroke: color, r: 10 * s, lw: 3 });
    [0, 1].forEach((j) => { c.fillStyle = (Math.floor(t * 3 + i + j * 2) % 3) ? COL.green : '#2a5a45'; c.beginPath(); c.arc(x + 70 * s + j * 24 * s, yy + 36 * s, 7 * s, 0, 7); c.fill(); });
    c.fillStyle = hexA(color, .5); c.fillRect(x - 96 * s, yy + 30 * s, 110 * s, 10 * s);
  }
}
function envelope(x, y, s, color, label) {
  box(x - 70 * s, y - 46 * s, 140 * s, 92 * s, { fill: '#f6f3ea', stroke: null, r: 8 * s });
  c.save(); c.strokeStyle = color; c.lineWidth = 5 * s; c.beginPath(); c.moveTo(x - 66 * s, y - 40 * s); c.lineTo(x, y + 6 * s); c.lineTo(x + 66 * s, y - 40 * s); c.stroke(); c.restore();
  if (label) chip(label, x, y - 84 * s, { color, size: 24, fill: '#0d1120' });
}
function promptLine(x, y, size, path, cmd, chars, cursor) {
  c.save(); c.font = font('m', size, 600); c.textBaseline = 'middle'; let cx = x;
  const seg = [['pitan@laptop', COL.green], [':', COL.txt], [path, COL.blue], ['$ ', COL.txt], [cmd.slice(0, chars), '#ffffff']];
  for (const [s, col] of seg) { c.fillStyle = col; c.fillText(s, cx, y); cx += c.measureText(s).width; }
  if (cursor) { c.fillStyle = COL.green; c.fillRect(cx + 2, y - size * .55, size * .55, size * 1.1); }
  c.restore(); return cx;
}
const typed = (k, cue, s, d = 0, cps = 22) => k.on(cue) ? Math.min(s.length, Math.floor(Math.max(0, k.since(cue) - d) * cps)) : 0;
function stamp(s, x, y, p, color = COL.red, rot = -.12) {
  pop(p, x, y, () => { c.save(); c.translate(x, y); c.rotate(rot); const w = tw(s, 'hb', 44) + 50;
    box(-w / 2, -40, w, 80, { fill: hexA(color, .12), stroke: color, lw: 5, r: 10 }); txt(s, 0, 2, { kind: 'hb', size: 44, color, align: 'center' }); c.restore(); });
}
function dim(a) { fade(a, () => { c.fillStyle = 'rgba(6,8,16,.78)'; c.fillRect(-200, -200, W + 400, H + 400); }); }
