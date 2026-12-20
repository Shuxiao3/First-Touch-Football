// FOOTBALL CLASSIC, THE SQUAD (v269): how your players feel, a page on the rail in STAFF's place (the coaches Training's
// fourth tab again). Its rail button counts the men who are unhappy or want to leave, said on it. v353, layout A: the head
// (CAMPUS, SQUAD, its chip -- how many and the wage bill -- and the tabs MOOD and CONTRACTS); MOOD's list, ALL and UNHAPPY
// as chips, the talks left at its top right, a row a man, the unhappiest first, his mood and its word and why, C or VC by
// his name; the first in the list picked, and a man tapped picked (a tap again keeps him): his card in short -- his mood
// big, his last weeks as bars, why, TALK and START HIM (IN THE NINE when he starts). A tap on its head: his full card on
// its PERSONALITY side (BACK, RATINGS and PERSONALITY over it) -- his mood and why, TALK TO HIM, his character, the
// ARMBAND. v285: PLAYER TALKS, two a month: TALK TO HIM opens HOW TO PUT IT (v286: ten ways, see manager-talks.mjs); one
// picked, the count down one; him again so soon, a quarter of the effect; none left, only the captain's word (it costs
// none), and once he's had it, NO TALKS LEFT. C on his card and the armband's his. The dressing room (its mood, what
// it's worth on the day, the captain and his vice, how many at each mood, who wants out and who's waiting for a word)
// beside the list when nobody's in it (UNHAPPY, with nobody unhappy). And on a phone it all fits. On a copy the test
// can reach.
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
const badge = () => page.evaluate(() => { const g = document.querySelector('#chCampus [data-bldg="squad"] .bBadge'); return g && getComputedStyle(g).display !== 'none' && g.textContent ? g.textContent + '|' + g.title : ''; });
let b = await badge();
ok(b === '2|2 of your men are unhappy or want to leave', 'the rail: SQUAD counts the unhappy and those who want out, and says so (' + b + ')');

// --- THE PAGE: ITS HEAD, ITS LIST, THE FIRST MAN PICKED -------------------------------------------------------------------------
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(200);
const page0 = () => page.evaluate(() => { const B = document.getElementById('bpBody'), rows = [...B.querySelectorAll('.laL .laRows .laRow')], C = B.querySelector('.laR .laCard');
  return { title: document.getElementById('bpTitle').textContent, tabs: [...document.querySelectorAll('#bpTabs .bpTab')].map(e => e.textContent + (e.classList.contains('on') ? '*' : '') + (e.dataset.n ? '(' + e.dataset.n + ')' : '')).join(),
    chip: document.getElementById('bpChip').textContent, chipOn: document.getElementById('bpChip').classList.contains('on'),
    chips: [...B.querySelectorAll('.laTop .laChip')].map(e => e.textContent + (e.classList.contains('on') ? '*' : '')).join(','),
    talks: ((B.querySelector('.laTop .laTalks') || {}).textContent || '') + (B.querySelector('.laTop .laTalks.none') ? '*' : ''),
    moods: rows.map(r => +r.querySelector('.laMd b').textContent), words: rows.map(r => r.querySelector('.laMd i').textContent), ids: rows.map(r => +r.dataset.pid),
    tags: rows.map(r => [...r.querySelectorAll('.laNm em')].map(e => e.textContent).join('+')), why: rows.map(r => (r.querySelector('.laWhy') || {}).textContent || ''), text: rows.map(r => r.textContent),
    on: rows.filter(r => r.classList.contains('on')).map(r => +r.dataset.pid), none: (B.querySelector('.laL .laNone') || {}).textContent || '',
    card: C ? { pid: +((C.querySelector('[data-pid]') || { dataset: {} }).dataset.pid || 0), head: (C.querySelector('.laHd') || { dataset: {} }).dataset.mside || '', name: (C.querySelector('.laWho > b') || {}).textContent || '',
      sub: (C.querySelector('.laWho > i') || {}).textContent || '', big: (C.querySelector('.laBig > b') || {}).textContent || '', bigL: (C.querySelector('.laBig > i') || {}).textContent || '',
      wks: (C.querySelector('.laWks .laLbl') || {}).textContent || '', bars: [...C.querySelectorAll('.laBars > span > em')].map(e => e.textContent).join(','), why: (C.querySelector('.laBox.wide b') || {}).textContent || '',
      btns: [...C.querySelectorAll('.laActs .laBtn')].map(e => e.textContent + (e.disabled ? '#' : '')).join(','), talkWhy: (C.querySelector('.laActs [data-mg="talkopen"]') || { dataset: {} }).dataset.xpl || '' } : null,
    full: !!B.querySelector('.laR .mgCard:not(.sqSum)'), room: !!B.querySelector('.laR .sqRoom'),
    kv: [...B.querySelectorAll('.sqRoom .sqKv')].map(e => e.querySelector('span').textContent + '=' + e.querySelector('b').textContent),
    grid: [...B.querySelectorAll('.sqRoom .sqMoods span')].map(e => e.querySelector('i').textContent + '=' + e.querySelector('b').textContent).join(','),
    hint: (B.querySelector('.sqRoom .tipQ') || { dataset: {} }).dataset.tip || '' }; });
let r = await page0();
const bill = await K('money(CAREER.data.roster.reduce((a,p)=>a+(p.wage||0),0))');
info('the SQUAD page: ' + JSON.stringify({ tabs: r.tabs, chip: r.chip, chips: r.chips, talks: r.talks, moods: r.moods, tags: r.tags.slice(0, 7), why: r.why.slice(0, 4), card: r.card }));
const sorted = r.moods.every((m, i) => !i || m >= r.moods[i - 1]);
ok(/SQUAD/.test(r.title) && r.tabs === 'Mood*,Contracts' && r.chipOn && r.chip === N + '/22 · ' + bill + '/WK' && new RegExp('^ALL ' + N + '\\*,UNHAPPY 2,ROOM \\d+\\.\\d$').test(r.chips) && r.talks === '2 talks left',
  'SQUAD (v353, layout A): Mood first, Contracts its second tab, nothing to answer on either (' + r.tabs + '); the chip ' + r.chip + '; ALL, UNHAPPY 2 (the unhappy and the man who wants out) and ROOM with the team\'s mood as chips (' + r.chips + '), ' + r.talks + ' at its top right');
ok(r.moods.length === N && sorted && r.ids.slice(0, 3).join() === [ID[0], ID[1], ID[2]].join() && r.ids[N - 1] === ID[3] && r.moods[0] === 3.2 && r.words.slice(0, 3).join() === 'UNHAPPY,UNHAPPY,UNSETTLED' && r.words[N - 1] === 'DELIGHTED',
  'a row a man (' + r.moods.length + '), the unhappiest first (' + r.moods.slice(0, 3).join(', ') + ' ... ' + r.moods[N - 1] + '), the mood\'s word beside it (' + r.words.slice(0, 3).join(', ') + ' ... ' + r.words[N - 1] + ')');
const capI = r.ids.indexOf(await K('CAREER.data.cap')), viceI = r.ids.indexOf(await K('CAREER.data.vice'));
ok(/leave/.test(r.why[0]) && r.text.every(t => !/WANTS OUT/.test(t)) && r.why.every(w => w.length > 0) && r.tags[capI] === 'C' && r.tags[viceI] === 'VC' && r.tags.filter(Boolean).length === 2,
  'why beside every name; the man who wants out says so there (' + r.why[0] + '); C and VC by the captain\'s and his vice\'s names, nobody else\'s');
ok(r.on.join() === String(ID[0]) && r.card && r.card.head === 'mind' && r.card.big === '3.2' && r.card.bigL === 'UNHAPPY' && / · wants out$/.test(r.card.sub) && !r.room && !r.full,
  'nobody picked yet: the first in the list is (his row lit), his card in short beside it -- ' + (r.card && r.card.big + ' ' + r.card.bigL + ', "' + r.card.sub + '"'));

// --- A MAN TAPPED: HIM IN SHORT, THEN HIS PERSONALITY ------------------------------------------------------------------------------
await page.click(`#bpBody .laRow[data-pid="${ID[1]}"]`); await page.waitForTimeout(200);
r = await page0();
const why1 = await K(`capFirst(mgWhy(CAREER.data,CAREER.data.roster.find(p=>p.id===${ID[1]})))`), xi1 = await K(`laInXI(CAREER.data,CAREER.data.roster.find(p=>p.id===${ID[1]}))`);
info('him in short: ' + JSON.stringify(r.card));
ok(r.on.join() === String(ID[1]) && r.card && r.card.big === '3.6' && r.card.bigL === 'UNHAPPY' && / · wants a word$/.test(r.card.sub) && r.card.wks === 'LAST 1 WEEK' && r.card.bars === '3.6' && r.card.why === why1
   && r.card.btns === 'TALK,' + (xi1 ? 'IN THE NINE#' : 'START HIM') && !r.full,
  'a man tapped: his row lit, him in short -- his mood big (' + r.card.big + ' ' + r.card.bigL + '), "' + r.card.sub.replace(/^\d+ · /, '') + '", his last weeks as bars (' + r.card.wks + ': ' + r.card.bars + '), WHY "' + r.card.why + '", ' + r.card.btns);
await page.click(`#bpBody .laRow[data-pid="${ID[1]}"]`); await page.waitForTimeout(150);
r = await page0();
ok(r.on.join() === String(ID[1]) && r.card && r.card.big === '3.6', 'tapped again, he stays picked (v353: it let him go)');
await page.click('#bpBody .laR .laHd[data-mside="mind"]'); await page.waitForTimeout(200);
const card = () => page.evaluate(() => { const B = document.getElementById('bpBody'), c = B.querySelector('.mgPaneR .mgCard'); return c ? { side: (c.querySelector('.mgSideT.on') || {}).textContent || '',
  sides: [...c.querySelectorAll('.mgSideT')].map(e => e.textContent || (e.dataset.mg === 'sqback' ? 'BACK' : '?')).join(','), talk: !!c.querySelector('[data-mg="talkopen"]'), cancel: !!c.querySelector('[data-mg="talkx"]'),
  opts: [...c.querySelectorAll('.tkPanel .tkOpt b')].map(e => e.textContent).join(','), grace: (c.querySelector('.tkHd em') || {}).textContent || '', said: (c.querySelector('.mindSaid') || {}).textContent || '',
  pill: ((B.querySelector('.laTop .laTalks') || {}).textContent || '') + ((B.querySelector('.laTop .laTalks.none')) ? '*' : ''), done: (c.querySelector('.mindDone') || {}).textContent || '', mood: (c.querySelector('.mindTalk .mgActL') || {}).textContent || '',
  name: (c.querySelector('.mgCardName') || {}).textContent || '', arm: !!c.querySelector('[data-mg="cap"]'), facts: c.querySelectorAll('.mgFact').length, room: !!B.querySelector('.sqRoom'), on: (B.querySelector('.laRows .laRow.on') || {}).dataset?.pid } : null; });
let c = await card();
info('his card: ' + JSON.stringify(c));
ok(c && /PERSONALITY/.test(c.side) && c.sides === 'BACK,RATINGS,PERSONALITY' && c.talk && /^UNHAPPY · /.test(c.mood) && c.arm && c.facts >= 10 && !c.room && +c.on === ID[1] && c.pill === '2 talks left',
  'a tap on the card\'s head: his full card on its PERSONALITY side (v285: ' + (c && c.sides) + ') -- ' + (c && c.mood) + ', TALK TO HIM, his character and the ARMBAND (' + (c && c.facts) + ' facts); his row still lit; ' + (c && c.pill) + ' over the list');
const m0 = await K(`CAREER.data.roster.find(p=>p.id===${ID[1]}).mor`);
await page.click('#bpBody .mgPaneR .mgCard [data-mg="talkopen"]'); await page.waitForTimeout(200);
c = await card();
ok(c && c.cancel && !c.talk && c.opts === 'COMFORT HIM,PRAISE HIM,CHALLENGE HIM,SET A TARGET,PROMISE GAMES,HIS FUTURE,MENTOR A KID,CAPTAIN’S WORD,REPRIMAND HIM,HINT AT THE LIST' && c.grace === 'FULL EFFECT' && c.facts === 0,
  'TALK TO HIM (v285; v286 ten): HOW TO PUT IT in his character\'s place, ' + (c && c.opts) + ', ' + (c && c.grace) + ', CANCEL where the button was');
await page.click('#bpBody [data-mg="talkx"]'); await page.waitForTimeout(150); c = await card();
ok(c && c.talk && !c.opts && c.facts >= 10 && c.pill === '2 talks left', 'CANCEL: his card as it was, no talk spent (' + (c && c.pill) + ')');
await page.click('#bpBody .mgPaneR .mgCard [data-mg="talkopen"]'); await page.waitForTimeout(150);
await page.click('#bpBody .tkOpt[data-k="comfort"]'); await page.waitForTimeout(250);
c = await card();
const m1 = await K(`CAREER.data.roster.find(p=>p.id===${ID[1]}).mor`);
await page.click('#bpBody .mgPaneR [data-mg="sqback"]'); await page.waitForTimeout(200);
r = await page0(); const i1 = r.ids.indexOf(ID[1]);
info('after a word: ' + JSON.stringify({ m0, m1, said: c && c.said, pill: c && c.pill, row: r.moods[i1], short: r.card }));
ok(c && c.talk && !c.opts && /Mood \+\d\.\d/.test(c.said) && c.pill === '1 talk left' && m1 > m0 && r.moods[i1] === Math.round(m1 * 10) / 10 && r.card && r.card.big === m1.toFixed(1) && !/wants a word/.test(r.card.sub) && r.on.join() === String(ID[1]),
  'COMFORT HIM, an unhappy man: his mood up (' + m0 + ' to ' + m1 + '), what he said on his card (' + (c && c.said) + '), ' + (c && c.pill) + '; BACK, him in short, his row and his card at his new mood and no longer waiting for a word ("' + (r.card && r.card.sub) + '")');
await page.click('#bpBody .laR [data-mg="talkopen"]'); await page.waitForTimeout(150); c = await card();
const g2 = c && c.grace, viaShort = c && c.cancel && /PERSONALITY/.test(c.side);
await page.click('#bpBody .tkOpt[data-k="comfort"]'); await page.waitForTimeout(250);
c = await card(); const m2 = await K(`CAREER.data.roster.find(p=>p.id===${ID[1]}).mor`);
const capBtn = await page.evaluate(() => (document.querySelector('#bpBody .mindTalk [data-mg="talkopen"]') || {}).textContent || '');
ok(viaShort && g2 === 'LAST TALK THIS WEEK · A QUARTER' && /a talk so soon: a quarter/.test(c.said) && m2 > m1 && m2 - m1 < m1 - m0 && c.pill === '0 talks left*' && capBtn === 'CAPTAIN’S WORD',
  'TALK on him in short: HOW TO PUT IT on his full card; him again the same week: ' + g2 + ' (' + m1 + ' to ' + m2 + '); then ' + (c && c.pill) + ', and on his card only the captain\'s word (v286: ' + capBtn + ', it costs no talk)');
await page.click('#bpBody .mgPaneR [data-mg="sqback"]'); await page.waitForTimeout(150); r = await page0();
ok(r.card && /^CAPTAIN’S WORD,/.test(r.card.btns) && /^No talks left this month \(the next in \d weeks?\): the captain can still have a word\.$/.test(r.card.talkWhy), 'none left: on him in short the captain\'s word in TALK\'s place (it costs no talk), why a tap on it ("' + (r.card && r.card.talkWhy) + '")');
await page.click('#bpBody .laR .laHd[data-mside="mind"]'); await page.waitForTimeout(150);
await K('CAREER.data.capWk=CAREER.data.weeks||0'); await K('paintBuilding()'); await page.waitForTimeout(150); c = await card();
ok(c && !c.talk && c.done === 'NO TALKS LEFT', 'the captain\'s had his word this week too: NO TALKS LEFT on his card');
await page.click('#bpBody .mgPaneR [data-mg="sqback"]'); await page.waitForTimeout(150); r = await page0();
ok(r.card && /^TALK#/.test(r.card.btns) && /^No talks left this month: the next in \d weeks?\.$/.test(r.card.talkWhy), 'and on him in short TALK greyed, why a tap on it ("' + (r.card && r.card.talkWhy) + '")');
await page.click('#bpBody .laR .laHd[data-mside="mind"]'); await page.waitForTimeout(150);
await K('delete CAREER.data.capWk');
await page.click('#bpBody .mgPaneR [data-mg="cap"]'); await page.waitForTimeout(200);
r = await page0(); c = await card(); const cap = await K('CAREER.data.cap');
ok(cap === ID[1] && r.tags[r.ids.indexOf(ID[1])] === 'C' && r.tags.filter(t => t === 'C').length === 1 && c && /\(C\)$/.test(c.name.trim()), 'C on his card: the armband is his (' + (c && c.name.trim()) + ', C by his name in the list and nobody else\'s)');

// --- START HIM (v353) ------------------------------------------------------------------------------------------------------------------
const bench = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.role!=='GK'&&!q.inj&&!laInXI(d,q)); return p?p.id:0; })()`);
if(!bench) ok(false, 'a man outside the nine to start');
else {
  const xi0 = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), p=d.roster.find(q=>q.id===${bench}), R=d.roster, C=lu.atk.filter(k=>R[k].role===p.role), w=(C.length?C:lu.atk).slice().sort((a,b)=>R[a].ovr-R[b].ovr)[0]; return { out:R[w].id, outName:surname(R[w].name), name:surname(p.name) }; })()`);
  await page.click(`#bpBody .laRow[data-pid="${bench}"]`); await page.waitForTimeout(150);
  await page.click('#bpBody .laR .laActs [data-mg="lastart"]'); await page.waitForTimeout(200);
  r = await page0();
  const st = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.id===${bench}), o=d.roster.find(q=>q.id===${xi0.out}); return { inXI:laInXI(d,p), outXI:laInXI(d,o), msg:MGUI.msg }; })()`);
  ok(st.inXI && !st.outXI && st.msg === xi0.name + ' starts, in ' + xi0.outName + '’s place.' && r.card && /IN THE NINE#$/.test(r.card.btns),
    'START HIM: a man outside the nine in, the weakest in his line out ("' + st.msg + '"); on his card IN THE NINE, greyed');
}

// --- THE DRESSING ROOM: beside the list when nobody's in it ----------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, R=d.roster; delete R[0].wantsOut; R[0].mor=4.2; R[1].mor=Math.max(R[1].mor,4.4); R[2].mor=4.6; for(const p of R) delete p.talkWk; d.tk=null; MGUI.talk=null; paintBuilding(); return 1; })()`);
await page.waitForTimeout(100);
await page.click('#bpBody .laTop .laChip[data-v="low"]'); await page.waitForTimeout(200);
r = await page0();
const room = await K(`(()=>{ const d=CAREER.data, R=d.roster; return { low:R.filter(p=>p.mor<5.5).length, un:R.filter(p=>p.mor<4).length, capName:surname(R.find(p=>p.id===d.cap).name).toUpperCase(), vcName:surname(R.find(p=>p.id===d.vice).name).toUpperCase(),
  words:['Delighted','Content','Settled','Unsettled','Unhappy'].map(w=>w.toUpperCase()+'='+R.filter(p=>morWord(p.mor??MOR0)===w).length).join(',') }; })()`);
const kv = Object.fromEntries(r.kv.map(x => x.split('=')));
info('the dressing room: ' + JSON.stringify({ chips: r.chips, none: r.none, kv: r.kv, grid: r.grid }));
ok(new RegExp('^ALL ' + N + ',UNHAPPY 0\\*,ROOM \\d+\\.\\d$').test(r.chips) && r.moods.length === 0 && r.none === 'NOBODY UNHAPPY' && r.room && !r.card,
  'UNHAPPY with nobody unhappy: the list says so (' + r.none + '), the dressing room beside it');
{ await page.click('#bpBody .laTop .laChip[data-v="room"]'); await page.waitForTimeout(200); const a = await page0(), tm = await K('(CAREER.data.tm??MOR0).toFixed(1)');
  const p1 = a.ids[0]; await page.click(`#bpBody .laRow[data-pid="${p1}"]`); await page.waitForTimeout(200); const b = await page0();
  ok(a.room && !a.card && a.moods.length === N && !a.on.length && a.chips.endsWith(',ROOM ' + tm + '*') && b.card && b.card.pid === p1 && !b.room && b.on.join() === String(p1) && /^ALL \d+\*/.test(b.chips),
    'ROOM (v353): the dressing room on the right, the whole squad on the left and nobody picked (' + a.chips + '); a man tapped there, him in short and the list ALL (' + b.chips + ')');
  await page.click('#bpBody .laTop .laChip[data-v="low"]'); await page.waitForTimeout(200); }
ok(kv['Mood'] === 'SETTLED 5.8' && /^[+-]?\d\.\d$/.test(kv['On the day']) && kv['Captain · vice'] === room.capName + ' · ' + room.vcName && kv['Want out'] === '0' && kv['To talk to'] === String(room.low)
   && r.grid === room.words && /^Tap a player in the list to see how he feels\./.test(r.hint),
  'the dressing room: ' + r.kv.join(', ') + '; ' + r.grid + ' -- the new captain on it; what to tap a hold on its head (v322): ' + r.hint);
await page.click('#bpBody .laTop .laChip[data-v="all"]'); await page.waitForTimeout(150);
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150);

// --- THE COUNT FOLLOWS THEM ------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const p of d.roster){ p.mor=Math.max(p.mor,5); delete p.wantsOut; } mgSave(d); renderHub(); return 1; })()`); await page.waitForTimeout(100);
b = await badge();
ok(b === '', 'nobody unhappy and nobody wanting out: nothing on SQUAD');

// --- HIS LAST WEEKS (v353): his mood kept each Monday, six at most; on him in short the last five and NOW -------------------------
// (and a man asking for a new deal, a red 1 on CONTRACTS)
const wk = await K(`(()=>{ const d=CAREER.data, p=d.roster[1]; for(let i=0;i<7;i++){ p.mor=3+i*0.5; mgWeekStart(d); } d.roster[4].cAsk={wage:mgRenewWage(d,d.roster[4]),wk:d.weeks||0};
  MGUI.noPile=true; pileHide(); mgSave(d); renderHub(); return { pid:p.id, mh:p.mh.slice(), now:Math.round((p.mor??MOR0)*10)/10, asking:d.roster.filter(q=>q.cAsk).length }; })()`);
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
await page.click(`#bpBody .laRow[data-pid="${wk.pid}"]`); await page.waitForTimeout(150);
r = await page0();
const wantBars = wk.mh.slice(-5).concat([wk.now]).map(v => v.toFixed(1)).join(',');
info('his last weeks: ' + JSON.stringify({ mh: wk.mh, now: wk.now, wks: r.card && r.card.wks, bars: r.card && r.card.bars, tabs: r.tabs }));
ok(wk.mh.length === 6 && r.card && r.card.wks === 'LAST 6 WEEKS' && r.card.bars === wantBars && r.tabs === 'Mood*,Contracts(' + wk.asking + ')',
  'seven Mondays on: his mood kept a week at a time, six at most; on him in short ' + (r.card && r.card.wks) + ' (' + (r.card && r.card.bars) + ', the last NOW); the men asking for a new deal a red ' + (r.tabs.match(/\((\d+)\)/) || [])[1] + ' on CONTRACTS');
await K(`(()=>{ delete CAREER.data.roster[4].cAsk; hideBldg(); return 1; })()`); await page.waitForTimeout(100);

// --- ON A PHONE ------------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, R=d.roster; R[0].mor=3.2; R[0].wantsOut=true; mgSave(d); renderHub(); return 1; })()`);
await page.setViewportSize({ width: 640, height: 360 }); await page.waitForTimeout(250);
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(250);
const fit = () => page.evaluate(() => { const B = document.getElementById('bpBody'), P = B.querySelector('.mgPaneR'), c = P && P.querySelector('.laCard, .mgCard'), R = c && c.getBoundingClientRect(), bad = [];
  if(!c) return ['no card'];
  const inner = document.querySelector('#bldgPanel .bpInner'), f = inner && inner.getBoundingClientRect(), pr = P.getBoundingClientRect();   // (v343: no footer; the page's own foot)
  for(const e of c.querySelectorAll('.sqKv, .sqMoods span, .mgFact, .mgBtn, .mgMini, .laHd, .laBox, .laWks, .laBtn')){ const r = e.getBoundingClientRect(); if(!r.width) continue;
    if(r.bottom > R.bottom + 1 || r.right > R.right + 1 || r.left < R.left - 1) bad.push((e.className || e.tagName) + ' "' + e.textContent.slice(0, 16) + '" out of the card by ' + Math.round(Math.max(r.bottom - R.bottom, r.right - R.right, R.left - r.left)) + 'px'); }
  if(c.classList.contains('laCard')){ if(R.bottom > pr.bottom + 1 || R.right > pr.right + 1) bad.push('the card out of its box'); if(f && pr.bottom > f.bottom + 1) bad.push('the box below the page');
    for(const e of c.querySelectorAll('.laBtn, .laBox > b, .laBox > i, .laBig > b, .laBars em')) if(e.scrollWidth > e.clientWidth + 1) bad.push('"' + e.textContent + '" cut'); }
  for(const e of c.querySelectorAll('.sqKv b, .sqMoods i')) if(e.scrollWidth > e.clientWidth + 1) bad.push('"' + e.textContent + '" cut');
  return bad; });
const f0 = await fit();
await page.click('#bpBody .laR .laHd[data-mside="mind"]'); await page.waitForTimeout(200);
const f1 = await fit(), side1 = await page.evaluate(() => (document.querySelector('#bpBody .mgPaneR .mgCard .mgSideT.on') || {}).textContent || '');
await K(`(()=>{ const d=CAREER.data, R=d.roster; R[0].mor=4.2; delete R[0].wantsOut; for(const p of R) p.mor=Math.max(p.mor,4); paintBuilding(); return 1; })()`);
await page.click('#bpBody .laTop .laChip[data-v="low"]'); await page.waitForTimeout(200);
const f2 = await fit(), room2 = await page.evaluate(() => !!document.querySelector('#bpBody .mgPaneR .sqRoom'));
info('640x360: ' + JSON.stringify({ short: f0, man: f1, side: side1, room: f2 }));
ok(!f0.length && !f1.length && /PERSONALITY/.test(side1), '640x360: a man in short and his PERSONALITY side each fit their box, nothing cut');
ok(room2 && !f2.length, '640x360: the dressing room fits its box, nothing cut' + (f2.length ? ' (' + f2.join('; ') + ')' : ''));

process.exitCode = rep.finish();
await browser.close();
