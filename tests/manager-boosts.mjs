// FOOTBALL CLASSIC, WHAT'S ON TOP OF A MAN'S STATS, SHOWN (v364): his mood, the team's (its captain, results and men) and the
// home crowd are added to his stats for his next game, and every card with your man's stats has it beside the number, a
// plain +x or -x and nothing about why; the stat held says what makes it up. The numbers shown are the ones a match
// plays with: his stats as the card has them, plus what's beside them, are his in the match. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-bst-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
const SHOTS = process.env.BOOST_SHOTS, shot = n => SHOTS ? page.screenshot({ path: SHOTS + '/' + n + '.png' }) : null;
await page.setViewportSize({ width: 844, height: 390 });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Market Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForTimeout(300);
const mood = (mor, tm, rf) => K(`(()=>{ const d=CAREER.data; for(const p of d.roster) p.mor=${mor}; d.tm=${tm}; d.rf=${JSON.stringify(rf)}; mgSave(d); return 1; })()`);
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgMarketOpen(d); d.budget=50e6; d.phase='league'; mgSave(d); renderHub(); return 1; })()`);

// --- the sums: base plus what's shown is what morStats and crowdStats make -------------------------------------------------------------
const sums = () => K(`(()=>{ const d=CAREER.data, out={n:0,bad:0,none:0,edge:0}; for(const home of [true,false]) for(const p of d.roster){ const g={kind:'league',opp:mgNextGame(d).opp,home}, B=bstOf(d,p,{g}), b=home?crowdBand(d,d.clubId,g.opp,{kind:'league'}):0;
  let st=morStats(p,mgStats(p),d.tm); if(b) st=crowdStats(st,b); out.n++; if(!B){ out.none++; const s0=mgStats(p); for(const k in st) if(typeof st[k]==='number'&&Math.abs(st[k]-s0[k])>1e-9) out.bad++; continue; }
  for(const k in st) if(typeof st[k]==='number'){ if(Math.abs(st[k]-B.st[k])>1e-9) out.bad++; const s=B.parts.reduce((a,q)=>a+(q.dl[k]||0),0); if(Math.abs(B.st0[k]+s-st[k])>1e-9) out.bad++; if(st[k]===1||st[k]===10) out.edge++; } } return out; })()`);
for(const [nm, a] of [['happy', [8.2, 8.6, [.5, .5, 0, .5]]], ['unhappy', [3, 3.2, [-.5, -.5, -.5, 0]]], ['as they come', [6.5, 6.5, []]]]){ await mood(...a); const s = await sums();
  ok(s.bad === 0 && s.n === 30, nm + ': every man\'s stats and what\'s on them come to the stats a match gives him, home and away, stopped at 1 and 10 the same ' + JSON.stringify(s)); }

// --- on the cards ------------------------------------------------------------------------------------------------------------------------------
await mood(8.2, 8.6, [.5, .5, 0, .5]);
const pid = await K(`(()=>{ const d=CAREER.data; return d.roster.filter((p,i)=>ensureLineup(d).atk.includes(i)&&p.role!=='GK').sort((a,b)=>mgStats(b).stamina-mgStats(a).stamina)[0].id; })()`);
const want = ks => K(`bstV(bstOf(CAREER.data,CAREER.data.roster.find(p=>p.id===${JSON.stringify(pid)})),${JSON.stringify(ks)})`);
const chip = x => x ? (x < 0 ? '−' : '+') + Math.abs(x).toFixed(1) : '';
// (v403) SELL shows his stats as they are: nothing on them, held or not, in short or in full -- a man's for sale on what he is
await K(`(()=>{ curTab.market='Sell'; openBuilding('market'); MGUI.sel=${JSON.stringify(pid)}; MGUI.face=0; mgSide='sum'; paintBuilding(); return 1; })()`); await page.waitForTimeout(120); await shot('1-side');
const web = await page.$$eval('#bpBody .laWeb g[data-cat]', gs => gs.map(g => [g.dataset.cat, (g.querySelector('.bstS text') || {}).textContent || '']));
const SIXK = await K(`SIX.map(g=>g[2])`); const webWant = []; for(let i = 0; i < 6; i++) webWant.push(chip(await want(SIXK[i])));
ok(web.length === 6 && web.every(([, t]) => !t) && webWant.some(Boolean), 'Transfers, your man to sell: his own stats, nothing on them (v403) ' + JSON.stringify(web));
ok(!/mood|crowd|captain/i.test(await page.innerText('#bpBody .laCard')), '...and nothing on the card about why');
const hold = async sel => { const b = await (await page.$(sel)).boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(560); };
await hold('#bpBody .laWeb [data-cat="1"]'); await shot('2-side-held');
const held = await page.evaluate(() => { const h = document.querySelector('#bpBody .laHold'), r = h.getBoundingClientRect(); return { on: !h.hidden, t: h.innerText, in: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; });
await page.mouse.up(); await page.waitForTimeout(80);
ok(held.on && !/mood|results/i.test(held.t) && held.in, 'held: his skill\'s parts as they are, all on the screen ' + JSON.stringify(held.t.replace(/\s+/g, ' ')));

await K(`(()=>{ mgSide='rate'; paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
ok(await page.$('#bpBody .laFull') && !await page.$('#bpBody .laFull .bst'), '...and his card in full there the same');
await K(`(()=>{ curTab.squad='Mood'; openBuilding('squad'); MGUI.sel=${JSON.stringify(pid)}; mgSide='rate'; paintBuilding(); return 1; })()`); await page.waitForTimeout(120); await shot('3-full');
const full = await page.$$eval('#bpBody .laFull .laBlkR', L => L.map(e => [(e.querySelector('.lg') || e.querySelector('span')).textContent, (e.querySelector('.bst') || {}).textContent || '']));
const fw = await K(`(()=>{ const d=CAREER.data,p=d.roster.find(q=>q.id===${JSON.stringify(pid)}),B=bstOf(d,p); return SIX.flatMap(g=>g[2]).map(k=>[STAT_LABEL[k]||k,bstV(B,[k])]); })()`);
ok(full.length === fw.length && full.every(([n, t]) => fw.some(([m, x]) => m === n && chip(x) === t)), 'the Squad page, his card in full: beside every stat, and none where nothing\'s on it ' + full.filter(x => x[1]).map(x => x.join(' ')).join(', '));
await page.evaluate(() => { const e = [...document.querySelectorAll('#bpBody .laFull .laBlkR')].find(x => /Stamina/.test(x.textContent)); e.id = 'tSta'; }); await hold('#tSta'); await shot('4-full-held');
const tip = await page.evaluate(() => { const t = document.querySelector('.hTip'); return { h: t.querySelector('b').textContent, r: [...t.querySelectorAll('.hTr')].map(e => [e.querySelector('span').textContent, e.querySelector('i').textContent]), w: [...t.querySelectorAll('.hTw')].map(e => e.textContent) }; }); await page.mouse.up(); await page.waitForTimeout(80);
const sum = tip.r.reduce((a, [, v]) => a + parseFloat(v.replace('−', '-')), 0);
ok(/^STAMINA \+/.test(tip.h) && tip.r.length >= 2 && Math.abs(sum - parseFloat(tip.h.split('+')[1])) <= 0.06 && tip.w.some(x => /good results/.test(x)), 'STAMINA held: each part with its number, adding up to the +x, and under it why ' + JSON.stringify(tip));
await K('holdTipHide()');

const sq = await page.$$eval('#bpBody .laFull .laBlkH', L => L.map(e => (e.querySelector('.bst') || {}).textContent || ''));
ok(sq.length === 6 && sq.every((t, i) => t === webWant[i]), 'the Squad page\'s card in full: on the same six ' + JSON.stringify(sq));

// --- down as well as up, and where he plays --------------------------------------------------------------------------------------------------
await mood(4, 3.4, [-.5, -.4, -.5, 0]);
await K(`(()=>{ curTab.plan='Team sheet'; openBuilding('plan'); paintBuilding(); return 1; })()`); await page.waitForTimeout(350);
await page.click('#bpBody .shPf .shTile.pc >> nth=1'); await page.waitForTimeout(200); await shot('6-sheet');
const sh = await page.evaluate(() => { const C = document.querySelector('#bpBody .shPop .shCard'), a = [...C.querySelectorAll('.bst')], r = C.getBoundingClientRect(); return { n: a.length, dn: a.filter(e => e.classList.contains('dn')).length, txt: a.every(e => /^[+−]\d/.test(e.textContent)), out: a.filter(e => { const q = e.getBoundingClientRect(); return q.right > r.right || q.left < r.left; }).length, why: /mood|crowd|captain/i.test(C.textContent) }; });
ok(sh.n > 12 && sh.dn > 12 && sh.txt && !sh.out && !sh.why, 'an unhappy man on the Gameplan\'s card: a -x beside his stats, and nothing about why ' + JSON.stringify(sh));
const spot = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>natPos(q)==='CB'&&mgStats(q).offIQ>1.2)||d.roster.find(q=>q.role!=='GK'&&/^(CB|FB|DM)$/.test(natPos(q))), B=bstOf(d,p,{g:{kind:'league',opp:mgNextGame(d).opp,home:false},at:[{pos:'ST',role:'STK',lbl:'STK'},{pos:'ST',role:'STK',lbl:'STK'}]}); return { l:B.parts.map(q=>q.l), off:B.parts.find(q=>q.spot).dl }; })()`);
ok(spot.l.some(x => /^Playing at /.test(x)) && (spot.off.offIQ < 0 || spot.off.defIQ < 0), 'a centre-back up front: where he plays is one of the reasons ' + JSON.stringify(spot));

// --- a man who isn't yours: nothing ------------------------------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; for(const c of mgAiClubs(d)) for(const p of c.players){ d.kn=d.kn||{}; d.kn[p.id]=3; } curTab.market='Buy'; MGUI.sel=null; mgSide='sum'; openBuilding('market'); paintBuilding(); return 1; })()`); await page.waitForTimeout(150);
ok(await page.$$eval('#bpBody .bst, #bpBody .bstS', L => L.length) === 0, 'another club\'s man: no boosts, his mood isn\'t yours to know');

// --- in the match ------------------------------------------------------------------------------------------------------------------------------
await mood(8.2, 8.6, [.5, .5, 0, .5]);
const pre = await K(`(()=>{ const d=CAREER.data; d.phase='league'; renderHub(); return mgNextGame(d); })()`);
await K(`(()=>{ const d=CAREER.data; PREFS.seenCtl=1; mgPlay(d); return 1; })()`); await page.waitForTimeout(700);
for(let i = 0; i < 3; i++){ const b = await page.$('#mgAskGo, .askBox [data-ask="go"]'); if(b && await b.isVisible()){ await b.click(); await page.waitForTimeout(300); } }
const inm = await K(`(()=>{ const n=e=>Object.keys(e.stats).filter(k=>typeof e.stats[k]==='number'); return { g:SQUAD.G.length, bad:SQUAD.G.filter(e=>!e.bst||n(e).some(k=>Math.abs(e.stats[k]-e.bst.st[k])>1e-9)).length, opp:SQUAD.R.filter(e=>e.bst).length }; })()`);
ok(inm.g >= 14 && inm.bad === 0, 'the match itself: every man plays with his stats and what the cards had on them ' + JSON.stringify({ pre, inm }));
await K(`(()=>{ openMatchTac(false,'sheet'); return 1; })()`); await page.waitForTimeout(250);
await page.click('#mtacBody .shPf .shTile.pc >> nth=2'); await page.waitForTimeout(200); await shot('7-match');
const mc = await page.evaluate(() => { const C = document.querySelector('#mtacBody .shPop .shCard'); return C ? { n: C.querySelectorAll('.bst').length, why: /mood|crowd|captain/i.test(C.textContent) } : null; });
ok(mc && mc.n >= 3 && !mc.why, 'his card in the match has them too ' + JSON.stringify(mc));
process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
