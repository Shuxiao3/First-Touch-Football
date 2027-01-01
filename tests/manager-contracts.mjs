// FOOTBALL CLASSIC, CONTRACTS (v110). CONTRACT TALKS: offer a man less than he asks, or a longer deal for less. The least
// he'd take is his ask less his give -- the young the most, a man after a fine season the least; a happy man a little more,
// an unhappy one less; a longer deal worth more to an older man -- and never under what he's on when he's worth more. At it
// or over, he signs for what you offered; a little under, he comes back with a figure (MEET IT); further under, or under
// it twice, he walks out (a point off his mood, no talk of terms for four weeks, and if he was asking he stops). On his
// card (OR OFFER − / +, OFFER, MEET IT; v353, layout A: the Squad's CONTRACTS, him in short -- NOW, WANTS, RENEW, OFFER LESS
// to his card's deal side, LET GO) and on his paper. DEALS RUNNING OUT: a paper of your men whose deals end with the
// season -- at the winter break, in the league's last four weeks and through the playoffs -- RENEW, LET GO, or TALK TERMS
// on his card. THE GOLDEN BOOT won by one of yours: the league's prize, on the summer's first paper. And the youngsters a
// new world is made with. On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-contracts-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
const top = () => page.innerText('#pileModal .ofCard').catch(() => '');
// through the visits (OK, or LATER for a decision) till the one in says `re` -- each click waits for the next man
const toPaper = async re => { for(let i = 0; i < 16; i++){ const t = await top(); if(re.test(t)) return true; const b = await page.$('#pileModal .ofB [data-pile="next"]') || await page.$('#pileModal .ofB [data-pile="later"]'); if(!b) return false; await b.click();
  for(let w = 0; w < 30 && (await top()) === t; w++) await page.waitForTimeout(50); } return false; };
const click = async sel => { await page.click(sel); await page.waitForTimeout(90); };
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Ade Moss'); await page.fill('#mgClubIn', 'Contract Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 }); await page.waitForTimeout(150);
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); pileHide();
  window.HV=(o)=>{ const k=['lr','pro','ad','rs','du','ch','te','am','lo'], v=Object.assign({lr:5.5,pro:5.5,ad:5.5,rs:5.5,du:5.5,ch:5.5,te:5.5,am:5.5,lo:5.5},o); return k.map(x=>devEnc(v[x])).join(''); };
  // a man made plain for a test: rated 65 (worth hundreds a week -- v120's wages: a 70 is near a thousand), no traits, settled, no season to speak of, two seasons left
  window.PLAIN=(p,o)=>Object.assign(p,{ovr:65, mor:6, hv:HV({}), rn:10, rs:62, goals:0, as:0, cs:0, hist:[], evs:[], since:d.season-1, until:d.season+1, wage:100, age:27},o||{});
  for(const p of d.roster){ delete p.cAsk; delete p.cTalk; delete p.cTalkNo; delete p.cNot; delete p.wantsOut; }
  return 1; })()`);

// --- THE YOUNGSTERS a new world is made with ------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, all=Object.values(d.world.clubs).flatMap(c=>c.players).concat(d.roster), y=all.filter(p=>p.age<=22).length;
  return { mine:d.roster.filter(p=>p.age<=22).length, n:d.roster.length, share:+(y/all.length).toFixed(2), men:all.length, min:Math.min(...all.map(p=>p.age)), kids:all.filter(p=>p.age===17).length }; })()`);
info('the youngsters: ' + JSON.stringify(r));
ok(r.share >= 0.22 && r.share <= 0.38 && r.min === 17 && r.kids > 0,
  'a new world: about three in ten of its men 22 or under (' + Math.round(r.share * 100) + '% of ' + r.men + ', some of 17; it was one in ten); ' + r.mine + ' of your ' + r.n);

// --- THE LEAST HE'D TAKE: his ask less his give -----------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.role!=='GK'&&!q.loan), keep=JSON.parse(JSON.stringify(p));
  const fl=(o,y)=>{ PLAIN(p,o); const a=mgRenewWage(d,p); return +(cFloor(d,p,y||2)/a).toFixed(3); };
  const out={ y20:fl({age:20}), y22:fl({age:22}), a27:fl({age:27}), f27:fl({age:27,goals:19}), happy:fl({age:27,mor:8}), sour:fl({age:27,mor:3}),
    v32y4:fl({age:32},4), v32y1:fl({age:32},1), a27y4:fl({age:27},4), y20y4:fl({age:20},4) };
  PLAIN(p,{age:20}); p.wage=mgRound(mgRenewWage(d,p)*0.97); out.onWage=+(cFloor(d,p,2)/p.wage).toFixed(3);
  for(const k of Object.keys(keep)) p[k]=keep[k]; return out; })()`);
info('the least he\'d take, against his ask: ' + JSON.stringify(r));
const near = (x, y) => Math.abs(x - y) <= 0.015;
ok(near(r.y20, 0.85) && near(r.y22, 0.90) && near(r.a27, 0.95) && near(r.f27, 0.98),
  'the young give the most: at 20 he\'d take ' + r.y20 + ' of his ask, at 22 ' + r.y22 + '; at 27 ' + r.a27 + '; after a fine season (19 goals) ' + r.f27);
ok(near(r.happy, 0.92) && near(r.sour, 0.99), 'a happy man gives a little more (' + r.happy + '), an unhappy one less (' + r.sour + ')');
ok(near(r.v32y4, 0.83) && r.v32y1 === 1 && near(r.a27y4, 0.89) && near(r.y20y4, 0.83) && r.onWage === 1,
  'a longer deal for less: four seasons at 32 and he\'d take ' + r.v32y4 + ', at 27 ' + r.a27y4 + ', at 20 ' + r.y20y4 + '; one season at 32, nothing under his ask; and never under what he\'s on when he\'s worth more');

// --- WHAT HE SAYS: he signs, he comes back with a figure, or he walks out ----------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, R=d.roster.filter(q=>q.role!=='GK'&&!q.loan), out={};
  const a=PLAIN(R[0]), askA=mgRenewWage(d,a), flA=cFloor(d,a,3), m0=a.mor, ra=mgOffer(d,a.id,flA,3);
  out.take={ ok:!!ra.ok, wage:a.wage, fl:flA, ask:askA, seasons:a.until-d.season, mor:+(a.mor-m0).toFixed(2) };
  const b=PLAIN(R[1]), askB=mgRenewWage(d,b), flB=cFloor(d,b,2), rb=mgOffer(d,b.id,mgRound(flB-askB*0.04),2);
  out.counter={ c:rb.counter, fl:flB, ask:askB, mid:mgRound(flB+(askB-flB)/2), talk:!!cTalkOf(d,b) };
  const em=mgMeetC(d,b.id); out.meet={ err:em, wage:b.wage, seasons:b.until-d.season, talk:!!b.cTalk };
  const c=PLAIN(R[2]), askC=mgRenewWage(d,c), flC=cFloor(d,c,2), m1=c.mor, r1=mgOffer(d,c.id,mgRound(flC-askC*0.04),2), r2=mgOffer(d,c.id,mgRound(flC-askC*0.04),2);
  out.twice={ first:r1.counter, sulk:!!r2.sulk, mor:+(c.mor-m1).toFixed(2), ban:cTalkBan(d,c), wage:c.wage };
  const e=PLAIN(R[3]); e.cAsk={wage:mgRenewWage(d,e),wk:d.weeks||0}; const n0=d.news[0], m2=e.mor, re=mgOffer(d,e.id,mgRound(mgRenewWage(d,e)*0.7),2), fresh=[]; for(const x of d.news){ if(x===n0) break; fresh.push(x.t); }
  const mor=+(e.mor-m2).toFixed(2), asking=!!e.cAsk, cNot=e.cNot-(d.weeks||0), ban=cTalkBan(d,e), again=mgOffer(d,e.id,mgRenewWage(d,e),2), full=mgRenew(d,d.roster.indexOf(e),2);
  out.insult={ sulk:!!re.sulk, mor, asking, cNot, ban, news:fresh.find(t=>/insult/.test(t))||'', again:again.msg||'', full, wage:e.wage, ask:mgRenewWage(d,e) };
  return out; })()`);
info('talks: ' + JSON.stringify(r));
ok(r.take.ok && r.take.wage === r.take.fl && r.take.fl < r.take.ask && r.take.seasons === 3 && r.take.mor === 0.25,
  'at the least he\'d take (a three-season deal, $' + r.take.fl + ' of his $' + r.take.ask + '): he signs for it, to three seasons on -- pleased, if less than if he\'d had his ask');
ok(r.counter.c === r.counter.mid && r.counter.c > r.counter.fl && r.counter.c < r.counter.ask && r.counter.talk && !r.meet.err && r.meet.wage === r.counter.c && r.meet.seasons === 2 && !r.meet.talk,
  'a little under it: he comes back halfway to his ask ($' + r.counter.c + ': the least he\'d take $' + r.counter.fl + ', his ask $' + r.counter.ask + '); MEET IT and he signs for that');
ok(r.twice.first && r.twice.sulk && r.twice.mor === -1 && r.twice.ban === 4 && r.twice.wage === 100,
  'under it again after his figure: he\'s had enough -- a point off his mood, no talk of terms for four weeks, his deal as it was');
ok(r.insult.sulk && r.insult.mor === -1 && !r.insult.asking && r.insult.cNot === 8 && r.insult.ban === 4 && /took that as an insult/.test(r.insult.news) && /won’t talk terms for 4 more weeks/.test(r.insult.again) && r.insult.full === null && r.insult.wage === r.insult.ask,
  'far under (70% of his ask, while he was asking): an insult -- he stops asking (for eight weeks), no talk of terms for four (' + r.insult.again + '); his ask in full still signs him');

// --- ON HIS CARD: OR OFFER − / +, OFFER, MEET IT ------------------------------------------------------------------------------
// (v366: the Squad's Contracts, his row tapped -- him in short: NOW, WANTS, TIME LEFT, VALUE, POTENTIAL, MOOD; RENEW, CUT, LIST;
// RENEW, on the same card a wage and a length to step, and OFFER; his answer there too; CANCEL, him in short again)
const short = () => page.evaluate(() => { const C = document.querySelector('#bpBody .laR .laCard'); return C ? { boxes: [...C.querySelectorAll('.laBox')].map(e => (e.querySelector('i') || {}).textContent + '=' + (e.querySelector('b') || {}).textContent).join(','),
  steps: [...C.querySelectorAll('.m7St')].map(e => e.querySelector('b').textContent + '=' + e.querySelector('strong').textContent + [...e.querySelectorAll('button')].map(b => b.disabled ? '#' : '.').join('')).join(','),
  btns: [...C.querySelectorAll('.laActs .laBtn')].map(e => e.textContent + (e.disabled ? '#' : '')).join(','), tag: (C.querySelector('.laLine .laTag') || {}).textContent || '', no: (C.querySelector('.laActs .laBtn[disabled]') || { dataset: {} }).dataset.xpl || '' } : null; });
const card = async pid => { await K(`(()=>{ pileHide(); curTab.squad='Contracts'; openBuilding('squad'); MGUI.offer=null; MGUI.msg=''; paintBuilding(); return 1; })()`); await page.waitForTimeout(150);
  await click(`#bpBody .laRow[data-pid="${pid}"]`); const s = await short(); await click('#bpBody .laR .laActs [data-k="sqMode"][data-v="deal"]'); return s; };   // (his row, then RENEW)
const ids = await K(`(()=>{ const d=CAREER.data, R=d.roster.filter(q=>q.role!=='GK'&&!q.loan); PLAIN(R[4],{age:20}); PLAIN(R[5],{age:27,goals:19}); PLAIN(R[6],{age:27}); return [R[4].id,R[5].id,R[6].id]; })()`);
const us = n => '$' + n.toLocaleString('en-US');
const s0 = await card(ids[0]), a0 = await short();
const askY = await K(`mgRenewWage(CAREER.data, CAREER.data.roster.find(p=>p.id===${ids[0]}))`), leftY = await K(`m7Left(CAREER.data, CAREER.data.roster.find(p=>p.id===${ids[0]}))[0]`), valY = await K(`money(mgValue(CAREER.data, CAREER.data.roster.find(p=>p.id===${ids[0]})))`);
info('him in short: ' + JSON.stringify(s0) + ', renewing: ' + JSON.stringify(a0));
ok(s0 && s0.boxes.startsWith('NOW=$100/wk,WANTS=' + us(askY) + '/wk,TIME LEFT=' + leftY + ',VALUE=' + valY + ',POTENTIAL=') && /^RENEW,CUT,LIST#?$/.test(s0.btns) && !s0.steps,
  'his row tapped, him in short (v366): NOW $100/wk, WANTS ' + us(askY) + '/wk, ' + leftY + ' left, his value, potential and mood; ' + s0.btns);
await click('#bpBody [data-mg="ofr"][data-dir="-1"]');
const stepped = await K(`MGUI.offer&&MGUI.offer.w`), a1 = await short();
await click('#bpBody [data-mg="yrs"][data-dir="1"]'); const yrs = (await short()).steps.split(',LENGTH')[1]; await click('#bpBody [data-mg="yrs"][data-dir="-1"]');
await click('#bpBody .laActs [data-mg="offer"]');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.id===${ids[0]}); return { wage:p.wage, msg:MGUI.msg, until:p.until-d.season }; })()`);
ok(a0.steps.startsWith('WAGE A WEEK=' + us(askY) + '.#,LENGTH=2 years') && a0.btns === 'OFFER,CANCEL' && a1.steps.startsWith('WAGE A WEEK=' + us(stepped) + '..') && yrs.startsWith('=3 years') && stepped < askY && r.wage === stepped && /signs for/.test(r.msg),
  'RENEW: the wage at his ask (' + us(askY) + ', no more than that) and two years; − takes it down (' + us(stepped) + '), + a year on it; OFFER, and a lad of 20 signs for it ("' + r.msg + '")');
await card(ids[1]);
await click('#bpBody [data-mg="ofr"][data-dir="-1"]'); await click('#bpBody .laActs [data-mg="offer"]');
const msg1 = await K('MGUI.msg'), cnt = await K(`(()=>{ const p=CAREER.data.roster.find(q=>q.id===${ids[1]}); return p.cTalk?p.cTalk.cnt:0; })()`);
const s1 = await short();
await click('#bpBody .laR .laActs [data-mg="meetc"]');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.id===${ids[1]}); return { wage:p.wage, ask:mgRenewWage(d,p), msg:MGUI.msg, talk:!!p.cTalk }; })()`);
info('his figure: ' + JSON.stringify(s1));
ok(/comes back: he’ll sign for/.test(msg1) && s1 && s1.boxes.includes('HE’LL SIGN FOR=' + us(cnt) + '/wk') && /^MEET \$/.test(s1.btns)
   && r.wage === cnt && r.wage < r.ask && r.wage > 100 && !r.talk && /signed a new deal/.test(r.msg),
  'after a fine season, 5% under his ask: he comes back with a figure (HE’LL SIGN FOR, and MEET in OFFER\'s place), and MEET signs him for it ($' + r.wage + ' of $' + r.ask + ')');
await card(ids[2]);
for(let i = 0; i < 7; i++) await click('#bpBody [data-mg="ofr"][data-dir="-1"]');
await click('#bpBody .laActs [data-mg="offer"]');
const s2 = await short(), msg2 = await K('MGUI.msg'); if(/OFFER|CANCEL/.test(s2.btns)) await click('#bpBody .laActs [data-k="sqMode"][data-v=""]');
const s3 = await short();
info('an insult: ' + JSON.stringify({ s2, s3 }));
ok(/insult/.test(msg2) && s3 && s3.tag === 'NO TALKS · 4 WK' && /^RENEW,CUT,/.test(s3.btns),
  'seven steps down (65% of his ask): an insult -- NO TALKS · 4 WK on his card');
await click('#bpBody .laActs [data-k="sqMode"][data-v="deal"]'); const s4 = await short(); await click('#bpBody [data-mg="ofr"][data-dir="-1"]'); const s5 = await short();
ok(s4.btns === 'OFFER,CANCEL' && s5.btns === 'OFFER#,CANCEL' && s5.no === 'He won’t talk terms for 4 weeks.', 'RENEW till then: his ask still signs him; a penny under it, OFFER greyed ("' + s5.no + '")');
await K(`(()=>{ hideBldg(); return 1; })()`).catch(() => {});

// --- IN YOUR OFFICE: a man asking, OFFER with a figure on it; then MEET IT ----------------------------------------------------
await K(`(()=>{ const d=CAREER.data, R=d.roster.filter(q=>q.role!=='GK'&&!q.loan), p=PLAIN(R[7],{age:27,goals:19}); p.cAsk={wage:mgRenewWage(d,p),wk:d.weeks||0}; window.ASKER=p.id;
  d.offers=[]; d.spOff=[]; d.bids=[]; d.wday='mon'; d.phase='league'; d.md=5; MGUI.offer=null; MGUI.years=2; pileBuild(d,{dev:null}); d.pile.opened=false; mgSave(d); renderHub(); pileShow(d,true); return 1; })()`);
await page.waitForTimeout(120);
const onIt = await toPaper(/I want a new deal/);
const p0 = await top(), tip0 = await page.$$eval('#pileModal .ofF [data-tip]', ns => ns.map(n => n.dataset.tip).join(' '));
const btns0 = await page.$$eval('#pileModal .ofB .prBtn:not(.ofPm)', ns => ns.map(n => n.querySelector('span').textContent.trim()));
await click('#pileModal [data-pile="ofr"][data-dir="-1"]');
const p1 = await top();
await click('#pileModal .ofB .prBtn:not(.ofPm)[data-pile="offer"]');
const p2 = await top(), btns2 = await page.$$eval('#pileModal .ofB .prBtn:not(.ofPm)', ns => ns.map(n => n.querySelector('span').textContent.trim()));
await click('#pileModal .ofB [data-pile="meetc"]');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.id===ASKER); return { wage:p.wage, ask:mgRenewWage(d,p), asking:!!p.cAsk, live:pileLeft(d).some(x=>x.k==='contract'&&x.pid===p.id) }; })()`);
info('his paper: ' + JSON.stringify({ p0: p0.split('\n').slice(0, 4), btns0, p2: p2.split('\n').slice(-3), btns2 }));
ok(onIt && /ASKS/.test(p0) && /OFFER/.test(p0) && /won’t go far under it/.test(tip0) && /^GIVE IT HIM,OFFER,NOT NOW(,LATER)?$/.test(btns0.join()) && p1 !== p0,
  'he comes in and asks (v408): what he\'s on, what he asks (how far he\'d go on a press and hold), OFFER with − and +; GIVE IT HIM, OFFER, NOT NOW');
ok(/I’ll sign for \$[\d,.]+K? a week/.test(p2) && btns2[0] === 'MEET IT' && !r.asking && !r.live && r.wage < r.ask,
  'OFFER a step under: "I’ll sign for $..." and MEET IT in place of GIVE IT HIM; met, he\'s signed ($' + r.wage + ' of $' + r.ask + ') and off he goes');

// --- DEALS RUNNING OUT ----------------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, due={}; const wk0=d.wkN; for(const [ph,md,wk] of [['summer',0,1],['summer',0,20],['summer',0,21],['league',10],['winter',7],['winter',13],['league',21],['league',22],['playoffs',26]]){ d.phase=ph; d.md=md; d.day=wk||1; due[ph+md+(wk?'w'+wk:'')]=pileEndingDue(d); } d.wkN=wk0; d.day=1;   // (v153: the season's first Monday too; v377: pre-season's, the men back)
  for(const p of d.roster){ p.until=d.season+1; delete p.cGo; delete p.cAsk; delete p.cTalk; delete p.cTalkNo; delete p.wantsOut; }
  const E=d.roster.filter(p=>!p.loan).slice(0,3); for(const p of E){ p.until=d.season; p.hv=HV({}); } window.ENDS=E.map(p=>p.id);
  d.offers=[]; d.spOff=[]; d.bids=[]; d.phase='league'; d.md=22; d.wday='mon'; MGUI.years=2; pileBuild(d,{dev:null}); d.pile.opened=false; mgSave(d); renderHub(); pileShow(d,true);
  return { due, n:pileLeft(d).filter(x=>x.k==='ending').length }; })()`);
await page.waitForTimeout(120);
const onEnd = await toPaper(/My deal’s up this summer/);
const e0 = await top();
const pips0 = await page.$$eval('#pileModal .prPips i', ns => ns.length), who0 = await K(`(()=>{ const d=CAREER.data, x=pileLeft(d).find(y=>y.k==='ending'); return ofSay(d,x).key; })()`), eb = await page.$$eval('#pileModal .ofB .prBtn:not(.ofPm)', ns => ns.map(n => n.querySelector('span').textContent.trim()));
const ends = await K('ENDS');
info('deals running out: ' + JSON.stringify({ due: r.due, n: r.n, onEnd, e0: e0.split('\n').slice(0, 5), pips0 }));
ok(!r.due.summer0w1 && r.due.summer0w20 && !r.due.summer0w21 && !r.due.winter7 && r.due.winter13 && r.due.league22 && r.due.playoffs26 && !r.due.league10 && !r.due.league21 && onEnd && who0 === ends[0] && pips0 >= 3 && eb.slice(0, 3).join() === 'RENEW,TALK TERMS,LET HIM GO',
  'DEALS RUNNING OUT: on the season\'s first Monday (v153), at the winter break, in the league\'s last four weeks and the playoffs (not between) -- each of the three comes in on his own (v408), with RENEW, TALK TERMS and LET HIM GO');
await click(`#pileModal [data-pile="erenew"][data-pid="${ends[0]}"]`);
await click(`#pileModal [data-pile="ego"][data-pid="${ends[1]}"]`);
const e1 = await top(), who1 = await K(`(()=>{ const d=CAREER.data, x=pileLeft(d).find(y=>y.k==='ending'); return ofSay(d,x).key; })()`);
r = await K(`(()=>{ const d=CAREER.data, a=d.roster.find(p=>p.id===ENDS[0]), b=d.roster.find(p=>p.id===ENDS[1]); return { renewed:a.until-d.season, wage:a.wage, ask:mgRenewWage(d,a), gone:b.cGo===d.season, news:d.news.slice(0,3).map(n=>n.t), left:mgEnding(d).map(p=>p.id) }; })()`);
ok(r.renewed === 2 && r.wage === r.ask && r.gone && r.news.some(t => /will leave when his deal ends/.test(t)) && who1 === ends[2] && /My deal’s up this summer/.test(e1) && r.left.length === 1 && r.left[0] === ends[2],
  'RENEW: a new deal at what he asks, two seasons on; LET HIM GO: he\'ll leave when his deal ends (the news says so); the last of the three is in now');
await click('#pileModal .ofB [data-pile="eterms"]');
await page.waitForSelector('#bldgPanel.show', { timeout: 2000 });
r = await K(`(()=>{ const d=CAREER.data; return { sel:MGUI.sel, bld:curBldg, tab:curTab.squad, card:document.getElementById('bpBody').textContent, ofr:!!document.querySelector('#bpBody [data-mg="ofr"]'), live:pileLeft(d).some(x=>x.k==='ending') }; })()`);
ok(r.sel === ends[2] && r.bld === 'squad' && r.tab === 'Contracts' && r.ofr && /WAGE A WEEK/.test(r.card) && /LENGTH/.test(r.card) && r.live,
  'TALK TERMS: to his card in the Squad\'s Contracts (v274; Finances\' v263-v273), a wage and a length to offer (v366); he\'s still to be seen');
// CUT on the Contracts tab (v314; v353 on him in short, beside RENEW and OFFER LESS): a word first, then he goes, half his deal paid off
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.role!=='GK'&&!q.loan&&q.id!==ENDS[2]&&!q.cTalk); d.budget=Math.max(d.budget,1e6); return { pid:p.id, name:p.name, cost:mgReleaseCost(d,p), ask:money(mgRenewWage(d,p)), b0:d.budget, n0:d.roster.length }; })()`);
await click('#bpBody .laActs [data-k="sqMode"][data-v=""]'); await click(`#bpBody .laRow[data-pid="${r.pid}"]`);
const cutBtns = await page.$$eval('#bpBody .laR .laCard .laActs .laBtn', ns => ns.map(n => n.textContent.trim()).join(' / '));
await click('#bpBody .laR .laCard .laActs [data-v="cut"]');
const cutQ = (await page.textContent('#bpBody .laR .laCard')).replace(/\s+/g, ' ').trim();
await click('#bpBody .laR .laCard .laActs [data-mg="release"]');
const rc = await K(`(()=>{ const d=CAREER.data; return { here:d.roster.some(p=>p.id===${r.pid}), paid:${r.b0}-d.budget, n:d.roster.length, news:d.news.slice(0,3).map(n=>n.t), sel:MGUI.sel, row:!!document.querySelector('#bpBody .laRow[data-pid="${r.pid}"]') }; })()`);
info('CUT: ' + JSON.stringify({ cutBtns, cutQ, cost: r.cost, rc }));
ok(r.n0 > 13 && /^RENEW \/ CUT \/ LIST$/.test(cutBtns) && cutQ.includes('Cut ' + r.name + '?') && cutQ.includes('$' + r.cost.toLocaleString('en-US')) && !rc.here && rc.paid === r.cost && rc.n === r.n0 - 1 && rc.news.some(t => t.includes('release ' + r.name)) && rc.sel !== r.pid && !rc.row,
  'CUT on the Contracts tab (v314; v366 asked on his card): a word first (what paying him off costs, $' + r.cost + '), then he\'s gone from the list, half what\'s left on his deal paid off');
await K(`(()=>{ hideBldg(); return 1; })()`).catch(() => {});

// --- THE GOLDEN BOOT, one of yours: the league's prize, and on the summer's first paper ----------------------------------------
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.role==='ATT')||d.roster.find(q=>q.role!=='GK'); p.goals=99; p.as=0; p.rn=20; p.rs=110; const b0=d.budget, R={};
  d.wkLog={}; mgSeasonStory(d,R); const g=(wkLog(d).gold||{}).boot;
  d.offers=[]; d.spOff=[]; d.bids=[]; d.phase='summer'; d.md=0; d.wday='mon'; pileBuild(d,{dev:null}); d.pile.opened=false; renderHub(); pileShow(d,true);
  return { name:p.name, aw:(R.awards.find(a=>a.t==='Golden Boot')||{}).name, you:g&&g.you, prize:g&&g.prize, fans:g&&g.fans, exp:POTM_PRIZE[d.tier]*2, db:d.budget-b0,
    news:d.news.slice(0,8).map(n=>n.t).find(t=>/Golden Boot\\./.test(t))||'', ev:p.evs.map(e=>e[1]) }; })()`);
await page.waitForTimeout(120);
const onGold = await toPaper(/Golden Boot/);
const g0 = await top();
ok(r.aw === r.name && r.you && r.prize === r.exp && r.db >= r.prize && r.fans > 0 && /The league pays .+ for .+’s Golden Boot\./.test(r.news) && r.ev.includes('D2 Golden Boot')
  && onGold && /I’ve won the Golden Boot, boss!/.test(g0) && /GOALS\s*99/.test(g0) && /PRIZE\s*\+\$/.test(g0),
  'the Golden Boot, one of yours (99 goals): the league pays twice a Player of the Month\'s prize ($' + r.prize + ') and the fans come (+' + r.fans + '); on his record, in the news, and he comes to tell you himself ("I’ve won the Golden Boot, boss!")');

// --- on a phone held sideways: the new papers fit (a man mid-talks, five deals running out, the summer's gold) ------------------
await page.setViewportSize({ width: 844, height: 390 });
r = await K(`(()=>{ const d=CAREER.data, R=d.roster.filter(q=>q.role!=='GK'&&!q.loan); for(const p of d.roster){ p.until=d.season+1; delete p.cGo; delete p.cAsk; delete p.cTalk; delete p.cTalkNo; }
  const a=PLAIN(R[8]||R[0],{age:27,goals:19}); a.cAsk={wage:mgRenewWage(d,a),wk:d.weeks||0}; a.cTalk={cnt:mgRenewWage(d,a)-10,y:2,wk:d.weeks||0};
  for(const p of d.roster.filter(q=>!q.loan&&q!==a).slice(0,5)) p.until=d.season;
  d.offers=[]; d.spOff=[]; d.bids=[]; d.phase='league'; d.md=23; d.wday='mon';
  wkLog(d).gold={boot:{pid:a.id,name:a.name,club:d.clubName,n:21,you:true,prize:5000,fans:40},glove:{pid:0,name:'Ivo Keeper',club:'Elsewhere Town',n:12,you:false}};
  pileBuild(d,{dev:null}); d.pile.opened=false; renderHub(); pileShow(d,true); return pileLeft(d).map(x=>x.k); })()`);
await page.waitForTimeout(150);
const fits = [], seen = [];
for(let i = 0; i < 10 && await page.evaluate(() => document.getElementById('pileModal').classList.contains('on')); i++){
  const f = await page.evaluate(() => { const c = document.querySelector('#pileModal .ofCard').getBoundingClientRect(), bs = [...document.querySelectorAll('#pileModal .ofB button, #pileModal .ofF > *, #pileModal .prTop button, #pileModal .prBub')].map(b => b.getBoundingClientRect());
    return { k: document.querySelector('#pileModal .prBub p').dataset.s, ok: c.top >= 0 && c.bottom <= innerHeight && bs.every(b => b.top >= 0 && b.left >= 0 && b.bottom <= innerHeight && b.right <= innerWidth && b.width > 0) }; });
  fits.push(f.ok); seen.push(f.k);
  const t = await top(), b = await page.$('#pileModal .ofB [data-pile="next"]') || await page.$('#pileModal .ofB [data-pile="later"]'); if(!b) break; await b.click();
  for(let w = 0; w < 30 && (await top()) === t; w++) await page.waitForTimeout(50);
  if(seen.length > 1 && seen[0] === f.k && i > 0) break; }
info('on a phone held sideways: ' + JSON.stringify({ pile: r, seen, fits }));
ok([/^I’ll sign for /, /^My deal’s up this summer/, /^I’ve won the Golden Boot/].every(k => seen.some(s => k.test(s))) && fits.every(Boolean),
  'on a phone held sideways (844x390): a man mid-talks, five deals running out, the Golden Boot and Glove -- what each says, its boxes and every button on the screen');
await page.setViewportSize({ width: 1280, height: 720 });

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
