// FOOTBALL CLASSIC, THE FANS AND THEIR LOYALTY (v294). A new club starts with half its league's usual fans: 5,000 in
// Division 2, about the weakest club's there. New fans come in at loyalty 35, and the club's loyalty becomes everyone's
// average (fansTo): the weekly growth, a title, a cup, promotion and the awards all bring new ones; fans leaving change
// nothing. Each Monday the fans go 1.5% of the way up to where they head (the league's usual, doubled every 10 points of
// presence over its usual). Loyalty settles 20 points lower times the share of the fans who live abroad, and a win is
// worth 0.8 (1.2 at home). A title brings 15% more fans, a cup 8%, promotion 40%. On a copy of the game that lets the
// test reach it.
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
ok(r.fans === 5000 && r.loy === 55 && r.pres === 5 && r.usual === 10000, 'a new club: ' + r.fans + ' fans, half the league\'s usual ' + r.usual + ', loyalty ' + r.loy + ', presence ' + r.pres);

// --- NEW FANS, LESS LOYAL ---------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, F0=d.fans, Y0=d.loy, o={};
  d.fans=10000; d.loy=60; fansTo(d,12500); o.grow=[d.fans,d.loy];
  d.fans=10000; d.loy=60; fansTo(d,8000); o.fall=[d.fans,d.loy];
  d.fans=10000; d.loy=20; fansTo(d,12500); o.low=[d.fans,d.loy];
  d.fans=10000; d.loy=60; fanBump(d,40); o.promo=[d.fans,d.loy];
  d.fans=F0; d.loy=Y0; return o; })()`);
ok(r.grow[0] === 12500 && r.grow[1] === 55 && r.fall[0] === 8000 && r.fall[1] === 60 && r.low[1] === 23,
  'new fans come in at loyalty 35: 10,000 at 60 and 2,500 more make ' + r.grow[1] + '; 2,000 leaving leaves it at ' + r.fall[1] + '; under 35 the new ones lift it (20 to ' + r.low[1] + ')');
ok(r.promo[0] === 14000 && r.promo[1] === 52.86, 'promoted: 40% more fans at once, and loyalty 60 to ' + r.promo[1] + ' before its +5');

// --- EACH MONDAY --------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, F0=d.fans, Y0=d.loy, P0=d.pres, o={};
  d.fans=5000; d.loy=55; d.pres=PRES_USUAL[d.tier]; fanWeek(d); o.up=[d.fans,d.loy];
  d.fans=5000; d.loy=55; d.pres=PRES_USUAL[d.tier]+10; fanWeek(d); o.pres=d.fans;
  d.fans=20000; d.loy=55; d.pres=PRES_USUAL[d.tier]; fanWeek(d); o.down=[d.fans,d.loy];
  d.fans=F0; d.loy=Y0; d.pres=P0; return o; })()`);
ok(r.up[0] === 5075 && r.up[1] === 54.7 && r.pres === 5225 && r.down[0] === 19895 && r.down[1] === 55,
  'a Monday: 5,000 fans go 1.5% of the way to 10,000 (' + r.up[0] + ', loyalty 55 to ' + r.up[1] + '); 10 points of presence over the usual double where they head (' + r.pres + '); 20,000 fall 1.05% of the way at loyalty 55 (' + r.down[0] + '), loyalty as it was');

// --- WHERE LOYALTY SETTLES, AND A WIN -----------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, P0=d.pres, at=P=>{ d.pres=P; return loySettle(d); }, o={ p5:at(5), p45:at(45), p80:at(80), ab:[5,45,80].map(P=>+fanAbroad(P).toFixed(4)) }; d.pres=P0; return o; })()`);
ok(Math.abs((r.p5 - r.p45) - 20 * (r.ab[1] - r.ab[0])) < 0.01 && Math.abs((r.p5 - r.p80) - 20 * (r.ab[2] - r.ab[0])) < 0.01 && r.p5 - r.p45 > 6 && r.p5 - r.p80 > 13,
  'more fans abroad, a lower loyalty to settle at: ' + [r.p5, r.p45, r.p80].map(v => v.toFixed(1)).join(', ') + ' at presence 5, 45 and 80 (20 points times the share abroad)');
r = await K(`(()=>{ const d=CAREER.data, Y0=d.loy, s0=d.streak, us=mgStrength(d,d.clubId), o={};
  const go=(home,win)=>{ d.loy=Math.round(loySettle(d)*100)/100; d.streak=0; const y=d.loy; applyLoyalty(d,{win,draw:false,home,oppOvr:us-5,competition:'league'}); return +(d.loy-y).toFixed(2); };
  o.away=go(false,true); o.home=go(true,true); o.loss=go(false,false); d.loy=Y0; d.streak=s0; return o; })()`);
ok(Math.abs(r.away - 0.8) < 0.011 && Math.abs(r.home - 1.2) < 0.011 && Math.abs(r.loss + 0.5) < 0.011, 'a win: loyalty +' + r.away + ' away, +' + r.home + ' at home (they were +1 and +1.5); a defeat ' + r.loss);

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
