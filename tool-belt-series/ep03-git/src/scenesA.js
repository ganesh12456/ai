// Episode 3 · Git Under the Hood — Part A (intro, story, objects, zones, commits, branches)
// 100% procedural, audio-synced Canvas animations showing what happens INSIDE .git/

SCENES.intro = {
  meta: { num: '00', title: 'Episode 3 · Git Under the Hood', sub: 'what really happens inside .git/', color: COL.orange, icon: 'git' },
  cam: [['i1', { z: 1.03 }], ['i2', { z: 1.0 }], ['i3', { z: 1.02 }], ['i4', { z: 1.0 }]],
  mood: [['i1', 'think'], ['i3', 'oops'], ['i4', 'happy']],
  draw(k) {
    // Phase 1: Command memorization trap -> black magic -> open the hood
    k.phase('i1', 'i4', () => {
      pop(k.p('i1', 0.8), 960, 210, () => {
        txt('TOOL BELT  ·  EPISODE 3', 960, 165, { kind: 'h', size: 28, color: COL.mute, align: 'center' });
        txt('Git: Inside the System', 960, 235, { kind: 'hb', size: 88, align: 'center' });
      });

      // Surface commands floating like flashcards
      if (k.on('i2')) {
        const cmds = [
          ['git add .', COL.blue],
          ['git commit -m "..."', COL.green],
          ['git push origin main', COL.purple],
        ];
        cmds.forEach(([cmd, col], idx) => {
          const cx = 420 + idx * 540;
          const p = k.p('i2', 0.65, idx * 0.45);
          pop(p, cx, 440, () => {
            box(cx - 210, 380, 420, 120, { fill: '#151c33', stroke: col, r: 20, lw: 3 });
            txt(cmd, cx, 440, { kind: 'm', size: 28, w: 700, color: col, align: 'center' });
          });
        });
      }

      // Error explosion on i3
      if (k.on('i3')) {
        const p = k.p('i3', 0.75);
        pop(p, 960, 680, () => {
          box(310, 565, 1300, 210, { fill: '#221324', stroke: COL.red, r: 22, lw: 3.5, glow: COL.red });
          txt('CONFLICT (content): Merge conflict in router.py', 960, 625, { kind: 'm', size: 30, w: 700, color: COL.red, align: 'center' });
          txt('HEAD is now at 9f2a1b  ·  detached HEAD  ·  where did my code go?!', 960, 685, { kind: 'm', size: 24, color: COL.yellow, align: 'center' });
          txt('Memorizing commands fails the moment anything unexpected happens.', 960, 735, { size: 24, color: COL.mute, align: 'center' });
        });
      }
    });

    // Phase 2 (i4): Open the hood -> X-ray of .git/
    k.phase('i4', null, () => {
      pop(k.p('i4', 0.8), 960, 200, () => {
        chip('OPEN THE HOOD  ·  INSIDE .git/', 960, 185, { color: COL.orange, size: 32, kind: 'h' });
        txt('Everything in Git is just files, hashes, and pointers.', 960, 255, { kind: 'h', size: 42, align: 'center' });
      });

      const parts = [
        ['.git/objects/', 'BLOB · TREE · COMMIT', 'Content-addressed SHA-1 store', COL.green],
        ['.git/index', 'STAGING TABLE', 'Binary snapshot of next commit', COL.blue],
        ['.git/refs/heads/', '41-BYTE POINTERS', 'Branches are tiny hash files', COL.purple],
        ['.git/HEAD', 'ACTIVE POINTER', 'Points to your current branch', COL.yellow],
      ];
      parts.forEach(([path, tag, desc, col], idx) => {
        const colIdx = idx % 2, rowIdx = Math.floor(idx / 2);
        const bx = 200 + colIdx * 780, by = 340 + rowIdx * 230;
        pop(k.p('i4', 0.7, 0.35 + idx * 0.25), bx + 360, by + 95, () => {
          box(bx, by, 720, 190, { fill: '#131a30', stroke: col, r: 22, lw: 3 });
          txt(path, bx + 32, by + 48, { kind: 'm', size: 30, w: 700, color: col });
          const bw = tw(tag, 'h', 18) + 24;
          box(bx + 688 - bw, by + 30, bw, 34, { fill: hexA(col, 0.2), stroke: col, r: 10, lw: 1.5 });
          txt(tag, bx + 688 - bw / 2, by + 48, { kind: 'h', size: 17, color: col, align: 'center' });
          txt(desc, bx + 32, by + 122, { size: 28, color: COL.txt, w: 600 });
        });
      });
    });
  },
};

SCENES.story = {
  meta: { num: '01', title: 'The Real Project', sub: 'support-ai ticket router', color: COL.blue, icon: 'py' },
  cam: [['s1', { z: 1.0 }], ['s2', { z: 1.02 }], ['s3', { z: 1.0 }], ['s4', { z: 1.02 }]],
  mood: [['s1', 'happy'], ['s3', 'think'], ['s4', 'happy']],
  draw(k) {
    pop(k.p('s1', 0.7), 960, 150, () => {
      txt('One Real Codebase: support-ai/', 960, 150, { kind: 'hb', size: 54, align: 'center' });
    });

    // Left: real files in support-ai
    if (k.on('s2')) {
      pop(k.p('s2', 0.75), 500, 415, () => {
        codeBox(90, 225, 820, 320, 'support-ai/router.py', [
          { n: 1, s: 'def route_ticket(text: str) -> str:' },
          { n: 2, s: '    if "invoice" in text.lower():' },
          { n: 3, s: '        return "billing"', hl: 'add' },
          { n: 4, s: '    if "crash" in text.lower():' },
          { n: 5, s: '        return "engineering"' },
          { n: 6, s: '    return "general"' },
        ], { color: COL.blue });
      });
      pop(k.p('s2', 0.75, 0.5), 500, 710, () => {
        codeBox(90, 575, 820, 250, 'support-ai/config.json', [
          { n: 1, s: '{' },
          { n: 2, s: '  "model": "keyword-v1",' },
          { n: 3, s: '  "timeout_ms": 2000' },
          { n: 4, s: '}' },
        ], { color: COL.green });
      });
    }

    // Right: The live journey roadmap of what we'll watch happen inside .git/
    if (k.on('s3')) {
      const steps = [
        ['1', 'Hash & Store', 'router.py → SHA-1 blob in .git/objects', COL.green],
        ['2', 'Branch & Switch', '41-byte feat/embeddings pointer + HEAD', COL.purple],
        ['3', '3-Way Merge', 'Urgent bugfix on main collides on line 3', COL.orange],
        ['4', 'Rebase & Rescue', 'Rewrite hashes, wipe with --hard, save via reflog', COL.yellow],
      ];
      steps.forEach(([num, title, desc, col], i) => {
        const y = 240 + i * 145;
        pop(k.p('s3', 0.7, i * 0.45), 1400, y + 55, () => {
          box(980, y, 840, 120, { fill: '#141b32', stroke: col, r: 18, lw: 2.5 });
          numBadge(1036, y + 60, num, col, 28);
          txt(title, 1090, y + 40, { kind: 'h', size: 30, color: col });
          txt(desc, 1090, y + 82, { size: 23, color: COL.txt, maxW: 700 });
        });
      });
    }

    // Bottom split indicator on s4
    if (k.on('s4')) {
      pop(k.p('s4', 0.75), 960, 865, () => {
        box(320, 830, 1280, 62, { fill: '#121933', stroke: COL.cyan, r: 31, lw: 2.5, glow: COL.cyan });
        txt('LEFT: Terminal Commands    ⟷    RIGHT: Live .git/ System Internals', 960, 862, { kind: 'h', size: 27, color: COL.cyan, align: 'center' });
      });
    }
  },
};

SCENES.objects = {
  meta: { num: '02', title: 'The Object Database', sub: 'SHA-1 content-addressable storage', color: COL.green, icon: 'db' },
  cam: [['o1', { z: 1.0 }], ['o3', { z: 1.02 }], ['o4', { z: 1.0 }], ['o6', { z: 1.02 }], ['o7', { z: 1.0 }]],
  mood: [['o1', 'idle'], ['o3', 'wow'], ['o5', 'think'], ['o7', 'happy']],
  draw(k) {
    // Phase 1 (o1..o3): git init + Myth vs Reality (Diffs vs Snapshots)
    k.phase('o1', 'o4', () => {
      termSession(k, 80, 150, 760, 380, [
        { cue: 'o1', cmd: 'git init', out: ['Initialized empty Git repository in', '~/support-ai/.git/'] },
        { cue: 'o2', cmd: 'ls -a .git', out: ['HEAD  config  index  objects/  refs/'], hl: 'objects/' },
      ], { title: 'support-ai  ·  Terminal', size: 25 });

      // Right: .git folder anatomy
      pop(k.p('o1', 0.8, 0.4), 1370, 340, () => {
        box(910, 150, 920, 380, { fill: '#11172b', stroke: COL.green, r: 20, lw: 2.5 });
        txt('.git/  (Local Key-Value Database)', 945, 196, { kind: 'h', size: 28, color: COL.green });
        const dirs = [
          ['objects/', 'Immutable compressed blobs, trees, commits', COL.green, k.on('o2')],
          ['refs/heads/', '41-byte branch pointer files', COL.purple, false],
          ['HEAD', 'Symbolic pointer to current branch', COL.yellow, false],
          ['index', 'Binary staging table for next commit', COL.blue, false],
        ];
        dirs.forEach(([nm, ds, col, hl], i) => {
          const ry = 250 + i * 64;
          if (hl) box(930, ry - 24, 880, 52, { fill: hexA(col, 0.16), stroke: col, r: 12, lw: 2 });
          txt(nm, 955, ry + 2, { kind: 'm', size: 25, w: 700, color: col });
          txt(ds, 1170, ry + 2, { size: 22, color: hl ? COL.txt : COL.mute, maxW: 630 });
        });
      });

      // Bottom: Myth vs Reality on o3
      if (k.on('o3')) {
        pop(k.p('o3', 0.75), 510, 720, () => {
          box(80, 575, 840, 275, { fill: '#1e1424', stroke: COL.red, r: 20, lw: 2.5 });
          txt('MYTH: Chain of File Diffs', 115, 622, { kind: 'h', size: 28, color: COL.red });
          ['v1', '+Δ1', '+Δ2', '+Δ3'].forEach((lb, i) => {
            const bx = 135 + i * 195;
            box(bx, 680, 120, 74, { fill: '#2a1a2e', stroke: COL.red, r: 12, lw: 2 });
            txt(lb, bx + 60, 718, { kind: 'm', size: 26, w: 700, color: COL.red, align: 'center' });
            if (i < 3) arrow(bx + 126, 718, bx + 188, 718, 1, { color: COL.red, lw: 3, head: 12 });
          });
          txt('Slow to reconstruct · fragile if one delta corrupts', 115, 805, { size: 22, color: COL.mute });
        });
        pop(k.p('o3', 0.75, 0.45), 1400, 720, () => {
          box(970, 575, 860, 275, { fill: '#122228', stroke: COL.green, r: 20, lw: 3, glow: COL.green });
          txt('REALITY: Content-Addressed Snapshots', 1005, 622, { kind: 'h', size: 28, color: COL.green });
          [['a4f9c2', 'v1'], ['7b10e4', 'v2'], ['9e31d8', 'v3']].forEach(([h, lb], i) => {
            const bx = 1015 + i * 265;
            box(bx, 672, 225, 86, { fill: '#142d2f', stroke: COL.green, r: 14, lw: 2.5 });
            txt(h, bx + 112, 702, { kind: 'm', size: 24, w: 700, color: COL.green, align: 'center' });
            txt('full snapshot ' + lb, bx + 112, 736, { size: 19, color: COL.txt, align: 'center' });
          });
          txt('Instant checkout · tamper-proof SHA-1 integrity', 1005, 805, { size: 22, color: COL.green });
        });
      }
    });

    // Phase 2 (o4..o7): Live animated SHA-1 + zlib pipeline & avalanche effect
    k.phase('o4', null, () => {
      const pHeader = k.p('o4', 0.8);
      const pHash = k.on('o5') ? k.p('o5', 0.9) : 0;
      const pZlib = k.on('o6') ? k.p('o6', 0.9) : 0;

      shaPipeline(
        80, 145, 1760, 380,
        pHeader, pHash, pZlib,
        'router.py',
        '"blob 142\\0" + bytes',
        'a4f9c281e7b03d9142c5',
        k.t
      );

      // Flying compressed packet on o6
      if (k.on('o6')) {
        const flyP = clamp(k.since('o6') / 1.15);
        packetFly(1020, 355, 1340, 355, flyP, 'zlib(a4f9c2)', COL.green, { arc: -95 });
      }

      // Avalanche & deduplication proof on o7
      if (k.on('o7')) {
        pop(k.p('o7', 0.75), 510, 710, () => {
          objCard(80, 565, 840, 290, 'blob', 'a4f9c281…', [
            { k: 'content:', v: 'return "billing"', vc: COL.green },
            { k: 'property:', v: 'Same bytes anywhere  →  SAME hash (deduplicated)', vc: COL.txt },
            { k: 'path:', v: '.git/objects/a4/f9c281e7b03d…', vc: COL.yellow },
          ], { lh: 56, size: 23, glow: true });
        });
        pop(k.p('o7', 0.75, 0.55), 1400, 710, () => {
          objCard(970, 565, 860, 290, 'blob', 'f83b019c…', [
            { k: '1-char edit:', v: 'return "billing!"', vc: COL.orange },
            { k: 'avalanche:', v: 'Completely different SHA-1  →  NEW object', vc: COL.txt },
            { k: 'path:', v: '.git/objects/f8/3b019c4412ab…', vc: COL.orange },
          ], { color: COL.orange, lh: 56, size: 23 });
        });
      }
    });
  },
};

SCENES.zones = {
  meta: { num: '03', title: 'The Three Zones', sub: 'working tree → .git/index → .git/objects', color: COL.cyan, icon: 'term' },
  cam: [['z1', { z: 1.0 }], ['z5', { z: 1.01 }], ['z6', { z: 1.02 }], ['z7', { z: 1.0 }]],
  mood: [['z1', 'idle'], ['z5', 'think'], ['z6', 'wow'], ['z7', 'happy']],
  draw(k) {
    // Top mini-terminal showing git add commands live
    termSession(k, 80, 120, 1760, 175, [
      { cue: 'z5', cmd: 'git add router.py', out: [] },
      { cue: 'z7', cmd: 'git add config.json', out: [] },
    ], { title: 'support-ai  ·  Watch what git add REALLY does', size: 26, lh: 42 });

    // Three Zone Columns below
    const zy = 325, zh = 535, zw = 540;
    const x1 = 80, x2 = 690, x3 = 1300;

    // Zone 1: Working Tree
    if (k.on('z2')) {
      pop(k.p('z2', 0.7), x1 + zw / 2, zy + zh / 2, () => {
        zoneBox(x1, zy, zw, zh, '1. Working Tree', 'support-ai/ (your editor)', COL.blue, { active: k.on('z2') && !k.on('z6') });
        // router.py card
        box(x1 + 28, zy + 108, zw - 56, 150, { fill: '#151f3b', stroke: k.on('z6') ? COL.green : COL.blue, r: 14, lw: 2.5 });
        txt('router.py', x1 + 52, zy + 144, { kind: 'm', size: 26, w: 700, color: COL.blue });
        txt('142 bytes  ·  Python source', x1 + 52, zy + 184, { size: 20, color: COL.mute });
        chip(k.on('z6') ? 'STAGED' : 'UNTRACKED', x1 + zw - 122, zy + 144, { color: k.on('z6') ? COL.green : COL.yellow, size: 17 });
        txt('def route_ticket(text): ...', x1 + 52, zy + 225, { kind: 'm', size: 19, color: '#aeb8d6' });

        // config.json card
        box(x1 + 28, zy + 288, zw - 56, 150, { fill: '#151f3b', stroke: k.on('z7') ? COL.green : COL.blue, r: 14, lw: 2.5 });
        txt('config.json', x1 + 52, zy + 324, { kind: 'm', size: 26, w: 700, color: COL.green });
        txt('64 bytes  ·  JSON config', x1 + 52, zy + 364, { size: 20, color: COL.mute });
        chip(k.on('z7') ? 'STAGED' : 'UNTRACKED', x1 + zw - 122, zy + 324, { color: k.on('z7') ? COL.green : COL.yellow, size: 17 });
        txt('{"model": "keyword-v1"}', x1 + 52, zy + 405, { kind: 'm', size: 19, color: '#aeb8d6' });
      });
    }

    // Zone 2: .git/index (Staging Area)
    if (k.on('z3')) {
      pop(k.p('z3', 0.7), x2 + zw / 2, zy + zh / 2, () => {
        zoneBox(x2, zy, zw, zh, '2. Staging Area', '.git/index (binary table)', COL.yellow, { active: k.on('z6') });
        // Table header
        box(x2 + 24, zy + 100, zw - 48, 44, { fill: hexA(COL.yellow, 0.14), stroke: null, r: 8 });
        txt('MODE', x2 + 40, zy + 123, { kind: 'm', size: 18, w: 700, color: COL.yellow });
        txt('SHA-1', x2 + 150, zy + 123, { kind: 'm', size: 18, w: 700, color: COL.yellow });
        txt('PATH', x2 + 295, zy + 123, { kind: 'm', size: 18, w: 700, color: COL.yellow });

        // Row 1: router.py lands after z6
        if (k.on('z6')) {
          const p = k.p('z6', 0.7, 0.85);
          pop(p, x2 + zw / 2, zy + 190, () => {
            box(x2 + 24, zy + 162, zw - 48, 64, { fill: '#1b2238', stroke: COL.green, r: 10, lw: 2.5 });
            txt('100644', x2 + 40, zy + 194, { kind: 'm', size: 20, color: COL.mute });
            txt('a4f9c2', x2 + 150, zy + 194, { kind: 'm', size: 22, w: 700, color: COL.green });
            txt('router.py', x2 + 295, zy + 194, { kind: 'm', size: 22, w: 700, color: COL.txt });
          });
        }
        // Row 2: config.json lands after z7
        if (k.on('z7')) {
          const p = k.p('z7', 0.7, 0.75);
          pop(p, x2 + zw / 2, zy + 272, () => {
            box(x2 + 24, zy + 244, zw - 48, 64, { fill: '#1b2238', stroke: COL.cyan, r: 10, lw: 2.5 });
            txt('100644', x2 + 40, zy + 276, { kind: 'm', size: 20, color: COL.mute });
            txt('3d81b0', x2 + 150, zy + 276, { kind: 'm', size: 22, w: 700, color: COL.cyan });
            txt('config.json', x2 + 295, zy + 276, { kind: 'm', size: 22, w: 700, color: COL.txt });
          });
        }
        if (!k.on('z6')) {
          txt('(empty — nothing staged yet)', x2 + zw / 2, zy + 230, { kind: 'm', size: 20, color: COL.mute, align: 'center' });
        }
        txt('Next commit will freeze this exact table.', x2 + zw / 2, zy + zh - 36, { size: 20, color: COL.mute, align: 'center' });
      });
    }

    // Zone 3: .git/objects (Object Store)
    if (k.on('z4')) {
      pop(k.p('z4', 0.7), x3 + zw / 2, zy + zh / 2, () => {
        zoneBox(x3, zy, zw, zh, '3. Object Store', '.git/objects/ (immutable DB)', COL.green, { active: k.on('z6') });
        if (k.on('z6')) {
          pop(k.p('z6', 0.75, 0.7), x3 + zw / 2, zy + 195, () => {
            objCard(x3 + 26, zy + 108, zw - 52, 165, 'blob', 'a4f9c2', [
              { k: 'path:', v: '.git/objects/a4/f9c2…', vc: COL.yellow },
              { k: 'data:', v: 'zlib(router.py)', vc: COL.green },
            ], { glow: !k.on('z7'), lh: 38, size: 20 });
          });
        }
        if (k.on('z7')) {
          pop(k.p('z7', 0.75, 0.65), x3 + zw / 2, zy + 385, () => {
            objCard(x3 + 26, zy + 300, zw - 52, 165, 'blob', '3d81b0', [
              { k: 'path:', v: '.git/objects/3d/81b0…', vc: COL.yellow },
              { k: 'data:', v: 'zlib(config.json)', vc: COL.cyan },
            ], { color: COL.cyan, glow: true, lh: 38, size: 20 });
          });
        }
      });
    }

    // Live flying packets when git add runs!
    if (k.on('z6')) {
      const f1 = clamp(k.since('z6') / 0.95);
      packetFly(x1 + zw - 20, zy + 180, x3 + 40, zy + 180, f1, 'SHA-1 → a4f9c2', COL.green, { arc: -115 });
      const f2 = clamp((k.since('z6') - 0.35) / 0.75);
      packetFly(x1 + zw - 20, zy + 200, x2 + 40, zy + 195, f2, 'index row', COL.yellow, { arc: 50 });
    }
    if (k.on('z7')) {
      const f3 = clamp(k.since('z7') / 0.85);
      packetFly(x1 + zw - 20, zy + 365, x3 + 40, zy + 380, f3, 'SHA-1 → 3d81b0', COL.cyan, { arc: -95 });
      const f4 = clamp((k.since('z7') - 0.25) / 0.7);
      packetFly(x1 + zw - 20, zy + 365, x2 + 40, zy + 275, f4, 'index row', COL.yellow, { arc: 55 });
    }
  },
};

SCENES.commits = {
  meta: { num: '04', title: 'Commits, Trees & Deduplication', sub: 'snapshots, not diffs', color: COL.orange, icon: 'git' },
  cam: [['c1', { z: 1.0 }], ['c3', { z: 1.02 }], ['c5', { z: 1.0 }], ['c6', { z: 1.02 }], ['c7', { z: 1.0 }]],
  mood: [['c1', 'idle'], ['c4', 'happy'], ['c6', 'wow'], ['c7', 'happy']],
  draw(k) {
    // Top command bar
    termSession(k, 80, 118, 1760, 130, [
      { cue: 'c1', cmd: 'git commit -m "initial router"', out: [] },
      { cue: 'c5', cmd: 'git commit -am "add refund route"', out: [], clear: true },
    ], { title: 'support-ai  ·  Inside .git/objects/ during git commit', size: 26, lh: 42 });

    // Commit 1 Graph (Left half: x = 90..870)
    // Level 1: Commit 1 (top)
    if (k.on('c3')) {
      pop(k.p('c3', 0.75), 420, 365, () => {
        objCard(140, 275, 560, 185, 'commit', 'c1a0e8', [
          { k: 'tree  ', v: '9b21e4', vc: COL.blue },
          { k: 'parent', v: 'null  (root commit)', vc: COL.mute },
          { k: 'msg   ', v: '"initial router"', vc: COL.txt },
        ], { glow: !k.on('c5'), lh: 36, size: 21 });
      });
    }
    // Branch pointer main -> C1 (slides smoothly to C2 on c7!)
    if (k.on('c4')) {
      const slideP = k.on('c7') ? eio(clamp(k.since('c7') / 0.9)) : 0;
      const mx = lerp(795, 1755, slideP);
      const tx = lerp(705, 1665, slideP);
      refTag(mx, 365, 'main', COL.purple, tx, 365, { bytes: true, active: true, p: k.p('c4', 0.7) });
    }

    // Level 2: Tree 1 (middle)
    if (k.on('c2')) {
      pop(k.p('c2', 0.75), 420, 565, () => {
        objCard(140, 500, 560, 138, 'tree', '9b21e4', [
          { k: '100644 blob', v: 'a4f9c2  router.py', vc: COL.green },
          { k: '100644 blob', v: '3d81b0  config.json', vc: COL.cyan },
        ], { lh: 34, size: 20 });
      });
      if (k.on('c3')) arrow(420, 462, 420, 496, k.e('c3', 0.5, 0.2), { color: COL.blue, lw: 4, head: 14 });
    }

    // Level 3: Blobs (bottom)
    // Blob 1a: router.py v1
    pop(k.p('c1', 0.7), 270, 775, () => {
      objCard(95, 700, 355, 148, 'blob', 'a4f9c2', [
        { k: 'file:', v: 'router.py (v1)', vc: COL.green },
        { k: 'body:', v: 'billing / eng', vc: COL.mute },
      ], { lh: 34, size: 20 });
    });
    // Shared Blob: config.json (placed in the center so BOTH Tree 1 and Tree 2 point to it!)
    pop(k.p('c1', 0.7, 0.2), 960, 775, () => {
      objCard(775, 700, 370, 148, 'blob', '3d81b0', [
        { k: 'file:', v: 'config.json (shared!)', vc: COL.cyan },
        { k: 'note:', v: '0 bytes duplicated', vc: COL.yellow },
      ], { color: COL.cyan, glow: k.on('c6'), lh: 34, size: 20 });
    });

    if (k.on('c2')) {
      arrow(280, 640, 270, 696, k.e('c2', 0.5, 0.3), { color: COL.green, lw: 3.5, head: 13 });
      arrow(560, 640, 860, 696, k.e('c2', 0.5, 0.4), { color: COL.cyan, lw: 3.5, head: 13 });
    }

    // Commit 2 Graph (Right half: x = 1090..1660) — Deduplication in action!
    if (k.on('c6')) {
      // New router.py v2 blob
      pop(k.p('c6', 0.75), 1465, 775, () => {
        objCard(1275, 700, 385, 148, 'blob', 'f83b01', [
          { k: 'file:', v: 'router.py (v2)', vc: COL.green },
          { k: 'diff:', v: '+ refund route', vc: COL.yellow },
        ], { color: COL.green, glow: true, lh: 34, size: 20 });
      });

      // Tree 2
      pop(k.p('c6', 0.75, 0.4), 1380, 565, () => {
        objCard(1100, 500, 560, 138, 'tree', '4e77c9', [
          { k: '100644 blob', v: 'f83b01  router.py  (NEW)', vc: COL.green },
          { k: '100644 blob', v: '3d81b0  config.json (REUSED)', vc: COL.cyan },
        ], { glow: true, lh: 34, size: 20 });
      });
      // Arrows from Tree 2 -> new router blob AND reused config.json blob!
      arrow(1465, 640, 1465, 696, k.e('c6', 0.5, 0.65), { color: COL.green, lw: 3.5, head: 13 });
      arrow(1230, 640, 1055, 696, k.e('c6', 0.6, 0.75), { color: COL.cyan, lw: 4.5, head: 15 });
    }

    // Commit 2 card + parent pointer arrow back to Commit 1!
    if (k.on('c7')) {
      pop(k.p('c7', 0.75), 1380, 365, () => {
        objCard(1100, 275, 560, 185, 'commit', 'c2d81f', [
          { k: 'tree  ', v: '4e77c9', vc: COL.blue },
          { k: 'parent', v: 'c1a0e8  (Commit 1)', vc: COL.orange },
          { k: 'msg   ', v: '"add refund route"', vc: COL.txt },
        ], { glow: true, lh: 36, size: 21 });
      });
      // Tree arrow
      arrow(1380, 462, 1380, 496, k.e('c7', 0.5, 0.2), { color: COL.blue, lw: 4, head: 14 });
      // Parent pointer arrow: C2 -> C1
      arrow(1096, 365, 706, 365, k.e('c7', 0.7, 0.35), { color: COL.orange, lw: 5, head: 16 });
      pop(k.p('c7', 0.6, 0.5), 900, 330, () => {
        chip('parent pointer', 900, 330, { color: COL.orange, size: 20 });
      });
    }
  },
};

SCENES.branches = {
  meta: { num: '05', title: 'Branches & HEAD', sub: 'just 41-byte text files', color: COL.purple, icon: 'git' },
  cam: [['b1', { z: 1.0 }], ['b2', { z: 1.02 }], ['b4', { z: 1.0 }], ['b6', { z: 1.02 }], ['b7', { z: 1.0 }]],
  mood: [['b1', 'think'], ['b2', 'wow'], ['b6', 'happy'], ['b7', 'happy']],
  draw(k) {
    // Left column: Terminal + Live .git file inspectors
    termSession(k, 75, 130, 740, 270, [
      { cue: 'b1', cmd: 'git branch feat/embeddings', out: [] },
      { cue: 'b6', cmd: 'git switch feat/embeddings', out: ["Switched to branch 'feat/embeddings'"] },
      { cue: 'b7', cmd: 'git commit -am "add embeddings"', out: ['[feat/embeddings c3f4a1] add embeddings'] },
    ], { title: 'support-ai  ·  Terminal', size: 24, lh: 40 });

    // File Inspector 1: .git/refs/heads/feat/embeddings (41 bytes!)
    if (k.on('b2')) {
      const hashNow = k.on('b7') ? 'c3f4a19e20b7d814...\\n' : 'c2d81f704a9b3102...\\n';
      pop(k.p('b2', 0.75), 445, 510, () => {
        refFileBox(75, 430, 740, 165, '.git/refs/heads/feat/embeddings', [
          hashNow,
          '40 hex chars + 1 newline = 41 bytes total',
        ], '41 BYTES', COL.purple);
      });
    }

    // File Inspector 2: .git/HEAD
    if (k.on('b4')) {
      const switched = k.on('b6');
      pop(k.p('b4', 0.75), 445, 725, () => {
        refFileBox(75, 625, 740, 165, '.git/HEAD', [
          switched ? 'ref: refs/heads/feat/embeddings' : 'ref: refs/heads/main',
          switched ? 'HEAD now points to feat/embeddings!' : 'Symbolic ref → points to active branch',
        ], 'SYMBOLIC REF', COL.yellow);
      });
    }

    // Right column: Live Animated Commit DAG + Moving Pointers
    box(865, 130, 980, 660, { fill: '#10162a', stroke: COL.line, r: 22, lw: 2 });
    txt('LIVE COMMIT GRAPH  (DAG)', 900, 174, { kind: 'h', size: 24, color: COL.mute });

    const c1 = { x: 1000, y: 490 };
    const c2 = { x: 1270, y: 490 };
    const c3 = { x: 1580, y: 490 };

    // Edges & Nodes
    commitNode(c1.x, c1.y, 'C1', 'c1a0e8', COL.orange, { sub: 'initial' });
    dagEdge(c2.x, c2.y, c1.x, c1.y, 1, { color: COL.orange });
    commitNode(c2.x, c2.y, 'C2', 'c2d81f', COL.orange, { sub: 'refunds' });

    // C3 appears on b7!
    if (k.on('b7')) {
      const p3 = k.p('b7', 0.8);
      dagEdge(c3.x, c3.y, c2.x, c2.y, k.e('b7', 0.6), { color: COL.purple });
      commitNode(c3.x, c3.y, 'C3', 'c3f4a1', COL.purple, { p: p3, glow: true, sub: 'embeddings' });
    }

    // main ref tag stays on C2 (above C2)
    refTag(c2.x, 345, 'main', COL.blue, c2.x, c2.y - 44, { bytes: true, active: !k.on('b6') });

    // feat/embeddings ref tag: appears at C2 (below) on b2, slides to C3 on b7!
    const featSlide = k.on('b7') ? eio(clamp(k.since('b7') / 0.85)) : 0;
    const fx = lerp(c2.x, c3.x, featSlide);
    const fy = lerp(678, 345, featSlide);
    const fty = lerp(c2.y + 96, c3.y - 44, featSlide);
    if (k.on('b2')) {
      refTag(fx, fy, 'feat/embeddings', COL.purple, fx, fty, { bytes: true, active: k.on('b6'), p: k.p('b2', 0.7) });
    }

    // HEAD tag: starts above main (C2), smoothly animates down to feat/embeddings on b6, then rides along to C3 on b7!
    if (k.on('b4')) {
      const swP = k.on('b6') ? eio(clamp(k.since('b6') / 0.75)) : 0;
      const hx0 = c2.x, hy0 = 245, htx0 = c2.x, hty0 = 318;
      const hx1 = fx, hy1 = lerp(755, 245, featSlide), htx1 = fx, hty1 = lerp(692, 318, featSlide);
      const hx = lerp(hx0, hx1, swP);
      const hy = lerp(hy0, hy1, swP);
      const htx = lerp(htx0, htx1, swP);
      const hty = lerp(hty0, hty1, swP);
      headTag(hx, hy, htx, hty, { p: k.p('b4', 0.7) });
    }

    // Bottom takeaway badge on b3
    if (k.on('b3')) {
      pop(k.p('b3', 0.7), 1355, 835, () => {
        chip('Creating a branch = writing 41 bytes (< 1 ms)', 1355, 835, { color: COL.purple, size: 24, kind: 'h' });
      });
    }
  },
};
