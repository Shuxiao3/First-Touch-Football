// FOOTBALL CLASSIC, BEFORE KICK-OFF (v310; drawn as the office v408): PLAY MATCH or SIMULATE with a man of your nine under 85%, a
// word first -- them, the least fit first, each with his fitness under him (red when tired) and the best man for his place among
// those not in the nine, or NOBODY FRESHER, four at most and "+n". TEAM SHEET goes back to Gameplan's Team sheet; PLAY (SIMULATE)
// goes on with them; a tap on a man, his card; a tap off it leaves things as they were; with all nine at 85% or more, nothing
// in the way. On a phone held sideways it fits. On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-fitwarn-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: 'aside', fitWarn: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Jo Arden'); await page.fill('#mgClubIn', 'Legs Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 6000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgSave(d); renderHub(); return 1; })()`);

// to a matchday, nobody in the office; the nine fresh but two -- a midfielder at 62% and worn, a defender at 78% -- and
// everyone not in it fresh
const toMatchday = () => K(`(()=>{ const d=CAREER.data; let n=0; while(!mgNextGame(d)||d.wday==='mon'){ if(n++>30) break; mgForward(d); }
  if(d.pile) d.pile.opened=true; pileHide(); mgSave(d); renderHub(); return { day:d.wday, play:!!document.querySelector('#chBottom [data-mg="play"]') }; })()`);
r = await toMatchday();
r = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), R=d.roster;
  for(const p of R){ p.cond=1; delete p.wear; }
  const mid=lu.atk.map(i=>R[i]).find(p=>p.role==='MID'), def=lu.atk.map(i=>R[i]).find(p=>p.role==='DEF'); mid.cond=0.62; mid.wear=0.4; def.cond=0.78;
  window.__t={ mid:mid.id, def:def.id, midN:mid.name, defN:def.name, lu:JSON.stringify(lu), md:d.md, wk:d.weeks };
  mgSave(d); renderHub(); return { day:d.wday, play:!!document.querySelector('#chBottom [data-mg="play"]'), sim:!!document.querySelector('#chBottom [data-mg="sim"]') }; })()`);
ok(r.play && r.sim, 'a matchday (' + r.day + '): PLAY MATCH and SIMULATE on the campus');
const t = await K('window.__t');

const warn = () => K(`(()=>{ const d=CAREER.data, m=document.getElementById('paperWarn'), lu=ensureLineup(d);
  return { on:m.classList.contains('on'), title:(m.querySelector('.pwT')||{}).textContent, more:(m.querySelector('.pwN')||{}).textContent||'',
    rows:[...m.querySelectorAll('.pwM.fw')].map(x=>({ t:x.querySelector('b').textContent+' '+x.querySelector('em').textContent, pid:+x.dataset.pid||null, red:!!x.querySelector('em.dn'), amber:!!x.querySelector('em.wn'), inn:x.querySelector('span:not(.no)')?x.querySelector('span:not(.no)').textContent:'', no:(x.querySelector('.no')||{}).textContent||'', pic:!!x.querySelector('img') })),
    slips:[...m.querySelectorAll('.pwB [data-pw]')].map(b=>b.dataset.pw+':'+b.textContent.trim()),
    match:SCREEN==='match'||!!careerFix, lu:JSON.stringify(lu), md:d.md, wk:d.weeks }; })()`);

// --- PLAY MATCH: a word first ---------------------------------------------------------------------------------------------
await page.click('#chBottom [data-mg="play"]'); await page.waitForTimeout(150);
r = await warn();
info(JSON.stringify({ title: r.title, rows: r.rows.map(x => x.t), slips: r.slips }));
ok(r.on && r.title === 'Two of your nine are tired' && !r.match,
  'PLAY MATCH with two of the nine under 85%: "' + r.title + '", and no match yet');
ok(r.rows.length === 2 && r.rows[0].pid === t.mid && r.rows[1].pid === t.def && / 62%$/.test(r.rows[0].t) && r.rows[0].red
  && / 78%$/.test(r.rows[1].t) && r.rows[1].amber && r.rows.every(x => x.pic && / 100%$/.test(x.inn)),
  'them, the least fit first: the midfielder at 62% in red, the defender at 78%, each with the man to come in (' + r.rows.map(x => x.t + ' / ' + x.inn).join(', ') + ')');
ok(r.slips.join('|') === 'sel:TEAM SHEET|play:PLAY', 'TEAM SHEET, and PLAY in orange on the right (' + r.slips.join(', ') + ')');
await page.click('#paperWarn .pwM.fw >> nth=0'); await page.waitForTimeout(120);
{ const c = await page.evaluate(() => { const c = document.getElementById('cardPop'), on = !!c && c.classList.contains('on'), t = c ? c.innerText : ''; if(c) c.classList.remove('on'); return { on, t }; });
  ok(c.on && new RegExp(t.midN.split(' ').pop(), 'i').test(c.t), 'a tap on one of them: his player card'); }

// a tap off it: as it was
await page.mouse.click(8, 8); await page.waitForTimeout(120);
r = await warn();
ok(!r.on && !r.match && r.lu === t.lu && r.md === t.md, 'a tap off it: gone, no match, the side as it was');

// --- SIMULATE: the same word --------------------------------------------------------------------------------
await page.click('#chBottom [data-mg="sim"]'); await page.waitForTimeout(150);
r = await warn();
ok(r.on && r.slips[1] === 'sim:SIMULATE' && r.md === t.md, 'SIMULATE: the same word first, SIMULATE on it, the game not played yet');

// --- TEAM SHEET: Gameplan's Team sheet, to change them -------------------------------------------------------------------
await page.click('#paperWarn [data-pw="sel"]'); await page.waitForTimeout(200);
r = await K(`(()=>({ warn:document.getElementById('paperWarn').classList.contains('on'), panel:document.getElementById('bldgPanel').classList.contains('show'), bldg:curBldg, tab:curTab.plan,
  sel:!!document.querySelector('#bpBody .selPitch, #bpBody [class*="sel"]') }))()`);
ok(!r.warn && r.panel && r.bldg === 'plan' && r.tab === 'Team sheet', 'TEAM SHEET: the word gone, Gameplan open on its Team sheet tab');

// changed as the Team sheet would (the two rested for the men the word named), back to the campus, SIMULATE: nothing in the way
r = await K(`(()=>{ const d=CAREER.data; for(const {p,q} of fitPlan(d)) if(q) fitSwap(d,p.id,q.id); hideBldg(); mgSave(d); renderHub(); return fitPlan(d).length; })()`);
await page.click('#chBottom [data-mg="sim"]'); await page.waitForTimeout(250);
r = await warn();
ok(!r.on && r.md === t.md + 1, 'the two rested on the Team sheet, SIMULATE: no word, the game simulated (matchday ' + r.md + ')');

// --- six under 85%: four of them and "+2"; a man with nobody fresher ---------------------------------------------------
await toMatchday();
r = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), R=d.roster, nine=[lu.gk,...lu.atk];
  for(const p of R){ p.cond=1; delete p.wear; } lu.atk.slice(0,6).forEach((i,k)=>R[i].cond=0.6+k*0.04);
  mgSave(d); renderHub(); fitWarnShow(d,'play'); return 1; })()`);
r = await warn();
info(JSON.stringify({ title: r.title, rows: r.rows.map(x => x.t) }));
ok(r.on && r.title === 'Six of your nine are tired' && r.rows.length === 4 && r.more === '+2',
  'six under 85%: "' + r.title + '", four of them and "+2"');
await page.mouse.click(8, 8); await page.waitForTimeout(100);
r = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), R=d.roster, nine=[lu.gk,...lu.atk];
  for(const [i,p] of R.entries()) p.cond=nine.includes(i)?1:0.5; R[lu.atk[0]].cond=0.8; mgSave(d); renderHub(); fitWarnShow(d,'play'); return 1; })()`);
r = await warn();
ok(r.on && r.title === 'One of your nine is tired' && r.rows.length === 1 && /80%/.test(r.rows[0].t) && r.rows[0].no === 'NOBODY FRESHER' && !r.rows[0].inn,
  'one at 80% and nobody fitter to come in: "' + r.title + '", NOBODY FRESHER');

// --- on a phone held sideways: the card and its buttons on the screen ------------------------------------------------------
await page.setViewportSize({ width: 640, height: 360 }); await page.waitForTimeout(250);
await page.mouse.click(4, 4); await page.waitForTimeout(80);
r = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), R=d.roster; for(const p of R) p.cond=1; lu.atk.slice(0,5).forEach(i=>R[i].cond=0.66); mgSave(d); renderHub(); fitWarnShow(d,'sim');
  const m=document.getElementById('paperWarn'), box=e=>{ const b=e.getBoundingClientRect(); return [b.left,b.top,b.right,b.bottom].map(Math.round); };
  const P=m.querySelector('.pwCard'), S=[...m.querySelectorAll('.pwB [data-pw], .pwM')];
  return { paper:box(P), slips:S.map(box), over:P.scrollHeight>P.clientHeight+1||P.scrollWidth>P.clientWidth+1 }; })()`);
info('phone: ' + JSON.stringify(r));
const inV = b => b[0] >= 0 && b[1] >= 0 && b[2] <= 640 && b[3] <= 360;
ok(inV(r.paper) && r.slips.length === 7 && r.slips.every(inV) && !r.over, 'on a phone held sideways (640x360): four of the five, "+1" and both buttons on the screen, nothing scrolling');
await page.click('#paperWarn', { position: { x: 6, y: 6 } }); await page.waitForTimeout(80);
await page.setViewportSize({ width: 1100, height: 1000 }); await page.waitForTimeout(150);

// --- PLAY: on with them ----------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), R=d.roster; for(const p of R){ p.cond=1; delete p.wear; } const m=R[lu.atk[2]]; m.cond=0.7; window.__t2=m.id; mgSave(d); renderHub(); return 1; })()`);
await page.click('#chBottom [data-mg="play"]'); await page.waitForTimeout(150);
r = await warn();
ok(r.on && !r.match && r.rows.length === 1, 'PLAY MATCH again, one of them at 70%: the word');
await page.click('#paperWarn [data-pw="play"]'); await page.waitForTimeout(600);
r = await K(`(()=>({ warn:document.getElementById('paperWarn').classList.contains('on'), match:SCREEN==='match'||!!careerFix, him:(SQUAD.G||[]).some(e=>e&&e.name===(CAREER.data.roster.find(p=>p.id===window.__t2)||{}).name) }))()`);
ok(!r.warn && r.match && r.him, 'PLAY: the word gone and the match on, the tired man in it');

await browser.close();
process.exit(rep.finish() ? 1 : 0);
