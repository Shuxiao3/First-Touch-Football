// FOOTBALL CLASSIC, PLAYER TALKS (v286): six more ways to talk to a man, beside v285's four, each for its own man.
// PRAISE HIM: a lift (most when he's in form), and his rivals for a place sulk (half as much if he's liked). SET A TARGET:
// three goals (a forward) or three games rated 7 or better in his next five -- a lift now if he's driven; met, a lift and
// form; missed, it backfires. HIS FUTURE: a man in his contract's last season settled for twelve weeks ("his contract" off
// his mind, no fretting each week). MENTOR A KID: a leader (24 or older) takes the youngest in his place under his wing --
// both lifted, the kid coming on faster; anyone else, wasted; too young, or no kid, not on offer. CAPTAIN'S WORD: costs
// none of the month's two, once a week, and works only if the captain's liked. HINT AT THE LIST: a lazy man jolted (form
// up, training like a worker for a while); an unsettled, driven man hands in a transfer request; anyone else, worried. And
// on his card, ten in a list that scrolls, what doesn't apply greyed with why. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-talks-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Talk Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForSelector('#careerHub.show', { timeout: 5000 });

// everyone settled, nobody hurt, no talks yet; helpers: a man's hidden values set, a fresh month's talks, a man by his id
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); MGUI.noPile=true; pileHide(); window.__pwOff=true;
  d.offers=[]; d.bids=[]; d.spOff=[]; d.tm=6.5; for(const p of d.roster){ delete p.cAsk; delete p.inj; delete p.wantsOut; delete p.talkWk; p.mor=6.5; p.fm=FORM_BASE; p.until=d.season+2; }
  window.HV=(p,o)=>{ const h=hvOf(p); p.hv=HV_KEYS.map(k=>devEnc(o[k]??h[k])).join(''); };
  window.FRESH=()=>{ const d=CAREER.data; d.tk={m:talkMonth(d),n:0}; for(const p of d.roster) delete p.talkWk; };
  window.BY=id=>CAREER.data.roster.find(p=>p.id===id);
  mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(100);

// --- PRAISE HIM ---------------------------------------------------------------------------------------------------------------
let r = await K(`(()=>{ const d=CAREER.data, R=d.roster; const p=R.find(q=>q.role!=='GK'&&talkRivals(d,q).length>=1&&q.id!==d.cap&&q.id!==d.vice);
  HV(p,{ch:4}); p.fm=7.4; FRESH(); const riv=talkRivals(d,p); for(const q of riv) q.mor=6.5; const want=riv.map(q=>talkDriven(q)?-0.4:-0.25);
  const L=mgTalkDo(d,p,'praise').L, got=riv.map(q=>Math.round((q.mor-6.5)*100)/100);
  // and a liked man (the armband): half the sulking
  const was=d.cap; d.cap=p.id; FRESH(); for(const q of riv) q.mor=6.5; p.mor=6.5; const L2=mgTalkDo(d,p,'praise').L, got2=riv.map(q=>Math.round((q.mor-6.5)*100)/100); d.cap=was;
  return { mor:p.mor, L, L2, want, got, got2, n:riv.length, liked:talkLiked(d,p) }; })()`);
info('PRAISE HIM: ' + JSON.stringify(r));
ok(r.got.every((v, i) => Math.abs(v - r.want[i]) < 1e-6) && r.got2.every((v, i) => Math.abs(v - r.want[i] / 2) < 0.011) && /earned it/.test(r.L[0]) && /^Mood \+0\.8$/.test(r.L[1]) && / −0\.\d/.test(r.L[2]) && /he’s liked: less/.test(r.L2[2]),
  'PRAISE HIM, a man in form: mood +0.8, his ' + r.n + ' rival(s) for a place sulk (' + r.got.join(', ') + '), half as much when he wears the armband (' + r.got2.join(', ') + ')');

// --- SET A TARGET ---------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster; const a=R.find(q=>q.role==='ATT'), m=R.find(q=>q.role==='MID');
  HV(a,{am:8}); HV(m,{am:4}); FRESH(); a.mor=6; m.mor=6; delete a.chal; delete m.chal;
  const La=mgTalkDo(d,a,'target').L, after=a.mor, Lm=mgTalkDo(d,m,'target').L, afterM=m.mor, again=talkCan(d,a,'target');
  // the forward scores three in three games: met; the midfielder plays five at 6.5: missed
  for(let i=0;i<3;i++) mgRated(d,a,7.2,1,false,1,true);
  const metMor=a.mor, metTgt=!!a.tgt, fm=a.fm;
  for(let i=0;i<5;i++) mgRated(d,m,6.5,0,false,1,true);
  const news=(d.news||[]).slice(0,3).map(n=>n.t||n);
  return { La, Lm, up:Math.round((after-6)*100)/100, upM:Math.round((afterM-6)*100)/100, again, met:Math.round((metMor-after)*100)/100, metTgt, missed:Math.round((m.mor-afterM)*100)/100, mTgt:!!m.tgt, news }; })()`);
info('SET A TARGET: ' + JSON.stringify(r));
ok(r.up === 0.5 && r.upM === 0.1 && /^Three goals in his next five: he’s fired up/.test(r.La[0]) && /^Three games rated 7 or better/.test(r.Lm[0]) && /^He’s chasing one: 0 of 3, 5 games left/.test(r.again),
  'SET A TARGET: a driven forward fired up (+' + r.up + ', three goals), a man without drive barely (+' + r.upM + ', three 7s); one at a time (' + r.again + ')');
ok(!r.metTgt && r.met === 0.8 && !r.mTgt && r.missed === -0.5 && r.news.some(t => /hit the target/.test(t)) && r.news.some(t => /missed the target/.test(t)),
  'met (three goals in three): +' + r.met + ' and the papers say so; missed (no 7 in five): ' + r.missed);

// --- HIS FUTURE --------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster; const p=R.find(q=>q.role==='DEF'), q=R.filter(x=>x.role==='DEF')[1];
  p.until=d.season; p.mor=6; FRESH(); delete p.fut; const why0=mgWhy(d,p), fret0=talkFret(d,p);
  const L=mgTalkDo(d,p,'future').L, up=Math.round((p.mor-6)*100)/100, why1=mgWhy(d,p), fret1=talkFret(d,p), fut=p.fut-(d.weeks||0);
  q.mor=6; const Lq=mgTalkDo(d,q,'future').L, upQ=Math.round((q.mor-6)*100)/100;
  return { why0, fret0, L, up, why1, fret1, fut, Lq, upQ }; })()`);
info('HIS FUTURE: ' + JSON.stringify(r));
ok(r.why0 === 'his contract' && r.fret0 && r.up === 0.8 && r.why1 !== 'his contract' && !r.fret1 && r.fut === 12 && /off his mind/.test(r.L[0]) && r.upQ === 0.15 && /not worried/.test(r.Lq[0]),
  'HIS FUTURE: his contract\'s last season (' + r.why0 + ') -- +' + r.up + ', off his mind for ' + r.fut + ' weeks (now: ' + r.why1 + '); a man with years left, +' + r.upQ);

// --- MENTOR A KID -----------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster.filter(q=>q.role!=='GK'); for(const q of d.roster){ delete q.ment; if((q.age||0)<=KID_AGE) q.age=22; }
  const old=R.find(q=>(q.age||0)>=26&&q.id!==d.cap), kid=R.find(q=>q!==old&&q.role===old.role&&q.id!==d.cap), plain=R.find(q=>q!==old&&q!==kid&&(q.age||0)>=24&&q.id!==d.cap&&q.id!==d.vice);
  const none=talkCan(d,old,'mentor'); kid.age=19; const young=talkCan(d,kid,'mentor');
  HV(old,{ch:8}); HV(plain,{ch:3}); FRESH(); old.mor=6; kid.mor=6; plain.mor=6;
  const L=mgTalkDo(d,old,'mentor').L, upO=Math.round((old.mor-6)*100)/100, upK=Math.round((kid.mor-6)*100)/100, by=kid.ment&&kid.ment.by===old.id, wks=kid.ment&&kid.ment.until-(d.weeks||0), busy=talkCan(d,old,'mentor');
  const kid2=R.find(q=>q!==old&&q!==kid&&q!==plain); kid2.age=20;   // (a second kid: the first has his mentor)
  FRESH(); const Lp=mgTalkDo(d,plain,'mentor').L||[mgTalkDo(d,plain,'mentor').err], upP=Math.round((plain.mor-6)*100)/100;
  // the kid comes on faster: one development tick, him as he is and him without a mentor, the same week's luck
  const a=JSON.parse(JSON.stringify(kid)), b=JSON.parse(JSON.stringify(kid)); delete b.ment; a.mo=b.mo=0;
  devTick(d,a,{T:0.7,gw:0,cid:d.clubId}); devTick(d,b,{T:0.7,gw:0,cid:d.clubId});
  return { none, young, L, upO, upK, by, wks, busy, Lp, upP, kidName:kid.name, ldA:a.ld, ldB:b.ld }; })()`);
info('MENTOR A KID: ' + JSON.stringify(r));
ok(r.none === 'No one 21 or under to take on.' && /^He’s 19: too young to mentor\.$/.test(r.young),
  'MENTOR A KID greyed with why: no kid in the squad ("' + r.none + '"), or he\'s a kid himself ("' + r.young + '")');
ok(r.by && r.wks === 12 && r.upO === 0.4 && r.upK === 0.5 && /under his wing/.test(r.L[0]) && r.L.some(l => l.startsWith(r.kidName + ' +0.5')) && /^He’s mentoring .+ already\.$/.test(r.busy) && r.ldA > r.ldB,
  'a leader: ' + r.kidName + ' under his wing for ' + r.wks + ' weeks, both lifted (+' + r.upO + ', +' + r.upK + '), the kid coming on faster (' + r.ldA + ' against ' + r.ldB + '); one kid at a time');
ok(r.upP === 0 && /no teacher/.test(r.Lp[0]), 'a man who\'s no leader: wasted (' + r.Lp[0] + ')');

// --- CAPTAIN'S WORD ---------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster; const c=R.find(q=>q.id===d.cap), p=R.find(q=>q!==c&&q.role!=='GK'), p2=R.find(q=>q!==c&&q!==p&&q.role!=='GK');
  HV(c,{ch:8,te:6}); c.mor=6.5; d.tk={m:talkMonth(d),n:2}; delete d.capWk; p.mor=5; delete p.talkWk;
  const left0=talksLeft(d), self=talkCan(d,c,'captain'), L=mgTalkDo(d,p,'captain').L, up=Math.round((p.mor-5)*100)/100, left1=talksLeft(d), wk=p.talkWk, twice=talkCan(d,p2,'captain'), other=mgTalkDo(d,p2,'comfort').err||'';
  delete d.capWk; HV(c,{ch:3}); for(const t of ['leader','charis']) if(hasTrait(c,d,t)) return {err:'trait '+t};
  p2.mor=6.5; const L2=mgTalkDo(d,p2,'captain').L, dn=Math.round((p2.mor-6.5)*100)/100;
  delete d.capWk; const was=d.cap; d.cap=null; const noCap=talkCan(d,p,'captain'); d.cap=was;
  return { left0, self, L, up, left1, wk:wk===undefined?'none':wk, twice, other, L2, dn, noCap }; })()`);
info('CAPTAIN’S WORD: ' + JSON.stringify(r));
ok(r.left0 === 0 && r.left1 === 0 && r.wk === 'none' && r.up === 0.6 && /went down well/.test(r.L[0]) && /^No talks left this month/.test(r.other),
  'CAPTAIN\'S WORD with no talks left: a liked captain lifts a low man (+' + r.up + '), and it costs no talk (still ' + r.left1 + ' left, the others refused)');
ok(r.twice === 'The captain’s had a word this week.' && r.self === 'He’s the captain himself.' && r.noCap === 'You haven’t named a captain.' && r.dn === -0.2 && /didn’t want to hear it/.test(r.L2[0]),
  'once a week (' + r.twice + '); not to himself; no captain, none; a captain the room doesn\'t rate makes it worse (' + r.dn + ')');

// --- HINT AT THE LIST ----------------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster.filter(q=>q.role!=='GK'&&q.id!==d.cap&&q.id!==d.vice); const lazy=R[0], uns=R[1], calm=R[2];
  for(const q of [lazy,uns,calm]){ delete q.wantsOut; delete q.loan; delete q.hometown; delete q.jolt; }
  HV(lazy,{pro:2,am:4}); HV(uns,{am:8,pro:6}); HV(calm,{pro:7,am:4}); FRESH(); lazy.mor=6.5; lazy.fm=6.2; uns.mor=4.8; calm.mor=6.5;
  const L1=mgTalkDo(d,lazy,'listhint').L, dl=Math.round((lazy.mor-6.5)*100)/100, fm=lazy.fm, jolt=lazy.jolt-(d.weeks||0);
  FRESH(); const L2=mgTalkDo(d,uns,'listhint').L, out=!!uns.wantsOut, again=talkCan(d,uns,'listhint');
  FRESH(); const L3=mgTalkDo(d,calm,'listhint').L, dc=Math.round((calm.mor-6.5)*100)/100;
  const news=(d.news||[]).slice(0,3).map(n=>n.t||n);
  // jolted, he trains like a worker: one development tick, jolted and not, the same week's luck
  const a=JSON.parse(JSON.stringify(lazy)), b=JSON.parse(JSON.stringify(lazy)); delete b.jolt; a.mo=b.mo=0;
  devTick(d,a,{T:0.7,gw:0,cid:d.clubId}); devTick(d,b,{T:0.7,gw:0,cid:d.clubId});
  return { L1, dl, fm, jolt, L2, out, again, L3, dc, news, ldA:a.ld, ldB:b.ld }; })()`);
info('HINT AT THE LIST: ' + JSON.stringify(r));
ok(r.dl === -0.2 && r.fm === 6.5 && r.jolt === 6 && /woke him up/.test(r.L1[0]) && r.L1.includes('Form +0.3') && r.ldA > r.ldB,
  'HINT AT THE LIST, a lazy man: jolted (mood ' + r.dl + ', form to ' + r.fm + '), training like a worker for ' + r.jolt + ' weeks (' + r.ldA + ' against ' + r.ldB + ')');
ok(r.out && /transfer request/.test(r.L2[0]) && r.news.some(t => /handed in a transfer request/.test(t)) && r.again === 'He wants to leave already.' && r.dc === -0.5 && /worried now/.test(r.L3[0]),
  'an unsettled, driven man hands in a transfer request (the papers say so; not on offer again); anyone else, worried (' + r.dc + ')');

// --- ON HIS CARD: TEN, IN A LIST THAT SCROLLS -------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; FRESH(); delete d.capWk; for(const p of d.roster){ delete p.tgt; delete p.ment; delete p.wantsOut; } mgSave(d); renderHub(); return 1; })()`);
const pid = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.id===d.cap); p.age=Math.max(24,p.age||24); return p.id; })()`);
await page.click('#chCampus [data-bldg="squad"]'); await page.waitForSelector('#bldgPanel.show'); await page.waitForTimeout(200);
await page.evaluate(id => document.querySelector(`#bpBody .laRows .laRow[data-pid="${id}"]`).click(), pid); await page.waitForTimeout(150);   // (v353, layout A: MOOD's row, him in short)
await page.click('#bpBody .laR .laCard .laActs [data-mg="talkopen"]'); await page.waitForTimeout(200);   // (his short card's TALK: HOW TO PUT IT on his full card)
const panel = () => page.evaluate(() => { const B = document.getElementById('bpBody'), g = B.querySelector('.tkGrid'), c = B.querySelector('.mgPaneR .mgCard'), box = B.querySelector('.mgPaneR');
  const tabs = c && c.querySelector('.mgSideT.back'), bb = box.getBoundingClientRect(), tb = tabs && tabs.getBoundingClientRect();
  return g ? { opts: [...g.querySelectorAll('.tkOpt')].map(b => (b.disabled ? '-' : '') + b.querySelector('b').textContent + (b.disabled ? '=' + b.querySelector('span').textContent : '')),
    scrolls: g.scrollHeight > g.clientHeight + 4, seen: [...g.querySelectorAll('.tkOpt')].every(b => b.getBoundingClientRect().top <= g.getBoundingClientRect().bottom - 18), more: (B.querySelector('.tkWrap .plMore') || {}).textContent || '', tabsIn: tb ? tb.bottom <= bb.bottom : false } : null; });
let p = await panel();
info('his card, HOW TO PUT IT: ' + JSON.stringify(p));
ok(p && p.opts.length === 10 && p.opts.join().replace(/=[^,]*/g, '').replace(/-/g, '') === 'COMFORT HIM,PRAISE HIM,CHALLENGE HIM,SET A TARGET,PROMISE GAMES,HIS FUTURE,MENTOR A KID,CAPTAIN’S WORD,REPRIMAND HIM,HINT AT THE LIST'
  && p.opts.includes('-CAPTAIN’S WORD=He’s the captain himself.') && p.opts.filter(o => o.startsWith('-')).length <= 2 && p.tabsIn,
  'ten ways on his card, the captain\'s own greyed with why (' + p.opts.filter(o => o.startsWith('-')).join('; ') + '); the card\'s tabs on it');
for(const [w, h] of [[844, 340], [640, 360]]){
  await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(250); p = await panel();
  ok(p && (p.more ? p.scrolls && /^\d+ MORE$/.test(p.more) : p.seen) && p.tabsIn, w + 'x' + h + ': the list scrolls (' + (p.more || 'every way at least in sight, the ways a name each since v322') + ' on its fade); the card\'s tabs stay on it (' + JSON.stringify(p && { scrolls: p.scrolls, more: p.more, seen: p.seen, tabsIn: p.tabsIn }) + ')');
}
await page.setViewportSize({ width: 852, height: 393 }); await page.waitForTimeout(200);
// no talks left: the row offers the captain's word; in the list only it, the rest greyed under NO TALKS LEFT
const other = await K(`(()=>{ const d=CAREER.data; d.tk={m:talkMonth(d),n:2}; MGUI.talkOpen=null; const p=d.roster.find(q=>q.id!==d.cap&&q.role!=='GK'); MGUI.sel=p.id; mgSide='mind'; paintBuilding(); return p.id; })()`);
await page.waitForTimeout(150);
const btn = await page.evaluate(() => (document.querySelector('#bpBody .mindTalk [data-mg="talkopen"]') || {}).textContent || '');
await page.click('#bpBody .mindTalk [data-mg="talkopen"]'); await page.waitForTimeout(200);
p = await panel(); const hd = await page.evaluate(() => (document.querySelector('#bpBody .tkHd em') || {}).textContent || '');
ok(btn === 'CAPTAIN’S WORD' && hd === 'NO TALKS LEFT' && p.opts.filter(o => !o.startsWith('-')).join() === 'CAPTAIN’S WORD',
  'no talks left: CAPTAIN\'S WORD on his row (' + btn + '); in the list, ' + hd + ', only the captain\'s word to tap');
await page.click('#bpBody .tkOpt[data-k="captain"]'); await page.waitForTimeout(250);
const after = await page.evaluate(() => ({ said: (document.querySelector('#bpBody .mindSaid') || {}).textContent || '', done: (document.querySelector('#bpBody .mindDone') || {}).textContent || '' }));
ok(/had a word/.test(after.said) && after.done === 'NO TALKS LEFT' && (await K('talksLeft(CAREER.data)')) === 0,
  'the captain had his word (' + after.said + '); then NO TALKS LEFT till next month');

process.exitCode = rep.finish();
await browser.close();
