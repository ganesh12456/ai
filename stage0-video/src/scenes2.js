// ===================== PYTHON CLASSES =====================
SCENES.classes = {
  meta: { num: '03', title: 'Python classes', sub: 'blueprints and objects', color: '#ffb86b', icon: 'py' },
  cam: [['c1', { z: 1.05 }], ['c2', { z: 1 }], ['c3', { z: 1.02 }], ['c4', { z: 1 }], ['c6', { z: 1.03, x: -40 }], ['c8', { z: 1.03, x: 40 }], ['c9', { z: 1 }], ['c10', { z: 1.02 }]],
  mood: [['c1', 'think'], ['c3', 'happy'], ['c5', 'think'], ['c8', 'happy'], ['c10', 'wow']],
  draw(k) {
    const OR = '#ffb86b';
    // ---- phase A: chips -> blueprint -> objects
    k.phase('c1', 'c4', () => {
      const CH = [['id', 220, 280, COL.blue], ['text', 600, 230, COL.blue], ['category', 300, 650, COL.blue], ['is_urgent()', 640, 640, COL.yellow]];
      const merge = k.io('c1', 1.2, 1.6), bp = k.on('c2') ? k.e('c2', .6) : 0;
      if (k.on('c1') && merge > .02) pop(Math.min(1, merge * 1.4), 440, 470, () => {
        box(190, 250, 500, 440, { fill: bp > 0 ? '#14305a' : COL.panel, stroke: bp > 0 ? '#8fc1ff' : OR, lw: 4, r: 20 });
        if (bp > 0) fade(bp, () => { c.save(); c.beginPath(); c.roundRect(190, 250, 500, 440, 20); c.clip(); c.strokeStyle = 'rgba(143,193,255,.18)'; c.lineWidth = 1; for (let x = 190; x < 690; x += 28) { c.beginPath(); c.moveTo(x, 250); c.lineTo(x, 690); c.stroke(); } for (let y = 250; y < 690; y += 28) { c.beginPath(); c.moveTo(190, y); c.lineTo(690, y); c.stroke(); } c.restore(); });
        txt(bp > .5 ? 'class Ticket' : 'Ticket', 440, 300, { kind: 'm', size: 38, w: 700, align: 'center', color: bp > .5 ? '#cfe4ff' : OR });
        if (bp > 0) fade(bp, () => txt('BLUEPRINT', 440, 730, { kind: 'h', size: 28, color: '#8fc1ff', align: 'center' }));
      });
      CH.forEach(([s, x, y, col], i) => {
        if (!k.on('c1')) return;
        const tx = 440, ty = 380 + i * 80, m = k.io('c1', 1.2, 1.6 + i * .08);
        const xx = lerp(x, tx, m), yy = lerp(y, ty, m);
        pop(k.p('c1', .6, i * .2), xx, yy, () => chip(s, xx, yy, { color: col, size: 30, kind: 'm', w: 600 }));
      });
      if (k.on('c1')) { fade(1 - k.e('c1', .4, 1.4), () => { txt('data', 400, 180, { kind: 'h', size: 28, color: COL.blue, align: 'center' }); txt('function', 800, 560, { kind: 'h', size: 28, color: COL.yellow }); }); }
      if (k.on('c3')) [['#1042', 'charged twice', 'billing', COL.orange], ['#1043', 'reset password', 'account', COL.blue], ['#1044', 'app crashes', 'bug', COL.red]].forEach(([id, t, tag, col], i) => {
        const p = k.p('c3', .7, .2 + i * .4), y = 210 + i * 230;
        arrow(700, 470, 1010, y + 95, k.e('c3', .6, i * .4), { color: '#8fc1ff', lw: 3, dash: [10, 8] });
        pop(p, 1330, y + 95, () => ticket(1030, y, 640, 190, { id, text: t, tag, color: col, size: 34 }));
      });
      if (k.on('c3')) pop(k.p('c3', .7, 1.8), 1350, 905, () => chip('OBJECTS  (instances)', 1350, 905, { color: OR, size: 28, kind: 'h', fill: '#0d1120' }));
    });
    // ---- phase B: __init__, self, attributes, methods
    k.phase('c4', 'c9', () => {
      const L = ['class Ticket:', '    def __init__(self, id, text, category):', '        self.id = id', '        self.text = text', '        self.category = category', '',
        '    def is_urgent(self):', '        return "refund" in self.text', '', { s: 't = Ticket(1044, "refund please", "billing")', cue: 'c4', d: .4 }, { s: 't.is_urgent()   # True', cue: 'c8' }];
      let g; slide(k.e('c4', .7), -80, 0, () => { win(60, 120, 1080, 720, 'ticket.py'); g = code(k, 100, 186, L, { size: 28, lh: 56 }); });
      if (!g) return;
      mark(span(g, 1, '__init__'), mw(k, 'c4', 'c5'), OR); mark(span(g, 9, 'Ticket(1044, "refund please", "billing")'), mw(k, 'c4', 'c5'), OR);
      mark(span(g, 1, 'self'), mw(k, 'c5', 'c6'), COL.pink); [2, 3, 4].forEach((li) => mark(span(g, li, 'self'), mw(k, 'c5', 'c6'), COL.pink));
      [[2, 'self.id'], [3, 'self.text'], [4, 'self.category']].forEach(([li, s]) => mark(span(g, li, s), mw(k, 'c6', 'c7'), COL.blue));
      mark({ ...span(g, 6, 'def is_urgent(self):'), h: g.lh * 2 - 4, w: span(g, 7, 'return "refund" in self.text').x + span(g, 7, 'return "refund" in self.text').w - span(g, 6, 'def').x }, mw(k, 'c7', 'c8'), COL.yellow);
      mark(span(g, 10, 't.is_urgent()'), mw(k, 'c8', null), COL.green);
      // object card
      const OX = 1220, OY = 170;
      pop(k.p('c4', .8, .3), OX + 300, OY + 250, () => {
        box(OX, OY, 600, 520, { fill: COL.panel, stroke: k.on('c5') ? COL.pink : OR, lw: k.on('c5') ? 4 : 2, r: 20 });
        txt('t', OX + 36, OY + 50, { kind: 'm', size: 40, color: COL.pink, w: 700 }); txt('a Ticket object in memory', OX + 90, OY + 52, { size: 26, color: COL.mute });
        [['id', '1044'], ['text', '"refund please"'], ['category', '"billing"']].forEach(([a, v], i) => {
          const y = OY + 140 + i * 80, p = k.p('c4', .6, .8 + i * .4);
          pop(p, OX + 300, y, () => { box(OX + 30, y - 32, 540, 64, { fill: k.on('c6') && !k.on('c7') ? hexA(COL.blue, .22) : COL.panel2, stroke: null, r: 10 });
            txt(a, OX + 56, y, { kind: 'm', size: 28, color: COL.blue }); txt(v, OX + 250, y, { kind: 'm', size: 28, color: COL.green }); });
        });
        if (k.on('c6')) pop(k.p('c6', .6, .3), OX + 470, OY + 100, () => chip('attributes', OX + 470, OY + 98, { color: COL.blue, size: 24, fill: '#0d1120' }));
        if (k.on('c7')) pop(k.p('c7', .7), OX + 300, OY + 420, () => { box(OX + 30, OY + 388, 540, 64, { fill: hexA(COL.yellow, .15), stroke: COL.yellow, r: 10 }); txt('is_urgent()', OX + 56, OY + 420, { kind: 'm', size: 28, color: COL.yellow }); txt('method', OX + 330, OY + 420, { size: 26, color: COL.mute }); });
        if (k.on('c8')) pop(k.p('c8', .7, .5), OX + 500, OY + 420, () => chip('True', OX + 510, OY + 420, { color: COL.green, size: 28, kind: 'm' }));
      });
      if (k.on('c5')) pop(k.p('c5', .7, .3), OX + 300, 770, () => { chip('self  =  this one object', OX + 300, 770, { color: COL.pink, size: 30, kind: 'h' }); });
    });
    // ---- phase C: dataclass + pydantic
    k.phase('c9', null, () => {
      slide(k.e('c9', .7), -60, 0, () => { win(60, 130, 840, 480, 'dataclass'); code(k, 100, 196, ['from dataclasses import dataclass', '', '@dataclass', 'class Ticket:', '    id: int', '    text: str', '    category: str'], { size: 28, lh: 54 }); });
      if (k.on('c9')) pop(k.p('c9', .7, 1.2), 480, 680, () => chip('__init__ is written for you', 480, 680, { color: COL.green, size: 30, kind: 'm' }));
      if (!k.on('c10')) return;
      slide(k.e('c10', .7), 60, 0, () => { win(960, 130, 900, 480, 'pydantic'); code(k, 1000, 196, ['from pydantic import BaseModel', '', 'class Ticket(BaseModel):', '    id: int', '    text: str', '    category: str'], { size: 28, lh: 54 }); });
      [[680, 'Ticket(id="abc", ...)', false, 'id: must be an integer'], [800, 'Ticket(id=1044, ...)', true, 'valid, safe to use']].forEach(([y, s, ok, msg], i) => {
        pop(k.p('c10', .7, 2.2 + i * 1.4), 1410, y, () => { box(960, y - 46, 900, 92, { fill: COL.panel, stroke: ok ? COL.green : COL.red, r: 16 });
          txt(s, 990, y, { kind: 'm', size: 26 }); badge(1420, y, ok, 1, 24); txt(msg, 1460, y, { size: 26, color: ok ? COL.green : COL.red, w: 700 }); });
      });
    });
  },
};

// ===================== VIRTUAL ENV / UV =====================
SCENES.venv = {
  meta: { num: '04', title: 'Virtual environments', sub: 'one private box per project, with uv', color: COL.purple, icon: 'py' },
  cam: [['v1', { z: 1.04 }], ['v4', { z: 1.03, y: 30 }], ['v5', { z: 1 }], ['v6', { z: 1 }], ['v10', { z: 1.05, x: 180, y: 50 }], ['v12', { z: 1.03, x: -120, y: 40 }], ['v13', { z: 1 }], ['v14', { z: 1.04 }]],
  mood: [['v1', 'think'], ['v4', 'oops'], ['v5', 'happy'], ['v6', 'idle'], ['v12', 'happy'], ['v14', 'wow']],
  draw(k) {
    const PU = COL.purple;
    const pkg = (x, y, s, col) => { box(x - 110, y - 32, 220, 64, { fill: hexA(col, .2), stroke: col, r: 12, lw: 3 }); txt(s, x, y, { kind: 'm', size: 28, color: col, align: 'center', w: 700 }); };
    // ---- phase A+B: conflict, then separate boxes
    k.phase('v1', 'v6', () => {
      const split = k.on('v5') ? k.io('v5', 1.0) : 0;
      [[520, 'Project A', 'v2', 'needs pandas 1.x', COL.cyan], [1400, 'Project B', 'v3', 'needs pandas 2.x', COL.orange]].forEach(([x, nm, cue, need, col], i) => {
        const broken = i === 0 && k.on('v4') && k.since('v4') > 1.6 && !k.on('v5');
        const shake = broken ? Math.sin(k.t * 40) * 6 * Math.exp(-(k.since('v4') - 1.6) * 2) : 0;
        pop(k.p('v1', .8, i * .3), x, 230, () => { folderIcon(x + shake, 210, 120, col); txt(nm, x, 310, { kind: 'h', size: 34, align: 'center' }); });
        if (k.on(cue)) pop(k.p(cue, .7), x, 370, () => chip(need, x, 372, { color: col, size: 28, kind: 'm' }));
        if (broken) badge(x + 90, 180, false, popIn(k.t, k.c('v4') + 1.6, .6), 30);
        if (k.on('v5')) badge(x + 90, 180, true, k.p('v5', .6, 1.0), 30);
      });
      if (k.on('v4')) {
        const pb = k.p('v4', .8);
        // global box -> two boxes
        const bx = [lerp(960, 520, split), lerp(960, 1400, split)];
        const bw = lerp(700, 520, split);
        pop(pb, 960, 650, () => {
          if (split < .02) {
            box(960 - 350, 540, 700, 230, { fill: hexA(COL.red, .05), stroke: COL.mute, lw: 3, r: 22 }); txt('Global Python  (one shared box)', 960, 815, { kind: 'h', size: 28, color: COL.mute, align: 'center' });
            arrow(560, 410, 760, 530, 1, { color: COL.line }); arrow(1360, 410, 1160, 530, 1, { color: COL.line });
          } else {
            bx.forEach((x, i) => { box(x - bw / 2, 540, bw, 230, { fill: hexA(PU, .08), stroke: PU, lw: 3, r: 22, dash: [12, 8] }); fade(split, () => txt('.venv  (only for this project)', x, 815, { kind: 'm', size: 26, color: PU, align: 'center' })); });
          }
          // packages
          const k1 = k.since('v4'), drop = eout((k1 - .9) / .5), kick = k.on('v5') ? 0 : eio((k1 - 1.2) / .8);
          const p1x = split > 0 ? bx[0] : lerp(960, 380, kick), p1y = split > 0 ? 655 : lerp(655, 900, kick);
          c.save(); c.translate(p1x, p1y); c.rotate(split > 0 ? 0 : -kick * .8); pkg(0, 0, 'pandas 1.x', COL.cyan); c.restore();
          if (k1 > .9) { const p2x = split > 0 ? bx[1] : 960, p2y = split > 0 ? 655 : lerp(380, 655, drop); pkg(p2x, p2y, 'pandas 2.x', COL.orange); }
          if (kick > .6 && !k.on('v5')) txt('Project A breaks!', 520, 460, { kind: 'h', size: 30, color: COL.red, align: 'center' });
        });
      }
    });
    // ---- phase C: uv commands, files
    k.phase('v6', null, () => {
      const L = [{ s: '$ uv init support-ai', cue: 'v7' }, { s: '$ cd support-ai', cue: 'v7', d: .6 }, { s: '$ uv add pandas', cue: 'v8' }, { s: '$ uv sync', cue: 'v12' }, { s: '$ uv run python main.py', cue: 'v13' }];
      let g; slide(k.e('v6', .7), -60, 0, () => { win(70, 130, 880, 420, 'terminal'); g = code(k, 110, 200, L, { lang: 'sh', size: 32, lh: 64 }); });
      if (g && k.on('v13')) mark(span(g, 4, 'uv run'), mw(k, 'v13', 'v14'), COL.green, 'runs inside .venv, no activate', 'below', 24);
      // uv logo card
      pop(k.p('v6', .8, .2), 1410, 220, () => { box(1000, 130, 840, 170, { fill: COL.panel, stroke: PU, r: 18 });
        box(1030, 155, 120, 120, { fill: PU, stroke: null, r: 26 }); txt('uv', 1090, 214, { kind: 'hb', size: 64, color: '#1a1030', align: 'center' });
        txt('fast package + project manager', 1180, 190, { kind: 'h', size: 30 });
        ['install', 'env', 'lock', 'run'].forEach((s, i) => chip(s, 1230 + i * 130, 250, { color: PU, size: 22 })); });
      // project folder
      if (k.on('v7')) pop(k.p('v7', .7, .2), 1200, 400, () => { box(1000, 330, 420, 150, { fill: COL.panel, r: 16 }); folderIcon(1060, 385, 60, COL.blue); txt('support-ai/', 1110, 385, { kind: 'm', size: 30, w: 700 }); txt('main.py   README.md', 1040, 445, { kind: 'm', size: 22, color: COL.mute }); });
      if (k.on('v8')) pop(k.p('v8', .7), 1630, 400, () => { box(1440, 330, 400, 150, { fill: hexA(PU, .08), stroke: PU, dash: [10, 8], lw: 3, r: 16 }); txt('.venv/', 1470, 360, { kind: 'm', size: 26, color: PU, w: 700 });
        ['pandas', 'numpy', 'pytz'].forEach((s, i) => { const p = k.p('v8', .6, .5 + i * .3); pop(p, 1515 + i * 115, 430, () => chip(s, 1515 + i * 115, 430, { color: COL.txt, size: 20, kind: 'm' })); }); });
      if (k.on('v9')) {
        const cards = [[1000, 'pyproject.toml', 'v10', 'RECIPE  ·  what you need', 'toml', ['[project]', 'name = "support-ai"', 'requires-python = ">=3.12"', 'dependencies = [', '    "pandas>=2.0",', ']']],
          [1430, 'uv.lock', 'v11', 'RECEIPT  ·  exact versions', 'json', ['pandas          2.2.3', 'numpy           2.1.3', 'python-dateutil 2.9.0', 'pytz            2024.2', 'tzdata          2024.2', '+ hashes for every file']]];
        cards.forEach(([x, nm, cue, lab, lang, ls], i) => {
          pop(k.p('v9', .7, i * .3), x + 205, 700, () => {
            const open = k.on(cue) ? k.e(cue, .6) : 0;
            box(x, 510, 410, 400, { fill: COL.panel, stroke: open > .5 ? (i ? COL.green : COL.yellow) : COL.line, lw: open > .5 ? 3 : 2, r: 16 });
            fileIcon(x + 40, 548, 40, i ? COL.green : COL.yellow); txt(nm, x + 76, 548, { kind: 'm', size: 26, w: 700 });
            if (open > 0) fade(open, () => { code(k, x + 26, 590, ls, { lang: i ? 'sh' : 'toml', size: 20, lh: 36 }); txt(lab, x + 205, 880, { kind: 'h', size: 22, color: i ? COL.green : COL.yellow, align: 'center' }); });
          });
        });
      }
      // new laptop rebuild
      if (k.on('v12')) slide(k.e('v12', .7, .3), -40, 0, () => {
        box(70, 600, 880, 300, { fill: COL.panel, stroke: COL.green, r: 18 });
        laptop(220, 760, .55, COL.green); txt('a new laptop', 220, 860, { size: 24, color: COL.mute, align: 'center' });
        code(k, 380, 660, ['$ git clone ...', '$ uv sync'], { lang: 'sh', size: 28, lh: 52 });
        const p = k.p('v12', .7, 1.6); pop(p, 600, 830, () => chip('same exact .venv', 600, 830, { color: COL.green, size: 28, kind: 'h' })); badge(840, 830, true, k.p('v12', .6, 2.0), 26);
      });
      // .gitignore overlay
      if (k.on('v14')) { dim(k.e('v14', .5));
        pop(k.p('v14', .8), 960, 520, () => {
          box(360, 270, 1200, 500, { fill: '#121830', stroke: PU, r: 24, lw: 3 });
          folderIcon(560, 470, 150, PU); txt('.venv/', 560, 590, { kind: 'm', size: 34, color: PU, align: 'center', w: 700 });
          c.save(); c.strokeStyle = COL.red; c.lineWidth = 12; c.lineCap = 'round'; const s = k.e('v14', .5, .6); c.beginPath(); c.moveTo(450, 380); c.lineTo(lerp(450, 680, s), lerp(380, 620, s)); c.stroke(); c.restore();
          win(820, 330, 660, 300, '.gitignore'); code(k, 860, 410, ['.venv/', '.env', '__pycache__/'], { lang: 'sh', size: 34, lh: 60 });
          txt('big, and rebuildable with  uv sync', 960, 710, { kind: 'h', size: 32, color: COL.mute, align: 'center' });
        }); }
    });
  },
};

// ===================== GIT =====================
SCENES.git = {
  meta: { num: '05', title: 'Git', sub: 'a time machine for your code', color: '#f05033', icon: 'git' },
  cam: [['g1', { z: 1.06 }], ['g2', { z: 1 }], ['g5', { z: 1.03, x: 120 }], ['g6', { z: 1 }], ['g9', { z: 1 }], ['g12', { z: 1.03, x: -120 }], ['g14', { z: 1 }], ['g15', { z: 1.03, x: 120 }], ['g18', { z: 1 }], ['g19', { z: 1.03 }]],
  mood: [['g1', 'wow'], ['g2', 'idle'], ['g5', 'happy'], ['g6', 'think'], ['g10', 'idle'], ['g13', 'happy'], ['g16', 'think'], ['g18', 'happy'], ['g19', 'oops']],
  draw(k) {
    const RD = '#f05033';
    // ---- g1: time machine
    k.phase('g1', 'g2', () => {
      line(260, 540, lerp(260, 1660, k.e('g1', 1.4)), 540, { color: COL.line, lw: 8 });
      ['v1', 'v2', 'v3', 'v4', 'v5'].forEach((s, i) => { const x = 360 + i * 300, p = k.p('g1', .6, .3 + i * .25);
        pop(p, x, 540, () => { c.fillStyle = RD; c.beginPath(); c.arc(x, 540, 34, 0, 7); c.fill(); txt(s, x, 610, { kind: 'm', size: 26, color: COL.mute, align: 'center' }); }); });
      pop(k.p('g1', .8, 1.6), 960, 330, () => { arrow(1500, 410, 420, 410, k.e('g1', 1, 1.6), { color: COL.yellow, lw: 6 }); txt('go back to any version', 960, 360, { kind: 'h', size: 34, color: COL.yellow, align: 'center' }); });
    });
    // ---- three areas
    k.phase('g2', 'g6', () => {
      const Z = [[330, 'Working folder', 'you edit here', 'g3', COL.blue], [960, 'Staging area', 'you choose', 'g4', COL.yellow], [1590, 'Repository', 'saved forever', 'g5', RD]];
      Z.forEach(([x, nm, sub, cue, col], i) => pop(k.p('g2', .7, i * .3), x, 470, () => {
        const act = k.on(cue);
        box(x - 250, 220, 500, 510, { fill: act ? hexA(col, .08) : COL.panel, stroke: act ? col : COL.line, lw: act ? 3 : 2, r: 22 });
        txt(nm, x, 268, { kind: 'h', size: 34, align: 'center', color: act ? col : COL.txt }); txt(sub, x, 312, { size: 24, color: COL.mute, align: 'center' });
      }));
      const files = [['main.py', true], ['README.md', true], ['notes.txt', false]];
      files.forEach(([nm, staged], i) => {
        if (!k.on('g3')) return;
        let x = 330, y = 400 + i * 100, s = 1;
        if (staged && k.on('g4')) { const m = k.io('g4', 1.0, .8 + i * .15); x = lerp(330, 960, m); y = lerp(400 + i * 100, 400 + i * 100, m); }
        if (staged && k.on('g5')) { const m = k.io('g5', .8, 1.2); x = lerp(960, 1590, m); y = lerp(y, 480, m); s = 1 - m; }
        if (s < .03) return;
        pop(k.p('g3', .6, i * .2) * s, x, y, () => { box(x - 170, y - 38, 340, 76, { fill: COL.panel2, stroke: COL.line, r: 12 }); fileIcon(x - 130, y, 40, COL.blue); txt(nm, x - 96, y, { kind: 'm', size: 26 }); if (staged || i === 2) txt('✎', x + 130, y, { size: 30, color: COL.yellow, align: 'center' }); });
      });
      if (k.on('g4')) pop(k.p('g4', .7), 960, 820, () => { box(560, 785, 800, 70, { fill: '#11162a', r: 14 }); code(k, 590, 798, ['$ git add main.py README.md'], { lang: 'sh', size: 30, lh: 44 }); });
      if (k.on('g5')) { fade(k.e('g5', .3), () => { box(560, 785, 800, 70, { fill: '#11162a', r: 14 }); code(k, 590, 798, ['$ git commit -m "Add ticket cleaner"'], { lang: 'sh', size: 30, lh: 44 }); });
        pop(k.p('g5', .8, 1.8), 1590, 480, () => { c.fillStyle = RD; c.beginPath(); c.arc(1590, 480, 58, 0, 7); c.fill(); txt('a1b2c3', 1590, 580, { kind: 'm', size: 28, align: 'center', color: COL.txt });
          txt('commit', 1590, 482, { kind: 'h', size: 22, color: '#1a0b05', align: 'center' }); });
        const fl = clamp(1 - (k.since('g5') - 2.0) / .4); if (k.since('g5') > 2.0 && fl > 0) { c.fillStyle = `rgba(255,255,255,${fl * .25})`; c.fillRect(-200, -200, W + 400, H + 400); } }
    });
    // ---- commit anatomy
    k.phase('g6', 'g9', () => {
      pop(k.p('g6', .8), 960, 460, () => {
        box(460, 170, 1000, 580, { fill: COL.panel, stroke: RD, r: 24, lw: 3 });
        c.fillStyle = RD; c.beginPath(); c.arc(530, 240, 30, 0, 7); c.fill(); txt('commit a1b2c3d', 590, 242, { kind: 'm', size: 36, w: 700 });
        // snapshot
        txt('snapshot', 520, 360, { kind: 'h', size: 30, color: COL.blue });
        ['main.py', 'README.md', 'data/'].forEach((s, i) => pop(k.p('g6', .6, .3 + i * .2), 800 + i * 210, 360, () => { fileIcon(760 + i * 210, 360, 44, COL.blue); txt(s, 790 + i * 210, 360, { kind: 'm', size: 22 }); }));
      });
      if (k.on('g7')) slide(k.e('g7', .6), 0, 30, () => { txt('message', 520, 470, { kind: 'h', size: 30, color: COL.yellow }); txt('"Add ticket cleaner"', 760, 470, { kind: 'm', size: 30, color: COL.green }); });
      if (k.on('g8')) {
        slide(k.e('g8', .6), 0, 30, () => { txt('parent', 520, 580, { kind: 'h', size: 30, color: RD }); txt('9f8e7d1', 760, 580, { kind: 'm', size: 30 }); arrow(920, 580, 1010, 580, k.e('g8', .6, .3), { color: RD }); c.fillStyle = hexA(RD, .5); c.beginPath(); c.arc(1050, 580, 26, 0, 7); c.fill(); });
        pop(k.p('g8', .7, 1.8), 960, 690, () => chip('ID  =  hash of everything  ·  a fingerprint', 960, 690, { color: COL.purple, size: 28 }));
      }
    });
    // ---- history graph, branches, PR
    k.phase('g9', 'g19', () => {
      const MX = [200, 370, 540, 710], MY = 560, FX = [890, 1060], FY = 380, MG = 1180;
      const msgs = ['init', 'add data', 'add cleaner', 'fix bug'];
      line(MX[0], MY, lerp(MX[0], MX[3], k.e('g9', 1.2)), MY, { color: COL.line, lw: 6 });
      MX.forEach((x, i) => pop(k.p('g9', .6, i * .3), x, MY, () => { c.fillStyle = RD; c.beginPath(); c.arc(x, MY, 30, 0, 7); c.fill(); txt(msgs[i], x, MY + 64, { kind: 'm', size: 22, color: COL.mute, align: 'center' });
        if (i) arrow(x - 34, MY, MX[i - 1] + 40, MY, 1, { color: '#ffffff88', lw: 3, head: 12 }); }));
      if (k.on('g9')) pop(k.p('g9', .7, 1.6), 400, 780, () => chip('each commit points to its parent', 400, 780, { color: COL.mute, size: 24 }));
      const tag = (s, x, y, col) => { const w = tw(s, 'm', 26, 700) + 30; box(x - w / 2, y - 22, w, 44, { fill: col, stroke: null, r: 8 }); txt(s, x, y + 1, { kind: 'm', size: 26, w: 700, color: '#0d1120', align: 'center' }); };
      // feature commits
      if (k.on('g13')) {
        FX.forEach((x, i) => { const p = k.p('g13', .6, i * 1.0);
          if (p > 0) { if (i === 0) { c.save(); c.strokeStyle = COL.green; c.lineWidth = 6; c.beginPath(); c.moveTo(MX[3], MY); c.bezierCurveTo(MX[3] + 90, MY, x - 90, FY, x, FY); c.stroke(); c.restore(); } else line(FX[0], FY, x, FY, { color: COL.green, lw: 6 });
            pop(p, x, FY, () => { c.fillStyle = COL.green; c.beginPath(); c.arc(x, FY, 28, 0, 7); c.fill(); }); } });
      }
      // merge
      if (k.on('g18')) { const p = k.e('g18', .8);
        c.save(); c.strokeStyle = COL.purple; c.lineWidth = 6; c.setLineDash([]); c.beginPath(); c.moveTo(MX[3], MY); c.lineTo(lerp(MX[3], MG, p), MY); c.stroke();
        c.beginPath(); c.moveTo(FX[1], FY); c.lineTo(lerp(FX[1], MG, p), lerp(FY, MY, p)); c.stroke(); c.restore();
        pop(k.p('g18', .7, .6), MG, MY, () => { c.fillStyle = COL.purple; c.beginPath(); c.arc(MG, MY, 32, 0, 7); c.fill(); txt('merge', MG, MY + 66, { kind: 'm', size: 22, color: COL.purple, align: 'center' }); }); }
      // labels
      if (k.on('g10')) { let mx = MX[3]; if (k.on('g18')) mx = lerp(MX[3], MG, k.io('g18', .8, .8)); pop(k.p('g10', .7), mx, 700, () => { line(mx, MY + 32, mx, 678, { color: COL.yellow, lw: 3 }); tag('main', mx, 700, COL.yellow); }); }
      if (k.on('g12')) { let fx = MX[3], fy = 470; if (k.on('g13')) { const m1 = k.io('g13', .7, .3), m2 = k.io('g13', .7, 1.3); fx = lerp(lerp(MX[3], FX[0], m1), FX[1], m2); fy = lerp(470, 300, m1); }
        pop(k.p('g12', .7, .3), fx, fy, () => tag('feature', fx, fy, COL.green)); }
      if (k.on('g11')) {
        let hx = MX[3], hy = 780;
        if (k.on('g12')) { const m = k.io('g12', .9, .6); hx = MX[3]; hy = lerp(780, 410, m); }
        if (k.on('g13')) { const m1 = k.io('g13', .7, .3), m2 = k.io('g13', .7, 1.3); hx = lerp(lerp(MX[3], FX[0], m1), FX[1], m2); hy = lerp(410, 240, m1); }
        const up = !k.on('g12') || k.io('g12', .9, .6) < .5;
        pop(k.p('g11', .7), hx, hy, () => { box(hx - 56, hy - 22, 112, 44, { fill: '#ffffff', stroke: null, r: 8 }); txt('HEAD', hx, hy + 1, { kind: 'm', size: 24, w: 800, color: '#0d1120', align: 'center' });
          up ? arrow(hx, hy - 24, hx, hy - 52, 1, { color: '#ffffff', lw: 3, head: 10 }) : arrow(hx, hy + 24, hx, hy + 44, 1, { color: '#ffffff', lw: 3, head: 10 }); });
      }
      if (k.on('g12')) pop(k.p('g12', .7), 600, 180, () => { box(300, 145, 620, 70, { fill: '#11162a', r: 14 }); code(k, 330, 158, ['$ git switch -c feature'], { lang: 'sh', size: 30, lh: 44 }); });
      if (k.on('g13')) pop(k.p('g13', .7, 2.2), 710, 860, () => chip('main stays safe', 710, 860, { color: COL.yellow, size: 28, kind: 'h' }));
      // push + PR
      if (k.on('g14')) {
        pop(k.p('g14', .8), 1590, 200, () => { c.fillStyle = '#e8ecf6'; [[1550, 210, 50], [1610, 190, 62], [1670, 215, 44]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); c.fillRect(1510, 210, 200, 52);
          txt('GitHub', 1610, 230, { kind: 'h', size: 30, color: '#0d1120', align: 'center' }); });
        arrow(1090, 340, 1480, 230, k.e('g14', .8, .3), { color: COL.green, lw: 4, dash: [12, 10] });
        if (k.since('g14') > .8) txt('git push', 1250, 250, { kind: 'm', size: 26, color: COL.green, alpha: k.e('g14', .4, .8) });
      }
      if (k.on('g15')) pop(k.p('g15', .8), 1580, 600, () => {
        box(1300, 330, 560, 520, { fill: COL.panel, stroke: COL.green, r: 20, lw: 3 });
        txt('Pull Request #7', 1330, 375, { kind: 'h', size: 32 }); chip('feature → main', 1430, 425, { color: COL.green, size: 22, kind: 'm' });
        if (k.on('g16')) slide(k.e('g16', .6), 30, 0, () => { c.fillStyle = COL.blue; c.beginPath(); c.arc(1350, 510, 22, 0, 7); c.fill(); box(1385, 480, 445, 64, { fill: COL.panel2, stroke: null, r: 12 }); txt('Rename this variable?', 1405, 512, { size: 24 }); });
        if (k.on('g17')) ['tests passed', 'eval passed'].forEach((s, i) => { pop(k.p('g17', .6, i * .4), 1360, 600 + i * 64, () => { badge(1360, 600 + i * 64, true, 1, 20); txt(s, 1395, 600 + i * 64, { size: 26, color: COL.green, w: 700 }); }); });
        if (k.on('g18')) stamp('MERGED', 1580, 780, k.p('g18', .7, .3), COL.purple, -.06);
      });
    });
    // ---- secrets
    k.phase('g19', null, () => {
      pop(k.p('g19', .8), 560, 470, () => { win(200, 260, 720, 300, '.env  (stays on your laptop)'); code(k, 240, 340, ['API_KEY=sk-live-8f3k...', 'DB_PASSWORD=hunter2'], { lang: 'toml', size: 32, lh: 64 });
        c.save(); c.fillStyle = COL.yellow; rr(810, 300, 60, 50, 8); c.fill(); c.strokeStyle = COL.yellow; c.lineWidth = 8; c.beginPath(); c.arc(840, 300, 20, Math.PI, 0); c.stroke(); c.restore(); });
      pop(k.p('g19', .8, .5), 1380, 470, () => { win(1040, 260, 680, 300, '.gitignore'); code(k, 1080, 340, ['.env', '.venv/'], { lang: 'sh', size: 34, lh: 64 }); });
      pop(k.p('g19', .7, 2.0), 960, 700, () => chip('never commit passwords or API keys', 960, 700, { color: COL.red, size: 34, kind: 'h' }));
    });
  },
};
