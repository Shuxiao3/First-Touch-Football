// FOOTBALL CLASSIC, THE HOME SIDE FIRST (v384): wherever two sides are shown, the home side is on the left or on top. Away in
// a career that's theirs: the hub's next game, the score box over the pitch (crests, numbers and the kits' strips), the
// goal's banner, half time, full time, the pause menu's line, the news and the brackets. At home, and in an exhibition, yours.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
patch('  let ftEnd=null;', '  let ftEnd=null; window.__M={ ev:s=>eval(s) };');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-home-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep, SH = process.env.SHOTS;
const K = s => page.evaluate(s => window.__K.ev(s), s), M = s => page.evaluate(s => window.__M.ev(s), s);
const shot = n => SH ? page.screenshot({ path: `${SH}/${n}.png` }) : null;
await page.setViewportSize({ width: 844, height: 390 }); await page.emulateMedia({ reducedMotion: 'reduce' });
await K(`(()=>{ Object.assign(PREFS,{ht:'wait'}); savePrefs(); return 1; })()`);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 8000 });
await K(`(()=>{ window.__momOff=true; const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); while(!mgNextGame(d)||d.wday==='mon') mgDay(d); d.pile=null; d.offers=[]; window.S0=JSON.stringify(d); return 1; })()`);
const nms = await K(`(()=>{ const d=CAREER.data, g=mgNextGame(d); return { me:d.world.clubs[d.clubId].code, opp:d.world.clubs[g.opp].code, oppN:mgNameOf(d,g.opp) }; })()`);
info(JSON.stringify(nms));
const order = (sel) => page.evaluate(sel => { const c = [...document.querySelectorAll(sel)].map(e => ({ t: e.textContent.trim(), r: e.getBoundingClientRect() })).filter(q => q.r.width); const v = c.length > 1 && Math.abs(c[0].r.top - c[1].r.top) > 6; return c.sort((a, b) => v ? a.r.top - b.r.top : a.r.left - b.r.left).map(x => x.t); }, sel);

for(const home of [false, true]){ const w = home ? 'home' : 'away', first = home ? 'Harbour Town' : nms.oppN, A = home ? nms.me : nms.opp, B = home ? nms.opp : nms.me, sc = home ? '2 – 1' : '1 – 2';
  await K(`(()=>{ const d=CAREER.data=JSON.parse(S0), id=d.clubId, m=d.lg[d.tier].fx[d.md].find(x=>x.includes(id)); if((m[0]===id)!==${home}) m.splice(0,2,m[1],m[0]); mgSave(d); renderHub(); showHub(); return 1; })()`).catch(async () => { await K(`(()=>{ renderHub(); return 1; })()`); });
  await page.waitForTimeout(80); let o = await order('#chNextB .ngC b'); await shot('hub-' + w);
  ok(o.length === 2 && o[0] === first, w + ', the hub: ' + o.join(' v '));
  await page.click('#chBottom [data-mg="play"]'); await page.waitForTimeout(150);
  await page.evaluate(() => { const b = document.querySelector('#ctlModal.on [data-ctl="go"]'); if(b) b.click(); }); await page.waitForFunction(() => window.__K.ev(`SCREEN`) === 'match', null, { timeout: 8000 }); await page.waitForTimeout(1200);
  const cr = await page.evaluate(() => { const y = id => document.getElementById(id).getBoundingClientRect(); return [y('crG').top, y('crR').top, y('crG').height, document.getElementById('tnG').textContent, document.getElementById('tnR').textContent]; });
  ok(cr[2] > 0 && (cr[0] < cr[1]) === home && cr[3] === nms.me && cr[4] === nms.opp, w + ', the score box: ' + A + ' over ' + B);
  const box = await page.evaluate(() => { const y = id => document.getElementById(id).getBoundingClientRect(), g = getComputedStyle(document.querySelector('.sbNums'), '::before'), r = getComputedStyle(document.querySelector('.sbNums'), '::after'); return { num: y('sG').top < y('sR').top, line: [Math.abs(y('crG').top + y('crG').height / 2 - y('sG').top - y('sG').height / 2), Math.abs(y('crR').top + y('crR').height / 2 - y('sR').top - y('sR').height / 2)].map(Math.round), strip: [g.top, g.bottom, r.top, r.bottom] }; });
  ok(box.num === home && box.line.every(x => x < 6) && (home ? box.strip[0] === '0px' && box.strip[3] === '0px' : box.strip[1] === '0px' && box.strip[2] === '0px'), w + ', each number beside its side, the kits\' strips with them ' + JSON.stringify(box));
  await M(`(()=>{ scoreG=2; scoreR=1; return 1; })()`); await page.waitForTimeout(200); await shot('box-' + w);
  await page.keyboard.press('Escape'); await page.waitForTimeout(150); const pl = await page.evaluate(() => document.getElementById('pauseMenu').innerText.replace(/\s+/g, ' ')); await shot('pause-' + w);
  ok(pl.includes(`${A} ${sc.replace(/ /g, '')} ${B}`), w + ', the pause menu: ' + (pl.match(/\w{3} \d–\d \w{3}/) || [pl.slice(0, 80)])[0]); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  await M(`(()=>{ half=1; matchClock=halfLenSec(); endHalf(); return 1; })()`); await page.waitForTimeout(500);
  o = await order('.htSide b'); let s = await page.evaluate(() => { const e = [...document.querySelectorAll('.htScore')].find(x => x.getBoundingClientRect().width); return e && e.textContent; }); await shot('half-' + w);
  ok(o.join() === A + ',' + B && s === sc, w + ', half time: ' + o[0] + ' ' + s + ' ' + o[1]);
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => /SECOND HALF/.test(b.textContent) && b.getBoundingClientRect().width).click()); await page.waitForTimeout(700);
  await M(`(()=>{ half=2; matchClock=halfLenSec(); endHalf(); return 1; })()`); await page.waitForSelector('#matchReport', { state: 'visible', timeout: 15000 }).catch(() => {}); await page.waitForTimeout(150);
  const rp = (await page.evaluate(() => document.getElementById('matchReport').innerText)).replace(/\s+/g, ' '); await shot('report-' + w); info(rp.slice(0, 160));
  const at = x => rp.toUpperCase().indexOf(x.toUpperCase().split(' ')[0]); ok(rp.includes(sc) && at(first) >= 0 && at(first) < at(home ? nms.oppN : 'Harbour Town'), w + ', the report: the home side first, ' + sc);
  if(!home){
    const nw = await K(`JSON.stringify(CAREER.data.news.slice(0,8))`); ok(nw.includes(nms.oppN + ' 1–2 Harbour Town'), 'the news: ' + nms.oppN + ' 1–2 Harbour Town');
    await page.click('#mrNextBtn').catch(() => {}); await page.waitForTimeout(80); await page.click('#mrContinueBtn'); await page.waitForTimeout(250); await K(`(()=>{ for(const i of ['moneyModal','pressModal']) document.getElementById(i).classList.remove('on'); MGUI.money=null; CAREER.data.press=null; return 1; })()`); } }

// --- THE BRACKETS: each tie's home side on top; of two games, the side at home in the first ---------------------------------------------
const br = await K(`(()=>{ const d=CAREER.data=JSON.parse(S0), id=d.clubId; let bad=0, n=0; const L=[]; d.phase='league'; d.md=26; d.lg[d.tier].fx.forEach(day=>day.forEach(m=>{ m[2]=1; m[3]=0; }));
  mgStartPlayoffs(d); d.phase='playoffs'; d.poRound=0; const P=d.po[2]; P.semis[0]=[P.seeds[1],P.seeds[2],0,2,1]; P.final=[P.bye,P.seeds[2],null,null,null]; const t0=d.tier; d.tier=2; d.poRound=1; const h=document.createElement('div'); d.night=null; brOpen('po',false); const tx=document.querySelector('#brPane .brStage').innerText.split('\\n').filter(Boolean); brClose(true); d.tier=t0;
  return { tx, want:[P.semis[0][0],P.semis[0][1],P.bye,P.seeds[2]].map(x=>[mgNameOf(d,x).split(' ')[0],d.world.clubs[x].code]) }; })()`);
info(JSON.stringify(br)); const nmOnly = br.tx.filter(x => !/^\d+$/.test(x) && !/DIVISION|LEAGUE|PENS/.test(x));
ok(br.want.every((w, i) => nmOnly[i] && (nmOnly[i].startsWith(w[0]) || nmOnly[i] === w[1])), 'a bracket: ' + nmOnly.join(' / '));

process.exitCode = rep.finish();
await browser.close();
