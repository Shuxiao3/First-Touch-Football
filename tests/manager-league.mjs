// FOOTBALL CLASSIC, THE TABLE, THE FIXTURES AND THE SEASON'S NUMBERS (v399). A tap on the hub's next game opens the table
// over the hub; FIXTURES and STATS are beside it, then the playoffs and the cups you're in. TABLE: any division's fourteen,
// yours lit. FIXTURES: what's coming (the day, home or away, where they are in the table, no rating) and what's been
// played, the last first. STATS: any division's best ten of each kind, in order, the best of yours always among them. On
// four screens nothing is cut off. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-league-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'League Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });
const play = n => K(`(()=>{ const d=CAREER.data; window.__pwOff=true; window.__nightOff=true; for(let i=0,g=0;i<${n}&&g++<400;){ if(d.wday==='mon'||!mgNextGame(d)){ mgForward(d); continue; } mgPlayGame(d); i++; } MGUI.noPile=true; d.press=null; d.pile=null; d.offers=[]; MGUI.seq=null; pileHide(); mgSave(d); renderHub(); return [d.md,d.tier]; })()`);
await K(`(()=>{ const d=CAREER.data; INJ_OFF=true; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); return 1; })()`);
info('played: ' + JSON.stringify(await play(9)));
const tabs = () => page.$$eval('#brPane .brHead .brT', b => b.map(x => x.textContent.trim() + (x.classList.contains('on') ? '*' : '')).join());
const tap = async s => { await page.click(s); await page.waitForTimeout(120); };

// --- the table ----------------------------------------------------------------------------------------------------------------
await tap('#chNextB');
let T = await tabs(), r = await page.evaluate(() => ({ rows: [...document.querySelectorAll('#brPane .lgR:not(.hd)')].map(e => [e.querySelector('span').textContent, ...[...e.querySelectorAll('b')].map(b => +b.textContent)]), me: document.querySelectorAll('#brPane .lgR.me').length, up: document.querySelectorAll('#brPane .lgR.up').length, po: document.querySelectorAll('#brPane .lgR.po').length }));
const want = await K(`(()=>{ const d=CAREER.data; return mgTable(d,d.tier).map(r=>[mgNameOf(d,r.id),r.p,r.w,r.d,r.l,r.gd,r.pts]); })()`);
ok(T === 'TABLE*,FIXTURES,STATS' && JSON.stringify(r.rows) === JSON.stringify(want) && r.me === 1 && r.up === 2 && r.po === 3, 'the hub\'s next game opens the table, ' + r.rows.length + ' clubs, yours lit, two going up and three in the playoffs marked (' + T + ')');
await tap('#brPane [data-br="div"][data-k="4"]');
r = await page.evaluate(() => ({ n: document.querySelectorAll('#brPane .lgR:not(.hd)').length, me: document.querySelectorAll('#brPane .lgR.me').length, dn: document.querySelectorAll('#brPane .lgR.dn').length, up: document.querySelectorAll('#brPane .lgR.up, #brPane .lgR.po').length, on: document.querySelector('#brPane .lgB.on').textContent, all: [...document.querySelectorAll('#brPane .lgD .lgB')].map(e => e.textContent).join() }));
ok(r.n === 14 && !r.me && r.dn === 3 && !r.up && r.on === 'Premier' && r.all === 'Division 2,Division 1,National,Premier', 'any other division\'s a tap away, by its own name: ' + r.all + '; the Premier\'s three going down marked');

// --- the fixtures -------------------------------------------------------------------------------------------------------------
await tap('#brPane .brHead [data-k="fx"]');
const fx = () => page.evaluate(() => { const C = [...document.querySelectorAll('#brPane .lgC')], t = e => e.innerText.replace(/\s+/g, ' ').trim(); return C.map(c => [...c.querySelectorAll('.lgF')].map(e => ({ d: e.querySelector('.md').textContent, n: e.querySelector('.nm').firstChild.textContent, h: !!e.querySelector('.h svg'), x: t(e.lastElementChild), next: e.classList.contains('next'), cup: e.classList.contains('cup') }))); });
let F = await fx(), W = await K(`(()=>{ const d=CAREER.data, T=mgTable(d,d.tier), on=i=>ordinal(T.findIndex(r=>r.id===i)+1), A=[], B=[]; d.lg[d.tier].fx.forEach((day,i)=>{ const m=day.find(x=>x[0]===d.clubId||x[1]===d.clubId), h=m[0]===d.clubId, o=h?m[1]:m[0]; (m[2]==null?A:B).push([daySay(wkN0(mdWeek(i+1),5),'s'),mgNameOf(d,o),h,m[2]==null?on(o):(h?m[2]:m[3])+'–'+(h?m[3]:m[2])]); }); return [A,B.reverse()]; })()`);
const same = (a, b) => a.length === b.length && a.every((x, i) => x.d === b[i][0] && x.n === b[i][1] && x.h === b[i][2] && x.x === b[i][3]);
ok(same(F[0], W[0]) && same(F[1], W[1]) && F[0][0].next && F[0].filter(x => x.next).length === 1, 'the fixtures: ' + F[0].length + ' to come with the day, home or away and where they are in the table (' + F[0][0].d + ', ' + F[0][0].n + ', ' + F[0][0].x + '), the next one lit, and ' + F[1].length + ' results, the last first');
ok(!/\b[4-9]\d\b/.test(F[0].map(x => x.x).join(' ')), 'and no club\'s rating on any of them');

// --- the numbers --------------------------------------------------------------------------------------------------------------
await tap('#brPane .brHead [data-k="st"]');
const st = () => page.evaluate(() => [...document.querySelectorAll('#brPane .lgCs .lgC')].map(c => ({ h: c.querySelector('.lgH').textContent, r: [...c.querySelectorAll('.lgN')].map(e => [+e.querySelector('i').textContent, e.querySelector('span').textContent, +e.querySelector('b').textContent, e.classList.contains('me')]) })));
let S = await st(); const top = await K(`(()=>{ const d=CAREER.data, P=d.div[d.tier].flatMap(id=>mgPlayersOf(d,id)), m=k=>Math.max(...P.map(p=>p[k]||0)); return [m('goals'),m('as'),m('cs')]; })()`);
const down = L => L.slice(0, 9).every((x, i) => !i || x[2] <= L[i - 1][2]);
ok(S.map(c => c.h).join() === 'Goals,Assists,Clean sheets' && S.every((c, i) => c.r.length && c.r.length <= 10 && c.r[0][2] === top[i] && down(c.r)) && S.every(c => c.r.some(x => x[3])), 'STATS: goals, assists and clean sheets, the best ten of each, yours among them (top: ' + S.map(c => c.r[0][1] + ' ' + c.r[0][2]).join(', ') + ')');
await tap('#brPane [data-br="view"][data-k="r"]'); const R = await st(); await tap('#brPane [data-br="view"][data-k="c"]'); const C = await st();
ok(R.map(c => c.h).join() === 'Best rated,Keepers,Under 21' && R[0].r.length === 10 && down(R[0].r) && C.map(c => c.h).join() === 'Scored,Let in,Clean sheets' && down(C[0].r) && C[1].r.slice(0, 9).every((x, i, a) => !i || x[2] >= a[i - 1][2]), 'RATINGS (the season\'s, the keepers\', the under 21s\') and CLUBS (scored, let in, clean sheets)');
await tap('#brPane [data-br="div"][data-k="3"]'); const O = await st(); ok(O.every(c => c.r.length === 10 && !c.r.some(x => x[3])), 'another division\'s numbers the same way');

// --- nothing cut off, on four screens ------------------------------------------------------------------------------------------
for(const [w, h] of [[852, 393], [740, 360], [667, 375], [568, 320]]){ await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250); const bad = [];
  for(const k of ['lt', 'fx', 'st']){ await tap('#brPane .brHead [data-k="' + k + '"]');
    bad.push(...await page.evaluate(k => { const s = document.querySelector('#brPane .brStage').getBoundingClientRect(), out = []; for(const e of document.querySelectorAll('#brPane .lgPg, #brPane .lgFx, #brPane .lgB, #brPane .lgH')){ const r = e.getBoundingClientRect(); if(r.left < s.left - 1 || r.right > s.right + 1 || r.top < s.top - 1 || r.bottom > s.bottom + 1 || (e.matches('.lgB, .lgH') && e.scrollWidth > e.clientWidth + 1)) out.push(k + ' ' + e.className + ' ' + e.textContent.slice(0, 12)); } for(const e of document.querySelectorAll('#brPane .lgR span, #brPane .lgF .nm')) if(e.scrollWidth > e.clientWidth + 1) out.push(k + ' cut ' + e.textContent); return out; }, k)); }
  ok(!bad.length, w + 'x' + h + ': the three pages whole' + (bad.length ? ' -- ' + bad.slice(0, 5).join('; ') : '')); }
await page.setViewportSize({ width: 852, height: 393 });
await page.click('#brPane [data-br="x"]'); await page.waitForTimeout(150);
ok(await page.evaluate(() => !document.getElementById('brPane').classList.contains('on') && document.getElementById('careerHub').classList.contains('show')), 'its X: back on the hub');

process.exitCode = rep.finish();
await browser.close();
