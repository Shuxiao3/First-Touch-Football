// FOOTBALL CLASSIC, THE FANS AND THEIR LOYALTY (v294; v296 the new scale). A new club starts with half its league's usual
// fans: 5,000 in Division 2, about the weakest club's there, at loyalty 35, the normal. New fans come in at loyalty 20 (v296;
// 35 before), and the club's loyalty becomes everyone's
// average (fansTo): the weekly growth, a title, a cup, promotion and the awards all bring new ones; fans leaving change
// nothing. Each Monday the fans go 1.5% of the way up to where they head (the league's usual, doubled every 10 points of
// presence over its usual). Loyalty settles 20 points lower times the share of the fans who live abroad, and a win is
// worth 0.8 (1.2 at home). A title brings 15% more fans, a cup 8%, promotion 40%. (v296) What loyalty does is read on the
// old scale (loyFx: 35 works as 55 did), a gain above 35 counts for less (a quarter at 100), a loss in full, the home crowd
// boost comes at 30, 45 and 70, and a save from before has its loyalty moved onto the new scale. On a copy of the game that
// lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-fans-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Kit Varga'); await page.fill('#mgClubIn', 'Turnstile Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); pileHide(); return 1; })()`);

// --- A NEW CLUB ---------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; return { fans:d.fans, loy:d.loy, pres:d.pres, usual:FAN_USUAL[1] }; })()`);
ok(r.fans === 5000 && r.loy === 35 && r.pres === 5 && r.usual === 10000, 'a new club: ' + r.fans + ' fans, half the league\'s usual ' + r.usual + ', loyalty ' + r.loy + ', presence ' + r.pres);

// --- NEW FANS, LESS LOYAL ---------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, F0=d.fans, Y0=d.loy, o={};
  d.fans=10000; d.loy=60; fansTo(d,12500); o.grow=[d.fans,d.loy];
  d.fans=10000; d.loy=60; fansTo(d,8000); o.fall=[d.fans,d.loy];
  d.fans=10000; d.loy=10; fansTo(d,12500); o.low=[d.fans,d.loy];
  d.fans=10000; d.loy=60; fanBump(d,40); o.promo=[d.fans,d.loy];
  d.fans=F0; d.loy=Y0; return o; })()`);
ok(r.grow[0] === 12500 && r.grow[1] === 52 && r.fall[0] === 8000 && r.fall[1] === 60 && r.low[1] === 12,
  'new fans come in at loyalty 20: 10,000 at 60 and 2,500 more make ' + r.grow[1] + '; 2,000 leaving leaves it at ' + r.fall[1] + '; under 20 the new ones lift it (10 to ' + r.low[1] + ')');
ok(r.promo[0] === 14000 && r.promo[1] === 48.57, 'promoted: 40% more fans at once, and loyalty 60 to ' + r.promo[1] + ' before its +5');

// --- EACH MONDAY --------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, F0=d.fans, Y0=d.loy, P0=d.pres, o={};
  d.fans=5000; d.loy=35; d.pres=PRES_USUAL[d.tier]; fanWeek(d); o.up=[d.fans,d.loy];
  d.fans=5000; d.loy=35; d.pres=PRES_USUAL[d.tier]+10; fanWeek(d); o.pres=d.fans;
  d.fans=20000; d.loy=35; d.pres=PRES_USUAL[d.tier]; fanWeek(d); o.down=[d.fans,d.loy];
  d.fans=F0; d.loy=Y0; d.pres=P0; return o; })()`);
ok(r.up[0] === 5125 && r.up[1] === 34.63 && r.pres === 5375 && r.down[0] === 19895 && r.down[1] === 35,
  'a Monday: 5,000 fans go 2.5% of the way to 10,000 (v297; 1.5% before: ' + r.up[0] + ', loyalty 35 to ' + r.up[1] + '); 10 points of presence over the usual double where they head (' + r.pres + '); 20,000 fall 1.05% of the way at loyalty 35 (' + r.down[0] + ', as at 55 before), loyalty as it was');

// --- WHERE LOYALTY SETTLES, AND A WIN -----------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, P0=d.pres, at=P=>{ d.pres=P; return loySettle(d); }, o={ p5:at(5), p45:at(45), p80:at(80), ab:[5,45,80].map(P=>+fanAbroad(P).toFixed(4)) }; d.pres=P0; return o; })()`);
ok(Math.abs((r.p5 - r.p45) - 20 * (r.ab[1] - r.ab[0])) < 0.01 && Math.abs((r.p5 - r.p80) - 20 * (r.ab[2] - r.ab[0])) < 0.01 && r.p5 - r.p45 > 6 && r.p5 - r.p80 > 13,
  'more fans abroad, a lower loyalty to settle at: ' + [r.p5, r.p45, r.p80].map(v => v.toFixed(1)).join(', ') + ' at presence 5, 45 and 80 (20 points times the share abroad)');
r = await K(`(()=>{ const d=CAREER.data, Y0=d.loy, s0=d.streak, us=mgStrength(d,d.clubId), o={};
  const go=(Y,home,win)=>{ d.loy=Y; d.streak=0; const st=loySettle(d); applyLoyalty(d,{win,draw:false,home,oppOvr:us-5,competition:'league'}); return +(d.loy-Y-(st-Y)*0.05).toFixed(2); };   // (less the 5% toward where it settles)
  for(const Y of [35,67.5,100]) o['y'+Y]=[go(Y,false,true),go(Y,true,true),go(Y,false,false)]; d.loy=Y0; d.streak=s0; return o; })()`);
const near = (a, b) => Math.abs(a - b) < 0.011;
ok(near(r.y35[0], 0.3) && near(r.y35[1], 0.6) && near(r.y35[2], -0.5), 'a win at loyalty 35: +' + r.y35[0] + ' away, +' + r.y35[1] + ' at home (v297; they were +0.8 and +1.2); a defeat ' + r.y35[2]);
ok(near(r['y67.5'][0], 0.19) && near(r['y67.5'][1], 0.38) && near(r['y67.5'][2], -0.5) && near(r.y100[0], 0.08) && near(r.y100[2], -0.5),
  'v296, above 35 a fight: at 67.5 a win is +' + r['y67.5'][0] + ' away, +' + r['y67.5'][1] + ' at home, a defeat still ' + r['y67.5'][2] + '; at 100 a win +' + r.y100[0] + ', a defeat ' + r.y100[2]);

// --- (v297) THE LEAGUES' FANS, A WIN'S FANS, THE HONOURS ---------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, o={}, L=t=>MG_LEVEL[t];
  o.usual=[1,2,3,4].map(t=>FAN_USUAL[t]); o.ai4=[-6,0,6,9].map(x=>Math.round(aiFans(4,L(4)+x))); o.ai3=[-3,3].map(x=>Math.round(aiFans(3,L(3)+x)));
  o.hon=[FAN_TITLE,FAN_CUP,FAN_PROMO,FAN_WIN,FAN_UP]; return o; })()`);
ok(r.usual.join() === '10000,40000,120000,2000000' && r.ai4.join() === '620000,2000000,10000000,10000000' && r.ai3[0] > 49000 && r.ai3[0] < 120000 && r.ai3[1] > 120000 && r.ai3[1] < 840000,
  'the leagues\' usual fans ' + r.usual.join(', ') + '; a Premier Division computer club from ' + r.ai4[0] + ' (6 under the usual side) to ' + r.ai4[2] + ' (6 over and up), the National\'s between its weakest and strongest (' + r.ai3.join(', ') + ' at 3 under and over)');
ok(r.hon.join() === '10,8,15,1,0.025', 'a title brings 10% more fans, a cup 8%, promotion 15%, a win 1%; each week 2.5% of the gap (' + r.hon.join(', ') + ')');
r = await K(`(()=>{ const d=CAREER.data, F0=d.fans, Y0=d.loy; d.fans=8000; d.loy=35; fanBump(d,FAN_WIN); const o={f:d.fans,y:d.loy}; d.fans=F0; d.loy=Y0; return o; })()`);
ok(r.f === 8080 && r.y === 34.85, 'a win: 8,000 fans become ' + r.f + ', the 80 new ones at loyalty 20 (' + r.y + ')');

// --- (v296) THE NEW SCALE: what loyalty does, a gain, the home crowd boost, an old save ---------------------------------
r = await K(`(()=>{ const d=CAREER.data, Y0=d.loy, o={};
  o.fx=[0,20,35,67.5,100].map(y=>+loyFx(y).toFixed(2)); o.share=+fanShare(35).toFixed(4); o.top=[priceTop(35),priceTop(100)].map(v=>+v.toFixed(2)); o.band=[29,30,44,45,69,70].map(loyBand);
  d.loy=35; o.b35=[loyBump(d,5),d.loy]; d.loy=67.5; o.b67=[loyBump(d,4),d.loy]; d.loy=67.5; o.down=[loyBump(d,-4),d.loy];
  const old={fans:20000,loy:80,pres:12}; fanMigrate(old); o.old=[old.loy,old.ly296]; fanMigrate(old); o.again=old.loy;
  const mid={fans:20000,loy:55,pres:12}; fanMigrate(mid); o.mid=mid.loy; d.loy=Y0; return o; })()`);
ok(r.fx.join() === '0,31.43,55,77.5,100' && r.share === 0.1025 && r.top.join() === '2.05,2.5',
  'what loyalty does, on the old scale (' + r.fx.join(', ') + ' at 0, 20, 35, 67.5, 100): at 35 a tenth of the fans near the ground would come (' + r.share + ') and a seat can be ' + r.top[0] + ' times its rate, as at 55 before');
ok(r.band.join() === '0,1,1,2,2,3', 'the home crowd boost: band 1 from 30, 2 from 45, 3 from 70 (' + r.band.join(',') + ')');
ok(r.b35[0] === 5 && r.b35[1] === 40 && r.b67[0] === 2.5 && r.b67[1] === 70 && r.down[0] === -4 && r.down[1] === 63.5,
  'a bump: +5 at 35 is +' + r.b35[0] + '; +4 at 67.5 is +' + r.b67[0] + '; -4 is ' + r.down[0] + ' anywhere');
ok(r.old[0] === 71.11 && r.old[1] === true && r.again === 71.11 && r.mid === 35, 'a save from before: loyalty 80 becomes ' + r.old[0] + ', 55 becomes ' + r.mid + ' (they do what they did), once');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
