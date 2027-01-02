// A GOAL COUNTS ONCE (v410): in the last play of a half the goal's celebrated, its replay plays, and the whistle goes with
// the ball still in the net. Since half time began with a moment on the pitch (v399) nothing had taken the ball out of it,
// so the same ball counted again, straight after its replay. Here a real ball goes in, with the replays on and off: the last
// play of the first half, of the second, and any other goal -- one on the score, one in the log, one clip.
// (The harness skips that moment in every other test, which is how it was missed: here it's on.)
import { chromium } from 'playwright';
import { reporter, STAR } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(process.env.GAME || fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  const LAB_TITLE=', '  window.__T={ev:s=>eval(s)};\n  const LAB_TITLE=');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-lg-')), 'classic.html');
writeFileSync(copy, src);

const rep = reporter(), { ok, info } = rep;
const browser = await chromium.launch();
const run = async (half, last, replays) => {
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(STAR); await ctx.addInitScript(r => { window.__rpOff = !r; window.__ftOff = false; }, replays);
  const page = await ctx.newPage(), T = s => page.evaluate(s => window.__T.ev(s), s);
  page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
  await page.goto('file://' + copy); await page.waitForTimeout(600);
  await page.tap('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.tap('#exhGo'); await page.waitForTimeout(3500);
  // a ball on the line, going in, with the clock run out (or not)
  await T(`(()=>{ half=${half}; if(${last}){ matchClock=halfLenSec(); advStart(); } gkHold=null; ball.ownedBy=null; ball.dribbler=null; ball.intendedRcv=null; ball.lastTouchP=players.find(p=>p.team==='G'); ball.lastTouch='G';
    const gx=gDir>0?FW:0; ball.x=gx-gDir*4; ball.y=YC; ball.z=0; ball.vz=0; ball.vx=gDir*420; ball.vy=0; ball.shotT=1; ball.shotBy='G'; ball.inNet=0; kickT=0; for(const k of keepers){ k.y=YC-260; k.x+=k.x<FW/2?120:-120; } return 1; })()`);   // (the keepers well out of it)
  const look = () => T(`({ score:scoreG+'-'+scoreR, log:goalLog.length, clips:RP.clips.length, rp:!!RP.on, half, over:matchOver, net:ball.inNet, ht:!!(ftEnd&&ftEnd.ht) })`);
  const seen = new Set(); let rp = false, v, kicked = 0;
  for(let i = 0; i < 190; i++){ v = await look(); seen.add(v.score); if(v.rp){ if(!rp) await page.waitForTimeout(400); rp = true; await page.touchscreen.tap(420, 200); }   // (a tap ends the replay)
    if(v.over || (half === 1 && last ? v.half === 2 : v.log && !v.net)) kicked++; if(kicked > 14) break; await page.waitForTimeout(100); }
  await ctx.close(); return { ...v, rp, seen: [...seen].join(' ') };
};
const cases = [[1, true, true], [1, true, false], [2, true, true], [1, false, true], [2, false, false]];
const R = await Promise.all(cases.slice(0, 3).map(c => run(...c))); R.push(...await Promise.all(cases.slice(3).map(c => run(...c))));
cases.forEach(([half, last, replays], i) => { const v = R[i];
  info(JSON.stringify(v));
  ok(v.score === '1-0' && /^(0-0 )?1-0$/.test(v.seen) && v.log === 1 && v.clips === 1 && v.rp === replays && (!last || (half === 1 ? v.half === 2 : v.over)),
    (last ? 'a goal in the last play of the ' + (half === 1 ? 'first' : 'second') + ' half' : 'a goal in the ' + (half === 1 ? 'first' : 'second') + ' half') + (replays ? ', its replay watched' : ', no replay') + ': it counts once (' + v.score + ', ' + v.log + ' in the log)' + (last ? ', then ' + (half === 1 ? 'half time' : 'full time') : '')); });
ok(!rep.errs.length, 'no errors (' + rep.errs.join(' | ').slice(0, 300) + ')');
process.exitCode = rep.finish();
await browser.close();
