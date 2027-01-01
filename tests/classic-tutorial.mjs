// THE TUTORIAL (v407). Before your first match -- a career's or an exhibition's -- the same ground and the same buttons,
// one thing to do at a time: move, sprint, pass, tap a man to pass, a through ball, first time, a skill move, a roulette,
// shoot, a swipe shot, cross, finish a cross, switch, close him down, slide. A word at the top, a hand showing how, only the
// buttons learnt so far up. Done here with fingers, every one of them, on a phone. Then HOW TO PLAY's card (if you've
// never had it) and the match, everyone back in it as they were. SKIP leaves it for the match; NEXT leaves the one you're
// on; it comes once; TUTORIAL on the title page plays it again and ends there. Nothing of it counts.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (a, b) => { if(src.split(a).length !== 2) throw new Error('instrumenting: anchor not found once: ' + a); src = src.replace(a, () => b); };
patch('  const LAB_TITLE=', '  window.__KM=c=>eval(c);\n  const LAB_TITLE=');
patch('  // ===== END MANAGER CAREER', '  window.__KC=c=>eval(c);\n  // ===== END MANAGER CAREER');
const dir = mkdtempSync(join(tmpdir(), 'ftf-tut-')), copy = join(dir, 'classic.html'); writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
ok(await page.evaluate(() => { const b = document.querySelector('#smItems [data-act="tutorial"]'); return !!b && b.offsetParent === null; }), 'no fingers on this screen: no TUTORIAL on its title page (on a computer the game is in a phone, and has one)');

const phone = async prefs => { const ctx = await browser.newContext({ tut: true, viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true }), p = await ctx.newPage();
  p.on('pageerror', e => rep.errs.push('PAGEERROR (phone): ' + e.message));
  await p.addInitScript(o => { window.__rpOff = window.__ftOff = window.__momOff = window.__nightOff = true; if(!localStorage.getItem('ftc_prefs')) localStorage.setItem('ftc_prefs', JSON.stringify(Object.assign({ diff: 'star', dk: 1, ht: 'on', tips: 0, oppShift: 0, ev: 1 }, o))); }, prefs || {});
  await p.goto('file://' + copy); await p.waitForTimeout(700); return { ctx, p, K: s => p.evaluate(s => window.__KM(s), s), C: s => p.evaluate(s => window.__KC(s), s) }; };

let { ctx, p, K, C } = await phone();
const cdp = await ctx.newCDPSession(p), T = new Map();
const send = type => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...T].map(([id, q]) => ({ x: q[0], y: q[1], id })) });
const down = async (id, q) => { T.set(id, q); await send('touchStart'); }, move = async (id, q) => { T.set(id, q); await send('touchMove'); }, up = async id => { T.delete(id); await send('touchEnd'); };
const W = ms => p.waitForTimeout(ms), btn = k => p.evaluate(k => { const r = document.getElementById(k).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, k);
const draw = async (id, pts, ms) => { await down(id, pts[0]); for(const q of pts.slice(1)){ await W(ms / pts.length); await move(id, q); } };
const line = (a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
const tap = async (q, ms = 60) => { await down(1, q); await W(ms); await up(1); };
const press = async (k, ms) => tap(await btn(k), ms);
const onMan = e => K(`(()=>{ const r=cv.getBoundingClientRect(), s=proj(${e}.x,${e}.y,16); return [r.left+s.x*r.width/W, r.top+s.y*r.height/H]; })()`);
const until = async (e, n = 90, ms = 40) => { for(let i = 0; i < n; i++){ if(await K(e)) return true; await W(ms); } return false; };
const c0 = [170, 260], over = "TUT.st!=='play'";
const DO = {
  move: async () => { await draw(0, line(c0, [c0[0] + 46, c0[1] - 20]), 120); for(let i = 0; i < 60 && !(await K(over)); i++){ await W(60); const d = await K('(()=>{ const a=proj(controlled.x,controlled.y), b=proj(TUT.goal.x,TUT.goal.y); return [b.x-a.x,b.y-a.y]; })()'), l = Math.hypot(...d) || 1; await move(0, [c0[0] + d[0] / l * 48, c0[1] + d[1] / l * 48]); } await up(0); },
  sprint: async () => { await draw(0, line(c0, [c0[0] + 76, c0[1]]), 120); await until(over); await up(0); },
  pass: () => press('kickBtn', 70), tap: async () => tap(await onMan('TUT.to')),
  thru: async () => { const q = await btn('kickBtn'); await draw(1, line(q, [q[0] - 20, q[1] - 78]), 160); await up(1); },
  first: async () => { await until('!!TUT.sv.go'); await W(150); await press('kickBtn', 60); },
  flick: async () => { const q = await btn('skillBtn'); await draw(1, line(q, [q[0] + 58, q[1] - 46]), 130); await up(1); },
  spin: async () => { const q = await btn('skillBtn'), r = 34; await draw(1, Array.from({ length: 24 }, (_, i) => [q[0] + Math.sin(i / 23 * 6.5) * r, q[1] - r + Math.cos(i / 23 * 6.5) * r]), 420); await up(1); },
  shoot: () => press('shootBtn', 500),
  swipe: async () => { const q = await K(`(()=>{ const r=cv.getBoundingClientRect(), s=TUT_STEPS[TUT.i].hand(), f=(x,y)=>[r.left+x*r.width/W, r.top+y*r.height/H]; return { a:f(s.x,s.y), z:f(s.X,s.Y), b:s.bow }; })()`), { a, z, b } = q, m = [(a[0] + z[0]) / 2 + (z[1] - a[1]) * b, (a[1] + z[1]) / 2 - (z[0] - a[0]) * b];
    await draw(1, Array.from({ length: 10 }, (_, i) => { const u = i / 9; return [0, 1].map(j => (1 - u) * (1 - u) * a[j] + 2 * (1 - u) * u * m[j] + u * u * z[j]); }), 170); await up(1); },
  cross: () => press('crossBtn', 430), finish: async () => { await until('!!TUT.sv.go'); await W(450); await press('shootBtn', 80); },
  switch: async () => tap(await onMan('TUT.to')), close: async () => { await down(1, await btn('kickBtn')); await until(over); await up(1); },
  slide: async () => { await until('!!TUT.R&&Math.hypot(TUT.R.x-controlled.x,TUT.R.y-controlled.y)<105', 120, 25); await press('shootBtn', 60); } };
const scene = () => p.evaluate(() => { const s = document.getElementById('stageWrap'), v = id => { const e = document.getElementById(id), c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden'; };
  return { on: s.classList.contains('tutMode'), w: document.querySelector('#tut .tutWord b').textContent, s: document.querySelector('#tut .tutWord span').textContent, b: ['kickBtn', 'shootBtn', 'crossBtn', 'skillBtn'].filter(v).map(k => k.slice(0, -3)), score: v('readout') }; });

// --- off the title page, all of it, by finger ---
await p.tap('#smItems [data-act="tutorial"]'); await W(500);
const n = await K('TUT_STEPS.length'), seen = [], goes = [];
for(let i = 0; i < n; i++){ let g = 0, good = false; const k = await K(`TUT_STEPS[${i}].k`);
  while(g < 4 && !good){ await until(`TUT.on&&TUT.i===${i}&&TUT.st==='play'`); if(!g) seen.push(Object.assign({ k }, await scene())); g++; await W(200); if(!DO[k]) break; await DO[k](); await until("!TUT.on||TUT.st!=='play'", 120); good = await K("!TUT.on||TUT.st==='ok'||TUT.i>" + i); if(!good) await W(500); }
  goes.push([k, good ? g : 0]); if(!good) await K(`tutGoTo(${i + 1})`); }
info('goes: ' + goes.map(x => x.join(' ')).join(', '));
ok(n === 15 && goes.every(x => x[1] > 0), 'all ' + n + ' of it done with fingers on the screen, as the hand shows: ' + goes.map(x => x[0]).join(', '));
ok(seen.every(x => x.on && !x.score) && !seen[0].b.length && seen[2].b.join() === 'kick' && seen[6].b.join() === 'skill' && seen[8].b.includes('shoot') && seen[10].b.includes('cross') && seen.every(x => x.s.length <= 30),
  'the score, the subs and the menu away; only the buttons it’s about up (MOVE none, PASS its own, SKILL its own); a word and a few more: ' + seen.slice(0, 3).map(x => x.w + ' / ' + x.s).join(', '));
await W(1600);
let r = await K("({ on:TUT.on, scr:SCREEN, tut:PREFS.tut, kept:JSON.parse(localStorage.getItem('ftc_prefs')).tut, menu:document.getElementById('startMenu').classList.contains('show'), mode:document.getElementById('stageWrap').classList.contains('tutMode'), n:players.length, b:keepers.filter(k=>k.benched).length, sc:scoreG+scoreR })");
ok(!r.on && r.scr === 'menu' && r.menu && !r.mode && r.n === 16 && r.b === 0 && r.sc === 0 && r.tut === 1 && r.kept === 1, 'the last one done, it’s back at the title page, everyone back on the pitch, no goal counted, and it’s kept as seen');

// --- it comes once: an exhibition after it is the match itself ---
await K('kickOffExhibition()'); await W(300);
ok(await K("!TUT.on && SCREEN==='match' && players.length===16"), 'seen once: the next match kicks off as it always did');
await ctx.close();

// --- the first match, an exhibition: the tutorial, skipped; the controls; the match as it would have been ---
({ ctx, p, K, C } = await phone());
await K('kickOffExhibition()'); await p.waitForTimeout(600);
r = await K("({ on:TUT.on, n:players.length, clock:matchClock })"); const was = r;
await p.tap('#tut [data-tut="next"]'); await p.waitForTimeout(600); const nx = await K('TUT.i');
await p.tap('#tut [data-tut="skip"]'); await p.waitForTimeout(250);
const card = await p.evaluate(() => { const m = document.getElementById('ctlModal'); return m.classList.contains('on') ? m.textContent : ''; });
await p.tap('#ctlModal [data-ctl="go"]'); await p.waitForTimeout(400);
r = await K("({ on:TUT.on, n:players.length, b:keepers.filter(k=>k.benched).length, clock:matchClock, sc:scoreG+scoreR, scr:SCREEN, st:keepers.map(k=>Object.values(k.stats).filter(v=>typeof v==='number').reduce((a,b)=>a+b,0)), out:players.map(q=>Object.values(q.stats).filter(v=>typeof v==='number').reduce((a,b)=>a+b,0)), vis:getComputedStyle(document.getElementById('kickBtn')).visibility, seen:PREFS.seenCtl })");
const base = await K("(()=>{ newMatch(); return { st:keepers.map(k=>Object.values(k.stats).filter(v=>typeof v==='number').reduce((a,b)=>a+b,0)), out:players.map(q=>Object.values(q.stats).filter(v=>typeof v==='number').reduce((a,b)=>a+b,0)) }; })()");
ok(was.on && was.n < 4 && nx === 1, 'a first exhibition: the tutorial first (' + was.n + ' on the pitch), and NEXT is on to the one after');
ok(/HOW TO PLAY/.test(card) && /KICK OFF/.test(card) && r.seen === 1, 'SKIP: every control on a card, the first time, KICK OFF under it');
ok(!r.on && r.scr === 'match' && r.n === 16 && r.b === 0 && r.sc === 0 && r.clock < 60 && r.vis === 'visible' && JSON.stringify(r.st) === JSON.stringify(base.st) && JSON.stringify(r.out) === JSON.stringify(base.out), 'then the match: everyone in it with their own stats again, every button up, nothing on the board');
await ctx.close();

// --- a career's first match ---
({ ctx, p, K, C } = await phone({ seenCtl: 1 }));
await p.tap('#smItems [data-act="new"]'); await p.waitForTimeout(200); await p.tap('#newSlotList .slotBtn >> nth=0'); await p.waitForSelector('#mgrMaker.on');
await p.evaluate(() => { const s = (i, v) => { const e = document.getElementById(i); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }; s('mgName', 'Sam Okafor'); s('mgClubIn', 'Harbour Town'); for(let i = 0; i < 5; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!m.classList.contains('on') || g.disabled) break; g.click(); } });
await p.waitForTimeout(300);
r = await C(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); INJ_OFF=true; for(let i=0;i<9&&d.phase!=='league';i++) mgNextWeek(d); d.pile=null; d.press=null; pileHide(); while(!mgNextGame(d)) mgForward(d); mgPlay(d); return { on:TUT.on, scr:SCREEN }; })()`);
await p.waitForTimeout(500); const word = await p.evaluate(() => document.querySelector('#tut .tutWord b').textContent); await p.tap('#tut [data-tut="skip"]'); await p.waitForTimeout(400);
const r2 = await C("({ on:TUT.on, scr:SCREEN, n:players.length, ctl:document.getElementById('ctlModal').classList.contains('on'), you:scoreG, fit:players.filter(q=>q.team==='G').every(q=>q.stamina>.5) })");
ok(r.on && r.scr === 'match' && word === 'MOVE' && !r2.on && r2.n === 16 && !r2.ctl && r2.scr === 'match', 'a career’s first match: the tutorial on its own ground, then (the controls seen before) straight into the game');
await ctx.close();

process.exitCode = rep.finish(); await browser.close(); rmSync(dir, { recursive: true, force: true });
