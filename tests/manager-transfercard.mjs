// FOOTBALL CLASSIC, TRANSFERS AS THE A7 MOCKUPS (v360): a man not yet scouted shows a range for his rating (orange) and a ?
// for his potential, the scouts' reports as bars under it; every club's captain and vice wear their armband (C, VC) and
// cost more for it -- a fifth more for a captain, a tenth for his vice; his card's face turns (the web, the bars, his
// personality) with a swipe or a tap, and a skill held shows its parts; his name tapped, his card in full across the page,
// BACK to him in short; BIDS' answers as tags (ACCEPTED, the figure they want, THINKING); SELL's LIST HIM lists a man with
// no price -- clubs bid what he's worth as it goes -- and your captain sold costs the room some mood. On a copy the test can reach.
import { open } from './_harness.mjs';
import { readFileSync, writeFileSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';

let src = readFileSync(fileURLToPath(new URL('../classic.html', import.meta.url)), 'utf8');
const patch = (from, to) => { if(src.split(from).length !== 2) throw new Error('instrumenting: anchor not found once: ' + from); src = src.replace(from, to); };
patch('  let INJ_OFF=false;', '  let INJ_OFF=true;');
patch('  // ===== END MANAGER CAREER', '  window.__K={ ev:s=>eval(s) };\n  // ===== END MANAGER CAREER');
const copy = join(mkdtempSync(join(tmpdir(), 'ftf-a7-')), 'classic.html');
writeFileSync(copy, src);

const { browser, page, rep } = await open({ url: 'file://' + copy });
const { ok, info } = rep;
const K = s => page.evaluate(s => window.__K.ev(s), s);
await page.setViewportSize({ width: 844, height: 390 });
await page.click('#smItems [data-act="new"]'); await page.waitForTimeout(150);
await page.click('#newSlotList .slotBtn >> nth=0'); await page.waitForTimeout(100);
await page.waitForSelector('#mgrMaker.on', { timeout: 4000 });
await page.fill('#mgName', 'Sam Okafor'); await page.fill('#mgClubIn', 'Market Town');
await page.evaluate(() => { for(let i = 0; i < 4; i++){ const g = document.getElementById('mgGo'), m = document.getElementById('mgrMaker'); if(!g || !m || !m.classList.contains('on') || g.disabled) break; g.click(); } });
await page.waitForTimeout(300);
await K(`(()=>{ const d=CAREER.data; d.story={vet:2,kid:2,phone:2}; mgStoryShow(d); mgMarketOpen(d); d.lv.scouting=3; { const s=scMake(d,'old'); s.r=9; d.sc=Object.assign(d.sc||{},{men:[s]}); } d.budget=50e6; mgSave(d); renderHub(); return 1; })()`);

// --- BUY: ranges, potential, armbands ----------------------------------------------------------------------------------------------
const m = await K(`(()=>{ const d=CAREER.data, c=mgAiClubs(d).find(k=>k.tier===d.tier), cc=clubCaps(d,c), L=c.players.filter(p=>p.id!==cc.C&&p.id!==cc.VC);
  d.kn=d.kn||{}; delete d.kn[L[0].id]; d.kn[L[1].id]=1; d.kn[L[2].id]=2; d.kn[L[3].id]=3; delete d.kn[cc.C]; delete d.kn[cc.VC];
  MGUI.laPo='ALL'; MGUI.laSty='ALL'; MGUI.soBuy={k:'name',dir:1}; MGUI.tier=d.tier; MGUI.sel=null; mgSide='sum'; curTab.market='Buy'; openBuilding('market'); paintBuilding();
  return { club:c.id, C:cc.C, VC:cc.VC, k0:L[0].id, k1:L[1].id, k2:L[2].id, k3:L[3].id, lead:[cc.C,cc.VC].map(id=>leadOf(c.players.find(p=>p.id===id),d)), most:Math.max(...L.map(p=>leadOf(p,d))) }; })()`);
await page.waitForTimeout(100);
const row = id => page.evaluate(id => { const r = document.querySelector(`#bpBody .laRow[data-pid="${id}"]`); if(!r) return null; const n = r.querySelector('.laNum.rt');
  return { rt: n.querySelector('b').textContent, rng: n.classList.contains('rng'), pips: n.querySelectorAll('.laPips s.on').length, pot: r.querySelector('.laPot').textContent, cap: (r.querySelector('.laCap') || {}).textContent || '', vc: !!r.querySelector('.laCap.vc'), sty: (r.querySelector('.laSty') || {}).textContent || '', sk: (r.querySelector('.laSk') || {}).textContent || '', skAt: [...r.children].findIndex(x => x.classList.contains('laSk')), styAt: [...r.children].findIndex(x => x.classList.contains('laSty')) }; }, id);
const R0 = await row(m.k0), R1 = await row(m.k1), R2 = await row(m.k2), R3 = await row(m.k3), RC = await row(m.C), RV = await row(m.VC);
info('rows: ' + JSON.stringify({ R0, R1, R2, R3, RC, RV }));
ok(R0 && R0.rng && /^\d+–\d+$/.test(R0.rt) && R0.pips === 0 && R0.pot === '?' && R1.rng === false && /^\d+$/.test(R1.rt) && R1.pips === 1 && /^(PD STAR|PREM DIV|NAT DIV|DIV 1|DIV 2)$/.test(R1.pot)
   && R2.pips === 2 && /^\d+(–\d+)?$/.test(R2.pot) && R3.pips === 3 && /^\d+(–\d+)?$/.test(R3.pot) && R0.sty.length > 0,
  'BUY\'s rows: unscouted, a range for his rating (' + R0.rt + ') and a ? for his potential; a report in, his rating and a word for what he could be (' + R1.pot + '); two or three, his potential\'s range (' + R2.pot + ', ' + R3.pot + '); the scouts\' reports as bars under the rating (0, 1, 2, 3 lit); his style in its column');
ok(RC && RC.cap === 'C' && !RC.vc && RV && RV.cap === 'VC' && RV.vc && m.lead[0] >= m.lead[1] && m.lead[1] >= m.most,
  'every club\'s captain and vice wear their armband in the list (C, VC): its two strongest voices (' + m.lead.map(v => v.toFixed(1)).join(', ') + '; the rest at most ' + m.most.toFixed(1) + ')');
// (v363) his skill stars, always there: between his name and his style, a ? till he's scouted; a head that sorts them
const stars = await K(`(()=>{ const d=CAREER.data, c=d.world.clubs[${JSON.stringify(m.club)}]; return [${m.k1},${m.k3}].map(id=>careerStars(c.players.find(p=>p.id===id))); })()`), heads = await page.$$eval('#bpBody .laCols > *', ns => ns.map(n => n.textContent.replace(/[▼▲ ]/g, '')));
ok(R0.sk === '?★' && R1.sk === stars[0] + '★' && R3.sk === stars[1] + '★' && R0.skAt === 2 && R0.styAt === 3 && heads.slice(0, 4).join() === 'POS,PLAYER,SKILL,STYLE',
  'his skill stars in the list, between his name and his style: ' + R1.sk + ' and ' + R3.sk + ' scouted, ' + R0.sk + ' till then');
const prem = await K(`(()=>{ const d=CAREER.data, c=d.world.clubs[${JSON.stringify(m.club)}], P=id=>c.players.find(p=>p.id===id), out={};
  for(const [t,id] of [['C',${m.C}],['VC',${m.VC}]]){ const p=P(id), a=mgAsk(d,p,c), cc=clubCaps(d,c), keep={C:cc.C,VC:cc.VC}; cc.C=null; cc.VC=null; const b=mgAsk(d,p,c); Object.assign(cc,keep); out[t]=[a,b,a/b]; }
  return out; })()`);
info('the armband\'s premium: ' + JSON.stringify(prem));
ok(Math.abs(prem.C[2] - 1.2) < 0.03 && Math.abs(prem.VC[2] - 1.1) < 0.03, 'they cost more for it: the captain a fifth more ($' + prem.C[1].toLocaleString() + ' -> $' + prem.C[0].toLocaleString() + '), his vice a tenth ($' + prem.VC[1].toLocaleString() + ' -> $' + prem.VC[0].toLocaleString() + ')');

// --- HIS CARD: the captain's, unscouted ------------------------------------------------------------------------------------------------
await page.click(`#bpBody .laRow[data-pid="${m.C}"]`); await page.waitForTimeout(100);
const cardC = await page.innerText('#bpBody .laCard'), bigC = await page.$eval('#bpBody .laCard .laBig', e => ({ t: e.querySelector('b').textContent, l: e.querySelector('i').textContent, rng: e.classList.contains('rng') }));
const starC = await page.$eval('#bpBody .laCard .laWho .stars', e => e.textContent + (e.classList.contains('no') ? ' not known' : ''));
await K(`(()=>{ MGUI.face=2; paintBuilding(); return 1; })()`); await page.waitForTimeout(60);
const mindC = await page.$$eval('#bpBody .laMind > div', ns => ns.map(n => n.querySelector('i').textContent + ':' + n.querySelector('b').textContent + (n.querySelector('b.gs') ? '*' : '')));
await K(`(()=>{ MGUI.face=0; paintBuilding(); return 1; })()`); await page.waitForTimeout(60);
info('the captain in short: ' + JSON.stringify({ bigC, mind: mindC.slice(0, 6), card: cardC.split('\n').slice(0, 12).join(' / ') }));
ok(/\+20% AS CAPTAIN/.test(cardC) && bigC.rng && bigC.l === 'RATING RANGE' && /MAKE A BID/.test(cardC) && /SCOUT/.test(cardC) && /WAGE \(GUESS\)/.test(cardC)
   && mindC.includes('VOICE:a leader?*') && mindC.includes('TEMPER:calm?*') && mindC.filter(x => /:\?$/.test(x)).length === 7,
  'his card in short: ASKING with +20% AS CAPTAIN under it, his RATING RANGE, WAGE (GUESS), MAKE A BID and SCOUT; his personality all ?s but what the armband says -- a leader? calm? -- in gold');

// the face by hand: a swipe turns it, a tap turns it on, a skill held shows its parts
await K(`(()=>{ const d=CAREER.data; MGUI.sel=${m.k3}; MGUI.face=0; mgSide='sum'; paintBuilding(); return 1; })()`); await page.waitForTimeout(80);
const faceOf = () => page.$eval('#bpBody .laFace', e => ({ f: +e.dataset.f, hd: e.querySelector('.laFaceHd b').textContent, on: [...e.querySelectorAll('.laFaceHd s')].findIndex(s => s.classList.contains('on')), mg: null }));
const fb = await (await page.$('#bpBody .laFace')).boundingBox(), cx = fb.x + fb.width / 2, cy = fb.y + fb.height / 2;
await page.mouse.move(cx + 30, cy); await page.mouse.down(); await page.mouse.move(cx - 40, cy, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300);
const F1 = await faceOf(), M1 = await K('MGUI.face');
await page.mouse.move(cx, cy - 50); await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(300);
const F2 = await faceOf();
await page.mouse.move(cx - 30, cy); await page.mouse.down(); await page.mouse.move(cx + 50, cy, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300);
await page.mouse.move(cx - 30, cy); await page.mouse.down(); await page.mouse.move(cx + 50, cy, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(300);
const F0 = await faceOf();
const cat = await (await page.$('#bpBody .laFace [data-cat="0"]')).boundingBox();
await page.mouse.move(cat.x + cat.width / 2, cat.y + cat.height / 2); await page.mouse.down(); await page.waitForTimeout(550);
const held = await page.evaluate(() => { const h = document.querySelector('#bpBody .laHold'); return { shown: !h.hidden, txt: h.innerText, rows: h.querySelectorAll('.laHoldR').length, lit: document.querySelectorAll('#bpBody .laFace [data-cat="0"].held').length }; });
await page.mouse.up(); await page.waitForTimeout(80);
const gone = await page.$eval('#bpBody .laHold', h => h.hidden), still = await faceOf();
info('the face: ' + JSON.stringify({ F1, F2, F0, held, gone, still }));
ok(F1.f === 1 && M1 === 1 && F1.on === 1 && F1.hd === 'SKILLS' && F2.f === 2 && F2.hd === 'PERSONALITY' && F0.f === 0 && F0.on === 0,
  'his card\'s face turns by hand: a swipe left, the bars; a tap, his personality; two swipes right, the web again (kept for the next man: MGUI.face)');
ok(held.shown && /^PACE/.test(held.txt) && held.rows === 3 && held.lit >= 1 && gone && still.f === 0,
  'a skill held (PACE on the web): its parts in a box over the card, three rows, the skill lit; let go, gone, and the face as it was');

// (v363) and it goes round: right from the first, the last; left from the last, the first; it rests where it should
const sw = async dx => { await page.mouse.move(cx - dx / 2, cy); await page.mouse.down(); await page.mouse.move(cx + dx / 2, cy, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(450); return Object.assign(await faceOf(), { at: await page.$eval('#bpBody .laFace', e => { const w = e.querySelector('.laFaceW').getBoundingClientRect().left; return [...e.querySelectorAll('.laStrip > div')].map(x => Math.round((x.getBoundingClientRect().left - w) / e.querySelector('.laFaceW').clientWidth)).join(); }) }); };
const W1 = await sw(90), W2 = await sw(-90), W3 = await sw(24);
info('round: ' + JSON.stringify({ W1, W2, W3 }));
ok(W1.f === 2 && W1.hd === 'PERSONALITY' && W1.at === '-2,-1,0' && W2.f === 0 && W2.hd === 'SKILLS' && W2.at === '0,1,2' && W3.f === 0 && W3.at === '0,1,2',
  'the swipe goes round: right from the first face, the last; left from the last, the first; a short one, back where it was');

// his name tapped: his card in full, BACK to him in short
await page.click('#bpBody .laCard .laHd.go'); await page.waitForTimeout(100);
const full = await page.evaluate(() => { const F = document.querySelector('#bpBody .laFull'); if(!F) return null;
  return { blks: [...F.querySelectorAll('.laBlkH i')].map(e => e.textContent), heads: [...F.querySelectorAll('.laFHb i')].map(e => e.textContent), pic: !!F.querySelector('.laFPic .cardBody'), txt: F.innerText,
    hist: F.querySelectorAll('.laHist tbody tr, .laHist tr').length, acts: [...F.querySelectorAll('.laActs .tplBtn')].map(b => b.textContent) }; });
const starF = await page.$eval('#bpBody .laFN .stars', e => e.textContent + '|' + e.querySelector('i').textContent.length);
await page.click('#bpBody .laFull .laBack'); await page.waitForTimeout(100);
const back = { short: !!(await page.$('#bpBody .laCard .laFace')), full: !!(await page.$('#bpBody .laFull')), side: await K('mgSide') };
info('his card in full: ' + JSON.stringify({ blks: full && full.blks, heads: full && full.heads, acts: full && full.acts, back }));
ok(full && String(full.blks) === 'PACE,PHYSICAL,TECHNIQUE,PASSING,SHOOTING,DEFENDING' && String(full.heads) === 'RATING,POTENTIAL,SCOUTED' && full.pic && /3 OF 3/.test(full.txt) && /ASKING/.test(full.txt) && /WORTH/.test(full.txt)
   && /CONTRACT/.test(full.txt) && full.acts.includes('MAKE A BID') && back.short && !back.full && back.side === 'sum',
  'his name tapped: his card in full across the page -- his picture, RATING, POTENTIAL and SCOUTED (3 OF 3), six blocks of his stats, ASKING, WORTH, his wage and his contract, MAKE A BID; BACK, him in short again');
ok(starC === '?★★★★★ not known' && starF === '★★★★★|' + (5 - stars[1]), 'his stars by his name on both cards: ' + starC + ' in short before a report, ' + stars[1] + ' of 5 lit on his card in full after');

// --- BIDS: CURRENT and PAST, the answers as tags --------------------------------------------------------------------------------------
const bids = await K(`(()=>{ const d=CAREER.data, c=d.world.clubs[${JSON.stringify(m.club)}], L=c.players.filter(p=>!mgBidOf(d,p.id)).slice(5,8), a=L.map(p=>mgAsk(d,p,c));
  mgBidSet(d,{p:L[0],club:c},a[0],'yes',{ask:a[0]}); mgBidSet(d,{p:L[1],club:c},mgRound(a[1]*0.85),'more',{ask:a[1],rival:null}); mgBidSet(d,{p:L[2],club:c},mgRound(a[2]*0.95),'wait');
  MGUI.sel=null; MGUI.laBids='now'; curTab.market='Bids'; mgSide='sum'; paintBuilding(); return { ids:L.map(p=>p.id), more:kPrice(a[1]) }; })()`);
await page.waitForTimeout(80);
const tagOf = id => page.$eval(`#bpBody .laRow[data-pid="${id}"]`, r => [...r.querySelectorAll('.laTag')].map(t => t.textContent).join(' ')).catch(() => '');
const T = [await tagOf(bids.ids[0]), await tagOf(bids.ids[1]), await tagOf(bids.ids[2])], bchips = await page.$$eval('#bpBody .laTop .laChip', ns => ns.map(n => n.textContent));
await page.click(`#bpBody .laRow[data-pid="${bids.ids[1]}"]`); await page.waitForTimeout(80);
const bMore = await page.innerText('#bpBody .laCard');
await page.click(`#bpBody .laRow[data-pid="${bids.ids[0]}"]`); await page.waitForTimeout(80);
const bYes = await page.innerText('#bpBody .laCard');
info('bids: ' + JSON.stringify({ T, bchips }));
ok(T[0] === 'ACCEPTED' && T[1] === bids.more && T[2] === 'THINKING' && /^CURRENT \d+$/.test(bchips[0]) && /^PAST \d+$/.test(bchips[1])
   && /ACCEPT \$/.test(bMore) && /COUNTER/.test(bMore) && /DECLINE/.test(bMore) && /AGREE HIS WAGE/.test(bYes) && /DECLINE/.test(bYes),
  'BIDS: CURRENT and PAST; the answers as tags -- ACCEPTED, the figure they want (' + bids.more + '), THINKING; a counter\'s card ACCEPT, COUNTER, DECLINE; a yes, AGREE HIS WAGE');

// --- SELL: LIST HIM with no price; clubs bid what he's worth as it goes -----------------------------------------------------------------
const s0 = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(x=>!mgNoSale(x)&&x.id!==d.cap&&x.id!==d.vice); delete d.listed[p.id]; MGUI.sel=p.id; MGUI.laSell='all'; curTab.market='Sell'; mgSide='sum'; paintBuilding(); return { id:p.id, v:mgValue(d,p) }; })()`);
await page.waitForTimeout(80);
const unl = await page.innerText('#bpBody .laCard');
await page.click('#bpBody .laCard [data-mg="list"][data-np="1"]'); await page.waitForTimeout(80);
const lst = await page.innerText('#bpBody .laCard'), lrow = await tagOf(s0.id);
const st = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(x=>x.id===${s0.id}); return { listed:d.listed[p.id], lnp:!!(d.lnp&&d.lnp[p.id]) }; })()`);
const bidNP = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(x=>x.id===${s0.id}); p.ovr+=6; const v1=mgValue(d,p); d.offers=[]; const r=Math.random; Math.random=()=>0; try{ mgAiBids(d); } finally{ Math.random=r; }
  const o=d.offers.find(x=>x.pid===p.id); const out={ v1, fee:o&&o.fee, want:mgRound(v1*0.82), old:mgRound(${s0.v}*0.82) }; p.ovr-=6; d.offers=[]; return out; })()`);
info('listed with no price: ' + JSON.stringify({ st, bidNP, lrow }));
ok(/FOR SALE/.test(unl) && /not listed/.test(unl) && /LIST HIM/.test(unl) && /SET PRICE/.test(unl) && st.listed > 0 && st.lnp && /LISTED/.test(lst) && /no price/.test(lst) && /CLUBS NAME IT/.test(lst) && /TAKE OFF/.test(lst) && lrow === 'LISTED'
   && bidNP.fee === bidNP.want && bidNP.fee > bidNP.old,
  'SELL: LIST HIM -- on the list with no price (LISTED, no price, CLUBS NAME IT; LISTED on his row); grown since, the clubs bid on what he\'s worth now ($' + (bidNP.fee || 0).toLocaleString() + ', not $' + bidNP.old.toLocaleString() + ')');
await page.click('#bpBody .laCard [data-mg="lapr"]'); await page.waitForTimeout(80);
await page.click('#bpBody .laPrice [data-mg="listset"][data-k="1.25"]'); await page.waitForTimeout(60);
await page.click('#bpBody .laCard .laActs [data-mg="list"]'); await page.waitForTimeout(80);
const pr = await K(`(()=>{ const d=CAREER.data, p=d.roster.find(x=>x.id===${s0.id}); return { listed:d.listed[p.id], lnp:!!(d.lnp&&d.lnp[p.id]), want:mgRound(mgValue(d,p)*1.25) }; })()`), prT = await page.innerText('#bpBody .laCard'), prRow = await tagOf(s0.id);
ok(pr.listed === pr.want && !pr.lnp && /YOUR PRICE/.test(prT) && /NEW PRICE/.test(prT) && /^PRICE \$/.test(prRow), 'SET PRICE, +25%, LIST AT: his price his worth and a quarter ($' + pr.listed.toLocaleString() + '), YOUR PRICE on his card, PRICE on his row');

// --- YOUR CAPTAIN SOLD: the room feels it ----------------------------------------------------------------------------------------------
const cap = await K(`(()=>{ const d=CAREER.data, R=d.roster.filter(x=>!mgNoSale(x)), p=R[1], q=R[2]; d.cap=p.id; d.vice=q.id; capMark(d); p.capS=(d.season||1)-3; p.since=(d.season||1)-5;
  d.phase='league'; const out={}; d.md=2; out.early=capGoCost(d,p); d.md=MG_MD-1; out.late=capGoCost(d,p); out.vice=capGoCost(d,q); out.none=capGoCost(d,R[3]);
  d.md=Math.round(MG_MD/2); out.cost=capGoCost(d,p); MGUI.sel=p.id; d.listed[p.id]=mgValue(d,p); MGUI.laSell='all'; curTab.market='Sell'; mgSide='sum'; paintBuilding(); out.note=(document.querySelector('#bpBody .laCard .laWarnN')||{}).textContent||'';
  const c=mgAiClubs(d).find(k=>k.budget>mgValue(d,p)*2&&k.players.length<MG_MAX); d.offers=[{id:++d.offerSeq,pid:p.id,club:c.id,fee:mgValue(d,p),wk:d.wkN||0}];
  d.tm=6; out.tm0=d.tm; const r=Math.random; Math.random=()=>0.99; let why; try{ why=mgAcceptOffer(d,d.offerSeq); } finally{ Math.random=r; }
  out.why=why||''; out.tm1=d.tm; out.gone=!d.roster.some(x=>x.id===p.id); out.news=d.news.some(n=>/The dressing room feels it: /.test(n.t)&&n.t.includes(p.name)); return out; })()`);
info('the captain sold: ' + JSON.stringify(cap));
ok(cap.gone && cap.news && cap.tm1 < cap.tm0 && cap.late > cap.early && cap.vice > 0 && cap.vice < cap.cost && cap.none === 0 && cap.note === '',
  'your captain sold: the room feels it -- team mood ' + cap.tm0 + ' -> ' + cap.tm1 + ' (' + cap.cost + '; early in the season ' + cap.early + ', late ' + cap.late + '; his vice ' + cap.vice + ', anyone else nothing)');
// ...and a word before you list, sell or ask a price for him (v403): what goes, never how much
const vc = await K(`(()=>{ const d=CAREER.data, p=d.roster.filter(x=>!mgNoSale(x)&&!x.loan)[1]; d.vice=p.id; d.cap=d.roster.find(x=>x.id!==p.id).id; capMark(d); delete d.listed[p.id]; d.offers=[]; MGUI.laSell='all'; curTab.market='Sell'; openBuilding('market'); MGUI.laPr=null; MGUI.sel=p.id; mgSide='sum'; paintBuilding(); return p.id; })()`); await page.waitForTimeout(80);
const askL = async yes => { await page.click('#bpBody [data-mg="list"]'); await page.waitForTimeout(80); const t = await page.evaluate(() => [...document.querySelectorAll('.show, .on')].map(e => e.innerText || '').find(t => /vice-captain\. ?/.test(t)) || ''); await page.click(yes ? 'button:visible:text-is("List him")' : 'button:visible:text-is("Cancel")'); await page.waitForTimeout(100); return { t: t.replace(/\s+/g, ' ').trim(), on: await K(`!!CAREER.data.listed[${vc}]`) }; };
const w1 = await askL(false), w2 = await askL(true);
ok(/He’s your vice-captain\. If he goes, the team’s mood takes a hit\./.test(w1.t) && !/\d/.test(w1.t) && !w1.on && w2.on, 'pressing LIST for your captain or his vice asks first, and never says how much (' + w1.t + '): CANCEL, and he isn\'t listed; LIST HIM, and he is');

process.exitCode = rep.finish() ? 1 : 0;
await browser.close();
