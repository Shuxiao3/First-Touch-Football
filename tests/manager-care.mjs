// FOOTBALL CLASSIC, LOOKING AFTER THEM AND THE CLUB'S WORTH (v366): the Squad's and the Clubhouse's A7 pages by real taps.
// MOOD: the dressing room beside the list till a man's tapped -- its mood, how many are where, who lifts it and who drags
// it, and four things to do for everyone (each waits its weeks, a meal and a win bonus ask first); a man's card, his six:
// TALK, HIS ROLE, BONUS, TIME OFF, PAIR UP, TRAINING, each a short list, CANCEL and back; one done moves his mood, says so
// and waits its weeks; a role changes what he expects; a week at home, he's out of the side till it's up and nobody calls
// him hurt; the same man looked after again and again takes less from it. CONTRACTS: the wage bill, a man's six boxes,
// RENEW (the wage and the length), CUT asks on the card, LIST and DELIST free till a game's been played with him listed.
// CLUB: four tiles; one tapped opens over them all, BACK folds it in; the club's value is the men's and a season's income
// and a signing shows in what moved it. BUILDING: a row a clubhouse, the next one ringed, its cost on the row and the button.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-care-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep, errs = []; page.on('pageerror', e => errs.push(String(e)));
const K = s => page.evaluate(s => window.__K.ev(s), s), T = s => page.locator(s).first().click();
const face = (k, i) => K(`(()=>{ MGUI.sw=MGUI.sw||{}; MGUI.sw['${k}']=${i}; paintBuilding(true); return 1; })()`);   // (v401: the card's page i, as a swipe would bring it)
const txt = s => page.evaluate(s => { const e = document.querySelector('#bpBody ' + s); return e ? e.textContent : ''; }, s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Page Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); window.__pwOff=true; d.offers=[]; d.bids=[]; d.spOff=[]; d.budget=500000;
  for(const p of d.roster){ delete p.cAsk; delete p.inj; delete p.wantsOut; p.mor=6.5; p.pers=Object.assign({},p.pers); } const R=d.roster; R[0].mor=3.2; R[1].mor=4.6; R[2].mor=5.2; d.cap=R[5].id; d.vice=R[6].id; mgSave(d); renderHub(); return 1; })()`);

// --- THE DRESSING ROOM -----------------------------------------------------------------------------------------------------------
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
const room = await page.evaluate(() => { const C = document.querySelector('#bpBody .laR .laCard'); return { name: C.querySelector('.a7Nm b').textContent, bar: [...C.querySelectorAll('.m7D span')].map(e => parseInt(e.textContent)), tiles: [...C.querySelectorAll('.m7Bg b')].map(e => e.textContent).join(), rows: document.querySelectorAll('#bpBody .laL .laRow').length, on: document.querySelectorAll('#bpBody .laL .laRow.on').length }; });
ok(room.name === 'Dressing room' && room.on === 0 && room.bar.reduce((a, b) => a + b, 0) === room.rows && room.tiles === 'TEAM TALK,MEAL,DAY OFF,WIN BONUS,CAPTAINS', 'the room beside the list, nobody picked: every man in its bar, five things to do (' + JSON.stringify(room) + ')');
const tm0 = await K('CAREER.data.roster.reduce((a,p)=>a+p.mor,0)');
await face('sqR', 1); await T('#bpBody [data-mg="team"][data-k="talk"]'); await page.waitForTimeout(80);
const tm1 = await K('CAREER.data.roster.reduce((a,p)=>a+p.mor,0)');
ok(tm1 > tm0 && await page.evaluate(() => document.querySelector('#bpBody [data-mg="team"][data-k="talk"]').disabled), 'a team talk lifts them, then waits its weeks (' + tm0.toFixed(1) + ' to ' + tm1.toFixed(1) + ')');
const b0 = await K('CAREER.data.budget');
await T('#bpBody [data-mg="team"][data-k="meal"]'); await page.waitForTimeout(120);
const asked = await page.evaluate(() => { const m = [...document.querySelectorAll('.on .cfBtns button, #confirmModal button')].filter(b => b.offsetParent); return m.map(b => b.textContent.trim()); });
ok(await K('CAREER.data.budget') === b0 && asked.length >= 2, 'a meal asks first, nothing paid yet (' + asked.join(' | ') + ')');
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && /pay for it/i.test(b.textContent)); b && b.click(); }); await page.waitForTimeout(150);
ok(await K('CAREER.data.budget') < b0, 'said yes, it is paid (' + (b0 - await K('CAREER.data.budget')) + ')');

// --- A MAN, HIS SIX ---------------------------------------------------------------------------------------------------------------
const ID0 = await K('CAREER.data.roster.slice().sort((a,b)=>a.mor-b.mor)[0].id'), mor = () => K(`CAREER.data.roster.find(p=>p.id===${ID0}).mor`);
await T(`#bpBody .laRow[data-pid="${ID0}"]`); await page.waitForTimeout(80);
ok((await page.locator('#bpBody .m7Bg').count()) === 4 && (await page.locator('#bpBody .m7Ro').count()) === 4 && (await page.locator('#bpBody .m7Tk').count()) === 1 && await txt('.a7Nm b') !== 'Dressing room', 'a man tapped: his card, four roles, four things to do and TALK');
await face('sqM', 2);
for(const k of ['talk', 'bonus', 'off', 'pair', 'work']){
  const no = await page.evaluate(k => document.querySelector(`#bpBody [data-k="sqSub"][data-v="${k}"]`).disabled, k); if(no){ ok(false, k + ' can be opened'); continue; }
  await T(`#bpBody [data-k="sqSub"][data-v="${k}"]`); await page.waitForTimeout(50);
  const n = await page.locator('#bpBody .m7O').count(), fit = await page.evaluate(() => [...document.querySelectorAll('#bpBody .m7O b')].every(b => b.textContent.trim().length > 2));
  ok(n >= 3 && fit, k + ': its list, ' + n + ' to choose from'); await T('#bpBody .m7X'); await page.waitForTimeout(40);
  ok((await page.locator('#bpBody .m7Bg').count()) === 4, k + ': CANCEL goes back to him'); }
await K(`(()=>{ const d=CAREER.data, p=d.roster.find(p=>p.id===${ID0}); p.sqr={k:'back',w:d.weeks||0,n:0,s:0}; paintBuilding(true); return 1; })()`); await face('sqM', 1);
const m0 = await mor(), lit0 = await txt('.m7Ro.on b'); await T('#bpBody .m7Ro[data-v="key"]'); await page.waitForTimeout(80); const m1 = await mor();
ok(m1 > m0 && /mood \+/.test(await txt('.m7Say')) && lit0 === 'Back-up' && await txt('.m7Ro.on b') === 'Key man' && await page.evaluate(() => [...document.querySelectorAll('#bpBody .m7Ro:not(.on)')].every(b => b.disabled)), 'told he is a key man: happier, said so, his role lit, and the others wait (' + m0.toFixed(1) + ' to ' + m1.toFixed(1) + ', ' + await txt('.m7Say') + ')');
ok(await K(`(()=>{ const d=CAREER.data, p=d.roster.find(p=>p.id===${ID0}); return ROLE_MIN[roleOf(d,p)]>=0.7; })()`), 'and he expects to play');
await face('sqM', 2);
await T('#bpBody .m7Bg[data-v="off"]'); await T('#bpBody .m7O[data-v="home"]'); await page.waitForTimeout(80);
const home = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(p=>p.id===${ID0}); return [p.inj&&p.inj.k, hurtNow(p), mgStarters(d).includes(p)]; })()`);
ok(home[0] === 'home' && home[1] === false, 'a week at home: away, not hurt (' + home + ')');
const back = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(p=>p.id===${ID0}); for(let i=0;i<3&&p.inj;i++) injHeal(d,3); return [!!p.inj, p.injB==null]; })()`).catch(e => String(e));
ok(back[0] === false && back[1] === true, 'and back after it, not coming back from an injury (' + back + ')');
// the same man again and again: each does less
const fade = await K(`(()=>{ const d=CAREER.data, p=d.roster[3]; const out=[]; for(const k of ['role','bonus','off','work']){ const o=careOpts(d,p,k).filter(x=>!x.why&&x.f>0).sort((a,b)=>b.f-a.f)[0]; out.push([careFade(d,p),o&&o.f]); if(o) careDo(d,p,k,o.id); } delete p.inj; return out; })()`);
ok(fade.every((x, i) => !i || x[0] <= fade[i - 1][0]) && fade[3][0] < fade[0][0], 'each thing done for him lately makes the next do less (' + fade.map(x => x[0]).join(' ') + ')');
// who gets on with whom: both ways the same, a few of each, and pairing two who clash brings them round
const rel = await K(`(()=>{ const d=CAREER.data, R=d.roster; let same=1, up=0, dn=0; for(const a of R) for(const b of R) if(a!==b){ const x=relOf(d,a,b); if(x!==relOf(d,b,a)) same=0; if(x>0) up++; if(x<0) dn++; } return [same,up/R.length,dn/R.length]; })()`);
ok(rel[0] === 1 && rel[1] > 0 && rel[1] < 5 && rel[2] < 4, 'who gets on with whom: the same both ways, a few each (' + rel.map(x => +x.toFixed(2)) + ')');
await T('#bpBody .a7Back'); await page.waitForTimeout(50); ok(await txt('.a7Nm b') === 'Dressing room', 'BACK: the room again');

// --- CONTRACTS ---------------------------------------------------------------------------------------------------------------------
await page.locator('#bpTabs .bpTab', { hasText: 'CONTRACTS' }).click(); await page.waitForTimeout(100);
const bill = await page.evaluate(() => ({ top: document.querySelector('#bpBody .a7Top b').textContent, pip: document.querySelectorAll('#bpBody .m7Pip .on').length, wage: document.querySelector('#bpBody .laCard .a7Sec span').textContent }));
ok(bill.pip === room.rows && bill.wage === await K('money(wageBill(CAREER.data))'), 'the wage bill beside the list: a pip a man, the week’s wages (' + JSON.stringify(bill) + ')');
const ID1 = await K('CAREER.data.roster.find(p=>!p.loan&&!mgNoSale(p)&&CAREER.data.cap!==p.id&&CAREER.data.vice!==p.id&&p.role!=="GK").id');
await K('(CAREER.data.lv.market=1, paintBuilding(true), 1)'); await page.locator(`#bpBody .laRow[data-pid="${ID1}"]`).scrollIntoViewIfNeeded(); await T(`#bpBody .laRow[data-pid="${ID1}"]`); await page.waitForTimeout(80);
ok((await page.locator('#bpBody .laR .laBox').count()) === 6 && (await page.evaluate(() => [...document.querySelectorAll('#bpBody .laActs .laBtn')].map(b => b.textContent).join())) === 'RENEW,CUT,LIST', 'his card: six boxes, RENEW, CUT and LIST');
const m2 = await K(`CAREER.data.roster.find(p=>p.id===${ID1}).mor`); await T('#bpBody [data-mg="list"]'); await page.waitForTimeout(80);
ok(await K(`CAREER.data.roster.find(p=>p.id===${ID1}).mor`) === m2 && /TRANSFER MARKET/.test(await txt('.m7L')), 'listed: said so, and he doesn’t mind yet');
await T('#bpBody [data-mg="unlist"]'); await page.waitForTimeout(60); await K('(listBite(CAREER.data),1)');
ok(await K(`CAREER.data.roster.find(p=>p.id===${ID1}).mor`) === m2, 'delisted before a game: nothing lost');
await T('#bpBody [data-mg="list"]'); await K('(listBite(CAREER.data),1)'); const m3 = await K(`CAREER.data.roster.find(p=>p.id===${ID1}).mor`);
ok(m3 < m2, 'still listed once a game’s been played: he minds (' + m2 + ' to ' + m3 + ')'); await K(`(delete CAREER.data.listed[${ID1}], paintBuilding(true), 1)`);
await T('#bpBody .laBtn.pri'); await page.waitForTimeout(60); ok((await page.locator('#bpBody .m7St').count()) === 2, 'RENEW: a wage and a length');
const w0 = await txt('.m7St strong'); await T('#bpBody [data-mg="ofr"][data-dir="-1"]'); await page.waitForTimeout(50); ok(await txt('.m7St strong') !== w0, 'the wage steps down (' + w0 + ' to ' + await txt('.m7St strong') + ')');
await page.locator('#bpBody .laActs .laBtn', { hasText: 'CANCEL' }).click(); await page.waitForTimeout(50);
const n0 = await K('CAREER.data.roster.length'); await page.locator('#bpBody .laActs .laBtn', { hasText: 'CUT' }).click(); await page.waitForTimeout(60);
ok(/^Cut /.test(await txt('.m7Q')) && await K('CAREER.data.roster.length') === n0, 'CUT asks on the card');
await page.locator('#bpBody .laActs .laBtn', { hasText: 'CUT HIM' }).click(); await page.waitForTimeout(80); ok(await K('CAREER.data.roster.length') === n0 - 1 && await txt('.a7Top b') === String(n0 - 1), 'CUT HIM: gone, and the bill is one fewer');

// --- THE CLUB ----------------------------------------------------------------------------------------------------------------------
await K("(hideBldg(), curTab.club='Club', openBuilding('club'), 1)"); await page.waitForTimeout(150);
const tiles = await page.evaluate(() => [...document.querySelectorAll('#bpBody .clTl')].map(t => t.querySelector('.clTH b').textContent));
ok(tiles.join() === 'CLUB VALUE,FANS,LOYALTY,GLOBAL PRESENCE', 'the club: four tiles (' + tiles + ')');
const val = await K('(()=>{ const N=cvNow(CAREER.data); return [N.v,N.P,CAREER.data.roster.filter(p=>!p.loan).reduce((a,p)=>a+mgValue(CAREER.data,p),0),N.I]; })()');
ok(val[1] === val[2] && Math.abs(val[0] - val[1] - val[3]) < 1 && val[3] > 0, 'its value: every man’s and a season’s income (' + val.map(Math.round) + ')');
const boxOf = s => page.evaluate(s => { const r = document.querySelector('#bpBody ' + s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); }, s);
const area = await boxOf('.clTs'), small = await boxOf('.clTl[data-v="p"]'); await T('#bpBody .clTl[data-v="p"]');
const early = await boxOf('.clBig'); await page.waitForTimeout(700); const full = await boxOf('.clBig');
ok(full.join() === area.join() && early[2] <= full[2], 'one tapped opens over all four (' + small + ' to ' + full + ', on its way ' + early + ')');
const rgs = await page.evaluate(() => [...document.querySelectorAll('#bpBody .clRg button')].map(b => b.textContent).join()); ok(rgs === 'MONTH,6 MONTHS,SEASON,5 SEASONS', 'over a month, six, the season or five');
await page.locator('#bpBody .clRg button', { hasText: '5 SEASONS' }).click(); await page.waitForTimeout(60); ok(await page.evaluate(() => document.querySelector('#bpBody .clRg .on').textContent) === '5 SEASONS', 'another stretch picked');
await T('#bpBody .clBH .a7Back'); await page.waitForTimeout(700); ok((await page.locator('#bpBody .clRg').count()) === 0 && await page.evaluate(() => { const b = document.querySelector('#bpBody .clBig'); return !b || getComputedStyle(b).opacity === '0'; }), 'BACK folds it into its tile');
await K(`(()=>{ const d=CAREER.data, f=(d.world.free||[]).slice().sort((a,b)=>mgValue(d,b)-mgValue(d,a))[0]; /* (one worth something: v391's first free man can be worth too little to show) */ const p=f||Object.values(d.world.clubs||{})[0].players[0]; const q=JSON.parse(JSON.stringify(p)); q.id=d.world.nextId++; q.name='Rory Vance'; q.until=d.season+3; d.roster.push(q); paintBuilding(true); return 1; })()`);
await T('#bpBody .clTl[data-v="v"]'); await page.waitForTimeout(400); const kinds = await txt('.clRs'); await page.locator('#bpBody .clRg button', { hasText: /^MONTH$/ }).click(); await page.waitForTimeout(60);
ok(/Signings/.test(kinds) && /Vance signed/.test(await txt('.clRs')) && /Players/.test(await txt('.clMk')), 'a signing moves the club’s value, and says so');

// --- THE BUILDING ------------------------------------------------------------------------------------------------------------------
await page.locator('#bpTabs .bpTab', { hasText: 'BUILDING' }).click(); await page.waitForTimeout(100);
const bd = await page.evaluate(() => ({ rows: [...document.querySelectorAll('#bpBody .bdR')].map(r => r.className.replace(/bdR |ln|ok| /g, '')), cost: (document.querySelector('#bpBody .bdR.next strong') || {}).textContent, box: (document.querySelector('#bpBody .bdC .laBox b') || {}).textContent, opens: document.querySelectorAll('#bpBody .bdO > div').length, act: document.querySelector('#bpBody .bdC .laBtn').textContent }));
ok(bd.rows.length === 4 && bd.rows.filter(x => /next/.test(x)).length === 1 && !bd.box && bd.opens >= 3 && bd.act === 'UPGRADE · ' + bd.cost, 'the building: four, the next one ringed, its cost on its row and the button, no boxes of what it costs and what you have (v399) (' + JSON.stringify(bd) + ')');
await page.locator('#bpBody .bdR').last().click(); await page.waitForTimeout(60); ok(/^REQUIRES LEVEL \d$/.test(await txt('.bdC .laBtn')), 'the last one says what comes first (' + await txt('.bdC .laBtn') + ')');

// --- A SEASON WITH ALL OF IT ON -----------------------------------------------------------------------------------------------------
const run = await K(`(()=>{ hideBldg(); const d=CAREER.data; let n=0; const s=d.season; while(d.season===s&&n++<120){ if(n%3===0) for(const p of d.roster.slice(0,6)) for(const k of ['role','bonus','off','pair','work']){ const o=careOpts(d,p,k).filter(x=>!x.why)[n%3]; if(o){ careDo(d,p,k,o.id); break; } } if(n%4===0) for(const k of ['talk','meal','off','win']) if(!teamWhy(d,k)){ teamDo(d,k); break; }
    const g=mgNextGame(d); if(g&&d.phase!=='pre') mgPlayGame(d); if(d.phase==='review') break; mgForward(d); }
  const M=d.roster.map(p=>p.mor??MOR0); return {phase:d.phase, wk:d.wkN, bad:d.roster.filter(p=>!(p.mor>=1&&p.mor<=10)||!isFinite(p.mor)||!isFinite(p.ovr)).length, mean:M.reduce((a,b)=>a+b,0)/M.length, cv:d.cv.p.length, ev:d.cv.e.length, save:JSON.stringify(d).length}; })()`);
ok(run.bad === 0 && run.cv > 10 && run.mean > 3 && run.mean < 9, 'a season with everything used: moods sound, the club’s value on the record (' + JSON.stringify(run) + ')');
for(const t of ['squad:Mood', 'squad:Contracts', 'club:Club', 'club:Building', 'club:Records', 'stadium:Ground', 'stadium:Tickets', 'stadium:Sponsors']){ const [b, x] = t.split(':'); await K(`(hideBldg(), curTab['${b}']='${x}', openBuilding('${b}'), 1)`); await page.waitForTimeout(60); }
ok(errs.length === 0, 'no errors on the way (' + errs.slice(0, 2).join(' | ') + ')');
process.exitCode = rep.finish();
await browser.close();
