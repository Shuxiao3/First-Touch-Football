// FOOTBALL CLASSIC, FULL TIME, A MOMENT (v348). At the whistle play stops where it is: every man stands, the keepers too,
// a loose ball rolls on to a stop; the side that won jumps for joy on the spot, each in his own time, the side that lost
// doesn't move, a draw nobody does. FULL TIME and the score over the pitch for FT_HOLD seconds, then the full-time card
// (here an exhibition's: the canvas's FULL TIME, tap to play again). A tap in the moment skips it. On a copy the test can
// reach; the harness turns it off for every other test (window.__ftOff), this one turns it back on.
import { open, startExhibition } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let ftEnd=null;', '  let ftEnd=null; window.__M={ ev:s=>eval(s) };');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-ft-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const M = s => page.evaluate(s => window.__M.ev(s), s);
await startExhibition(page);
await page.waitForTimeout(4000);
await page.evaluate(() => { window.__ftOff = false; });

// --- a win: the whistle ------------------------------------------------------------------------------------------------------
let r = await M(`(()=>{ scoreG=2; scoreR=1; half=2; matchClock=halfLenSec(); endHalf();
  return { over:matchOver, ft:!!ftEnd, win:ftEnd&&ftEnd.win, men:ftEnd?ftEnd.men.map(M=>M.p.team).join(''):'', nG:players.filter(p=>p.team==='G').length, conf:ftEnd?ftEnd.conf.length:0, hold:FT_HOLD }; })()`);
info('the whistle: ' + JSON.stringify(r));
ok(r.over && r.ft && r.win === 'G' && r.men === 'G'.repeat(r.nG) && r.conf > 0, 'full time, 2-1 up: the moment starts, all your men to celebrate, confetti (' + r.men.length + ' of ' + r.nG + ')');
await page.waitForTimeout(1400);
r = await M(`(()=>({ t:+ftEnd.t.toFixed(2), wait:ftWait(), moving:players.filter(p=>Math.hypot(p.vx,p.vy)>0.5).length, upG:players.filter(p=>p.team==='G'&&p.z>0).length,
  upR:players.filter(p=>p.team==='R'&&p.z>0).length, kp:keepers.filter(k=>Math.hypot(k.mvx||0,k.mvy||0)>0.5).length, card:!!RP.ft, recorded:false }))()`);
info('a second and a half in: ' + JSON.stringify(r));
ok(r.wait && r.moving === 0 && r.kp === 0, 'nobody moving: every man stands where he was, the keepers too (' + r.moving + ' running, ' + r.kp + ' keepers)');
let ups = r.upG;
for(let i = 0; i < 6 && !ups; i++){ await page.waitForTimeout(150); ups = await M(`players.filter(p=>p.team==='G'&&p.z>0).length`); }
ok(ups > 0 && r.upR === 0, 'the winners jumping on the spot (' + ups + ' in the air), the losers not moving (' + r.upR + ')');
// a tap skips it, and the card's there
await page.click('#c', { position: { x: 200, y: 200 } }); await page.waitForTimeout(150);
r = await M(`(()=>({ wait:ftWait(), over:matchOver }))()`);
ok(!r.wait && r.over, 'a tap in the moment skips it to the card, the match not started again (' + JSON.stringify(r) + ')');
await page.click('#c', { position: { x: 200, y: 200 } }); await page.waitForTimeout(400);
r = await M(`(()=>({ over:matchOver, ft:!!ftEnd, clock:matchClock }))()`);
ok(!r.over && !r.ft, 'a tap on the card: play again, the moment cleared (' + JSON.stringify(r) + ')');

// --- a draw and a loss --------------------------------------------------------------------------------------------------------
await page.waitForTimeout(2500);
r = await M(`(()=>{ scoreG=1; scoreR=1; half=2; matchClock=halfLenSec(); endHalf(); return { win:ftEnd&&ftEnd.win, men:ftEnd?ftEnd.men.length:-1, conf:ftEnd?ftEnd.conf.length:-1 }; })()`);
ok(r.win === null && r.men === 0 && r.conf === 0, 'a draw: nobody celebrates, no confetti (' + JSON.stringify(r) + ')');
await page.waitForTimeout(3900);
r = await M(`(()=>({ wait:ftWait(), over:matchOver }))()`);
ok(!r.wait && r.over, 'and after ' + 3.6 + ' seconds the card by itself (' + JSON.stringify(r) + ')');
await page.click('#c', { position: { x: 200, y: 200 } }); await page.waitForTimeout(2500);
r = await M(`(()=>{ scoreG=0; scoreR=3; half=2; matchClock=halfLenSec(); endHalf(); return { win:ftEnd&&ftEnd.win, men:ftEnd?[...new Set(ftEnd.men.map(M=>M.p.team))].join():'', conf:ftEnd?ftEnd.conf.length:-1 }; })()`);
ok(r.win === 'R' && r.men === 'R' && r.conf === 0, 'a loss: theirs celebrate, yours don\'t, no confetti for them (' + JSON.stringify(r) + ')');

// --- half time the same (v399): it settles, HALF TIME, then the break ------------------------------------------------------------
await page.click('#c', { position: { x: 200, y: 200 } }); await page.click('#c', { position: { x: 200, y: 200 } }); await page.waitForTimeout(1500);
r = await M(`(()=>{ scoreG=1; scoreR=0; half=1; matchClock=halfLenSec(); ball.ownedBy=null; ball.x=FW/2-500; ball.y=FH-90; ball.vx=220; ball.vy=10; ball.z=0; ball.vz=0; window.__bx=ball.x; window.__at=players.map(p=>[p.x,p.y]); endHalf();
  return { ht:!!(ftEnd&&ftEnd.ht), men:ftEnd?ftEnd.men.length:-1, conf:ftEnd?ftEnd.conf.length:-1, half, wait:ftWait(), card:htOpen }; })()`);
ok(r.ht && r.men === 0 && r.conf === 0 && r.half === 1 && r.wait && !r.card, 'half time: the moment on the pitch, nobody jumping, no card yet (' + JSON.stringify(r) + ')');
await page.waitForTimeout(2300);
r = await M(`(()=>({ wait:ftWait(), card:htOpen, half, lbl:document.getElementById('rClock').textContent, rolled:Math.round(ball.x-window.__bx), v:Math.round(Math.hypot(ball.vx,ball.vy)), off:Math.max(...players.map((p,i)=>Math.hypot(p.x-window.__at[i][0],p.y-window.__at[i][1]))) }))()`);
ok(r.wait && !r.card && r.half === 1 && r.lbl === 'HALF TIME' && r.rolled > 40 && r.v < 20 && r.off < 2, 'two seconds on: the ball has rolled to a stop, every man where he was, the clock says HALF TIME (' + JSON.stringify(r) + ')');
await page.waitForTimeout(1400);
r = await M(`(()=>({ wait:ftWait(), ft:!!ftEnd, card:htOpen, half, clock:matchClock }))()`);
ok(!r.wait && !r.ft && r.half === 2 && r.clock === 0, 'then the break: ends changed, the second half to come' + (r.card ? ', the card up' : '') + ' (' + JSON.stringify(r) + ')');
await M(`(()=>{ if(htOpen) htGo(); scoreG=1; scoreR=0; half=1; breakT=0; matchClock=halfLenSec(); endHalf(); return 1; })()`);
await page.waitForTimeout(300); await page.click('#c', { position: { x: 200, y: 200 } }); await page.waitForTimeout(250);
r = await M(`(()=>({ ft:!!ftEnd, half, over:matchOver }))()`);
ok(!r.ft && r.half === 2 && !r.over, 'a tap skips it (' + JSON.stringify(r) + ')');
await M(`(()=>{ if(htOpen) htGo(); half=2; breakT=0; matchClock=halfLenSec(); endHalf(); return 1; })()`);

// --- off: as before, the card at once ------------------------------------------------------------------------------------------
await page.click('#c', { position: { x: 200, y: 200 } }); await page.click('#c', { position: { x: 200, y: 200 } }); await page.waitForTimeout(1500);
await page.evaluate(() => { window.__ftOff = true; });
r = await M(`(()=>{ scoreG=1; scoreR=0; half=2; matchClock=halfLenSec(); endHalf(); return { ft:!!ftEnd, wait:ftWait(), over:matchOver }; })()`);
ok(r.over && !r.ft && !r.wait, 'with it off (the tests\' harness): the card straight away, as before (' + JSON.stringify(r) + ')');

await browser.close();
process.exitCode = rep.finish();
