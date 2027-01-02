#!/usr/bin/env node
// FOOTBALL CLASSIC -- the skill moves page's clips. Each move recorded as the game itself plays it: a man running at one of
// theirs 3 m ahead (who stands his ground, watching the ball: a man closing him down is on top of him, and the move can't
// be seen) -- the sombrero standing, his back to the man 1.5 m behind him, as it's done -- the move, and on: once it's done
// the stick is held the way the move sends him, and left alone while he goes to a ball of his own. (v276) The sprint
// croqueta and the sprint roulette from a run-up at a sprint; the juggle and the sombrero off a ball pop first, the rainbow
// off a back pop (v279; the back pop's own clip with the stick left alone after it: stay) (seq: the
// next move once the ball's at his knee, or at the top); the shield standing, SKILL held still, the man coming round him. Every 1/30 s: where the
// two men are, their sprites' animation, frame and way, and where the ball is. The frames are stepped at a steady 60 a second and the computer's dice
// are seeded, so a recording comes out the same every time. Run it after changing a move and the page shows the change:
//
//     node tools/clips/record_skill_clips.cjs        # rewrites the SKILL_CLIPS line in classic.html
//     ONLY=touch node tools/clips/record_skill_clips.cjs   # (v412) just these moves, the other clips as they are
//
// (v412) The directional first touch: the ball on its way to him from behind, his touch taking it out past the man (touch).
//
// The clips carry a signature of the moves' code (mkSkill, skillStep and, since v387, the table SKILL_PATH): tests/classic-moves.mjs fails when a move has
// changed since they were recorded. Needs Playwright (as the tests do).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');

const FILE = path.join(__dirname, '..', '..', 'classic.html');
// the move each clip shows, as the page's drawings have them (a way: along his run, across it, + his right), the way the
// stick goes after it (go; else the way he's facing once it's done), how far off his line the man in front stands (dy);
// back: standing, the man behind him
const STARS = { stepover: 4, sstep: 4 };   // (v389: a five-star man's step-over is another: the page shows everyone's)
const MOVES = [['shield', { shield: true }], ['knock', { d: [0.87, -0.5], go: [0.87, -0.5] }], ['dragback', { d: [-0.94, 0.33] }], ['vdrag', { side: -1, go: [0.75, -0.66] }],
  ['pop', { noDef: true }], ['croq', { d: [0, 1], go: [1, 0] }], ['spin', { sense: 1 }], ['dragturn', { d: [0, 1], go: [0, 1] }],
  ['juggle', { noDef: true, seq: [{ kind: 'pop' }, { kind: 'juggle', when: 'knee' }] }], ['scroq', { d: [0, 1], go: [1, 0], sprint: true }],
  ['elastico', { side: -1, go: [0.8, -0.6] }], ['bpop', { noDef: true, stay: true }], ['rainbow', { go: [1, 0], dy: 14, seq: [{ kind: 'bpop' }, { kind: 'rainbow', when: 'top' }] }],
  ['sombrero', { back: true, seq: [{ kind: 'pop' }, { kind: 'sombrero', side: 1, when: 'top' }] }], ['sspin', { sense: 1, sprint: true }],
  // (v387)
  ['stepover', { side: -1, o: 45, go: [0.71, -0.71] }], ['fake', { side: -1, go: [0.8, -0.6] }], ['chop', { side: 1, go: [0.35, 0.94] }], ['nutmeg', { side: -1, who: true, go: [1, 0] }], ['sfake', { side: -1, go: [0.9, -0.43], sprint: true }],
  ['mcgeady', { side: 1, go: [0.75, 0.66] }], ['heel', { side: -1, go: [1, 0] }], ['schop', { side: 1, go: [0.5, 0.87], sprint: true }], ['sstep', { side: -1, o: 42, go: [0.74, -0.67], sprint: true }],
  ['triple', { side: 1, go: [0.8, 0.6] }], ['selastico', { side: -1, go: [0.85, -0.53], sprint: true }], ['smcgeady', { side: 1, go: [0.85, 0.53], sprint: true }], ['sheel', { side: -1, go: [1, 0], sprint: true }],
  // (v389)
  ['dspin', { side: 1, go: [0.9, 0.42] }], ['hocus', { side: 1, go: [0.77, 0.64] }], ['rabona', { side: -1, go: [0.7, -0.7] }], ['tornado', { side: -1, go: [0.9, -0.42], dy: 14, seq: [{ kind: 'pop' }, { kind: 'tornado', side: -1, when: 'top' }] }],
  // (v412)
  ['touch', { touch: [0.8, -0.6], go: [0.8, -0.6] }],
  ['seal', { go: [1, 0], dy: 26, held: true, seq: [{ kind: 'pop' }, { kind: 'seal', when: 'top', max: 1.5 }] }], ['bhnut', { back: true, who: true, side: 1 }]];

const src = fs.readFileSync(FILE, 'utf8');
if(!/^  const SKILL_CLIPS = .*;$/m.test(src)) throw new Error('no SKILL_CLIPS line in classic.html');
// a copy that lets the recorder reach the match and hold the stick
let rec = src;
const patch = (a, b) => { if(rec.split(a).length !== 2) throw new Error('anchor not found once: ' + a.slice(0, 60)); rec = rec.replace(a, b); };
patch('  const LAB_TITLE=', '  window.__T={mkSkill, aim:(p,d)=>{ ftAim={p,d,until:simNow+4,lt:ball.lastTouch}; }, sig:()=>hashStr(String(mkSkill)+String(skillStep)+JSON.stringify(SKILL_PATH)), setSkill:s=>{ skill=s; }, skill:()=>skill, recv:()=>recvAuto, controlled:()=>controlled, players:()=>players, keepers:()=>keepers, ball:()=>ball, simNow:()=>simNow, atkOf, FW, YC, SK_KNEE, sprintSpeedOf, hold:on=>{ skillG=on?{t0:simNow-1,pts:[{x:0,y:0}],drawn:false}:null; if(!on) holdMode=null; }, '
  + 'freeze:()=>{ restartT=0; offsideT=0; scoredT=0; gkHold=null; oneTouch=null; ftAim=null; recvAuto=null; skill=null; skillCd=0; bpLate=null; }};\n  const LAB_TITLE=');
patch('  function checkOffsideTouch(t){\n', '  function checkOffsideTouch(t){\n    return false;\n');
patch('  function humanIntent(){\n', '  function humanIntent(){\n    if(window.__stick) return {ix:window.__stick.x, iy:window.__stick.y};\n');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ftf-clips-')), 'classic.html');
fs.writeFileSync(tmp, rec);

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1100, height: 1000 } }), errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => {
    let vt = 0, q = [], armed = false;                  // every frame 1/60 s on, whoever asks for it
    window.requestAnimationFrame = cb => { q.push(cb); if(!armed){ armed = true; setTimeout(() => { armed = false; vt += 1000 / 60; const run = q; q = []; for(const f of run) f(vt); }, 0); } return 0; };
    let s = 20251028; Math.random = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  });
  await page.goto('file://' + tmp); await page.waitForTimeout(700);
  await page.click('#smItems [data-act="exhibition"]'); await page.waitForSelector('#exhPanel.show'); await page.click('#exhGo'); await page.waitForTimeout(1200);
  const clips = { sig: await page.evaluate(() => window.__T.sig()) };   // (the moves' code they were recorded from: see tests/classic-moves.mjs)
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
  if(only) Object.assign(clips, JSON.parse(src.match(/^  const SKILL_CLIPS = (.*);$/m)[1]), { sig: clips.sig });
  for(const [kind, o] of MOVES){ if(only && !only.includes(kind)) continue;
    clips[kind] = { fps: 30, f: await page.evaluate(({ kind, o, stars }) => new Promise(res => {
      const T = window.__T, p = T.controlled(), b = T.ball(), atk = T.atkOf(p.team), d = T.players().filter(q => q.team !== p.team)[0];
      T.freeze();
      for(const q of T.players()) if(q !== p){ q.x = T.FW / 2 - atk * 400; q.y = 60; q.vx = q.vy = 0; }
      for(const k of T.keepers()) k.y = 30;
      const X0 = T.FW / 2, Y0 = T.YC, still = o.back || o.shield, DX = o.back ? -34 : o.noDef ? 600 : 70;   // (the ball pop and the juggle: nobody in his way)   // where the move starts: a short run-up first (or standing, his back to the man)
      p.x = X0 - (still ? 0 : atk * (o.touch ? 90 : o.sprint ? 70 : 40)); p.y = Y0; p.vx = still ? 0 : atk * (o.sprint ? T.sprintSpeedOf(p) * 0.97 : 150); p.vy = 0; p.facing = { x: atk, y: 0 };
      p.stars = stars; p.state = 'normal'; p.noTouchT = 0; p.skill = null; p.stamina = 1; p.sprint = !!o.sprint;
      const pin = t => { if(o.shield){ const th = Math.min(1, Math.max(0, (t - 0.5) / 2)) * Math.PI * 1.15; d.x = p.x + atk * 36 * Math.cos(th); d.y = p.y + atk * 36 * Math.sin(th); }   // (the shield's man: from in front of him round his side to behind him)
        else { d.x = X0 + atk * DX; d.y = Y0 + atk * (o.dy || 6); }
        d.vx = d.vy = 0; d.state = 'normal'; d.noTouchT = 99; d.tackleCd = 99;
        const fx = b.x - d.x, fy = b.y - d.y, l = Math.hypot(fx, fy) || 1; d.facing = { x: fx / l, y: fy / l }; };   // (he watches the ball)
      pin(0);
      const seq = o.seq || (o.shield || o.touch ? [] : [{ kind, d: o.d, sense: o.sense, side: o.side, who: o.who, o: o.o }]); let si = 0;
      b.ownedBy = p; b.x = p.x + atk * 14; b.y = p.y; b.z = 0; b.vx = p.vx; b.vy = 0; b.vz = 0; b.lob = null; b.thru = null; b.dribbler = null; b.dribbleGrace = 0; b.intendedRcv = null; b.curveSpinT = 0;
      window.__stick = still ? null : { x: atk, y: 0 };
      if(o.touch){ const K = 3; b.ownedBy = null; b.lastTouch = p.team; b.passFrom = null; b.x = X0 - atk * 250; b.y = Y0 + atk * 100; b.vx = atk * 210 * K; b.vy = -atk * 92 * K; b.intendedRcv = p; T.aim(p, { x: o.touch[0] * atk, y: o.touch[1] * atk }); }   // (it gets to him as he gets to X0)
      const R = Math.round, rel = (x, y) => [R((x - X0) * atk), R((y - Y0) * atk)], A = ['idle', 'run', 'shoot', 'pass', 'slide'];
      const spr = q => { const k = window.SPRITE.pick(q); if(k[0] === 'walk'){ k[0] = 'run'; k[1] = Math.floor((q.animPhase || 0) / 14) % 4; }   // (v399: on the page he runs, up to the move and away from it; the match's walk isn't one of the page's, and he'd slid)
        const dx = k[2] * atk, dy = k[3] * atk;   // (his way turned round as the pitch is, for a man running right)
        return [Math.max(0, A.indexOf(k[0])), k[1], ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8]; };
      const f = [], t0 = T.simNow(); let tick = 0, started = null, back = null;
      (function step(){ const t = T.simNow() - t0; pin(t);
        if(o.shield){ if(started == null && t > 0.3){ T.hold(true); started = t; } }   // (SKILL held still)
        else if(o.touch){ if(started == null && b.dribEsc && b.dribEsc.ft && b.dribEsc.p === p) started = t; }
        else if(si < seq.length && !T.skill()){
          const it = seq[si], now = si === 0 ? (o.back ? t > 0.35 : atk * (p.x - X0) >= 0 || t > 0.6)
            : it.when === 'knee' ? !b.ownedBy && b.vz < 0 && b.z <= T.SK_KNEE + 1 : it.when === 'top' ? !b.ownedBy && b.z > 10 && b.vz < 40 : true;
          if(now){ const m = { kind: it.kind }; if(it.d) m.d = { x: it.d[0] * atk, y: it.d[1] * atk }; if(it.sense) m.sense = it.sense; if(it.side) m.side = it.side; if(it.who) m.who = d; if(it.o) m.o = it.o; if(it.max){ m.max = it.max; T.hold(true); }
            T.setSkill(T.mkSkill(p, m)); b.ownedBy = p; b.popBy = null; if(started == null) started = t; si++; } }
        if(started != null) window.__stick = o.shield || o.stay || T.skill() || T.recv() || (still && si < seq.length) ? null : o.go ? { x: o.go[0] * atk, y: o.go[1] * atk } : { x: p.facing.x, y: p.facing.y };
        if(o.touch && started != null && !T.recv()){ const l = Math.hypot(b.x - p.x, b.y - p.y) || 1; window.__stick = b.ownedBy === p ? { x: atk, y: 0 } : { x: (b.x - p.x) / l, y: (b.y - p.y) / l }; }   // (after it)   // (none while the move's on, or he's going to it -- nor between a pop and a sombrero)
        if(tick++ % 2 === 0){ const m = rel(p.x, p.y), q = rel(d.x, d.y), w = rel(b.x, b.y); f.push(m[0], m[1], ...spr(p), q[0], q[1], ...spr(d), w[0], w[1], R(b.z)); }
        if(started != null && !o.shield && si >= seq.length && !T.skill() && t > started + 0.05){ if(b.ownedBy !== p) back = null; else if(back == null) back = t; }   // (on it, and staying on it)
        if(t < (o.shield ? (started != null ? started + 2.7 : 9) : back != null ? back + 0.55 : started != null ? started + 2.8 : 9)) return requestAnimationFrame(step);
        if(back != null && !o.shield && t < back + 1.1 && Math.hypot(b.x - p.x, b.y - p.y) > 30) return requestAnimationFrame(step);   // (v322: and on to a frame with the ball at his feet, not out on a touch -- the loop's last frame)
        if(o.shield || o.held) T.hold(false); p.sprint = false; window.__stick = null; res(f); })(); }), { kind, o, stars: STARS[kind] || 5 }) };
    const n = clips[kind].f.length / 13; console.log(kind.padEnd(9), n + ' frames (' + (n / 30).toFixed(2) + ' s)');
  }
  await browser.close();
  if(errs.length) throw new Error('page errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
  const line = '  const SKILL_CLIPS = ' + JSON.stringify(clips) + ';';
  fs.writeFileSync(FILE, src.replace(/^  const SKILL_CLIPS = .*;$/m, () => line));
  console.log('SKILL_CLIPS written to classic.html: ' + (line.length / 1024).toFixed(1) + ' KB');
})().catch(e => { console.error(e); process.exit(1); });
