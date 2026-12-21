// SUBS AND GOAL REPLAYS (v362): a sub is another man's name and look put on the man on the pitch, and a goal's replay asked
// him who he was: it showed the man who'd come on since. It shows the men who were on when the goal went in -- a sub
// waiting then (he comes on in the celebration, while the clip's last second and a half is still being kept), subs made
// after it (yours, theirs, a keeper), a sub made in its build-up (the one who went off, then him).
import { chromium } from 'playwright';
import { reporter, STAR } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={RP:()=>RP, goal:s=>goal(s), gDir:()=>gDir, now:()=>simNow, score:()=>[scoreG,scoreR], scoredT:()=>scoredT, kickT:()=>kickT, over:()=>matchOver, end:()=>{ matchOver=true; }, ball:()=>ball, players:()=>players, keepers:()=>keepers, matchSub:(t,o,i)=>matchSub(t,o,i), wait:(o,i)=>subQ("G",{out:o,inn:i}), bench:t=>mtBench(t), gk:t=>LINEUP[t].gk, isGK:(t,i)=>SQUAD[t][i].role==="GK"};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-rps-')), 'classic.html');
writeFileSync(copy, src);

const rep = reporter(), { ok, info } = rep;
const OUT = process.env.SHOTS || '';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(STAR);   // (__rpOff: nothing plays by itself, the clips are kept)
const page = await ctx.newPage();
page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
page.on('console', m => { if(m.type() === 'error') rep.errs.push('CONSOLE: ' + m.text()); });
await page.goto('file://' + copy); await page.waitForTimeout(600);
await page.tap('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.tap('#exhGo'); await page.waitForTimeout(800);
const st = () => page.evaluate(() => ({ scored: window.__T.scoredT(), kick: window.__T.kickT() }));
const until = async (f, ms) => { const t0 = Date.now(); while(Date.now() - t0 < ms){ if(await f()) return true; await page.waitForTimeout(100); } return false; };
const play = s => page.waitForTimeout(s * 1000);

// --- (v362) SUBS AND REPLAYS: a sub is another man's name and look put on the man on the pitch, and the replay showed the
// one who'd come on. It shows the men who were on when the goal went in ----------------------------------------------------
const who = () => page.evaluate(() => { const T = window.__T, W = window.SPRITE, id = p => { W.lookOf(p); return p._lookSeed; }; window.__who = id;
  return { m: T.players().map(id), k: T.keepers().filter(k => !k.benched).map(id) }; });
const shown = i => page.evaluate(i => { const C = window.__T.RP().clips, c = C[i < 0 ? C.length + i : i], id = window.__who, F = c.fr;
  const at = f => ({ m: f.m.map(r => id(r.p)), k: f.k.map(r => id(r.p)) }); const seen = F[0].m.map((_, j) => [...new Set(F.map(f => id(f.m[j].p)))]), gk = F[0].k.map((_, j) => [...new Set(F.map(f => id(f.k[j].p)))]);
  return { goal: at(F.filter(f => f.t <= c.t).pop()), last: at(F[F.length - 1]), seen, gk }; }, i);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
await play(3);
// a sub waiting when it goes in: on he comes in the celebration, while the replay's last second and a half is still being kept
const w0 = await who();
const sub1 = await page.evaluate(() => { const T = window.__T, b = T.bench('G').filter(i => !T.isGK('G', i)), P = T.players(), j = P.findIndex(p => p.team === 'G'); T.wait(P[j].squadIdx, b[0]); T.goal(T.gDir()); return { j }; });
await until(async () => { const s = await st(); return s.scored <= 0; }, 12000); await play(0.5);
const w1 = await who(), c1 = await shown(-1);
info('a sub waiting at the goal: ' + w0.m[sub1.j] + ' off, ' + w1.m[sub1.j] + ' on; his place in the replay: ' + c1.seen[sub1.j].join(', '));
ok(w1.m[sub1.j] !== w0.m[sub1.j] && same(c1.seen[sub1.j], [w0.m[sub1.j]]) && same(c1.goal, w0) && same(c1.last, w0),
  'a sub waiting when the goal goes in comes on in the celebration; its replay, to its last frame, has the men who were on for it');
// subs made after it, yours, theirs and a keeper: the goal watched again later is still as it was
const sub2 = await page.evaluate(() => { const T = window.__T, P = T.players(), g = T.bench('G'), r = T.bench('R').filter(i => !T.isGK('R', i)), gk = g.find(i => T.isGK('G', i));
  const a = P.findIndex((p, i) => p.team === 'G' && i > P.findIndex(q => q.team === 'G')), b = P.findIndex(p => p.team === 'R');
  T.matchSub('G', P[a].squadIdx, g.find(i => !T.isGK('G', i))); T.matchSub('R', P[b].squadIdx, r[0]); if(gk != null) T.matchSub('G', T.gk('G'), gk); return { a, b, gk: gk != null }; });
await play(2.5);
const w2 = await who(), c2 = await shown(-1);
ok(w2.m[sub2.a] !== w1.m[sub2.a] && w2.m[sub2.b] !== w1.m[sub2.b] && (!sub2.gk || !same(w2.k, w1.k)) && same(c2.goal, w0) && c2.seen.every(x => x.length === 1) && c2.gk.every(x => x.length === 1),
  'subs made after it, one of yours, one of theirs' + (sub2.gk ? ' and your keeper' : '') + ': that goal watched again has nobody changed');
// the next goal has the men who are on now; one who came on in its build-up is the man he was, then the man who came on
await page.evaluate(() => { const T = window.__T; T.goal(T.gDir()); });
await until(async () => { const s = await st(); return s.scored <= 0; }, 12000); await play(0.5);
const c3 = await shown(-1), c1b = await shown(-2);
ok(same(c3.goal, w2) && same(c3.last, w2) && same(c1b.goal, w0), 'the next goal\'s replay has the men on for that one, the subs among them; the first goal\'s its own still');
await play(2.5);
const w3 = await who(), sub4 = await page.evaluate(() => { const T = window.__T, P = T.players(), r = T.bench('R').filter(i => !T.isGK('R', i)), b = P.map((p, i) => p.team === 'R' ? i : -1).filter(i => i >= 0)[2]; T.matchSub('R', P[b].squadIdx, r[0]); return b; });
await play(1.5); const w4 = await who();
await page.evaluate(() => { const T = window.__T; T.goal(T.gDir()); });
await until(async () => { const s = await st(); return s.scored <= 0; }, 12000); await play(0.5);
const c4 = await shown(-1);
ok(w4.m[sub4] !== w3.m[sub4] && same(c4.seen[sub4], [w3.m[sub4], w4.m[sub4]]) && same(c4.goal, w4), 'a man on a second and a half before a goal: the replay has the one who went off, then him, as it was');

ok(!rep.errs.length, 'no errors (' + rep.errs.join(' | ').slice(0, 300) + ')');
await browser.close();
process.exit(rep.finish() ? 1 : 0);
