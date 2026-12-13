// FOOTBALL CLASSIC, TOUCH FIRST (v158), on a phone held sideways (844x390, touch only): a career from the menu to a
// sub, all by taps -- a new career, the keeper and a man not taken swapped on Gameplan's Team sheet (v311: a finger
// carries his row onto the other's), a bid in a tap, a match played, a sub made from SUBS (v158-v264: and the smallest button took a tap from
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

// --- MOVING A MAN BY FINGER, on GAMEPLAN's Team sheet (v311; its pitch v312): a man tapped, his card pops up (nothing to
// press on it); a man carried by a finger onto another, the two swap; held over the other half of BENCH / NOT TAKEN, that
// list opens; held at an end of the dock's strip, it rolls on --------------------------------------------------------------
await page.tap('#chCampus [data-bldg="plan"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(150);
await page.tap('#bpTabs .bpTab:text-is("Team sheet")'); await page.waitForTimeout(150);
const row = k => '#bpBody .shTile[data-k="' + k + '"]';   // (v312: a man's tile, on the pitch or in the dock)
const nb = await K(`(()=>{ const lu=ensureLineup(CAREER.data), L=selList(lu); return Math.min(L.length,1+lu.atk.length+BENCH_N); })()`);
const listOf = k => k >= nb ? 'rest' : 'bench';
const showList = async k => { if(k < 9) return; await page.tap('#bpBody [data-mg="shlist"][data-v="' + listOf(k) + '"]'); await page.waitForTimeout(100); };
const cdp = await ctx.newCDPSession(page), finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 4 }] });
const mid = sel => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
const glide = async (a, b, n = 6) => { for(let i = 1; i <= n; i++){ await finger('touchMove', a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n); await page.waitForTimeout(16); } };
const off = sel => page.$eval(sel, e => { const r = e.getBoundingClientRect(), L = e.closest('.shDockL'), lr = L && L.getBoundingClientRect();
  return !lr ? null : r.left < lr.left - 1 ? { x: lr.left + 4, y: lr.top + lr.height / 2 } : r.right > lr.right + 1 ? { x: lr.right - 4, y: lr.top + lr.height / 2 } : null; });
const fingerSwap = async (from, to) => { await showList(from); await page.$eval(row(from), e => e.scrollIntoView({ block: 'nearest', inline: 'nearest' })); const a = await mid(row(from)); await finger('touchStart', a.x, a.y); await page.waitForTimeout(30);
  let at = { x: a.x + 14, y: a.y + 14 }; await glide(a, at, 3);
  if(to >= 9 && (from < 9 || listOf(from) !== listOf(to)) && await K(`MGUI.shList==='rest'?'rest':'bench'`) !== listOf(to)){
    const sw = await mid('#bpBody [data-mg="shlist"][data-v="' + listOf(to) + '"]'); await glide(at, sw); at = sw; await page.waitForTimeout(520); }
  for(let n = 0; n < 60; n++){ const e = await off(row(to)); if(!e) break; await glide(at, e, 2); at = e; await page.waitForTimeout(50); }   // (v312: the strip rolls on to him)
  const t = await mid(row(to)); await glide(at, t); await page.waitForTimeout(40); await finger('touchEnd'); await page.waitForTimeout(200); };
const before = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), L=selList(lu); return { L, gk:lu.gk, keepers:L.map((ri,k)=>[k,d.roster[ri].role]).filter(x=>x[1]==='GK').map(x=>x[0]) }; })()`);
await page.tap(row(0)); await page.waitForTimeout(150);
const card0 = await page.evaluate(() => ({ card: !!document.querySelector('#bpBody .shPop .shCard'), btns: document.querySelectorAll('#bpBody .shCard .tplBtn').length }));
await page.tap('#bpBody .shCard .shX'); await page.waitForTimeout(120);
const k2 = before.keepers.find(k => k > 0);
await fingerSwap(0, k2);
const after = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d); return { gk:lu.gk, card:MGUI.shCard, drag:MGUI.shDrag }; })()`);
ok(card0.card && card0.btns === 0 && after.gk === before.L[k2] && after.card == null && after.drag == null,
  'GAMEPLAN\'s Team sheet: your keeper tapped, his card (no buttons on it); carried by a finger onto the other keeper -- they swap (keeper ' + before.gk + ' to ' + after.gk + (k2 >= nb ? ', the other half of the switch held to open NOT TAKEN' : '') + ')');
// a man not taken onto the pitch, by finger
const r2 = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), L=selList(lu), n8=1+lu.atk.length, nb=Math.min(L.length,n8+BENCH_N), rest=L.findIndex((ri,k)=>k>=nb&&d.roster[ri].role!=='GK'); return { rest, ri:L[rest], xi:L[3] }; })()`);
await fingerSwap(r2.rest, 3);
const r3 = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d); return { inXi:lu.atk.includes(${r2.ri}), outXi:!lu.atk.includes(${r2.xi}), plans:qpPlans(d).length }; })()`);
ok(r3.inXi && r3.outXi && r3.plans === 0, 'a man not taken carried by a finger onto one of your nine: he\'s in, the other out (and no quick sub planned by it)');
// a man of the bench and one not taken: held over NOT TAKEN, the list opens, and put down on a man there
const r4 = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), L=selList(lu), n8=1+lu.atk.length, nb=Math.min(L.length,n8+BENCH_N), b=L.findIndex((ri,k)=>k>=n8&&k<nb&&d.roster[ri].role!=='GK'), r=L.findIndex((ri,k)=>k>=nb&&!d.roster[ri].inj); return { b, r, bi:L[b], ri:L[r] }; })()`);
await fingerSwap(r4.b, r4.r);
const r5 = await K(`(()=>{ const d=CAREER.data, lu=ensureLineup(d), L=selList(lu), n8=1+lu.atk.length, nb=Math.min(L.length,n8+BENCH_N), k=ri=>L.indexOf(ri); return { inB:k(${r4.ri})>=n8&&k(${r4.ri})<nb, out:k(${r4.bi})>=nb, list:MGUI.shList }; })()`);
ok(r5.inB && r5.out, 'a man of the bench carried over NOT TAKEN by a finger: the list opens, and put down on a man there they change places (' + JSON.stringify(r5) + ')');
// a man on the pitch tapped: his card
const tb = await K(`ensureLineup(CAREER.data).atk[1]`);
await page.tap('#bpBody .shPf .shTile.pc[data-ri="' + tb + '"]'); await page.waitForTimeout(150);
ok(await K(`MGUI.shCard===${tb}&&!!document.querySelector('#bpBody .shPop .shCard')`), 'a man on the pitch tapped by a finger: his card');
await page.tap('#bpBody .shCard .shX'); await page.waitForTimeout(120);
// the front two tapped by a finger: the card stays up (v311: the click after the tap landed on its backdrop and shut it)
for(const k of [7, 8]){ await page.tap(row(k)); await page.waitForTimeout(200);
  const up = await K(`MGUI.shCard===selList(ensureLineup(CAREER.data))[${k}]&&!!document.querySelector('#bpBody .shPop .shCard')`);
  ok(up, 'the nine\'s ' + (k + 1) + 'th tapped by a finger: his card pops up and stays up');
  if(up){ await page.tap('#bpBody .shCard .shX'); await page.waitForTimeout(120); } }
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
