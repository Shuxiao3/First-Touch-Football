// FOOTBALL CLASSIC, TICKETS (v108; v281 the new grounds and the fans' three numbers). The going rate for a seat is
// FIN_TIER's price ($25 in Division 2, $30, $40, $60 up the leagues), up to half as much again when more want in than
// there are seats. Levels 1 and 2: one price for the whole ground. From the Park (level 3) each stand its own: the North a
// fifth over the rate, the South at it, the East and West four-fifths (three-quarters as a terrace), the corners
// nine-tenths; the VIP sections four times, to the money in the town; the away sections the going rate, not yours to set,
// six in ten filled (every seat for a cup tie or a derby). THE MOST YOU CAN CHARGE: a section's rate times 1.5 and the
// loyalty over 100. The crowd: the fans near the ground, the share loyalty says would ever come, thinning the dearer the
// seat (the loyal least). A price left alone follows the going rate; a save's old default price follows it, once. The
// stadium's Ticket tab: GOING RATE on its head, each section its rate and its most, − and + (none for the away fans),
// and the tiles FANS, LOYALTY, PRESENCE, LAST CROWD. On a copy of the game that lets the test reach it.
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
ok(r.rates.join() === '25,30,40,60' && r.own === null && r.n === 1 && r.id === 'B' && r.nm === 'The bleachers' && r.price === 25 && r.going === 25 && r.cap === 900 && r.gate === r.att * 25
   && r.fans === 5000 && r.loy === 35 && r.pres === 5 && r.all > 450 && r.all < 550 && r.att > 300 && r.att < 400,
  'a new career: 5,000 fans (v294: half the league\'s usual), loyalty 35 (v296: the normal; it was 55), presence 5 -- about 500 of them who\'d ever come (' + r.all + '); the bleachers\' 900 seats at the going rate, $25 in Division 2 ($25, $30, $40, $60 up the leagues), about seven in ten of the 500 at a league game (' + r.att + ')');
r = await K(`(()=>{ const d=CAREER.data, a=F=>{ d.fans=F; return goingRate(d); }, o={ f10k:a(10000), f40k:a(40000), f100k:a(100000), f1m:a(1000000) }; d.fans=10000; return o; })()`);
ok(r.f10k === 25 && r.f40k > 25 && r.f100k >= r.f40k && r.f1m === 38, 'the going rate rises when more want in than there are seats: $' + [r.f10k, r.f40k, r.f100k, r.f1m].join(', $') + ' at 10K, 40K, 100K and 1M fans -- half as much again at the most');

// --- dearer, emptier; THE MOST YOU CAN CHARGE; the loyal mind it least -----------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, a=p=>{ d.ticketPrice=p; const f=computeFinance(d); return [f.attendance, f.ticketGate, +seatPriceRatio(d).toFixed(2)]; }, o={ cheap:a(20), rate:a(25), dear:a(35), steep:a(50) }; d.ticketPrice=null; return o; })()`);
info('the bleachers at $20 / $25 / $35 / $50: ' + JSON.stringify(r));
ok(r.cheap[0] >= r.rate[0] && r.rate[0] > r.dear[0] && r.dear[0] > r.steep[0] && r.rate[2] === 1 && r.dear[2] > 1 && r.cheap[2] < 1,
  'dearer, emptier: ' + r.cheap[0] + ' at $20, ' + r.rate[0] + ' at $25, ' + r.dear[0] + ' at $35, ' + r.steep[0] + ' at $50; against the going rate the fans see it (' + r.dear[2] + ' at $35)');
r = await K(`(()=>{ const d=CAREER.data; d.ticketPrice=200; const a=seatPrice(d,'B'), ta=seatTop(d,'B'); d.loy=100; const b=seatPrice(d,'B'), gb=goingRate(d); d.loy=0; const c=seatPrice(d,'B'), gc=goingRate(d); d.loy=35; d.ticketPrice=null; return { a, ta, b, gb, c, gc }; })()`);
ok(r.a === 51 && r.ta === 51 && r.b === Math.round(r.gb * 2.5) && r.c === Math.round(r.gc * 1.5), 'the most you can charge: $200 asked, $' + r.a + ' sold (2.05 times the $25 rate at loyalty 35, the normal); $' + r.b + ' at loyalty 100 (2.5 times its $' + r.gb + ' rate: more want in), $' + r.c + ' at 0 (1.5 times $' + r.gc + ')');
r = await K(`(()=>{ const d=CAREER.data, w=(Y,p)=>{ d.loy=Y; d.ticketPrice=p; return computeFinance(d).seats[0].want; }, k=Y=>+(w(Y,40)/w(Y,25)).toFixed(2), o={ y20:k(10), y90:k(90) }; d.loy=35; d.ticketPrice=null; return o; })()`);
ok(r.y20 < 0.5 && r.y90 > 0.7, 'the loyal mind it least: at $40 against the $25 rate, ' + Math.round(r.y20 * 100) + '% of the crowd still want in at loyalty 10, ' + Math.round(r.y90 * 100) + '% at 90');

// --- EACH LEVEL'S SECTIONS --------------------------------------------------------------------------------------------
r = await K(`(()=>{ const d=CAREER.data, out={};
  for(const lv of [1,2,3,4,5]){ __build(lv); const f=computeFinance(d); out[lv]={ ids:f.seats.map(x=>x.id).join(), nm:f.seats[0].n, caps:f.seats.reduce((a,x)=>a+x.cap,0), cap:f.capacity,
    prices:f.seats.map(x=>x.id+'$'+x.price).join(' ') }; }
  __build(1); return out; })()`);
info('the sections, level by level: ' + JSON.stringify(r));
ok(r[1].ids === 'B' && r[1].nm === 'The bleachers' && r[2].ids === 'B' && r[2].nm === 'Every stand' && r[3].ids === 'N,S,E,W' && r[4].ids === 'N,S,E,W,C,vipN,away' && r[5].ids === 'N,S,E,W,C,vipN,vipS,away'
   && [1,2,3,4,5].map(l => r[l].cap).join() === '2400,7400,14800,25300,45300' && [1,2,3,4,5].every(l => r[l].caps === r[l].cap),
  'one price for the ground at levels 1 and 2 (the bleachers, every stand); each stand its own from the Park; the corners, the North VIP and the away sections with covered stands; the South VIP with the grand stadium -- every seat counted once (' + [1,2,3,4,5].map(l => r[l].cap).join(', ') + ')');
ok(r[3].prices === 'N$30 S$25 E$20 W$20' && r[4].prices === 'N$30 S$25 E$20 W$20 C$23 vipN$100 away$25',
  'their rates in Division 2: the North $30, the South $25, the East and West $20, the corners $23, a VIP seat $100, the away fans $25');
r = await K(`(()=>{ const d=CAREER.data, S=__build(3,{E:1}), f=computeFinance(d), E=f.seats.find(x=>x.id==='E'); const o={ cap:E.cap, raw:standRaw(S,'E'), price:E.price, all:f.capacity }; __build(1); return o; })()`);
ok(r.raw === 2600 && r.cap === 1690 && r.price === 19 && r.all === 14800 - 910, 'the East a terrace: 65% of its 2,600 seats (' + r.cap + '), at three-quarters of the rate ($' + r.price + ')');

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

// --- ON THE STADIUM'S TICKET TAB ----------------------------------------------------------------------------------------
await K(`(()=>{ const d=CAREER.data; __build(4); d.seats={}; d.ticketPrice=null; curTab.stadium='Ticket'; openBuilding('stadium'); paintBuilding(); return 1; })()`);
await page.waitForTimeout(150);
const rows = await page.$$eval('#bpBody .tkRow', ns => ns.map(n => ({ id: n.dataset.seat, t: n.querySelector('.tkN i').textContent, b: n.querySelectorAll('[data-stad]').length })));
const head0 = await K(`document.querySelector('#bpBody .bpSect').textContent`);
await clk('#bpBody .tkRow[data-seat="N"] [data-stad="seat+"]');
await clk('#bpBody .tkRow[data-seat="N"] [data-stad="seat+"]');
await clk('#bpBody .tkRow[data-seat="vipN"] [data-stad="seat-"]');
r = await K(`(()=>{ const d=CAREER.data, f=computeFinance(d); return { seats:JSON.stringify(d.seats), shown:[...document.querySelectorAll('#bpBody .tkRow[data-seat="N"] .tkP b')].map(b=>b.textContent).join() }; })()`);
info('the Ticket tab: ' + JSON.stringify(rows) + ', then ' + JSON.stringify(r));
const row = id => rows.find(x => x.id === id) || {};
ok(head0 === 'TICKETS · GOING RATE $25' && rows.map(x => x.id).join() === 'N,S,E,W,C,vipN,away' && row('N').t === '5,400 seats · rate $30 · most $61' && row('vipN').t === '600 seats · rate $100 · most $205'
   && /the visitors’$/.test(row('away').t) && row('away').b === 0 && rows.filter(x => x.id !== 'away').every(x => x.b === 2) && r.seats === '{"N":34,"vipN":95}' && r.shown === '$34',
  'the Ticket tab: TICKETS · GOING RATE $25; each section its seats, its rate and the most it can cost, − and + (none for the away fans); + + on the North: $30 to $34; − on the North VIP: $100 to $95 (a twentieth of its rate a step)');
await K(`(()=>{ const d=CAREER.data; d.seats={N:61}; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
await clk('#bpBody .tkRow[data-seat="N"] [data-stad="seat+"]');
r = await K(`(()=>{ const d=CAREER.data; return { n:d.seats.N, note:(document.querySelector('#bpBody .stNote')||{}).textContent||'' }; })()`);
ok(r.n === 61 && r.note === '$61 is the most the fans will pay for it: 2.05 times its rate, by their loyalty (35).', '+ at the most: it stays $61, and says why ("' + r.note + '")');

// --- NOBODY'S TOLD HOW MANY WILL COME (v186): the screens show the last home game's crowd, the stand is as full as it sold ---
await K(`(()=>{ const d=CAREER.data; __build(2); d.seats={}; d.ticketPrice=null; paintBuilding(); return 1; })()`); await page.waitForTimeout(100);
r = await K(`(()=>{ const d=CAREER.data, bp=document.getElementById('bpBody'), f0=computeFinance(d);
  const before={ none:d.lastGate==null, head:bp.querySelector('.bpSect').textContent, tiles:[...bp.querySelectorAll('.stTiles .clTile')].map(t=>t.textContent).join(' | '), proj:/projected/i.test(bp.innerHTML), fill0:standFill(d), pic:groundOfYours(d).fill };
  const mine={opp:(d.clubId+1)%MG_CLUBS, home:true, you:1, them:0, win:true, draw:false, oppOvr:mgStrength(d,(d.clubId+1)%MG_CLUBS), competition:'league'};
  const want=computeFinance(d,mine), wk=applyWeek(d,mine), G=d.lastGate;
  const same=G&&G.att===want.attendance&&G.gate===want.homeGate&&G.seats.length===want.seats.length&&G.seats.every((x,i)=>x.id===want.seats[i].id&&x.att===want.seats[i].att&&x.price===want.seats[i].price);
  const B=G.seats.find(x=>x.id==='B'), gr=groundOfYours(d); PITCH.setGround(Object.assign({},gr,{fill:standFill(d,mine)})); const cr=PITCH.cfg.crowd; PITCH.setGround(null);
  applyWeek(d,{opp:(d.clubId+2)%MG_CLUBS, home:false, you:0, them:0, win:false, draw:true, oppOvr:60, competition:'league'});
  const GS=gateSoFar(d), f=computeFinance(d);
  return { before, same, att:G.att, cap:G.cap, gate:G.gate, fillB:+(B.att/B.cap).toFixed(3), fill:+standFill(d).toFixed(3), cr, away:d.lastAway,
    half:GS.half, net:weekNetNow(d,f), steady:f.netAvg-Math.round((f.homeGate+f.awayGate)/2) }; })()`);
info('before a home game: ' + JSON.stringify(r.before) + '; after: ' + JSON.stringify({ att: r.att, cap: r.cap, gate: r.gate, fill: r.fill, crowd: r.cr, away: r.away, half: r.half }));
ok(r.before.none && r.before.head.trim() === 'TICKETS · GOING RATE $25' && r.before.tiles === 'FANS10K | LOYALTY35 | PRESENCE5 | LAST CROWD—' && !r.before.proj && r.before.fill0 === 0 && r.before.pic === 0,
  'before a home game the stadium tells you no crowd: the going rate and no takings on the tickets\' head, the tiles FANS 10K, LOYALTY 35, PRESENCE 5 and LAST CROWD blank, nothing projected, the ground\'s picture empty');
ok(r.same && r.fill === r.fillB, 'a home game played: its gate is kept as it was, section by section (' + r.att + ' of ' + r.cap + ', $' + r.gate + '), and the stand shown is as full as the ground sold (' + r.fill + ')');
ok(r.cr && Math.abs(r.cr.here / r.cr.fans - r.fill) < 0.04, 'the far stand in the match: ' + (r.cr && r.cr.here) + ' of its ' + (r.cr && r.cr.fans) + ' fans drawn -- the share that came, within four in a hundred');
ok(r.away > 0 && r.half === Math.round((r.gate + r.away) / 2) && r.net === r.steady + r.half, 'the books: a week\'s gate is half the last home gate and half the last share away, as they went -- not projected');
await K(`(()=>{ paintBuilding(); return 1; })()`); await page.waitForTimeout(150);
r = await K(`(()=>{ const d=CAREER.data, bp=document.getElementById('bpBody'), G=d.lastGate; return { head:bp.querySelector('.bpSect').textContent, rows:[...bp.querySelectorAll('.tkRow .tkS')].map(x=>x.textContent).join(' | '),
  tiles:[...bp.querySelectorAll('.stTiles .clTile')].map(t=>t.textContent).join(' | '), xpl:[...bp.querySelectorAll('.stTiles .clTile')].pop().dataset.xpl, att:G.att.toLocaleString(), pct:Math.round(G.att/G.cap*100), gate:money(G.gate) }; })()`);
info('after it: ' + JSON.stringify(r));
ok(r.head === 'TICKETS · GOING RATE $25 · LAST HOME GAME ' + r.gate && /last game/.test(r.rows) && /%/.test(r.rows) && r.tiles.endsWith('LAST CROWD' + r.att + ' · ' + r.pct + '%') && r.xpl.includes(r.gate + ' at the gate'),
  'after it the Ticket tab shows that game: LAST HOME GAME ' + r.gate + ' on the tickets\' head, each section what it sold, LAST CROWD ' + r.att + ' (' + r.pct + '%), the gate a tap on it');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
