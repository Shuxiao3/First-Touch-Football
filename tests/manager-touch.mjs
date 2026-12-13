// FOOTBALL CLASSIC, TOUCH FIRST (v158), on a phone held sideways (844x390, touch only): a career from the menu to a
// sub, all by taps -- a new career, the keeper and a man not taken swapped on Gameplan's Team sheet (v311: his card, SWAP
// HIM, the other; it was a drag only), a bid in a tap, a match played, a sub made from SUBS (v158-v264: and the smallest button took a tap from
// round it); and TEXT SIZE: LARGE makes a building's screens a size up. On a copy the test can reach.
import { chromium } from 'playwright';
import { STAR, pileAside, reporter } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-tch-')), 'classic.html');
writeFileSync(copy, src);

const rep = reporter(); const { ok, info } = rep;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); await ctx.addInitScript(STAR);
const page = await ctx.newPage(); await pileAside(page);
page.on('pageerror', e => rep.errs.push('PAGEERROR: ' + e.message));
await page.goto('file://' + copy); await page.waitForTimeout(700);
const K = s => page.evaluate(s => window.__K.ev(s), s);

// --- a new career, by taps ------------------------------------------------------------------------------------------------------------
await page.tap('#smItems [data-act="new"]'); await page.waitForTimeout(200);
await page.tap('#newSlotList .slotBtn >> nth=0'); await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Touch Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgMarketOpen(d); d.budget=5e6; MGUI.noPile=true; pileHide(); renderHub(); return 1; })()`); await page.waitForTimeout(150);
ok(await K('!!CAREER&&!!CAREER.data'), 'a new career from the menu, by taps');

// --- A TAP TO MOVE A MAN, on GAMEPLAN's Team sheet (v311): a man tapped, his card pops up; SWAP HIM, he's lit, and the
// next man tapped is the swap -- a row, or a shirt number on the small pitch. No drag. ---------------------------------------
await page.tap('#chCampus [data-bldg="plan"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(150);
const row = k => '#bpBody .shRow[data-k="' + k + '"]';
const nb = await K(`(()=>{ const lu=ensureLineup(CAREER.data), L=selList(lu); return Math.min(L.length,1+lu.atk.length+BENCH_N); })()`);
const showList = async k => { if(k < 9) return; await page.tap('#bpBody [data-mg="shlist"][data-v="' + (k >= nb ? 'rest' : 'bench') + '"]'); await page.waitForTimeout(100); };
const swapHim = async (sel, k) => { await showList(k); await page.tap(sel); await page.waitForTimeout(120); const card = !!(await page.$('#bpBody .shPop .shCard'));
  await page.tap('#bpBody .shCard [data-mg="shswap"]'); await page.waitForTimeout(120); return card; };
const before = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), L=selList(lu); return { L, gk:lu.gk, keepers:L.map((ri,k)=>[k,d.roster[ri].role]).filter(x=>x[1]==='GK').map(x=>x[0]) }; })()`);
const k2 = before.keepers.find(k => k > 0);
const card0 = await swapHim(row(0), 0);
const lit = await page.$eval(row(0), e => e.classList.contains('qpOn'));
await showList(k2); await page.tap(row(k2)); await page.waitForTimeout(150);
const after = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d); return { gk:lu.gk, pick:MGUI.selPick }; })()`);
ok(card0 && lit && after.gk === before.L[k2] && after.pick == null, 'GAMEPLAN\'s Team sheet: your keeper tapped (his card), SWAP HIM (lit), then the other keeper tapped -- they swap, no drag (keeper ' + before.gk + ' to ' + after.gk + ')');
// a man not taken onto the pitch: his card, SWAP HIM, then a man of your nine
const r2 = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), L=selList(lu), n8=1+lu.atk.length, nb=Math.min(L.length,n8+BENCH_N), rest=L.findIndex((ri,k)=>k>=nb&&d.roster[ri].role!=='GK'); return { rest, ri:L[rest], xi:L[3] }; })()`);
await swapHim(row(r2.rest), r2.rest);
await page.tap(row(3)); await page.waitForTimeout(150);
const r3 = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d); return { inXi:lu.atk.includes(${r2.ri}), outXi:!lu.atk.includes(${r2.xi}), plans:qpPlans(d).length }; })()`);
ok(r3.inXi && r3.outXi && r3.plans === 0, 'a man not taken: his card, SWAP HIM, then one of your nine tapped -- he\'s in, the other out (and no quick sub planned by it)');
// two of the nine by their shirt numbers on the small pitch
const tb = await K(`(()=>{ const lu=ensureLineup(CAREER.data); return { b:lu.atk[1], f:lu.atk[3] }; })()`);
const dot = ri => '#bpBody .shDot[data-ri="' + ri + '"]';
const cardD = await swapHim(dot(tb.b), 0);
const dotLit = await page.$eval(dot(tb.b), e => e.classList.contains('on'));
await page.tap(dot(tb.f)); await page.waitForTimeout(200);
const fw2 = await K(`(()=>{ const lu=ensureLineup(CAREER.data); return { inXi:lu.atk[3]===${tb.b}, outXi:lu.atk[1]===${tb.f}, pick:MGUI.selPick, card:!!document.querySelector('#bpBody .shPop') }; })()`);
ok(cardD && dotLit && fw2.inXi && fw2.outXi && fw2.pick == null && !fw2.card,
  'two of the nine by their shirt numbers on the small pitch: one tapped (his card), SWAP HIM (his number ringed), the other tapped -- they change places, no drag, nothing left picked');
await page.tap('#bldgPanel .bpTopBack'); await page.waitForTimeout(120);

// --- A BID IN A TAP ---------------------------------------------------------------------------------------------------------------
await page.tap('#chCampus [data-bldg="market"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
await page.tap('#bpBody .mgList .mgRow >> nth=0'); await page.waitForTimeout(120);
if(await page.$('#bpBody [data-mside="deal"]')){ await page.tap('#bpBody [data-mside="deal"]'); await page.waitForTimeout(100); }
await page.tap('#bpBody .mgQuick [data-mg="bidset"][data-k="1"]'); await page.waitForTimeout(80);
await page.tap('#bpBody [data-mg="bid"]'); await page.waitForTimeout(150);
const bids = await K('(CAREER.data.bids||[]).length');
ok(bids === 1, 'a bid in two taps: THEIR PRICE, then BID');
await page.tap('#bldgPanel .bpTopBack'); await page.waitForTimeout(120);

// --- the smallest buttons, a tap from round them (v158-v264: YOUR FIRST WEEK's ✕, 6 px round it; v265: gone with its box) ---

// --- TEXT SIZE (v158-v241; v242: gone -- the career's text as it is) ----------------------------------------------------------
const ts = await K(`(()=>{ renderSetRows(); const opt=!!document.querySelector('#setRows [data-pref="text"]'); curTab.squad='Contracts'; openBuilding('squad'); paintBuilding();
  const z=getComputedStyle(document.getElementById('bpBody')).zoom, big=document.documentElement.dataset.text||''; hideBldg(); return { opt, z, big, pref:PREFS.text }; })()`);
ok(!ts.opt && +ts.z === 1 && !ts.big && ts.pref === 'n', 'v242: no TEXT SIZE in Settings any more; a building\'s screens at their own size (zoom ' + ts.z + ')');

// --- a match, and a sub, by taps -----------------------------------------------------------------------------------------------
for(let i = 0; i < 8; i++){ if(await page.$('#chBottom [data-mg="play"]')) break; if(!(await page.$('#chBottom [data-mg="forward"]'))) break; await page.tap('#chBottom [data-mg="forward"]'); await page.waitForTimeout(250); await K(`(()=>{ MGUI.noPile=true; pileHide(); return 1; })()`); }
await page.tap('#chBottom [data-mg="play"]'); await page.waitForTimeout(400);
if(await page.$('#ctlModal.on')){ await page.tap('#ctlModal [data-ctl="go"], #ctlModal button >> nth=-1').catch(() => {}); await page.waitForTimeout(300); }
await page.waitForTimeout(1500);
const inMatch = await K('SCREEN');
await page.tap('#qsBtn'); await page.waitForTimeout(200);
const viaAll = !!(await page.$('#qsDrop [data-qs="all"]'));
if(viaAll) await page.tap('#qsDrop [data-qs="all"]');   // (ALL SUBS: the match's tactics -- v243: on PLAYER SWAP)
else { await page.tap('#qsBtn'); await page.waitForTimeout(150); await K(`(()=>{ openPause(); return 1; })()`); await page.waitForTimeout(150); await page.tap('#pauseMenu [data-pause="tactics"]'); }   // (v242: nobody tired, the drop-down's FORCE SUB -- the board from the menu's TACTICS)
await page.waitForSelector('#mtacOv.on', { timeout: 4000 }); await page.waitForTimeout(200);
const view0 = await page.textContent('#mtTitle');
if(view0 !== 'PLAYER SWAP'){ await page.tap('#mtViews [data-v="swap"]'); await page.waitForTimeout(150); }   // (from the menu's TACTICS: TACTICS first)
const offSi = await page.$eval('#mtacOv .tacB1:not(.ro) .ptk[data-mtk="field"] >> nth=2', e => +e.dataset.si).catch(async () => +(await page.locator('#mtacOv .tacB1:not(.ro) .ptk[data-mtk="field"]').nth(2).getAttribute('data-si')));
await page.locator('#mtacOv .tacB1:not(.ro) .ptk[data-mtk="field"]').nth(2).tap(); await page.waitForTimeout(150);
await page.locator('#mtacOv .tbBench .ptk').first().tap(); await page.waitForTimeout(150);
const two = await page.evaluate(() => document.querySelectorAll('#mtacOv .ptk.offSel').length + document.querySelectorAll('#mtacOv .ptk.onSel').length), btnTxt = await page.textContent('#mtacOv [data-mt="doswap"]');
await page.tap('#mtacOv [data-mt="doswap"]'); await page.waitForTimeout(250);
const used = await K('SUBS.G.used'), offNow = await K(`SUBS.G.off.includes(${offSi})`), waits = await K(`SUBS.G.q.some(x=>x.out===${offSi})`), ringed = await page.$$eval('#mtacOv .ptk.qWait', ns => ns.length);
info('the match: ' + JSON.stringify({ inMatch, viaAll, view0, two, btnTxt, used, offNow, waits, ringed }));
ok(inMatch === 'match' && (!viaAll || view0 === 'PLAYER SWAP') && two === 2 && /MAKE THE SWAP/.test(btnTxt) && ((used === 1 && offNow) || (used === 0 && waits && ringed === 2)),
  'PLAY, then ALL SUBS (v243: straight to PLAYER SWAP): the man coming off tapped, the man going on tapped, both ringed, MAKE THE SWAP -- he\'s on, one sub used, no drag (v179: the ball in play, the two ringed till the next break)');

process.exitCode = rep.finish();
await browser.close();
