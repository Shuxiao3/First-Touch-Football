// GOAL REPLAYS (v322): the last seconds before a goal and just after it, played back -- by itself once the goal's been
// celebrated, before the kick-off (the stick and the buttons put away, a band along the foot: REPLAY, the minute and who
// scored, how far through); a touch ends it at once; the pause menu's REPLAYS (there once there's a goal) lists the goals,
// a replay each, and back to the list after; at full time a card with the score, the goals to watch again and PLAY AGAIN
// (a career's CONTINUE). A new match keeps none. The men as they were drawn: they move in the replay, the camera with them.
import { chromium } from 'playwright';
import { reporter, STAR } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={RP:()=>RP, goal:s=>goal(s), gDir:()=>gDir, now:()=>simNow, score:()=>[scoreG,scoreR], scoredT:()=>scoredT, kickT:()=>kickT, over:()=>matchOver, end:()=>{ matchOver=true; }, ball:()=>ball, players:()=>players};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-rp-')), 'classic.html');
writeFileSync(copy, src);

const rep = reporter(), { ok, info } = rep;
const OUT = process.env.SHOTS || '';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(STAR); await ctx.addInitScript(() => { window.__rpOff = false; });
const page = await ctx.newPage();
page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
page.on('console', m => { if(m.type() === 'error') rep.errs.push('CONSOLE: ' + m.text()); });
await page.goto('file://' + copy); await page.waitForTimeout(600);
await page.tap('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.tap('#exhGo'); await page.waitForTimeout(800);

const st = () => page.evaluate(() => { const R = window.__T.RP(); return { on: !!R.on, clips: R.clips.length, ring: R.ring.length, ft: !!R.ft, body: document.body.classList.contains('rpOn'),
  pad: getComputedStyle(document.getElementById('kickBtn')).visibility, score: window.__T.score().join('-'), scored: window.__T.scoredT(), kick: window.__T.kickT(), now: window.__T.now() }; });
const until = async (f, ms) => { const t0 = Date.now(); while(Date.now() - t0 < ms){ if(await f()) return true; await page.waitForTimeout(100); } return false; };
const play = s => page.waitForTimeout(s * 1000);

// --- a goal: the replay after its celebration, by itself, then the kick-off ---------------------------------------------
await play(6);
const s0 = await st();
await page.evaluate(() => window.__T.goal(window.__T.gDir()));
const a = await st();
const rpOn = await until(async () => (await st()).on, 12000), s1 = await st();
const clip = await page.evaluate(() => { const c = window.__T.RP().clips[0]; if(!c) return null; const F = c.fr, moved = new Set(); for(let i = 1; i < F.length; i++) F[i].m.forEach((r, j) => { const q = F[i - 1].m[j]; if(q && Math.hypot(r.x - q.x, r.y - q.y) > 0.5) moved.add(j); });
  return { n: F.length, secs: +(F[F.length - 1].t - F[0].t).toFixed(2), before: +(c.t - F[0].t).toFixed(2), after: +(F[F.length - 1].t - c.t).toFixed(2), men: F[0].m.length, keepers: F[0].k.length, framed: F.every(f => f.m.every(r => r.a)), moved: moved.size, cams: new Set(F.map(f => Math.round(f.cam))).size }; });
await play(1.2); if(OUT) await page.screenshot({ path: OUT + '/rp-auto.png' });
const mid = await st();
info('before the goal: ' + JSON.stringify(s0) + '; the clip: ' + JSON.stringify(clip));
ok(s0.ring > 60 && !s0.clips && a.score === '1-0' && rpOn && s1.on && s1.body && s1.pad === 'hidden' && mid.on && mid.now === s1.now,
  'a goal (1-0): once it\'s celebrated, its replay by itself -- the match waiting (the clock stood at ' + mid.now.toFixed(1) + '), the stick and the buttons put away (' + s1.pad + ')');
ok(clip && clip.before >= 4.5 && clip.before <= 5.2 && clip.after >= 1.3 && clip.after <= 1.7 && clip.men === 16 && clip.keepers === 2 && clip.framed && clip.moved >= 8 && clip.cams > 5,
  'the clip: ' + (clip && clip.before) + ' s before the goal to ' + (clip && clip.after) + ' s after (' + (clip && clip.n) + ' frames), every man and both keepers as they were drawn, ' + (clip && clip.moved) + ' of them moving, the camera with them');
const done = await until(async () => !(await st()).on, 15000); await play(0.6); const s2 = await st();
ok(done && !s2.body && s2.pad === 'visible' && s2.now > mid.now, 'it ends by itself (after about ' + (clip ? Math.round(clip.secs + 1.4) : '?') + ' s, the finish at half speed), and the match goes on from the kick-off: the stick and the buttons back');

// --- a second goal: a touch ends its replay at once ------------------------------------------------------------------------
await play(4);
await page.evaluate(() => window.__T.goal(window.__T.gDir()));
await until(async () => (await st()).on, 12000);
await play(0.5);
const b0 = await st();
await page.touchscreen.tap(420, 200); await page.waitForTimeout(150);
const b1 = await st();
ok(b0.on && !b1.on && !b1.body && b1.score === '2-0', 'a second goal (2-0): a tap on the pitch while its replay plays ends it at once, and on with the match');

// --- the pause menu: REPLAYS, the goals, one played and back to them ------------------------------------------------------
await play(1);
await page.evaluate(() => document.getElementById('menuBtn').click()); await page.waitForTimeout(250);
const pm = await page.evaluate(() => ({ grid: [...document.querySelectorAll('#pauseGrid [data-pause]')].filter(n => getComputedStyle(n).display !== 'none').map(n => n.dataset.pause).join(),
  fits: (() => { const r = document.querySelector('#pauseMenu .pauseMain').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })() }));
await page.tap('#pauseGrid [data-pause="replays"]'); await page.waitForTimeout(200);
const pl = await page.evaluate(() => ({ grid: getComputedStyle(document.getElementById('pauseGrid')).display, rows: [...document.querySelectorAll('#rpPauseList .rpRow')].map(r => r.textContent), back: !!document.querySelector('#rpPauseList [data-pause="rpback"]') }));
if(OUT) await page.screenshot({ path: OUT + '/rp-pause.png' });
await page.tap('#rpPauseList .rpRow >> nth=0'); await page.waitForTimeout(400);
const p1 = await st(), pOpen = await page.evaluate(() => document.getElementById('pauseMenu').classList.contains('on'));
await page.touchscreen.tap(420, 200); await page.waitForTimeout(250);
const p2 = await page.evaluate(() => ({ open: document.getElementById('pauseMenu').classList.contains('on'), list: getComputedStyle(document.getElementById('rpPauseList')).display, rows: document.querySelectorAll('#rpPauseList .rpRow').length }));
await page.tap('#rpPauseList [data-pause="rpback"]'); await page.waitForTimeout(150);
const p3 = await page.evaluate(() => getComputedStyle(document.getElementById('pauseGrid')).display);
info('the pause menu: ' + JSON.stringify(pm) + '; REPLAYS: ' + JSON.stringify(pl));
ok(pm.grid === 'tactics,skills,controls,settings,exit,simrest,replays,back' && pm.fits && pl.grid === 'none' && pl.rows.length === 2 && pl.rows.every(t => /^▶\d+’\S/.test(t)) && pl.back,
  'the pause menu: REPLAYS under SIM THE REST once there\'s a goal, the menu on the screen; it lists the two goals, a row each (' + pl.rows.join(' / ') + '), and BACK');
ok(p1.on && !pOpen && p2.open && p2.list !== 'none' && p2.rows === 2 && p3 !== 'none', 'a goal tapped: the menu goes and its replay plays; over (a tap), back to the list; BACK, the menu');
await page.tap('#pauseGrid [data-pause="back"]'); await page.waitForTimeout(150);

// --- full time: the card -- the score, the goals to watch again, PLAY AGAIN -------------------------------------------------
await page.evaluate(() => window.__T.end()); await page.waitForTimeout(400);
const ft = await page.evaluate(() => { const m = document.getElementById('htModal'); return { on: m.classList.contains('on'), title: (m.querySelector('.pauseTitle') || {}).textContent, score: (m.querySelector('.htScore') || {}).textContent,
  rows: m.querySelectorAll('.rpRow').length, go: (m.querySelector('[data-ht="ftgo"]') || {}).textContent, fits: (() => { const r = m.querySelector('.htCard').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })() }; });
if(OUT) await page.screenshot({ path: OUT + '/rp-ft.png' });
await page.tap('#htModal .rpRow >> nth=1'); await page.waitForTimeout(400);
const f1 = await st(), fOff = await page.evaluate(() => !document.getElementById('htModal').classList.contains('on'));
if(OUT) await page.screenshot({ path: OUT + '/rp-ft-play.png' });
await page.touchscreen.tap(420, 200); await page.waitForTimeout(300);
const f2 = await page.evaluate(() => ({ on: document.getElementById('htModal').classList.contains('on'), score: window.__T.score().join('-') }));
ok(ft.on && ft.title === 'FULL TIME' && /2\s*–\s*0/.test(ft.score) && ft.rows === 2 && /PLAY AGAIN/.test(ft.go) && ft.fits && f1.on && fOff && f2.on && f2.score === '2-0',
  'full time: a card -- FULL TIME, the score (' + ft.score + '), the two goals to watch again and PLAY AGAIN (an exhibition; a career\'s CONTINUE); a goal tapped plays, a tap and the card again');
await page.tap('#htModal [data-ht="ftgo"]'); await page.waitForTimeout(600);
const nm = await st(), btn = await page.evaluate(() => document.querySelector('#pauseGrid [data-pause="replays"]').style.display);
ok(nm.score === '0-0' && !nm.clips && !nm.ft && btn === 'none', 'PLAY AGAIN: a new match, no replays kept from the last (REPLAYS gone from the menu)' + (nm.score === '0-0' && !nm.clips && !nm.ft ? '' : ' ' + JSON.stringify(nm)) + ' btn=' + btn);

// --- off in a test of something else, and with the computer on both sides --------------------------------------------------
const off = await page.evaluate(async () => { window.__rpOff = true; await new Promise(r => setTimeout(r, 2500)); window.__T.goal(window.__T.gDir()); await new Promise(r => setTimeout(r, 6000)); const R = window.__T.RP(); return { on: !!R.on, clips: R.clips.length, kick: window.__T.scoredT() <= 0 }; });
ok(!off.on && off.clips === 1 && off.kick, 'with replays off (a test\'s, __rpOff) the clip\'s still kept, but nothing plays by itself: straight to the kick-off');

ok(!rep.errs.length, 'no errors (' + rep.errs.join(' | ').slice(0, 300) + ')');
await browser.close();
process.exit(rep.finish() ? 1 : 0);
