// Episode 3 · Git Under the Hood — Part B (merge, rebase, reset, remote, summary)
// 100% procedural, audio-synced Canvas animations showing what happens INSIDE .git/

SCENES.merge = {
  meta: { num: '06', title: '3-Way Merge & Conflicts', sub: 'lowest common ancestor & two-parent commits', color: COL.blue, icon: 'git' },
  cam: [['m1', { z: 1.0 }], ['m4', { z: 1.02 }], ['m6', { z: 1.0 }], ['m7', { z: 1.02 }]],
  mood: [['m1', 'think'], ['m4', 'idle'], ['m6', 'oops'], ['m7', 'happy']],
  draw(k) {
    // Top-left terminal
    termSession(k, 75, 118, 860, 210, [
      { cue: 'm3', cmd: 'git switch main && git merge feat/embeddings', out: ['Auto-merging router.py', { s: 'CONFLICT (content): Merge conflict in router.py', c: COL.red }] },
      { cue: 'm7', cmd: 'git add router.py && git commit', out: [{ s: '[main c5a9e2] Merge branch feat/embeddings', c: COL.green }] },
    ], { title: 'support-ai  ·  Merge on main', size: 22, lh: 38 });

    // Top-right: Fast-Forward vs 3-Way callout (m2 -> m6) OR Conflict Editor (m6 -> m7)
    if (k.on('m6') && !k.on('m7')) {
      pop(k.p('m6', 0.7), 1405, 290, () => {
        codeBox(980, 118, 860, 345, 'router.py  ·  MERGE CONFLICT', [
          { n: 2, s: '    if "invoice" in text.lower():' },
          { n: 3, s: '<<<<<<< HEAD (main: C4)', hl: 'head' },
          { n: 4, s: '        return classify_fast(text, timeout=500)', hl: 'head' },
          { n: 5, s: '=======', hl: 'conflict' },
          { n: 6, s: '        return embed_route(text, model="bge")', hl: 'feat' },
          { n: 7, s: '>>>>>>> feat/embeddings (C3)', hl: 'feat' },
        ], { color: COL.red, lh: 44, size: 20 });
      });
    } else if (k.on('m7')) {
      pop(k.p('m7', 0.7), 1405, 235, () => {
        codeBox(980, 118, 860, 210, 'router.py  ·  RESOLVED', [
          { n: 2, s: '    if "invoice" in text.lower():' },
          { n: 3, s: '        return embed_route(text, timeout=500)', hl: 'add' },
          { n: 4, s: '    # Both timeout fix + embeddings kept!' },
        ], { color: COL.green, lh: 44, size: 21 });
      });
    } else if (k.on('m2')) {
      pop(k.p('m2', 0.7), 1405, 223, () => {
        box(980, 118, 860, 210, { fill: '#121a30', stroke: k.on('m3') ? COL.orange : COL.green, r: 18, lw: 2.5 });
        txt(k.on('m3') ? 'DIVERGED → 3-WAY MERGE REQUIRED' : 'IF MAIN HAD NOT MOVED → FAST-FORWARD', 1015, 165, { kind: 'h', size: 24, color: k.on('m3') ? COL.orange : COL.green });
        txt(k.on('m3') ? 'Compare Base (C2) against BOTH main (C4) and feat (C3).' : 'Git would just slide main pointer forward to C3 — 0 new commits.', 1015, 220, { size: 23, color: COL.txt, maxW: 790 });
        if (k.on('m4')) {
          txt('Step 1: Walk parent pointers backward → Lowest Common Ancestor = C2', 1015, 275, { kind: 'm', size: 21, color: COL.yellow, maxW: 790 });
        }
      });
    }

    // Bottom full-width Live Diverging Commit DAG
    box(75, 365, 1765, 495, { fill: '#10162a', stroke: COL.line, r: 22, lw: 2 });
    txt('LIVE COMMIT GRAPH  ·  3-WAY MERGE', 110, 408, { kind: 'h', size: 23, color: COL.mute });

    const c1 = { x: 250, y: 585 };
    const c2 = { x: 580, y: 585 };
    const c4 = { x: 960, y: 515 }; // main bugfix
    const c3 = { x: 960, y: 725 }; // feat/embeddings
    const c5 = { x: 1410, y: 585 }; // merge commit (2 parents!)

    // Base edges
    dagEdge(c2.x, c2.y, c1.x, c1.y, 1, { color: COL.orange });
    dagEdge(c4.x, c4.y, c2.x, c2.y, 1, { color: COL.blue });
    dagEdge(c3.x, c3.y, c2.x, c2.y, 1, { color: COL.purple });

    // LCA search highlight on m4..m6
    if (k.on('m4') && !k.on('m7')) {
      const pulse = 0.5 + 0.5 * Math.sin(k.t * 6);
      c.save();
      c.strokeStyle = hexA(COL.yellow, 0.4 + 0.5 * pulse);
      c.lineWidth = 6;
      c.setLineDash([10, 8]);
      c.beginPath();
      c.arc(c2.x, c2.y, 52 + pulse * 6, 0, Math.PI * 2);
      c.stroke();
      c.restore();
      pop(k.p('m4', 0.65), c2.x, 460, () => {
        chip('COMMON ANCESTOR (BASE)', c2.x, 460, { color: COL.yellow, size: 20 });
      });
    }

    // 3-way comparison dashed arcs on m5
    if (k.on('m5') && !k.on('m7')) {
      dagCurve(c2.x + 28, c2.y - 30, 770, 445, c4.x - 36, c4.y - 16, k.e('m5', 0.7), { color: COL.yellow, lw: 3, dash: [8, 6], head: 11 });
      dagCurve(c2.x + 28, c2.y + 30, 770, 740, c3.x - 36, c3.y + 12, k.e('m5', 0.7, 0.25), { color: COL.yellow, lw: 3, dash: [8, 6], head: 11 });
    }

    // Merge commit C5 with TWO parent arrows on m7!
    if (k.on('m7')) {
      dagEdge(c5.x, c5.y, c4.x, c4.y, k.e('m7', 0.65), { color: COL.blue, lw: 5 });
      dagCurve(c5.x - 28, c5.y + 24, 1210, 735, c3.x + 40, c3.y + 4, k.e('m7', 0.65, 0.25), { color: COL.purple, lw: 5 });
      commitNode(c5.x, c5.y, 'C5', 'c5a9e2', COL.green, { p: k.p('m7', 0.8), glow: true, sub: '2 parents!' });
      pop(k.p('m7', 0.7, 0.45), 1665, 625, () => {
        objCard(1525, 520, 290, 195, 'commit', 'c5a9e2', [
          { k: 'parent1', v: 'c4b201', vc: COL.blue },
          { k: 'parent2', v: 'c3f4a1', vc: COL.purple },
          { k: 'type   ', v: 'MERGE', vc: COL.green },
        ], { color: COL.green, glow: true, lh: 38, size: 19 });
      });
    }

    // Commit nodes
    commitNode(c1.x, c1.y, 'C1', 'c1a0e8', COL.orange, { sub: 'initial' });
    commitNode(c2.x, c2.y, 'C2', 'c2d81f', k.on('m4') && !k.on('m7') ? COL.yellow : COL.orange, { glow: k.on('m4') && !k.on('m7'), sub: 'base' });
    commitNode(c4.x, c4.y, 'C4', 'c4b201', COL.blue, { sub: 'timeout fix' });
    commitNode(c3.x, c3.y, 'C3', 'c3f4a1', COL.purple, { sub: 'embeddings' });

    // Branch pointers
    const mSlide = k.on('m7') ? eio(clamp(k.since('m7') / 0.85)) : 0;
    const mx = lerp(c4.x, c5.x, mSlide);
    const my = lerp(418, 445, mSlide);
    const mty = lerp(c4.y - 44, c5.y - 44, mSlide);
    refTag(mx, my, 'main', COL.blue, mx, mty, { active: true });
    headTag(mx + 145, my, mx + 64, my, {});
    refTag(c3.x - 195, c3.y + 42, 'feat/embeddings', COL.purple, c3.x - 42, c3.y + 12, {});
  },
};

SCENES.rebase = {
  meta: { num: '07', title: 'Rebase: Rewriting Hashes', sub: 'replaying commits onto a new base', color: COL.yellow, icon: 'git' },
  cam: [['r1', { z: 1.0 }], ['r3', { z: 1.02 }], ['r4', { z: 1.0 }], ['r6', { z: 1.02 }]],
  mood: [['r1', 'idle'], ['r3', 'think'], ['r4', 'wow'], ['r6', 'oops']],
  draw(k) {
    termSession(k, 75, 118, 860, 185, [
      { cue: 'r3', cmd: 'git switch feat/embeddings && git rebase main', out: [{ s: 'Successfully rebased and updated refs/heads/feat/embeddings.', c: COL.green }] },
    ], { title: 'support-ai  ·  git rebase main', size: 23, lh: 40 });

    // Top-right immutability card on r3
    if (k.on('r3')) {
      pop(k.p('r3', 0.7), 1405, 210, () => {
        box(980, 118, 860, 185, { fill: '#181c30', stroke: COL.yellow, r: 18, lw: 2.5 });
        txt('WHY REBASE CREATES A NEW SHA-1 HASH', 1015, 160, { kind: 'h', size: 24, color: COL.yellow });
        txt('SHA-1(tree + parent + msg)  →  change parent = brand-new hash!', 1015, 210, { kind: 'm', size: 21, color: COL.txt, maxW: 790 });
        txt('Old C3 (c3f4a1) is NEVER edited — it becomes an unreferenced orphan.', 1015, 255, { size: 21, color: COL.mute, maxW: 790 });
      });
    }

    // Main DAG Canvas
    box(75, 335, 1765, 420, { fill: '#10162a', stroke: COL.line, r: 22, lw: 2 });
    txt('LIVE COMMIT GRAPH  ·  REPLAYING DIFFS ONTO MAIN', 110, 378, { kind: 'h', size: 22, color: COL.mute });

    const c1 = { x: 250, y: 540 };
    const c2 = { x: 580, y: 540 };
    const c4 = { x: 960, y: 490 };
    const c3 = { x: 960, y: 638 };
    const c3p = { x: 1380, y: 490 };

    dagEdge(c2.x, c2.y, c1.x, c1.y, 1, { color: COL.orange });
    dagEdge(c4.x, c4.y, c2.x, c2.y, 1, { color: COL.blue });
    dagEdge(c3.x, c3.y, c2.x, c2.y, 1, { color: k.on('r5') ? '#495273' : COL.purple, dash: k.on('r5') ? [8, 6] : null });

    // Flying diff patch packet from C3 -> C3' on r4!
    if (k.on('r4')) {
      const fp = clamp(k.since('r4') / 1.15);
      packetFly(c3.x + 25, c3.y - 20, c3p.x - 10, c3p.y + 10, fp, 'patch(C2→C3)', COL.yellow, { arc: -105 });
      dagEdge(c3p.x, c3p.y, c4.x, c4.y, k.e('r4', 0.7, 0.4), { color: COL.green, lw: 5 });
      commitNode(c3p.x, c3p.y, "C3'", '91e0b7', COL.green, { p: k.p('r4', 0.8, 0.55), glow: true, sub: 'NEW HASH!' });
    }

    commitNode(c1.x, c1.y, 'C1', 'c1a0e8', COL.orange);
    commitNode(c2.x, c2.y, 'C2', 'c2d81f', COL.orange);
    commitNode(c4.x, c4.y, 'C4', 'c4b201', COL.blue, { sub: 'main' });
    commitNode(c3.x, c3.y, 'C3', 'c3f4a1', COL.purple, { orphan: k.on('r5'), sub: k.on('r5') ? 'ORPHAN' : 'old commit' });

    // Pointers: main stays on C4; feat/embeddings slides from C3 -> C3' on r5!
    refTag(c4.x, 398, 'main', COL.blue, c4.x, c4.y - 44, {});

    const rSlide = k.on('r5') ? eio(clamp(k.since('r5') / 0.85)) : 0;
    const fx = lerp(c3.x + 215, c3p.x, rSlide);
    const fy = lerp(c3.y, 398, rSlide);
    const ftx = lerp(c3.x + 44, c3p.x, rSlide);
    const fty = lerp(c3.y, c3p.y - 44, rSlide);
    refTag(fx, fy, 'feat/embeddings', k.on('r5') ? COL.green : COL.purple, ftx, fty, { active: true });
    headTag(lerp(c3.x + 395, c3p.x + 195, rSlide), fy, lerp(c3.x + 325, c3p.x + 112, rSlide), fy, {});

    // Golden Rule Banner on r6
    if (k.on('r6')) {
      pop(k.p('r6', 0.75), 960, 825, () => {
        box(120, 775, 1680, 96, { fill: '#261420', stroke: COL.red, r: 20, lw: 3.5, glow: COL.red });
        txt('GOLDEN RULE: Never rebase commits already pushed to a shared branch!', 960, 812, { kind: 'h', size: 30, color: COL.red, align: 'center' });
        txt('Rewriting SHA-1 hashes diverges history for every teammate who pulled the old commits.', 960, 848, { size: 22, color: COL.txt, align: 'center' });
      });
    }
  },
};

SCENES.reset = {
  meta: { num: '08', title: 'Reset & Reflog Recovery', sub: 'why nothing is truly lost in .git/', color: COL.red, icon: 'term' },
  cam: [['x1', { z: 1.0 }], ['x5', { z: 1.02 }], ['x7', { z: 1.0 }], ['x8', { z: 1.02 }]],
  mood: [['x1', 'think'], ['x5', 'oops'], ['x6', 'wow'], ['x8', 'happy']],
  draw(k) {
    // Left top: Terminal
    termSession(k, 75, 118, 840, 250, [
      { cue: 'x5', cmd: 'git reset --hard HEAD~1', out: [{ s: 'HEAD is now at c4b201 timeout fix', c: COL.red }] },
      { cue: 'x7', cmd: 'git reflog', out: ['c4b201 HEAD@{0}: reset: moving to HEAD~1', { s: 'c5a9e2 HEAD@{1}: commit (merge): embeddings', c: COL.yellow }] },
      { cue: 'x8', cmd: 'git reset --hard c5a9e2', out: [{ s: 'HEAD is now at c5a9e2 Merge branch feat', c: COL.green }] },
    ], { title: 'support-ai  ·  Disaster & Rescue', size: 21, lh: 36 });

    // Right top: The 3 Layers Reset Affects (--soft, --mixed, --hard)
    box(955, 118, 885, 250, { fill: '#10162a', stroke: COL.line, r: 18, lw: 2 });
    txt('WHICH LAYERS DOES git reset REWIND?', 988, 152, { kind: 'h', size: 21, color: COL.mute });

    const mode = k.on('x8') ? 'recovered' : k.on('x5') ? 'hard' : k.on('x4') ? 'mixed' : k.on('x3') ? 'soft' : 'none';
    const layers = [
      ['1. Branch Pointer (HEAD)', mode === 'soft' || mode === 'mixed' || mode === 'hard', '--soft'],
      ['2. Staging Area (.git/index)', mode === 'mixed' || mode === 'hard', '--mixed (default)'],
      ['3. Working Tree (your files)', mode === 'hard', '--hard'],
    ];
    layers.forEach(([label, hit, flag], i) => {
      const ly = 182 + i * 58;
      const col = mode === 'recovered' ? COL.green : hit ? COL.red : COL.line;
      box(985, ly, 825, 48, { fill: hit && mode !== 'recovered' ? 'rgba(255,92,122,0.16)' : '#151d36', stroke: col, r: 10, lw: hit ? 2.5 : 1.5 });
      txt(label, 1008, ly + 25, { kind: 'h', size: 22, color: hit && mode !== 'recovered' ? COL.red : COL.txt });
      txt(mode === 'recovered' ? 'RESTORED' : hit ? 'REWOUND (' + flag + ')' : 'UNTOUCHED', 1790, ly + 25, {
        kind: 'm', size: 19, w: 700, color: mode === 'recovered' ? COL.green : hit ? COL.red : COL.green, align: 'right'
      });
    });

    // Bottom: Live Commit Graph + .git/objects persistence + Reflog recovery
    box(75, 400, 1765, 460, { fill: '#10162a', stroke: COL.line, r: 22, lw: 2 });
    txt('INSIDE .git/objects/  &  .git/logs/HEAD', 110, 442, { kind: 'h', size: 22, color: COL.mute });

    const c2 = { x: 260, y: 615 };
    const c4 = { x: 640, y: 615 };
    const c5 = { x: 1040, y: 615 };

    dagEdge(c4.x, c4.y, c2.x, c2.y, 1, { color: COL.orange });
    const isLost = k.on('x5') && !k.on('x8');
    dagEdge(c5.x, c5.y, c4.x, c4.y, 1, { color: isLost ? '#505a7d' : COL.green, dash: isLost ? [8, 6] : null });

    commitNode(c2.x, c2.y, 'C2', 'c2d81f', COL.orange);
    commitNode(c4.x, c4.y, 'C4', 'c4b201', COL.blue, { sub: 'timeout fix' });
    commitNode(c5.x, c5.y, 'C5', 'c5a9e2', k.on('x6') && isLost ? COL.yellow : COL.green, {
      orphan: isLost && !k.on('x6'),
      glow: k.on('x6') || k.on('x8'),
      sub: isLost ? (k.on('x6') ? 'STILL ON DISK!' : 'hidden from log') : 'RESTORED!',
    });

    // Animated main + HEAD pointer: C5 -> snaps back to C4 on x5 -> snaps back to C5 on x8!
    const backP = k.on('x5') ? eio(clamp(k.since('x5') / 0.7)) : 0;
    const fwdP = k.on('x8') ? eio(clamp(k.since('x8') / 0.75)) : 0;
    const ptrX = lerp(lerp(c5.x, c4.x, backP), c5.x, fwdP);
    refTag(ptrX, 515, 'main', k.on('x8') ? COL.green : isLost ? COL.red : COL.blue, ptrX, c4.y - 44, { active: true });
    headTag(ptrX + 145, 515, ptrX + 64, 515, {});

    // Right side of bottom box: .git/logs/HEAD safety journal (appears on x7)
    if (k.on('x7')) {
      pop(k.p('x7', 0.75), 1530, 640, () => {
        refFileBox(1250, 495, 555, 290, '.git/logs/HEAD  (reflog)', [
          'HEAD@{0}  c4b201  reset --hard',
          'HEAD@{1}  c5a9e2  merge feat  ← SAVE!',
          'HEAD@{2}  c4b201  timeout fix',
          '',
          'Objects stay on disk until git gc (~30d)',
        ], 'SAFETY NET', COL.yellow);
      });
    }
  },
};

SCENES.remote = {
  meta: { num: '09', title: 'Local vs Remote', sub: 'fetch, pull & push over the wire', color: COL.cyan, icon: 'http' },
  cam: [['t1', { z: 1.0 }], ['t3', { z: 1.02 }], ['t4', { z: 1.0 }], ['t5', { z: 1.02 }]],
  mood: [['t1', 'idle'], ['t3', 'wow'], ['t5', 'happy']],
  draw(k) {
    // Top command strip
    termSession(k, 75, 118, 1765, 145, [
      { cue: 't3', cmd: 'git fetch origin', out: ['Unpacking objects: 100% (3/3)  ·  origin/main -> c6e109'] },
      { cue: 't4', cmd: 'git pull  # = git fetch + git merge origin/main', out: ['Fast-forward: main -> c6e109'] },
      { cue: 't5', cmd: 'git push origin main', out: ['Writing objects: 100% (3/3)  ·  remote main -> c7f92a'] },
    ], { title: 'support-ai  ·  Syncing with GitHub (origin)', size: 23, lh: 38 });

    // Left panel: LOCAL LAPTOP (.git/)
    box(75, 295, 835, 560, { fill: '#10162a', stroke: COL.blue, r: 22, lw: 2.5 });
    txt('YOUR LAPTOP  (.git/)', 110, 340, { kind: 'h', size: 26, color: COL.blue });

    // Right panel: GITHUB SERVER (origin)
    box(1010, 295, 830, 560, { fill: '#10162a', stroke: COL.cyan, r: 22, lw: 2.5 });
    txt('GITHUB SERVER  (origin)', 1045, 340, { kind: 'h', size: 26, color: COL.cyan });

    // Local nodes
    const l5 = { x: 225, y: 585 };
    const l6 = { x: 475, y: 585 };
    const l7 = { x: 745, y: 585 };

    // Remote nodes
    const r5 = { x: 1175, y: 585 };
    const r6 = { x: 1425, y: 585 };
    const r7 = { x: 1685, y: 585 };

    // Local C5 always present
    commitNode(l5.x, l5.y, 'C5', 'c5a9e2', COL.orange);
    // Remote C5 and C6 (teammate pushed C6)
    dagEdge(r6.x, r6.y, r5.x, r5.y, 1, { color: COL.cyan });
    commitNode(r5.x, r5.y, 'C5', 'c5a9e2', COL.orange);
    commitNode(r6.x, r6.y, 'C6', 'c6e109', COL.cyan, { sub: 'teammate' });

    // Fetch downloads C6 from Remote -> Local on t3!
    if (k.on('t3')) {
      const fp = clamp(k.since('t3') / 1.1);
      packetFly(r6.x - 40, r6.y - 30, l6.x + 20, l6.y - 20, fp, 'pack(C6)', COL.cyan, { arc: -135 });
      dagEdge(l6.x, l6.y, l5.x, l5.y, k.e('t3', 0.6, 0.55), { color: COL.cyan });
      commitNode(l6.x, l6.y, 'C6', 'c6e109', COL.cyan, { p: k.p('t3', 0.75, 0.65), glow: !k.on('t4') });
    }

    // Push creates C7 locally and sends it to Server on t5!
    if (k.on('t5')) {
      dagEdge(l7.x, l7.y, l6.x, l6.y, k.e('t5', 0.45), { color: COL.green });
      commitNode(l7.x, l7.y, 'C7', 'c7f92a', COL.green, { p: k.p('t5', 0.6), sub: 'your work' });
      const pp = clamp((k.since('t5') - 0.35) / 1.05);
      packetFly(l7.x + 30, l7.y - 20, r7.x - 30, r7.y - 20, pp, 'pack(C7)', COL.green, { arc: -135 });
      dagEdge(r7.x, r7.y, r6.x, r6.y, k.e('t5', 0.6, 1.0), { color: COL.green });
      commitNode(r7.x, r7.y, 'C7', 'c7f92a', COL.green, { p: k.p('t5', 0.75, 1.1), glow: true });
    }

    // Local tracking bookmark: origin/main (starts at C5, moves to C6 on t3, C7 on t5)
    const omX = lerp(lerp(l5.x, l6.x, k.on('t3') ? eio(clamp((k.since('t3') - 0.6) / 0.7)) : 0), l7.x, k.on('t5') ? eio(clamp((k.since('t5') - 1.1) / 0.65)) : 0);
    if (k.on('t2')) {
      refTag(omX, 745, 'origin/main', COL.cyan, omX, l5.y + 74, { p: k.p('t2', 0.7) });
    }

    // Local main: stays on C5 during fetch, catches up to C6 on pull (t4), moves to C7 on t5
    const lmX = lerp(lerp(l5.x, l6.x, k.on('t4') ? eio(clamp(k.since('t4') / 0.7)) : 0), l7.x, k.on('t5') ? eio(clamp(k.since('t5') / 0.6)) : 0);
    refTag(lmX, 465, 'main', COL.blue, lmX, l5.y - 44, { active: true });

    // Server main: starts on C6, moves to C7 on t5
    const rmX = lerp(r6.x, r7.x, k.on('t5') ? eio(clamp((k.since('t5') - 1.15) / 0.7)) : 0);
    refTag(rmX, 465, 'main', COL.cyan, rmX, r6.y - 44, { active: true });

    // Bottom hint bar inside laptop
    txt('origin/main = local read-only bookmark in .git/refs/remotes/', 492, 822, { kind: 'm', size: 19, color: COL.mute, align: 'center' });
  },
};

SCENES.summary = {
  meta: { num: '10', title: 'The Complete Mental Model', sub: 'four tiny building blocks', color: COL.green, icon: 'git' },
  cam: [['u1', { z: 1.0 }], ['u2', { z: 1.02 }], ['u3', { z: 1.0 }]],
  mood: [['u1', 'happy'], ['u2', 'wow'], ['u3', 'happy']],
  draw(k) {
    k.phase('u1', 'u3', () => {
      pop(k.p('u1', 0.75), 960, 165, () => {
        txt('Everything in Git = 4 Simple Primitives', 960, 165, { kind: 'hb', size: 60, align: 'center' });
      });

      const cards = [
        ['1', 'Immutable Objects', '.git/objects/', 'Blobs, Trees, Commits keyed by SHA-1 hash', COL.green],
        ['2', 'Staging Table', '.git/index', 'Binary snapshot of your next commit', COL.yellow],
        ['3', '41-Byte Pointers', '.git/refs/ & HEAD', 'Branches & HEAD are tiny text files', COL.purple],
        ['4', 'Commit Graph (DAG)', 'parent pointers', 'Merge, rebase & reset just move pointers', COL.blue],
      ];
      cards.forEach(([num, title, path, desc, col], i) => {
        const cx = 140 + (i % 2) * 840;
        const cy = 265 + Math.floor(i / 2) * 285;
        const delay = k.on('u2') ? i * 0.45 : 99;
        if (!k.on('u2')) return;
        pop(k.p('u2', 0.75, delay), cx + 390, cy + 120, () => {
          box(cx, cy, 780, 240, { fill: '#131a30', stroke: col, r: 22, lw: 3 });
          numBadge(cx + 58, cy + 62, num, col, 30);
          txt(title, cx + 112, cy + 50, { kind: 'hb', size: 36, color: col });
          txt(path, cx + 112, cy + 92, { kind: 'm', size: 22, color: COL.mute });
          txt(desc, cx + 44, cy + 168, { size: 28, color: COL.txt, w: 600, maxW: 695 });
        });
      });
    });

    quote(k, 'u3', [
      ['Stop memorizing Git commands.', COL.txt],
      ['Picture the graph. Track the pointers.', COL.green],
    ], COL.green);
  },
};
