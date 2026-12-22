// FOOTBALL CLASSIC, TICKETS (v108; v281 the new grounds and the fans' three numbers). The going rate for a seat is
// FIN_TIER's price ($25 in Division 2, $30, $40, $60 up the leagues), up to half as much again when more want in than
// there are seats. Levels 1 and 2: one price for the whole ground. From the Park (level 3) each stand its own: the North a
// fifth over the rate, the South at it, the East and West four-fifths (three-quarters as a terrace), the corners
// nine-tenths; the VIP sections four times, to the money in the town; the away sections the going rate, not yours to set,
// six in ten filled (every seat for a cup tie or a derby). THE MOST YOU CAN CHARGE: a section's rate times 1.5 and the
// loyalty over 100. The crowd: the fans near the ground, the share loyalty says would ever come, thinning the dearer the
// seat (the loyal least). A price left alone follows the going rate; a save's old default price follows it, once. The
// stadium's TICKETS tab (v366, the A7 page; layout A v353-v365): the ground with each stand's price on it, EVERY STAND's −
// and + beside it (or a tapped stand's own, and its VIP seats'), and the home games that have been: at what price, what
// they took, how many came; the fans, loyalty and presence in the career bar over it. On a copy of the
// game that lets the test reach it.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-tickets-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy, papers: true });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
const clk = async sel => { await page.evaluate(s => document.querySelector(s).click(), sel); await page.waitForTimeout(80); };   // (a row's button, on whatever page of the list)
let r;
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Kit Varga'); await page.fill('#mgClubIn', 'Turnstile Town');
await page.evaluate(()=>{ for(let i=0;i<4;i++){ const g=document.getElementById('mgGo'), m=document.getElementById('mgrMaker'); if(!g||!m||!m.classList.contains('on')||g.disabled) break; g.click(); } })   /* (v242: NEXT, NEXT, NEXT, START CAREER -- v282's FORMATION the last) */; await page.waitForSelector('#careerHub.show', { timeout: 6000 });
// (a ground at level lv with every part bought; the terraces as given)
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); pileHide();
  window.__build=(lv,terr)=>{ const S=stadOf(d); S.lvl=lv; S.got={}; for(const p of PARTS) if(p.lv<=lv&&!p.w&&p.k!=='terr') S.got[p.id]=1; S.terr=terr||{}; d.capacity=stadCapOf(S); stadOf(d); return S; }; return 1; })()`);

// --- THE GOING RATE ----------------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, f=computeFinance(d), s=f.seats;
  return { rates:[1,2,3,4].map(t=>FIN_TIER[t].price), own:d.ticketPrice, n:s.length, id:s[0].id, nm:s[0].n, price:s[0].price, cap:s[0].cap, att:f.attendance, gate:f.ticketGate, fans:d.fans, loy:d.loy, pres:d.pres, all:Math.round(fansAll(d)), going:goingRate(d) }; })()`);
info('a new career: ' + JSON.stringify(r));
ok(r.rates.join() === '25,30,40,60' && r.own === null && r.n === 1 && r.id === 'B' && r.nm === 'The bleachers' && r.price === 25 && r.going === 25 && r.cap === 1400 && r.gate === r.att * 25
   && r.fans === 5000 && r.loy === 35 && r.pres === 5 && r.all > 1350 && r.all < 1650 && r.att > 900 && r.att < 1200,
  'a new career: 5,000 fans (v294: half the league\'s usual), loyalty 35 (v296: the normal; it was 55), presence 5 -- about 1,500 of them who\'d ever come (' + r.all + '; v354: three times the 500 it was, GATE_X); the bleachers\' 1,400 seats (v359; 1,500 in v354-v358, 900 before) at the going rate, $25 in Division 2 ($25, $30, $40, $60 up the leagues), about seven in ten of the 1,500 at a league game, most of the 1,400 seats (' + r.att + ')');
r = await K(`(()=>{ const d=CAREER.data, F0=d.fans, a=F=>{ d.fans=F; return goingRate(d); }, o={ f5k:a(5000), f10k:a(10000), f40k:a(40000), f100k:a(100000), f1m:a(1000000) }; d.fans=F0; return o; })()`);
ok(r.f5k === 25 && r.f10k > 25 && r.f40k >= r.f10k && r.f100k >= r.f40k && r.f1m === 35, 'the going rate rises when more want in than there are seats: $' + [r.f5k, r.f10k, r.f40k, r.f100k, r.f1m].join(', $') + ' at 5K, 10K, 40K, 100K and 1M fans -- half as much again at the most');

// --- dearer, emptier; THE MOST YOU CAN CHARGE; the loyal mind it least -----------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, a=p=>{ d.ticketPrice=p; const f=computeFinance(d); return [f.attendance, f.ticketGate, +seatPriceRatio(d).toFixed(2)]; }, o={ cheap:a(20), rate:a(25), dear:a(35), steep:a(50) }; d.ticketPrice=null; return o; })()`);
info('the bleachers at $20 / $25 / $35 / $50: ' + JSON.stringify(r));
ok(r.cheap[0] >= r.rate[0] && r.rate[0] > r.dear[0] && r.dear[0] > r.steep[0] && r.rate[2] === 1 && r.dear[2] > 1 && r.cheap[2] < 1,
  'dearer, emptier: ' + r.cheap[0] + ' at $20, ' + r.rate[0] + ' at $25, ' + r.dear[0] + ' at $35, ' + r.steep[0] + ' at $50; against the going rate the fans see it (' + r.dear[2] + ' at $35)');
r = await K(`(()=>{ const d=CAREER.data; d.ticketPrice=200; const a=seatPrice(d,'B'), ta=seatTop(d,'B'); d.loy=100; const b=seatPrice(d,'B'), gb=goingRate(d); d.loy=0; const c=seatPrice(d,'B'), gc=goingRate(d); d.loy=35; d.ticketPrice=null; return { a, ta, b, gb, c, gc }; })()`);
ok(r.a === 51 && r.ta === 51 && r.b === 56 && r.c === Math.round(r.gc * 1.5), 'the most you can charge: $200 asked, $' + r.a + ' sold (2.05 times the $25 rate at loyalty 35, the normal); $' + r.b + ' at loyalty 100 (2.5 times its $' + r.gb + ' rate: more want in), $' + r.c + ' at 0 (1.5 times $' + r.gc + ')');
r = await K(`(()=>{ const d=CAREER.data, w=(Y,p)=>{ d.loy=Y; d.ticketPrice=p; return computeFinance(d).seats[0].want; }, k=Y=>+(w(Y,35)/w(Y,25)).toFixed(2), o={ y20:k(10), y90:k(90) }; d.loy=35; d.ticketPrice=null; return o; })()`);
ok(r.y20 < 0.6 && r.y90 > 0.75, 'the loyal mind it least: at $35 against the $25 rate, ' + Math.round(r.y20 * 100) + '% of the crowd still want in at loyalty 10, ' + Math.round(r.y90 * 100) + '% at 90');

// --- THE MOST A FAN PAYS (v362): a soft cap by division, however many want in ------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, o={}; __build(1); d.loy=55;
  for(const [t,F] of [[1,40000],[2,120000],[3,500000],[4,3000000]]){ d.tier=t; d.fans=F; d.pres=10; const at=v=>{ d.ticketPrice=v; const x=computeFinance(d).seats[0]; return x.att/x.cap; }, m=seatMost(d,'B'); let full=0; for(let v=5;v<=seatTop(d,'B');v++) if(at(v)>=0.99) full=v;
    o[t]={ most:m, full, top:seatTop(d,'B'), will:[1,1.25,1.5].map(k=>+payWill(m*k,m).toFixed(2)) }; }
  d.tier=1; d.fans=40000; __build(4); d.ticketPrice=null; d.seats={}; o.secs=['N','S','E','vipN'].map(id=>Math.round(seatMost(d,id))).join();
  const old=JSON.parse(JSON.stringify(d)); delete old.tk362; old.ticketPrice=70; old.seats={N:90,S:30}; mgMigrate(old); o.old=[old.ticketPrice,old.seats.N,old.seats.S].join();
  d.fans=5000; d.loy=35; d.pres=5; __build(1); return o; })()`);
info('the most a fan pays: ' + JSON.stringify(r));
ok(r[1].most === 35 && r[2].most === 45 && r[3].most === 60 && r[4].most === 90 && r[1].will.join() === '1,0.26,0.09' && [1,2].every(t => r[t].full >= r[t].most * 0.95 && r[t].full < r[t].most * 1.35) && [1,2,3,4].every(t => r[t].top <= Math.round(r[t].most * 1.6)),
  'the most a fan pays, by division: about $35, $45, $60 and $90 for an ordinary seat -- a small ground in Division 2 with ten times the fans it holds sells out to $' + r[1].full + ' (v361: $70), one in Division 1 to $' + r[2].full + '; a quarter over it one in four still pays, half as much again one in eleven');
ok(r.secs === '42,35,28,140', 'each section\'s by its rate: the North $42, the South $35, the East $28, a VIP seat $140');
ok(r.old === '35,42,30', 'a save from before, once: $70 for the ground comes down to $35, $90 in the North to $42; the South\'s $30 stays');

// --- EACH LEVEL'S SECTIONS --------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, out={};
  for(const lv of [1,2,3,4,5]){ __build(lv); const f=computeFinance(d); out[lv]={ ids:f.seats.map(x=>x.id).join(), nm:f.seats[0].n, caps:f.seats.reduce((a,x)=>a+x.cap,0), cap:f.capacity,
    prices:f.seats.map(x=>x.id+'$'+x.price).join(' ') }; }
  __build(1); return out; })()`);
info('the sections, level by level: ' + JSON.stringify(r));
ok(r[1].ids === 'B' && r[1].nm === 'The bleachers' && r[2].ids === 'B' && r[2].nm === 'Every stand' && r[3].ids === 'N,S,E,W' && r[4].ids === 'N,S,E,W,C,vipN,away' && r[5].ids === 'N,S,E,W,C,vipN,vipS,away'
   && [1,2,3,4,5].map(l => r[l].cap).join() === '3800,10200,20400,34400,54400' && [1,2,3,4,5].every(l => r[l].caps === r[l].cap),
  'one price for the ground at levels 1 and 2 (the bleachers, every stand); each stand its own from the Park; the corners, the North VIP and the away sections with covered stands; the South VIP with the grand stadium -- every seat counted once (' + [1,2,3,4,5].map(l => r[l].cap).join(', ') + ')');
ok(r[3].prices === 'N$30 S$25 E$20 W$20' && r[4].prices === 'N$30 S$25 E$20 W$20 C$23 vipN$100 away$25',
  'their rates in Division 2: the North $30, the South $25, the East and West $20, the corners $23, a VIP seat $100, the away fans $25');
r = await K(`(()=>{ const d=CAREER.data, S=__build(3,{E:1}), f=computeFinance(d), E=f.seats.find(x=>x.id==='E'); const o={ cap:E.cap, raw:standRaw(S,'E'), price:E.price, all:f.capacity }; __build(1); return o; })()`);
ok(r.raw === 3200 && r.cap === 2080 && r.price === 19 && r.all === 20400 - 1120, 'the East a terrace: 65% of its 3,200 seats (' + r.cap + '), at three-quarters of the rate ($' + r.price + ')');

// per stand: dearer in the North, only the North thins
r = await K(`(()=>{ const d=CAREER.data; __build(3); const g=()=>Object.fromEntries(computeFinance(d).seats.map(x=>[x.id,x.att]));
  const a=g(); d.seats={N:60}; const b=g(); d.seats={}; __build(1); return { a, b }; })()`);
ok(r.b.N < r.a.N && r.b.S === r.a.S && r.b.E === r.a.E, 'the North at $60: the North thins (' + r.a.N + ' to ' + r.b.N + '), the South and the ends just as they were');
// VIP seats: the money in the town -- more the higher the league
r = await K(`(()=>{ const d=CAREER.data; __build(4); const v=(t,F,P)=>{ d.tier=t; d.fans=F; d.pres=P; const x=computeFinance(d).seats.find(x=>x.id==='vipN'); return x.att/x.cap; };
  const o={ l2:+v(1,10000,5).toFixed(2), pl:+v(4,1000000,45).toFixed(2) }; d.tier=1; d.fans=10000; d.pres=5; __build(1); return o; })()`);
ok(r.l2 < 0.5 && r.pl > 0.9, 'the VIP seats sell to the money in the town: ' + Math.round(r.l2 * 100) + '% of them in Division 2, ' + Math.round(r.pl * 100) + '% in the Premier Division');
// the away fans: six in ten, every seat for a cup tie or a derby
r = await K(`(()=>{ const d=CAREER.data; __build(4); const opp=(d.clubId+1)%MG_CLUBS, ovr=mgStrength(d,opp), a=m=>computeFinance(d,m).seats.find(x=>x.id==='away');
  const L=a({opp, home:true, oppOvr:ovr, competition:'league'}), C=a({opp, home:true, oppOvr:ovr, competition:'cup'}), D=a({opp, home:true, oppOvr:ovr, competition:'league', derby:true});
  d.seats={away:90}; const p=seatPrice(d,'away'); d.seats={}; __build(1); return { cap:L.cap, league:L.att, cup:C.att, derby:D.att, price:L.price, p }; })()`);
ok(r.cap === 600 && r.league === 360 && r.cup === 600 && r.derby === 600 && r.price === 25 && r.p === 25,
  'the away sections: 600 seats at the going rate ($' + r.price + ', whatever\'s set), ' + r.league + ' at a league game, every one for a cup tie or a derby');

// --- UP A LEAGUE: an untouched price follows the going rate; yours stays yours --------------------------------------------
r = await K(`(()=>{ const d=CAREER.data; d.ticketPrice=null; d.tier=2; const a=computeFinance(d).seats[0].price; d.ticketPrice=40; const b=computeFinance(d).seats[0].price; d.tier=1; d.ticketPrice=null; return { a, b }; })()`);
ok(r.a === 30 && r.b === 40, 'up to Division 1: a price left alone goes up with the going rate ($' + r.a + '); one you set stays ($' + r.b + ')');
// --- A SAVE FROM BEFORE: the old default price follows the new going rate, once ------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, old=JSON.parse(JSON.stringify(d)); delete old.tk108; old.ticketPrice=3; mgMigrate(old); const a=old.ticketPrice;
  const set=JSON.parse(JSON.stringify(d)); delete set.tk108; set.ticketPrice=9; mgMigrate(set); const b=set.ticketPrice;
  old.ticketPrice=5; mgMigrate(old); const c=old.ticketPrice; return { a, b, c }; })()`);
ok(r.a === null && r.b === 9 && r.c === 5, 'a save from before: left at the old $3, it follows the new going rate; one set to $9 stays; and after that a $5 you set is yours (the change made once)');

// --- ON THE STADIUM'S TICKETS TAB (v366: the A7 page) ---------------------------------------------------------------------
// what it shows: the ground with each stand's price on it, what's lit; the card: a −/+ a row (its name, the price, which is
// greyed and why), the home games that have been (week, who, at what price, the takings, how many came), the two boxes; a
// stand tapped, its own. Only what's happened: no crowd or gate guessed at ahead, no guide of prices (v353-v365 had both)
const tk = () => page.evaluate(() => { const B = document.getElementById('bpBody'), q = (s, r = B) => [...r.querySelectorAll(s)], t = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '', $ = id => t(document.getElementById(id)), C = B.querySelector('.laR .laCard');
  return { tab: t(document.querySelector('#bldgPanel .bpTab.on')), pic: Object.fromEntries(q('.gdGr .gdSt').map(e => [[...e.classList].find(c => /^at/.test(c)).slice(2), t(e.querySelector('i'))])), lit: q('.gdGr .gdSt.on').length,
    name: t(C.querySelector('.a7Nm b')), sub: t(C.querySelector('.a7Nm i')), big: t(C.querySelector('.a7Bg b')),
    steps: q('.a7Step', C).map(e => { const [m, p] = e.querySelectorAll('button'); return t(e.querySelector('b')) + ' ' + t(e.querySelector('strong')) + (m.disabled ? ' −off' : '') + (p.disabled ? ' +off' : ''); }).join(' / '), stepWhy: (C.querySelector('.a7Step button:last-child:disabled') || { dataset: {} }).dataset.xpl || '',
    one: t(C.querySelector('.tkOne')), games: q('.tkG', C).map(e => ({ wk: t(e.querySelector('.tkG1 i')), v: t(e.querySelector('.tkG1 b')), at: t(e.querySelector('.tkG1 u')), gate: t(e.querySelector('.tkG1 strong')), came: t(e.querySelector('.tkG2 > i')) })), none: t(C.querySelector('.laNone')),
    boxes: q('.laBox', C).map(e => t(e.querySelector('i')) + ' ' + t(e.querySelector('b'))).join(' | '),
    bar: [$('chLoyal'), $('chLoy'), $('chPres')].join(' '), barUp: document.getElementById('careerHub').classList.contains('barUp'), msg: document.getElementById('bpMsg').classList.contains('on') ? $('bpMsg') : '' }; });
const stand = async id => { if(await page.$('#bpBody .laR .a7Back')) await clk('#bpBody .laR .a7Back'); if(id) await clk(`#bpBody .gdGr .gdSt.at${id}`); };
await K(`(()=>{ const d=CAREER.data; __build(4); d.seats={}; d.ticketPrice=null; d.gateLog=[]; curTab.stadium='Ticket'; openBuilding('stadium'); paintBuilding(); return 1; })()`);   // (the old tab's name: TICKETS now)
await page.waitForTimeout(150);
const t0 = await tk();
await clk('#bpBody .laR [data-stad="seatall"][data-dir="1"]'); const tUp = await tk(), sUp = await K(`JSON.stringify(CAREER.data.seats)`);
await clk('#bpBody .laR [data-stad="seatall"][data-dir="-1"]'); const tDn = await tk();
info('the TICKETS tab: ' + JSON.stringify({ t0, tUp: { steps: tUp.steps, pic: tUp.pic, seats: sUp }, tDn: tDn.steps }));
ok(t0.tab === 'Tickets' && !t0.name && !t0.lit && /^EVERY STAND \$\d+$/.test(t0.steps) && t0.pic.N === '$30' && t0.none === 'NO HOME GAMES YET' && t0.boxes === 'THIS SEASON $0 | SEATS FILLED –',
  'the TICKETS tab (v366; the old Ticket tab\'s name opens it): the ground with each stand\'s price on it (the North $30), nobody tapped: EVERY STAND and its average, no home games yet');
ok(tUp.pic.N === '$31' && ['S', 'E', 'W', 'NE'].every(k => +tUp.pic[k].slice(1) === +t0.pic[k].slice(1) + 1) && +tUp.steps.match(/\$(\d+)/)[1] === +t0.steps.match(/\$(\d+)/)[1] + 1 && tDn.steps === t0.steps && JSON.stringify(tDn.pic) === JSON.stringify(t0.pic),
  'its +: every stand a dollar dearer, the corners with them (' + JSON.stringify(tUp.pic) + '); its −: back');
ok(t0.barUp && t0.bar === '10K 35 5', 'the fans, loyalty and presence over the page, in the career bar (' + t0.bar + ')');
await K(`(()=>{ CAREER.data.seats={}; paintBuilding(); return 1; })()`); await stand('N');
const n0 = await tk();
await clk('#bpBody .laR [data-stad="seat+"][data-id="N"]'); await clk('#bpBody .laR [data-stad="seat+"][data-id="N"]'); await clk('#bpBody .laR [data-stad="seat-"][data-id="vipN"]');
const n1 = await tk(); await stand('NE'); const c1 = await tk();
r = await K(`JSON.stringify(CAREER.data.seats)`);
info('the North: ' + JSON.stringify({ n0: { name: n0.name, sub: n0.sub, big: n0.big, steps: n0.steps }, n1: { steps: n1.steps, pic: n1.pic }, r, c1: { name: c1.name, steps: c1.steps } }));
ok(n0.name === 'North Stand' && n0.lit === 1 && n0.steps === 'PRICE HERE $30 / VIP SEATS $100' && r === '{"N":34,"vipN":95}' && n1.steps === 'PRICE HERE $34 / VIP SEATS $95' && n1.pic.N === '$34' && n1.pic.S === n0.pic.S && c1.name === 'The corners' && c1.steps === 'PRICE HERE ' + c1.pic.NE,
  'the North tapped: its own price and its VIP seats\'; + + on the one, $30 to $34; − on the other, $100 to $95 (a twentieth of its rate a step); the South as it was; a corner tapped, the corners\' price, all four together');
await K(`(()=>{ const d=CAREER.data; d.seats={N:61}; paintBuilding(); return 1; })()`); await stand('N');
const t3 = await tk();
await K(`(()=>{ applyStadium('seat+',{id:'N'}); return 1; })()`); await page.waitForTimeout(80);   // (the + is greyed at the most: the stadium's own answer to it)
const t4 = await tk(); r = await K(`CAREER.data.seats.N`);
info('at the most: ' + JSON.stringify({ t3: t3.steps, why: t3.stepWhy, t4: { steps: t4.steps, msg: t4.msg }, r }));
ok(/^PRICE HERE \$61 \+off/.test(t3.steps) && t3.stepWhy === '$61 is the most you can charge for it: few in Division 2 pay more than about $42.' && r === 61 && t4.msg === t3.stepWhy,
  'at the most the North can cost ($61: its rate times 2.05, by the loyalty): + greyed, a hold saying why ("' + t3.stepWhy + '"); asked anyway, it stays $61 and the toast says the same');

// --- A HOME GAME, AND WHAT THE TICKETS KEEP OF IT ---------------------------------------------------------------------------
// before one: no gate kept, the ground's picture empty; after it the gate's kept as it was, a stand at a time
await K(`(()=>{ const d=CAREER.data; __build(2); d.seats={}; d.ticketPrice=null; MGUI.tkSt=null; paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
const tb = await tk(); await stand('W'); const tbW = await tk(); await stand();
r = await K(`(()=>{ const d=CAREER.data, f0=computeFinance(d), opp=mkDivIds(d,mkDivOf(d)).find(x=>x!==d.clubId);
  const before={ none:d.lastGate==null, fill0:standFill(d), pic:groundOfYours(d).fill };
  const mine={opp, home:true, you:1, them:0, win:true, draw:false, derby:isDerby(d,opp), oppOvr:mgStrength(d,opp), competition:'league'};
  const want=computeFinance(d,mine), wk=applyWeek(d,mine), G=d.lastGate;
  const same=G&&G.att===want.attendance&&G.gate===want.homeGate&&G.seats.length===want.seats.length&&G.seats.every((x,i)=>x.id===want.seats[i].id&&x.att===want.seats[i].att&&x.price===want.seats[i].price);
  const B=G.seats.find(x=>x.id==='B'), gr=groundOfYours(d); PITCH.setGround(Object.assign({},gr,{fill:standFill(d,mine)})); const cr=PITCH.cfg.crowd; PITCH.setGround(null);
  applyWeek(d,{opp:(d.clubId+2)%MG_CLUBS, home:false, you:0, them:0, win:false, draw:true, oppOvr:60, competition:'league'});
  const GS=gateSoFar(d), f=computeFinance(d);
  return { before, same, att:G.att, cap:G.cap, gate:G.gate, fillB:+(B.att/B.cap).toFixed(3), fill:+standFill(d).toFixed(3), cr, away:d.lastAway,
    half:GS.half, net:weekNetNow(d,f), steady:f.netAvg-Math.round((f.homeGate+f.awayGate)/2) }; })()`);
info('before a home game: ' + JSON.stringify({ tb: { steps: tb.steps, none: tb.none, pic: tb.pic }, west: { name: tbW.name, sub: tbW.sub, one: tbW.one }, before: r.before }) + '; after: ' + JSON.stringify({ att: r.att, cap: r.cap, gate: r.gate, fill: r.fill, crowd: r.cr, away: r.away, half: r.half }));
ok(r.before.none && r.before.fill0 === 0 && r.before.pic === 0 && tb.steps === 'TICKET PRICE $25' && tb.none === 'NO HOME GAMES YET' && /One price till level 3 ?\$25$/.test(tbW.one),
  'before a home game: no gate kept and the ground\'s picture empty; one price for the ground ($25), a stand tapped saying so; NO HOME GAMES YET');
ok(r.same && r.fill === r.fillB, 'a home game played: its gate is kept as it was, section by section (' + r.att + ' of ' + r.cap + ', $' + r.gate + '), and the stand shown is as full as the ground sold (' + r.fill + ')');
ok(r.cr && Math.abs(r.cr.here / r.cr.fans - r.fill) < 0.04, 'the far stand in the match: ' + (r.cr && r.cr.here) + ' of its ' + (r.cr && r.cr.fans) + ' fans drawn -- the share that came, within four in a hundred');
ok(r.away > 0 && r.half === Math.round((r.gate + r.away) / 2) && r.net === r.steady + r.half, 'the books: a week\'s gate is half the last home gate and half the last share away, as they went -- not projected');
await K(`(()=>{ paintBuilding(); return 1; })()`); await page.waitForTimeout(150);
const ta = await tk(); await stand('N'); const tN = await tk();
r = await K(`(()=>{ const d=CAREER.data, G=d.lastGate, L=d.gateLog||[], g=L[0], by=Object.values(g.by||{}); return { n:L.length, opp:mgNameOf(d,G.opp), came:G.att.toLocaleString()+' / '+G.cap.toLocaleString(), gate:money(G.gate), full:Math.round(G.att/G.cap*100), p:g.p, by:g.by, sum:by.length?[0,1,2].map(i=>by.reduce((a,x)=>a+x[i],0)):null, tot:[G.att,G.cap,G.gate] }; })()`);
info('after it: ' + JSON.stringify({ games: ta.games, boxes: ta.boxes, north: { big: tN.big, games: tN.games }, r }));
ok(r.n === 1 && ta.games.length === 1 && /^WK/.test(ta.games[0].wk) && ta.games[0].v === 'v ' + r.opp && ta.games[0].at === 'at $25' && ta.games[0].gate === r.gate && ta.games[0].came === r.came && ta.boxes === 'THIS SEASON ' + r.gate + ' | SEATS FILLED ' + r.full + '%',
  'after it LAST HOME GAMES has it: v ' + r.opp + ', at $25, ' + r.gate + ', ' + r.came + ' came; the season\'s takings and how full it\'s been under it');
ok(tN.name === 'North Stand' && tN.games.length === 1 && +tN.games[0].came.split(' / ')[1].replace(/,/g, '') < +r.came.split(' / ')[1].replace(/,/g, '') && (!r.sum || r.sum.every((x, i) => Math.abs(x - r.tot[i]) <= 4)),
  'the North tapped: its own part of that game (' + tN.games[0].came + ', ' + tN.games[0].gate + '), the stands\' parts adding up to the ground\'s');
// the Park and up: a stand's own price and part kept with the game
await K(`(()=>{ const d=CAREER.data; __build(4); d.seats={}; d.ticketPrice=null; d.gateLog=[]; const opp=mkDivIds(d,mkDivOf(d)).find(x=>x!==d.clubId); applyWeek(d,{opp, home:true, you:1, them:0, win:true, draw:false, derby:isDerby(d,opp), oppOvr:mgStrength(d,opp), competition:'league'}); MGUI.tkSt=null; paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
await stand('N'); const p4 = await tk(); r = await K(`(()=>{ const d=CAREER.data, g=d.gateLog[0], by=Object.values(g.by||{}); return { by:g.by, sum:[0,1,2].map(i=>by.reduce((a,x)=>a+x[i],0)), tot:[g.att,g.cap,g.gate] }; })()`);
info('covered stands, a game: ' + JSON.stringify({ north: p4.games, r }));
ok(p4.games.length === 1 && p4.games[0].at === 'at $30' && r.by && r.by.N && r.sum.every((x, i) => Math.abs(x - r.tot[i]) <= 8), 'with a price a stand, the game keeps each one\'s: the North at $30, ' + p4.games[0].came + ', ' + p4.games[0].gate + '; all of them the whole gate');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
