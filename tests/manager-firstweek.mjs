// FOOTBALL CLASSIC, A NEW CAREER'S FIRST WEEK, EMPTY SCREENS AND THE MATCH'S BUTTONS (v157): the menu says NEW CAREER;
// a new career's campus has no YOUR FIRST WEEK box (v265: v157-v264 it had, four steps ticked as each was done); an empty
// record (v353: on the Clubhouse's RECORDS), a man with no games, a season with no form and a league with no goals each say why, never a bare dash; and
// every chip and button in a match says what it is, the menu's top the score, the minute and your subs left. On a
// copy the test can reach.
import { open, startExhibition } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-fw-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
const menuText = await page.textContent('#smItems [data-act="new"]');
ok(/NEW CAREER/.test(menuText) && !/NEW GAME/.test(menuText), 'the menu names the mode: "' + menuText.replace('▶', '').trim() + '"');
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'First Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); renderHub(); return 1; })()`); await page.waitForTimeout(150);

// --- NO "YOUR FIRST WEEK" (v265; v157-v264 a box on a new career's campus: pick your nine, meet the squad, answer the
// phone, play your first match) ------------------------------------------------------------------------------------------------
const fw = () => page.evaluate(() => ({ box: document.querySelectorAll('#cpFirst, .cpFirst, .fwRow, .fwHead').length, words: /YOUR FIRST WEEK/i.test(document.getElementById('careerHub').innerText) }));
const fw0 = await fw(), fwd = await K(`(()=>{ const d=CAREER.data; return 'fw' in d; })()`);
await K(`(()=>{ const d=CAREER.data; let i=0; while(i<20&&!mgForm(d).length){ if(mgNextGame(d)&&d.wday!=='mon') mgSim(d); else mgForward(d); i++; } MGUI.noPile=true; pileHide(); for(const id of ['pressModal','moneyModal']){ const m=document.getElementById(id); if(m) m.classList.remove('on'); } document.getElementById('matchReport').style.display='none'; MGUI.seq=null; renderHub(); return 1; })()`);
const fw1 = await fw();
ok(!fw0.box && !fw0.words && !fwd && !fw1.box && !fw1.words, 'a new career\'s campus: no YOUR FIRST WEEK box (v265), nor after its first game, and nothing kept for it in the save');

// --- AN EMPTY SCREEN SAYS WHY --------------------------------------------------------------------------------------------------
let r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>!q.rn), strip=h=>h.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ');
  const k=JSON.stringify(d.lg[d.tier].fx), f=d.lg[d.tier]; const saved=JSON.parse(JSON.stringify(f.fx)); for(const day of f.fx) for(const m of day){ m[2]=null; m[3]=null; }
  const fxh=mgFixturesTab(d), fx=((fxh.match(/class="tplPanel fxNone" data-xpl="([^"]*)">([^<]*)</)||[]).slice(1).join(' · '))+' rated '+(fxh.match(/class="fxR">\\d+</g)||[]).length; f.fx=saved;   // (v253: NO CUPS YET and why a tap away; every game to come rated -- v177-v252 the form as dots)
  const sc=d.div[d.tier].flatMap(id=>mgPlayersOf(d,id)), g=sc.map(q=>q.goals); for(const q of sc) q.goals=0; const top=strip(mgScorersTab(d)); sc.forEach((q,i)=>q.goals=g[i]);
  return { fx, top }; })()`);
// (v353, layout A) the club's records on the Clubhouse's RECORDS tab, ALL TIME: a row a record, "–" till it's set and why a tap on it
// (v251-v352 the Club overview's rows; v172 a card a record)
await K(`(()=>{ const d=CAREER.data; window.KEEPREC=d.rec; d.rec={}; curTab.club='Records'; openBuilding('club'); return 1; })()`); await page.waitForTimeout(150);
r.tab = await page.evaluate(() => (document.querySelector('#bpTabs .bpTab.on') || {}).textContent || '');
r.recs = await page.evaluate(() => [...document.querySelectorAll('#bpBody .laRows .laRec')].map(e => { const n = e.querySelectorAll('.laNm > b'), x = e.dataset.xpl || (e.querySelector('[data-xpl]') || { dataset: {} }).dataset.xpl || '';
  return [n[0] ? n[0].textContent : '', (n[1] ? n[1].textContent : '') + '|' + ((e.querySelector('.laAmt') || {}).textContent || ''), x]; }));
await K(`(()=>{ const d=CAREER.data; d.rec=KEEPREC; hideBldg(); return 1; })()`);
info('empty: ' + JSON.stringify(r));
const why = k => (r.recs.find(x => x[0] === k) || [])[2] || '';
ok(r.tab === 'Records' && r.recs.length === 8 && r.recs.every(x => x[1] === '–|–'),
  'an empty record on the Clubhouse\'s RECORDS (v353, layout A): a row each (' + r.recs.map(x => x[0]).join(', ') + '), "–" on each till it\'s set');
ok(r.recs.length && r.recs.every(x => x[2]) && why('Most games') === 'Set after your first game.' && why('Biggest win') === 'Set with your first win.' && why('Record signing') === 'Set with your first fee paid.',
  'and why a tap on it, never a bare dash (v172: "Set after your first game.", "Set with your first win.", "Set with your first fee paid."): ' + (r.recs.filter(x => x[2]).length) + ' of ' + r.recs.length + ' say why');
ok(/^Division 2 plays only the league: the Coco Cup comes with Division 1\. · NO CUPS rated 2[0-9]$/.test(r.fx) && /No goals yet: the scorers start on matchday 1\./.test(r.top),
  'an empty screen says why: the fixtures (NO CUPS, why a tap away -- Division 2 plays only the league -- and every game to come rated: v253; v177-v252 five empty form dots), the top scorers');
// (v353, layout A: the Squad's Contracts, his row tapped -- him in short -- and a tap on its head, his card in full, its RATINGS side)
const pNo = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.role!=='GK'); window.KEEP=[p.rn,p.rs,p.fm]; delete p.rn; delete p.fm; curTab.squad='Contracts'; openBuilding('squad'); return p.id; })()`);
await page.waitForTimeout(150);
await page.click(`#bpBody .laRow[data-pid="${pNo}"]`); await page.waitForTimeout(120);
await page.click('#bpBody .laR .laCard .laHd'); await page.waitForTimeout(120);
r = await page.evaluate(() => ({ side: (document.querySelector('#bpBody .mgCard .mgSideT.on') || {}).textContent || '', t: [...document.querySelectorAll('#bpBody .mgCard .mgFact')].map(e => e.textContent).find(x => /RATING/.test(x)) }));
await K(`(()=>{ const p=CAREER.data.roster.find(q=>q.id===${pNo}); hideBldg(); [p.rn,p.rs,p.fm]=KEEP; return 1; })()`);
ok(r.side === 'RATINGS' && /RATING · FORM\s*none yet$/.test(r.t), 'a man with no games, his card from the Squad\'s Contracts: "' + r.t + '"');

// --- EVERY MATCH BUTTON SAYS WHAT IT IS ---------------------------------------------------------------------------------------
await K(`(()=>{ hubToMenu(); return 1; })()`); await page.waitForTimeout(200);
await startExhibition(page); await page.waitForTimeout(1500);
r = await page.evaluate(() => { const has = id => { const e = document.getElementById(id); return !!e && !!(e.dataset.xpl || e.title || e.getAttribute('aria-label') || e.textContent.trim().length > 2); };
  return { score: document.getElementById('rScore').dataset.xpl, clock: document.getElementById('rClockChip').dataset.xpl, their: document.getElementById('rTheir').dataset.xpl, ui: ['rScore', 'rClockChip', 'rDir', 'rTheir', 'rPlayer'].every(id => document.getElementById(id).classList.contains('xplUI')),
    menu: document.getElementById('menuBtn').title, ctl: !document.getElementById('ctlBtn'), subs: document.getElementById('qsBtn').textContent.trim(), all: ['rScore', 'rDir', 'rClockChip', 'qsBtn', 'rTheir', 'rPlayer', 'menuBtn'].every(has) }; });
await page.evaluate(() => document.getElementById('rClockChip').click()); await page.waitForTimeout(60);
const tip = await page.evaluate(() => { const t = document.getElementById('xplTip'); return t.classList.contains('on') ? t.textContent : ''; });
ok(r.all && r.ui && r.score === 'score' && r.clock === 'clock' && r.their === 'their' && /Pause/.test(r.menu) && r.ctl && /^▾?\s*SUBS/.test(r.subs) && /THE CLOCK/.test(tip),
  'in a match every chip and button says what it is: the score, the clock and THEIR MAN a tap ("' + tip.slice(0, 50) + '..."), the menu its title, SUBS its word (v228: no ? -- the controls are in the menu)');
await page.evaluate(() => document.getElementById('menuBtn').click()); await page.waitForTimeout(150);
const st = await page.textContent('#pauseState');
ok(/^\S+ \d+–\d+ \S+ · \d+:\d\d · \d subs? left$/.test(st), 'the menu\'s top: the match at a glance -- "' + st + '"');

process.exitCode = rep.finish();
await browser.close();
