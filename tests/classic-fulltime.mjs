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

// --- off: as before, the card at once ------------------------------------------------------------------------------------------
await page.click('#c', { position: { x: 200, y: 200 } }); await page.click('#c', { position: { x: 200, y: 200 } }); await page.waitForTimeout(1500);
await page.evaluate(() => { window.__ftOff = true; });
r = await M(`(()=>{ scoreG=1; scoreR=0; half=2; matchClock=halfLenSec(); endHalf(); return { ft:!!ftEnd, wait:ftWait(), over:matchOver }; })()`);
ok(r.over && !r.ft && !r.wait, 'with it off (the tests\' harness): the card straight away, as before (' + JSON.stringify(r) + ')');

await browser.close();
process.exitCode = rep.finish();
