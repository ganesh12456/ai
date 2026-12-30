// ===================== INTRO =====================
SCENES.intro = {
  meta: { num: '00', title: 'Stage 0 · Tool belt', sub: '', color: COL.cyan, icon: 'term' },
  cam: [['a', { z: 1.08 }], ['b', { z: 1 }], ['h', { z: 1.05 }], ['i', { z: 1.12, y: 20 }]],
  mood: [['a', 'wow'], ['b', 'think'], ['c', 'idle'], ['h', 'happy']],
  draw(k) {
    const ST = [['term', 'Terminal', 'give orders', COL.green, 'c'], ['py', 'Python', 'the logic', COL.yellow, 'd'], ['db', 'SQL', 'the data', COL.blue, 'e'],
      ['http', 'HTTP + JSON', 'programs talk', COL.orange, 'f'], ['git', 'Git', 'remembers changes', COL.red, 'g']];
    const xs = [360, 660, 960, 1260, 1560], sy = 600;
    // path line
    if (k.on('b')) { const p = k.e('b', 1.4); line(200, sy, lerp(200, 1720, p), sy, { color: '#2c3558', lw: 8 }); }
    // stations
    ST.forEach(([ic, name, sub, col, cue], i) => {
      if (!k.on(cue)) return;
      const wave = k.on('i') ? -26 * Math.sin(Math.PI * clamp((k.since('i') - i * .14) / .5)) : 0;
      const p = k.p(cue, .8), x = xs[i], y = sy + wave;
      pop(p, x, y, () => { if (k.on('h')) { c.save(); c.shadowColor = col; c.shadowBlur = 40; icon(ic, x, y, 82, col); c.restore(); } else icon(ic, x, y, 82, col); });
      slide(k.e(cue, .6, .15), 0, 30, () => { txt(name, x, y + 135, { kind: 'h', size: 36, align: 'center' }); txt(sub, x, y + 180, { size: 26, color: COL.mute, align: 'center' }); });
    });
    // travelling token
    if (k.on('b')) {
      const cues = ['c', 'd', 'e', 'f', 'g']; let tx = 200;
      cues.forEach((n, i) => { if (k.on(n)) tx = lerp(i ? xs[i - 1] : 200, xs[i], k.io(n, .9)); });
      if (k.on('h')) tx = lerp(xs[4], 1720, k.io('h', .9));
      const tp = k.p('b', .6, .6);
      pop(tp, tx, sy - 120, () => { box(tx - 46, sy - 150, 92, 60, { fill: '#f6f3ea', stroke: null, r: 10 }); c.fillStyle = COL.orange; c.fillRect(tx - 46, sy - 150, 10, 60);
        for (let j = 0; j < 3; j++) { c.fillStyle = '#9aa0b4'; c.fillRect(tx - 26, sy - 138 + j * 14, j === 2 ? 34 : 56, 6); } });
    }
    // ticket
    const pa = k.p('a', .8), mv = k.io('b', 1.1);
    const ty = lerp(430, 235, mv), s = lerp(1, .6, mv);
    pop(pa, 960, ty, () => { c.save(); c.translate(960, ty); c.scale(s, s); c.translate(-960, -ty);
      ticket(960 - 300, ty - 115, 600, 230, { size: 46 }); c.restore(); });
    // bracket
    if (k.on('h')) { const p = k.p('h', .8);
      pop(p, 960, 610, () => { box(220, 470, 1480, 370, { fill: null, stroke: COL.cyan, dash: [14, 12], lw: 3, r: 30 });
        chip('STAGE 0 · TOOL BELT', 960, 470, { color: COL.cyan, size: 30, kind: 'h', fill: '#0d1120' }); }); }
  },
};

// ===================== TERMINAL =====================
SCENES.terminal = {
  meta: { num: '01', title: 'Terminal', sub: 'where you give orders', color: COL.green, icon: 'term' },
  cam: [['t1', { z: 1.04, x: -60 }], ['t5', { z: 1 }], ['t10', { z: 1.02, y: 20 }], ['t12', { z: 1 }], ['t15', { z: 1.06 }], ['t16', { z: 1 }],
    ['t18', { z: 1 }], ['t20', { z: 1.04, x: 60 }], ['t21', { z: 1 }], ['t23', { z: 1.05 }]],
  mood: [['t1', 'idle'], ['t5', 'think'], ['t8', 'happy'], ['t12', 'idle'], ['t17', 'wow'], ['t19', 'happy'], ['t20', 'oops'], ['t21', 'think'], ['t23', 'happy']],
  draw(k) {
    const S = 30, X = 130, Y0 = 210, LH = 52;
    // ---- phase A: prompt, tree, paths
    k.phase('t1', 't12', () => {
      pop(k.p('t1', .8), 560, 420, () => {
        win(90, 120, 940, 600, 'bash — support-ai');
        const row = (i) => Y0 + i * LH;
        const lastPrompt = (() => { if (k.on('t9')) return 8; if (k.on('t8')) return 7; if (k.on('t7')) return 6; if (k.on('t6')) return 4; return 2; })();
        promptLine(X, row(0), S, '~/support-ai', 'echo hello', typed(k, 't1', 'echo hello', .3), false);
        if (k.since('t1') > 1.1) txt('hello', X, row(1), { kind: 'm', size: S, color: COL.mute });
        const blink = Math.floor(k.t * 2.2) % 2 === 0;
        if (k.since('t1') > 1.5) promptLine(X, row(2), S, '~/support-ai', 'pwd', typed(k, 't6', 'pwd'), lastPrompt === 2 && blink);
        if (k.on('t6') && k.since('t6') > .4) txt('/home/pitan/support-ai', X, row(3), { kind: 'm', size: S, color: COL.mute });
        if (k.on('t7')) { promptLine(X, row(4), S, '~/support-ai', 'ls', typed(k, 't7', 'ls'), false); if (k.since('t7') > .35) txt('data    src    README.md', X, row(5), { kind: 'm', size: S, color: COL.blue }); }
        if (k.on('t8')) promptLine(X, row(6), S, '~/support-ai', 'cd data', typed(k, 't8', 'cd data'), false);
        if (k.on('t9')) promptLine(X, row(7), S, '~/support-ai/data', 'cd ..', typed(k, 't9', 'cd ..'), false);
        if (k.on('t9') && k.since('t9') > .5) promptLine(X, row(8), S, '~/support-ai', '', 0, blink);
        // anatomy marks on row 2
        c.save(); c.font = font('m', S, 600); const wU = c.measureText('pitan@laptop').width, wC = c.measureText(':').width, wP = c.measureText('~/support-ai').width; c.restore();
        const r2 = row(2) - 24;
        mark({ x: X - 6, y: r2, w: wU + 12, h: 48 }, mw(k, 't3', 't5'), COL.green, 'who you are', 'below');
        mark({ x: X + wU + wC - 6, y: r2, w: wP + 12, h: 48 }, mw(k, 't4', 't5'), COL.blue, 'where you are', 'below');
      });
      // file tree
      if (k.on('t5')) {
        pop(k.p('t5', .8), 1460, 420, () => {
          box(1080, 120, 760, 600, { fill: COL.panel, r: 16 }); txt('FILES', 1112, 158, { kind: 'h', size: 22, color: COL.mute });
          const N = [['/', 0, 0, 'd'], ['home', 1, 1, 'd'], ['pitan', 2, 2, 'd'], ['support-ai', 3, 3, 'd'], ['data', 4, 4, 'd'], ['tickets.csv', 5, 5, 'f'], ['src', 4, 6, 'd'], ['README.md', 4, 7, 'f']];
          const pos = (n) => [1130 + N[n][1] * 58, 210 + N[n][2] * 64];
          const parent = [-1, 0, 1, 2, 3, 4, 3, 3];
          const absP = [0, 1, 2, 3, 4, 5], relP = [3, 4, 5];
          const aA = mw(k, 't10', 't12'), aR = mw(k, 't11', 't12');
          N.forEach((nd, i) => {
            const p = popIn(k.t, k.c('t5') + .1 + i * .08, .6); const [x, y] = pos(i);
            if (parent[i] >= 0) { const [px, py] = pos(parent[i]);
              let col = COL.line, lw = 3; if (aR > .05 && relP.includes(i) && relP.includes(parent[i])) { col = COL.cyan; lw = 6; } else if (aA > .05 && absP.includes(i)) { col = COL.yellow; lw = 6; }
              fade(p, () => { line(px + 2, py + 22, px + 2, y, { color: col, lw }); line(px + 2, y, x - 22, y, { color: col, lw }); }); }
            pop(p, x, y, () => { nd[3] === 'd' ? folderIcon(x, y, 40, COL.blue) : fileIcon(x, y, 38, COL.yellow); txt(nd[0], x + 34, y, { kind: 'm', size: 28, w: 600 }); });
            if (k.on('t7') && [4, 6, 7].includes(i)) { const a = mw(k, 't7', 't8'); fade(a, () => box(x - 30, y - 26, tw(nd[0], 'm', 28) + 76, 52, { fill: null, stroke: COL.green, lw: 3, r: 10 })); }
          });
          // you-are-here pin
          const at = (n) => pos(n);
          let [hx, hy] = at(3);
          if (k.on('t8')) { const [x2, y2] = at(4), f = k.io('t8', .8); hx = lerp(hx, x2, f); hy = lerp(hy, y2, f); }
          if (k.on('t9')) { const [x2, y2] = at(4), [x3, y3] = at(3), f = k.io('t9', .8); hx = lerp(x2, x3, f); hy = lerp(y2, y3, f); }
          const pp = k.p('t5', .7, .8);
          pop(pp, hx + 300, hy, () => { arrow(hx + 330, hy, hx + 230, hy, 1, { color: COL.green, lw: 5 }); chip('you are here', hx + 420, hy, { color: COL.green, size: 24, fill: '#0d1120' }); });
        });
      }
      // absolute / relative strips
      if (k.on('t10')) slide(k.e('t10', .6), -60, 0, () => {
        box(90, 760, 1600, 76, { fill: COL.panel, stroke: COL.yellow, r: 14 });
        txt('/home/pitan/support-ai/data/tickets.csv', 120, 798, { kind: 'm', size: 32, color: COL.yellow, w: 700 });
        txt('ABSOLUTE  ·  starts at  /  ·  works from anywhere', 1660, 798, { size: 26, color: COL.mute, align: 'right', w: 700 });
      });
      if (k.on('t11')) slide(k.e('t11', .6), -60, 0, () => {
        box(90, 852, 1600, 76, { fill: COL.panel, stroke: COL.cyan, r: 14 });
        txt('data/tickets.csv', 120, 890, { kind: 'm', size: 32, color: COL.cyan, w: 700 });
        txt('RELATIVE  ·  starts where you are', 1660, 890, { size: 26, color: COL.mute, align: 'right', w: 700 });
      });
    });
    // ---- phase B: command anatomy
    k.phase('t12', 't16', () => {
      const sz = 120, str = 'ls  -la  data/'; c.save(); c.font = font('m', sz, 700); const cw = c.measureText('M').width; c.restore();
      const x0 = 960 - str.length * cw / 2, y = 400;
      pop(k.p('t12', .8), 960, y, () => {
        box(x0 - 60, y - 110, str.length * cw + 120, 220, { fill: '#11162a', r: 24 });
        txt('$', x0 - 80, y, { kind: 'm', size: 60, color: COL.green, w: 700 });
        const segs = [[0, 2, COL.green, 't13'], [4, 7, COL.yellow, 't14'], [9, 14, COL.blue, 't15']];
        segs.forEach(([a, b, col, cue]) => txt(str.slice(a, b), x0 + a * cw, y, { kind: 'm', size: sz, w: 700, color: k.on(cue) ? col : COL.txt }));
      });
      const lab = [[0, 2, COL.green, 't13', 'command', 'what to run'], [4, 7, COL.yellow, 't14', 'flags', 'how it behaves'], [9, 14, COL.blue, 't15', 'arguments', 'what it works on']];
      lab.forEach(([a, b, col, cue, nm, sub]) => {
        if (!k.on(cue)) return; const p = k.p(cue, .7), cx = x0 + (a + b) / 2 * cw;
        mark({ x: x0 + a * cw - 8, y: y - 80, w: (b - a) * cw + 16, h: 160 }, p, col);
        pop(p, cx, 600, () => { chip(nm, cx, 590, { color: col, size: 36, kind: 'h', fill: '#0d1120' }); txt(sub, cx, 650, { size: 28, color: COL.mute, align: 'center' }); });
      });
      if (k.on('t14')) slide(k.e('t14', .6, .9), 0, 30, () => { txt('-l = long list     -a = show hidden files', 960, 740, { kind: 'm', size: 30, color: COL.yellow, align: 'center' }); });
      if (k.on('t15')) slide(k.e('t15', .6, 1.3), 0, 30, () => {
        c.save(); c.font = font('m', 34, 600); let cx = 600; const parts = [['git', COL.green], ['  log', COL.green], ['  --oneline', COL.yellow], ['  -5', COL.yellow]];
        for (const [s, col] of parts) { c.fillStyle = col; c.textBaseline = 'middle'; c.fillText(s, cx, 840); cx += c.measureText(s).width; } c.restore();
        txt('same shape, every command', 1160, 840, { size: 26, color: COL.mute });
      });
    });
    // ---- phase C: pipes
    k.phase('t16', 't18', () => {
      pop(k.p('t16', .8), 960, 220, () => {
        box(250, 175, 1420, 90, { fill: '#11162a', r: 16 });
        code(k, 290, 197, ['$ cat tickets.csv | grep refund | wc -l'], { size: 40, lh: 46 });
      });
      const B = [[420, 'cat tickets.csv', 'read every row'], [960, 'grep refund', 'keep matching rows'], [1500, 'wc -l', 'count the lines']];
      B.forEach(([x, nm, sub], i) => {
        const p = k.p('t16', .7, .4 + i * .3);
        pop(p, x, 500, () => { box(x - 190, 410, 380, 180, { fill: COL.panel, stroke: COL.green, r: 18, lw: 3 });
          txt(nm, x, 475, { kind: 'm', size: 34, align: 'center', w: 700 }); txt(sub, x, 535, { size: 26, color: COL.mute, align: 'center' }); });
      });
      // pipes
      [[610, 770], [1150, 1310]].forEach(([a, b], i) => {
        const p = k.p('t16', .7, 1.1 + i * .2);
        pop(p, (a + b) / 2, 500, () => {
          box(a, 482, b - a, 36, { fill: '#26304f', stroke: COL.line, r: 6 });
          txt('|', (a + b) / 2, 448, { kind: 'm', size: 44, color: SYN.pipe, align: 'center', w: 800 });
          if (k.on('t17')) { const n = i ? 3 : 8; for (let j = 0; j < n; j++) { const u = ((k.since('t17') * .55 + j / n) % 1); c.fillStyle = i ? COL.orange : '#e6e9f5'; c.beginPath(); c.arc(a + 10 + u * (b - a - 20), 500, 8, 0, 7); c.fill(); } }
        });
      });
      // input file
      pop(k.p('t16', .6, .2), 150, 500, () => { fileIcon(150, 500, 90, COL.green); txt('tickets.csv', 150, 575, { kind: 'm', size: 22, align: 'center', color: COL.mute }); });
      if (k.on('t17')) { const p = k.p('t17', .8, 1.6);
        pop(p, 1500, 720, () => { txt('3', 1500, 700, { kind: 'hb', size: 120, color: COL.orange, align: 'center' }); txt('refund tickets', 1500, 790, { size: 30, color: COL.mute, align: 'center' }); });
        arrow(1500, 600, 1500, 630, k.e('t17', .5, 1.4), { color: COL.orange }); }
    });
    // ---- phase D: exit codes
    k.phase('t18', 't21', () => {
      [[180, ['$ pytest', '5 passed in 0.4s', '$ echo $?', '0'], COL.green], [1040, ['$ pytest', '1 failed, 4 passed', '$ echo $?', '1'], COL.red]].forEach(([x, ls, col], i) => {
        pop(k.p('t18', .8, i * .35), x + 350, 380, () => {
          win(x, 220, 700, 320, ''); code(k, x + 40, 290, ls, { lang: 'sh', size: 32, lh: 56 });
        });
      });
      badge(530, 660, true, k.p('t19', .7), 56); if (k.on('t19')) slide(k.e('t19', .5, .2), 0, 20, () => txt('exit code 0  =  success', 530, 760, { kind: 'h', size: 36, color: COL.green, align: 'center' }));
      badge(1390, 660, false, k.p('t20', .7), 56); if (k.on('t20')) slide(k.e('t20', .5, .2), 0, 20, () => txt('any other number  =  failed', 1390, 760, { kind: 'h', size: 36, color: COL.red, align: 'center' }));
      if (k.on('t20')) pop(k.p('t20', .7, 2.4), 960, 860, () => chip('CI reads this number to pass or block a release', 960, 860, { color: COL.yellow, size: 28 }));
    });
    // ---- phase E: PATH
    k.phase('t21', null, () => {
      pop(k.p('t21', .8), 860, 220, () => { box(560, 160, 600, 120, { fill: '#11162a', r: 18 }); code(k, 610, 190, ['$ python'], { size: 54, lh: 60 }); });
      pop(k.p('t21', .7, .6), 1330, 220, () => chip('where is it?', 1330, 220, { color: COL.yellow, size: 34, kind: 'h' }));
      if (!k.on('t22')) return;
      pop(k.p('t22', .7), 200, 480, () => txt('PATH =', 120, 480, { kind: 'm', size: 40, color: COL.green, w: 700 }));
      const F = [['/usr/local/bin', ['git', 'node'], false], ['/usr/bin', ['python', 'ls'], true], ['~/.local/bin', ['python', 'uv'], null]];
      F.forEach(([nm, files, hit], i) => {
        const x = 330 + i * 500, p = k.p('t22', .7, .3 + i * .3);
        const scan = k.on('t23') ? k.since('t23') : -1;
        const checked = hit === false ? scan > .9 : hit === true ? scan > 1.9 : false;
        const skipped = hit === null && scan > 2.4;
        pop(p, x + 200, 480, () => {
          fade(skipped ? .35 : 1, () => {
            box(x, 380, 400, 200, { fill: COL.panel, stroke: hit === true && checked ? COL.green : COL.line, lw: hit === true && checked ? 4 : 2, r: 16, glow: hit === true && checked ? COL.green : null });
            folderIcon(x + 44, 420, 38, COL.blue); txt(nm, x + 80, 420, { kind: 'm', size: 28, w: 700 });
            files.forEach((f, j) => txt(f, x + 40 + j * 170, 520, { kind: 'm', size: 30, color: f === 'python' ? COL.yellow : COL.mute }));
          });
          if (i < 2) txt(':', x + 450, 480, { kind: 'm', size: 54, color: COL.mute, align: 'center' });
        });
        if (hit === false) badge(x + 370, 390, false, scan > .9 ? popIn(scan, .9, .6) : 0, 28);
        if (hit === true) { badge(x + 370, 390, true, scan > 1.9 ? popIn(scan, 1.9, .6) : 0, 28); if (scan > 2.1) pop(popIn(scan, 2.1, .7), x + 200, 640, () => chip('first match runs', x + 200, 640, { color: COL.green, size: 28 })); }
        if (skipped) pop(popIn(scan, 2.4, .7), x + 200, 640, () => chip('never checked', x + 200, 640, { color: COL.mute, size: 26 }));
      });
      if (k.on('t23')) { const u = clamp(k.since('t23') / 2.2), sx = lerp(330, 830, eio(clamp(u * 1.15)));
        fade(1 - k.e('t23', .4, 2.2), () => { box(sx - 10, 366, 420, 228, { fill: 'rgba(255,212,59,.08)', stroke: COL.yellow, lw: 4, r: 20 }); }); }
      if (k.on('t24')) slide(k.e('t24', .6), 0, 40, () => { box(360, 740, 1200, 100, { fill: '#11162a', stroke: COL.yellow, r: 16 });
        code(k, 400, 766, ['$ which python      $ echo $PATH'], { size: 34, lh: 48 }); });
    });
  },
};

// ===================== PYTHON FUNCTIONS =====================
SCENES.functions = {
  meta: { num: '02', title: 'Python functions', sub: 'small machines that do one job', color: COL.yellow, icon: 'py' },
  cam: [['f1', { z: 1.05 }], ['f3', { z: 1.12 }], ['f4', { z: 1.03, x: 60 }], ['f5', { z: 1 }], ['f8', { z: 1.03, x: 40 }], ['f10', { z: 1.04, x: 220 }], ['f11', { z: 1 }], ['f13', { z: 1 }], ['f15', { z: 1.04, y: 60 }]],
  mood: [['f1', 'happy'], ['f5', 'think'], ['f8', 'idle'], ['f10', 'oops'], ['f11', 'idle'], ['f13', 'think'], ['f14', 'wow'], ['f15', 'happy']],
  draw(k) {
    // ---- phase A: the machine
    k.phase('f1', 'f5', () => {
      const speed = k.on('f3') ? 3.2 : 1;
      pop(k.p('f1', .9), 960, 480, () => {
        box(720, 330, 480, 300, { fill: COL.panel, stroke: COL.yellow, lw: 4, r: 28, glow: k.on('f3') ? COL.yellow : null });
        txt('clean_text()', 960, 290, { kind: 'm', size: 44, color: COL.yellow, align: 'center', w: 700 });
        gear(880, 470, 56, 10, k.t * speed, hexA(COL.yellow, .85)); gear(1015, 525, 40, 8, -k.t * speed * 1.4 + .3, hexA(COL.blue, .9));
        // funnel + chute
        c.fillStyle = '#26304f'; c.beginPath(); c.moveTo(640, 420); c.lineTo(720, 450); c.lineTo(720, 510); c.lineTo(640, 540); c.fill();
        c.beginPath(); c.moveTo(1200, 450); c.lineTo(1280, 420); c.lineTo(1280, 540); c.lineTo(1200, 510); c.fill();
      });
      if (k.on('f2')) { const m = k.io('f2', 1.0), x = lerp(250, 560, m), s = 1 - .6 * k.io('f2', .5, 1.0);
        pop(k.p('f2', .6), x, 480, () => { c.save(); c.translate(x, 480); c.scale(s, s); chip('"  REFUND please "', 0, 0, { color: COL.txt, size: 30, kind: 'm', w: 600 }); c.restore(); });
        fade(k.e('f2', .4), () => txt('INPUT', 300, 400, { kind: 'h', size: 28, color: COL.mute })); }
      if (k.on('f3')) pop(k.p('f3', .7), 960, 590, () => txt('strip()  +  lower()', 960, 592, { kind: 'm', size: 28, color: COL.txt, align: 'center' }));
      if (k.on('f4')) { const x = lerp(1240, 1560, k.io('f4', 1.0));
        pop(k.p('f4', .6), x, 480, () => chip('"refund please"', x, 480, { color: COL.green, size: 32, kind: 'm', w: 600 }));
        fade(k.e('f4', .4, .6), () => txt('OUTPUT', 1500, 400, { kind: 'h', size: 28, color: COL.mute, align: 'center' })); }
    });
    // ---- phase B: code + notes
    k.phase('f5', 'f13', () => {
      const L = ['def clean_text(text: str, lower: bool = True) -> str:', '    text = text.strip()', '    if lower:', '        text = text.lower()', '    return text', '',
        { s: 'result = clean_text("  REFUND please ")', cue: 'f7' }, { s: 'print(result)   # refund please', cue: 'f8', d: 1.2 }];
      let g;
      slide(k.e('f5', .7), -80, 0, () => { win(70, 130, 1080, 560, 'clean.py'); g = code(k, 110, 200, L, { size: 30, lh: 56 }); });
      if (!g) return;
      const nextOf = { f5: 'f6', f6: 'f7', f7: 'f8', f8: 'f9', f11: 'f12', f12: 'f13' };
      mark(span(g, 0, 'def'), mw(k, 'f5', 'f6'), COL.purple); mark(span(g, 0, 'clean_text'), mw(k, 'f5', 'f6'), COL.blue);
      mark(span(g, 0, '(text: str, lower: bool = True)'), mw(k, 'f5', 'f6'), COL.yellow);
      mark(span(g, 0, 'text'), mw(k, 'f6', 'f7'), COL.yellow); mark(span(g, 0, 'lower'), mw(k, 'f6', 'f7'), COL.yellow);
      mark(span(g, 6, '"  REFUND please "'), mw(k, 'f7', 'f8'), COL.green);
      mark(span(g, 4, 'return text'), mw(k, 'f8', 'f9'), COL.green);
      mark(span(g, 0, 'lower: bool = True'), mw(k, 'f11', 'f12'), COL.cyan);
      mark(span(g, 0, ': str'), mw(k, 'f12', 'f13'), COL.purple); mark(span(g, 0, '-> str'), mw(k, 'f12', 'f13'), COL.purple);
      // right notes panel
      const NX = 1190, NW = 650;
      if (k.on('f5')) box(NX, 130, NW, 560, { fill: COL.panel, r: 18, alpha: k.e('f5', .6) });
      const head = (s) => txt(s, NX + 36, 185, { kind: 'h', size: 30, color: COL.mute });
      swap(k, [
        ['f5', () => { head('ANATOMY'); chip('def', NX + 110, 290, { color: COL.purple, size: 34, kind: 'm' }); txt('keyword: "I define a function"', NX + 190, 290, { size: 26, color: COL.mute });
          chip('clean_text', NX + 150, 390, { color: COL.blue, size: 34, kind: 'm' }); txt('its name', NX + 290, 390, { size: 26, color: COL.mute });
          chip('( ... )', NX + 120, 490, { color: COL.yellow, size: 34, kind: 'm' }); txt('parameters', NX + 230, 490, { size: 26, color: COL.mute }); }],
        ['f6', () => { head('PARAMETERS = EMPTY SLOTS'); [['text', 300], ['lower', 450]].forEach(([n, y]) => { txt(n, NX + 60, y, { kind: 'm', size: 34, color: COL.yellow });
          box(NX + 230, y - 45, 360, 90, { fill: null, stroke: COL.yellow, dash: [10, 8], lw: 3, r: 14 }); txt('?', NX + 410, y, { size: 40, color: COL.mute, align: 'center' }); }); }],
        ['f7', () => { head('ARGUMENTS = REAL VALUES'); [['text', 300, '"  REFUND please "'], ['lower', 450, 'True  (default)']].forEach(([n, y, v]) => { txt(n, NX + 60, y, { kind: 'm', size: 34, color: COL.yellow });
          box(NX + 200, y - 45, 410, 90, { fill: hexA(COL.green, .15), stroke: COL.green, lw: 3, r: 14 }); txt(v, NX + 405, y, { kind: 'm', size: 26, color: COL.green, align: 'center' }); }); }],
        ['f8', () => { head('RETURN SENDS IT BACK'); box(NX + 60, 260, 230, 110, { fill: COL.panel2, stroke: COL.yellow, r: 14 }); txt('function', NX + 175, 315, { kind: 'm', size: 28, align: 'center' });
          box(NX + 370, 260, 230, 110, { fill: COL.panel2, stroke: COL.blue, r: 14 }); txt('caller', NX + 485, 315, { kind: 'm', size: 28, align: 'center' });
          arrow(NX + 300, 315, NX + 360, 315, k.e('f8', .6, .4), { color: COL.green, lw: 6 });
          slide(k.e('f8', .6, .7), 0, 30, () => chip('result = "refund please"', NX + 325, 470, { color: COL.green, size: 28, kind: 'm', w: 600 })); }],
        ['f9', () => { head('RETURN  vs  PRINT');
          box(NX + 40, 240, 570, 150, { fill: hexA(COL.green, .1), stroke: COL.green, r: 14 }); txt('return x', NX + 70, 285, { kind: 'm', size: 32, color: COL.green, w: 700 }); txt('caller gets the value', NX + 70, 345, { size: 26, color: COL.txt });
          box(NX + 40, 420, 570, 150, { fill: hexA(COL.red, .1), stroke: COL.red, r: 14 }); txt('print(x)', NX + 70, 465, { kind: 'm', size: 32, color: COL.red, w: 700 }); txt('screen only, caller gets None', NX + 70, 525, { size: 26, color: COL.txt });
          badge(NX + 560, 315, true, k.p('f9', .6, .4), 26); badge(NX + 560, 495, false, k.p('f9', .6, 1.2), 26);
          if (k.on('f10')) stamp('CLASSIC BUG', NX + 380, 620, k.p('f10', .6)); }],
        ['f11', () => { head('DEFAULT = OPTIONAL'); code(k, NX + 50, 250, ['clean_text(t)', '# lower=True used', '', 'clean_text(t, lower=False)', '# keeps CAPITALS'], { size: 30, lh: 56 }); }],
        ['f12', () => { head('TYPE HINTS'); chip('text: str', NX + 160, 290, { color: COL.purple, size: 32, kind: 'm' }); txt('goes in', NX + 320, 290, { size: 26, color: COL.mute });
          chip('-> str', NX + 140, 400, { color: COL.purple, size: 32, kind: 'm' }); txt('comes out', NX + 270, 400, { size: 26, color: COL.mute });
          slide(k.e('f12', .6, 1.8), 0, 20, () => txt('not enforced, but your editor checks them', NX + 40, 520, { size: 26, color: COL.yellow })); }],
      ], NX + NW / 2, 410);
    });
    // ---- phase C: scope + rules
    k.phase('f13', null, () => {
      const gone = k.on('f14') ? k.e('f14', .6) : 0;
      pop(k.p('f13', .8), 640, 430, () => {
        fade(1 - gone * .6, () => { box(220, 200, 840, 440, { fill: hexA(COL.yellow, .05), stroke: COL.yellow, dash: [16, 12], lw: 4, r: 30 });
          txt('inside clean_text()', 260, 245, { kind: 'm', size: 30, color: COL.yellow, w: 700 }); });
        [['text = "refund please"', 380], ['lower = True', 500]].forEach(([s, y], i) => {
          const sc = 1 - eout(clamp((k.t - k.c('f14') - i * .2) / .5)) * (k.on('f14') ? 1 : 0);
          if (sc > .02) { c.save(); c.translate(640, y); c.scale(sc, sc); chip(s, 0, 0, { color: COL.yellow, size: 34, kind: 'm', w: 600 }); c.restore(); }
          else { fade(1 - k.e('f14', .5, 1), () => txt('poof', 640, y, { size: 30, color: COL.mute, align: 'center' })); }
        });
      });
      pop(k.p('f13', .7, .6), 1450, 430, () => { txt('outside', 1450, 300, { kind: 'h', size: 28, color: COL.mute, align: 'center' }); chip('result = "refund please"', 1450, 400, { color: COL.green, size: 32, kind: 'm', w: 600 }); });
      if (k.on('f14')) slide(k.e('f14', .6, 1.2), 0, 20, () => { chip('print(text)  →  NameError', 1450, 520, { color: COL.red, size: 28, kind: 'm' }); });
      if (k.on('f15')) ['one job', 'clear name', 'returns a value', 'easy to test'].forEach((s, i) => {
        const x = 300 + i * 400, p = k.p('f15', .7, i * .45);
        pop(p, x, 790, () => { box(x - 190, 740, 380, 100, { fill: COL.panel, stroke: COL.green, r: 18 }); badge(x - 140, 790, true, 1, 22); txt(s, x - 100, 790, { kind: 'h', size: 30 }); });
      });
    });
  },
};
