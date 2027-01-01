// FOOTBALL CLASSIC, THEIR SIDE IN A CAREER (v399). No walking into the other dressing room: in a career match the Gameplan
// has no tab of theirs to open, only SCOUTING, their nine where they stand, as much of it as your scouts told you -- who plays
// where with nobody watching; how they play and each man's rating to within a few once a scout's been; his stars and
// playstyle from a better one; all of it from the best. Nothing on it changes anything. An exhibition still has both
// sides' tabs. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-them-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Them Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
await K(`(()=>{ const d=CAREER.data; INJ_OFF=true; window.__nightOff=true; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); while(d.phase!=='league') mgNextWeek(d); d.kn={}; d.press=null; d.pile=null; mgSave(d); renderHub(); return 1; })()`);
const see = () => page.evaluate(() => { const B = document.querySelector('#mtacOv.on #mtacBody .opP') || document.querySelector('#bpBody .opP'); return B ? { men: B.querySelectorAll('.opMan').length, chips: [...B.querySelectorAll('.shCh b')].map(e => e.textContent), rt: [...B.querySelectorAll('.opR strong')].map(e => e.textContent), stars: B.querySelectorAll('.opR .stars').length, sty: B.querySelectorAll('.opR em').length, dan: B.querySelectorAll('.opR.dan').length, off: [...B.querySelectorAll('.shCh')].every(e => e.disabled), foot: (B.querySelector('.shSdFt') || {}).textContent } : null; });
const lv = n => K(`(()=>{ const d=CAREER.data, g=mgNextGame(d); d.sc=d.sc||{men:[],finds:[]}; d.sc.nx={key:scKey(d,g),opp:g.opp,on:0,rep:${n}?1:0,lv:${n},plan:null,mk:null}; tacPhase='atk'; curTab.plan='Scouting'; openBuilding('plan'); return [cwFormFor(d.world.clubs[g.opp]), cwDefFormFor(d.world.clubs[g.opp],cwFormFor(d.world.clubs[g.opp]))]; })()`);

// --- before the game, by what the scouts know -------------------------------------------------------------------------------
const form = await lv(0), a = await see(); await lv(1); const b = await see(); await lv(2); const c = await see(); await lv(3); const e = await see();
info(JSON.stringify({ a, b, c, e }));
ok(a.men === 9 && a.chips[0] === form[0] && a.chips[1] === '?' && a.chips[2] === '?' && a.rt.every(x => x === '?') && !a.stars && !a.sty, 'nobody watching them: their shape (' + a.chips[0] + ') and who plays where, no more');
const w = L => L.map(x => x.split('–').map(Number)).map(([p, q]) => q - p);
ok(b.chips.every(x => x !== '?') && w(b.rt).every(x => x === 4) && !b.stars && !b.dan, 'a scout\'s been: how they play and press (' + b.chips.slice(1).join(', ') + '), each man\'s rating to within a few (' + b.rt[0] + ')');
ok(w(c.rt).every(x => x === 2) && c.stars === 8 && c.sty >= 8, 'a better one: nearer (' + c.rt[0] + '), his stars and his playstyle');
ok(e.rt.every(x => /^\d+$/.test(x)) && e.dan === 1 && e.rt.every((x, i) => { const [p, q] = c.rt[i].split('–').map(Number), [r, s] = b.rt[i].split('–').map(Number); return +x >= p && +x <= q && +x >= r && +x <= s; }), 'the best: every rating as it is, inside what the others said, and their danger man marked');
await page.click('#bpBody .opP [data-ctphase="def"]'); await page.waitForTimeout(150); const f = await see();
ok(f.chips[0] === form[1] && f.men === 9, 'and without the ball: ' + f.chips[0]);

// --- in the match -------------------------------------------------------------------------------------------------------------
await K(`(()=>{ hideBldg(); PREFS.seenCtl=1; CAREER.data.sc.nx.lv=1; mgPlay(CAREER.data); openMatchTac(); return 1; })()`); await page.waitForTimeout(300);
const tabs = () => page.evaluate(() => [[...document.querySelectorAll('#mtViews .bpTab')].map(x => x.textContent).join(), document.querySelectorAll('#mtTeams .bpTab').length]);
const T = await tabs(), was = await K(`JSON.stringify([rForm,rFormDef,TAC.R,TI.R,LINEUP.R])`);
await page.click('#mtViews [data-v="them"]'); await page.waitForTimeout(150); const m = await see();
await page.evaluate(() => { for(const x of document.querySelectorAll('#mtacBody .opMan, #mtacBody .opR, #mtacBody .opP .shCh')) x.click(); }); await page.waitForTimeout(100);
const now = await K(`JSON.stringify([rForm,rFormDef,TAC.R,TI.R,LINEUP.R])`), card = await page.$('#mtacBody .shCard');
ok(T[0] === 'TEAM SHEET,TACTICS,SCOUTING' && T[1] === 0 && m.men === 9 && w(m.rt).every(x => x === 4) && /BACK TO THE GAME/.test(m.foot) && m.off, 'in the match: no tab of theirs, SCOUTING the same view (' + m.rt[0] + '), BACK TO THE GAME at its foot');
ok(was === now && !card, 'and nothing on it changes them, nor opens a man\'s numbers');

// --- an exhibition: both sides, as before --------------------------------------------------------------------------------------
await K(`(()=>{ mtResume(); careerFix=null; openMatchTac(); return 1; })()`); await page.waitForTimeout(150); const X = await tabs();
ok(X[0] === 'TEAM SHEET,TACTICS' && X[1] === 2, 'not a career\'s: both sides\' tabs, as before');

process.exitCode = rep.finish();
await browser.close();
