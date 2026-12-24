// FOOTBALL CLASSIC, THE HUB'S MENU (v261): MENU opens a pop-out list under it, in the templates' look -- NEXT DAY,
// (v352) NEWS and FIXTURES, CASH SHOP, BACK TO MAIN MENU and BACK -- with the hub still there behind it. NEXT DAY does what the day's button
// does on a Monday (on to the next week in pre-season); on a matchday's morning it waits for the game. THE CASH SHOP
// puts money straight into this career (for trying things out): each sum on the money, in the save, on the hub and on
// the week's money as its own line. BACK goes back to the list, and the list's BACK (or a tap off the box, or Escape)
// back to the hub; BACK TO MAIN MENU to the start menu, as MENU did before. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-menu-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.setViewportSize({ width: 852, height: 393 });
await page.emulateMedia({ reducedMotion: 'reduce' });   // (the day's end plays no scene: straight on)
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Menu Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); window.__pwOff=true; d.budget=250000; mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(200);

const menu = () => page.evaluate(() => { const ov = document.getElementById('hubMenu'), card = ov && ov.querySelector('.hmCard'), r = e => { const x = e.getBoundingClientRect(); return { l: x.left, t: x.top, r: x.right, b: x.bottom }; };
  const btn = document.querySelector('#careerHub [data-hub="menu"]');
  return { on: !!ov && ov.classList.contains('on'), hub: document.getElementById('careerHub').classList.contains('show'), page: document.getElementById('bldgPanel').classList.contains('show'),
    bar: document.getElementById('careerHub').classList.contains('barUp'), title: document.getElementById('bpTitle').textContent, card: card && ov.classList.contains('on') ? r(card) : null, menuBtn: btn ? r(btn) : null,
    well: card ? (card.querySelector('.tplWell') || {}).textContent || '' : '', btns: card ? [...card.querySelectorAll('.tplBtn')].map(b => ({ t: b.textContent.trim(), k: b.dataset.hm, off: b.classList.contains('off'), pri: b.classList.contains('pri') })) : [] }; });

// --- MENU: the list, under MENU, the hub behind it ------------------------------------------------------------------------------
await page.click('#careerHub [data-hub="menu"]'); await page.waitForTimeout(150);
let M = await menu();
info('the list: ' + M.btns.map(b => b.t + (b.off ? ' (off)' : '')).join(' | ') + ' -- the well: ' + M.well);
ok(M.on && M.hub, 'MENU opens a pop-out over the hub, the hub still there behind it');
ok(M.btns.map(b => b.k).join(',') === 'next,news,fixtures,shop,main,back' && /^NEXT DAY/.test(M.btns[0].t) && /^NEWS/.test(M.btns[1].t) && M.btns[2].t === 'FIXTURES' && M.btns[3].t === 'CASH SHOP' && M.btns[4].t === 'BACK TO MAIN MENU' && M.btns[5].t === 'BACK' && M.btns[5].pri,
   'six choices, in order: NEXT DAY, NEWS, FIXTURES (v352: off the hub), CASH SHOP, BACK TO MAIN MENU, and BACK (lit)');
ok(M.card && M.menuBtn && M.card.t >= M.menuBtn.b && M.card.t - M.menuBtn.b <= 10 && Math.abs(M.card.r - M.menuBtn.r) <= 1 && M.card.b <= 393,
   'the box pops out just under MENU, its right edge on MENU\'s, on the screen (' + JSON.stringify(M.card) + ')');
ok(/MENU/.test(M.well) && /MON 24 AUG/.test(M.well), 'its well says MENU and the day (' + M.well + ')');
await page.click('#hubMenu [data-hm="back"]'); await page.waitForTimeout(100);
M = await menu(); ok(!M.on && M.hub, 'BACK: the box goes, the hub as it was');
await page.click('#careerHub [data-hub="menu"]'); await page.waitForTimeout(100);
await page.mouse.click(40, 380); await page.waitForTimeout(100);
M = await menu(); ok(!M.on && M.hub, 'a tap off the box is BACK too');
await page.click('#careerHub [data-hub="menu"]'); await page.waitForTimeout(100);
await page.keyboard.press('Escape'); await page.waitForTimeout(100);
M = await menu(); ok(!M.on && M.hub, 'and Escape');

// --- NEWS and FIXTURES (v352: the hub's boxes gone, they're in the list) -------------------------------------------------------
await page.click('#careerHub [data-hub="menu"]'); await page.waitForTimeout(100);
await page.click('#hubMenu [data-hm="news"]'); await page.waitForTimeout(150);
M = await menu(); ok(!M.on && M.page && /NEWS/.test(M.title) && !M.bar, 'NEWS: the box goes and the news is up, with no career bar over it (' + M.title + ')');
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(100);
await page.click('#careerHub [data-hub="menu"]'); await page.waitForTimeout(100);
await page.click('#hubMenu [data-hm="fixtures"]'); await page.waitForTimeout(150);
M = await menu(); const fxTab = await K(`(document.querySelector('#bpTabs .bpTab.on')||{}).textContent||''`);
ok(!M.on && M.page && /FIXTURES/.test(M.title) && fxTab === 'Fixtures' && !M.bar, 'FIXTURES: the fixtures, on their Fixtures tab (' + M.title + ' / ' + fxTab + ')');
await page.click('#bldgPanel .bpTopBack'); await page.waitForTimeout(100);
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(100);
await page.click('#careerHub [data-hub="menu"]'); await page.waitForTimeout(100);
M = await menu(); ok(M.on && M.page && M.bar && M.card && M.menuBtn && M.card.t >= M.menuBtn.b && Math.abs(M.card.r - M.menuBtn.r) <= 1, 'on the Squad page (the career bar over it) MENU opens the same box under it');
await page.click('#hubMenu [data-hm="back"]'); await page.waitForTimeout(100);
M = await menu(); ok(!M.on && M.page && M.bar, 'and BACK leaves the page as it was');

// --- NEXT DAY ------------------------------------------------------------------------------------------------------------------
const wk0 = await K(`(()=>{ const d=CAREER.data; return {phase:d.phase, day:d.day, wday:d.wday||'mon', dow:dowOf(d), weeks:d.weeks||0}; })()`);   // (v352: from the Squad page, still open)
await page.click('#careerHub [data-hub="menu"]'); await page.waitForTimeout(100);
await page.click('#hubMenu [data-hm="next"]'); await page.waitForTimeout(400);
const wk1 = await K(`(()=>{ const d=CAREER.data; return {phase:d.phase, day:d.day, wday:d.wday||'mon', dow:dowOf(d), weeks:d.weeks||0}; })()`);
M = await menu();
info('NEXT DAY in pre-season: ' + JSON.stringify(wk0) + ' -> ' + JSON.stringify(wk1));
ok(wk0.phase === 'summer' && wk1.phase === 'summer' && wk1.day === wk0.day && wk1.weeks === wk0.weeks && wk1.dow === (wk0.dow || 0) + 1 && wk1.wday === 'mon' && !M.on && M.hub && !M.page && !M.bar,
   'NEXT DAY in pre-season (from a page): the Tuesday, as the day\'s button has it, the box and the page gone');
const md = await K(`(()=>{ const d=CAREER.data; MGUI.noPile=true; while(d.phase==='summer') mgNextWeek(d); mgForward(d); pileHide(); mgSave(d); renderHub(); return {phase:d.phase, wday:d.wday, md:d.md}; })()`);
await page.waitForTimeout(150);
await page.click('#careerHub [data-hub="menu"]'); await page.waitForTimeout(100);
M = await menu();
info('on a matchday (' + JSON.stringify(md) + '): ' + M.btns[0].t);
ok(md.phase === 'league' && (md.wday === 'sat' || md.wday === 'wed') && M.btns[0].off && /AFTER TODAY.S MATCH/.test(M.btns[0].t), 'on a matchday\'s morning NEXT DAY waits for the game: off, AFTER TODAY\'S MATCH');
await page.click('#hubMenu [data-hm="next"]'); await page.waitForTimeout(150);
const md2 = await K(`(()=>{ const d=CAREER.data; return {phase:d.phase, wday:d.wday, md:d.md}; })()`);
M = await menu();
ok(JSON.stringify(md2) === JSON.stringify(md) && M.on, 'and a tap on it moves nothing on, the box still up');

// --- THE CASH SHOP -------------------------------------------------------------------------------------------------------------
await page.click('#hubMenu [data-hm="shop"]'); await page.waitForTimeout(100);
const b0 = await K('Math.round(CAREER.data.budget)'), shop0 = await K('ldgCur(CAREER.data).L.shop||0');
M = await menu();
const sums = M.btns.filter(b => b.k === 'add').map(b => b.t);
info('the cash shop: ' + M.well + ' -- ' + sums.join(' '));
ok(/CASH SHOP/.test(M.well) && M.well.includes(await K('money(Math.round(CAREER.data.budget))')), 'CASH SHOP: its well, and the club\'s money in it');
ok(sums.join(' ') === '+$100,000 +$1,000,000 +$10,000,000 +$100,000,000' && M.btns.some(b => b.k === 'list' && b.t === 'BACK'), 'four sums, $100,000 to $100,000,000, and BACK');
await page.click('#hubMenu [data-hm="add"][data-v="1000000"]'); await page.waitForTimeout(150);
const r1 = await K(`(()=>{ const d=CAREER.data, s=readSave(CAREER.key); return { budget:Math.round(d.budget), saved:Math.round(s.budget), shop:ldgCur(d).L.shop, well:(document.querySelector('#hubMenu .tplWell')||{}).textContent||'',
  funds:document.getElementById('chBudget').textContent }; })()`);   // (v352: the funds coin in the top bar)
info('after +$1,000,000: ' + JSON.stringify(r1));
ok(r1.budget === b0 + 1000000 && r1.saved === r1.budget, '+$1,000,000: on the club\'s money, and in the save');
ok(r1.well.includes(await K('money(Math.round(CAREER.data.budget))')) && r1.funds.includes(await K('money(Math.round(CAREER.data.budget))')), 'the well and the hub\'s overview behind say the new money');
ok(r1.shop === shop0 + 1000000, 'the week\'s money has it as its own line, the cash shop\'s (+$1,000,000)');
await page.click('#hubMenu [data-hm="add"][data-v="100000"]'); await page.waitForTimeout(80);
await page.click('#hubMenu [data-hm="add"][data-v="100000"]'); await page.waitForTimeout(120);
const r2 = await K(`(()=>{ const d=CAREER.data; return { budget:Math.round(d.budget), shop:ldgCur(d).L.shop }; })()`);
ok(r2.budget === b0 + 1200000 && r2.shop === shop0 + 1200000, 'and +$100,000 twice: $200,000 more, each time (' + r2.budget + ')');
await page.click('#hubMenu [data-hm="list"]'); await page.waitForTimeout(100);
M = await menu(); ok(M.on && M.btns.map(b => b.k).join(',') === 'next,news,fixtures,shop,main,back', 'BACK in the shop: the list again');

// --- BACK TO MAIN MENU ---------------------------------------------------------------------------------------------------------
await page.click('#hubMenu [data-hm="main"]'); await page.waitForTimeout(250);
M = await menu();
const start = await page.isVisible('#startMenu');
ok(!M.on && !M.hub && start, 'BACK TO MAIN MENU: the box and the hub gone, the start menu up');

process.exitCode = rep.finish();
await browser.close();
