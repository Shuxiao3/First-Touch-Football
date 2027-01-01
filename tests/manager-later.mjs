// FOOTBALL CLASSIC, PUT DOWN (v309): LATER on a transfer paper (a club's bid for one of yours, an answer to one of your
// bids, a youngster on a buyback clause, a loan either way) takes it off the pile and puts it down in Transfers: on its
// Sell tab (v353: layout A; v309-v352 Offers), a PUT DOWN chip and how many (counted on the tab, and on the campus's
// TRANSFERS), a row each -- its stamp and headline -- with READ IT, which opens the paper again as it was (no LATER on
// it, no count of papers to go; BACK puts it down again). Answered there, it's gone; a deal that's gone takes its paper
// with it. A bid put down isn't in next Monday's pile a second time. LATER on any other paper still puts it to the bottom
// of the pile, as does LATER on a transfer paper with no phone built yet (no Transfers to keep it). On a copy of the game
// that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-later-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
const press = async (a, extra = '') => { await page.click('#pileModal [data-pile="' + a + '"]' + extra); await page.waitForTimeout(80); };
const top = () => K(`(()=>{ const L=pileLeft(CAREER.data); return L[0]?L[0].k:''; })()`);
const toPaper = async k => { for(let i = 0; i < 12; i++){ const t = await top(); if(t === k) return true; if(!t) return false; await press('next'); } return false; };
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Kit Moreno'); await page.fill('#mgClubIn', 'Paper Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForTimeout(300);

// a Monday in pre-season, the phone built: a club's bid for one of yours, a club after another on loan, a sponsor's call
const SET = `const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); d.wday='mon'; d.phase='summer';
  const cl=mgAiClubs(d).filter(c=>!c.euro), p=d.roster[3], q=d.roster[12];
  d.offers=[{id:(d.offerSeq=(d.offerSeq||0)+1), pid:p.id, club:cl[0].id, fee:Math.round(mgValue(d,p)*1.1), wk:d.wkN}];
  d.spOff=[spOfferFor(d,'board',new Set())];
  pileBuild(d,{loans:[{k:'loanout', pid:q.id, cid:cl[3].id}]}); d.pile.list=d.pile.list.filter(x=>['mor','offer','loanout','sponsor'].includes(x.k));
  d.pile.opened=false; mgSave(d); renderHub(); pileShow(d,true);`;
r = await K(`(()=>{ const d0=CAREER.data; d0.lv=Object.assign(d0.lv||{},{market:1}); ${SET} return { kinds:pileLeft(d).map(x=>x.k), offer:d.offers[0].id, offerPid:d.offers[0].pid, loanPid:d.roster[12].id }; })()`);
await page.waitForTimeout(150);
info('the pile: ' + JSON.stringify(r));
const offerId = r.offer, offerPid = r.offerPid, loanPid = r.loanPid;

// --- LATER on the bid for one of yours: put down ------------------------------------------------------------------------------
await toPaper('offer');
const btns0 = await page.$$eval('#pileModal .ofB .prBtn:not(.ofPm)', b => b.map(x => x.dataset.pile).join());
await press('later');
r = await K(`(()=>{ const d=CAREER.data; return { left:pileLeft(d).map(x=>x.k), later:(d.later||[]).map(x=>x.k), note:document.getElementById('chNote').textContent, modal:document.getElementById('pileModal').classList.contains('on') }; })()`);
ok(/later/.test(btns0) && !r.left.includes('offer') && r.later.join() === 'offer' && r.modal && /^He’ll wait\. Call him in from Transfers · Sell\.$/.test(r.note),
  'LATER on a club\'s bid for one of yours: off the pile, put down (the pile goes on to the next: ' + r.left.join(' ') + '), "' + r.note + '"');
await toPaper('loanout'); await press('later');
await K(`(()=>{ const d=CAREER.data, p=d.roster[0]; p.wantsOut=true; d.pile.list.push({id:++d.pileSeq,k:'out',pid:p.id}); pilePaint(d); return 1; })()`);   // (v408: someone behind him: the last one in has nobody to let past)
await toPaper('sponsor'); const spTitle = await page.$eval('#pileModal .prBub p', e => e.dataset.s); await press('later');
r = await K(`(()=>{ const d=CAREER.data; return { left:pileLeft(d).map(x=>x.k), later:(d.later||[]).map(x=>x.k) }; })()`);
ok(r.later.join() === 'offer,loanout' && r.left[r.left.length - 1] === 'sponsor', 'a loan put down the same way; LATER on a sponsor\'s call (not a transfer) still puts it to the bottom of the pile (' + r.left.join(' ') + ')');
await press('close');

// --- the campus and Transfers: PUT DOWN, a chip of Sell (v353: layout A; v309-v352 at the top of Offers) --------------------------
r = await K(`(()=>{ const d=CAREER.data; renderHub(); return { t:document.querySelector('#chCampus [data-bldg="market"]').title, k:document.querySelector('#chCampus [data-bldg="market"] .bBadge').dataset.k }; })()`);
ok(r.k === '!' && /1 man you told to wait/.test(r.t) && /1 bid for your men/.test(r.t), 'TRANSFERS on the hub has its mark for them (' + r.t + ')');
await K(`(()=>{ curTab.market='Buy'; openBuilding('market'); return 1; })()`); await page.waitForTimeout(150);
const tabN = await page.$eval('#bpTabs [data-tab="Sell"]', e => e.dataset.n || '');
await page.click('#bpTabs [data-tab="Sell"]'); await page.waitForTimeout(150);
const sellChip = v => page.click(`#bpBody .laChip[data-k="laSell"][data-v="${v}"]`).then(() => page.waitForTimeout(100));
const off = () => page.evaluate(() => { const ch = document.querySelector('#bpBody .laChip[data-k="laSell"][data-v="later"]'), oc = document.querySelector('#bpBody .laChip[data-k="laSell"][data-v="off"]');
  return { head: ch ? ch.textContent : '', lit: !!(ch && ch.classList.contains('on')), slips: [...document.querySelectorAll('#bpBody .laDown')].map(e => e.querySelector('.laNm i').textContent + ' | ' + e.querySelector('.laNm b').textContent),
    reads: document.querySelectorAll('#bpBody .laDown [data-mg="trayopen"]').length, offers: oc ? +oc.querySelector('b').textContent : -1, n: (document.querySelector('#bpTabs [data-tab="Sell"]') || {}).dataset?.n || '' }; });
// (the man the bid was for, on ALL: no ACCEPT on his card; OFFERS: nobody)
await page.click(`#bpBody .laRow[data-pid="${offerPid}"]`); await page.waitForTimeout(80);
const hisCard = await page.innerText('#bpBody .laCard');
await sellChip('off'); const offView = await page.evaluate(() => ({ accept: document.querySelectorAll('#bpBody [data-mg="accept"]').length, rows: document.querySelectorAll('#bpBody .laRow').length }));
await sellChip('later');
let O = await off();
info('Sell: ' + JSON.stringify({ O, offView, hisCard: hisCard.replace(/\s+/g, ' ') }));
ok(tabN === '2' && O.n === '2' && O.head === 'WAITING 2' && O.lit && O.slips.length === 2 && O.reads === 2 && /^BID \| .+ want .+\.$/.test(O.slips[0]) && /^LOAN \| .+ want .+ on loan till the summer\.$/.test(O.slips[1])
   && O.offers === 0 && !offView.accept && !offView.rows && !/ACCEPT/.test(hisCard),
  'Transfers: SELL has a 2 on it; its WAITING chip says 2, a row each (what it is and what he says) with CALL IN, and the bid not listed a second time (OFFERS 0, no ACCEPT on his card)');

// --- next Monday: the bid put down isn't in the pile again ------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; d.weeks++; d.wkN++; pileBuild(d,{}); return { offer:pileLeft(d).some(x=>x.k==='offer'), later:laterLeft(d).map(x=>x.k).join() }; })()`);
ok(!r.offer && r.later === 'offer,loanout', 'next Monday the bid you put down isn\'t in the pile a second time: it waits in Transfers');

// --- CALL IN: him again, as he was ------------------------------------------------------------------------------------------
await K(`(()=>{ curTab.market='Sell'; paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await sellChip('later');
await page.click('#bpBody .laDown >> nth=0 >> [data-mg="trayopen"]'); await page.waitForTimeout(200);
const paper = () => page.evaluate(() => ({ on: document.getElementById('pileModal').classList.contains('on'), back: (document.querySelector('#pileModal .prSkip') || {}).textContent || '',
  title: (document.querySelector('#pileModal .prBub p') || { dataset: {} }).dataset.s || '', btns: [...document.querySelectorAll('#pileModal .ofB .prBtn:not(.ofPm)')].map(b => b.dataset.pile).join(), note: !!document.querySelector('#pileModal .prPips') }));
let P = await paper();
ok(P.on && / want .+\.$/.test(P.title) && P.back === 'BACK' && P.btns === 'accept,ocounter,reject' && !P.note, 'CALL IN: he\'s in your office again over Transfers, ACCEPT, COUNTER (v361) and REJECT -- no LATER, nobody behind him, BACK for HUB (' + P.btns + ')');
await press('close');
r = await K(`(()=>({ on:document.getElementById('pileModal').classList.contains('on'), bldg:document.getElementById('bldgPanel').classList.contains('show'), later:laterLeft(CAREER.data).length }))()`);
ok(!r.on && r.bldg && r.later === 2, 'BACK: he waits again, Transfers still open');
// the loan: LET HIM GO from it
await page.click('#bpBody .laDown >> nth=1 >> [data-mg="trayopen"]'); await page.waitForTimeout(200);
P = await paper();
await press('loanout'); await page.waitForTimeout(150);
r = await K(`(()=>{ const d=CAREER.data, f=mgFind(d,${loanPid}), p=f&&f.p; return { on:document.getElementById('pileModal').classList.contains('on'), loan:!!(p&&p.loan&&p.loan.from===d.clubId), later:laterLeft(d).map(x=>x.k).join() }; })()`);   // (on loan: in the other club's squad)
O = await off();
ok(/want .+ on loan/.test(P.title) && P.btns === 'loanout,next' && !r.on && r.loan && r.later === 'offer' && O.slips.length === 1 && O.head === 'WAITING 1' && O.n === '1',
  'the loan read again and LET HIM GO: he\'s gone on loan, the paper with him, back to Transfers with one left (' + O.head + ')');
// the bid: REJECT from it
await page.click('#bpBody .laDown >> nth=0 >> [data-mg="trayopen"]'); await page.waitForTimeout(200);
await press('reject'); await page.waitForTimeout(150);
r = await K(`(()=>{ const d=CAREER.data; return { on:document.getElementById('pileModal').classList.contains('on'), offers:(d.offers||[]).length, later:laterLeft(d).length }; })()`);
O = await off();
ok(!r.on && r.offers === 0 && r.later === 0 && O.slips.length === 0 && !O.head && !O.n, 'and the bid REJECTED from it: nothing put down left, no WAITING chip, no number on SELL');

// --- a deal that's gone takes its paper; with no phone, LATER is to the bottom ---------------------------------------------------
await K(`(()=>{ document.querySelector('#bldgPanel .bpTopBack').click(); return 1; })()`); await page.waitForTimeout(150);
r = await K(`(()=>{ ${SET} const x=pileLeft(d).find(y=>y.k==='offer'); d.pile.list.splice(d.pile.list.indexOf(x),1); d.later=[x]; const before=laterLeft(d).length; d.offers=[]; return { before, after:laterLeft(d).length }; })()`);
ok(r.before === 1 && r.after === 0, 'a bid put down that lapses (or is taken in the market) is gone from Transfers with it');
r = await K(`(()=>{ const d0=CAREER.data; pileHide(); d0.lv.market=0; d0.later=[]; ${SET} return 1; })()`);
await page.waitForTimeout(120);
await toPaper('offer'); await press('later');
r = await K(`(()=>{ const d=CAREER.data, L=pileLeft(d).map(x=>x.k); return { L, later:(d.later||[]).length }; })()`);
ok(r.later === 0 && r.L[r.L.length - 1] === 'offer', 'with no phone built yet, LATER on a transfer paper puts it to the bottom of the pile, as before (' + r.L.join(' ') + ')');

await browser.close();
process.exit(rep.finish() ? 1 : 0);
