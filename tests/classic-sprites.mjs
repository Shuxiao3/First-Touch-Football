// FOOTBALL CLASSIC, SPRITES: the players are put together from parts drawn in the style of the reference overworld
// sprites. Each man now has an eye colour of his own beside his skin, hair and boots, swapped into his sheet like the
// rest of his look, and every sprite stands on a flat oval of whole pixels instead of the soft shadow (which is back
// when the sprites are switched off). On a copy of the game that lets the test reach the players.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={players:()=>players, keepers:()=>keepers, parts:()=>PLAYER_PARTS, keeperAt:()=>KEEPER_AT, run:p=>runSpeedOf(p)};\n  const LAB_TITLE=');
patch('lookOf, shadow,', 'lookOf, shadow, EYE_COLS, composeLook, lookSwaps, bake,');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-spr-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1500);

const r = await page.evaluate(() => {
  const T = window.__T, S = window.SPRITE, P = T.parts();
  const hex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  const colours = cv => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, set = new Set();
    for(let i = 0; i < d.length; i += 4) if(d[i + 3]) set.add(hex([d[i], d[i + 1], d[i + 2]])); return set; };
  const drawnIris = (P.drawn.iris || [])[0];
  const men = T.players(), gks = T.keepers();
  const out = { ready: S.ready && S.keeperReady, drawnIris, eyeNames: Object.keys(S.EYE_COLS), men: [], gkSheets: [] };
  for(const p of men){
    const L = S.lookOf(p), key = Object.keys(S.cfg.looks).find(k => k.startsWith(p.team + '|' + L.key));
    const set = key ? colours(S.cfg.looks[key]) : new Set();
    out.men.push({ eyes: L.eyes, sheet: !!key, own: set.has(S.EYE_COLS[L.eyes]), drawn: set.has(drawnIris) });
  }
  for(const k in S.cfg.gk.looks) out.gkSheets.push(colours(S.cfg.gk.looks[k]).has(drawnIris));
  out.shadowOn = S.shadow(100, 100);
  S.disable(); out.shadowOff = S.shadow(100, 100); S.enable();
  return out;
});
info('eye colours on the pitch: ' + r.men.map(m => m.eyes).join(' '));
ok(r.ready, 'the players and the keepers are drawn from their sheets');
ok(/^#[0-9a-f]{6}$/.test(r.drawnIris || ''), 'the parts carry an iris to swap (' + r.drawnIris + ')');
ok(r.men.length >= 14 && r.men.every(m => r.eyeNames.includes(m.eyes)), 'every man has an eye colour (' + r.men.length + ' men)');
ok(new Set(r.men.map(m => m.eyes)).size >= 2, 'not all the same: ' + new Set(r.men.map(m => m.eyes)).size + ' colours between them');
ok(r.men.every(m => m.sheet && m.own && !m.drawn), 'each man\'s sheet has his own eye colour, and none has the drawn one left');
ok(r.gkSheets.length >= 2 && r.gkSheets.every(d => !d), 'the keepers\' eyes are swapped too (' + r.gkSheets.length + ' sheets)');
ok(r.shadowOn === true && r.shadowOff === false, 'the pixel shadow is drawn with the sprites on, and the plain one with them off');

// (v334) the artist's run, walk and standing: the sheet carries their rows (v339: and a man is drawn walking unless he's sprinting)
const g = await page.evaluate(async () => {
  const T = window.__T, seen = {}, pace = { walk: [], run: [] }, sprint = { run: 0, runNot: 0, walk: 0 };
  for(let i = 0; i < 30; i++){
    await new Promise(res => setTimeout(res, 150));
    for(const p of T.players()){ const n = p._rp && p._rp[0]; if(!n) continue; seen[n] = (seen[n] || 0) + 1;
      if(pace[n]) pace[n].push(Math.hypot(p.vx || 0, p.vy || 0) / T.run(p));
      if(n === 'run') sprint[p.sprintNow > 0 || p.z > 2 ? 'run' : 'runNot']++; if(n === 'walk' && p.sprintNow > 0) sprint.walk++; }
  }
  const mid = a => a.sort((x, y) => x - y)[a.length >> 1];
  const P = T.parts(), looks = T.players().map(p => window.SPRITE.lookOf(p));
  return { rows: P.at.length, seen, walk: mid(pace.walk), run: mid(pace.run), walkTop: Math.max(...pace.walk), sprint,
    hairs: new Set(looks.map(L => L.hair)).size };
});
info('poses drawn: ' + JSON.stringify(g.seen) + ', middle pace as a share of running speed: walk ' + (g.walk || 0).toFixed(2) + ' (top ' + (g.walkTop || 0).toFixed(2) + '), run ' + (g.run || 0).toFixed(2) + '; run drawn sprinting or in the air ' + g.sprint.run + ', otherwise ' + g.sprint.runNot + ' (a skill move\'s feet)');
ok(g.rows === 56, 'the sheet has the artist\'s rows: run, standing and walk (' + g.rows + ' rows)');
ok(g.seen.walk > 0 && g.seen.idle > 0, 'men stand and walk in a match');
ok(g.walkTop > 0.8, 'the walk is drawn at a running pace too, short of a sprint (v339): up to ' + (g.walkTop || 0).toFixed(2) + ' of his running speed');
ok(g.sprint.walk === 0 && g.sprint.run >= g.sprint.runNot * 3, 'the run is drawn for a sprint (or in the air, or a skill move\'s feet), and nobody sprinting is drawn walking');
ok(g.hairs >= 3, 'their hair colours differ (' + g.hairs + ' colours)');

// (v380) THE ARTIST'S HEADS (five since v398, three before; v335-v379 the one head on everyone): one a man, always his own, a fair mix of them; on
// every cell a man is drawn from, whole, nothing cut at the cell's edge; hair, skin and eyes all his (no drawn colour
// left); in the menus the whole head shows, a keeper's his own too
const h = await page.evaluate(async () => {
  const T = window.__T, S = window.SPRITE, P = T.parts(), C = 32, A = P.atlas, out = { styles: P.styles, art: P.artHeads === true, n: {}, stable: true, cells: 0, cut: [], left: [] };
  for(let i = 0; i < 3000; i++){ const L = S.lookOf({ lookKey: i }), M = S.lookOf({ lookKey: i }); out.n[L.style] = (out.n[L.style] || 0) + 1; if(M.key !== L.key || L.ovs.length) out.stable = false; }
  const px = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
  const body = document.createElement('canvas'); body.width = S.cfg.body.width; body.height = S.cfg.body.height; body.getContext('2d').drawImage(S.cfg.body, 0, 0);
  const at = document.createElement('canvas'); at.width = S.cfg.heads.width; at.height = S.cfg.heads.height; at.getContext('2d').drawImage(S.cfg.heads, 0, 0);
  const B = px(body), H = px(at), drawn = new Set(Object.entries(P.drawn).filter(([m]) => ['hair', 'skin', 'lid', 'iris', 'fade'].includes(m)).flatMap(([, r]) => r.map(c => parseInt(c.slice(1), 16))));
  P.styles.forEach((st, n) => { const c = S.composeLook(st, []), D = px(c), W = c.width;
    P.at.forEach((row, r) => row.forEach((cell, f) => { let has = false; for(let y = 0; y < C && !has; y++) for(let x = 0; x < C; x++) if(B[((r * C + y) * W + f * C + x) * 4 + 3]){ has = true; break; }
      if(!has) return; out.cells++; if(!cell){ out.cut.push(st + ' none on ' + r + ',' + f); return; }
      const [ox, oy, w, h] = P.heads[st + '/' + P.views[cell[2]]], X = cell[0] + (cell[3] ? P.baseW - ox - w : ox), Y = cell[1] + oy; let want = 0, got = 0;
      for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const i = ((n * A.h + y) * at.width + cell[2] * A.w + x) * 4; if(!H[i + 3]) continue; want++;
        const qx = X + (cell[3] ? w - 1 - x : x), qy = Y + y; if(qx < 0 || qy < 0 || qx >= C || qy >= C) continue; const j = ((r * C + qy) * W + f * C + qx) * 4; if(D[j] === H[i] && D[j + 1] === H[i + 1] && D[j + 2] === H[i + 2]) got++; }
      if(want < 100 || got !== want) out.cut.push(st + ' ' + r + ',' + f + ' ' + got + '/' + want); }));
    const L = { tone: 6, hair: 'blue', eyes: 'green', boots: 'pink' }, k = px(S.bake(S.lookSwaps(L), 0, 0, 0, 0, c, P.drawn)); let left = 0;
    for(let i = 0; i < k.length; i += 4) if(k[i + 3] && drawn.has(k[i] << 16 | k[i + 1] << 8 | k[i + 2])) left++; out.left.push(left); });
  // the menus' pictures: all of the man as he stands is in his, all of his head in his face's; a keeper's has his own head too (v394)
  const pic = async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return { w: i.width, h: i.height, d: px(c) }; };
  const kit = ['#d4202a', '#ffffff', '#ffffff'], ids = P.styles.map(st => { for(let i = 0; ; i++) if(S.lookOf({ lookKey: i }).style === st) return i; }); out.pics = [];
  const count = (d, w, x0, y0, W, H) => { let n = 0; for(let y = y0; y < y0 + H; y++) for(let x = x0; x < x0 + W; x++) if(d[(y * w + x) * 4 + 3]) n++; return n; }, row = 42;   // (standing, facing you)
  for(const [n, id] of ids.entries()){ const b = await pic(S.body({ lookKey: id }, kit)), f = await pic(S.face({ lookKey: id }, kit)), D = S.composeLook(P.styles[n], []), cell = P.at[row][0], [ox, oy, w, h] = P.heads[P.styles[n] + '/S'];
    const all = count(px(D), D.width, 0, row * C, C, C), head = count(H, at.width, 0, n * A.h, w, h);
    out.pics.push({ size: [b.w, b.h, f.w, f.h].join(), man: count(b.d, b.w, 0, 0, b.w, b.h) + '/' + all, face: count(f.d, f.w, cell[0] + ox - 6, cell[1] + oy - 5, w, h) >= head }); }
  const gk = Object.assign(['#f2e14c', '#2c2e34', '#2c2e34'], { gk: true }), top = async u => { const b = await pic(u); let y = 0; while(y < b.h){ let n = 0; for(let x = 0; x < b.w; x++) if(b.d[(y * b.w + x) * 4 + 3]) n++; if(n) return y + ':' + n; y++; } };
  out.gk = await Promise.all(ids.map(id => top(S.body({ lookKey: id }, gk)))); out.tops = await Promise.all(ids.map(id => top(S.body({ lookKey: id }, kit))));
  return out;
});
info('heads over 3,000 career men: ' + JSON.stringify(h.n) + '; tops in the menus ' + h.tops.join(' ') + ', keepers ' + h.gk.join(' '));
ok(h.art && h.styles.length === 5 && h.styles.every(s => h.n[s] > 500 && h.n[s] < 700) && h.stable, 'five heads of the artist\'s, about a fifth of the men each, and each man always his own');
ok(h.cells > 300 && !h.cut.length, 'each head on every cell a man is drawn from, whole (' + h.cells + ' cells)' + (h.cut.length ? ' -- ' + h.cut.slice(0, 4).join('; ') : ''));
ok(h.left.every(n => n === 0), 'hair, shaved hair, skin, lids and eyes all take his own colours on every one (' + h.left.join(', ') + ' pixels left as drawn)');
ok(h.pics.every(p => p.size === '20,28,20,18' && p.man.split('/')[0] === p.man.split('/')[1] && p.face), 'the menus\' pictures hold each head whole, the widest too (the man\'s pixels shown: ' + h.pics.map(p => p.man).join(', ') + ')');
ok(new Set(h.tops).size >= 3 && h.gk.every((t, i) => t === h.tops[i]), 'a keeper in the menus has his own head, as on the pitch (v394; the first on every one before)');

// (v394) THE KEEPERS, from the artist's men in big gloves: a drawing for everything one does, the same on each of the
// heads; his run and his walk the artist's own, dot for dot, with only the gloves added; never a drawing asked for that isn't there
const k = await page.evaluate(async () => {
  const T = window.__T, S = window.SPRITE, KA = T.keeperAt(), C = 32, out = { heads: Object.keys(KA), same: true, cells: 0, dots: 0, off: [], glove: 0, asked: {}, none: [] };
  const px = cv => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); return g.getImageData(0, 0, c.width, c.height); };
  const all = Object.keys(KA.one).sort(), need = [], V = ['S', 'SE', 'E', 'NE', 'N']; out.names = all.length;
  for(const st of out.heads) if(Object.keys(KA[st]).sort().join() !== all.join()) out.same = false;
  for(const v of V) for(const [n, f] of [['set', 2], ['step', 4], ['run', 4], ['walk', 4], ['hold', 4]]) for(let i = 0; i < f; i++) need.push([n, v, i].join('.'));
  for(const u of ['up', 'dn']){ need.push('load.' + u); for(const n of ['off', 'full', 'fullb']) for(const h of ['hi', 'lo']) need.push([n, u, h].join('.')); for(const n of ['land', 'lie', 'rise0', 'rise1']) need.push(n + '.' + u, n + 'b.' + u); }
  for(const v of ['SE', 'E', 'NE']) for(const [n, f] of [['claim', 3], ['throw', 3], ['kick', 3], ['punch', 2]]) for(let i = 0; i < f; i++) need.push([n, v, i].join('.'));
  need.push('big.0', 'big.1', 'big.2'); out.missing = need.filter(n => !KA.one[n]);
  // the same frame off the field men's sheet, laid over his where they agree best: the rest has to be glove, or a dot or two from one
  // (his badge is a white of its own, a hair off the field men's, so that no kit colour takes it)
  const row = { run: 8, walk: 48 }, way = { E: 0, SE: 1, S: 2, N: 6, NE: 7 }, GLOVE = new Set([0xfefefe, 0xc3cbdc, 0x5d6579, 0xff8a1c]);
  for(const st of out.heads){ const G = px(S.cfg.gk.img[st]), M = px(S.composeLook(st, [])), at = (I, x, y) => { const i = (y * I.width + x) * 4; return I.data[i + 3] ? I.data[i] << 16 | I.data[i + 1] << 8 | I.data[i + 2] : -1; };
    for(const n of ['run', 'walk']) for(const v of V) for(let f = 0; f < 4; f++){ const [x, y, w, h] = KA[st][n + '.' + v + '.' + f], r = (row[n] + way[v]) * C;
      const man = (i, j) => i < 0 || j < 0 || i >= C || j >= C ? -1 : at(M, f * C + i, r + j), him = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? -1 : at(G, x + i, y + j);
      let best = null; for(let dx = -4; dx <= C - w + 6; dx++) for(let dy = -4; dy <= C - h + 6; dy++){ let hit = 0; for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const b = him(i, j); if(b >= 0 && b === man(i + dx, j + dy)) hit++; } if(!best || hit > best[0]) best = [hit, dx, dy]; }
      const [hit, dx, dy] = best; out.cells++; out.dots += hit;
      for(let j = -8; j < C + 8; j++) for(let i = -8; i < C + 8; i++){ const a = man(i + dx, j + dy), b = him(i, j); if(a === b || a === 0xffffff && b === 0xfdfdfd) continue; out.glove++;
        let near = false; for(let q = -2; q <= 2 && !near; q++) for(let p = -2; p <= 2; p++) if(GLOVE.has(him(i + p, j + q))){ near = true; break; }
        if(!near && out.off.length < 8) out.off.push([st, n, v, f, i, j, a.toString(16), b.toString(16)].join(' ')); } } }
  for(let i = 0; i < 40; i++){ await new Promise(r => setTimeout(r, 100)); for(const kp of T.keepers()){ const r = kp._rp; if(!r) continue; out.asked[r[0]] = 1; if(!KA.one[r[0]]) out.none.push(r[0]); } }
  return out; });
info('the keepers: ' + k.names + ' drawings a head; run and walk against the artist\'s: ' + k.cells + ' frames, ' + k.dots + ' dots the same, ' + k.glove + ' in or by the gloves; in the match: ' + Object.keys(k.asked).join(' '));
ok(k.heads.length === 5 && k.same && !k.missing.length, 'v394: a drawing for everything a keeper does, on each of the five heads (' + k.names + ')' + (k.missing.length ? ' -- missing ' + k.missing.slice(0, 5).join(', ') : ''));
ok(k.cells === 40 * k.heads.length && !k.off.length && k.dots > k.glove * 4, 'v394: his run and his walk are the artist\'s own, dot for dot, with only the gloves added' + (k.off.length ? ' -- ' + k.off.join('; ') : ''));
ok(Object.keys(k.asked).length > 1 && !k.none.length, 'v394: and in the match, never a drawing that isn\'t there');

process.exitCode = rep.finish();
await browser.close();
