// FOOTBALL CLASSIC, THE SQUAD (v269; v366, the A7 pages): how your players feel and what they're on, a page on the rail. Its
// rail button counts the men who are unhappy or want to leave. MOOD: a row a man, the unhappiest first, his mood, its word
// and a line of his last weeks; beside it the dressing room (the side's mood, how many are where, who lifts it and who
// drags it) till a man's tapped, then his card -- his mood and why, who he is, who he gets on with, what to do about him
// (those in manager-care.mjs, the talks in manager-talks.mjs) -- with a way back. A tap on his name, his card in full: every
// attribute, the ARMBAND, his FOCUS. CONTRACTS in manager-care and manager-contracts. And on a phone it all fits. On a copy
// the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-squad-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Page Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
// four men out of sorts: one unhappy who wants to leave, one unhappy, one unsettled, one delighted; the rest as they came
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); window.__pwOff=true;
  d.offers=[]; d.bids=[]; d.spOff=[]; for(const p of d.roster){ delete p.cAsk; delete p.inj; delete p.wantsOut; delete p.talkWk; p.mor=MOR0; }
  const R=d.roster; R[0].mor=3.2; R[0].wantsOut=true; R[1].mor=3.6; R[2].mor=4.6; R[3].mor=8.9; d.tm=5.8;
  d.cap=R[5].id; d.vice=R[6].id;   // (the armbands on men the test leaves be: the captain's word is for the four)
  window.ID=R.slice(0,4).map(p=>p.id); mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(150);
const ID = await K('ID'), N = await K('CAREER.data.roster.length');

// --- THE RAIL'S COUNT ----------------------------------------------------------------------------------------------------------
const badge = () => page.evaluate(() => { const b = document.querySelector('#chCampus [data-bldg="squad"]'), g = b.querySelector('.bBadge'); return g.dataset.k ? g.dataset.k + '|' + b.title : ''; });
let b = await badge();
ok(b === '!2|2 men are unhappy or want to leave · 2 player talks to have', 'the hub: SQUAD has its mark for the unhappy and those who want out, and its title says so (' + b + ')');

// --- THE PAGE: ITS HEAD, ITS LIST, THE DRESSING ROOM BESIDE IT --------------------------------------------------------------------
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(200);
const page0 = () => page.evaluate(() => { const B = document.getElementById('bpBody'), rows = [...B.querySelectorAll('.laL .laRows .laRow')], C = B.querySelector('.laR .laCard'), q = (s, n) => ((n || C).querySelector(s) || {}).textContent || '';
  return { title: document.getElementById('bpTitle').textContent, tabs: [...document.querySelectorAll('#bpTabs .bpTab')].map(e => e.textContent + (e.classList.contains('on') ? '*' : '') + (e.dataset.n ? '(' + e.dataset.n + ')' : '')).join(),
    chip: document.getElementById('bpChip').textContent, chips: [...B.querySelectorAll('.laTop .laChip')].map(e => e.textContent + (e.classList.contains('on') ? '*' : '')).join(','), talks: q('.laTop .sqTk', B),
    moods: rows.map(r => +r.querySelector('.m7M b').textContent), words: rows.map(r => r.querySelector('.m7M i').textContent), ids: rows.map(r => +r.dataset.pid), sparks: rows.map(r => r.querySelectorAll('.m7Sp').length),
    caps: rows.map(r => (r.querySelector('.laNm .capB, .laNm .cpB, .laNm [class*="cap"]') || {}).textContent || ''), text: rows.map(r => r.textContent), on: rows.filter(r => r.classList.contains('on')).map(r => +r.dataset.pid), none: q('.laL .laNone', B),
    name: q('.a7Nm b'), sub: q('.a7Nm i:not(.hic)'), big: q('.a7Bg b'), bigL: q('.a7Bg i'), why: q('.m7Wy b'), dots: C.querySelectorAll('.m7Gr circle').length, back: !!C.querySelector('.a7Back'),
    pulls: [...C.querySelectorAll('.m7Bx')].map(e => e.querySelector('i').textContent), bar: [...C.querySelectorAll('.m7D span')].map(e => e.dataset.xpl) }; });
let r = await page0();
const bill = await K('money(CAREER.data.roster.reduce((a,p)=>a+(p.wage||0),0))');
info('the SQUAD page: ' + JSON.stringify(Object.assign({}, r, { text: r.text.slice(0, 2), sparks: 0 })));
const sorted = r.moods.every((m, i) => !i || m >= r.moods[i - 1]);
ok(/SQUAD/.test(r.title) && r.tabs === 'Mood*,Contracts' && r.chip === bill + '/WK' && r.chips === 'ALL ' + N + '*,UNHAPPY 3' && r.talks === '2 TALKS',
  'SQUAD (v366): Mood first, Contracts its second tab; the wage bill by its title (' + r.chip + '); ALL and UNHAPPY as chips (' + r.chips + '), ' + r.talks + ' at its top right');
ok(r.moods.length === N && sorted && r.ids.slice(0, 3).join() === [ID[0], ID[1], ID[2]].join() && r.ids[N - 1] === ID[3] && r.moods[0] === 3.2 && r.words.slice(0, 3).join().toUpperCase() === 'UNHAPPY,UNHAPPY,UNSETTLED' && r.words[N - 1].toUpperCase() === 'DELIGHTED' && r.sparks.every(n => n === 1),
  'a row a man (' + r.moods.length + '), the unhappiest first (' + r.moods.slice(0, 3).join(', ') + ' ... ' + r.moods[N - 1] + '), the mood\'s word by it and a line of his last weeks');
ok(/wants out/.test(r.text[0]) && r.text.filter(t => /wants out/.test(t)).length === 1, 'the man who wants out says so under his name');
ok(r.name === 'Dressing room' && r.big === '5.8' && r.bigL === 'TEAM MOOD' && !r.on.length && !r.back && r.pulls.join() === 'LIFTING IT,DRAGGING IT' && r.bar.some(x => /^2 unhappy/.test(x)),
  'nobody tapped yet: the dressing room beside the list -- the side\'s mood (' + r.big + '), how many are where (' + r.bar.join(' ') + '), who lifts it and who drags it');

// --- A MAN TAPPED, AND BACK ------------------------------------------------------------------------------------------------------------
await page.click(`#bpBody .laRow[data-pid="${ID[1]}"]`); await page.waitForTimeout(150); r = await page0();
const why1 = await K(`capFirst(mgWhy(CAREER.data,CAREER.data.roster.find(p=>p.id===${ID[1]})))`);
ok(r.on.join() === String(ID[1]) && r.big === '3.6' && r.bigL === 'UNHAPPY' && r.why === why1 && r.back && r.pulls.join() === 'GETS ON WITH,CLASHES WITH',
  'a man tapped: his row lit, his card in the room\'s place -- his mood big (' + r.big + ' ' + r.bigL + '), why, "' + r.why + '", who he gets on with and who he clashes with');
await page.click(`#bpBody .laRow[data-pid="${ID[1]}"]`); await page.waitForTimeout(120); const again = await page0();
await page.click(`#bpBody .laRow[data-pid="${ID[2]}"]`); await page.waitForTimeout(120); const next = await page0();
await page.click('#bpBody .laR .a7Back'); await page.waitForTimeout(120); r = await page0();
ok(again.name === 'Dressing room' && next.big === '4.6' && r.name === 'Dressing room' && !r.on.length, 'tapped again, the room; another man, him; his BACK, the room');
await page.click('#bpBody .laTop .laChip[data-v="low"]'); await page.waitForTimeout(150); r = await page0();
ok(r.moods.length === 3 && r.chips === 'ALL ' + N + ',UNHAPPY 3*', 'UNHAPPY: only the men under 5.5 or who want out (' + r.moods.join(', ') + ')');
await page.click('#bpBody .laTop .laChip[data-v="all"]'); await page.waitForTimeout(120);

// --- HIS CARD IN FULL: THE ARMBAND ------------------------------------------------------------------------------------------------------
await page.click(`#bpBody .laRow[data-pid="${ID[1]}"]`); await page.waitForTimeout(120); await page.click('#bpBody .laR .a7Nm'); await page.waitForTimeout(150);
const full = await page.evaluate(() => { const c = document.querySelector('#bpBody .laFull'); return c ? { name: c.querySelector('.laFN b').textContent, acts: [...c.querySelectorAll('.laActs .laBtn')].map(e => e.textContent + (e.disabled ? '#' : '')).join(','), n: c.querySelectorAll('.laBlkR').length, gk: !!c.querySelector('.pos.gk, .laPos.gk, .gk'), list: !!document.querySelector('#bpBody .laL') } : null; });
info('in full: ' + JSON.stringify(full));
ok(full && full.acts === '' && (full.n === 21 || full.n === 9) && !full.list, 'a tap on his name: his card in full across the page, every attribute, nothing to press (v401: no FOCUS, and the armband with the whole squad\'s things)');
await K('(CAREER.data.capSet=null, delete CAREER.data.capLock, 1)');
// (v401) THE CAPTAINS: in the room's FOR EVERYONE -- free before the season; once it's on, it asks first, and costs the mood more the later it is
await page.click('#bpBody [data-mg="sqback"]'); await page.waitForTimeout(150); await page.click('#bpBody .laR .a7Back'); await page.waitForTimeout(100);
const capUI = async pid => { await K(`(()=>{ MGUI.sw=MGUI.sw||{}; MGUI.sw.sqR=1; paintBuilding(true); return 1; })()`); await page.click('#bpBody [data-mg="caps"]'); await page.waitForTimeout(150); await page.click('#capModal [data-cap="slot"] >> nth=0'); await page.waitForTimeout(80); await page.click(`#capModal [data-cap="man"][data-pid="${pid}"]`); await page.waitForTimeout(80); await page.click('#capModal [data-cap="go"]'); await page.waitForTimeout(150);
  const q = await page.evaluate(() => { const m = document.getElementById('confirmModal'); return m && m.classList.contains('on') ? m.textContent.replace(/\s+/g, ' ').trim() : ''; }); if(q){ await page.evaluate(() => [...document.querySelectorAll('#confirmModal button')].find(b => /^change/i.test(b.textContent.trim())).click()); await page.waitForTimeout(150); } return q; };
const cp0 = await K(`(()=>{ const d=CAREER.data, wk=[2,10,24].map(w=>capHit(Object.assign({},d,{phase:'league',ph:w,week:w}),false)); return { free:capFree(d), hit:capHit(d,false), ph:d.phase, tm:d.tm }; })()`);
const q0 = await capUI(ID[1]), tm1 = await K('CAREER.data.tm');
ok(await K('CAREER.data.cap') === ID[1] && cp0.free && cp0.hit === 0 && q0 === '' && tm1 >= cp0.tm - 0.001, 'CAPTAINS, before the season: the armband is his, nothing asked and nothing lost (' + JSON.stringify(cp0) + ')');
await page.click(`#bpBody .laRow[data-pid="${ID[1]}"]`); await page.waitForTimeout(150); r = await page0();
const capNm = await page.textContent('#bpBody .laR .laCard .a7Nm b'); ok(r.on.join() === String(ID[1]) && /C$/.test(capNm.trim()) && !/captain/.test(r.sub), 'and his card says so, a C by his name (v403) ("' + capNm.trim() + ' ' + r.sub + '")');
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150);

// --- THE COUNT FOLLOWS THEM ------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const p of d.roster){ p.mor=Math.max(p.mor,5); delete p.wantsOut; } mgSave(d); renderHub(); return 1; })()`); await page.waitForTimeout(100);
b = await badge();
ok(b === '2|2 player talks to have', 'nobody unhappy and nobody wanting out: only the talks on SQUAD');

// --- HIS LAST WEEKS (v353): his mood kept each Monday, six at most; on him in short the last five and NOW -------------------------
// (and a man asking for a new deal, a red 1 on CONTRACTS)
const wk = await K(`(()=>{ const d=CAREER.data, p=d.roster[1]; for(let i=0;i<7;i++){ p.mor=3+i*0.5; mgWeekStart(d); } d.roster[4].cAsk={wage:mgRenewWage(d,d.roster[4]),wk:d.weeks||0};
  MGUI.noPile=true; pileHide(); mgSave(d); renderHub(); return { pid:p.id, mh:p.mh.slice(), now:(p.mor??MOR0).toFixed(1), asking:d.roster.filter(q=>q.cAsk).length }; })()`);
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
await page.click(`#bpBody .laRow[data-pid="${wk.pid}"]`); await page.waitForTimeout(150);
r = await page0();
info('seven Mondays: ' + JSON.stringify({ wk, dots: r.dots, big: r.big, tabs: r.tabs }));
ok(wk.mh.length === 6 && r.dots === 6 && r.big === wk.now && r.tabs === 'Mood*,Contracts(' + wk.asking + ')',
  'seven Mondays on: his mood kept a week at a time, six at most; on his card a line of the last five and now (' + r.dots + ' points); the men asking for a new deal a red ' + (r.tabs.match(/\((\d+)\)/) || [])[1] + ' on CONTRACTS');
await K(`(()=>{ delete CAREER.data.roster[4].cAsk; hideBldg(); return 1; })()`); await page.waitForTimeout(100);

// --- ON A PHONE ------------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, R=d.roster; R[0].mor=3.2; R[0].wantsOut=true; mgSave(d); renderHub(); return 1; })()`);
const fit = () => page.evaluate(() => { const P = document.querySelector('#bpBody .laR'), c = P.querySelector('.laCard') || P, R = P.getBoundingClientRect(), bad = [];
  for(const e of c.querySelectorAll('.m7Bg, .m7Ro, .m7Tk, .laBtn, .a7Hd, .m7Wy, .m7O, .laBlk, .laFMind')){ const r = e.getBoundingClientRect(), sw = e.closest('.swP'); if(!r.width || e.closest('.a7Scr')) continue; if(sw && sw.getBoundingClientRect().left > R.left + R.width / 2){ const q = sw.getBoundingClientRect(); if(r.right > q.right + 1 || r.bottom > R.bottom + 1) bad.push(e.className + ' out of its page'); continue; }
    if(r.bottom > R.bottom + 1 || r.right > R.right + 1 || r.left < R.left - 1) bad.push(e.className + ' "' + e.textContent.slice(0, 16) + '" out by ' + Math.round(Math.max(r.bottom - R.bottom, r.right - R.right, R.left - r.left))); }
  for(const e of c.querySelectorAll('.laBtn, .laBox > b, .laBox > i, .a7Bg b, .m7Bg b, .m7Ro b')) if(e.scrollWidth > e.clientWidth + 1) bad.push('"' + e.textContent + '" cut');
  const T = [...c.querySelectorAll('.a7Hd, .swHd, .swW, .m7F, .laActs, .m7L')].map(e => [e.className, e.getBoundingClientRect()]); for(let i = 1; i < T.length; i++) if(!c.classList.contains('laFull') && T[i][1].top < T[i - 1][1].bottom - 1) bad.push(T[i][0] + ' over ' + T[i - 1][0]);
  return bad; });
for(const [w, h] of [[640, 360], [844, 340]]){ await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(200); const out = {};
  await K(`(hideBldg(), curTab.squad='Mood', openBuilding('squad'), 1)`); await page.waitForTimeout(150); out.room = await fit();
  await page.click('#bpBody .laRow >> nth=0'); await page.waitForTimeout(120); out.man = await fit();
  await page.click('#bpBody .laR .a7Nm'); await page.waitForTimeout(120); out.full = await fit();
  await K(`(hideBldg(), curTab.squad='Contracts', openBuilding('squad'), 1)`); await page.waitForTimeout(150); out.bill = await fit();
  await page.click('#bpBody .laRow >> nth=2'); await page.waitForTimeout(120); out.deal = await fit(); await page.click('#bpBody .laActs .laBtn >> nth=0'); await page.waitForTimeout(80); out.renew = await fit();
  ok(Object.values(out).every(b => !b.length), w + 'x' + h + ': the room, a man, his full card, the wage bill, his deal and RENEW all fit' + (Object.values(out).every(b => !b.length) ? '' : ': ' + JSON.stringify(out))); }

process.exitCode = rep.finish();
await browser.close();
