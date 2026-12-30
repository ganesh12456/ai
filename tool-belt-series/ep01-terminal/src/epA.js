// Episode 1 · Terminal — part A
const LEFT = { x: 80, w: 820 }, RIGHT = { x: 980, w: 860 };

SCENES.intro = {
  meta: { num: '00', title: 'Episode 1 · The Terminal', sub: '', color: COL.green, icon: 'term' },
  cam: [['a', { z: 1.06 }], ['b', { z: 1.02 }], ['c', { z: 1 }], ['d', { z: 1.05 }]],
  mood: [['a', 'happy'], ['c', 'think'], ['d', 'happy']],
  draw(k) {
    k.phase('a', 'c', () => {
      pop(k.p('a', .9), 960, 360, () => icon('term', 960, 330, 130, COL.green));
      slide(k.e('a', .7, .4), 0, 40, () => { txt('TOOL BELT  ·  EPISODE 1', 960, 520, { kind: 'h', size: 34, color: COL.mute, align: 'center' }); txt('The Terminal', 960, 610, { kind: 'hb', size: 110, align: 'center' }); });
      if (k.on('b')) pop(k.p('b', .7), 960, 740, () => chip('from zero  ·  no experience needed', 960, 740, { color: COL.green, size: 34 }));
    });
    k.phase('c', null, () => {
      const Q = [['1', 'Why do I need it?', COL.yellow], ['2', 'What is it like in real life?', COL.blue], ['3', 'How does it work?', COL.green], ['4', 'What mistakes do beginners make?', COL.red]];
      Q.forEach(([n, s, col], i) => { const y = 230 + i * 140, p = k.p('c', .7, .3 + i * 1.3);
        pop(p, 960, y, () => { box(420, y - 55, 1080, 110, { fill: COL.panel, stroke: col, r: 22, lw: 3 }); numBadge(490, y, n, col, 32); txt(s, 550, y + 2, { kind: 'h', size: 44 }); }); });
      if (k.on('d')) pop(k.p('d', .8), 960, 860, () => chip('open your laptop and type along', 960, 860, { color: COL.green, size: 34, kind: 'h' }));
    });
  },
};

SCENES.why = {
  meta: { num: '01', title: 'Why the terminal?', sub: 'buttons vs. commands', color: COL.yellow, icon: 'term' },
  cam: [['w1', { z: 1.02 }], ['w3', { z: 1.03 }], ['w4', { z: 1.02 }], ['w5', { z: 1 }], ['w9', { z: 1.04 }]],
  mood: [['w1', 'think'], ['w3', 'idle'], ['w4', 'happy'], ['w5', 'idle'], ['w9', 'happy']],
  draw(k) {
    question(k, 'w1', 'Why type text when apps have buttons?', COL.yellow);
    k.phase('w1', 'w2', () => {
      pop(k.p('w1', .8, .5), 490, 560, () => appWindow(180, 330, 620, 380, COL.blue));
      pop(k.p('w1', .8, 1.0), 1430, 560, () => { win(1120, 330, 620, 380, 'terminal'); promptPS(1150, 430, 30, '~', 'ls -la', 6, false); promptPS(1150, 490, 30, '~', 'git status', 10, false); promptPS(1150, 550, 30, '~', '', 0, BLINK(k)); });
      if (k.on('w1')) pop(k.p('w1', .6, 1.6), 960, 520, () => txt('vs', 960, 520, { kind: 'hb', size: 60, color: COL.mute, align: 'center' }));
    });
    k.phase('w2', 'w5', () => {
      pop(k.p('w2', .8), 960, 260, () => chip('think of a restaurant', 960, 260, { color: COL.yellow, size: 34, kind: 'h' }));
      if (k.on('w3')) pop(k.p('w3', .8), 480, 590, () => {
        box(220, 330, 520, 470, { fill: '#f6f0e0', stroke: null, r: 18 }); txt('MENU', 480, 380, { kind: 'hb', size: 40, color: '#5a4a2a', align: 'center' });
        [['Dosa', '#e8a33d'], ['Idli', '#d9d2c0'], ['Biryani', '#d9772b']].forEach(([s, col], i) => { const y = 450 + i * 105; box(260, y, 120, 84, { fill: col, stroke: null, r: 12 }); txt(s, 410, y + 42, { kind: 'h', size: 32, color: '#3a3020' }); });
        txt('APP  =  picture menu', 480, 840, { kind: 'h', size: 34, color: COL.blue, align: 'center' }); txt('you can only pick what is printed', 480, 885, { size: 26, color: COL.mute, align: 'center' });
      });
      if (k.on('w4')) pop(k.p('w4', .8), 1440, 590, () => {
        person(1330, 640, 1.6, '#f0f3fa', { hat: true }); person(1600, 660, 1.3, COL.yellow);
        bubble(1480, 390, 440, 90, 'masala dosa, extra crispy, no onion', '#e8ecf6', '#141a2e', 24);
        txt('TERMINAL  =  talk to the chef', 1440, 840, { kind: 'h', size: 34, color: COL.green, align: 'center' }); txt('ask for anything, in any combination', 1440, 885, { size: 26, color: COL.mute, align: 'center' });
      });
    });
    k.phase('w5', 'w9', () => {
      pop(k.p('w5', .7), 960, 260, () => chip('3 reasons for AI engineers', 960, 260, { color: COL.yellow, size: 34, kind: 'h' }));
      const R = [['w6', '1', 'Servers have no screen', 'AI models run on machines with only a terminal', COL.blue], ['w7', '2', 'AI tools live here', 'git · uv · docker · pytest', COL.green], ['w8', '3', 'Commands repeat exactly', 'a click cannot be saved, a command can', COL.purple]];
      R.forEach(([cue, n, t1, t2, col], i) => { if (!k.on(cue)) return; const x = 120 + i * 580;
        pop(k.p(cue, .8), x + 270, 580, () => { box(x, 340, 540, 500, { fill: COL.panel, stroke: col, r: 24, lw: 3 }); numBadge(x + 60, 400, n, col, 30);
          if (i === 0) server(x + 270, 560, .9, col, k.t);
          if (i === 1) ['git', 'uv', 'docker', 'pytest'].forEach((s, j) => chip(s, x + 150 + (j % 2) * 240, 520 + Math.floor(j / 2) * 80, { color: col, size: 30, kind: 'm' }));
          if (i === 2) { c.save(); c.strokeStyle = col; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.arc(x + 270, 560, 80, -.4, Math.PI * 1.6); c.stroke(); c.restore(); arrow(x + 330, 480, x + 344, 520, 1, { color: col, lw: 10, head: 30 }); }
          txt(t1, x + 270, 730, { kind: 'h', size: 34, align: 'center' }); txt(t2, x + 270, 785, { size: 24, color: COL.mute, align: 'center', maxW: 500 }); }); });
    });
    quote(k, 'w9', [['Buttons are for USING a computer.', COL.txt], ['The terminal is for CONTROLLING it.', COL.yellow]], COL.yellow);
  },
};

SCENES.shell = {
  meta: { num: '02', title: 'Terminal vs shell', sub: 'and which one to use on Windows', color: COL.blue, icon: 'term' },
  cam: [['s1', { z: 1.04 }], ['s2', { z: 1.03, x: -150 }], ['s3', { z: 1.03, x: 150 }], ['s4', { z: 1 }], ['s5', { z: 1 }], ['s9', { z: 1.03 }]],
  mood: [['s1', 'think'], ['s3', 'happy'], ['s5', 'think'], ['s9', 'happy']],
  draw(k) {
    question(k, 's1', 'Terminal and shell: are they the same?', COL.blue);
    k.phase('s1', 's5', () => {
      pop(k.p('s1', .8, .6), 520, 330, () => txt('TERMINAL', 520, 330, { kind: 'hb', size: 64, color: COL.green, align: 'center' }));
      pop(k.p('s1', .8, 1.0), 1400, 330, () => txt('SHELL', 1400, 330, { kind: 'hb', size: 64, color: COL.blue, align: 'center' }));
      if (k.on('s2')) pop(k.p('s2', .8), 520, 600, () => { phone(520, 600, 1.1, COL.green); txt('the window', 520, 800, { kind: 'h', size: 34, align: 'center' }); txt('shows text, takes your typing', 520, 845, { size: 26, color: COL.mute, align: 'center' }); });
      if (k.on('s3')) pop(k.p('s3', .8), 1400, 600, () => { person(1400, 640, 1.5, COL.blue); txt('the one who understands', 1400, 800, { kind: 'h', size: 34, align: 'center' }); txt('reads your command and runs it', 1400, 845, { size: 26, color: COL.mute, align: 'center' }); });
      if (k.on('s3')) { const p = k.e('s3', .8, .5); c.save(); c.strokeStyle = hexA(COL.yellow, .8); c.lineWidth = 5; c.setLineDash([12, 12]); c.lineDashOffset = -k.t * 40; c.beginPath(); c.moveTo(640, 560); c.lineTo(lerp(640, 1290, p), 560); c.stroke(); c.restore(); }
      if (k.on('s4')) ['bash', 'zsh', 'PowerShell'].forEach((s, i) => pop(k.p('s4', .6, i * .5), 1180 + i * 200, 440, () => chip(s, 1180 + i * 200, 440, { color: COL.blue, size: 28, kind: 'm' })));
    });
    k.phase('s5', null, () => {
      pop(k.p('s5', .7), 960, 260, () => chip('on Windows you have 3 choices', 960, 260, { color: COL.blue, size: 34, kind: 'h' }));
      const O = [['s6', 'PowerShell', 'built into Windows', 'commands differ from most tutorials', COL.yellow, false], ['s7', 'Git Bash', 'free with Git', 'same commands as Linux', COL.green, true], ['s8', 'WSL', 'real Linux inside Windows', 'best for servers & docker later', COL.blue, true]];
      O.forEach(([cue, nm, a, b, col, ok], i) => { if (!k.on(cue)) return; const x = 120 + i * 580;
        pop(k.p(cue, .8), x + 270, 580, () => { box(x, 340, 540, 470, { fill: COL.panel, stroke: k.on('s9') && ok ? COL.green : col, r: 24, lw: k.on('s9') && ok ? 5 : 3, glow: k.on('s9') && ok ? COL.green : null });
          icon('term', x + 270, 470, 70, col); txt(nm, x + 270, 600, { kind: 'hb', size: 48, align: 'center' }); txt(a, x + 270, 665, { size: 28, color: COL.txt, align: 'center' }); txt(b, x + 270, 710, { size: 24, color: COL.mute, align: 'center' }); });
        if (k.on('s9')) badge(x + 500, 360, ok, k.p('s9', .6, i * .3), 32); });
      if (k.on('s9')) pop(k.p('s9', .8, 1.2), 960, 880, () => chip('for this course: Git Bash or WSL', 960, 880, { color: COL.green, size: 34, kind: 'h' }));
    });
  },
};

SCENES.prompt = {
  meta: { num: '03', title: 'Reading the prompt', sub: 'the shell saying: I am ready', color: COL.green, icon: 'term' },
  cam: [['p1', { z: 1.05 }], ['p3', { z: 1.04, x: -80 }], ['p5', { z: 1.03 }], ['p6', { z: 1.02 }], ['p8', { z: 1 }]],
  mood: [['p1', 'idle'], ['p2', 'happy'], ['p3', 'think'], ['p6', 'happy'], ['p8', 'oops']],
  draw(k) {
    k.phase('p1', 'p8', () => {
      const X = 200, Y = 300, S = 46;
      pop(k.p('p1', .8), 960, 470, () => {
        win(140, 220, 1640, 520, 'Git Bash');
        const typing = k.on('p6'), ch = typed(k, 'p6', 'echo hello', .3, 8);
        promptPS(X, Y, S, '~/support-ai', typing ? 'echo hello' : '', ch, !typing && BLINK(k), true);
        if (k.on('p7')) { txt('hello', X, Y + 90, { kind: 'm', size: S, color: COL.txt }); promptPS(X, Y + 180, S, '~/support-ai', '', 0, BLINK(k), true); }
      });
      c.save(); c.font = font('m', S, 600); const wU = c.measureText('pitan@laptop').width, wC = c.measureText(':').width, wP = c.measureText('~/support-ai').width, wD = c.measureText('$').width; c.restore();
      const ry = Y - 34;
      if (k.on('p2')) pop(mw(k, 'p2', 'p3'), 1300, 200, () => { bubble(1360, 170, 380, 80, 'I am ready. Tell me what to do.', '#e8ecf6', '#141a2e', 26); });
      mark({ x: X - 8, y: ry, w: wU + 16, h: 68 }, mw(k, 'p3', 'p6'), COL.green, 'who: user @ computer', 'above', 28);
      mark({ x: X + wU + wC - 8, y: ry, w: wP + 16, h: 68 }, mw(k, 'p4', 'p6'), COL.blue, 'where: the folder you are in', 'below', 28);
      mark({ x: X + wU + wC + wP - 6, y: ry, w: wD + 12, h: 68 }, mw(k, 'p5', 'p6'), COL.yellow, 'end of prompt', 'right', 28);
      if (k.on('p7')) [['1', 'you type', 560], ['2', 'it runs', 960], ['3', 'new prompt, ready again', 1360]].forEach(([n, s, x], i) => pop(k.p('p7', .6, .6 + i * .6), x, 830, () => { numBadge(x - 140, 830, n, COL.green, 24); txt(s, x - 104, 830, { kind: 'h', size: 30 }); }));
    });
    k.phase('p8', null, () => {
      question(k, 'p8', 'The $ in tutorials', COL.red);
      mistake(k, 'p8', 360, 300, 1200, '$ echo hello', 'bash: $: command not found', 'echo hello', 'the $ only means: type this in the terminal', { goodAt: 2.2 });
    });
  },
};

SCENES.tree = {
  meta: { num: '04', title: 'Folders are a tree', sub: 'root, home, and Windows drives', color: COL.cyan, icon: 'term' },
  cam: [['r1', { z: 1.02 }], ['r4', { z: 1.03, y: 30 }], ['r6', { z: 1.02, x: 80 }], ['r8', { z: 1.03, y: 60 }]],
  mood: [['r1', 'think'], ['r2', 'idle'], ['r4', 'happy'], ['r6', 'think'], ['r8', 'happy']],
  draw(k) {
    question(k, 'r1', 'How are files organised?', COL.cyan);
    // Linux tree (left)
    const N = [['/', 450, 280, -1, 'd'], ['bin', 220, 420, 0, 'd'], ['home', 450, 420, 0, 'd'], ['usr', 680, 420, 0, 'd'], ['pitan', 450, 560, 2, 'd'], ['support-ai', 450, 700, 4, 'd'], ['data', 300, 840, 5, 'd'], ['src', 600, 840, 5, 'd']];
    const route = [0, 2, 4, 5];
    if (k.on('r1')) N.forEach(([nm, x, y, par, kind], i) => {
      const p = k.p('r1', .7, .4 + i * .12);
      const lit = (i === 0 && k.on('r2')) || (k.on('r3') && i > 0) ;
      const onRoute = k.on('r5') && route.includes(i);
      if (par >= 0) { const [, px, py] = N[par]; fade(p, () => { c.save(); c.strokeStyle = onRoute && route.includes(par) ? COL.yellow : k.on('r3') ? hexA(COL.green, .8) : COL.line; c.lineWidth = onRoute ? 8 : 5; c.beginPath(); c.moveTo(px, py + 34); c.bezierCurveTo(px, py + 80, x, y - 80, x, y - 34); c.stroke(); c.restore(); }); }
      pop(p, x, y, () => { box(x - 96, y - 34, 192, 68, { fill: COL.panel, stroke: onRoute ? COL.yellow : (lit ? COL.cyan : COL.line), lw: onRoute ? 4 : 2, r: 14 }); txt(nm, x, y + 1, { kind: 'm', size: 28, w: 700, align: 'center' }); });
    });
    if (k.on('r2')) pop(mw(k, 'r2', 'r4'), 700, 280, () => chip('root  =  /', 700, 280, { color: COL.cyan, size: 30, kind: 'h' }));
    if (k.on('r4')) { pop(k.p('r4', .7), 720, 560, () => { chip('home  =  ~', 720, 560, { color: COL.green, size: 30, kind: 'h' }); }); }
    if (k.on('r5')) pop(k.p('r5', .7, .5), 760, 700, () => chip('~/support-ai', 780, 700, { color: COL.yellow, size: 30, kind: 'm', w: 700 }));
    // Windows (right)
    if (k.on('r6')) pop(k.p('r6', .8), 1420, 420, () => {
      box(1000, 250, 840, 330, { fill: COL.panel, r: 22 }); txt('WINDOWS', 1040, 296, { kind: 'h', size: 26, color: COL.mute });
      [['C:\\', 1210], ['D:\\', 1630]].forEach(([d, x]) => { box(x - 130, 340, 260, 90, { fill: '#1f2a4a', stroke: COL.blue, r: 16, lw: 3 }); txt(d, x, 386, { kind: 'm', size: 40, w: 700, align: 'center', color: COL.blue });
        [x - 70, x + 70].forEach((cx) => { line(x, 430, cx, 490, { color: COL.line, lw: 4 }); folderIcon(cx, 520, 44, COL.blue); }); });
      txt('each drive has its own tree', 1420, 560, { size: 26, color: COL.mute, align: 'center' });
    });
    if (k.on('r7')) pop(k.p('r7', .8), 1420, 740, () => {
      box(1000, 610, 840, 260, { fill: COL.panel, stroke: COL.green, r: 22, lw: 3 }); txt('GIT BASH', 1040, 650, { kind: 'h', size: 26, color: COL.green });
      txt('/', 1420, 690, { kind: 'm', size: 44, w: 700, align: 'center' });
      [['/c', 1250, 'C:\\'], ['/d', 1590, 'D:\\']].forEach(([s, x, w]) => { line(1420, 715, x, 770, { color: COL.green, lw: 4 }); chip(s, x, 800, { color: COL.green, size: 32, kind: 'm', w: 700 }); txt('= ' + w, x + 70, 800, { kind: 'm', size: 26, color: COL.mute }); });
    });
    if (k.on('r8')) { dim(k.e('r8', .4) * .85); pop(k.p('r8', .8), 960, 560, () => {
      box(300, 420, 1320, 280, { fill: '#121830', stroke: COL.yellow, r: 26, lw: 3 });
      txt('D:\\projects', 620, 520, { kind: 'm', size: 54, w: 700, align: 'center' }); arrow(860, 520, 1040, 520, k.e('r8', .6, .8), { color: COL.yellow, lw: 6 });
      txt('/d/projects', 1310, 520, { kind: 'm', size: 54, w: 700, align: 'center', color: COL.green });
      txt('drive becomes a folder  ·  backslash \\ becomes forward slash /', 960, 630, { size: 28, color: COL.mute, align: 'center' }); }); }
  },
};

SCENES.move = {
  meta: { num: '05', title: 'Moving around', sub: 'pwd · ls · cd · tab · up arrow', color: COL.green, icon: 'term' },
  cam: [['m1', { z: 1 }], ['m6', { z: 1.02 }], ['m9', { z: 1 }], ['m12', { z: 1.02 }]],
  mood: [['m1', 'idle'], ['m2', 'think'], ['m5', 'wow'], ['m6', 'happy'], ['m9', 'happy'], ['m12', 'oops']],
  draw(k) {
    k.phase('m1', 'm9', () => {
      // mini tree with pin
      const N = { pitan: [260, 260], 'support-ai': [330, 400], data: [400, 540], src: [400, 660], 'README.md': [400, 780] };
      pop(k.p('m1', .8), 460, 520, () => {
        box(80, 190, 820, 700, { fill: COL.panel, r: 22 }); txt('YOUR FILES', 116, 228, { kind: 'h', size: 24, color: COL.mute });
        line(270, 290, 270, 400, { color: COL.line, lw: 4 }); line(270, 400, 290, 400, { color: COL.line, lw: 4 });
        ['data', 'src', 'README.md'].forEach((n) => { line(340, 430, 340, N[n][1], { color: COL.line, lw: 4 }); line(340, N[n][1], 360, N[n][1], { color: COL.line, lw: 4 }); });
        Object.entries(N).forEach(([n, [x, y]]) => { const lit = k.on('m3') && !k.on('m6') && ['data', 'src', 'README.md'].includes(n);
          if (lit) box(x - 36, y - 34, tw(n, 'm', 30, 700) + 110, 68, { fill: hexA(COL.green, .15), stroke: COL.green, r: 12, lw: 3 });
          treeNode(x, y, n === 'pitan' ? 'pitan  (~)' : n, n === 'README.md' ? 'f' : 'd', COL.blue); });
        if (k.on('m5') && !k.on('m6')) fade(k.e('m5', .5), () => { treeNode(600, 540, '.env', 'f', COL.yellow, { tc: COL.yellow }); treeNode(600, 660, '.git', 'd', COL.yellow, { tc: COL.yellow }); txt('hidden', 640, 740, { size: 24, color: COL.yellow }); });
        let [px, py] = N['support-ai'];
        if (k.on('m6')) { const f = k.io('m6', .9); px = lerp(px, N.data[0], f); py = lerp(py, N.data[1], f); }
        if (k.on('m7')) { const f = k.io('m7', .9); px = lerp(N.data[0], N['support-ai'][0], f); py = lerp(N.data[1], N['support-ai'][1], f); }
        if (k.on('m8')) { const f = k.io('m8', .9); px = lerp(N['support-ai'][0], N.pitan[0], f); py = lerp(N['support-ai'][1], N.pitan[1], f); }
        pin(px - 70, py + 30, COL.green, 'you');
      });
      const steps = [
        { cue: 'm2', cmd: 'pwd', out: [{ s: '/home/pitan/support-ai', c: COL.txt }] },
        { cue: 'm3', cmd: 'ls', out: [{ s: 'data   src   README.md', c: COL.blue }] },
        { cue: 'm4', cmd: 'ls -l', out: ['drwxr-xr-x  4.0K  Dec 29  data', 'drwxr-xr-x  4.0K  Dec 29  src', '-rw-r--r--   120  Dec 29  README.md'] },
        { cue: 'm5', cmd: 'ls -a', out: [{ s: '.  ..  .env  .git  data  src  README.md', c: COL.blue }], hl: '.env' },
        { cue: 'm6', cmd: 'cd data', newPath: '~/support-ai/data' },
        { cue: 'm7', cmd: 'cd ..', path: '~/support-ai/data', newPath: '~/support-ai' },
        { cue: 'm8', cmd: 'cd ~', newPath: '~' },
      ];
      pop(k.p('m1', .8, .3), RIGHT.x + RIGHT.w / 2, 540, () => termSession(k, RIGHT.x, 190, RIGHT.w, 700, steps, { size: 28 }));
      const tag = [['m2', 'where am I?'], ['m3', "what's here?"], ['m4', '-l = details'], ['m5', '-a = show hidden'], ['m6', 'go into a folder'], ['m7', 'go up one level'], ['m8', 'go home']];
      tag.forEach(([cue, s], i) => { const nx = tag[i + 1] ? tag[i + 1][0] : 'm9'; if (k.on(cue)) pop(mw(k, cue, nx), 1410, 930 - 20, () => chip(s, 1410, 910, { color: COL.yellow, size: 30, kind: 'h' })); });
    });
    k.phase('m9', 'm12', () => {
      pop(k.p('m9', .8), 960, 260, () => chip('two keys that save hours', 960, 260, { color: COL.green, size: 34, kind: 'h' }));
      if (k.on('m10')) { const pr = k.since('m10') > 1.6 && k.since('m10') < 2.0 ? 1 : 0;
        pop(k.p('m10', .8), 480, 560, () => { keycap(480, 440, 'TAB', 220, COL.txt, pr); box(150, 560, 660, 240, { fill: '#11162a', r: 18 });
          const done = k.since('m10') > 1.9; promptPS(180, 630, 30, '~', done ? 'cd support-ai/' : 'cd sup', 99, BLINK(k));
          if (done) txt('the shell finished the name!', 180, 720, { size: 26, color: COL.green, w: 700 }); }); }
      if (k.on('m11')) { const pr = k.since('m11') > 1.2 && k.since('m11') < 1.6 ? 1 : 0;
        pop(k.p('m11', .8), 1440, 560, () => { keycap(1440, 440, '↑', 150, COL.txt, pr); box(1110, 560, 660, 240, { fill: '#11162a', r: 18 });
          const done = k.since('m11') > 1.5; promptPS(1140, 630, 30, '~', done ? 'ls -la data' : '', 99, BLINK(k));
          if (done) txt('your last command is back', 1140, 720, { size: 26, color: COL.green, w: 700 }); }); }
    });
    k.phase('m12', null, () => {
      question(k, 'm12', 'No such file or directory?', COL.red);
      mistake(k, 'm12', 360, 300, 1200, 'cd tickets', 'bash: cd: tickets: No such file or directory', 'pwd   then   ls', 'you were in the wrong folder. Always check where you are first.', { goodAt: 3.0 });
    });
  },
};

SCENES.paths = {
  meta: { num: '06', title: 'Paths', sub: 'absolute, relative, and spaces', color: COL.purple, icon: 'term' },
  cam: [['a1', { z: 1.02 }], ['a3', { z: 1.02 }], ['a4', { z: 1.02 }], ['a5', { z: 1 }], ['a7', { z: 1 }], ['a9', { z: 1.04 }], ['a11', { z: 1 }]],
  mood: [['a1', 'idle'], ['a2', 'think'], ['a5', 'idle'], ['a7', 'wow'], ['a9', 'oops'], ['a10', 'happy']],
  draw(k) {
    k.phase('a1', 'a7', () => question(k, 'a1', 'A path = the address of a file', COL.purple));
    k.phase('a1', 'a5', () => {
      pop(k.p('a1', .8, .6), 960, 290, () => txt('/home/pitan/support-ai/data/tickets.csv', 960, 290, { kind: 'm', size: 40, w: 700, align: 'center', color: COL.txt }));
      if (k.on('a2')) pop(k.p('a2', .7), 960, 380, () => chip('like giving directions', 960, 380, { color: COL.purple, size: 30 }));
      if (k.on('a3')) pop(k.p('a3', .8), 480, 640, () => {
        box(120, 460, 720, 400, { fill: COL.panel, stroke: COL.yellow, r: 24, lw: 3 }); txt('ABSOLUTE', 160, 510, { kind: 'hb', size: 40, color: COL.yellow });
        envelope(260, 640, 1.1, COL.yellow); ['India', 'Hyderabad', 'Street 5', 'House 12'].forEach((s, i) => txt((i ? '› ' : '') + s, 380, 590 + i * 40, { size: 28, w: 700 }));
        txt('starts with /  ·  works from anywhere', 480, 810, { size: 26, color: COL.mute, align: 'center' }); });
      if (k.on('a4')) pop(k.p('a4', .8), 1440, 640, () => {
        box(1080, 460, 720, 400, { fill: COL.panel, stroke: COL.cyan, r: 24, lw: 3 }); txt('RELATIVE', 1120, 510, { kind: 'hb', size: 40, color: COL.cyan });
        person(1200, 700, 1.1, COL.cyan); arrow(1280, 640, 1440, 640, 1, { color: COL.cyan, lw: 6 }); arrow(1440, 640, 1440, 570, 1, { color: COL.cyan, lw: 6 });
        txt('"2nd door on the left"', 1470, 690, { size: 30, w: 700 });
        txt('only works from where you stand', 1440, 810, { size: 26, color: COL.mute, align: 'center' }); });
    });
    k.phase('a5', 'a7', () => {
      [['.', 'this folder', COL.green, 520], ['..', 'the parent folder (one level up)', COL.yellow, 1300]].forEach(([s, d, col, x], i) => pop(k.p('a5', .7, i * 1.6), x, 330, () => { chip(s, x, 300, { color: col, size: 60, kind: 'm', w: 800 }); txt(d, x, 390, { size: 30, align: 'center' }); }));
      if (k.on('a6')) pop(k.p('a6', .8), 960, 680, () => {
        box(360, 480, 1200, 400, { fill: COL.panel, r: 22 }); txt('../data', 960, 530, { kind: 'm', size: 44, w: 700, align: 'center', color: COL.yellow });
        const P = { pitan: [960, 620], 'support-ai': [700, 760], data: [1220, 760] };
        line(960, 650, 700, 730, { color: COL.line, lw: 4 }); line(960, 650, 1220, 730, { color: COL.line, lw: 4 });
        Object.entries(P).forEach(([n, [x, y]]) => { box(x - 110, y - 30, 220, 60, { fill: '#1d2440', stroke: COL.line, r: 12 }); txt(n, x, y, { kind: 'm', size: 26, align: 'center' }); });
        const u = clamp((k.since('a6') - .8) / 2.4); const pts = [P['support-ai'], P.pitan, P.data]; const seg = u < .5 ? 0 : 1, f = eio((u % .5) * 2 + (u >= 1 ? 1 : 0));
        const [ax, ay] = pts[seg], [bx, by] = pts[seg + 1]; pin(lerp(ax, bx, u >= 1 ? 1 : f), lerp(ay, by, u >= 1 ? 1 : f) - 30, COL.yellow);
        txt('1 · up to the parent', 420, 840, { size: 24, color: COL.mute }); txt('2 · into data', 1300, 840, { size: 24, color: COL.mute }); });
    });
    k.phase('a7', null, () => {
      question(k, 'a7', 'Spaces in folder names', COL.red);
      if (k.on('a8')) pop(k.p('a8', .8), 960, 300, () => { folderIcon(760, 300, 80, COL.blue); txt('ai project videos', 830, 300, { kind: 'm', size: 40, w: 700 }); });
      if (k.on('a9')) slide(k.e('a9', .7), 0, 40, () => {
        box(260, 400, 1400, 210, { fill: '#141a2e', stroke: COL.red, r: 20, lw: 3 }); txt('cd', 320, 460, { kind: 'm', size: 40, color: COL.cyan, w: 700 });
        [['ai', 430], ['project', 560], ['videos', 800]].forEach(([s, x], i) => pop(k.p('a9', .6, .8 + i * .4), x + tw(s, 'm', 40, 700) / 2, 460, () => { box(x - 10, 425, tw(s, 'm', 40, 700) + 20, 70, { fill: hexA(COL.red, .15), stroke: COL.red, r: 10, lw: 3 }); txt(s, x, 460, { kind: 'm', size: 40, w: 700 }); txt('arg ' + (i + 1), x + tw(s, 'm', 40, 700) / 2, 520, { size: 22, color: COL.red, align: 'center', w: 700 }); }));
        badge(1560, 460, false, k.p('a9', .6, 2.2), 34); if (k.since('a9') > 2.4) txt('the shell splits words at spaces', 320, 575, { size: 26, color: COL.red, w: 700 }); });
      if (k.on('a10')) slide(k.e('a10', .7), 0, 40, () => {
        box(260, 650, 1400, 140, { fill: '#122019', stroke: COL.green, r: 20, lw: 3 }); txt('cd', 320, 720, { kind: 'm', size: 40, color: COL.cyan, w: 700 });
        box(420, 685, tw('"ai project videos"', 'm', 40, 700) + 20, 70, { fill: hexA(COL.green, .15), stroke: COL.green, r: 10, lw: 3 }); txt('"ai project videos"', 430, 720, { kind: 'm', size: 40, w: 700, color: COL.green });
        badge(1560, 720, true, k.p('a10', .6, .8), 34); });
      if (k.on('a11')) pop(k.p('a11', .7), 960, 880, () => { chip('new projects:  ai-project  or  ai_project', 960, 880, { color: COL.yellow, size: 32, kind: 'h' }); });
    });
  },
};
