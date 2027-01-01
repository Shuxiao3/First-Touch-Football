// FOOTBALL CLASSIC, YOUR OFFICE (v408; the Monday papers v103-v407): each Monday whoever wants you comes to your office and
// tells you -- first about the dressing room, when there's something in it; then what needs deciding (a club's man with a bid
// for one of yours, a club's answer to your bid, a sponsor, a man who wants a new deal, one who wants to leave, one who wants
// a word); then the reports (the physio when someone's hurt or back, a coach every third week, the bank's woman when the
// money's going). Nobody comes with nothing to say. The door by the hub's week button has them in, HUB leaves them waiting,
// LATER sends one to the back (a transfer, with Transfers built, waits there instead: v309), and what's decided there is
// decided as it would be anywhere else. A decision you leave is back next Monday while it stands. And the sponsors who call:
// nobody at first -- one bare board -- then the businesses round the corner. On a copy of the game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-office-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
// who's in: what he says, the boxes on the desk, the answers (a figure on one after its words)
const top = () => page.evaluate(() => { const m = document.getElementById('pileModal'), p = m.querySelector('.prBub p'); return p && m.classList.contains('on') ? [p.dataset.s, ...[...m.querySelectorAll('.ofF > *')].map(f => [...f.querySelectorAll('b, i:not(.hic), em, small, span')].filter(e => !e.children.length).map(e => e.textContent.trim()).filter(Boolean).join(' ') || f.textContent.trim())].join('\n') : ''; });
const answers = () => page.$$eval('#pileModal .ofB .prBtn:not(.ofPm)', ns => ns.map(n => n.dataset.pile));
const modal = () => page.evaluate(() => document.getElementById('pileModal').classList.contains('on'));
const press = async a => { await page.click('#pileModal [data-pile="' + a + '"]'); await page.waitForTimeout(80); };
// through them (OK, or LATER for a decision) till the one in says `re`
// (each click waits for the next man, so a slow page under load can't skip one)
const toMan = async re => { for(let i = 0; i < 16; i++){ const t = await top(); if(re.test(t)) return true; const b = await page.$('#pileModal .ofB [data-pile="next"]') || await page.$('#pileModal .ofB [data-pile="later"]'); if(!b) return false; await b.click();
  for(let w = 0; w < 30 && (await top()) === t; w++) await page.waitForTimeout(50); } return false; };
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Harbour Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgMarketOpen(d); mgStoryShow(d); mgSave(d); renderHub(); return 1; })()`);

// --- a new career: nobody at the door yet, one bare board and nobody calling ------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d), b=document.querySelector('#careerHub .cpPapers'); return { pile:pileLeft(d).length, modal:document.getElementById('pileModal').classList.contains('on'), btn:document.getElementById('chBottom').textContent, say:b.getAttribute('aria-label'), boards:S.boards, ads:S.ads.length, offers:d.spOff.length }; })()`);
ok(r.pile === 0 && !r.modal && /NEXT DAY/.test(r.btn) && r.say === 'your office' && r.boards === 1 && r.ads === 0 && r.offers === 0,
  'a new career\'s first Monday: nobody waiting (' + r.btn.trim() + '), one bare board, no sponsor offers');

// --- a week on: they wait at the door, not over the hub; the button has them in, the dressing room first; HUB leaves them ----------
await K(`(()=>{ const d=CAREER.data, cl=d.div[1].filter(id=>id!==d.clubId); d.roster[0].mor=8.5; d.roster[1].mor=2.9; mgForward(d); d.pileTm=Math.round((d.tm-0.6)*100)/100; d.roster[2].wantsOut=true; d.offers=[{id:++d.offerSeq,pid:d.roster[3].id,club:cl[0],fee:2000,wk:d.wkN}]; d.wday='mon'; pileBuild(d,{dev:null}); mgSave(d); renderHub(); return 1; })()`);
await page.waitForTimeout(150);
const side = await K(`(()=>{ const d=CAREER.data, b=document.querySelector('#careerHub .cpPapers'), n=document.getElementById('cpPapersN');
  return { modal:document.getElementById('pileModal').classList.contains('on'), shown:!!b&&getComputedStyle(b).display!=='none', n:n&&n.dataset.k, pic:!!n&&!!n.querySelector('svg'), say:b.getAttribute('aria-label'), left:pileLeft(d).length, kinds:pileLeft(d).map(x=>x.k) }; })()`);
ok(!side.modal && side.shown && side.n === '!' && side.pic && side.left > 1 && side.say === 'your office: ' + side.left + ' waiting',
  'a week on: they wait at the door, not over the hub -- the door button by the week\'s, an orange mark on it, "' + side.say + '" to a screen reader');
await page.click('#careerHub .cpPapers'); await page.waitForTimeout(150);
const first = await top();
r = await page.evaluate(() => { const m = document.getElementById('pileModal'), R = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round); }, c = m.querySelector('canvas'), g = c && c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n = new Set();
  if(g) for(let i = 0; i < g.length; i += 4 * 97) n.add(g[i] + ',' + g[i + 1] + ',' + g[i + 2]);
  return { card: R(m.querySelector('.ofCard')), pips: m.querySelectorAll('.prPips i').length, back: m.querySelector('.prSkip').textContent.trim(), tones: n.size, main: m.querySelectorAll('.ofB .ofP').length, firstMain: m.querySelector('.ofB .prBtn:not(.ofPm)').classList.contains('ofP') }; });
info('the first one in: ' + JSON.stringify({ first, r, kinds: side.kinds }));
ok(await modal() && side.kinds[0] === 'mor' && /^The lads are .+, boss\./.test(first) && /MOOD \d+\.\d \(\+0\.6\)/.test(first) && r.back === 'HUB' && r.pips === side.left && r.tones > 20,
  'the door pressed: your room, and your captain first about the dressing room ("' + first.split('\n').join(' / ') + '"), a dot for each one waiting (' + r.pips + '), HUB to go back');
ok(r.main === 1 && r.firstMain, 'one answer in orange, the first');
await press('close');
r = await K(`(()=>{ const d=CAREER.data; renderHub(); return { modal:document.getElementById('pileModal').classList.contains('on'), left:pileLeft(d).length }; })()`);
await page.click('#careerHub .cpPapers'); await page.waitForTimeout(120);
ok(!r.modal && r.left === side.left && await modal(), 'HUB leaves them waiting -- they don\'t come in by themselves -- and the door has them in again');

// --- nobody comes with nothing to say (v408) ---------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, go=f=>{ d.offers=[]; d.bids=[]; d.spOff=[]; for(const p of d.roster){ delete p.wantsOut; delete p.cAsk; delete p.inj; } d.pileTm=d.tm; d.pileOut=[]; f&&f(); pileBuild(d,{dev:null}); return pileLeft(d).map(x=>x.k); }, b0=d.budget, L=d.ledger; d.ledger=[{week:1,season:d.season,income:3000,wages:1000,net:2000,budget:b0}];
  const out={ quiet:go(()=>{ d.pileWeek=-1; }), red:go(()=>{ d.pileWeek=-1; d.budget=-500; }) }; d.budget=b0; d.ledger=L; return out; })()`);
ok(!r.quiet.some(k => ['mor', 'phys', 'money', 'next', 'table', 'fit'].includes(k)) && r.red.includes('money'), 'a quiet week: no mood, physio, money, next game or table (' + (r.quiet.join(' ') || 'nobody') + '); in the red, the bank\'s woman comes (' + r.red.join(' ') + ')');

// --- the decisions: a club's bid for one of yours, your bid answered, a sponsor, a new deal, one who wants out -------------------
await K(`(()=>{ const d=CAREER.data, R=d.roster, cl=d.div[1].filter(id=>id!==d.clubId), c=d.world.clubs[cl[0]];
  d.offers=[{id:++d.offerSeq,pid:R[5].id,club:cl[0],fee:3000,wk:d.wkN},{id:++d.offerSeq,pid:R[6].id,club:cl[1],fee:2500,wk:d.wkN}];
  const t=d.world.clubs[cl[2]], tp=t.players.slice().sort((a,b)=>a.ovr-b.ovr)[0]; const ask=mgRound(Math.max(1000,mgAsk(d,tp,t))); d.budget=Math.max(60000,ask*2); d.bids=[{pid:tp.id,club:t.id,fee:900,st:'more',ask,rival:null,wk:d.weeks}];   // (the money to meet his price: a bigger club's weakest man can be asked at over $100,000)
  window.__tp=tp.id; d.spOff=[spOfferFor(d,'board',new Set())];
  for(const p of R){ delete p.wantsOut; delete p.cAsk; }   // (nobody else asking for anything this week)
  R[7].cAsk={wage:mgRenewWage(d,R[7]),wk:d.weeks}; R[8].wantsOut=true; R[8].mor=3.2; R[9].wantsOut=true; R[9].mor=3.4; d.pileTm=d.tm;
  pileBuild(d,{dev:null}); d.pile.opened=false; mgSave(d); renderHub(); pileShow(d,true); return 1; })()`);
await page.waitForTimeout(120);
r = await K(`(()=>{ const d=CAREER.data; return pileLeft(d).map(x=>x.k); })()`);
info('waiting: ' + r.join(', '));
ok(r.indexOf('offer') < r.indexOf('bid') && r.indexOf('bid') < r.indexOf('sponsor') && r.indexOf('sponsor') < r.indexOf('contract') && r.indexOf('contract') < r.indexOf('out')
  && r.filter(k => k === 'offer').length === 2 && r.filter(k => k === 'out').length === 2, 'in turn: bids for your men, your bid, the sponsor, the new deal, the two who want out (' + r.join(' ') + ')');
// a bid for one of yours: his card at a tap, accept one, reject the other
const n5 = await K('CAREER.data.roster[5].name'), n6 = await K('CAREER.data.roster[6].name');
await toMan(new RegExp(' want ' + n5 + '\\.'));
const offTxt = await top(), offB = await answers(); const b0 = await K('CAREER.data.budget');
await page.click('#pileModal .ofF [data-pile="who"]'); await page.waitForTimeout(120);
const card = await page.evaluate(() => { const c = document.getElementById('cardPop'); return { on: !!c && c.classList.contains('on'), t: c ? c.innerText : '' }; });
ok(card.on && new RegExp(n5.split(' ').pop(), 'i').test(card.t), 'a tap on him: his player card, over the office');
await page.evaluate(() => document.getElementById('cardPop').classList.remove('on'));
await press('accept');
r = await K(`(()=>{ const d=CAREER.data; return { gone:!d.roster.some(p=>p.name===${JSON.stringify(n5)}), budget:d.budget }; })()`);
ok(/BID \$3,000/.test(offTxt) && /WORTH \$[\d,.]+/.test(offTxt) && offB.join() === 'accept,ocounter,reject,later' && r.gone && r.budget === b0 + 3000, 'a club\'s man with a bid for one of yours: ACCEPT, COUNTER, REJECT, LATER; ACCEPT sells him (' + n5 + ' gone, $3,000 in)');
await toMan(new RegExp(' want ' + n6 + '\\.')); await press('reject');
r = await K(`(()=>{ const d=CAREER.data; return { offers:d.offers.length, still:d.roster.some(p=>p.name===${JSON.stringify(n6)}) }; })()`);
ok(r.offers === 0 && r.still, 'REJECT turns it down: he stays');
// your bid: they want more -- meet it, then sign him
await toMan(/ want more for /);
const bidTxt = await top(), bidB = await answers();
// HAGGLING (v116): COUNTER -- a fee between yours and theirs; short of what they'd settle for, they come down
const hag0 = await K(`(()=>{ const B=mgBidOf(CAREER.data,window.__tp); B.lo=mgRound(B.fee+(B.ask-B.fee)*0.9); return { ask:B.ask, fee:B.fee }; })()`);   // (what they'd settle for, set high for the test)
await page.click('#pileModal [data-pile="cfee"][data-dir="1"]'); await page.waitForTimeout(60); await press('counter');
const hag1 = await K(`(()=>{ const B=mgBidOf(CAREER.data,window.__tp); return { ask:B.ask, fee:B.fee, st:B.st, say:ofM(B.ask) }; })()`), bidTxt2 = await top();
info('haggled: ' + JSON.stringify({ hag0, hag1, now: bidTxt2.split('\n') }));
ok(bidB.join() === 'meet,counter,walk,later' && hag1.st === 'more' && hag1.fee > hag0.fee && hag1.ask < hag0.ask && hag1.ask > hag1.fee && bidTxt2.includes('THEY WANT ' + hag1.say),
  'their figure on the desk, with COUNTER: a fee between, and they come down (' + hag0.ask + ' to ' + hag1.ask + ' for your ' + hag1.fee + ')');
await press('meet');
const yes = await top();   // (then two seasons to three)
await page.click('#pileModal [data-pile="yrs"][data-dir="1"]'); await page.waitForTimeout(60);
await press('sign');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.id===window.__tp); return { signed:!!p, until:p&&p.until, season:d.season, bids:d.bids.length }; })()`);
info('your bid: ' + JSON.stringify({ bidTxt: bidTxt.split('\n'), yes: yes.split('\n'), r }));
ok(/YOU BID/.test(bidTxt) && / say yes: .+ is yours\./.test(yes) && /FEE/.test(yes) && /WAGE .+\/WK/.test(yes) && r.signed && r.until === r.season + 2 && r.bids === 0,
  'your bid answered: MEET IT, they say yes, and SIGN HIM for the seasons you set (three: to S' + r.until + ')');
// a sponsor: a local business for the board
await toMan(/We’d like /);
const spTxt = await top(); await press('spsign');
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d); return { ads:S.ads.map(a=>a.sp.name+' $'+a.wk), wk:computeFinance(d).boardsWk, drawn:groundOfYours(d).boards.map(b=>b.short), offers:d.spOff.length }; })()`);
info('the sponsor: ' + JSON.stringify({ spTxt: spTxt.split('\n'), r }));
ok(/^.+\. We’d like an ad board: \$[\d.,]+K? a week.*every league point\.$/.test(spTxt.split('\n')[0]) && /DEAL SAFE/.test(spTxt) && /TILL (MID-)?S[12]/.test(spTxt) && r.ads.length === 1 && r.wk > 0 && r.drawn[0] !== 'YOUR AD HERE' && r.offers === 0,
  'a sponsor at the door for the ad board ("' + spTxt.split('\n')[0] + '") -- a steady deal (v304: some every week, the rest by the league points) -- SIGN, and its name\'s on the board (' + r.ads[0] + ')');
// a man who's come on: a new deal
const n7 = await K('CAREER.data.roster[6].name'), w7 = await K('mgRenewWage(CAREER.data,CAREER.data.roster[6])');
await toMan(/I want a new deal/);
const cTxt = await top(); await press('renew');
r = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(q=>q.name===${JSON.stringify(n7)}); return { ask:!!p.cAsk, wage:p.wage }; })()`);
ok(/^I’ve come on, boss\. I want a new deal\./.test(cTxt) && !r.ask && r.wage === w7, 'a man who\'s come on: GIVE IT HIM, and he\'s on what he asked (' + money0(r.wage) + ' a week)');
// two who want out: talk one round, list the other
const outA = await K(`(()=>{ const d=CAREER.data; return d.roster.filter(p=>p.wantsOut).map(p=>({n:p.name, m:p.mor})); })()`);
await toMan(/^I want to leave, boss\./);
const oTxt = await top(); await press('round');
const said = await top(); await press('next');
await toMan(/^I want to leave, boss\./); await press('list');
r = await K(`(()=>{ const d=CAREER.data; return d.roster.filter(p=>${JSON.stringify(outA.map(x => x.n))}.includes(p.name)).map(p=>({n:p.name, m:p.mor, out:!!p.wantsOut, listed:!!d.listed[p.id]})); })()`);
info('they want out: ' + JSON.stringify({ before: outA, oTxt: oTxt.split('\n'), said: said.split('\n'), after: r }));
ok(/^I want to leave, boss\./.test(oTxt) && /^(Alright, boss\. I’ll stay\.|I hear you, boss\. I still want to go\.)/.test(said) && /MOOD \d\.\d \(\+\d\.\d\)/.test(said) && r.some(x => x.m > outA.find(y => y.n === x.n).m + 1 && !x.listed) && r.some(x => x.listed), 'one who wants out: TALK HIM ROUND lifts him, and he says how he is ("' + said.split('\n')[0] + '"); the other, LIST HIM, and he\'s on the transfer list');
while((await K('pileLeft(CAREER.data).length')) > 0 && await modal()) await page.click('#pileModal .ofB .prBtn[data-pile="next"], #pileModal .ofB .prBtn[data-pile="later"]').catch(() => {});
await page.waitForTimeout(100);
ok(!(await modal()) && (await K('pileLeft(CAREER.data).length')) === 0 && await K(`(()=>{ const b=document.querySelector('#careerHub .cpPapers'); return getComputedStyle(b).display!=='none'&&b.classList.contains('none')&&!document.getElementById('cpPapersN').textContent; })()`),
  'the last one seen: back on the hub, the door dimmed with no mark on it');

// --- LATER, and a decision left for next week -----------------------------------------------------------------------------------
// (v309: with the Transfers building up, LATER has a bid wait: out of the office, in Transfers > Sell, and not at the door
// again on Monday; tests/manager-later.mjs has the rest. A bid only left at the door is back next Monday.)
await K(`(()=>{ const d=CAREER.data, cl=d.div[1].filter(id=>id!==d.clubId); d.offers=[{id:++d.offerSeq,pid:d.roster[3].id,club:cl[0],fee:2000,wk:d.wkN},{id:++d.offerSeq,pid:d.roster[4].id,club:cl[1],fee:3000,wk:d.wkN}]; d.spOff=[]; d.later=[]; pileBuild(d,{dev:null}); d.pile.opened=false; mgSave(d); renderHub(); pileShow(d,true); return 1; })()`);
await page.waitForTimeout(100);
await toMan(/BID \$2,000/); await press('later');
r = await K(`(()=>{ const d=CAREER.data; return { left:pileLeft(d).filter(x=>x.k==='offer').length, down:laterLeft(d).map(x=>x.k), modal:document.getElementById('pileModal').classList.contains('on') }; })()`);
ok(r.left === 1 && r.down.join() === 'offer' && r.modal, 'LATER on a bid, Transfers built: he waits there (v309), and the next one\'s in (' + JSON.stringify(r) + ')');
await press('close');
r = await K(`(()=>{ const d=CAREER.data; d.wday='sat'; renderHub(); const sat={left:pileLeft(d).length, modal:document.getElementById('pileModal').classList.contains('on')};
  d.wday='mon'; d.weeks++; d.wkN++; pileBuild(d,{dev:null}); d.pile.opened=false; renderHub(); pileShow(d,true); const O=pileLeft(d).filter(y=>y.k==='offer'); return { sat, n:O.length, down:laterLeft(d).length }; })()`);
await page.waitForTimeout(100);
ok(r.sat.left === 0 && !r.sat.modal && r.n === 1 && r.down === 1 && await toMan(/BID \$3,000/), 'not on a matchday; a bid only left at the door is back next Monday while it stands, and the one told to wait isn\'t (' + JSON.stringify(r) + ')');
await press('reject');
await K(`(()=>{ const d=CAREER.data; d.later=[]; d.offers=[]; mgSave(d); return 1; })()`);

// --- the reports: the physio, a coach, the money --------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; INJ_OFF=false; d.phase='league'; const p=d.roster[2]; injHurt(d,p,'strain',null,'in training'); const q=d.roster[4]; q.inj={k:'knock',d:2}; injHeal(d,3);
  const dev={up:[[d.roster[0].id,2],[d.roster[1].id,1]], down:[[d.roster[3].id,-1]]}; window.__b0=d.budget; d.budget=8000; d.pileWeek=0; d.ledger=[4,3,2,1].map(k=>({week:k,season:d.season,income:1100,gate:1100,tv:0,wages:4000,net:-2900,budget:8000}));
  pileBuild(d,{dev}); d.pile.opened=false; mgSave(d); renderHub(); pileShow(d,true); INJ_OFF=true; return 1; })()`);
await page.waitForTimeout(100);
const reports = {}, want = [['phys', / has an? .+, boss\. Out for /], ['dev', /coming on, boss\./], ['money', /^The money’s going, boss\./]];
for(let i = 0; i < 20 && Object.keys(reports).length < want.length; i++){ const t = await top();
  for(const [k, re] of want) if(!reports[k] && re.test(t)) reports[k] = t.split('\n').join(' / ');
  const b = await page.$('#pileModal .ofB [data-pile="next"]') || await page.$('#pileModal .ofB [data-pile="later"]'); if(!b) break; await b.click();
  for(let w = 0; w < 30 && (await top()) === t; w++) await page.waitForTimeout(50); }
await K(`(()=>{ CAREER.data.budget=window.__b0; return 1; })()`);
info('the reports: ' + JSON.stringify(reports));
const n2 = await K('lastN(CAREER.data.roster[2].name)'), n4 = await K('lastN(CAREER.data.roster[4].name)');
ok(reports.phys && new RegExp('^' + n2 + ' has an? [a-z ]+, boss\\. Out for ').test(reports.phys) && new RegExp(n4 + '.*FIT').test(reports.phys), 'the physio: who\'s hurt, how and for how long, who\'s fit again');
ok(reports.dev && /\d+ \(\+\d+\)/.test(reports.dev) && /\d+ \(−\d+\)/.test(reports.dev), 'a coach, every third week: who\'s coming on and who\'s going back, his rating now and the change');
ok(reports.money && /We’ve \d+ weeks left at this rate\.|a week left at this rate\./.test(reports.money) && /BANK \$/.test(reports.money) && /IN \+\$/.test(reports.money) && /WAGES −\$/.test(reports.money), 'the money going: how long it lasts, what\'s in the bank, in, and out on wages');

// --- sponsors over the weeks: the businesses round the corner call about the board ------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, S=stadOf(d); S.ads=[]; d.spOff=[]; S.wait={}; const seen=[]; let first=-1;
  for(let w=1;w<=10;w++){ d.weeks++; const made=spOffers(d); for(const o of made){ seen.push(o.sp.name+' ('+o.k+', '+SP_SIZES[o.sz].n+', $'+o.wk+')'); if(first<0) first=w; } }
  return { seen, first, kit:seen.some(t=>/\\(kit/.test(t)) }; })()`);
info('ten weeks of calls: ' + JSON.stringify(r));
ok(r.seen.length >= 1 && r.first <= 8 && r.seen.every(t => /, local, \$\d+\)/.test(t)) && !r.kit, 'over the first weeks, local businesses call about the board (' + r.seen.slice(0, 3).join('; ') + '): the first by week ' + r.first + ', none for the shirt yet');

// --- on a phone held sideways: everyone's words, boxes and answers fit --------------------------------------------------------------
await page.setViewportSize({ width: 844, height: 390 });
await K(`(()=>{ const d=CAREER.data, cl=d.div[1].filter(id=>id!==d.clubId); d.spOff=[spOfferFor(d,'board',new Set())]; d.offers=[{id:++d.offerSeq,pid:d.roster[3].id,club:cl[0],fee:2000,wk:d.wkN}]; d.roster[1].wantsOut=true; pileBuild(d,{dev:null}); d.pile.opened=false; renderHub(); pileShow(d,true); return 1; })()`);
await page.waitForTimeout(150);
const fits = [];
for(let i = 0; i < 6 && await modal(); i++){
  fits.push(await page.evaluate(() => { const q = e => e.getBoundingClientRect(), m = document.getElementById('pileModal'), B = [...m.querySelectorAll('.ofCard, .prBub, .ofF > *, .ofB .prBtn, .prTop button')].map(q), b = q(m.querySelector('.prBub')), f = q(m.querySelector('.ofF') || m.querySelector('.ofB'));
    return B.every(r => r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth) && b.bottom <= f.top + 1; }));
  const t = await top(), b = await page.$('#pileModal .ofB [data-pile="next"]') || await page.$('#pileModal .ofB [data-pile="later"]'); if(!b) break; await b.click(); for(let w = 0; w < 20 && (await top()) === t; w++) await page.waitForTimeout(50); }
ok(fits.length >= 2 && fits.every(Boolean), 'on a phone held sideways (844x390), each one\'s words clear of the boxes, and every box and button on the screen (' + fits.length + ' people)');

// --- (v241) ON WITH PEOPLE WAITING: a word first -- them, standing there, an orange ! over each who needs an answer; a tap off
// it as it was, SEE THEM (on the left, v272) has them in, GO ON goes on ----------------------------------------------------------------
await page.setViewportSize({ width: 1100, height: 1000 });
await K(`(()=>{ const d=CAREER.data, cl=d.div[1].filter(id=>id!==d.clubId); d.later=[]; d.spOff=[spOfferFor(d,'board',new Set())]; d.offers=[{id:++d.offerSeq,pid:d.roster[3].id,club:cl[0],fee:2000,wk:d.wkN}]; pileBuild(d,{dev:null}); d.pile.opened=true; pileHide(); renderHub(); return 1; })()`);
await page.waitForTimeout(100);
const day = () => K(`mgPhaseLabel(CAREER.data)+'|'+CAREER.data.wday+'|'+CAREER.data.day+'|'+CAREER.data.md`);
const warnOn = () => page.evaluate(() => document.getElementById('paperWarn').classList.contains('on'));
const unread = await K(`(()=>{ const d=CAREER.data, L=pileLeft(d); return { n:L.length, dec:L.filter(x=>ofAsks(d,x)).length, fwd:!!document.querySelector('#chBottom [data-mg="forward"]') }; })()`);
const e0 = await day(); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.click('#chBottom [data-mg="forward"]'); await page.waitForTimeout(150);
const kept = await K(`pileLeft(CAREER.data).length`), d0 = await day();
ok(!(await warnOn()) && kept === unread.n && d0 !== e0, 'v379: NEXT DAY in the middle of a week leaves them at the door, no word about them (' + e0.split('|')[0] + ' → ' + d0.split('|')[0] + ', ' + kept + ' still there)');
await page.click('#chBottom [data-mg="week"]'); await page.waitForTimeout(150);
const w1 = await page.evaluate(() => { const c = document.querySelector('#paperWarn .pwCard'), R = [...c.querySelectorAll('.pwM:not(.pwN)')];
  return { on: document.getElementById('paperWarn').classList.contains('on'), n: R.length, dec: R.filter(r => r.classList.contains('dec') && r.querySelector('svg')).length, decFirst: R.every((r, i) => i === 0 || !r.classList.contains('dec') || R[i - 1].classList.contains('dec')), pics: R.every(r => r.querySelector('img')), more: (c.querySelector('.pwN') || {}).textContent || '', t: c.querySelector('.pwT').textContent,
    btns: [...c.querySelectorAll('.pwB .prBtn')].map(e => (e.classList.contains('ofP') ? '*' : '') + e.dataset.pw + ':' + e.textContent.trim()) }; });
const d1 = await day();
info('the word: ' + JSON.stringify({ unread, w1 }));
ok(unread.fwd && unread.n >= 2 && w1.on && w1.pics && (w1.more ? w1.n + +w1.more.slice(1) === unread.n : w1.n === unread.n && w1.dec === unread.dec) && w1.decFirst
  && w1.btns.join() === 'read:SEE THEM,*go:GO ON' && /^(Two|Three|Four|Five|Six|Seven|Eight|Nine|\d+) people are waiting to see you$/.test(w1.t) && d1 === d0,
  'the days run on (the blue button) with ' + unread.n + ' waiting (' + unread.dec + ' needing an answer): "' + w1.t + '", them standing there, those first with an orange !, and the day not gone on');
await page.mouse.click(6, 6); await page.waitForTimeout(100);
ok(!(await warnOn()) && (await day()) === d0, 'a tap off it: gone, and nothing else changed');
await page.click('#chBottom [data-mg="week"]'); await page.waitForTimeout(150);
await page.click('#paperWarn [data-pw="read"]'); await page.waitForTimeout(150);
ok(!(await warnOn()) && await modal() && (await day()) === d0, 'SEE THEM: the first one in, the day still to come');
await press('close');
await page.click('#chBottom [data-mg="week"]'); await page.waitForTimeout(150);
const again = await warnOn();
await page.click('#paperWarn [data-pw="go"]'); await page.waitForTimeout(250);
await page.waitForFunction(() => !document.getElementById('careerHub').classList.contains('dayscene'), null, { timeout: 8000 }).catch(() => {});
const d2 = await day();
ok(again && !(await warnOn()) && d2 !== d0, 'left at the door, and on: the word again, then GO ON goes on (' + d0 + ' → ' + d2 + ')');

// --- how they come in (v408): he walks in and his words come out a letter at a time; a tap on the room, and it's all there ------------------
await page.emulateMedia({ reducedMotion: 'no-preference' });
await K(`(()=>{ const d=CAREER.data, cl=d.div[1].filter(id=>id!==d.clubId); d.wday='mon'; d.offers=[{id:++d.offerSeq,pid:d.roster[3].id,club:cl[0],fee:2000,wk:d.wkN}]; d.spOff=[]; d.pileTm=d.tm; pileBuild(d,{dev:null}); d.pile.opened=false; renderHub(); pileShow(d,true); return 1; })()`);
const seen = () => page.evaluate(() => { const p = document.querySelector('#pileModal .prBub p'), rest = p.querySelector('.prTo'); return { all: p.dataset.s.length, shown: p.textContent.length - (rest ? rest.textContent.length : 0), bub: getComputedStyle(p.closest('.prBub')).visibility + getComputedStyle(p.closest('.prBub')).opacity }; });
const s0 = await seen(); await page.click('#pileModal .ofCard', { position: { x: 500, y: 120 } }); await page.waitForTimeout(80); const s1 = await seen();
ok(s0.shown < s0.all && s1.shown === s1.all && s1.all > 5, 'he walks in and then speaks (' + s0.shown + ' of ' + s0.all + ' letters as he comes in); a tap on the room, and he\'s there and it\'s said');

function money0(v){ return '$' + Math.round(v).toLocaleString('en-US'); }
process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
