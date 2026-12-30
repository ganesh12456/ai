// Git Internals Visual Kit: 100% procedural Canvas components for .git/objects,
// SHA-1 hashing pipelines, 3-zone flow, live Commit DAGs, 41-byte ref pointers,
// HEAD symbolic refs, code/conflict editors, and flying compressed packets.

const OBJ_COL = {
  blob: COL.green,
  tree: COL.blue,
  commit: COL.orange,
  ref: COL.purple,
  head: COL.yellow,
  remote: COL.cyan,
};

// Draw a Git internals object card (BLOB / TREE / COMMIT)
function objCard(x, y, w, h, kind, sha, rows = [], o = {}) {
  const col = o.color || OBJ_COL[kind] || COL.blue;
  const alpha = o.alpha ?? 1;
  const dashed = o.orphan ? [8, 6] : null;
  c.save();
  c.globalAlpha *= alpha;
  box(x, y, w, h, {
    fill: o.fill || '#12182d',
    stroke: col,
    r: 16,
    lw: o.glow ? 3.5 : 2.5,
    glow: o.glow ? col : null,
    dash: dashed,
  });
  // Header strip
  c.save();
  rr(x + 2, y + 2, w - 4, 44, [14, 14, 0, 0]);
  c.fillStyle = hexA(col, 0.18);
  c.fill();
  c.restore();

  // Kind badge
  const tag = kind.toUpperCase();
  const tw0 = tw(tag, 'h', 19) + 22;
  box(x + 12, y + 10, tw0, 28, { fill: col, stroke: null, r: 8 });
  txt(tag, x + 12 + tw0 / 2, y + 25, { kind: 'h', size: 18, color: '#0d1120', align: 'center' });

  // SHA-1 hash
  if (sha) {
    txt(sha, x + w - 14, y + 25, { kind: 'm', size: 22, w: 700, color: col, align: 'right' });
  }

  // Body rows
  const lh = o.lh || 32;
  const sz = o.size || 21;
  rows.forEach((row, i) => {
    const ry = y + 66 + i * lh;
    if (ry > y + h - 10) return;
    if (typeof row === 'string') {
      txt(row, x + 16, ry, { kind: 'm', size: sz, w: 500, color: '#d8e0f5', maxW: w - 32 });
    } else {
      const kW = txt(row.k + ' ', x + 16, ry, { kind: 'm', size: sz, w: 700, color: row.kc || COL.mute });
      txt(row.v, x + 16 + kW, ry, { kind: 'm', size: sz, w: 600, color: row.vc || COL.txt, maxW: w - 36 - kW });
    }
  });
  c.restore();
}

// Smooth flying packet along a curved arc (0 <= p <= 1)
function packetFly(x1, y1, x2, y2, p, label, color = COL.green, o = {}) {
  if (p <= 0.001 || p >= 0.999) return;
  const t = eio(clamp(p));
  const arc = o.arc ?? -80;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + arc;
  const qx = (u) => (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
  const qy = (u) => (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;

  // Fading comet trail
  c.save();
  for (let i = 1; i <= 8; i++) {
    const u = Math.max(0, t - i * 0.028);
    c.fillStyle = hexA(color, (1 - i / 9) * 0.45);
    c.beginPath();
    c.arc(qx(u), qy(u), 9 - i * 0.8, 0, Math.PI * 2);
    c.fill();
  }
  const px = qx(t), py = qy(t);
  const w = Math.max(130, tw(label, 'm', 22, 700) + 34);
  box(px - w / 2, py - 24, w, 48, { fill: '#0d1120', stroke: color, lw: 3, r: 24, glow: color });
  txt(label, px, py + 1, { kind: 'm', size: 22, w: 700, color, align: 'center' });
  c.restore();
}

// Live animated SHA-1 + zlib hashing pipeline
function shaPipeline(x, y, w, h, pHeader, pHash, pZlib, fileName, headerStr, shaFull, timeSec) {
  box(x, y, w, h, { fill: '#101528', stroke: COL.line, r: 20, lw: 2 });
  txt('INTERNAL PIPELINE  ·  HOW GIT STORES A FILE', x + 26, y + 34, { kind: 'h', size: 21, color: COL.mute });

  const cy = y + h * 0.56;
  // Step 1: Raw bytes + Header
  const x1 = x + 36, w1 = 270;
  box(x1, cy - 68, w1, 136, { fill: '#161d35', stroke: COL.blue, r: 14, lw: 2.5 });
  txt(fileName, x1 + w1 / 2, cy - 36, { kind: 'm', size: 24, w: 700, color: COL.blue, align: 'center' });
  txt('def route(ticket):', x1 + 18, cy + 4, { kind: 'm', size: 19, color: '#b7c2df' });
  txt('  return "billing"', x1 + 18, cy + 32, { kind: 'm', size: 19, color: '#b7c2df' });

  if (pHeader > 0.01) {
    pop(pHeader, x1 + w1 / 2, cy - 92, () => {
      box(x1 + 10, cy - 114, w1 - 20, 40, { fill: hexA(COL.yellow, 0.16), stroke: COL.yellow, r: 10, lw: 2 });
      txt(headerStr, x1 + w1 / 2, cy - 93, { kind: 'm', size: 20, w: 700, color: COL.yellow, align: 'center' });
    });
  }

  // Arrow 1 -> 2
  const x2 = x1 + w1 + 88, w2 = 240;
  arrow(x1 + w1 + 10, cy, x2 - 12, cy, pHash, { color: COL.yellow, lw: 4, head: 16 });

  // Step 2: SHA-1 Hasher with spinning gear
  pop(Math.max(0.15, pHash), x2 + w2 / 2, cy, () => {
    box(x2, cy - 72, w2, 144, { fill: '#181e38', stroke: pHash > 0.2 ? COL.yellow : COL.line, r: 16, lw: 3, glow: pHash > 0.5 ? COL.yellow : null });
    gear(x2 + 54, cy, 24, 8, timeSec * (pHash > 0.2 ? 2.4 : 0.3), COL.yellow);
    txt('SHA-1', x2 + 150, cy - 22, { kind: 'hb', size: 30, color: COL.yellow, align: 'center' });
    txt('160-bit digest', x2 + 150, cy + 16, { kind: 'm', size: 18, color: COL.mute, align: 'center' });
    txt('40 hex chars', x2 + 150, cy + 42, { kind: 'm', size: 18, color: COL.mute, align: 'center' });
  });

  // Arrow 2 -> 3
  const x3 = x2 + w2 + 88, w3 = w - (x3 - x) - 36;
  arrow(x2 + w2 + 10, cy, x3 - 12, cy, pZlib, { color: COL.green, lw: 4, head: 16 });

  // Step 3: Compressed object path in .git/objects/aa/bbbb...
  if (pZlib > 0.01) {
    pop(pZlib, x3 + w3 / 2, cy, () => {
      box(x3, cy - 78, w3, 156, { fill: '#122229', stroke: COL.green, r: 16, lw: 3, glow: COL.green });
      txt('zlib deflate  →  .git/objects/', x3 + 22, cy - 46, { kind: 'm', size: 20, w: 700, color: COL.green });
      // Split folder (first 2 hex) + filename (rest)
      const dir = shaFull.slice(0, 2);
      const rest = shaFull.slice(2, 16) + '…';
      box(x3 + 22, cy - 16, 62, 46, { fill: hexA(COL.yellow, 0.22), stroke: COL.yellow, r: 8, lw: 2 });
      txt(dir, x3 + 53, cy + 8, { kind: 'm', size: 26, w: 700, color: COL.yellow, align: 'center' });
      txt('/', x3 + 96, cy + 8, { kind: 'm', size: 28, w: 700, color: COL.mute, align: 'center' });
      box(x3 + 110, cy - 16, w3 - 134, 46, { fill: hexA(COL.green, 0.16), stroke: COL.green, r: 8, lw: 2 });
      txt(rest, x3 + 124, cy + 8, { kind: 'm', size: 24, w: 700, color: COL.txt });
      txt('dir = first 2 hex  ·  immutable key-value file', x3 + 22, cy + 52, { size: 19, color: COL.mute });
    });
  }
}

// Animated Commit DAG Node
function commitNode(x, y, label, sha, color = COL.orange, o = {}) {
  const r = o.r || 36;
  const p = o.p ?? 1;
  if (p <= 0.01) return;
  pop(p, x, y, () => {
    c.save();
    if (o.orphan) c.globalAlpha *= 0.48;
    if (o.glow) {
      c.shadowColor = color;
      c.shadowBlur = 26;
    }
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = o.fill || '#141a30';
    c.fill();
    c.shadowBlur = 0;
    if (o.orphan) c.setLineDash([7, 5]);
    c.lineWidth = o.lw || 4.5;
    c.strokeStyle = color;
    c.stroke();
    c.setLineDash([]);
    txt(label, x, y + 1, { kind: 'hb', size: r * 0.72, color: o.orphan ? COL.mute : COL.txt, align: 'center' });
    if (sha) {
      const sw = Math.max(88, tw(sha, 'm', 19, 700) + 18);
      box(x - sw / 2, y + r + 10, sw, 28, { fill: '#0d1120', stroke: hexA(color, 0.6), r: 8, lw: 1.5 });
      txt(sha, x, y + r + 25, { kind: 'm', size: 19, w: 700, color, align: 'center' });
    }
    if (o.sub) {
      txt(o.sub, x, y + r + (sha ? 54 : 26), { size: 19, color: COL.mute, align: 'center' });
    }
    c.restore();
  });
}

// Parent pointer arrow from child (x1,y1) -> parent (x2,y2), stopping cleanly at circle rims
function dagEdge(x1, y1, x2, y2, p = 1, o = {}) {
  if (p <= 0.01) return;
  const r = o.r || 38;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const sx = x1 + Math.cos(ang) * r;
  const sy = y1 + Math.sin(ang) * r;
  const ex = x2 - Math.cos(ang) * (r + 4);
  const ey = y2 - Math.sin(ang) * (r + 4);
  arrow(sx, sy, ex, ey, clamp(p), {
    color: o.color || COL.mute,
    lw: o.lw || 4,
    head: o.head || 14,
    dash: o.dash,
  });
}

// Curved parent arrow (great for merge commits with 2 parents)
function dagCurve(x1, y1, cx, cy, x2, y2, p = 1, o = {}) {
  if (p <= 0.01) return;
  const t = clamp(p);
  const col = o.color || COL.mute;
  c.save();
  c.strokeStyle = col;
  c.lineWidth = o.lw || 4;
  c.lineCap = 'round';
  if (o.dash) c.setLineDash(o.dash);
  c.beginPath();
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const u = (i / steps) * t;
    const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2;
    const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.stroke();
  c.setLineDash([]);
  // Arrowhead at tip
  const u1 = t, u0 = Math.max(0, t - 0.04);
  const px1 = (1 - u1) * (1 - u1) * x1 + 2 * (1 - u1) * u1 * cx + u1 * u1 * x2;
  const py1 = (1 - u1) * (1 - u1) * y1 + 2 * (1 - u1) * u1 * cy + u1 * u1 * y2;
  const px0 = (1 - u0) * (1 - u0) * x1 + 2 * (1 - u0) * u0 * cx + u0 * u0 * x2;
  const py0 = (1 - u0) * (1 - u0) * y1 + 2 * (1 - u0) * u0 * cy + u0 * u0 * y2;
  const a = Math.atan2(py1 - py0, px1 - px0), head = o.head || 14;
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(px1, py1);
  c.lineTo(px1 - Math.cos(a - 0.45) * head, py1 - Math.sin(a - 0.45) * head);
  c.lineTo(px1 - Math.cos(a + 0.45) * head, py1 - Math.sin(a + 0.45) * head);
  c.closePath();
  c.fill();
  c.restore();
}

// 41-byte Branch Ref Tag + pointer arrow to a commit
function refTag(x, y, name, color, targetX, targetY, o = {}) {
  const p = o.p ?? 1;
  if (p <= 0.01) return;
  const w = Math.max(120, tw(name, 'm', 22, 700) + (o.bytes ? 72 : 34));
  const h = 44;
  pop(p, x, y, () => {
    if (targetX != null && targetY != null) {
      let sx = x, sy = y;
      if (Math.abs(targetX - x) > Math.abs(targetY - y)) {
        sx = targetX > x ? x + w / 2 + 2 : x - w / 2 - 2;
      } else {
        sy = targetY > y ? y + h / 2 + 2 : y - h / 2 - 2;
      }
      arrow(sx, sy, targetX, targetY, 1, { color, lw: 3.5, head: 12 });
    }
    box(x - w / 2, y - h / 2, w, h, {
      fill: hexA(color, 0.16),
      stroke: color,
      r: 12,
      lw: o.active ? 3.5 : 2.5,
      glow: o.active ? color : null,
    });
    if (o.bytes) {
      txt(name, x - w / 2 + 16, y + 1, { kind: 'm', size: 22, w: 700, color });
      box(x + w / 2 - 54, y - 13, 44, 26, { fill: color, stroke: null, r: 6 });
      txt('41B', x + w / 2 - 32, y + 1, { kind: 'm', size: 15, w: 800, color: '#0d1120', align: 'center' });
    } else {
      txt(name, x, y + 1, { kind: 'm', size: 22, w: 700, color, align: 'center' });
    }
  });
}

// Golden HEAD symbolic ref badge + pointer arrow
function headTag(x, y, targetX, targetY, o = {}) {
  const p = o.p ?? 1;
  if (p <= 0.01) return;
  const w = 112, h = 42;
  pop(p, x, y, () => {
    if (targetX != null && targetY != null) {
      let sx = x, sy = y;
      if (Math.abs(targetX - x) > Math.abs(targetY - y)) {
        sx = targetX > x ? x + w / 2 + 2 : x - w / 2 - 2;
      } else {
        sy = targetY > y ? y + h / 2 + 2 : y - h / 2 - 2;
      }
      arrow(sx, sy, targetX, targetY, 1, { color: COL.yellow, lw: 3.5, head: 13 });
    }
    box(x - w / 2, y - h / 2, w, h, { fill: COL.yellow, stroke: '#fff3bf', r: 12, lw: 2, glow: COL.yellow });
    txt('HEAD', x, y + 1, { kind: 'hb', size: 22, color: '#0d1120', align: 'center' });
  });
}

// Tiny .git internal file inspector (shows exact 41-byte ref or HEAD text)
function refFileBox(x, y, w, h, filePath, contentLines, badgeText, color = COL.purple) {
  box(x, y, w, h, { fill: '#11172b', stroke: color, r: 16, lw: 2.5 });
  c.save();
  rr(x + 2, y + 2, w - 4, 42, [14, 14, 0, 0]);
  c.fillStyle = hexA(color, 0.16);
  c.fill();
  c.restore();
  txt(filePath, x + 16, y + 24, { kind: 'm', size: 20, w: 700, color, maxW: w - 120 });
  if (badgeText) {
    const bw = tw(badgeText, 'm', 17, 700) + 20;
    box(x + w - bw - 12, y + 9, bw, 26, { fill: color, stroke: null, r: 7 });
    txt(badgeText, x + w - bw / 2 - 12, y + 23, { kind: 'm', size: 16, w: 800, color: '#0d1120', align: 'center' });
  }
  contentLines.forEach((ln, i) => {
    txt(ln, x + 18, y + 68 + i * 32, { kind: 'm', size: 22, w: 600, color: COL.txt, maxW: w - 36 });
  });
}

// Three-Zone column panel (Working Tree / .git/index / .git/objects)
function zoneBox(x, y, w, h, title, sub, color, o = {}) {
  box(x, y, w, h, {
    fill: o.active ? '#161e38' : '#11162a',
    stroke: o.active ? color : hexA(color, 0.55),
    r: 20,
    lw: o.active ? 3.5 : 2,
    glow: o.active ? color : null,
  });
  c.save();
  rr(x + 2, y + 2, w - 4, 72, [18, 18, 0, 0]);
  c.fillStyle = hexA(color, 0.15);
  c.fill();
  c.restore();
  txt(title, x + w / 2, y + 28, { kind: 'h', size: 26, color, align: 'center' });
  txt(sub, x + w / 2, y + 56, { kind: 'm', size: 18, color: COL.mute, align: 'center' });
}

// Mini code editor with optional diff / conflict highlights
// lines: [{n, s, hl?: 'add'|'del'|'conflict'|'head'|'feat'|'warn'}]
function codeBox(x, y, w, h, filename, lines, o = {}) {
  const col = o.color || COL.blue;
  box(x, y, w, h, { fill: '#0f1426', stroke: col, r: 16, lw: 2.5 });
  c.save();
  rr(x + 2, y + 2, w - 4, 42, [14, 14, 0, 0]);
  c.fillStyle = '#18203a';
  c.fill();
  c.restore();
  ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((cc, i) => {
    c.fillStyle = cc;
    c.beginPath();
    c.arc(x + 22 + i * 20, y + 23, 6, 0, Math.PI * 2);
    c.fill();
  });
  txt(filename, x + 84, y + 24, { kind: 'm', size: 21, w: 700, color: col });

  const lh = o.lh || 34;
  const sz = o.size || 21;
  lines.forEach((ln, i) => {
    const ry = y + 66 + i * lh;
    if (ry > y + h - 12) return;
    if (ln.hl) {
      const bg =
        ln.hl === 'add' ? 'rgba(61,220,151,0.18)' :
        ln.hl === 'del' ? 'rgba(255,92,122,0.18)' :
        ln.hl === 'head' ? 'rgba(90,169,255,0.20)' :
        ln.hl === 'feat' ? 'rgba(199,146,234,0.20)' :
        'rgba(255,212,59,0.20)';
      box(x + 8, ry - lh / 2 + 2, w - 16, lh - 4, { fill: bg, stroke: null, r: 6 });
    }
    if (ln.n != null) {
      txt(String(ln.n), x + 28, ry, { kind: 'm', size: sz - 2, color: '#536085', align: 'right' });
    }
    const tc =
      ln.hl === 'add' ? COL.green :
      ln.hl === 'del' ? COL.red :
      ln.hl === 'conflict' ? COL.yellow :
      ln.hl === 'head' ? COL.blue :
      ln.hl === 'feat' ? COL.purple :
      '#dce4fa';
    txt(ln.s, x + (ln.n != null ? 44 : 18), ry, { kind: 'm', size: sz, w: 600, color: tc, maxW: w - 58 });
  });
}

// Git branch icon for chapter cards
function gitBranchIcon(x, y, s, color) {
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = s * 0.11;
  c.lineCap = 'round';
  // Main trunk
  c.beginPath();
  c.moveTo(x - s * 0.35, y - s * 0.55);
  c.lineTo(x - s * 0.35, y + s * 0.55);
  c.stroke();
  // Branch curve
  c.beginPath();
  c.moveTo(x - s * 0.35, y + s * 0.2);
  c.bezierCurveTo(x - s * 0.35, y - s * 0.1, x + s * 0.35, y + s * 0.1, x + s * 0.35, y - s * 0.25);
  c.stroke();
  // Three nodes
  [[-0.35, -0.55], [-0.35, 0.55], [0.35, -0.25]].forEach(([dx, dy]) => {
    c.beginPath();
    c.arc(x + dx * s, y + dy * s, s * 0.18, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#0d1120';
    c.beginPath();
    c.arc(x + dx * s, y + dy * s, s * 0.08, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = color;
  });
  c.restore();
}
