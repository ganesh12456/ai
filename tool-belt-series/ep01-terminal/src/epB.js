// Episode 1 · Terminal — part B
SCENES.files = {
  meta: { num: '07', title: 'Make, copy, move, delete', sub: 'files without the mouse', color: COL.orange, icon: 'term' },
  cam: [['f1', { z: 1 }], ['f5', { z: 1.02 }], ['f7', { z: 1.03 }], ['f9', { z: 1.04 }], ['f11', { z: 1 }]],
  mood: [['f1', 'happy'], ['f3', 'wow'], ['f6', 'think'], ['f7', 'idle'], ['f9', 'oops'], ['f11', 'idle']],
  draw(k) {
    k.phase('f1', 'f9', () => {
      // workspace (left): items appear / move / vanish
      pop(k.p('f1', .8), 460, 540, () => {
        box(80, 190, 820, 700, { fill: COL.panel, r: 22 }); txt('support-ai/', 116, 232, { kind: 'm', size: 30, w: 700, color: COL.blue });
        const it = (cue, x, y, nm, kind, col, extra = {}) => { if (!k.on(cue)) return; let s = k.p(cue, .7);
          if (extra.gone && k.on(extra.gone)) s *= 1 - k.e(extra.gone, .6, .4); if (s <= .01) return;
          pop(s, x, y, () => { kind === 'd' ? folderIcon(x, y, 70, col) : fileIcon(x, y, 64, col); txt(extra.name ? extra.name() : nm, x, y + 70, { kind: 'm', size: 24, align: 'center', w: 600 }); }); };
        it('f2', 220, 340, 'data', 'd', COL.blue);
        it('f3', 220, 520, 'data/raw', 'd', COL.cyan, { gone: 'f8' }); if (k.on('f3') && !k.on('f8')) line(220, 390, 220, 470, { color: COL.line, lw: 3, dash: [6, 6] });
        it('f4', 460, 340, 'notes.txt', 'f', COL.yellow);
        if (k.on('f5')) { const m = k.io('f5', 1.0, .8); const x = lerp(460, 700, m); if (m > 0) it('f5', x, 340, 'backup.txt', 'f', COL.yellow, { gone: 'f7', name: () => k.on('f6') && k.since('f6') > 1.2 ? 'old.txt' : 'backup.txt' }); }
        if (k.on('f6') && !k.on('f7')) pop(k.p('f6', .7, 1.2), 700, 460, () => chip('renamed!', 700, 460, { color: COL.orange, size: 24 }));
      });
      const steps = [{ cue: 'f2', cmd: 'mkdir data' }, { cue: 'f3', cmd: 'mkdir -p data/raw' }, { cue: 'f4', cmd: 'touch notes.txt' }, { cue: 'f5', cmd: 'cp notes.txt backup.txt' },
        { cue: 'f6', cmd: 'mv backup.txt old.txt' }, { cue: 'f7', cmd: 'rm old.txt' }, { cue: 'f8', cmd: 'rm -r data/raw' }];
      pop(k.p('f1', .8, .3), 1410, 540, () => termSession(k, RIGHT.x, 190, RIGHT.w, 700, steps, { size: 30 }));
      const tag = [['f2', 'make a folder'], ['f3', '-p = whole chain of folders'], ['f4', 'empty file'], ['f5', 'copy: source → destination'], ['f6', 'move = rename'], ['f7', 'remove a file'], ['f8', '-r = folder + everything inside']];
      tag.forEach(([cue, s], i) => { const nx = tag[i + 1] ? tag[i + 1][0] : 'f9'; if (k.on(cue)) pop(mw(k, cue, nx), 1410, 910, () => chip(s, 1410, 910, { color: COL.orange, size: 30, kind: 'h' })); });
    });
    k.phase('f9', null, () => {
      question(k, 'f9', 'Warning: rm has no undo', COL.red);
      if (k.on('f10')) pop(k.p('f10', .8), 560, 560, () => { bin(560, 560, 1.6, COL.mute); c.save(); c.strokeStyle = COL.red; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(400, 400); c.lineTo(720, 720); c.moveTo(720, 400); c.lineTo(400, 720); c.stroke(); c.restore();
        txt('no recycle bin', 560, 820, { kind: 'h', size: 40, color: COL.red, align: 'center' }); txt('gone forever', 560, 870, { size: 28, color: COL.mute, align: 'center' }); });
      if (k.on('f11')) pop(k.p('f11', .8), 1340, 560, () => { idea(960, 330, 760, 420, 'SAFE HABIT', ['1 ·  ls  first: see what will go', '2 ·  then  rm', '3 ·  careful with  *  = every file'], COL.green); });
    });
  },
};

SCENES.anatomy = {
  meta: { num: '08', title: 'The shape of a command', sub: 'command · flags · arguments', color: COL.blue, icon: 'term' },
  cam: [['n1', { z: 1 }], ['n5', { z: 1.04 }], ['n8', { z: 1 }], ['n11', { z: 1.03 }], ['n12', { z: 1 }]],
  mood: [['n1', 'think'], ['n2', 'idle'], ['n5', 'happy'], ['n8', 'idle'], ['n12', 'happy']],
  draw(k) {
    question(k, 'n1', 'Every command has the same shape', COL.blue);
    k.phase('n1', 'n8', () => {
      const W3 = [['n2', 'n5', 'VERB', 'the action', 'List', 'ls', COL.green], ['n3', 'n6', 'HOW', 'the options', 'in detail', '-l', COL.yellow], ['n4', 'n7', 'WHAT', 'the objects', 'the data folder', 'data/', COL.blue]];
      W3.forEach(([c1, c2, role, sub, eng, cmd, col], i) => { const x = 420 + i * 540;
        if (k.on(c1)) pop(k.p(c1, .8), x, 380, () => { txt(role, x, 290, { kind: 'h', size: 28, color: col, align: 'center' }); box(x - 230, 320, 460, 110, { fill: hexA(col, .12), stroke: col, r: 18, lw: 3 }); txt(eng, x, 376, { kind: 'h', size: 42, align: 'center' }); txt(sub, x, 470, { size: 26, color: COL.mute, align: 'center' }); });
        if (k.on(c2)) { arrow(x, 500, x, 560, k.e(c2, .5), { color: col, lw: 5 });
          pop(k.p(c2, .8, .3), x, 660, () => { box(x - 230, 590, 460, 140, { fill: '#11162a', stroke: col, r: 18, lw: 3 }); txt(cmd, x, 660, { kind: 'm', size: 64, w: 700, align: 'center', color: col });
            txt(['command', 'flags', 'arguments'][i], x, 780, { kind: 'h', size: 34, color: col, align: 'center' }); }); }
      });
      if (k.on('n6')) pop(k.p('n6', .6, 1.4), 960, 870, () => chip('flags start with a dash  -', 960, 870, { color: COL.yellow, size: 28 }));
    });
    k.phase('n8', 'n12', () => {
      const row = (cue, y, l, r, note, col) => { if (!k.on(cue)) return; slide(k.e(cue, .7), -40, 0, () => { box(260, y - 60, 1400, 120, { fill: COL.panel, stroke: col, r: 20, lw: 2 });
        txt(l, 330, y, { kind: 'm', size: 44, w: 700, color: col }); if (r) { txt('=', 860, y, { kind: 'hb', size: 50, color: COL.mute, align: 'center' }); txt(r, 940, y, { kind: 'm', size: 44, w: 700, color: col }); }
        txt(note, 1620, y, { size: 26, color: COL.mute, align: 'right' }); }); };
      row('n8', 300, 'ls -a', null, 'short: one dash, one letter', COL.yellow);
      row('n9', 450, 'ls --all', 'ls -a', 'long: two dashes, a word', COL.yellow);
      row('n10', 600, 'ls -la', 'ls -l -a', 'short flags can join', COL.green);
      row('n11', 750, 'git commit -m "fix bug"', null, 'this flag needs a value', COL.purple);
    });
    k.phase('n12', null, () => {
      pop(k.p('n12', .8), 960, 520, () => { win(360, 230, 1200, 560, 'any command  --help');
        code(k, 400, 300, ['$ ls --help', 'Usage: ls [OPTION]... [FILE]...', 'List information about the FILEs.', '', '  -a, --all     do not ignore entries starting with .', '  -l            use a long listing format', '  -h            human-readable sizes (4.0K, 1.2M)'], { lang: 'sh', size: 28, lh: 62 }); });
      pop(k.p('n12', .7, 2.0), 960, 870, () => chip('never memorise flags: ask the command', 960, 870, { color: COL.green, size: 32, kind: 'h' }));
    });
  },
};

SCENES.read = {
  meta: { num: '09', title: 'Look inside files', sub: 'cat · head · tail · wc · grep', color: COL.cyan, icon: 'term' },
  cam: [['e1', { z: 1 }], ['e3', { z: 1.04 }], ['e4', { z: 1 }], ['e9', { z: 1.03, x: 150 }], ['e12', { z: 1 }]],
  mood: [['e1', 'idle'], ['e3', 'wow'], ['e4', 'happy'], ['e7', 'think'], ['e9', 'happy'], ['e12', 'wow']],
  draw(k) {
    k.phase('e1', 'e9', () => {
      // the long file (left)
      pop(k.p('e1', .8), 460, 540, () => {
        box(120, 190, 680, 700, { fill: '#f3f0e6', stroke: null, r: 16 }); txt('tickets.csv', 160, 230, { kind: 'm', size: 28, w: 700, color: '#2a2f45' });
        txt('1,000,000 lines', 760, 230, { size: 24, color: '#7a7f92', align: 'right', w: 700 });
        for (let i = 0; i < 15; i++) { const y = 280 + i * 40; c.fillStyle = i === 0 ? '#5f6a8a' : '#c9ccd6'; c.fillRect(160, y, i === 0 ? 360 : 300 + hash(i) * 280, 14); }
        if (k.on('e4') && !k.on('e6')) fade(k.e('e4', .4), () => box(140, 262, 640, 220, { fill: 'rgba(79,214,232,.2)', stroke: COL.cyan, r: 10, lw: 4 }));
        if (k.on('e6') && !k.on('e8')) fade(k.e('e6', .4), () => box(140, 702, 640, 140, { fill: 'rgba(255,212,59,.2)', stroke: COL.yellow, r: 10, lw: 4 }));
        if (k.on('e4') && !k.on('e6')) txt('head', 600, 500, { kind: 'h', size: 30, color: COL.cyan });
        if (k.on('e6') && !k.on('e8')) txt('tail', 600, 680, { kind: 'h', size: 30, color: COL.yellow });
      });
      const flood = k.on('e3') && !k.on('e4');
      const steps = [
        { cue: 'e2', cmd: 'cat notes.txt', out: ['buy milk', 'finish stage 0', 'call mom'] },
        { cue: 'e3', cmd: 'cat tickets.csv', out: [] },
        { cue: 'e4', cmd: 'head -n 5 tickets.csv', clear: true, out: [{ s: 'id,text,category', c: COL.yellow }, '1042,charged twice,billing', '1043,reset password,account', '1044,refund please,billing', '1045,app crashes,bug'] },
        { cue: 'e6', cmd: 'tail -n 2 tickets.csv', out: ['999999,change email,account', '1000000,refund not received,billing'] },
        { cue: 'e7', cmd: 'tail -f app.log', clear: true, out: ['12:00:01 server started', '12:00:04 GET /tickets 200', '12:00:07 POST /tickets 201', '12:00:09 POST /tickets 422', '12:00:12 GET /health 200'], stream: 1.1 },
        { cue: 'e8', cmd: 'wc -l tickets.csv', clear: true, out: [{ s: '1000001 tickets.csv', c: COL.txt }] },
      ];
      pop(k.p('e1', .8, .3), 1410, 540, () => {
        const g = termSession(k, RIGHT.x, 190, RIGHT.w, 700, steps, { size: 26 });
        if (flood) { c.save(); rr(RIGHT.x + 2, 236, RIGHT.w - 4, 650, 12); c.clip(); c.fillStyle = '#11162a'; c.fillRect(RIGHT.x, 236, RIGHT.w, 660); const sh = (k.since('e3') * 900) % 40;
          for (let i = 0; i < 18; i++) { const y = 340 + i * 36 - sh; c.fillStyle = '#7d86a3'; c.font = font('m', 22, 500); c.fillText(`${1000 + ((i + Math.floor(k.since('e3') * 22)) * 37) % 9999},some ticket text,billing`, RIGHT.x + 28, y); } c.restore();
          stamp('TOO MUCH!', RIGHT.x + RIGHT.w / 2, 560, k.p('e3', .6, 1.0)); }
        if (k.on('e7') && !k.on('e8')) pop(k.p('e7', .6, 1), RIGHT.x + RIGHT.w - 90, 230, () => chip('● LIVE', RIGHT.x + RIGHT.w - 90, 230, { color: COL.red, size: 22 }));
      });
      const tag = [['e2', 'cat = print whole file'], ['e4', 'head = first lines'], ['e5', 'do this first with any dataset'], ['e6', 'tail = last lines'], ['e7', '-f = keep watching (logs)'], ['e8', 'wc -l = count lines']];
      tag.forEach(([cue, s], i) => { const nx = tag[i + 1] ? tag[i + 1][0] : 'e9'; if (k.on(cue)) pop(mw(k, cue, nx), 1410, 935, () => chip(s, 1410, 935, { color: COL.cyan, size: 30, kind: 'h' })); });
    });
    k.phase('e9', null, () => {
      question(k, 'e9', 'grep = search inside files', COL.cyan);
      const steps = [{ cue: 'e10', cmd: 'grep refund tickets.csv', out: ['1044,refund please,billing', '2310,where is my refund,billing', '1000000,refund not received,billing'], hl: 'refund' },
        { cue: 'e11', cmd: 'grep -i REFUND tickets.csv', out: ['1044,Refund please,billing', '5120,REFUND NOW,billing'], hl: 'efund' },
        { cue: 'e12', cmd: 'grep -r "API_KEY" src/', out: ['src/llm/client.py:4:  key = os.environ["API_KEY"]'], hl: 'API_KEY' }];
      pop(k.p('e9', .8, .3), 960, 560, () => termSession(k, 260, 240, 1400, 600, steps, { size: 32 }));
      const tag = [['e10', 'only lines that contain the word'], ['e11', '-i = ignore upper/lower case'], ['e12', '-r = search every file in a folder']];
      tag.forEach(([cue, s], i) => { const nx = tag[i + 1] ? tag[i + 1][0] : null; if (k.on(cue)) pop(mw(k, cue, nx), 960, 900, () => chip(s, 960, 900, { color: COL.cyan, size: 32, kind: 'h' })); });
    });
  },
};

SCENES.redirect = {
  meta: { num: '10', title: 'Redirects and pipes', sub: 'send output where you want', color: COL.orange, icon: 'term' },
  cam: [['d1', { z: 1.02 }], ['d4', { z: 1.04, y: 60 }], ['d6', { z: 1 }], ['d9', { z: 1.03 }], ['d12', { z: 1.04, x: 100 }], ['d13', { z: 1 }]],
  mood: [['d1', 'think'], ['d3', 'happy'], ['d4', 'oops'], ['d5', 'happy'], ['d7', 'idle'], ['d12', 'wow'], ['d13', 'happy']],
  draw(k) {
    k.phase('d1', 'd6', () => {
      const toFile = k.on('d2') ? k.io('d2', .9) : 0;
      pop(k.p('d1', .8), 960, 330, () => {
        box(760, 250, 400, 150, { fill: COL.panel, stroke: COL.orange, r: 20, lw: 3 }); txt('command', 960, 325, { kind: 'h', size: 40, align: 'center' });
        arrow(560, 325, 750, 325, 1, { color: COL.mute, lw: 5 }); txt('input', 600, 290, { size: 24, color: COL.mute });
        const ex = lerp(1360, 1360, toFile), ey = lerp(325, 325, toFile);
        arrow(1170, 325, 1340, 325, 1, { color: toFile > .5 ? COL.yellow : COL.mute, lw: 5 });
        fade(1 - toFile, () => { laptop(1480, 330, .5, COL.blue); txt('screen', 1480, 420, { size: 24, color: COL.mute, align: 'center' }); });
        fade(toFile, () => { fileIcon(1450, 325, 90, COL.yellow); txt('a file', 1450, 410, { size: 24, color: COL.yellow, align: 'center' }); txt('>', 1255, 270, { kind: 'hb', size: 56, color: COL.yellow, align: 'center' }); });
      });
      if (k.on('d3')) slide(k.e('d3', .7), 0, 30, () => { box(260, 480, 1400, 100, { fill: '#11162a', r: 16 }); code(k, 300, 506, ['$ grep refund tickets.csv > refunds.csv'], { lang: 'sh', size: 36, lh: 50 }); });
      const fileBox = (x, title, lines, col) => { box(x, 620, 640, 280, { fill: '#f3f0e6', stroke: col, r: 14, lw: 4 }); txt(title, x + 30, 655, { kind: 'm', size: 26, w: 700, color: '#2a2f45' }); lines.forEach(([s, a], i) => fade(a, () => txt(s, x + 30, 705 + i * 44, { kind: 'm', size: 24, color: '#2a2f45' }))); };
      if (k.on('d4')) pop(k.p('d4', .8), 600, 760, () => { const r = k.e('d4', .6, 1.2); fileBox(280, '>   replaces', [['old line 1', 1 - r], ['old line 2', 1 - r], ['new results', r]], COL.red); });
      if (k.on('d5')) pop(k.p('d5', .8), 1320, 760, () => { const r = k.e('d5', .6, 1.2); fileBox(1000, '>>  adds to the end', [['old line 1', 1], ['old line 2', 1], ['new results', r]], COL.green); });
    });
    k.phase('d6', 'd13', () => {
      pop(k.p('d6', .8), 960, 250, () => { box(360, 200, 1200, 100, { fill: '#11162a', r: 16 }); code(k, 400, 226, ['$ cat tickets.csv | grep refund | wc -l'], { lang: 'sh', size: 40, lh: 50 }); });
      if (k.on('d7')) {
        const belt = k.e('d7', .8);
        line(160, 640, lerp(160, 1760, belt), 640, { color: '#3a4366', lw: 26 });
        for (let i = 0; i < 24; i++) { const x = 170 + ((i * 70 + k.t * 60) % 1580); if (x < lerp(160, 1760, belt)) line(x, 630, x + 20, 650, { color: '#262d48', lw: 4 }); }
        const ST = [[430, 'cat', 'reads the tickets', 'd9', COL.blue], [960, 'grep refund', 'keeps refund lines', 'd10', COL.yellow], [1490, 'wc -l', 'counts them', 'd11', COL.green]];
        ST.forEach(([x, nm, job, cue, col], i) => pop(k.p('d7', .7, .4 + i * .3), x, 520, () => { person(x, 560, 1.0, k.on(cue) ? col : '#4a5170'); chip(nm, x, 400, { color: k.on(cue) ? col : COL.mute, size: 30, kind: 'm', w: 700 }); if (k.on(cue)) txt(job, x, 730, { size: 26, align: 'center', color: col, w: 700 }); }));
        if (k.on('d8')) pop(k.p('d8', .7), 960, 830, () => chip('each worker does one small job, then passes it on', 960, 840, { color: COL.orange, size: 28 }));
        // items on belt
        const n1 = k.on('d9') ? 7 : 0, n2 = k.on('d10') ? 3 : 0;
        for (let i = 0; i < n1; i++) { const u = (k.t * .25 + i / n1) % 1, x = 520 + u * 350; box(x - 16, 600, 32, 26, { fill: '#e6e9f5', stroke: null, r: 5 }); }
        for (let i = 0; i < n2; i++) { const u = (k.t * .25 + i / n2) % 1, x = 1050 + u * 350; box(x - 16, 600, 32, 26, { fill: COL.yellow, stroke: null, r: 5 }); }
        if (k.on('d12')) pop(k.p('d12', .8), 1700, 520, () => { txt('3', 1700, 520, { kind: 'hb', size: 150, color: COL.green, align: 'center' }); });
      }
    });
    quote(k, 'd13', [['Small tools, connected with pipes.', COL.txt], ['That is the terminal way of thinking.', COL.orange]], COL.orange);
  },
};

SCENES.exit = {
  meta: { num: '11', title: 'Exit codes', sub: 'did it work? 0 or not 0', color: COL.green, icon: 'term' },
  cam: [['x1', { z: 1.03 }], ['x4', { z: 1 }], ['x5', { z: 1.02 }], ['x7', { z: 1 }], ['x10', { z: 1.03 }]],
  mood: [['x1', 'think'], ['x2', 'happy'], ['x3', 'oops'], ['x5', 'think'], ['x8', 'happy'], ['x10', 'idle']],
  draw(k) {
    question(k, 'x1', 'How does the computer know a command worked?', COL.green);
    k.phase('x1', 'x5', () => {
      pop(k.p('x1', .8, .6), 560, 450, () => { box(330, 330, 460, 160, { fill: COL.panel, stroke: COL.line, r: 20 }); txt('command finished', 560, 410, { kind: 'h', size: 34, align: 'center' });
        const flip = k.e('x1', .7, 2.6); c.save(); c.translate(560, 560); c.scale(1, flip); box(-80, -50, 160, 100, { fill: '#e8ecf6', stroke: null, r: 14 }); txt('?', 0, 2, { kind: 'hb', size: 60, color: '#141a2e', align: 'center' }); c.restore();
        txt('a hidden number: the exit code', 560, 650, { size: 26, color: COL.mute, align: 'center' }); });
      if (k.on('x2')) pop(k.p('x2', .8), 1180, 400, () => { txt('0', 1180, 400, { kind: 'hb', size: 140, color: COL.green, align: 'center' }); txt('success', 1180, 500, { kind: 'h', size: 34, color: COL.green, align: 'center' }); });
      if (k.on('x3')) pop(k.p('x3', .8), 1560, 400, () => { txt('1  2  127', 1560, 400, { kind: 'hb', size: 90, color: COL.red, align: 'center' }); txt('something went wrong', 1560, 500, { kind: 'h', size: 34, color: COL.red, align: 'center' }); });
      if (k.on('x4')) slide(k.e('x4', .7), 0, 30, () => { box(960, 600, 860, 290, { fill: '#11162a', r: 16 }); code(k, 990, 630, ['$ ls data', 'tickets.csv', '$ echo $?', '0'], { lang: 'sh', size: 30, lh: 58 }); });
    });
    k.phase('x5', 'x7', () => {
      const S = [[300, 'git push', COL.blue], [760, 'CI runs pytest', COL.purple], [1220, 'exit 1', COL.red], [1640, 'release', COL.green]];
      S.forEach(([x, s, col], i) => pop(k.p('x5', .7, .3 + i * .5), x, 500, () => { box(x - 170, 430, 340, 140, { fill: COL.panel, stroke: col, r: 20, lw: 3 }); txt(s, x, 500, { kind: 'h', size: 34, align: 'center', color: i === 2 ? COL.red : COL.txt }); if (i < 3) arrow(x + 180, 500, S[i + 1][0] - 180, 500, 1, { color: COL.mute, lw: 4 }); }));
      if (k.on('x6')) { pop(k.p('x6', .8), 1440, 500, () => { c.save(); c.translate(1440, 500); c.rotate(-.1); c.fillStyle = COL.red; c.fillRect(-60, -110, 120, 220); c.fillStyle = '#fff'; c.fillRect(-60, -20, 120, 40); c.restore(); });
        pop(k.p('x6', .7, 1.4), 960, 720, () => chip('a failing test blocks bad code from release', 960, 720, { color: COL.red, size: 32, kind: 'h' })); }
    });
    k.phase('x7', null, () => {
      const gate = (y, op, l, r, col, okRun, note) => { box(220, y - 80, 1480, 160, { fill: COL.panel, stroke: col, r: 22, lw: 3 });
        txt(l, 290, y, { kind: 'm', size: 40, w: 700 }); chip(op, 820, y, { color: col, size: 44, kind: 'm', w: 800 }); txt(r, 920, y, { kind: 'm', size: 40, w: 700 });
        txt(note, 1660, y, { size: 26, color: COL.mute, align: 'right' }); };
      if (k.on('x8')) slide(k.e('x8', .7), -40, 0, () => gate(400, '&&', 'pytest', 'git push', COL.green, true, 'only if the first succeeded'));
      if (k.on('x9')) { [[0, 'tests pass → push happens', COL.green], [1, 'tests fail → nothing is pushed', COL.red]].forEach(([i, s, col]) => pop(k.p('x9', .6, .8 + i * 1.4), 700 + i * 560, 540, () => { badge(560 + i * 560, 540, !i, 1, 24); txt(s, 600 + i * 560, 540, { size: 28, w: 700, color: col }); })); }
      if (k.on('x10')) slide(k.e('x10', .7), -40, 0, () => gate(720, '||', 'pytest', 'echo "tests failed!"', COL.orange, false, 'only if the first failed'));
    });
  },
};

SCENES.env = {
  meta: { num: '12', title: 'Environment variables', sub: 'sticky notes for every program', color: COL.yellow, icon: 'term' },
  cam: [['v1', { z: 1 }], ['v3', { z: 1.04 }], ['v4', { z: 1 }], ['v7', { z: 1.03, x: 150 }], ['v9', { z: 1 }], ['v11', { z: 1.04 }], ['v12', { z: 1 }]],
  mood: [['v1', 'think'], ['v3', 'happy'], ['v7', 'wow'], ['v9', 'think'], ['v12', 'happy']],
  draw(k) {
    question(k, 'v1', 'What is an environment variable?', COL.yellow);
    k.phase('v1', 'v9', () => {
      if (k.on('v2')) pop(k.p('v2', .8), 960, 290, () => chip('a named value the shell gives to every program', 960, 290, { color: COL.yellow, size: 30 }));
      if (k.on('v3')) pop(k.p('v3', .8), 480, 610, () => {
        box(100, 400, 760, 470, { fill: '#5a4330', stroke: null, r: 18 }); txt('your desk', 140, 440, { kind: 'h', size: 24, color: '#e8d2b0' });
        sticky(320, 560, .9, ['HOME =', '/home/pitan']); if (k.on('v6')) sticky(640, 600, .9, ['API_KEY =', 'sk-••••'], '#ffb3c7', .05);
        [[260, 'python'], [480, 'uv'], [700, 'pytest']].forEach(([x, s]) => { person(x, 830, .6, COL.blue); txt(s, x, 860, { kind: 'm', size: 20, align: 'center', color: '#e8d2b0' }); });
        txt('every program can read the notes', 480, 920 - 10, { size: 22, color: COL.mute, align: 'center' }); });
      const steps = [{ cue: 'v4', cmd: 'echo $HOME', out: [{ s: '/home/pitan', c: COL.txt }] }, { cue: 'v5', cmd: 'export API_KEY="sk-live-8f3k..."' }, { cue: 'v6', cmd: 'echo $API_KEY', out: [{ s: 'sk-live-8f3k...', c: COL.txt }] }];
      if (k.on('v4')) pop(k.p('v4', .8), 1410, 520, () => termSession(k, RIGHT.x, 380, RIGHT.w, 330, steps, { size: 26 }));
      if (k.on('v7')) pop(k.p('v7', .8), 1410, 820, () => { box(RIGHT.x, 730, RIGHT.w, 170, { fill: '#11162a', stroke: COL.green, r: 16 }); code(k, RIGHT.x + 30, 755, ['import os', 'key = os.environ["API_KEY"]'], { lang: 'py', size: 28, lh: 52 }); });
      if (k.on('v8')) pop(k.p('v8', .7), 1410, 330, () => chip('the key is never written in your code or on GitHub', 1410, 330, { color: COL.green, size: 24 }));
    });
    k.phase('v9', null, () => {
      pop(k.p('v9', .8), 960, 270, () => chip('the most important one:  PATH', 960, 270, { color: COL.yellow, size: 36, kind: 'h' }));
      if (k.on('v10')) {
        pop(k.p('v10', .7), 960, 380, () => txt('PATH = /usr/local/bin : /usr/bin : ~/.local/bin', 960, 380, { kind: 'm', size: 36, w: 700, align: 'center', color: COL.green }));
        const F = [['/usr/local/bin', ['git', 'node'], false], ['/usr/bin', ['python', 'ls'], true], ['~/.local/bin', ['python', 'uv'], null]];
        const scan = k.on('v11') ? k.since('v11') : -1;
        F.forEach(([nm, files, hit], i) => { const x = 160 + i * 560;
          pop(k.p('v10', .7, .6 + i * .3), x + 230, 560, () => { const found = hit === true && scan > 2.2, sk = hit === null && scan > 2.8;
            fade(sk ? .35 : 1, () => { box(x, 460, 460, 200, { fill: COL.panel, stroke: found ? COL.green : COL.line, lw: found ? 4 : 2, r: 16, glow: found ? COL.green : null });
              folderIcon(x + 44, 505, 40, COL.blue); txt(nm, x + 80, 505, { kind: 'm', size: 28, w: 700 }); files.forEach((f, j) => txt(f, x + 44 + j * 180, 600, { kind: 'm', size: 32, color: f === 'python' ? COL.yellow : COL.mute })); });
            if (i < 2) txt(':', x + 510, 560, { kind: 'm', size: 56, color: COL.mute, align: 'center' }); });
          if (hit === false) badge(x + 430, 470, false, scan > 1.0 ? popIn(scan, 1.0, .6) : 0, 28);
          if (hit === true) { badge(x + 430, 470, true, scan > 2.2 ? popIn(scan, 2.2, .6) : 0, 28); if (scan > 2.4) pop(popIn(scan, 2.4, .7), x + 230, 720, () => chip('first match runs', x + 230, 720, { color: COL.green, size: 28 })); }
          if (hit === null && scan > 2.8) pop(popIn(scan, 2.8, .7), x + 230, 720, () => chip('never checked', x + 230, 720, { color: COL.mute, size: 26 }));
        });
        if (k.on('v11')) { const u = eio(clamp(k.since('v11') / 2.2)); fade(1 - k.e('v11', .4, 2.4), () => box(lerp(150, 710, u), 448, 480, 224, { fill: 'rgba(255,212,59,.08)', stroke: COL.yellow, lw: 4, r: 20 })); }
      }
      if (k.on('v12')) slide(k.e('v12', .7), 0, 30, () => { box(460, 780, 1000, 120, { fill: '#11162a', stroke: COL.yellow, r: 16 }); code(k, 500, 800, ['$ which python', '/usr/bin/python'], { lang: 'sh', size: 30, lh: 42 }); });
    });
  },
};

SCENES.run = {
  meta: { num: '13', title: 'Running programs', sub: 'scripts, servers, ports, Ctrl+C', color: COL.purple, icon: 'term' },
  cam: [['u1', { z: 1 }], ['u4', { z: 1 }], ['u6', { z: 1.03, x: -150 }], ['u8', { z: 1.03, x: 150 }], ['u9', { z: 1.04 }], ['u11', { z: 1 }]],
  mood: [['u1', 'idle'], ['u4', 'think'], ['u6', 'idle'], ['u8', 'wow'], ['u9', 'oops'], ['u10', 'happy'], ['u11', 'oops']],
  draw(k) {
    k.phase('u1', 'u6', () => {
      const steps = [{ cue: 'u2', cmd: 'python main.py', out: ['Hello from support-ai!'] }, { cue: 'u3', cmd: 'uv run main.py', out: ['Hello from support-ai!'] },
        { cue: 'u5', cmd: 'uv run uvicorn main:app', clear: true, out: ['INFO:  Started server process', { s: 'INFO:  Uvicorn running on http://127.0.0.1:8000', c: COL.green }, 'INFO:  Waiting for requests...'], hold: true }];
      pop(k.p('u1', .8), 960, 330, () => termSession(k, 260, 170, 1400, 330, steps, { size: 30 }));
      if (k.on('u3')) pop(mw(k, 'u3', 'u4'), 960, 560, () => chip('uv run = the right environment, automatically', 960, 560, { color: COL.purple, size: 30 }));
      if (k.on('u4')) {
        const rowT = (y, label, run, col, endTxt) => { txt(label, 260, y, { kind: 'h', size: 30 }); const L = lerp(620, 1400, run); line(620, y, L, y, { color: col, lw: 14 }); if (endTxt) txt(endTxt, L + 30, y, { size: 26, color: col, w: 700 }); };
        pop(k.p('u4', .7), 960, 700, () => { rowT(650, 'quick program', clamp(k.since('u4') / 1.2) * .25, COL.green, k.since('u4') > 1.2 ? 'done → prompt back' : '');
          rowT(770, 'web server', clamp(k.since('u4') / 6), COL.purple, k.since('u4') > 2 ? 'keeps running…' : ''); });
      }
    });
    k.phase('u6', 'u9', () => {
      pop(k.p('u6', .8), 600, 560, () => {
        box(120, 220, 960, 680, { fill: '#2a2f45', stroke: COL.line, r: 24 }); txt('localhost  =  this computer', 600, 270, { kind: 'h', size: 34, align: 'center' });
        [[300, 3000, false], [600, 5432, false], [900, 8000, k.on('u7')]].forEach(([x, n, open]) => door(x, 620, n, open, open ? COL.yellow : COL.line));
        if (k.on('u7')) pop(k.p('u7', .7, .6), 900, 820, () => chip('port = door number', 900, 820, { color: COL.yellow, size: 26 }));
      });
      if (k.on('u8')) pop(k.p('u8', .8), 1470, 560, () => { box(1140, 300, 660, 460, { fill: '#e8ecf6', stroke: null, r: 18 }); box(1170, 330, 600, 56, { fill: '#ffffff', stroke: '#b8c0d8', r: 28 });
        txt('localhost:8000/health', 1200, 358, { kind: 'm', size: 26, color: '#141a2e', w: 600 }); txt('{"status": "ok"}', 1470, 540, { kind: 'm', size: 40, color: '#1a7a4a', w: 700, align: 'center' }); txt('your own server answered', 1470, 640, { size: 26, color: '#4a5170', align: 'center' }); });
    });
    k.phase('u9', 'u11', () => {
      const pr = k.since('u9') > 1.2 && k.since('u9') < 1.6 ? 1 : 0;
      pop(k.p('u9', .8), 700, 420, () => { keycap(600, 420, 'Ctrl', 200, COL.txt, pr); txt('+', 760, 420, { kind: 'hb', size: 60, color: COL.mute, align: 'center' }); keycap(880, 420, 'C', 150, COL.txt, pr); });
      if (k.on('u9')) pop(k.p('u9', .8, .4), 1400, 430, () => { box(1100, 290, 620, 280, { fill: '#11162a', r: 16 }); code(k, 1130, 320, ['INFO:  Waiting for requests...', k.since('u9') > 1.4 ? '^C' : '', k.since('u9') > 1.6 ? 'INFO:  Shutting down' : ''], { lang: 'sh', size: 24, lh: 46 });
        if (k.since('u9') > 1.8) promptPS(1130, 500, 24, '~/support-ai', '', 0, BLINK(k)); });
      if (k.on('u10')) pop(k.p('u10', .8), 960, 750, () => chip('the emergency brake: stuck? running forever? Ctrl+C', 960, 750, { color: COL.purple, size: 32, kind: 'h' }));
    });
    k.phase('u11', null, () => {
      question(k, 'u11', 'Address already in use?', COL.red);
      mistake(k, 'u11', 360, 300, 1200, 'uv run uvicorn main:app', 'ERROR: [Errno 98] address already in use', 'find the old terminal → Ctrl+C', 'an old server is still running behind door 8000', { goodAt: 3.0 });
    });
  },
};

SCENES.script = {
  meta: { num: '14', title: 'Shell scripts', sub: 'save commands, repeat forever', color: COL.blue, icon: 'term' },
  cam: [['k1', { z: 1.02 }], ['k3', { z: 1.03 }], ['k4', { z: 1 }], ['k6', { z: 1.02 }], ['k7', { z: 1 }]],
  mood: [['k1', 'idle'], ['k3', 'think'], ['k5', 'happy'], ['k6', 'wow'], ['k7', 'happy']],
  draw(k) {
    question(k, 'k1', 'Typing the same commands again and again?', COL.blue);
    const L = [{ s: '#!/bin/bash', cue: 'k3' }, { s: 'mkdir -p data src tests', cue: 'k4' }, { s: 'touch data/tickets.csv', cue: 'k4', d: .5 }, { s: 'uv add pandas pytest', cue: 'k4', d: 1.0 }, { s: 'uv run pytest', cue: 'k4', d: 1.5 }];
    let g;
    if (k.on('k2')) pop(k.p('k2', .8), 520, 520, () => { win(100, 260, 840, 460, 'setup.sh'); g = code(k, 150, 330, L, { lang: 'sh', size: 32, lh: 68 }); });
    if (g) mark(span(g, 0, '#!/bin/bash'), mw(k, 'k3', 'k4'), COL.yellow, 'which shell runs this file', 'below', 26);
    if (k.on('k2')) pop(k.p('k2', .7, .6), 520, 770, () => chip('just a text file of commands, one per line', 520, 770, { color: COL.blue, size: 26 }));
    const steps = [{ cue: 'k5', cmd: 'bash setup.sh', out: ['Created data/ src/ tests/', 'Added pandas, pytest', { s: '======= 3 passed in 0.21s =======', c: COL.green }], stream: .5 }];
    if (k.on('k5')) pop(k.p('k5', .8), 1410, 490, () => termSession(k, RIGHT.x, 260, RIGHT.w, 360, steps, { size: 26 }));
    if (k.on('k6')) pop(k.p('k6', .8), 1410, 700, () => chip('5 steps  →  1 command  ·  same every time', 1410, 700, { color: COL.green, size: 32, kind: 'h' }));
    if (k.on('k7')) pop(k.p('k7', .8), 1380, 820, () => { server(1070, 830, .45, COL.purple, k.t); txt('CI pipeline = a script running on a server', 1150, 830, { kind: 'h', size: 26 }); });
  },
};

SCENES.mission = {
  meta: { num: '15', title: 'Your mission', sub: 'practise without the video', color: COL.green, icon: 'term' },
  cam: [['q1', { z: 1.02 }], ['q5', { z: 1.03, y: 40 }], ['q10', { z: 1 }], ['q11', { z: 1.04 }]],
  mood: [['q1', 'happy'], ['q5', 'think'], ['q10', 'wow'], ['q11', 'happy']],
  draw(k) {
    k.phase('q1', 'q11', () => {
      pop(k.p('q1', .8), 960, 520, () => {
        box(220, 140, 1480, 790, { fill: COL.panel, stroke: COL.green, r: 28, lw: 3 }); txt('Terminal mission', 280, 210, { kind: 'hb', size: 50 });
        chip('no video, no tutorial', 1500, 210, { color: COL.yellow, size: 26 });
        const T = ['Open Git Bash and go to your projects folder', 'Create support-ai with data, src and tests inside', 'Create an empty data/tickets.csv', 'Write 3 lines into it with echo and >>', 'Count the lines with wc -l', 'Find one ticket with grep', 'Print the exit code of your last command', 'Delete a test file safely: ls first, then rm'];
        T.forEach((s, i) => { const cue = 'q' + (i + 2), y = 300 + i * 76; if (!k.on(cue)) return;
          slide(k.e(cue, .6), -40, 0, () => { numBadge(310, y, i + 1, COL.green, 24); txt(s, 360, y, { size: 32, w: 600 }); }); });
      });
      if (k.on('q10')) pop(k.p('q10', .8), 1480, 860, () => chip('all 8 in under 15 minutes = passed', 1400, 880, { color: COL.green, size: 30, kind: 'h', fill: '#0d1120' }));
    });
    k.phase('q11', null, () => {
      pop(k.p('q11', .9), 960, 460, () => { icon('py', 960, 380, 120, COL.yellow); txt('NEXT  ·  EPISODE 2', 960, 560, { kind: 'h', size: 34, color: COL.mute, align: 'center' }); txt('Python', 960, 650, { kind: 'hb', size: 100, align: 'center' });
        txt('functions · classes · environments', 960, 750, { size: 32, color: COL.mute, align: 'center' }); });
    });
  },
};
