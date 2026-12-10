// FOOTBALL CLASSIC, MANAGER CAREER: YOUR STARTING FORMATION (v282). The career maker's last step, FORMATION: the
// sixteen shapes four by four, 3-3-2 picked to start, the one picked drawn on a pitch in your kit with each man's
// position, and START CAREER at its foot. The career starts in it (formation set, the shape without the ball made
// from it) and your first squad is dealt for it: a man of each position for every spot the shape has (mgMidsFor
// deals the midfield), which the auto lineup puts out. Computer clubs are dealt as before (one wide man, the middle
// three drawn).
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const anchor = '  // ===== END MANAGER CAREER';
if(src.split(anchor).length !== 2) throw new Error('instrumenting: anchor not found once: ' + anchor);
src = src.replace(anchor, '  window.__K={ev:s=>eval(s)};\n' + anchor);
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-form-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.setViewportSize({ width: 852, height: 393 });

// --- the step ---------------------------------------------------------------------------
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Shape Town');
ok(await page.isDisabled('#mgrMaker [data-mm="tab"][data-t="form"]'), 'FORMATION is locked till NEXT gets you there');
for(let i = 0; i < 3; i++){ await page.click('#mgGo'); await page.waitForTimeout(80); }
const step = () => page.evaluate(() => ({ tab: (document.querySelector('#mgrMaker .mkTab.on') || {}).dataset.t, on: [...document.querySelectorAll('#mgrMaker .mkForms .formBtn.on')].map(b => b.dataset.f).join(),
  all: [...document.querySelectorAll('#mgrMaker .mkForms .formBtn')].map(b => b.dataset.f), dots: [...document.querySelectorAll('#mgrMaker .mkPitch b')].map(b => b.textContent).join(' '),
  cap: (document.querySelector('#mgrMaker .mkR .mkCap') || {}).textContent || '', well: [...document.querySelectorAll('#mgrMaker .tplWell')].map(w => w.textContent).join(),
  btn: document.getElementById('mgGo').textContent.trim(), act: document.getElementById('mgGo').dataset.mm }));
{ const r = await step(), forms = await K('Object.keys(FORMS).join()');
  ok(r.tab === 'form' && r.well === 'YOUR FORMATION,WITH THE BALL', 'three NEXTs: FORMATION, the last step (' + r.tab + ', ' + r.well + ')');
  ok(r.all.join() === forms, 'all sixteen shapes, in the order the match\'s SHAPE menu has them');
  ok(r.on === '3-3-2' && r.dots === 'GK CB CB CB WM CM WM ST ST', '3-3-2 to start, on the pitch: ' + r.dots);
  ok(/Start career/i.test(r.btn) && r.act === 'go', 'START CAREER at its foot'); }
await page.click('#mgrMaker [data-mm="form"][data-f="4-1-2-1 (2)"]');
{ const r = await step();
  ok(r.on === '4-1-2-1 (2)' && r.dots === 'GK FB CB CB FB CM AM AM ST' && r.cap.startsWith('4-1-2-1 (2)'), 'a tap picks another: 4-1-2-1 (2), its men on the pitch (' + r.dots + ' | ' + r.cap + ')'); }
await page.click('#mgrMaker [data-mm="form"][data-f="4-2-2"]');
await page.click('#mgrMaker [data-mm="tab"][data-t="club"]'); await page.click('#mgrMaker [data-mm="tab"][data-t="form"]');
{ const r = await step(); ok(r.on === '4-2-2' && r.dots === 'GK FB CB CB FB CM CM ST ST', 'back to CLUB and on again: 4-2-2 still picked'); }
{ const fit = await page.evaluate(() => { const box = document.querySelector('#mgrMaker .mkR').getBoundingClientRect(), p = document.querySelector('#mgrMaker .mkPitch').getBoundingClientRect(), g = document.getElementById('mgGo').getBoundingClientRect(),
    l = document.querySelector('#mgrMaker .mkL').getBoundingClientRect(), st = document.querySelector('#mgrMaker .mkL .mkStep').getBoundingClientRect(),
    dots = [...document.querySelectorAll('#mgrMaker .mkPitch b')].map(b => b.getBoundingClientRect());
    return { pitch: p.bottom <= g.top && p.left >= box.left && p.right <= box.right, dots: dots.every(d => d.left >= p.left - 1 && d.right <= p.right + 1 && d.top >= p.top - 1 && d.bottom <= p.bottom + 1), step: st.bottom <= l.bottom }; });
  ok(fit.pitch && fit.dots && fit.step, 'at 852x393 it fits: the pitch above START, every man on it, the line under the shapes inside its box ' + JSON.stringify(fit)); }
await page.click('#mgGo'); await page.waitForSelector('#careerHub.show', { timeout: 6000 });

// --- the career it makes -----------------------------------------------------------------
{ const r = JSON.parse(await K(`(()=>{ const d=CAREER.data, sl=careerSlots(d.formation,'atk'), need={};
    for(const s of sl){ const f=spotFit(s); need[f]=(need[f]||0)+1; }
    const have={}; for(const f in need) have[f]=d.roster.filter(p=>p.role!=='GK'&&posFit(fitPos(p),f)==='main').length;
    return JSON.stringify({ form:d.formation, def:d.formDef, defOk:!!FORMS[d.formDef], subs:d.roster.map(p=>p.subRole).join(' '), need, have, n:d.lineup.atk.length }); })()`));
  ok(r.form === '4-2-2' && r.defOk, 'the career starts in 4-2-2, the shape without the ball made from it (' + r.def + ')');
  ok(Object.keys(r.need).every(f => r.have[f] >= r.need[f]), 'a man of each position for every spot: ' + JSON.stringify(r.need) + ' have ' + JSON.stringify(r.have));
  ok(/^GK GK CB CB CB FB FB CM CM /.test(r.subs) && r.n === 8, 'dealt as a back four (three centre-backs, two full-backs) and two central midfielders: ' + r.subs); }

// --- every shape ---------------------------------------------------------------------------
{ const r = JSON.parse(await K(`(()=>{ const out={}, crest={s:0,p:0,e:1,c:['#d4202a','#f4f4f4','#f4f4f4'],l:'B'};
    for(const F of Object.keys(FORMS)){ let bad=0, wrong=0, mids='';
      for(let k=0;k<4;k++){ const d=mgNewCareer({slot:'x',manager:'A',clubName:'Bee Town',colors:['#d4202a','#f4f4f4'],code:'BEE',crest,form:F});
        if(d.formation!==F||!FORMS[d.formDef]) wrong++;
        const need={}; for(const s of careerSlots(F,'atk')){ const f=spotFit(s); need[f]=(need[f]||0)+1; }
        for(const f in need) if(d.roster.filter(p=>p.role!=='GK'&&posFit(fitPos(p),f)==='main').length<need[f]) bad++;
        mids=d.roster.filter(p=>p.role==='MID').map(p=>p.subRole).join(' '); }
      out[F]={bad,wrong,mids,want:mgMidsFor(F).join(' ')}; }
    const dflt=mgNewCareer({slot:'x',manager:'A',clubName:'Bee Town',colors:['#d4202a','#f4f4f4'],code:'BEE',crest}).formation;
    const ai=[]; for(let i=0;i<30;i++){ const s=mgSquadSubs({style:'neutral',tier:1}); ai.push(s[10]==='WM'&&s.slice(7,10).every(x=>['DM','AM','CM'].includes(x))); }
    return JSON.stringify({out,dflt,ai:ai.every(Boolean)}); })()`));
  const bad = Object.entries(r.out).filter(([, v]) => v.bad || v.wrong);
  ok(!bad.length, 'all sixteen shapes, four careers each: the career in it and a man of each position for every spot' + (bad.length ? ' -- ' + JSON.stringify(bad) : ''));
  const midsOk = Object.entries(r.out).filter(([, v]) => !v.want.split(' ').every(w => v.mids.split(' ').filter(x => x === w).length >= v.want.split(' ').filter(x => x === w).length));
  ok(!midsOk.length, 'the midfield dealt for each (3-3-2: two wide men; 3-2-3 (2): two holding men)' + (midsOk.length ? ' -- ' + JSON.stringify(midsOk) : ''));
  info('3-3-2 mids: ' + r.out['3-3-2'].mids + ' | 3-2-3 (2): ' + r.out['3-2-3 (2)'].mids + ' | 4-1-2-1 (2): ' + r.out['4-1-2-1 (2)'].mids);
  ok(r.dflt === '3-3-2', 'a career made with no shape picked starts in 3-3-2, as before');
  ok(r.ai, 'computer clubs dealt as before: the middle three drawn, then one wide man'); }

const fails = rep.finish();
await browser.close();
process.exit(fails ? 1 : 0);
