// FOOTBALL CLASSIC, THE SQUAD (v269): how your players feel, a page on the rail in STAFF's place (the coaches Training's
// fourth tab again). Its rail button counts the men who are unhappy or want to leave, said on it. The page: the dressing
// room's mood in its well, a badge for the unhappy and one for those who want out; a row a man, the unhappiest first,
// his mood's number, why under his name, C or VC and SPOKEN as tags (WANTS OUT when his why doesn't say it). Beside them,
// nobody picked, the dressing room: its mood, what it's worth on the day, the captain and his vice, how many at each mood,
// who wants out and who's waiting for a word. A man tapped: his card on its PERSONALITY side (v285: BACK, RATINGS and
// PERSONALITY over it) -- his mood and why, TALK TO HIM, his character, the ARMBAND. v285: PLAYER TALKS, two a month (TALKS
// n / 2 in the well): TALK TO HIM opens HOW TO PUT IT (v286: ten ways, see manager-talks.mjs); one picked and he's
// SPOKEN, the count down one; him again so soon, a quarter of the effect; none left, only the captain's word (it costs
// none), and once he's had it, NO TALKS LEFT. C on his card and the armband's his; tapped again, the dressing room
// back. And on a phone it all fits. On a copy the test can reach.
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
const badge = () => page.evaluate(() => { const g = document.querySelector('#careerHub [data-bldg="squad"] .bBadge'); return g && getComputedStyle(g).display !== 'none' && g.textContent ? g.textContent + '|' + g.title : ''; });
let b = await badge();
ok(b === '2|2 of your men are unhappy or want to leave', 'the rail: SQUAD counts the unhappy and those who want out, and says so (' + b + ')');

// --- THE PAGE, NOBODY PICKED ---------------------------------------------------------------------------------------------------
await page.click('#careerHub [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(200);
const page0 = () => page.evaluate(() => { const B = document.getElementById('bpBody'), rows = [...B.querySelectorAll('.sqMoodL .mgRow')];
  return { title: document.getElementById('bpTitle').textContent, tabs: [...document.querySelectorAll('#bpTabs .bpTab')].map(e => e.textContent + (e.classList.contains('on') ? '*' : '')).join(),
    head: (B.querySelector('.sqHead span') || {}).textContent || '', badges: [...B.querySelectorAll('.sqHead .tplBadge')].map(e => e.textContent).join(','),
    moods: rows.map(r => +r.querySelector('.ovr').textContent), ids: rows.map(r => +r.dataset.pid), tags: rows.map(r => [...r.querySelectorAll('.plSt')].map(e => e.textContent).join('+')),
    why: rows.map(r => (r.querySelector('.sub') || {}).textContent || ''),
    room: !!B.querySelector('.sqRoom'), kv: [...B.querySelectorAll('.sqRoom .sqKv')].map(e => e.querySelector('span').textContent + '=' + e.querySelector('b').textContent),
    grid: [...B.querySelectorAll('.sqRoom .sqMoods span')].map(e => e.querySelector('i').textContent + '=' + e.querySelector('b').textContent).join(','),
    hint: (B.querySelector('.sqRoom .tipQ') || { dataset: {} }).dataset.tip || '', pick0: !!B.querySelector('.sqRoom .mgPick0') }; });
let r = await page0();
info('the SQUAD page: ' + JSON.stringify({ head: r.head, badges: r.badges, moods: r.moods, tags: r.tags.slice(0, 4), why: r.why.slice(0, 4), kv: r.kv, grid: r.grid }));
const sorted = r.moods.every((m, i) => !i || m >= r.moods[i - 1]);
ok(/SQUAD/.test(r.title) && r.tabs === 'Mood*,Contracts' && /^DRESSING ROOM · SETTLED 5\.8$/.test(r.head.trim()) && r.badges === '2 UNHAPPY,1 WANTS OUT',
  'SQUAD: Mood first, Contracts its second tab (v274: Finances gone) -- ' + r.head.trim() + ', and a badge each for the unhappy and the man who wants out (' + r.badges + ')');
ok(r.moods.length === N && sorted && r.ids.slice(0, 3).join() === [ID[0], ID[1], ID[2]].join() && r.ids[N - 1] === ID[3] && r.moods[0] === 3.2,
  'a row a man (' + r.moods.length + '), the unhappiest first (' + r.moods.slice(0, 3).join(', ') + ' ... ' + r.moods[N - 1] + ')');
ok(/leave/.test(r.why[0]) && !/WANTS OUT/.test(r.tags[0]) && r.why.every(w => w.length > 0),
  'why under every name; the man who wants out says so there, so no WANTS OUT tag beside it (' + r.why[0] + ')');
const kv = Object.fromEntries(r.kv.map(x => x.split('=')));
ok(r.room && kv['Mood'] === 'SETTLED 5.8' && /^[+-]?\d\.\d$/.test(kv['On the day']) && / · /.test(kv['Captain · vice']) && kv['Want out'] === '1' && kv['To talk to'] === '3'
   && r.grid === 'DELIGHTED=1,CONTENT=0,SETTLED=' + (N - 4) + ',UNSETTLED=1,UNHAPPY=2' && /^Tap a player in the list to see how he feels\./.test(r.hint) && !r.pick0,
  'beside them, the dressing room: ' + r.kv.join(', ') + '; ' + r.grid + '; what to tap a hold on its head (v322; it was a line at its foot): ' + r.hint);

// --- A MAN TAPPED: HIS PERSONALITY -----------------------------------------------------------------------------------------------
await page.evaluate(id => document.querySelector(`#bpBody .sqMoodL .mgRow[data-pid="${id}"]`).click(), ID[1]); await page.waitForTimeout(200);
const card = () => page.evaluate(() => { const B = document.getElementById('bpBody'), c = B.querySelector('.mgPaneR .mgCard'); return c ? { side: (c.querySelector('.mgSideT.on') || {}).textContent || '',
  sides: [...c.querySelectorAll('.mgSideT')].map(e => e.textContent).join(','), talk: !!c.querySelector('[data-mg="talkopen"]'), cancel: !!c.querySelector('[data-mg="talkx"]'),
  opts: [...c.querySelectorAll('.tkPanel .tkOpt b')].map(e => e.textContent).join(','), grace: (c.querySelector('.tkHd em') || {}).textContent || '', said: (c.querySelector('.mindSaid') || {}).textContent || '',
  pill: ((B.querySelector('.sqHead .sqTalks') || {}).textContent || '') + ((B.querySelector('.sqHead .sqTalks.none')) ? '*' : ''), done: (c.querySelector('.mindDone') || {}).textContent || '', mood: (c.querySelector('.mindTalk .mgActL') || {}).textContent || '',
  arm: !!c.querySelector('[data-mg="cap"]'), facts: c.querySelectorAll('.mgFact').length, room: !!B.querySelector('.sqRoom'), on: (B.querySelector('.sqMoodL .mgRow.on') || {}).dataset?.pid } : null; });
let c = await card();
info('his card: ' + JSON.stringify(c));
ok(c && /PERSONALITY/.test(c.side) && c.sides === 'BACK,RATINGS,PERSONALITY' && c.talk && /^UNHAPPY · /.test(c.mood) && c.arm && c.facts >= 10 && !c.room && +c.on === ID[1] && c.pill === 'TALKS 2 / 2',
  'a man tapped: his card on its PERSONALITY side (v285: ' + (c && c.sides) + ') -- ' + (c && c.mood) + ', TALK TO HIM, his character and the ARMBAND (' + (c && c.facts) + ' facts); his row lit; ' + (c && c.pill) + ' in the well');
const m0 = await K(`CAREER.data.roster.find(p=>p.id===${ID[1]}).mor`);
await page.click('#bpBody [data-mg="talkopen"]'); await page.waitForTimeout(200);
c = await card();
ok(c && c.cancel && !c.talk && c.opts === 'COMFORT HIM,PRAISE HIM,CHALLENGE HIM,SET A TARGET,PROMISE GAMES,HIS FUTURE,MENTOR A KID,CAPTAIN’S WORD,REPRIMAND HIM,HINT AT THE LIST' && c.grace === 'FULL EFFECT' && c.facts === 0,
  'TALK TO HIM (v285; v286 ten): HOW TO PUT IT in his character\'s place, ' + (c && c.opts) + ', ' + (c && c.grace) + ', CANCEL where the button was');
await page.click('#bpBody [data-mg="talkx"]'); await page.waitForTimeout(150); c = await card();
ok(c && c.talk && !c.opts && c.facts >= 10 && c.pill === 'TALKS 2 / 2', 'CANCEL: his card as it was, no talk spent (' + (c && c.pill) + ')');
await page.click('#bpBody [data-mg="talkopen"]'); await page.waitForTimeout(150);
await page.click('#bpBody .tkOpt[data-k="comfort"]'); await page.waitForTimeout(250);
c = await card(); r = await page0();
const m1 = await K(`CAREER.data.roster.find(p=>p.id===${ID[1]}).mor`), i1 = r.ids.indexOf(ID[1]);
info('after a word: ' + JSON.stringify({ m0, m1, said: c && c.said, pill: c && c.pill, tags: r.tags[i1] }));
ok(c && c.talk && !c.opts && /Mood \+\d\.\d/.test(c.said) && c.pill === 'TALKS 1 / 2' && /SPOKEN/.test(r.tags[i1]) && m1 > m0,
  'COMFORT HIM, an unhappy man: his mood up (' + m0 + ' to ' + m1 + '), what he said on his card (' + (c && c.said) + '), ' + (c && c.pill) + ', SPOKEN on his row');
await page.click('#bpBody [data-mg="talkopen"]'); await page.waitForTimeout(150); c = await card();
const g2 = c && c.grace;
await page.click('#bpBody .tkOpt[data-k="comfort"]'); await page.waitForTimeout(250);
c = await card(); const m2 = await K(`CAREER.data.roster.find(p=>p.id===${ID[1]}).mor`);
const capBtn = await page.evaluate(() => (document.querySelector('#bpBody .mindTalk [data-mg="talkopen"]') || {}).textContent || '');
ok(g2 === 'LAST TALK THIS WEEK · A QUARTER' && /a talk so soon: a quarter/.test(c.said) && m2 > m1 && m2 - m1 < m1 - m0 && c.pill === 'TALKS 0 / 2*' && capBtn === 'CAPTAIN’S WORD',
  'him again the same week: ' + g2 + ' (' + m1 + ' to ' + m2 + '); then ' + (c && c.pill) + ', and on his card only the captain\'s word (v286: ' + capBtn + ', it costs no talk)');
await K('CAREER.data.capWk=CAREER.data.weeks||0'); await K('paintBuilding()'); await page.waitForTimeout(150); c = await card();
ok(c && !c.talk && c.done === 'NO TALKS LEFT', 'the captain\'s had his word this week too: NO TALKS LEFT on his card');
await K('delete CAREER.data.capWk');
await page.click('#bpBody .mgPaneR [data-mg="cap"]'); await page.waitForTimeout(200);
r = await page0(); const cap = await K('CAREER.data.cap');
ok(cap === ID[1] && /^C\b/.test(r.tags[r.ids.indexOf(ID[1])]), 'C on his card: the armband is his (C on his row)');
await page.evaluate(id => document.querySelector(`#bpBody .sqMoodL .mgRow[data-pid="${id}"]`).click(), ID[1]); await page.waitForTimeout(200);
r = await page0();
ok(r.room && /^[A-Z]+ · /.test(r.kv.find(x => /^Captain/.test(x)).split('=')[1]) && r.kv.find(x => /^Captain/.test(x)).split('=')[1].startsWith(await K(`surname(CAREER.data.roster.find(p=>p.id===${ID[1]}).name).toUpperCase()`)),
  'tapped again: the dressing room back, the new captain on it (' + r.kv.find(x => /^Captain/.test(x)) + ')');
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(150);

// --- THE COUNT FOLLOWS THEM ------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const p of d.roster){ p.mor=Math.max(p.mor,5); delete p.wantsOut; } mgSave(d); renderHub(); return 1; })()`); await page.waitForTimeout(100);
b = await badge();
ok(b === '', 'nobody unhappy and nobody wanting out: nothing on SQUAD');

// --- ON A PHONE ------------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data, R=d.roster; R[0].mor=3.2; R[0].wantsOut=true; mgSave(d); renderHub(); return 1; })()`);
await page.setViewportSize({ width: 640, height: 360 }); await page.waitForTimeout(250);
await page.click('#careerHub [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(250);
const fit = () => page.evaluate(() => { const B = document.getElementById('bpBody'), P = B.querySelector('.mgPaneR'), c = P && P.querySelector('.mgCard'), R = c && c.getBoundingClientRect(), bad = [];
  if(!c) return ['no card'];
  for(const e of c.querySelectorAll('.sqKv, .sqMoods span, .mgPick0, .mgFact, .mgBtn, .mgMini')){ const r = e.getBoundingClientRect(); if(!r.width) continue;
    if(r.bottom > R.bottom + 1 || r.right > R.right + 1 || r.left < R.left - 1) bad.push((e.className || e.tagName) + ' out of the card'); }
  for(const e of c.querySelectorAll('.sqKv b, .sqMoods i')) if(e.scrollWidth > e.clientWidth + 1) bad.push('"' + e.textContent + '" cut');
  const inner = document.querySelector('#bldgPanel .bpInner'), f = inner && inner.getBoundingClientRect();   // (v343: no footer; the page's own foot)
  const low = c.querySelector('.mgPick0'), rg = document.createRange(); if(low){ rg.selectNodeContents(low); if(f && rg.getBoundingClientRect().bottom > f.bottom + 1) bad.push('the hint\'s words below the page'); }
  return bad; });
let f0 = await fit();
await page.click('#bpBody .sqMoodL .mgRow >> nth=0'); await page.waitForTimeout(200);
let f1 = await fit();
info('640x360: ' + JSON.stringify({ room: f0, man: f1 }));
ok(!f0.length && !f1.length, '640x360: the dressing room and a man\'s PERSONALITY side both fit their box, nothing cut');

process.exitCode = rep.finish();
await browser.close();
