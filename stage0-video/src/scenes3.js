// ===================== SQL =====================
SCENES.sql = {
  meta: { num: '06', title: 'SQL', sub: 'asking questions to your data', color: COL.blue, icon: 'db' },
  cam: [['q1', { z: 1.04, x: -200 }], ['q4', { z: 1 }], ['q7', { z: 1.02, y: 30 }], ['q8', { z: 1 }], ['q10', { z: 1.02, y: 40 }], ['q11', { z: 1 }], ['q12', { z: 1.03, x: 80 }], ['q13', { z: 1 }], ['q16', { z: 1.04 }], ['q17', { z: 1 }]],
  mood: [['q1', 'idle'], ['q4', 'think'], ['q7', 'happy'], ['q8', 'wow'], ['q10', 'oops'], ['q11', 'idle'], ['q12', 'happy'], ['q13', 'think'], ['q16', 'wow'], ['q17', 'happy']],
  draw(k) {
    const BL = COL.blue;
    const T = [[1042, 'charged twice', 2, 'high'], [1043, 'reset password', 1, 'low'], [1044, 'refund please', 2, 'high'], [1045, 'app crashes', 3, 'high'], [1046, 'change email', 1, 'low'], [1047, 'invoice copy', 2, 'low']];
    // ---- phase A: table + SELECT/FROM/WHERE
    k.phase('q1', 'q8', () => {
      const cols = [['id', 130], ['text', 330], ['category_id', 230], ['priority', 160]];
      const selA = (j) => k.on('q5') ? (j < 2 ? 1 : .3) : 1;
      const rowA = (i) => k.on('q7') ? (T[i][3] === 'high' ? 1 : lerp(1, .18, k.e('q7', .6, .4))) : 1;
      const rowF = (i) => { if (mw(k, 'q2', 'q4') > .3 && i === 0) return hexA(COL.yellow, .22); if (k.on('q7') && T[i][3] === 'high') return hexA(COL.green, .14 * k.e('q7', .6, .4)); return null; };
      let g;
      pop(k.p('q1', .8), 520, 420, () => { g = table(70, 190, cols, T, { colAlpha: selA, rowAlpha: rowA, rowFill: rowF, glow: k.on('q6') && !k.on('q7'), title: 'tickets' }); });
      if (!g) return;
      if (k.on('q3')) { const a = mw(k, 'q3', 'q4'); fade(a, () => box(g.colX[3] + 4, g.y + 4, g.widths[3] - 8, g.h - 8, { fill: hexA(COL.purple, .2), stroke: COL.purple, r: 10, lw: 3 })); }
      if (k.on('q2')) pop(mw(k, 'q2', 'q4'), 1150, g.rowY(0) + 30, () => chip('ROW  =  one ticket', 1150, g.rowY(0) + 30, { color: COL.yellow, size: 30, kind: 'h' }));
      if (k.on('q3')) pop(mw(k, 'q3', 'q4'), g.colX[3] + 80, g.y + g.h + 60, () => chip('COLUMN  =  one property', g.colX[3] + 40, g.y + g.h + 60, { color: COL.purple, size: 30, kind: 'h' }));
      if (k.on('q7')) T.forEach((r, i) => { if (r[3] === 'low') { const s = k.e('q7', .5, .4 + i * .05); line(g.x + 10, g.rowY(i) + g.rh / 2, g.x + 10 + (g.w - 20) * s, g.rowY(i) + g.rh / 2, { color: COL.red, lw: 3 }); } });
      if (k.on('q4')) slide(k.e('q4', .7), 60, 0, () => {
        win(1010, 170, 840, 330, 'query.sql');
        code(k, 1050, 245, [{ s: 'SELECT id, text', cue: 'q5' }, { s: 'FROM tickets', cue: 'q6' }, { s: "WHERE priority = 'high';", cue: 'q7' }], { lang: 'sql', size: 38, lh: 70 });
      });
      if (k.on('q7')) pop(k.p('q7', .8, 1.4), 1430, 700, () => table(1150, 560, [['id', 130], ['text', 330]], T.filter((r) => r[3] === 'high').map((r) => [r[0], r[1]]), { rh: 54, hh: 48, size: 24, color: COL.green, title: 'result' }));
    });
    // ---- phase B: execution order
    k.phase('q8', 'q11', () => {
      const W1 = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'LIMIT'], R1 = ['FROM', 'WHERE', 'GROUP BY', 'SELECT', 'ORDER BY', 'LIMIT'];
      const px = (i) => 370 + i * 250;
      pop(k.p('q8', .7), 180, 300, () => txt('you write', 70, 300, { kind: 'h', size: 30, color: COL.mute }));
      W1.forEach((s, i) => pop(k.p('q8', .6, .2 + i * .12), px(i), 300, () => chip(s, px(i), 300, { color: s === 'SELECT' ? COL.yellow : COL.mute, size: 32, kind: 'm', w: 700 })));
      if (k.on('q9')) {
        pop(k.p('q9', .7), 180, 560, () => txt('it runs', 70, 560, { kind: 'h', size: 30, color: BL }));
        R1.forEach((s, i) => { const p = k.p('q9', .6, i * .75);
          pop(p, px(i), 560, () => { chip(s, px(i), 560, { color: s === 'SELECT' ? COL.yellow : BL, size: 32, kind: 'm', w: 700 }); c.fillStyle = BL; c.beginPath(); c.arc(px(i), 495, 20, 0, 7); c.fill(); txt(String(i + 1), px(i), 496, { kind: 'h', size: 22, color: '#0d1120', align: 'center' }); });
          if (i) arrow(px(i - 1) + 95, 560, px(i) - 95, 560, k.e('q9', .4, i * .75), { color: BL, lw: 3, head: 12 }); });
        // move line for SELECT
        const s = k.e('q9', .8, 2.4); if (s > 0) { c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(px(0), 330); c.bezierCurveTo(px(0), 430, px(3), 420, lerp(px(0), px(3), s), lerp(330, 525, s)); c.stroke(); c.restore(); }
      }
      if (k.on('q10')) slide(k.e('q10', .7), 0, 40, () => {
        box(260, 720, 1400, 110, { fill: '#11162a', stroke: COL.red, r: 16 });
        const g = code(k, 300, 748, ["SELECT priority AS p FROM tickets WHERE p = 'high'"], { lang: 'sql', size: 32, lh: 54 });
        mark(span(g, 0, "p = 'high'"), k.p('q10', .7, .6), COL.red, 'p does not exist yet at WHERE', 'below', 26);
      });
    });
    // ---- phase C: GROUP BY buckets
    k.phase('q11', 'q13', () => {
      pop(k.p('q11', .7), 960, 190, () => { box(110, 150, 1700, 80, { fill: '#11162a', r: 14 }); code(k, 140, 167, ['SELECT category_id, COUNT(*) FROM tickets GROUP BY category_id;'], { lang: 'sql', size: 32, lh: 46 }); });
      const BX = [930, 1260, 1590], cnt = [0, 0, 0];
      BX.forEach((x, i) => pop(k.p('q11', .7, .3 + i * .2), x, 560, () => { box(x - 150, 330, 300, 470, { fill: hexA(BL, .06), stroke: BL, lw: 3, r: 18, dash: [12, 8] }); txt('category ' + (i + 1), x, 850, { kind: 'm', size: 26, align: 'center', color: BL }); }));
      T.forEach((r, i) => {
        const b = r[2] - 1, slot = cnt[b]++;
        const m = k.io('q11', 1.0, 1.2 + i * .25);
        const x = lerp(330, BX[b], m), y = lerp(300 + i * 90, 380 + slot * 80, m);
        pop(k.p('q11', .6, .4 + i * .1), x, y, () => { box(x - 140, y - 32, 280, 64, { fill: COL.panel2, stroke: COL.line, r: 10 }); txt(r[0] + '  ·  ' + r[2], x, y, { kind: 'm', size: 24, align: 'center' }); });
      });
      if (k.on('q12')) [2, 3, 1].forEach((n, i) => pop(k.p('q12', .7, i * .4), BX[i], 290, () => chip('COUNT = ' + n, BX[i], 290, { color: COL.green, size: 28, kind: 'm', w: 700, fill: '#0d1120' })));
    });
    // ---- phase D: JOIN
    k.phase('q13', 'q17', () => {
      const TK = [[1042, 2], [1043, 1], [1044, 2], [1045, 3], [1046, 1], [1047, 2], [1048, 9]], CT = [[1, 'account'], [2, 'billing'], [3, 'bug'], [4, 'shipping']];
      const ccol = { 1: COL.cyan, 2: COL.orange, 3: COL.red, 9: COL.mute };
      const lines = k.on('q15') ? 1 - k.e('q15', .4) : 1;
      let A, B;
      pop(k.p('q13', .8), 300, 450, () => { A = table(90, 230, [['id', 140], ['category_id', 220]], TK, { rh: 54, hh: 52, size: 26, title: 'tickets', rowFill: (i) => k.on('q15') && i === 6 ? hexA(COL.pink, .18) : null }); });
      pop(k.p('q13', .8, .4), 1560, 360, () => { B = table(1440, 230, [['id', 110], ['name', 240]], CT, { rh: 54, hh: 52, size: 26, color: COL.purple, title: 'categories' }); });
      if (k.on('q13')) { pop(k.p('q13', .6, 1.6), 300, 700 + 60, () => chip('only a number', 300, 760, { color: COL.mute, size: 26 })); pop(k.p('q13', .6, 2.4), 1615, 560, () => chip('names live here', 1615, 560, { color: COL.purple, size: 26 })); }
      if (A && B && k.on('q14') && lines > .02) fade(lines, () => TK.forEach(([id, cid], i) => {
        const y1 = A.rowY(i) + A.rh / 2, x1 = A.x + A.w, p = k.e('q14', .6, i * .2);
        const j = CT.findIndex((r) => r[0] === cid);
        if (j < 0) { line(x1 + 6, y1, x1 + 6 + 160 * p, y1, { color: COL.mute, lw: 3, dash: [8, 8] }); if (p > .9) txt('no match', x1 + 190, y1, { size: 24, color: COL.pink, w: 700 }); return; }
        const y2 = B.rowY(j) + B.rh / 2, x2 = B.x;
        c.save(); c.strokeStyle = ccol[cid]; c.lineWidth = 4; c.beginPath(); const xm = lerp(x1, x2, p), ym = lerp(y1, y2, eio(p)); c.moveTo(x1 + 4, y1); c.bezierCurveTo(x1 + 300, y1, xm - 300 * p, ym, xm - 4, ym); c.stroke(); c.restore();
      }));
      if (k.on('q15')) {
        const left = k.on('q16');
        const rows = TK.filter((r) => left || r[1] !== 9).map(([id, cid]) => [id, (CT.find((r) => r[0] === cid) || [0, 'NULL'])[1]]);
        pop(k.p(left ? 'q16' : 'q15', .8, .3), 960, 450, () => {
          table(760, 230, [['id', 150], ['name', 240]], rows, { rh: 54, hh: 52, size: 26, color: left ? COL.pink : COL.green, title: left ? 'LEFT JOIN' : 'INNER JOIN', rowFill: (i) => rows[i][1] === 'NULL' ? hexA(COL.pink, .2) : null });
        });
        if (!left) pop(k.p('q15', .7, 1.4), 960, 690, () => chip('1048 dropped (no match)', 960, 690, { color: COL.red, size: 26 }));
        if (left) pop(k.p('q16', .7, 1.6), 960, 870, () => chip('every ticket kept, missing name = NULL', 960, 870, { color: COL.pink, size: 26 }));
      }
    });
    // ---- phase E: the full query
    k.phase('q17', null, () => {
      slide(k.e('q17', .7), -60, 0, () => { win(80, 180, 1100, 360, 'skill_check.sql');
        code(k, 120, 250, ['SELECT c.name, COUNT(*) AS tickets', 'FROM tickets t', 'JOIN categories c ON t.category_id = c.id', 'GROUP BY c.name;'], { lang: 'sql', size: 32, lh: 64 }); });
      pop(k.p('q17', .8, 1.0), 1500, 360, () => table(1300, 210, [['name', 220], ['tickets', 170]], [['billing', 3], ['account', 2], ['bug', 1]], { rh: 64, hh: 56, size: 30, color: COL.green, title: 'result' }));
      pop(k.p('q17', .7, 3.0), 960, 700, () => { chip('this is your Stage 0 SQL skill check', 960, 700, { color: COL.yellow, size: 34, kind: 'h' }); });
    });
  },
};

// ===================== HTTP + JSON =====================
SCENES.http = {
  meta: { num: '07', title: 'HTTP + JSON', sub: 'how programs talk to each other', color: COL.orange, icon: 'http' },
  cam: [['h1', { z: 1.04 }], ['h4', { z: 1 }], ['h6', { z: 1.04, y: 80 }], ['h7', { z: 1 }], ['h10', { z: 1.02 }], ['h14', { z: 1.0 }], ['h15', { z: 1 }], ['h16', { z: 1.03, x: 150 }]],
  mood: [['h1', 'think'], ['h2', 'idle'], ['h3', 'happy'], ['h5', 'idle'], ['h11', 'think'], ['h14', 'happy'], ['h15', 'wow'], ['h16', 'happy']],
  draw(k) {
    const OG = COL.orange;
    k.phase('h1', 'h4', () => {
      pop(k.p('h1', .8), 330, 480, () => { laptop(330, 480, 1, COL.blue); txt('client', 330, 640, { kind: 'h', size: 34, align: 'center' }); txt('your code, a browser, an app', 330, 690, { size: 24, color: COL.mute, align: 'center' }); });
      pop(k.p('h1', .8, .3), 1590, 480, () => { server(1590, 480, 1, OG, k.t); txt('server', 1590, 640, { kind: 'h', size: 34, align: 'center' }); txt('your FastAPI app, an LLM API', 1590, 690, { size: 24, color: COL.mute, align: 'center' }); });
      if (k.on('h2')) { const m = k.io('h2', 1.3); line(520, 420, 1440, 420, { color: hexA(OG, .4), lw: 3, dash: [10, 10] }); envelope(lerp(560, 1400, m), 420, 1, OG, 'request'); }
      if (k.on('h3')) { const m = k.io('h3', 1.3); line(520, 560, 1440, 560, { color: hexA(COL.green, .4), lw: 3, dash: [10, 10] }); envelope(lerp(1400, 560, m), 560, 1, COL.green, 'response'); }
    });
    k.phase('h4', 'h10', () => {
      const L = ['POST /tickets HTTP/1.1', 'Host: api.support-ai.dev', 'Content-Type: application/json', 'Authorization: Bearer sk-****', '', '{"text": "I was charged twice", "priority": "high"}'];
      let g; pop(k.p('h4', .8), 960, 440, () => { win(230, 160, 1460, 560, 'HTTP request'); g = code(k, 280, 230, L, { lang: 'http', size: 34, lh: 74 }); });
      if (!g) return;
      mark(span(g, 0, 'POST'), mw(k, 'h5', 'h6'), OG, 'method  =  the verb', 'right', 26);
      mark(span(g, 0, '/tickets'), mw(k, 'h6', 'h7'), COL.blue, 'URL path  =  the address', 'right', 26);
      const r1 = span(g, 1, 'Host: api.support-ai.dev'), r3 = span(g, 3, 'Authorization: Bearer sk-****');
      mark({ x: r1.x, y: r1.y, w: Math.max(r1.w, r3.w, span(g, 2, 'Content-Type: application/json').w), h: r3.y + r3.h - r1.y }, mw(k, 'h7', 'h8'), COL.purple, 'headers  =  extra info', 'right', 26);
      mark(span(g, 5, L[5]), mw(k, 'h8', 'h9'), COL.green, 'body  =  the data', 'below', 26);
      if (k.on('h6')) fade(1 - k.e('h9', .3) * (k.on('h9') ? 1 : 0), () => slide(k.e('h6', .6, .8), 0, 30, () => {
        const url = 'https://api.support-ai.dev/tickets?status=open'; c.save(); c.font = font('m', 32, 600); const cw = c.measureText('M').width; c.restore();
        const x0 = 960 - url.length * cw / 2, y = 790;
        const seg = [[0, 8, COL.mute, 'scheme'], [8, 26, COL.purple, 'host'], [26, 34, COL.blue, 'path'], [34, 46, COL.yellow, 'query']];
        seg.forEach(([a, b, col, nm]) => { txt(url.slice(a, b), x0 + a * cw, y, { kind: 'm', size: 32, color: col, w: 600 }); txt(nm, x0 + (a + b) / 2 * cw, y + 50, { size: 22, color: col, align: 'center', w: 700 }); });
      }));
      if (k.on('h9')) [['GET', 'read', COL.green], ['POST', 'create', OG], ['PUT / PATCH', 'update', COL.blue], ['DELETE', 'remove', COL.red]].forEach(([m, s, col], i) => {
        const x = 330 + i * 420; pop(k.p('h9', .6, i * .7), x, 800, () => { chip(m, x, 790, { color: col, size: 32, kind: 'm', w: 700 }); txt(s, x, 850, { size: 26, color: COL.mute, align: 'center' }); });
      });
    });
    k.phase('h10', 'h15', () => {
      const J = ['{', '  "id": 1042,', '  "text": "I was charged twice",', '  "tags": ["billing", "urgent"],', '  "paid": true,', '  "agent": null', '}'];
      let g; slide(k.e('h10', .7), -60, 0, () => { win(80, 150, 860, 600, 'ticket.json'); g = code(k, 120, 220, J, { lang: 'json', size: 32, lh: 70 }); });
      if (g) {
        const ob = mw(k, 'h11', 'h12'); mark(span(g, 0, '{'), ob, OG); mark(span(g, 6, '}'), ob, OG);
        mark(span(g, 3, '["billing", "urgent"]'), mw(k, 'h12', 'h13'), COL.blue);
        if (k.on('h13')) [[2, '"I was charged twice"', COL.green, 0], [1, '1042', COL.yellow, .7], [4, 'true', COL.purple, 1.4], [5, 'null', COL.pink, 2.1]].forEach(([li, s, col, d]) => mark(span(g, li, s), k.p('h13', .6, d) * (1 - k.e('h14', .3) * (k.on('h14') ? 1 : 0)), col));
      }
      k.phase('h11', 'h14', () => {
        const TY = [['object', '{ }', OG, 'h11', 0], ['array', '[ ]', COL.blue, 'h12', 0], ['string', '"text"', COL.green, 'h13', 0], ['number', '42', COL.yellow, 'h13', .7], ['boolean', 'true / false', COL.purple, 'h13', 1.4], ['null', 'null', COL.pink, 'h13', 2.1]];
        TY.forEach(([nm, ex, col, cue, d], i) => { if (!k.on(cue)) return; const x = 1010 + (i % 2) * 420, y = 170 + Math.floor(i / 2) * 200;
          pop(k.p(cue, .7, d), x + 195, y + 85, () => { box(x, y, 390, 170, { fill: COL.panel, stroke: col, r: 18, lw: 3 }); txt(ex, x + 195, y + 70, { kind: 'm', size: 40, color: col, align: 'center', w: 700 }); txt(nm, x + 195, y + 130, { kind: 'h', size: 26, color: COL.mute, align: 'center' }); }); });
        if (k.on('h11')) pop(k.p('h11', .7, .4), 1430, 800, () => txt('only 6 types', 1430, 800, { kind: 'hb', size: 40, color: COL.txt, align: 'center' }));
      });
      if (k.on('h14')) {
        slide(k.e('h14', .7, .2), 60, 0, () => { win(1000, 150, 840, 600, 'in Python'); code(k, 1040, 220, ['data = json.loads(body)', '{', "  'id': 1042,", "  'text': 'I was charged twice',", "  'tags': ['billing', 'urgent'],", "  'paid': True,", "  'agent': None", '}'], { lang: 'py', size: 28, lh: 62 }); });
        [['object → dict', OG], ['array → list', COL.blue], ['true → True', COL.purple], ['null → None', COL.pink]].forEach(([s, col], i) => pop(k.p('h14', .6, 1.2 + i * .35), 280 + i * 440, 820, () => chip(s, 280 + i * 440, 820, { color: col, size: 28, kind: 'm', w: 700 })));
      }
    });
    k.phase('h15', null, () => {
      slide(k.e('h15', .7), -60, 0, () => { win(70, 150, 1020, 560, 'POST to an LLM API');
        code(k, 105, 215, ['POST https://api.llm-provider.com/v1/chat', 'Content-Type: application/json', '', '{', '  "model": "your-model-name",', '  "messages": [', '    {"role": "user", "content": "Route: I was charged twice"}', '  ]', '}'], { lang: 'http', size: 24, lh: 54 }); });
      pop(k.p('h15', .8, 1.0), 1450, 260, () => { c.save(); c.fillStyle = hexA(COL.purple, .2); c.strokeStyle = COL.purple; c.lineWidth = 4; c.beginPath(); c.arc(1450, 260, 90, 0, 7); c.fill(); c.stroke();
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + k.t * .5; c.fillStyle = COL.purple; c.beginPath(); c.arc(1450 + Math.cos(a) * 50, 260 + Math.sin(a) * 50, 10, 0, 7); c.fill(); } c.restore(); txt('LLM', 1450, 262, { kind: 'hb', size: 36, align: 'center' }); });
      arrow(1100, 300, 1340, 270, k.e('h15', .7, 1.4), { color: OG, lw: 5 });
      if (k.on('h16')) { arrow(1450, 370, 1450, 420, k.e('h16', .4), { color: COL.green, lw: 5 });
        pop(k.p('h16', .8, .2), 1490, 600, () => { win(1140, 430, 700, 360, 'response (JSON)'); code(k, 1175, 495, ['{', '  "content": "billing",', '  "usage": {', '    "input_tokens": 52,', '    "output_tokens": 3', '  }', '}'], { lang: 'json', size: 24, lh: 40 }); });
        pop(k.p('h16', .7, 1.4), 580, 820, () => chip('an AI call is just HTTP + JSON', 580, 820, { color: COL.yellow, size: 34, kind: 'h' })); }
    });
  },
};

// ===================== STATUS CODES =====================
SCENES.status = {
  meta: { num: '08', title: 'Status codes', sub: 'what the server is telling you', color: '#ffd166', icon: 'http' },
  cam: [['s1', { z: 1.08 }], ['s2', { z: 1.02 }], ['s3', { z: 1 }], ['s6', { z: 1.02, y: 30 }], ['s8', { z: 1.03, y: 50 }], ['s9', { z: 1 }], ['s10', { z: 1.02 }], ['s11', { z: 1 }]],
  mood: [['s1', 'wow'], ['s3', 'happy'], ['s5', 'oops'], ['s8', 'wow'], ['s9', 'think'], ['s10', 'oops'], ['s11', 'idle'], ['s12', 'happy']],
  draw(k) {
    k.phase('s1', 's3', () => {
      const D = ['2', '0', '1'];
      D.forEach((d, i) => { const x = 760 + i * 200, p = k.p('s1', .8, i * .2);
        pop(p, x, 460, () => { box(x - 90, 310, 180, 300, { fill: COL.panel, stroke: i === 0 && k.on('s2') ? COL.green : COL.line, lw: i === 0 && k.on('s2') ? 5 : 2, r: 24 });
          txt(d, x, 470, { kind: 'hb', size: 220, align: 'center', color: i === 0 && k.on('s2') ? COL.green : COL.txt }); }); });
      pop(k.p('s1', .7, 1.0), 960, 690, () => txt('status code', 960, 690, { kind: 'h', size: 40, color: COL.mute, align: 'center' }));
      if (k.on('s2')) { pop(k.p('s2', .7), 760, 230, () => chip('family', 760, 230, { color: COL.green, size: 32, kind: 'h' })); pop(k.p('s2', .7, .5), 1060, 230, () => chip('exact meaning', 1060, 230, { color: COL.mute, size: 28 })); }
    });
    k.phase('s3', 's11', () => {
      const C = [[260, '2xx', 'Success', COL.green, 's3', [['200', 'OK', 0], ['201', 'Created', 1.2]]], [720, '3xx', 'Redirect', COL.blue, 's4', [['301', 'Moved for good', .4], ['302', 'Moved for now', .8]]],
        [1180, '4xx', 'Client mistake', COL.orange, 's5', []], [1640, '5xx', 'Server failed', COL.red, 's10', [['500', 'Server crashed', 1.6], ['503', 'Unavailable', 2.6]]]];
      const four = [['400', 'Bad request', 's6', 0], ['401', 'Not logged in', 's6', 1.4], ['404', 'Not found', 's6', 2.8], ['422', 'Wrong data shape', 's7', 0, 'FastAPI validation'], ['429', 'Too many requests', 's8', 0, 'LLM rate limit']];
      const card = (x, y, code_, nm, col, tag) => { box(x - 210, y - 42, 420, 84, { fill: COL.panel, stroke: col, r: 14, lw: 2 }); txt(code_, x - 185, y, { kind: 'hb', size: 38, color: col }); txt(nm, x - 85, y - (tag ? 12 : 0), { size: 26, w: 700 });
        if (tag) txt(tag, x - 85, y + 20, { size: 20, color: COL.yellow, w: 700 }); };
      C.forEach(([x, fam, nm, col, cue, cards]) => {
        if (!k.on(cue)) return;
        pop(k.p(cue, .7), x, 200, () => { box(x - 210, 150, 420, 100, { fill: hexA(col, .18), stroke: col, r: 18, lw: 3 }); txt(fam, x - 185, 200, { kind: 'hb', size: 44, color: col }); txt(nm, x - 60, 200, { kind: 'h', size: 28 }); });
        cards.forEach(([cc, n, d], i) => pop(k.p(cue, .6, d), x, 320 + i * 100, () => card(x, 320 + i * 100, cc, n, col)));
      });
      four.forEach(([cc, n, cue, d, tag], i) => { if (k.on(cue)) pop(k.p(cue, .6, d), 1180, 320 + i * 100, () => card(1180, 320 + i * 100, cc, n, COL.orange, tag)); });
      // backoff overlay
      if (k.on('s9')) { const out = k.on('s10') ? k.e('s10', .4) : 0; fade(1 - out, () => {
        dim(k.e('s9', .4));
        pop(k.p('s9', .8), 960, 540, () => {
          box(300, 280, 1320, 520, { fill: '#121830', stroke: COL.orange, r: 24, lw: 3 });
          txt('Exponential backoff', 360, 340, { kind: 'h', size: 40 }); txt('429? wait, then retry. Double the wait each time.', 360, 395, { size: 28, color: COL.mute });
          let x = 380; const steps = [[false, 1], [false, 2], [false, 4], [true, 0]];
          steps.forEach(([ok, w], i) => { const d = .6 + i * .7, p = k.p('s9', .6, d);
            pop(p, x + 50, 560, () => { badge(x + 50, 560, ok, 1, 40); txt(ok ? '200' : '429', x + 50, 630, { kind: 'm', size: 26, color: ok ? COL.green : COL.red, align: 'center' }); });
            if (w) { const bw = w * 95, pp = k.e('s9', .5, d + .3); box(x + 110, 540, bw * pp, 40, { fill: hexA(COL.yellow, .3), stroke: COL.yellow, r: 10 }); if (pp > .5) txt('wait ' + w + 's', x + 110 + bw / 2, 610, { size: 24, color: COL.yellow, align: 'center', w: 700 }); x += 130 + bw; }
          });
        }); }); }
    });
    k.phase('s11', null, () => {
      const R = [[250, 's11', 'POST /tickets  {"text": "refund please"}', '201 Created', true, ''], [440, 's12', 'POST /tickets  {"txt": 42}', '422 Unprocessable', false, '"text": field required']];
      R.forEach(([y, cue, req, res, ok, det]) => { if (!k.on(cue)) return;
        slide(k.e(cue, .6), -50, 0, () => { box(80, y - 50, 840, 100, { fill: '#11162a', r: 14 }); code(k, 110, y - 23, [req], { lang: 'json', size: 28, lh: 46 }); });
        arrow(930, y, 1110, y, k.e(cue, .6, .4), { color: COL.mute, lw: 4 });
        pop(k.p(cue, .7, .5), 1200, y, () => { box(1120, y - 45, 170, 90, { fill: COL.panel, stroke: COL.orange, r: 14 }); txt('FastAPI', 1205, y, { kind: 'h', size: 26, align: 'center' }); });
        arrow(1300, y, 1380, y, k.e(cue, .5, .9), { color: ok ? COL.green : COL.red, lw: 4 });
        pop(k.p(cue, .7, 1.1), 1560, y, () => { chip(res, 1560, y - (det ? 14 : 0), { color: ok ? COL.green : COL.red, size: 30, kind: 'm', w: 700 }); if (det) txt(det, 1560, y + 44, { kind: 'm', size: 22, color: COL.red, align: 'center' }); });
      });
      if (k.on('s12')) slide(k.e('s12', .7, 2.2), 0, 40, () => {
        win(80, 560, 1150, 360, 'test_api.py');
        code(k, 110, 620, ['def test_create_ticket(client):', '    r = client.post("/tickets", json={"text": "refund please"})', '    assert r.status_code == 201', '', 'def test_bad_ticket(client):', '    r = client.post("/tickets", json={"txt": 42})', '    assert r.status_code == 422'], { size: 23, lh: 40 });
      });
      if (k.on('s12')) pop(k.p('s12', .7, 3.4), 1450, 740, () => { box(1290, 680, 340, 120, { fill: COL.panel, stroke: COL.green, r: 18 }); badge(1350, 740, true, 1, 30); txt('2 passed', 1400, 740, { kind: 'h', size: 36, color: COL.green }); });
    });
  },
};

// ===================== OUTRO =====================
SCENES.outro = {
  meta: { num: '09', title: 'Recap', sub: 'your Stage 0 exit test', color: COL.cyan, icon: 'term' },
  cam: [['o1', { z: 1.04 }], ['o4', { z: 1.06 }], ['o7', { z: 1 }], ['o8', { z: 1.03, y: 30 }]],
  mood: [['o1', 'happy'], ['o4', 'idle'], ['o6', 'happy'], ['o7', 'think'], ['o8', 'happy']],
  draw(k) {
    k.phase('o1', 'o7', () => {
      const CX = 960, CY = 480, R = 300;
      const I = [['term', 'Terminal', COL.green, 'o2'], ['py', 'Python + uv', COL.yellow, 'o3'], ['db', 'SQL', COL.blue, 'o4'], ['http', 'HTTP + JSON', COL.orange, 'o5'], ['git', 'Git', COL.red, 'o6']];
      fade(k.e('o1', .6), () => { c.save(); c.strokeStyle = COL.line; c.lineWidth = 6; c.setLineDash([16, 14]); c.lineDashOffset = -k.t * 30; c.beginPath(); c.arc(CX, CY, R, 0, 7); c.stroke(); c.restore(); });
      pop(k.p('o1', .8), CX, CY, () => { txt('support-ai', CX, CY - 10, { kind: 'hb', size: 54, align: 'center' }); txt('your project', CX, CY + 45, { size: 28, color: COL.mute, align: 'center' }); });
      let tokA = -Math.PI / 2;
      I.forEach(([ic, nm, col, cue], i) => {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5, x = CX + Math.cos(a) * R, y = CY + Math.sin(a) * R, lit = k.on(cue);
        if (lit) tokA = lerp(-Math.PI / 2 + (i - 1) * Math.PI * 2 / 5, a, k.io(cue, .8));
        const p = k.p('o1', .6, .3 + i * .15) * (lit ? 1 + .12 * Math.sin(Math.PI * clamp(k.since(cue) / .5)) : 1);
        pop(p, x, y, () => { fade(lit ? 1 : .35, () => icon(ic, x, y, 70, col)); const ca = Math.cos(a), al = ca > .3 ? 'left' : ca < -.3 ? 'right' : 'center', lx = al === 'left' ? x + 95 : al === 'right' ? x - 95 : x, ly = al === 'center' ? y + (Math.sin(a) < 0 ? -105 : 105) : y; txt(nm, lx, ly, { kind: 'h', size: 30, align: al, color: lit ? col : COL.mute }); });
      });
      if (k.on('o2')) { const x = CX + Math.cos(tokA) * R, y = CY + Math.sin(tokA) * R; c.save(); c.fillStyle = '#f6f3ea'; c.shadowColor = COL.orange; c.shadowBlur = 20; rr(x - 26, y - 18, 52, 36, 8); c.fill(); c.restore(); }
    });
    k.phase('o7', null, () => {
      pop(k.p('o7', .8), 960, 470, () => {
        box(260, 150, 1400, 640, { fill: COL.panel, stroke: COL.cyan, r: 26, lw: 3 });
        txt('Stage 0 exit test', 320, 220, { kind: 'hb', size: 52 }); chip('under 2 hours  ·  no tutorial', 1380, 220, { color: COL.yellow, size: 26 });
        ['pandas: read a CSV, find missing values, drop duplicates', 'SQL: count tickets per category with a JOIN', 'FastAPI: a JSON endpoint + a bad-request test + git commit', 'Explain why a model can ace training data but fail on new data'].forEach((s, i) => {
          const y = 340 + i * 110, p = k.p('o7', .6, 1.4 + i * 1.0);
          box(320, y - 34, 68, 68, { fill: null, stroke: COL.line, lw: 3, r: 12 }); badge(354, y, true, p, 26);
          txt(s, 420, y, { size: 32, w: 600, color: p > .5 ? COL.txt : COL.mute });
        });
      });
      if (k.on('o8')) pop(k.p('o8', .8), 960, 870, () => chip('NEXT  →  Stage 1 · Data', 960, 870, { color: COL.cyan, size: 40, kind: 'hb', fill: '#0d1120' }));
    });
  },
};
