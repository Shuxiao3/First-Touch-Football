# First Touch. Football

A phosphor-green 7v7 arcade football game (seven outfielders and a keeper a side) — one self-contained HTML file, no build step,
no dependencies. Open `index.html` in a browser and play.

## Play

Open `index.html` directly, or serve it:

```sh
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Football Classic (`classic.html`)

The same game played like any other football game, and nine a side since v124: eight outfielders and a keeper (`index.html`
is still seven and a keeper). It's a copy of `index.html` with two changes:

- **The first touch is the player's own.** There's nothing to time, for you or the computer. As the ball reaches a
  man, his touch is judged from his Ball control and Composure, the ball's pace, and the moment. Even with nobody near
  it's only as good as his Ball control (v214): a defender rated 3 for both takes about three in four clean or better
  and one in five PERFECT; one rated 8, nearly every one clean and more than half PERFECT. A soft ball is easier, a
  firm one harder. Pressure is every man of theirs near him (v209: see **Pressure and composure (v209, v370)**; it
  was the nearest alone, closer still if he was closing in, full inside 1.6 m and none beyond 5.6 m). Under pressure
  or in the final third the touch drops from there, the less the better his Ball control and Composure.
  With everyone given the same stats, a ball at 18 m/s, he facing it (v214):

  | Ball control / Composure | At the back, nobody near | Under pressure | Final third |
  | --- | --- | --- | --- |
  | 3 / 3 | 72% clean or better (21% perfect) | 34% | 50% |
  | 5.5 / 5.5 | 88% (38% perfect) | 67% | 77% |
  | 8 / 8 | 97% (59% perfect) | 93% | 95% |

  Before v214 an easy ball was near-perfect whatever his stats: clean or better every time at the back with nobody
  near, 85% to 99% PERFECT (and under pressure 31%, 76% and 100%; in the final third 76%, 97% and 100%).

  The grades are PERFECT, CLEAN, LOOSE and HEAVY (the game no longer shows them; you see the touch itself).
  - A PERFECT touch along the grass is dead at his feet.
  - Anything less comes off him like a bounce off a round body: back the way it came if he's square on, glancing off
    if he's off its line. Half the time a poor one squirms on past him instead.
  - It keeps less pace than the old timed trap did: from 6% for the best touch to 45% for the worst, falling away
    steeply. A clean touch ends a step away, a loose one a couple of metres, a heavy one a few.
  - **Above the waist it's never PERFECT.** A ball you meet at chest or high-thigh height (over 55% of a man's height)
    is never dead at your feet. It comes off your body, CLEAN at best, keeping at least 16% of its pace at Ball
    control 10 (a little way off you) and 45% at 1 (a long way), up to 8% more the higher it is. Below the waist, at
    shin or knee height, it's met as on the grass. Measured: a 450 px/s ball at chest height came off a man at 18%
    of its pace at Ball control 10 and 47% at 1; at knee height, Ball control 10 still killed it (6-8%). The old game
    chested nearly everything down dead (6-11% of its pace at either rating, mostly PERFECT). New dials: Above the waist: pace kept, best and worst.
  - A flicked first touch (a flick on SKILL as the ball comes) strays and runs on as the touch does. Above the waist
    it goes from where you met it, off your chest or thigh, not from your feet.
  - A rocket you get in the way of (their shot, or a pass over 700 px/s) is still a block that runs loose.
  - **Cutting one out, and a ball played back (v146).** A man cutting out their pass is reacting to it, at a stretch:
    the touch is harder (from 0.55, it was 0.45) and the worse for it -- 0.08 off at Composure 10 to 0.24 at 1, his
    composure counting for more than his Ball control -- and less sure. A pass of ours is harder to take the further it
    has come: nothing up to 15 m, up to 0.3 more at 40 m and on, a little more again played back to him from further
    up the pitch (his own goal behind him); and a hard ball counts from 20 m/s (it was 29). Knocked about at the back,
    short, it's as clean as ever. Measured over 8 computer v computer matches:

    | A defender's touch | PERFECT | CLEAN | LOOSE | HEAVY |
    | --- | --- | --- | --- | --- |
    | Cutting their pass out, before → now | 27% → 11% | 61% → 47% | 13% → 38% | 0% → 4% |
    | ...at Composure 7 and up, now | 17% | 54% | 28% | 1% |
    | ...at Composure 5 to 6.5, now (it was 21% PERFECT) | 0% | 40% | 55% | 5% |
    | A back pass from a midfielder or a forward | 85% → 75% | 15% → 25% | 0% | 0% |
    | ...from 30 m and more | 75% → 61% | 25% → 39% | 0% | 0% |
    | Across the back, and from the keeper | 66% → 62% | 31% → 37% | 3% → 1% | 0% |

    The matches score as they did: 1.57 goals and 10.5 shots a match over 40 (1.63 and 10.3 before).

  The reach, where you first meet the ball, is smaller: 18 at Ball control 1 up to 32 at 10 (it was 25 to 45). How
  far a touch can fall from the likely one is a dial: First-touch spread ×, default 1.
- **A man the ball is coming to faces it.** Played to him, loose and his to go and get, or just rolling at him: he
  turns his body to it as it comes, as quickly as he reads it (his Off IQ), and gets to it however he must. Yours too,
  while a pass is on its way to you.
  - **Turning is Off IQ.** A half turn takes 0.82 s at Off IQ 1, 0.43 s at 5.5 and 0.28 s at 10.
  - **Off his front he's slower, and he can't sprint.** Side-on he shuffles across at 72% of his running pace, and
    backs off at 55%. Agility moves both: 66% and 50% at 1, 78% and 61% at 10. Facing the ball, he goes at it flat out.
  - **A long way across or away from it**, he turns and runs, and turns back to face it in time. The slower he
    turns, the sooner he has to start.
  - **Team-mates looking for it face it too, before it's played.** With one of yours on the ball, a man within 14 m
    of it, or one up to 32 m off who's free (nobody within 4 m) with the way to him clear, turns to face the ball,
    so he's ready for the pass. A man making a run keeps facing his run.
  - **A through ball** the runner meets where it's played: out in front of him, he runs onto it flat out. If it
    comes to his side, he has to check, turn and face it.
  - **Over his head, he runs on (v81).** A ball played on ahead of a man on his way, through or in the air, comes from
    behind him: he keeps running on to where he'll take it, in front of him, and doesn't turn round to watch it come.
    Only one coming down on him, or stopping at his feet, does he turn to. Before, he turned round and back-pedalled
    at half pace or less for most of its flight, so the man marking him usually got there first. One through along the
    grass that catches him up from behind, the way he's running, he takes in his stride. It no longer comes off his back.
  - **A man going after a ball that's running away from him** chases it. A man darting across to cut out their
    pass goes flat out for the spot and stretches for it as he gets there.
  - **Turned away from it, he can't take it.** If the ball is behind him as it reaches him (further than his Back to it
    angle from the way he faces: 110° at Ball control 5, 80° at 1, 125° at 10 -- v208, it was 110° for everyone), or
    it's coming at him from behind where he can't see it, he gets nothing on it. If it runs into
    him it comes off him, a little bounce and most of its pace gone, and it's nobody's. If not, it goes past him.
    A ball in the air is the same: one dropping onto his back comes off him, one over his head goes on.
    (Dead or crawling balls he just turns and picks up.)
  - **Toward the edge of his cone, the touch is harder** (v208: Ball control's cone, below -- it was harder side-on for
    everyone, up to a quarter of the way from the easiest touch to the hardest). Cutting out their pass is a stretch
    whichever way he faces, as it always was.
  - The sprite faces the ball while he does all this, so you see him side-step and back-pedal.
  - Measured over eight three-minute computer-against-computer matches, men took 54 to 77% of their passes with
    their backs to the ball before any of this, and 0 to 2% now. Goals, shots and interceptions are as they were: 18
    goals, 45 shots and 14.5 interceptions a match, against 18, 42 and 14.0. A ball comes off someone's back about
    eight times a match.
  - The dials, in the Trap Lab's TUNE: Body turn ×, Side-step speed, Back-pedal speed, the cone's (v208: its width at
    Ball control 1, 5 and 10, its clean middle, the touch at its edge, how much less sure it is there), Back to it
    from (°, at Ball control 5) and the reach at Ball control 1 and 10.
- **Ball control's cone, and Dribbling at his feet (v208).** Two stats that each mean something you can see, the rest
  of the game as it was.
  - **The cone.** A man takes a ball in a cone in front of him, centred on the way he faces, not the way he's moving:
    side-stepping across or backing off, facing the ball, it doesn't turn. In all it's 120° wide at Ball control 1,
    180° at 5 and 210° at 10, on a smooth curve through the three (154° at 3, 185° at 5.5, 201° at 7.5), half of it
    either side of his front. Its middle is clean: a ball 15° off a man with Ball control 1, or 30° off one with 5 or
    10, is as easy as one straight at him. From there the touch gets harder the nearer the edge, a bit at a time, up to
    a quarter of the way from the easiest touch to the hardest at the edge, and less sure (its spread 40% wider). Past
    the edge it's harder again, up to twice that at his Back to it angle, which moves with the cone (80° at Ball control
    1, 110° at 5, 125° at 10). Past that he can't take it at all: it comes off him or goes past him. It tells under
    pressure as well: before, a man pressed in their third took it as well side-on as square on.
  - Measured, the touch (1 is perfect; over 0.8 PERFECT, over 0.55 CLEAN) by how far off the way he faces it comes,
    and X where he can't take it:

    | Ball control, the moment | 0° | 45° | 60° | 75° | 90° | 105° | 120° |
    | --- | --- | --- | --- | --- | --- | --- | --- |
    | 1, nobody near | 0.87 | 0.80 | 0.78 | 0.71 | X | X | X |
    | 1, a man 1.6 m off | 0.50 | 0.44 | 0.41 | 0.35 | X | X | X |
    | 5, nobody near | 0.90 | 0.89 | 0.87 | 0.84 | 0.83 | 0.78 | X |
    | 5, a man 1.6 m off | 0.63 | 0.62 | 0.59 | 0.56 | 0.56 | 0.51 | X |
    | 10, nobody near | 0.94 | 0.94 | 0.93 | 0.92 | 0.89 | 0.89 | 0.85 |
    | 10, a man 1.6 m off | 0.77 | 0.77 | 0.76 | 0.74 | 0.73 | 0.72 | 0.70 |

    Rolled at a man stood still who can't turn to it, slow or quick: at Ball control 1 he takes it from 0° and 45° and
    not from 90°, at 5 from 90° and not 120°, at 10 from 120° (nobody could before) and not from behind. You and the
    computer alike. A man the ball's coming to still turns to face it as quickly as his Off IQ lets him, so a poor
    touch needs him square to it in time; a good one can take it from wider. Cutting out their pass is as it was (that's
    Interceptions), and so is a runner taking a through ball in his stride.
  - **The reach** is as it was, 18 at Ball control 1 to 32 at 10: where he first meets the ball, all the way round.
  - **Dribbling: how close it stays.** Every stride he knocks it on, and it's back at his feet: out to 28 px from his
    middle at Dribbling 5.5 (as every man's went before, whatever his Dribbling: 27), 35 at 1 and 21 at 10, on average
    21, 25 and 18 px. Flat out, or getting going, a poor dribbler's knock goes further (39 px at Dribbling 1); a good
    one's doesn't. It's never stuck to him: even at 10 it's touched on every stride.
  - **Turning with it: Agility turns his body, Dribbling has the ball keep up.** The ball comes round with him at his
    Dribbling's pace: stood still, round to the way he's facing in a quarter turn in 0.1 s at Dribbling 10, 0.15 s at
    5.5 and 0.25 s at 1 (it was 0.15 s for everyone). (v218: his Ball control's pace now, the same quarter turns at Ball
    control 10, 5.5 and 1, and round his front the way he's turning -- see **Turning with the ball (v218)**.) A slow-turning man who can dribble keeps it at his feet all the
    way round; he just takes longer about it. (v208 to v214, every quarter of a radian or so his run swung round at pace
    a touch also knocked it out from his feet, more the worse he dribbled, so a quick man who couldn't dribble turned
    away from it -- loose 57% of the time cutting at a sprint at Dribbling 1 and Agility 10. Taken out in v215.)
  - **A touch that got away (v208 to v214; taken out in v215).** A touch that would have taken the ball more than 28 px
    out from his feet got away from him, loose and anyone's, till he'd caught it up: cutting this way and that at a
    sprint at Dribbling 1, five times in 5 s. Since v215 nothing on the run gets away: it's his, at his feet.
  - **Out of a skill move (v208 to v214; taken out in v215)** the ball wasn't quite at his feet: out to 43 px from his
    middle after a drag-back at Dribbling 1 and back in 0.52 s, 30 px at 5.5, 26 px at 10. Since v215 it's at his feet
    at once, whatever his Dribbling. The moves themselves are as they were: their timing, their stars, how they sell
    the man in front.
  - **His own touch, got back, isn't jumped to his feet.** A ball he'd knocked or touched off himself, or a dead one,
    is taken where it is, and the carry brings it in, as quickly as he dribbles. A perfect first touch is dead where he
    meets it and slides in to his feet; it used to jump to them.
  - Everything is the same for you and the computer: its men carry it exactly as yours do at each Dribbling.
  - Over 45 minutes of computer against computer at 60 frames a second, the matches play as they did: 28.0 passes a
    minute (28.1 before), 2.8 tackles (2.5), 6.7 turnovers (6.6), 0.91 shots and headers (the same), 12 goals (14).
  - The dials (Settings; the Dribble drill floats them to the top): Dribbling: touch each stride, knocked on flat out,
    back at his feet, the ball round with him (v215: a cut, a touch that gets away and after a skill move, gone); Ball control: the
    cone at 1, 5 and 10, its clean middle, less sure at the edge, the reach at 1 and 10; and Touch at the cone's edge.
    Knock-on variance is how uneven the touches are (less so the better he dribbles). Knock-on touch is now only the
    drill's demo ball.
- **Pressure and composure (v209, v370).** How hemmed in a man on the ball is, and how well he copes with it.
  - **Pressure** is one number, read by every touch, pass, cross, dribble and shot. (There were two: the nearest man
    alone for a pass or a shot, out to 8.8 m; the nearest, closer still if he was closing, for a touch, out to 5.6 m.)
    Every man of theirs near him counts. One right on him, 1.6 m or nearer, is full pressure; 3 m off 0.77, 5 m 0.40,
    none from about 7 m. Running at him, a man counts as if he were where he'll be a quarter of a second on, but never
    more than 1.6 m nearer, so his pace isn't counted twice: at 8 m/s from 5 m he's 0.73, from 7 m 0.35. Going away
    he's no more than one stood there. The nearest counts in full, the next half of what he would alone, the one after
    a quarter, and so on: one man at 3 m is 0.77, two 0.86, three 0.89, four 0.90, never more than full. A man on the
    ground is none.
  - **Composure** is one stat for all of it (v370), wherever he is: his first touch, a pass or a cross, his touches running
    with it, a header at goal and every shot. Under full pressure, at 1, how far each touch goes is half as uneven again;
    at 10 next to no different. (From v163 to v369 it was two, Composure in traffic for the ordinary things and Final
    third composure for the final ball into a scoring position and every shot.)
  - **A cross feels pressure now,** half as much as a pass does. It never did before.
  - Measured with a man right on him, mean degrees off line: a 15 m pass 1.65° at Composure 1, 1.37° at 5, 0.96° at 10
    (0.87° with nobody near, at any composure); a cross 2.64°, 2.24°, 1.80° (1.74° with nobody near). Your shot at a
    corner from 20 m with a man on you spreads 4.8° either side of its line at Composure 1 and 4.1° at 10.
  - **Composure doesn't decide.** The computer no longer weighs a man's composure in how keen he is to
    shoot (it was 0.94 to 1.06 of his appetite): composure is how well he does a thing, never what he does.
  - Over 90 minutes of computer against computer at 60 frames a second, the matches play as they did: 28.0 passes a
    minute before and 28.4 after, 2.3 tackles both, 5.8 and 6.3 turnovers, 0.80 shots a minute both (and 0.16 and
    0.15 headers), 37 goals and 40. With a cross feeling it as a pass does it was 0.70 shots and 30 goals.
  - The dials (Settings): Pressure: right on him, none past, closing, closing at most, each man more, on his dribbling;
    and Final ball: a scoring position.
- **Receive, settle, then go; and a pass got ready (v210).** Agility's job and Off IQ's, on the ball.
  - **Getting round the ball.** A ball a man has just received -- a pass, his first touch, one he's cut out, a loose
    one he's picked up -- that's beside or behind him, the way he wants to go: he has to get round it before he can go
    at it. He comes round it as fast as his Agility turns him (6 radians a second at 5.5, 3 at 1, 9 at 10; v218: it comes
    round to his front as fast as his Ball control brings it, 9.5 radians a second at 5.5, 5.7 at 1, 12.4 at 10), and till
    it's in front of him (within 30° of the way he's going) his pace and his acceleration are cut, the more the
    further round it is, to 45% of them with it right behind him. Never frozen: he's moving off within a quarter of a
    second whatever. On the run already, he keeps the pace he has; he just can't go any quicker till it's round.
    Already in front of him, nothing changes. Ball control is how cleanly he took it; Dribbling how close he keeps it
    once he's going.
  - Measured, stood still with the stick held on up the pitch: with the ball in front of him he's away (85% of his
    running pace) in 0.07 s, as before, at any Agility; with it beside him in 0.43 s at Agility 1, 0.27 s at 5.5 and
    0.20 s at 10; behind him 0.97 s, 0.53 s and 0.38 s (2.7, 3.8 and 4.1 m covered in the first second, against 5.0 m
    with it in front). Running at 3.5 m/s, a ball received beside him: never slower than that while he gets round it,
    4.0 m/s 0.2 s on, against 5.2 m/s with it in front. You and the computer's men alike. Before, it made no difference
    where the ball was.
  - **Getting going the other way** is Agility's too: running one way and pushed the other, a man has 0.15 of his
    acceleration against his momentum at Agility 1, 0.25 at 5.5 (everyone's before) and 0.35 at 10 -- half his pace
    back the other way in 0.33 s, 0.25 s and 0.22 s.
  - **A pass got ready: Off IQ is how soon, not how good.** The moment a man has the ball, or has just got round it, a
    pass goes up to 6° off line (a first touch knocked on, from when he gathers it -- once, not again each time he
    gathers a knock-on as he goes), the worst of it, less and less as he gets it ready: ready in 0.3 s at Off IQ 10,
    0.5 s at 5.5 and 0.8 s at 1. Played at once a 15 m pass is 3° off on average at any Off IQ, 0.9° once he's ready;
    a quarter of a second in, 1.6° at Off IQ 1 and 0.9° at 10. A pass after he's turned to play it builds the same
    way: right round, 8.4° at the worst for everyone the moment he's turned (it was 14° at Off IQ 1 and 2.8° at 10,
    a flat share off), and his sense of where he's facing catches up in 0.5 s at Off IQ 1, 0.31 s at 5.5 (as before)
    and 0.12 s at 10. A first-time pass, a ball he never had, has none of it: it has its own.
  - In a match (computer against computer, 180 minutes each, before and after): 28.6 passes a minute both, 2.3 and 2.5
    tackles, 6.2 and 6.4 turnovers, 0.72 and 0.68 shots a minute (0.18 and 0.16 headers), 66 goals and 57; the chances'
    xG 0.29 and 0.23 a minute (over 90 minutes each). A touch slower at getting at goal -- within the swing from one lot
    of matches to the next (Version 209 on its own gave 40 goals and 26 in two lots of 90 minutes).
  - The dials (Settings): Agility: round the ball to go, going before it's in front, getting going the other way; Off
    IQ: a pass before he's ready, getting a pass ready.
- **Off IQ on a run (v211).** How a man reads a run off the ball: seeing it, timing it, holding it, keeping it,
  calling it off. Everyone's but the man you control (he makes his own runs) -- your side's and the computer's alike.
  - **Seeing it.** A run that's on, a man of Off IQ 5.5 or better sees at once, as before; one of 1 is 0.4 s late (0.2
    s at 3.25). He needs a gap in their line to see one at all: 6 m between two of theirs is enough at Off IQ 5.5 (as
    before) and 10, not at 1; 5 m only at 10. And the better his Off IQ the further off he sees one from: a striker
    told to run in behind, 19.1 m short of their line at 5.5 (as before), 1.2 times as far at 10 and 0.75 times at 1.
    Two runs as good as each other, the brighter man's goes.
  - **Timed with the man on the ball.** Waiting on their line for a ball played up to a team-mate, he goes as that man
    is about ready to play it -- his pass got ready (v210), and the computer's look up off its touch -- so as to be
    over their line a beat after it's played, not before: off by 0.02 s at Off IQ 10, 0.1 s at 5.5 and 0.29 s at 1
    either way. As the man on the ball's ready to play it: at Off IQ 10 he's onside every time, 1.2 m short of their
    line and at 8.1 m/s; at 5.5 offside 8 times in 100, at 4.7 m/s; at 1, 30 times in 100 -- too early -- and slow off
    the mark, 2.7 m/s.
  - **Held onside.** Waiting on their line he keeps onside by 2.2 m at Off IQ 10, 1.3 m at 5.5 (as before) and 0.3 m
    at 1, wherever their line goes: it steps up 3 m and so does he.
  - **His lane kept.** Their line shifts across and one of theirs is in his lane: he moves his run back into the gap,
    0.65 m of it in a fifth of a second at Off IQ 5.5, 1.05 m at 10, about 1.5 m in a second at either; at Off IQ 1 he
    runs where he first meant to.
  - **Called off.** The man on the ball closed down, or one of theirs into the way through to where the run's going:
    he calls it off and comes back into it, free to go again in a moment -- after 0.2 s at Off IQ 10, 0.55 s at 5.5
    and 1.55 s at 1 (his run all but over by then). Gone past their line before it's played, he's back onside after
    0.15 s at Off IQ 10, 0.43 s at 5.5 and 1.23 s at 1, to wait on it again.
  - In a match (computer against computer; 180 minutes before, 90 after): 28.6 and 28.3 passes a minute, 2.5 and 2.4
    tackles, 6.4 and 6.1 turnovers, 0.68 and 0.72 shots a minute (0.16 and 0.18 headers), 28.7 and 29.0 goals in 90
    minutes, the chances' xG 0.23 a minute both.
  - The dials (Settings): Off IQ: slow to see a run, timing the run, held onside by, keeping his lane, calling a run
    off, pressure to call it off.
- **The Trap Lab, back; and the directional first touch, with the stick held (v212).**
  - **TRAP LAB is back on the start menu,** first of the labs, taking the ball as a match does: your first touch your
    own, a flick on SKILL to send it a way. No press to time, so no timing meter. Each ball reads out its touch, its
    grade, the way it went against the way you flicked, and how soon he's on it again. See **Trap Lab**.
  - **Flick, then hold the stick the way you flicked (v212 to v214; taken out in v215):** you still went to meet the
    ball, and your first touch took it that way. Before, holding the stick that way took you off the ball's line before
    it got to you, and it ran past you -- 8 balls in 14, flicked 30° to 150° off its line, a 12 m and a 24 m pass at
    Ball control 5.5. Since v215 the stick held is yours again: you go where you push it, as before v212 (the magnet
    still bends you onto a slow ball near you); leave it alone and you go to meet it.
  - A flick that ends just after he's taken it is still his first touch, off his foot, as before: the lab says so.
  - The old timed press is gone from the lab too: its four dials, and the drag on TRAP's three, are off Settings.
- **Copies of a shape (v213).** The formations as set on the Signature Players sheet: five copies, each a shape's lines
  with its spots set another way, named for its lines and its number as the sheet names them, on every shape menu (the
  match's tactics, the career's training pitch) right after the one it's a copy of. Sixteen shapes in all, four rows of
  four on the menus.
  - **The copies.** 3-3-2 (2): three central midfielders and two strikers. 3-2-3 (2): two DMs behind the front three.
    3-2-1-2 (2): two central midfielders, an AM and two wingers up front, no striker. 4-3-1 (2): three central
    midfielders. 4-1-2-1 (2): a central midfielder, two AMs and a striker.
  - **3-1-2-2 and 3-2-2-1, as the sheet has them now.** 3-1-2-2's man in front of the back three is a DM (he was a
    central midfielder), and 3-2-2-1's two there are central midfielders (they were DMs). Hull City and Milan Centrale
    play 3-1-2-2; Chelsea and Bergamont Juvenile 3-2-2-1, where Nagala Kone and Lorena Parlor, both DMs, now stand in a
    central midfielder's spot, a second position of theirs.
  - **A copy plays by its spots.** A line of three with a central man at each end (a CM's, DM's, AM's or ST's spot)
    stands in off the touchlines, two-thirds as wide as one with wide men at its ends, and its end men play in the
    middle rather than holding the width: with the ball, in a computer match, 3-3-2 (2)'s end CMs were 14.6 m from the
    middle on average, 3-3-2's WMs 23.0 m. Two wingers on their own up front stand as wide as the back line's ends and
    hold the width, as two wide midfielders on their own do: 3-2-1-2 (2)'s 23.8 m, 3-2-1-2's strikers 12.6 m.
  - **Its men drawn for its spots,** wherever a squad is made for a shape: a winger's spot a winger's in a line of two,
    a central spot a central man's at the end of a line, and a back line with no wide man ahead of it (no WM or W) has
    wing-backs at its ends -- 3-3-2 (2)'s, 4-3-1 (2)'s and 4-1-2-1 (2)'s.
  - **Without the ball** a copy defends as the shape it's a copy of, or in itself where that one defends in its own:
    3-2-3 (2) in itself when its side gegenpresses, else 3-4-1, or 4-3-1 sitting deep.
  - **A side kept for an exhibition club in 3-1-2-2 or 3-2-2-1** is dealt afresh once for the shape's new spots, as
    one kept for a club set another way on the sheet is (v202). Every other club's kept side stays as you left it.
- **The first touch only as good as the man, and a directional touch into space (v214).**
  - **Not every ball PERFECT.** Even with nobody near, a first touch is only as good as the man's Ball control and the
    ball let it be: a soft ball is easier, a firm one harder. Before, an easy ball was all but perfect whatever his
    stats: in a match 93 in 100 of a side's own touches with nobody near came out PERFECT, and in the Trap Lab nearly
    every ball did. Now, on a ball at 20 m/s with nobody near, a Ball control 5.5 man (the Trap Lab's own) takes about
    a third PERFECT, half CLEAN and one in seven LOOSE; one rated 10, two in three PERFECT; one rated 1, one in eight.
  - **Under pressure, and in the final third,** it drops from there, the less the better his Ball control and
    Composure, much as before: about as hard as it was for a poor player, a little harder for a good one (see **The
    first touch is the player's own**). Cutting out their pass comes out as it did.
  - **In a match** (computer against computer): a side's own touches 48% PERFECT, 40% CLEAN and 12% LOOSE or worse,
    where they were 73%, 25% and 2%. Passes and turnovers near enough as they were (29.5 and 7.2 a minute, 29.2 and
    6.7 before), goals about as many (0.31 a minute, 0.32), but fewer shots: 0.51 a minute where it was 0.91 -- an
    attack gets to a shot less often when not every touch is dead at a man's feet (over 65 and 95 minutes).
  - **A CLEAN touch, taken back a moment later, counts as received from the touch:** his settle and the pass he's
    getting ready start from it, as a PERFECT one's do, up to a third of a second. Without that, every CLEAN touch
    cost a man a fifth of a second before he could play it. A LOOSE or HEAVY one he has to go and get, and a
    directional one he runs onto, count from when he has it.
  - **A directional first touch is pushed into space.** A flick on SKILL as the ball comes sends it out ahead of him,
    and he can't have it back until he's caught it up and it's at his feet. It used to be his again a fifth of a
    second after the touch, while it was still inside his reach ring (his Ball control), so it never really went
    anywhere. Now it gets about 2 m from him as he goes after it, and he's on it again in about half a second, whatever
    his Ball control. It also left his foot on the side it was going, put there the moment he touched it (v216: taken
    where it meets him now, curling round him if it's sent on behind him -- see **A directional touch without the jump
    (v216)**). The push dial is 100 (it was 55).
  - **The Trap Lab:** taken as they come, its balls show the spread; a touch that comes off him, he goes to get with
    the stick left alone, as in a match (the magnet works in the Trap Lab now).
- **Three of the changes since v207 taken out, and a directional touch that pops up (v215).**
  - **Taken out, as you chose from the list of changes since v207:** a cut at pace no longer pushes the ball out from
    his feet, and a touch on the run never gets away from him (v208); out of a skill move the ball's at his feet at once
    (v208); and the stick held after a flick is yours again, so he goes where you push it (v212 had him meet the ball
    all the same). The other nineteen stay as they were.
  - **Cutting at pace:** the ball comes round with him at his Dribbling's pace, as it did, but a cut no longer knocks it
    out from his feet: through the cuts it's as close as running straight flat out, out to 39, 28 and 19 px from his
    middle at Dribbling 1, 5.5 and 10 (straight: 39, 28 and 19). It's never loose: v208 to v214, cutting this way and
    that at a sprint, a Dribbling 1 man's touch got away from him two times and more in 5 s, and a quick man who couldn't
    dribble turned away from it. The stride's knock is as it was (further the worse he dribbles, flat out further still).
  - **Out of a skill move** the ball's within 27 px of his middle 0.07 s after it, at Dribbling 1, 5.5 and 10 alike (a
    Dribbling 1 man's was out to 43 px and back in 0.52 s). The moves are as they were; the skill moves page's clips
    are recorded again.
  - **The stick held after a flick on SKILL:** leave it alone and he goes to meet the ball, as ever; hold it, and he goes
    where you push it, as before v212. In the Trap Lab, its balls served at you, you still meet every one: a quick
    ball's on you before you've gone far, and the magnet (on there since v214) bends you onto a slow one near you.
  - **The directional first touch pops up off his foot** as it goes: about 8 px (0.4 m) off a perfect touch, 11 off the
    worst, and down in 0.35 to 0.4 s with a little bounce -- under the 12 px a ball counts as in the air, so he can take
    it on the hop as he catches it up, and the grass slows it as ever. It was 2 px off a perfect touch, nothing you'd
    see. It's still pushed into space: in the Trap Lab, 41 px (1.8 m) from him and his again in 0.43 s.
  - **In a match** (computer against computer, two runs of 50 minutes on each): passes 29.5 a minute (28.8 before),
    shots 0.67 (0.70) and goals 0.30 (0.34) about the same -- shots and tackles came out higher in one run and lower in
    the other. Turnovers 7.4 (6.4) and passes cut out 8.7 (7.3) came out a little up in both, most likely the computer's
    men passing sooner now a cut or a skill move doesn't leave the ball off their feet.
  - The dials gone from Settings: Dribbling: a cut, a touch that gets away, after a skill move.
- **A directional touch without the jump (v216).**
  - **Taken where it meets him:** a flick on SKILL sends the ball on from where it meets his foot, and he turns to go
    after it at his own pace (his Agility), as he would turning with it. Before, the moment he touched it the ball was
    put round on the side it was going -- 38 px across for one sent out to his side, 54 px for one sent on behind him --
    and he was turned that way at once: the two of them jumped round together.
  - **Sent on behind him, it curls round him:** off his foot across him and round, as far out as it met him (never
    nearer his middle than about 30 px; his body and the ball's are 20), till it's going the way you flicked it, then
    on. Its push has as much again as it takes to get round him, or out to his side, so it ends up about as far from
    him whichever way it's sent: in the Trap Lab 43 to 51 px from him at the most, and his again in 0.6 to 0.9 s.
  - The rest of it is as it was: the hop, pushed into space, his at his feet once he's caught it up.
- **Ball control places a directional touch (v217).**
  - **How near the way you flicked it** a directional first touch goes, and **how near the weight you meant**, is the
    man's Ball control now. With nobody near, a ball flicked out to his side: at Ball control 10 typically 1° off (one in
    ten worse than 2.4°) and just the weight he meant, give or take a twentieth; at 5.5, 5° off (one in ten past 11°)
    and a seventh heavy or light; at 1, 12° off (one in ten past 28°) and a third heavy or light -- it runs anywhere from
    93 to 190 px where he meant 124. It was the touch for the moment alone: 2°, 5° and 9° off typically, and its weight
    barely his at all.
  - **The moment still tells,** a little: pressed, his Composure, a quick ball or turned from it widen both, up to half as
    much again on the worst touch -- with a man 1.2 m from him, 13° off at Ball control 1, 5° at 5.5, 1° at 10, and a
    poor one's touch heavier.
  - The dials: Directional touch: aim at Ball control 1 and at 10 (20° and 2°), weight at 1 and at 10 (a third and a
    twentieth), on a curve kind to a decent touch. The old aim error dial is gone from Settings.
- **Turning with the ball: round his front, at his Ball control's pace (v218).**
  - **The ball comes round the way he's turning, across his front.** With it off to one side and you turning the other
    way, it used to take the short way to where you now faced, and once you'd turned more than half round from it that
    was round your back: 90° off to his left and the stick pushed 135° round to his right, it went to 117°, then 172°
    -- behind him -- and on round. Now it comes clockwise across his front: 81°, 60°, 30°, straight ahead, and on round.
  - **He can't turn at full speed till it's in front of him.** Off his front (more than 35° round from the way he faces
    or runs), yours turns away from it only half as fast as it comes round, so it's round first; with it in front he
    turns with it no quicker than it comes, leading it by 35° at most. From a standing start the other way he turns
    where he stands, bringing it round, then goes. In the case above, a tenth of a second on he's 16° round at Ball
    control 1, 27° at 5.5 and 35° at 10 (he used to be round at once), and the ball's in front of where he's going in
    0.75 s, 0.47 s and 0.38 s.
  - **How fast it comes round to his front is his Ball control:** 9.5 radians a second at 5.5, 0.6 times that at 1, 1.3
    times at 10 -- a quarter turn in 0.25 s, 0.15 s and 0.1 s. It was his Dribbling (v208), and one he'd just received
    beside or behind him came round as fast as his Agility turned him (v210): that one's his Ball control too now --
    behind him, away in 0.55 s at Ball control 1, 0.37 s at 5.5 and 0.30 s at 10, whatever his Agility. Agility still
    turns his body and gets him going again the other way. The computer's men bring it round at their Ball control's
    pace too, keeping it within 35° of their run as before, never round their backs.
  - **In a match** (computer against computer, 50 minutes) it plays as it did: passes 29.2 a minute (29.5 over v215's two
    runs), shots 0.76 (0.67), goals 0.30 (0.30), turnovers 7.1 (7.4), passes cut out 7.1 (8.7) -- all within what these
    move by from one run to the next.
  - A ball handed to a man at a restart comes round to his front the short way from where it is; only one he's been
    carrying keeps coming round the way it was (it could send a ball he'd last had long before the long way round, still
    off his front as he struck a corner).
  - The dial: Ball control: the ball round to his front (it was Dribbling: the ball round with him). Agility: round the
    ball to go is gone. The skill moves page's clips are recorded again.
- **After your first touch: no spinning round, and you go to it (v219).**
  - **Your own touch, loose by you** -- off your first touch, a heavy touch, out of a move -- **you go to it first.**
    Push the stick more than 35° round from it and you're steered to it instead, coming at it from the side you're
    pushing toward; once it's at your feet you turn with it, the ball coming round across your front at your Ball
    control's pace (v218). You used to spin straight round the way you pushed, up to 167° in a frame, and run off from
    your own touch with it behind you, and when you did get it, it came all the way round you. A 16 m pass, a scrappy
    first touch likely and the stick pushed up the pitch: you had it back 4 times in 8; now 8 in 8, in front of you going
    up the pitch inside 1.2 s, the ball never going back on itself.
  - **With the ball, or your own touch loose by you, you never turn round in a frame:** your body turns as fast as your
    Agility turns your run, or half as fast again as your Ball control brings the ball round, whichever's the quicker --
    14° a frame at the most there. In v218 it could still jump 35° at once; before that, all the way round.
  - The computer's men as they were.
- **The career's home and Tactics as they were (v220).** Fulltime 9's look, tried in v206 with its type in v207, is
  taken off: the career is in the pixel kit again, in the scheme Settings has, its words in the pixel font.
  - **The home screen** is the campus with the menu down the left -- your crest and club, then Clubhouse, Training,
    Stadium, Transfers, Physio, Scouting and Academy, the week's button at its foot -- and the week, the budget, the
    fans and the week's net along the campus's foot, as it was before v206. The bar across the top and the four cards
    round the campus (Next Game, News & Papers, Fixtures, Club Overview) are gone.
  - **The Tactics** is the pitch on its side again, a face on each man: WITH BALL and WITHOUT, the shape, the width and
    the style along the top with INSTRUCTIONS and BEST 9, the bench under the pitch, his card down the right. It was
    upright, each man all of him in the club's kit, the menus down the left.
  - The rest of the career goes back with them: a building's screen covers the campus again (◀ CAMPUS to come back),
    and the transfer market is TRANSFERS in the menu, not a phone in a top bar. Roboto Condensed isn't carried any
    more. Nothing a career does has changed, and a saved one opens as it was.
- **One colour scheme (v221).** Players no longer pick the colours: COLOURS is gone from Settings, and the game is
  in its one scheme, the blue one (blue buttons, orange for what's picked) that was the default. RUBY, SILVER and MINT
  are gone with it, and a player who had picked one of them sees the blue scheme.
- **A picture behind the title page (v222).** The start menu has a stadium behind it: match day, a full crowd, the
  floodlights up and a manager watching from the front of the stand. A wash of the screen's blue lies over it, darkest
  at the top behind the title and at the foot behind the build number, so the words and the buttons read and the picture
  still shows. It fills the screen from its middle on any phone. Only the title page has it; every other screen is as it was.
- **The Fulltime 9 logo on the title page (v223).** The title page's words (FOOTBALL. CLASSIC, nine a side) are now
  the logo: FULLTIME 9, A SOCCER MANAGEMENT GAME, a ball flying over it, over the stadium picture. It's as tall as the
  screen has room for above the menu, 44 to 100 px on a phone held sideways (93 on an iPhone 15) and up to 140 on a
  tablet, and never touches the buttons. On a Pro Max or Plus held sideways the menu now takes the same two columns as
  other phones, so all of it fits (it ran off the bottom before). The page's name elsewhere is still Football Classic.
- **Roboto Condensed, and the title page as laid out in the Studio (v224).** Every word and figure in the game
  is in Roboto Condensed now (the pixel font is kept only for its symbols), with buttons in its semibold. The title
  page is the one laid out and finalized in the Studio: CONTINUE, LOAD GAME, NEW CAREER, EXHIBITION and SETTINGS
  in one column down the middle, 257 px wide and 12 apart, the words in the middle of each, under the logo (now 44
  to 110 px tall on a phone, as the shorter menu leaves room). The labs (TRAP, DRIBBLE, PASS, SHOOTING, CROSSING)
  and SKILL MOVES are off the title page, as that layout has them; they're still in the game. And SKILL MOVES no
  longer freezes: its clips could start a moment before 0 on a busy phone, find no picture for the ball, and stop
  every drawing and clip until the page was opened again.
- **A footer along the career (v225).** Every career page -- the campus and each building, every tab -- has the
  Fulltime 9 kit's bushes and grass along its foot: the bushes as drawn at each end and the grass repeating between
  them, so it fits any phone, 8% of the screen's height (24 to 64 px). It has a band of its own under the page, so it
  covers nothing. On a short phone (380 px tall or less) the page comes halfway down into it, the footer behind; on the
  shortest (350 px or less, a phone's browser with its bar showing) the page keeps all the room it had, with the
  grass along its foot and the bushes at the screen's edges, so a man's card still fits on one page there.
- **The title page's stadium from the Studio (v227).** The picture behind the title page is the one its screen has in
  the Studio and was exported from there: the stadium by day under a blue sky, a manager in a cap watching from the
  front of the stand (1672 x 941), under the same wash of the screen colour as before, so the logo and the buttons
  read. The buttons, the logo and their places were already as laid out there (v224).
- **The tactics pitch upright (v226).** The formation stands on the pitch picture put in the Studio (Retro Pixel
  Soccer Field), seen from behind your goal: your goal at the foot, theirs at the top, each line of men a row across it -- the keeper, the back
  line, the midfield, the forwards -- set where the picture has that part of the pitch, by its own perspective (the
  far half drawn shorter than the near). Each row is a man's height from the next at least, its men a man's width
  apart and inside the touchlines; a line of four narrows its men to fit. On a phone 760 px wide or more the bench
  stands down the pitch's side, so the pitch has the height; on a narrower one it's under it, as before. The same on
  the Squad tab's little pitch and in a match's TACTICS, for either side. (The instructions' little pitch of the
  lines without the ball is still on its side.)
- **The match screen from the Studio (v228).** The match's top row and its buttons are where the Studio's Match screen
  has them, as exported from there. Along the top: the clock, then the score, on the left; on the right SUBS (when
  there are subs to make), THEIR MAN, your man's window (169 px wide; it was 210) and the menu,
  a little wider. THEIR MAN, beside yours, is the one you're up against: theirs on the ball (their keeper holding it
  too), or else the one of theirs nearest your man, kept until another is clearly nearer so it doesn't flick between
  two -- his number in red, his surname and position over his stamina; a tap says what it is. A name too long for your
  man's narrower window has his first name's initial. The ? that opened the controls has gone from the top row: they're
  under CONTROLS in the pause menu. PASS is bigger (96 px; it was 76) and in from the corner, 42 px from the right and
  21 from the foot; SHOOT stands over it, SKILL on the diagonal and CROSS beside it, each placed from PASS's corner, so
  the lot moves in together clear of a phone's notch, as the top row does. On a phone narrower than 760 px the row sits
  closer to the edges and to itself, with THEIR MAN a little narrower, so it stays on one line down to 568 px. The stick
  still starts wherever your thumb lands on the left, and BUTTON LAYOUT's RESET is the new cluster.
- **Champion, the one difficulty for now (v228).** The computer's side plays at CHAMPION, a notch past full strength,
  in every match (the labs and drills as they were). There's no DIFFICULTY row in SETTINGS and nothing to tap on the
  exhibition screen; a level kept from when there was a choice opens at CHAMPION. The five levels are still in the
  game, for when there's a choice again.
- **Every stat two lower on the sheets, every rating two higher (v229).** Every number on the playstyle sheets (1 to
  20) is two lower than it was -- a point on the game's 1 to 10, so every man's every stat is a point down, the stars'
  too -- and the ratings are calibrated two higher: the leagues' mid-tables are 57, 65, 73 and 81 (55, 63, 71 and 79
  before), every man in them two up -- a Premier Division squad averages about 80 to 81, all its men counted (about
  78.5 before), and the cards, which stretch a rating over 60 (v194), show its mid-table side's 85. A rating is a weighted average of a man's stats, each playstyle's weights set so its usual man rates
  where he should: the weights decide which stats count most, never how high ratings sit, so it's that setting that
  moved -- a line's usual man rates 71, 69 or 74 (69, 67 and 72 before). Everything that goes by how good a man is
  moved two up with it, so a man of the same standing keeps his money and his fame: a wage $2,000 at 57 and $69,000
  at 81, a worth $150,000 for a central midfielder of 57, popularity, the skill stars' league bands, the free agents'
  fees, the youth intake, the wonderkid (62 to 71) and the hometown veteran (72 to 81), and what an unscouted man's
  pay says he's rated; a rating runs 32 to 97 (99 for a star), a ceiling to 96. On the pitch every man is a point
  worse at everything, both sides alike, and a style's weakest stats (a 4 on the sheets before, a 2 now) sit on the
  game's floor of 1. A career saved before has every stat a point lower once as it's loaded and every man two up on
  his rating, on the same wage; kept exhibition sides and edited squads the same.
- **The top of a stat counts for more (v230).** A point near the top of a stat is worth more to a man's rating than
  one near the foot of it, the more so the more his playstyle needs the stat: a stat's value in his rating grows as
  x + (w/wmax)(x - 1)^3/243 (OVR_CURVE 1), so a point of a stat his style counts most is worth twice as much at 10 as at
  1, and one it counts little hardly more. A deep creator made for the Premier Division gains 0.62 when his passing goes
  from 9.5 to 10 and 0.32 when it goes from 1 to 1.5; his heading, which his style counts 2 of 5, much the same at either
  end. Every playstyle is set on the curve at two makes -- its usual man rates what he did, and a man made for the
  Premier Division's 81 rates that -- so the leagues are where they were: a man of his style's usual shape a shade
  under what he was between the two, one whose best stats are near the top over it, and the lower leagues' men a little
  over (a low stat costs less than it did). Men are made to their ratings on their own playstyle's curve. The stars rate
  half a point higher on average, three at most (Van Veers 91 to 94, Nagala Kone 86 to 89); a career saved before is
  rated again as it's loaded, its Division 2 men about a point and a half up, the Premier Division's about half a point.
- **The stars as the sheet has them now (v231).** Thirty of the thirty-three stars were remade on the Signature
  Players sheet, most of them with their best numbers higher and their weakest lower, and on the curve (v230) that rates
  them higher: 1.7 on average. Mancala goes from 82 to 90, Paul Worra from 84 to 91, Paolo Zeevata from 84 to 90, Alan
  Haggerd from 85 to 90 and Ryan Kane from 89 to 94; Tomas Lamb comes down from 95 to 92 and Soo-min Hyuk from 88 to 86.
  Messiah Petita, Christian Star and Paul Madreen are at 99, the most a star shows. A 1 on the sheet is the game's 1, as a
  2 is (the game's numbers run 1 to 10). A saved career has them as they are now when it's loaded, as with any change on
  the sheet.
- **The match screen as the scoreboard mockups have it (v232).** The clock and the score are one box at the top left:
  the clock in orange in a dark well with its half under it, the two crests (a club's letters where it has none), and
  the score in a narrow panel, yours on top (v233: by each score a strip in that side's shirt). The rest of the top row is built the same way, a
  rimmed chip with a dark well and a lighter panel: SUBS with how many are left; THEIR MAN with
  his number and position in the well, his name and his legs in the panel (a grey stripe); YOUR MAN with yours in orange,
  his name, stars and stamina (an orange stripe); and the menu. Their sizes and places are as they were. The buttons are
  rings in their own colours (PASS and SWITCH orange, SHOOT and SLIDE red, CROSS and CLEAR blue, SKILL gold) with a
  see-through middle and a line drawing over the name, and their sizes and places as they were.
- **The tactics as in a match, and the after-match run reordered (v265).** Training's Tactics is drawn as the match's
  TACTICS: the pitch on the left with each card's shadow, and beside it WITH BALL / WITHOUT, SHAPE, WIDTH and STYLE,
  INSTRUCTIONS and BEST 9 at the foot. A man tapped puts his card in their place with ◀ TACTICS over it (him again, or ◀
  TACTICS, and the menus are back); a SWAP on his card still changes him with the next man tapped, and why his number
  isn't his rating (out of position, tired) runs along the foot of his details, leaving his name its room. The bench is no
  longer beside the pitch: it is Selection's, where the bench and the men not taken are each kept best first by rating,
  whatever is dragged where (a hurt man too, among the rest by his rating). Finances' Contracts lost its little pitch
  (tap a man to see him on the right), and its Overview is one list that scrolls, N MORE at its foot. The men to hire
  on the Staff page are new every six weeks (it was four), or now for an agency's fee with NEW MEN NOW, which starts the
  six weeks again; the fee is in the week's money as Finding coaches. A new career's campus has no YOUR FIRST WEEK box.
  After a match you played, YOUR PLAYERS is one list that scrolls (the heads stay put, N MORE on a fade until the totals
  are up), and the press conference comes last: THE RESULT, YOUR PLAYERS, the STADIUM SUMMARY after a home game, the
  FUND SUMMARY, then the press, then the papers.
- **SAVES KEPT WITH YOUR ACCOUNT (v283).** On the published game your careers are kept with your account as well as
  in the browser, so an update, a cleared browser or another device doesn't lose them. When the game opens, a slot the
  browser hasn't got, or has an older copy of, comes back (LOAD GAME says which: Brought back from your account), and
  one it has newer goes up. A career goes up a few seconds after you stop changing it (a minute at most while you
  play on) and as you leave the page; a career you delete stays deleted everywhere. Your settings, the controls'
  layout, the exhibition's sides and the squads kept with a club come back too, into a browser that hasn't had them.
  The title screen says so by the build number: saves kept with your account. Your copy is private: nobody else on
  the game can read it. Played from a file, the game keeps to the browser, as before.
- **WITH THE BALL, SOMETHING TO SET AGAIN (v284).** INSTRUCTIONS with the ball has rows for the wide men and the back
  line, shown by your shape with the ball: WINGER RUNS and WINGER WIDTH when it has wingers, WIDE MIDS when it has wide
  midfielders, and DEF OVERLAP always. WINGER RUNS is what the winger on the ball's side does (the far one plays
  BALANCED): BALANCED stays high and goes in behind when the run's on, RUN IN BEHIND looks to go every time, BALL AT
  FEET comes to it, level with the ball or behind it, and makes no runs. WINGER WIDTH: CUT INSIDE plays in the channel
  and runs in towards goal, BALANCED holds the width and goes in at the back post, STAY WIDE stays on the touchline all
  the way up. WIDE MIDS: INVERT comes in off the line and plays as an attacking midfielder does, between their lines,
  just wider; BALANCED holds the width and helps build; WIDE stays on the touchline; RUN IN BEHIND builds from the
  channel, then goes up with the forwards and runs in behind. DEF OVERLAP is for the outside man of the back line on
  the ball's side (a full-back, or a back three's outside centre-back): with the ball out near his touchline he goes on
  past it, IN BUILD-UP from about halfway, FINAL THIRD from their third, NEVER not at all; the wide man on his flank
  comes in off the line to make room. A style sets its own: WING PLAY overlaps IN BUILD-UP (its full-backs always
  did), COUNTER-ATTACK NEVER, the rest FINAL THIRD. WITHOUT THE BALL has a sixth row, FWD SPRINT: told to JOG, the
  forwards never sprint while the other side has the ball (SPRINT, the default, as before). An inverted winger and a
  wide playmaker still play a step narrower than they're told.
- **GAMEPLAN IN TWO TABS, PLAYER TALKS, AND THE CLUB'S FANS AT A GLANCE (v285).** GAMEPLAN has two tabs now, TACTICS
  and SELECTION, each in three columns with the pitch on the left. TACTICS is the formation and the tactics in one: in
  the middle WITH BALL and WITHOUT, SHAPE, WIDTH and STYLE, and the POSITION well; on the right the instructions, which
  follow WITH BALL and WITHOUT. SELECTION has THE BENCH and your QUICK SUBS in the middle, and the men NOT TAKEN on the
  right with BEST 9 at its foot (it is no longer on the tactics). Tap a man on either tab and his card takes the right
  column, a back button over it (◀ INSTRUCTIONS or ◀ NOT TAKEN); tap it, or him again, to go back. A quick sub's pop-up
  has MAKE IT BY ITSELF: on, the sub is made at the next break in play once its when has come, with no tap (cancel it
  in the match and it waits for your tap); CHANGE is gone. In the dressing room a man's card has BACK, RATINGS and
  PERSONALITY along its foot (deals are the Contracts tab's), and TALK TO HIM offers four ways to put it: COMFORT HIM
  (the safe one, most for a man low or off form and sensitive), CHALLENGE HIM (for a man off form and thick-skinned,
  with more if he rates 7 or better in the four weeks after; a sensitive man takes it badly), PROMISE GAMES (a lift
  now, kept if he plays two of the next four game weeks, a blow if not) and REPRIMAND HIM (he's angrier; the rest are
  happier if he's toxic, unhappier if he's liked). You get two talks a month for the squad (TALKS 2 / 2 on the
  dressing room), and a talk within four weeks of his last counts a quarter, then a half to eight weeks, three-quarters
  to twelve, then in full. The hub's CLUB OVERVIEW shows the fans' LOYALTY and the club's GLOBAL PRESENCE (the
  ground's capacity is the Stadium's), as THE CLUB does. TRAINING is its staff alone: the PITCH tab is gone, the
  training pitch's level following the clubhouse's (up to 4). A coach's card says WHAT HE TRAINS, each stat as POOR,
  AVG, GOOD or GREAT, never a number. The match's SUBS chip, the stadium's ground plan (the pitch keeps its shape on
  any screen) and the Contracts and Transfers lists (in columns) match their templates.
- **SIX MORE PLAYER TALKS (v286).** TALK TO HIM now offers ten ways to put it, in a list that scrolls on his card
  (what doesn't apply is greyed, saying why). PRAISE HIM: a lift in front of the squad, most when he's in form, but his
  rivals for a place sulk (half as much if he's liked). SET A TARGET: three goals in his next five games for a forward,
  three games rated 7 or better for anyone else; a driven man is lifted now, and meeting it lifts him again and his
  form, while missing it backfires. HIS FUTURE: a man in the last season of his contract now frets a little each week;
  talking about his future settles him and takes it off his mind for twelve weeks. MENTOR A KID: a man of 24 or more
  takes the youngest in his position (21 or under) under his wing; if he's a leader both are lifted and the kid comes on
  faster for twelve weeks, and if he isn't, nothing comes of it. CAPTAIN'S WORD: uses none of your two talks, once a
  week, and works only if the room likes the captain (one it doesn't makes things a little worse); with no talks left,
  his card offers CAPTAIN'S WORD in TALK TO HIM's place. HINT AT THE LIST: a lazy man is jolted (form up, and he trains
  harder for six weeks), an unsettled and driven one hands in a transfer request, anyone else is worried.
- **THE BALL IN PLACE BEFORE YOU GO (v287).** A ball you've just received (a pass, your first touch, a loose ball or
  one won in a tackle) that isn't in front of your man, the way you're pushing, holds him where he is: he pulls up if he
  was running, turns with it as it comes round to his front (as quickly as his Ball control brings it), and is away the
  moment it's there. Before, he set off at once and the ball was dragged after him and swung round, snapping into place
  in front of him. A ball received in front of him, he's away as before. The computer's men settle as they did.
- **MORE TO SAY (v293).** The press conference after a game now asks three questions, not two, with four answers each,
  not three: the result, then one of your men, then the season or the week ahead. 84 questions in 40 situations (v292
  had 14): a derby drawn, the playoffs, a cup tie won or lost on penalties, a giant-killing, a shock defeat, a clean
  sheet, a goalless draw; a hat-trick, the keeper, a youngster, a man who wants out, the captain, your best man on the
  day; a losing run, a run unbeaten, the top two, the playoff places, the drop zone, the derby or a cup tie or a big
  game next, the window open. Most are asked more than one way, never the same way twice running.
- **NEW FANS, LESS LOYAL (v294).** A new club starts with 5,000 fans, not 10,000: about as many as the weakest club in
  Division 2. Fans are easier to win: they grow half as fast again toward their target (1.5% of the way a week), the
  target doubles for every 10 points of global presence over the league's usual (12 before), and a title brings 15%
  more at once (10 before), a cup 8% (5), promotion 40% (30). Loyalty is harder to win: a win adds 0.8 (1 before),
  1.2 at home (1.5). New fans come in at loyalty 35 and the club's loyalty is everyone's average, so a following that
  grows fast is less devoted: 2,500 new fans joining 10,000 at loyalty 60 make it 55. And loyalty settles lower the more
  of the fans live abroad, by 20 points times their share: half a point for a new club, 7 for a usual Premier Division
  side, 14 for a world club at presence 80. Over six seasons of a new career, loyalty now levels off about 60
  (about 75 before), and the home crowd's top boost (80) needs terraces and local players. Saves keep their fans.
- **THE GAME'S MONEY (v295).** The FUND SUMMARY after a match shows only what the game itself and the sponsors brought
  in against the wages: the gate, the TV, a cup tie's prize, the partners and the sponsors, the wages in red, then what
  it all came to after the wages (with the fans' loyalty gained or lost beside it). Shirt sales, transfers, building,
  the bank at the start of the week and the bank now are gone from it.
- **NORMAL LOYALTY IS 35 (v296).** A new club starts at loyalty 35, and that is what a usual club has: loyalty settles
  from 25 at the foot of the table to 45 at the top (45 to 65 before), with the terraces and local players on top. Every
  point above 35 is a fight: anything that lifts loyalty (a win, a run, cheap tickets, a giant-killing, a good answer in
  the press room, the community, promotion) counts in full at 35 and less the higher it is, 62% at 67 and a quarter at
  100, while a defeat or dear tickets cost as much as ever. New fans come in at loyalty 20 (35 before). The crowd, the
  prices and the shirts at loyalty 35 are what they were at 55, so the money hasn't moved, and the home crowd boost now
  comes at 30, 45 and 70 (40, 60 and 80 before). Over six seasons of a new career that wins promotion, loyalty levels
  off in the low 40s; a strong side with two terraces and four local men holds 45 to 48; an ordinary Premier Division
  side sits near 32. A save's loyalty moves onto the new scale where it does what it did (55 becomes 35, 80 about 71).
- **FANS FOLLOW WINS; THE SHEETS' CHANGES (v297).** Fans come more easily, a little every week rather than in a few jumps:
  every win brings 1% more fans at once, and each week they close 2.5% of the gap to where they head (1.5% before). The
  jumps are smaller: a title brings 10% more fans (15 before), promotion 15% (40). The leagues are bigger at the top: a
  usual National club has 120,000 fans (100,000 before), a usual Premier Division club 2 million (1 million), and the
  computer's clubs run from their league's weakest to its strongest (the Premier Division from 620,000 to 10 million,
  30 million from v298, the National up to 840,000). A win now adds 0.3 loyalty, 0.6 at home (0.8 and 1.2 before). Over 40 runs of a new
  career, about 7,700 fans after a season (6,600 before), 11,000 after three (8,500) and 41,000 after six (29,000).
  The dressing room: a player of the squad's average now expects 65% of the minutes (55%), a fifth fewer than he
  expects costs him 0.24 a week (0.16), his form counts for two-thirds as much, an ambitious man asks to leave only at
  2.5 or under (3.5), a 15% chance a week (25%), and settles again at 4.5 (5.5). A team mood of 3 or under takes 0.5
  off each man's stamina, composure and reading (0.6).
- **BACK LINE TO; THE OVERLAP SOONER; EASILY FRUSTRATED (v299).** The team's WITH THE BALL instructions have a new row,
  BACK LINE TO: how far up the men who stay at the back may follow the play. OUR HALF stops them at 40 m, ten short of
  halfway; HALFWAY at halfway; BALANCED at 60 m, where every side's line stopped before; HIGH at 70 m, the edge of their
  third. Every side starts at BALANCED. From the Coaching the Overlap sheet: the outside man of the back line now goes on
  his overlap from 38 m up the pitch IN BUILD-UP (41.9 before) and from 58 m FINAL THIRD (64.8), and runs as near as
  1.5 m to the touchline (2.5). An Easily Frustrated player now minds lost minutes more than anyone else does: 1.65
  times the usual hurt's base (it was 1.1, under the 1.2 everyone else has had since v297).
- **FAR OUT OF POSITION (v300).** Every playstyle now has a fourth kind of spot besides PLAYS, ALSO and out of position:
  the spots that are a different game to him, where he's far out of position. A winger at centre-back, a stopper on the
  wing, a poacher at full-back, a playmaker in the back line, a keeper outfield or an outfield man in goal. It costs him
  5 off his reading of the game on the ball and 5 off it without (out of position is 3 and 3, a second position 1.2 and
  0.6), so his rating there shows 10 under what his stats make him (6 out of position). The tactics pitch marks him in
  red (amber out of position, lime in a second position) and his card says "far out of position". The lists by
  playstyle: centre-backs far out at AM, WM, W and ST (a libero only at W and ST, a ball-playing CB at WM, W and ST);
  full-backs at AM and ST (a wing-back at CB and ST, a defensive one at AM, W and ST, an inverted one at W and ST);
  holding midfielders at W and ST (an anchor AM too); central midfielders at CB (a cover midfielder at W and ST); the
  attacking midfielders at CB and FB; wide midfielders at CB (a wide midfielder ST too); wingers at CB and DM (a
  trickster FB too); strikers at CB and FB (a poacher DM too, a speedster CB and DM, a target man FB, DM and WM).
- **THE TRIANGLE AND AFTER THE RUN (v301).** From the Coaching the Overlap sheet and the six moments drawn on it, the
  full-back (or a back three's outside centre-back) going forward now plays off the man on the ball and the winger on
  his flank, by where they stand:
  - **A midfielder on the ball inside, the winger out on the line:** in their third the winger holds the line, a step
    back towards the ball, and the full-back goes under him (an underlap, 12 m in from the line). Building up, the winger
    comes in off the line (12 m in) and the full-back goes on down it past him.
  - **The winger already inside:** the full-back goes down the empty line.
  - **A midfielder on the ball out wide:** a winger 15 m or more up the line keeps it, and the full-back is the outlet,
    8 m behind the ball and inside it. Otherwise the winger comes inside and the full-back goes round the outside with
    9 m or more between the ball and the line, or under the man on the ball without it.
  - **The winger on the ball out wide:** the same round or under, and the central midfielder nearest comes short to him,
    level with the ball and 21 m in from the line (he used to stand well up the pitch). Cut inside, the full-back goes
    down the line and the midfielder is underneath.
  - The run goes 13 m past the ball building up and 19 m in their third, never nearer their goal line than 6.5 m, and
    at a sprint when there's a long way to go.
  - **After the run:** not found, or the ball back inside, he holds his width up there for 3 s, and goes back into the
    line once the ball's 20 m behind him. The ball kept in their half 4 s, he swaps with the winger: he plays out wide,
    the winger inside. The ball switched to the far side, he tucks in 18 m from the middle as the third man of the back
    line. All of it ends once the ball's back behind 45 m, or lost.
  - **Lost up the pitch:** he sprints back with 30% of his legs or more (jogs under it), and the holding midfielder, or
    the central midfielder nearest, stands in his place in the line till he's within 8 m of it. Played in within 11 m of
    their goal line, he cuts it back rather than crosses.
  - Only one man a flank overlaps.
- **REPLAYS, A BETTER TOUCH, TICKET PRICES AND RESTED MEN (v362).**
  - **The men who were on for it.** A goal's replay shows the men who were on the pitch when it went in, their names and
    their looks, whoever has come on since. A sub waiting to come on used to be on in the replay of the goal scored just
    before he came on, and so did anyone you sent on later.
  - **A slightly better touch.** The best of the CLEAN touches are now dead at his feet as a PERFECT one is: about 7 more
    in every 100. The rest still come off him, as they did.
  - **By the touchline, he keeps it in.** A still or slowly rolling ball beside the line is taken and kept in play,
    however he runs at it. It used to be pushed out just by touching it. The same goes for the goal line, clear of the
    goal. Run on at the line with it and you still take it out, and a bad touch off a hard ball can still run out.
  - **A ticket is only worth so much.** Few fans pay more than about $35 for an ordinary seat in Division 2, $45 in
    Division 1, $60 in the National Division and $90 in the Premier Division, however many want in. (A section goes by
    its rate: the North a fifth more, a VIP seat four times.) A quarter over it, about one in four still pays; half as
    much again, one in eleven. A full ground in Division 2 with ten times the fans it holds used to sell out at $70: now
    at about $39. TICKETS says **too dear** under a price that's over it, and no price goes past 1.6 times it. If yours
    was over it in a career you already have, it has come down to it, once.
  - **Resting tired men.** Leave a man out when his fitness is yellow and his mood hardly moves (a tenth of what it
    would cost him fresh). Leave him out in the red and it costs nothing. It isn't held against a promise of games
    either.
- **A NEW HUB, BRACKETS THAT MOVE, AND TWO-GAME CHAMPIONS CUP TIES (v376).**
  - **The hub.** The campus picture is gone. Your next game is in a box on the left, your crest VS theirs, with the papers
    and the week's button under it; beside it are nine cards, each a page's name and its icon and nothing else: Squad,
    Gameplan, Training, Transfers, Stadium, Clubhouse, Physio, Scouting, Academy. A small orange ! in a card's corner
    means there's something there for you to do (hold a finger on the card for what), and a padlock means it isn't open yet.
  - **No more decorations.** DECORATE went with the picture. A career that had bought any gets back what they cost, once,
    with a line in the news.
  - **The league table moves after every league game.** The round's results come in one at a time, yours first, the points
    go up, and the clubs slide to their new places, an arrow by each mover with how many places it went. SKIP goes to the
    end, AGAIN plays it over.
  - **Playoff and cup brackets.** After a playoff or cup night the bracket plays the round the same way: the goals go in,
    a side goes through and its crest runs along the line to its next place, with penalties and away goals marked. Go up,
    or win a cup, and it shows that too. Tap the next game's box on the hub to see the table or the bracket any time;
    each cup you're in, the playoffs and your league have a tab.
  - **The draw is made once.** From the Coco and Fashion Cups' last sixteen, and the Champions Cup's quarter-finals, you
    can see who could meet whom all the way to the final. Before, each round was drawn afresh.
  - **Champions Cup quarter-finals and semi-finals are two games,** one at each ground, in weeks 16 and 18, and 21 and 23. The goals of both
    count together; level, the side with more goals away from home goes through; level on that too, it's penalties. The
    group's winner has the second game at home. The final is still one game, in week 26. A cup already under way in your
    save carries on: a round that has started finishes the way it began.
- **BUILDING TAKES TIME (v402).** Pay and the builders go in: an ad board or a terrace a week, a stand two to four, a corner or the owner's box five,
  a roof eight. A whole new level takes 4, 7, 10 and then 13 weeks for the grand stadium. Your seats stay open meanwhile. One job at a time on each stand.
- **YOUR GROUND FROM THE AIR (v402).** The Stadium page shows the whole ground, with cranes and scaffolding where the builders are. Tap a stand for
  what's on it; swipe its card for each thing you can build there. The ground's own card swipes to the next level: see it drawn in, its seats, its time and its price.
- **OPENING DAY (v402).** When something's finished the hub shows it going up, the seats counting, and confetti for a new level.
- **ALWAYS ANOTHER SPONSOR (v402).** Nearly every place has a firm waiting nearly every week, even the ones you've let, so you can weigh up a switch.
  With every board let you pick whose deal ends. Calls about places you've let stay on the Sponsors tab and no longer come as papers.
- **THE SQUAD, REBUILT (v401).** Cards you swipe, a short page each. With nobody picked: MOOD, FOR EVERYONE (team talk, meal, day off, win
  bonus, captains) and WHO SETS IT. On a man: MOOD, ROLE, LOOK AFTER HIM, CHARACTER and THE OTHERS, with TALK under them all.
- **ROLES YOU SET (v401).** Key man, regular, squad man or back-up: his is lit, and it stays till you change it. He's happy in it if it
  suits how good he is beside the others and how ambitious he is, and if you play him as you said. Games he was hurt or too tired for never count
  against you. A key man left out while he's fit minds a lot; so does anyone behind a man he can't stand.
- **BONUSES AND MEALS COST REAL MONEY (v401).** A bonus is two weeks, a month or three months of his own wage. The bigger it is, the likelier the others hear of
  it, and now and then the press do: then the whole side takes it badly. Meals and win bonuses cost more the higher you play and the more you pay.
- **CAPTAINS (v401).** Picked in FOR EVERYONE, and asked once every pre-season, when a change is free. In the season it warns you
  first, and it costs the side's mood more the nearer the end. Men who don't get on with a captain mind, and so does the side if your two don't get on.
- **TALKS LEFT (v401).** Speech bubbles on the page show what you've left and the day new ones come; the SQUAD card on the hub has the number in a bubble.
- **WHO IS HE? (v401).** At every decision, the names in it are buttons: a tap opens his card, or the coach's.
- **TRAINING'S CARDS TURN (v401).** Coaches, Hire, Plan, One on one and Report: a swipe takes you from who he is to what he trains and the perks he teaches.
- **SCOUTING, REBUILT (v400).** Two kinds of scout on one page. Player scouts: one to start, up to three as the building goes up, each
  looking all week for a position you pick and for men who are READY, YOUNG or CHEAP. Each has his own eye and his own way of being wrong.
  One opponent scout, who watches whoever you play next. They're paid by the week and nothing else costs. No trips and no regions. Look
  at replacements while yours still works for you; taking one lets the other go.
- **THEIR TEAM, BOTH WAYS (v400).** Next game (and SCOUTING on the Gameplan) turns between YOU ATTACK, with the side to go down and their
  weak men at the back, and YOU DEFEND, with the men to watch and what each is best at. Tap any of their men for what your scout knows.
- **TARGET, WATCH, DOUBLE TEAM, ALWAYS MARK (v400).** Pick men to target and you'll see a bullseye over them in the match while you have
  the ball; men to watch get a warning while they have it. DOUBLE TEAM sends a second man to one of theirs whenever he gets it, and keeps
  one near him before it comes. ALWAYS MARK keeps your nearest man on one of theirs off the ball, inside your shape. Pick them from
  Scouting, or press either label in the Gameplan's TACTICS, before the game or during it, and tap a man on their formation. If he's
  subbed off it goes back to nobody.
- **SOFT SHOTS TRAVEL A LITTLE QUICKER (v400).** Men with low shot power hit it a bit harder than they did, and the poorest finishers are a
  little truer, so a winger clear on goal who isn't much of a shooter scores now and then. Nothing changes from 7 up.
- **THE RONALDO CHOP GOES STRAIGHT ACROSS (v400).** The ball isn't dragged back first.
- **STANDS THAT MATCH (v399).** The stands behind the goals are as tall as the one along the far side: the same with one tier, and the
  same again once a second goes on, all the way round. The grand stadium's third tier shows along the far side too.
- **SCOUTING ON THE GAMEPLAN, NOT THEIR DRESSING ROOM (v399).** In a career you can't open the other team's tactics or team sheet any
  more. SCOUTING, a third tab of the Gameplan before a game and during one, shows their nine where they stand. With nobody watching
  them that's all you get; once a scout's been, how they play and each man's rating to within a few; a better scout gets nearer and
  brings back their playstyles and skill stars; the best, every rating and their danger man. An exhibition still has both sides' tabs.
- **THE TABLE, FIXTURES AND STATS (v399).** Press the match card on the hub and the league table opens, every division a tap away.
  Beside it, FIXTURES: every game you have coming and every one you've played, with where each club stands in the table. And STATS: top
  scorers, assists, clean sheets and the rest, for every division.
- **HALF TIME TAKES A MOMENT (v399).** The whistle goes, the ball stops, HALF TIME comes up and the players walk for a few seconds
  before the card.
- **AFTER THE MATCH, JUST THE MATCH (v399).** No league place on it. A keeper's line is his saves, goals against, assists and passes;
  pass percentages are gone.
- **BUILDINGS OPEN THINGS, PEOPLE DO THEM (v399).** The Physio, Scouting, Academy and Clubhouse building pages show what each level
  opens up, and nothing else: beds and the staff you can have, how good a scout you can hire, the rooms you can build at the Academy
  (bought one by one). What a better Physio building used to do by itself, your staff do now. A level that needs a better clubhouse
  says "Requires Clubhouse level 2".
- **RUNNING OUT OF A SKILL MOVE (v399).** On the skill moves page he runs on after every move; some used to slide.
- **BOTH RATINGS WHEN YOU MAKE A SUB (v399).** Carry a man off the bench over the pitch in a match and everyone keeps his own rating,
  with what the sub would be worth there beside each head; hold him over one and both show together.
- **QUICK SUBS READY TO GO (v399).** A new one is set to make itself once he's under 70% and it's past 60 minutes. The list shows the
  two names and no more.
- **DIVISIONS BY NAME IN TRANSFERS (v399).** The search called Division 2 "DIV 1" and so on up. It has their real names now.
- **THE MORE LOYAL, THE MORE FLAGS (v398).** The flags in the stands go by the home fans' loyalty: none at the bottom, a few at the
  usual 35, and a stand full of them near 100, on every side of the ground, seats or a terrace. The ones that were there stay as more
  go up. Your ground has yours; another club's goes by where it stands in the table.
- **FIVE HEADS (v398).** The artist drew two more: one shaved at the back and sides with a short crop on top, one long with a top
  knot. About a fifth of the men have each, keepers and coaches too. Three men in five keep the head they had, and nobody's hair,
  skin, eyes or boots have changed.
- **WHOLE BOARDS BY THE CORNERS (v398).** Away from a career, the first board on the far side was cut in half where a corner's bend
  begins, and now and then so was a flag. They stand clear of it now, as a career's boards did already.
- **THE GRAND STADIUM IS TALL (v397).** The biggest ground looks like one now: three tiers along the North Stand, boxes under the
  middle one, stairways up between the blocks and smaller faces the higher you look, and the same three tiers round the corners and
  behind both goals, rising off the top of the screen. The pitch starts a little lower on the screen there to make room; the players
  are the same size, and every other ground is as it was.
- **WHOSE GROUND IS IT? (v396).** Every club's ground is its own now, and yours is like nobody else's.
  - **In the club's colours:** its seats, its walls, its flags and many of the shirts in the crowd, with its name and crest shields
    over the North Stand. Sell the stand's name and the sponsor's plates go up either side of the club's.
  - **Its own view, grass and roof:** a harbour, a town, hills, a works, a city, a castle or woods behind it; the grass cut one of seven
    ways; its roofs in one of seven colours. No other club has your view, your cut of grass or your roof.
  - An exhibition is at your side's ground.
- **A TERRACE IS A WALL (v396).** Make the East or the West a terrace, from the Park up, and it's one steep bank of standing fans in
  the club's colours, right up to a roof of its own. (v397) No scarves, hats or arms in the air: plain rows of people in the club's
  shirts, and flags spread out over them (v398: how many goes by the loyalty). It runs round a filled corner too, and at a grand stadium it's as tall as the seats. When it isn't
  full they stand together behind the goal, and it thins out to the sides. Other clubs with a terrace have theirs.
- **CORNERS THAT TURN (v395).** A filled corner is a corner now, not the end stand run on till it nearly met the North Stand: its
  rows go round a bend from behind the goal till they face you, with their own ways up between the blocks, the wall and the
  track curving round in front and the roof over the top, and they land on the North Stand row for row. The covered ground's
  roof is in panels round it, and the grand stadium's boxes and white roof run round in one piece. The people in the corner turn
  with their seats: side on by the goal, facing you by the North Stand. Behind it there's sky and trees. An open corner is as
  it was.
- **NEW KEEPERS (v394).** The keepers are the artist's men now, in big gloves, each with one of the artist's heads (five since v398) and his own
  hair, skin, eyes and boots, on the pitch, in replays and in the menus.
  - **Running and walking** are the artist's own drawings with only the gloves added.
  - **Everything else is new:** set on his toes, side-stepping, diving high or low either way, landing, getting up, catching or punching
    a cross, going down big, throwing, kicking and walking with the ball in his arms. His arms and legs are never longer than the
    artist drew them: he leaps to the ball instead.
  - He saves exactly what he saved before. Only how he looks has changed.
- **A SWIPE SHOT'S POWER IS HOW FAST YOU SWIPE AGAIN (v393).** It doesn't charge any more: a quick flick is a hard shot, a slow swipe
  a soft one, and he doesn't slow while your thumb's down. SHOOT still charges as you hold it.
- **THE UNIQUE PLAYERS AS SET ON THE SIGNATURE PLAYERS SHEET (v392).** All 33 have their stats from the sheet, in tenths.
  - **Perks:** Needemeyer has Finesse as well, Le CutInside Quickshot, Lorena Parlor Wide vision, and Ruby Ganga Interceptor
    and Quickshot.
  - **Ratings:** Messiah Petita and Christian Star 99, Paul Madreen 96, the rest 88 to 95.
  - A career you've already started has them too when it's opened, whichever club they're at. One of yours stays yours.
- **ORDINARY PLAYERS RATED LOWER, DIVISION BY DIVISION (v391).** This is everyone who isn't one of the unique players.
  - **Premier Division:** 88 at the most. Most are 80 to 84, the lesser clubs' 76 to 80 with a best man of 82 to 84.
  - **National Division:** most in the low 70s, a few past 80.
  - **Division 1:** most in the 60s, some in the 70s, one or two in the 80s.
  - **Division 2:** most in the low 50s to the low 60s, a few in the 70s.
  - Men in a career you've already started move onto the same scale, yours too. Wages, prices and perks stay as they were.
- **TWO MEN OF ONE PLAYSTYLE AREN'T THE SAME MAN (v391).** They used to have much the same stats. Now each leans his own way:
  one centre-back is big and strong and slower on the turn, another quick and reads it early. What goes up brings along what
  goes with it, and what he'd lack comes down. Some have one thing they're known for, some a weak spot. It never goes silly:
  a centre-back still can't bend it like a winger, and nobody's poor at what his playstyle is for.
- **MESSIAH AND STAR AT 99, EVERYONE ELSE BELOW (v391).** The rating is stricter at the top, so the best aren't bunched up at 99.
  Nobody's stats changed.
- **JOGA BONITO (v391).** A new superstar perk, and Needemeyer has it. Defenders fall for his skill moves more often, from further
  away and for longer, and he comes out of each one with a short burst of speed.
- **THE STANDS YOU BUILD ARE IN THE MATCH (v390).** Only the North was, whatever you'd bought.
  - **The East and the West** stand behind the goals, the West on the left, the East on the right, as the camera gets to them. Each
    is what you've built: a bleacher, longer with its upgrade; a green roof once its second tier's bought, or a terrace with
    rails; rebuilt under tiles; the grand stadium's two tiers, boxes and white roof.
  - **The corners** of the covered ground fill in one by one as you buy them. Till then there's a gap, with the trees behind.
  - **The North's** extension and upgrade show too.
  - **As full as they sold.** Each stand has its own crowd: a full North and an empty West look it.
  - **The boards are where they are.** The East's, the West's and the ones by the goals are behind the goals, the rest along the
    far side. The biggest ground's longest names fit better for it.
  - Every other club's ground has its own ends, corners and terraces, and an exhibition is in a full covered ground.
  - The South and its two corners aren't in the picture: that's where the camera is.
- **THE SUBS BUTTON ON AN IPHONE, AND NO ARROW (v390).** The button's panel stuck out of its right side on iPhones. It fits
  now. The arrow for the way you're kicking is gone from the top row.
- **THE STEP-OVER LEAVES ON THE DIAGONAL (v390).** He goes out half way between the way he was running and the way your second
  stroke points, on the side it points, and he gets on ahead all the while. He used to stop and slide across.
- **SIX FIVE-STAR MOVES, AND A STEP-OVER THAT HIDES THE BALL (v389).** A five-star man had one move of his own on the grass, the
  triple elastico; the rest were sprint versions or came off a ball pop. Now there are six more.
  - **Double roulette:** a circle, twice round. Past one man on one side and the next on the other.
  - **Hocus pocus:** a stroke ahead with a loop in it. The ball goes round behind his standing leg, and he goes out the side the
    loop isn't.
  - **Rabona fake:** SHOOT held, and a stroke back on SKILL. He shapes to shoot, wraps his leg round behind the other and
    pushes it the other way.
  - **Tornado:** a tap to pop it up, then a circle. He spins in the air and hits it on over his man. Start the circle while the
    ball's up; it doesn't matter if it lands before you've finished.
  - **Seal dribble:** a tap to pop it up, then hold SKILL. He runs with it bouncing on his head, the way you push the stick,
    till you let go or 2.6 seconds are up. Nobody can tackle him for it there, but a man who gets his body into him knocks it off.
  - **Back-heel nutmeg:** a stroke back, straight at a man close behind him.
  - Below five stars the same drawings are what they were: the roulette, the fake shot, the drag-back. The computer's five-star
    men do all six.
  - **The step-over** hides the ball under him now, and he leaves the side your second stroke points (on the diagonal: v390).
    A five-star man goes one way himself while the ball goes the other, out of sight behind him. The sprint one does the same.
  - **The sprint McGeady spin** ends with the ball knocked on ahead, and he runs on to it.
- **A SHOT HELD TOO LONG STOPS HIM, AND THREE MOVES' STARS (v388).** Hold SHOOT past a full charge and he slows, and about a second
  and a half after you pressed it he's stood still on one leg, the ball at his feet. The shot's still there when you let go.
  The McGeady spin and heel to heel need 3 stars now, the sprint heel to heel and sprint fake shot 4. The McGeady spin takes
  the ball further out to the side he spins to, and him with it.
- **SKILL MOVES THAT WORK, AND THIRTEEN NEW ONES (v387).** A man who's fooled by a move stays fooled till it's over and a little
  after. Against an equal a move gets you past him about 35 times in a hundred at 5, 55 at 7 and 80 at 9 (20 moves, 52 goes of
  each); a better man on a worse one, more, and the other way round, not often. A harder move fools him more,
  and so do stars you have to spare. And a good dribbler comes out of a move at pace: all of his running pace at Dribbling 10,
  under half of it at 1. The computer's men have all of this too.
  - The new moves (the way he's going is "ahead"): **step-over** 2 stars, out to one side and back, and he leaves the other way;
    **fake shot** 2, hold SHOOT and draw a stroke on SKILL the way he's to go, or slide one thumb off SHOOT onto SKILL and on;
    **Ronaldo chop** 3, ahead then back and out to one side; **nutmeg** 3, a stroke straight at a man close in front;
    **McGeady spin** 3, ahead then to the side at a right angle; **heel to heel** 3, straight back then ahead;
    **triple elastico** 5, an S with one more bend.
  - At a sprint, with a star or more on top, the same drawings are the sprint versions: fake shot 4, chop 4, step-over 4,
    heel to heel 4, elastico 5, McGeady spin 5. They hardly slow him.
  - Straight back and ahead is the heel to heel now; a V that's open at all is still the V drag. With fewer than three stars it's
    the V drag either way, and with the ball up off your back pop it's still the rainbow.
- **THE ROULETTE AND THE V DRAG, READ AS YOU DRAW THEM (v386).** A roulette is a circle or most of one: it needn't meet up. A V
  drag is a V however sharp or open, its corner round or not. Back and out ahead is always a V drag now, unless the ball's
  up off your back pop, when it's the rainbow. A right angle is still the drag turn. Every other move reads better too.
- **OTHER CLUBS PICK BY POSITION (v385).** A computer club used to put out its eight best men wherever there was a hole, so
  nine clubs in ten had somebody out of place. Now each picks the best side for its shape, every man where he can play, and
  they're a little better for it. They rest tired men and try youngsters the same way, and buy for the spot they're
  weakest in.
- **SCOUTING AND THE ACADEMY, MADE NEW (v384).** Both have the layout of the other pages now, and a lot more to do.
  - **Scouting: Scouts.** Your scouts are men with a rating, a character, an eye for one part of a side and ground they know
    better with every trip. Send one out: where, what position, ready now or young or cheap, and for how many weeks. Or have
    him check one man, or watch the side you play next. As many scouts as the building has levels, and one more.
  - **Finds.** He comes back with men he half knows: a rating as a range, a potential, a character, how often he gets hurt,
    each a ? until it's known. Pick what he checks next. A scout can be wrong, and his record of being right is there to see.
    While the window's open another club can come for the same man: bid now, watch, or let him go.
  - **Next game.** Three days of watching and you have their nine, their weak man and their danger man, and a plan for the
    game: go at the one, put two on the other, or press them. It changes the players' stats for that game.
  - SCOUT on a man in Transfers sends a scout for a week now. It used to tell you there and then.
  - **The Academy: Lads.** Each has a plan: what he works on, a man of yours to learn from, and his week, which is the
    academy's, the first team's or out on loan. READY is how near he is to your bench.
  - **Intake.** One day each summer, more lads than you have room for: keep, look at him for four weeks, or send him home.
  - **Games.** The youth team plays a league of its own, ten games on Fridays. You choose what it's for (win it, all
    play, or try things), and can send one of your own men down for a match.
  - **Staff** has a talent spotter, a life coach and a keepers' coach beside the youth coach. **Graduates** keeps everyone who
    came up and what became of him; three in your squad and the fans love it. Sell one and you can keep a cut of his next fee.
- **THREE FOR THE LAST PLACE UP (v384).** The top two still go up. 4th plays 5th, the winner plays at 3rd's ground a week
  later, and whoever wins that goes up. Finish 3rd and you sit out the first Saturday: the hub shows the final and the two
  sides it could be. A career already in its playoffs finishes them the old way.
- **THE HOME SIDE FIRST (v384).** On the left, or on top, wherever two sides are shown: the hub's next game, the score box, the
  goal's banner, half time, full time, the brackets and the news. Over two games, the side at home in the first.
- **WITH BALL TO WITHOUT, SMOOTHLY (v384).** On the Gameplan, in the career and in a match, the men slide straight to where
  they'll be. They used to jump first, and blink. A man who stays where he is stays still.
- **A BUILDING YOU HAVEN'T UNLOCKED, IN THE NEW LOOK (v383).** Physio, Scouting and the Academy before they're built look like
  the pages you already have, not a picture with tiles: the levels down the left, each with what it brings, its price and in
  yellow the clubhouse it needs, and on the right the one you tap, every number it changes now and after. The button takes you
  to the clubhouse when that comes first, or builds it.
  - Transfers before the phone rings: Buy, Bids and Sell, each with a lock, and the phone. When it's ringing, ANSWER is there.
  - Scouting's Network and the Academy's Facilities, once they're built, are the same page.
- **SMALLER FURTHER OFF (v382).** The men, the ball, the goals and the flags shrink a little with distance again, smoothly: a
  man at the far touchline is about three quarters the size of one at the near one. In the middle of the pitch he's the size
  he was before v381, which had made him bigger on many phones. His dots are still all as wide as each other, because their
  edges are blended now where they fall between two of the screen's pixels.
- **TRUE TO THE PIXEL (v381).** A match is drawn in your screen's own pixels now. The game used to draw a small picture and
  stretch it to the screen, and it drew each man a bit bigger or smaller by where he stood, so some of the art's dots came
  out two screen pixels across and the next ones three: choppy edges, uneven eyes, lines that crawled as the camera moved.
  Now every dot of the art, on the men, the ball, the grass, the lines, the goals and the flags, is the same whole number
  of screen pixels, on any phone or computer.
  - The men were one size from the far touchline to the near one (until v382).
  - The far stand's dots are whole too. On most phones it's a touch smaller for it.
  - The men in the menus keep to the same rule.
- **THREE HEADS (v380).** The outfield men have one of three heads now, about a third of them each: the artist's first one
  and the two new ones. A man keeps the same head for good, at every club, on the pitch, in replays and in every menu, with
  his own hair, skin and eye colours on it. The head shaved at the back and sides shows his own skin through the short hair.
  Keepers kept the head they had till v394. (v398: there are five.)
- **A DAY AT A TIME (v379).** The hub's button is NEXT DAY, and it's one day, whatever the week. It used to go half a week, or
  a whole one.
  - **You see it go by.** The month's calendar comes up over the cards and your crest hops to the next square. Beside it the
    sun goes down behind your stadium, the moon crosses, and the sun comes up on the new date. It takes about two seconds, and
    a tap ends it. Press NEXT DAY again and that day's done and the next is under way.
  - **What's on the calendar.** Your games by the other club's crest, a house for a home one and a cup for a cup night, with
    the score once they're played; this week's training; bids, sponsors, loans and the town on the day they came; men hurt, and
    the day they should be back; men in and out; the coaches' report, the shirt money, the window shutting and pre-season. Hold
    a day to read it.
  - **Open it any time** from the date in the top bar, and turn the months.
  - **The blue button** beside NEXT DAY runs the days on to your next game, or until something needs you. In the off-season it
    runs to pre-season.
  - **Things come on their own days.** Bids, sponsors, loans and the town's requests arrive on days from Monday to Friday. The
    rest of the week's papers still come on Monday. After a game it's that evening, with the rest of the week still to go.
  - **The transfer window** shuts on the night of deadline day, Monday 28 December. It used to stay open to that week's end.
  - The top bar has the date ('Sat 19 Sep · Week 1'), and the fixtures and cup draws are by date too.
  - Nothing else moves faster or slower: a season is the same games, rest, training and money.
- **YOUR SPONSORS ON THE MATCH'S BOARDS (v378).** At home, the boards along the far side of the pitch are the ones your
  Stadium has, each with the two firms that share it there.
  - **Whole names.** A board says HARBOUR TYRES, where it used to say HARBOUR. The boards are bigger, and stand on the grass
    in front of the stand, clear of the buttons along the top. The biggest ground has sixteen boards (eight along this side since
    v390, the rest behind the goals), so its longest names are cut to the firm's first word.
  - **They turn.** A board shows one firm for six seconds, then turns slat by slat to the other, one board after the next
    along the side. A board with one firm stays on it, and one with none says YOUR AD HERE.
  - Every one of your board sponsors is seen: the biggest ground's last two boards used to be left off.
- **A YEAR OF 52 WEEKS (v377).** A season used to be about thirty weeks, and the next one began the Monday after.
  - **The calendar.** Week 1 is the league's first Saturday and week 30 its last, with four weeks off on the way: week 8,
    a winter break in weeks 15 and 16, and week 24. The playoffs are weeks 31 and 32, the rest is the off-season, and
    pre-season is its last three weeks, 50 to 52. The top bar says which week of the 52 it is.
  - **The off-season.** The men are on holiday. Nobody trains, comes on, gets hurt or has anything to say to you, there's
    no gate and no wages, and what a man of yours was waiting for waits until he's back. Clubs still bid, answer your bids
    and offer men, so the transfer window is open all the way through it.
  - **The blue button** runs the days on until something needs you, a bid for one of your men, say, and stops there (since
    v379; ON TO PRE-SEASON before).
  - **The transfer window** shuts in the winter break's second week (since v379, on its Monday night).
  - **It's worth the same.** Your men come on, and the fans, shirts and sponsors move, over as many weeks of a season as
    before, and a summer brings about as many bids as it did.
  - **Tired men.** A week off gives them seven days' rest before the next game. What builds up over a season still clears only
    when a man is left out, or over the winter break. Never rest your men and they start the last games at about 86% (it was 79%).
  - **A career you already have** carries on where it was: a pre-season under way is in weeks 50 to 52, and a winter break
    is in its last week.
- **AFTER THE MATCH, IT MOVES (v375).** The STADIUM SUMMARY and the FUND SUMMARY are one page under the top bar now, and
  they play by themselves. SKIP goes to the end of what's playing, AGAIN plays it over, CONTINUE goes on. (With reduced
  motion set on your phone, each is simply there.)
  - **The whole ground.** After a home game you see it from above with every stand it could ever have: the ones you've
    built are lit and fill up seat by seat, the others stand dark behind their names. Before, the North Stand took up most
    of the picture. Each seat is the colour of who sat in it, and each stand says how full it was.
  - **Who came.** Your fans, neutrals, the other club's fans and the empty seats, each against the last home game. Tap one
    to pick out its seats. How many come and what they pay are as before: this only tells the crowd apart.
    - **Theirs:** about 3 in 100 of their fans, 6 for a derby, a cup tie or a playoff, up to 15% of the crowd (20% for the
      big games). A bigger club brings more. From the covered stands (level 4) it's who's in the away sections.
    - **Neutrals:** about one in ten at a small club, up to one in four as your global presence grows. They mind the price
      most: at a tenth over the going rate about a third of them stay away, at a fifth over it half.
    - **Yours:** everyone else.
  - **A good day and a bad one.** A full ground does the wave (not when you've lost), and the best crowd of the season gets
    a stamp on it. A thin one shows its empty seats in red with what they'd have been worth, and when you're well beaten at
    home some of yours leave before the end (it costs nothing).
  - **The money goes into your budget.** The gate's total goes over to the first of the money's cards: the gate, the TV, a
    cup tie's prize, the sponsors, the wages. Each one pays into your budget or comes out of it, and the number counts as it
    lands, the top bar's with it, beside the last weeks as bars (a debt hangs under the line). No coins along the bottom, and nothing about a next upgrade.
- **SWIPES GO WHERE YOU START THEM, AND SHOTS MISS A TAD LESS (v374).**
  - **Curling a swipe.** Line a swipe up with a post and bend it on the way, and it's still a shot at that post: it goes
    along the line you set off on, and the bend only curls it, out past the post and back in. Before, it went for where the
    swipe ended, so one that set off at the right post and was hooked 45 degrees was a shot at the left one.
  - **From the far side of the pitch.** A straight swipe is at the post it's lined up with on the screen, wherever you shoot
    from. Before, from out on the far side, one straight at the near post counted as a fifth past it (and could go wide for
    it), and one at the far post went down the middle.
  - **A tad less error**, part of the way back to how it was before v369. Struck clean from 12 m at the near post,
    how many in 100 miss the frame:

    | Shot accuracy | 3 | 5.5 | 7 | 8.5 | 10 |
    | --- | --- | --- | --- | --- | --- |
    | Before v369 | 18 | 9 | 4 | 1 | 0 |
    | v372 | 24 | 14 | 7 | 3 | 0 |
    | Now | 21 | 11 | 6 | 2 | 0 |

    Every shot is a little truer, the best most of all. A swipe has to be a bit further past the near post before it goes
    wide, and goes a bit less wide.
- **THE PHYSIO (v373).** The building has four tabs, as the other club pages have: TREATMENT, AT RISK, STAFF, BUILDING.
  About as many men get hurt as before; what's new is what you can do about it. A man you say nothing about just rests.
  - **What he's done, and his weak spot.** An injury is somewhere now: a hamstring strain, a knee ligament, bruised
    ribs (eight parts, four grades). About a man in four has a weak spot, the less durable more often: he's 1.75 times
    as likely to be hurt, there most of the time. The same place twice running becomes one, and a torn muscle or worse
    does half the time.
  - **TREATMENT.** Your beds along the top, then HURT and EASING BACK. It opens on the first man you haven't decided
    about; the tab counts them. His card has the one thing that's wrong, lit on a body, and four ways back, each with
    how long and what his injury risk is in his first full game back:

    | | How long | His injury risk when he's back |
    | --- | --- | --- |
    | Rest | as it says | x2.5 for three weeks, as it always was |
    | A bed (one a level of the building) | a quarter off | x3.3 |
    | A specialist ($1,500, $3,500, $8,000 or $20,000 for each week he has left, by division; a second tap pays) | half | x1.7 |
    | Play him (inside five weeks, nothing serious) | he's in the side now, and heals slower | 8% a game, and 9% more for each week he's short |

    Change your mind when you like; his comeback goes by how he spent the days. A man who's played on it is short of
    fitness (about 80% at most with a few days left, 68% with five weeks), and if it goes it's the same place, no lighter, and longer.
  - **EASING BACK.** For three weeks after, tap 0, 30, 60 or 90 minutes of the next game. It's your real side and one of
    your three planned subs, by itself on the hour. Half an hour or an hour of a game takes five days off the risky ones.
  - **AT RISK.** The whole team, worst first, the hurt at the foot: FITNESS on the day of the next game, DOING, INJURY
    RISK. A man's card adds it up: a full game, his fitness, just back, his age, his weak spot (yellow on the body: hold
    the picture for "Bad hamstring"). Four things to do about it, each with what it takes off:

    | | |
    | --- | --- |
    | STRAP HIM | two fifths off his risk, 3% off his pace, till you take it off |
    | LIGHT WEEK | from Monday: a day off's rest every day, hardly a risk in training, no growth this week |
    | MASSAGE | some fitness there and then (6% from a masseur rated 5), so worth most on the morning of a game; he has 1 to 5 of them a week, by his rating |
    | REST HIM | out of the side for the next game, then back in it by himself |

    Most men are at 1 to 3% a game; tired, old and just back, 5 to 7%.
  - **STAFF.** One man a post, a wage each, rated 1 to 10 like the coaches, great at some things and poor at others:
    a **physio** (they heal quicker, fewer get hurt), a **masseur** (their legs back sooner, the massages), a **fitness
    scientist** (a game wears them less, training hurts fewer) and, from level 3, a **doctor** (the long ones shorter,
    comebacks safer). Careful, in a hurry, a talker or old school, each worth something and costing something. Three to
    pick from for a post, new ones every six weeks; four weeks' wages to let one go. All four posts start empty.
  - **HE SAYS HE'S FINE.** One of your best, hurt, one to three and a half weeks from right, wants to play on Saturday.
    Let him; the last half hour, strapped; leave it to your physio (who's right more often the better he is: he's back
    now, or a week longer); or not this week. It comes up on a Monday, as Training's decisions do.
- **SHOTS, SAVES AND COMING OUT, FROM THE LABS (v372).** Picked in the shot lab, for everyone, yours and theirs:

  | | Level 1 | 4 | 7 | 10 |
  | --- | --- | --- | --- | --- |
  | Shot accuracy, how true (v374: 24%, 47%, 69%, 88%) | 21% (10%) | 44% (37%) | 68% (63%) | 86% (90%) |
  | Long shots, how well one holds up | 10% (10%) | 34% (27%) | 52% (43%) | 66% (60%) |
  | Reflexes, the keeper moves after | 0.36 s (0.40) | 0.28 s (0.33) | 0.20 s (0.26) | 0.13 s (0.20) |
  | Reflexes, down big in | 0.22 s (0.24) | 0.18 s (0.20) | 0.14 s (0.16) | 0.10 s (0.12) |
  | Diving, how far he flings himself | 52 (33) | 65 (59) | 90 (84) | 110 (110) |

  In brackets, before. Straight between the marks. A weak shooter sprays it less, a weak keeper gets further, a good one
  is off sooner. In front of goal it comes to much the same: from 13 m, both sides average, 30 in 100 go in (31 before);
  both at 3, 31 (25); both at 8, 20 (27). A header he goes for as he always did.

  And in the sweeper keeper lab: with a man through on goal a keeper can go at him from as far as 22 m (18 before), and a
  sweeper keeper sooner again, by 15 in 100. The computer's man goes round a keeper flying at him less than he did.
- **THE KEEPER GOES BIG ONLY UP CLOSE (v371).**
  - Out at a man who shoots, he used to throw himself down at anything from within 10 m of him, corners and all. Now he
    makes himself big only when doing it hides the goal: right on top of the man (within 4 m), or within 7 m and covering
    at least nine tenths of what the man can see of it.
  - Any further off, or with the ball out to one side of him, he stays on his feet and dives where he is. He's off quickly,
    since he was set for it, but caught out there his dive isn't as long as one off his line.
  - A shot from wide into the near post that he used to take for a miss, he dives at now.
  - Measured, 1,816 one on ones from 12 and 15 m, average sides: he goes big for 38 in 100 (74 before) and 26 in 100 go in
    (30 before).
- **ONE COMPOSURE (v370).**
  - Final third composure is gone. **Composure** is one stat again and covers everything under pressure: first touches,
    passes and crosses, running with it, headers at goal and every shot.
  - Everyone's Composure is the number they had (it was called Traffic comp. on the cards). In a rating it counts for what
    the two of them did: a defender's 2, a midfielder's 4, a forward's 4.
  - Clutch, Fox in the box and Glorious Leader go by Composure. So does the lift from a loyal home crowd, a good mood and
    big games.
  - A saved career is carried over the first time it's loaded: every other stat, ceiling and meter as it was, each man
    rated again (over 1,071 men two in three rate the same, nearly all the rest a point either way, nobody more than two).
    A man of yours who'd have lost a perk by it keeps it.
- **KEEPERS COME OUT, AND THE NEAR POST'S HARDER (v369).**
  - **Near post swipes.** They used to spray a fifth less than any other shot, so they hardly missed. Now they spray a
    tenth more (v374: a twentieth), the keeper is a fifth quicker to his near post, and a swipe well past the near post goes onto the post or
    wide instead of being put in the corner for you. The far post and straight on still forgive a swipe that's too wide.
  - **He comes at you.** With a man through on goal and nobody back, the keeper picks his moment (11 to 18 m from the ball; v372: to 22)
    and goes, flat out. Before, he came 4 m and stopped. Shoot early and he may not be set; wait and he's on you; go to one
    side of him late and you're round him, since he can only turn so fast. Out there he goes down big at more shots.
  - **Balls through.** He works out whether he'd be first to it and goes at once, in the box or just outside it. He reads it
    a little wrong now and then, less with good Reflexes: he comes for one he loses, and he's stranded.
  - **At the man's feet** it's his Diving, Reflexes and Reach against Dribbling and Ball control. If he loses he's on the
    turf for most of a second and the goal's empty (ROUND THE KEEPER!).
  - **The computer goes round him** too, when he's come out and there's room: a good dribbler more often than not, an
    ordinary man about one time in six. And it shoots at an open goal. Before, it thought any shot from inside 8 m was
    hopeless, even with the keeper beaten, so it passed.
- **THREE COACHES A POST, AND PERKS AS A LONG SHOT (v368).**
  - **Up to three coaches in each post**, 15 in all: fitness, technical, finishing, defending, goalkeeping. Each has his own
    wage, character, one on one spots and perks. The best one counts in full, the second adds a fifth of his work and the
    third a tenth, so three good ones are worth about 1.3 of one. COACHES has a row a post with its three places; tap a
    plus to hire for that post. HIRE has three men looking for each post. When a post is full, let one go first.
  - **Perks to teach.** A coach teaches one to three, the better coaches more. One is his best (the star), the others he's
    not as good at. The coaches in a career you already have keep their jobs, and the perk they taught is now their best.
  - **Every man has a hidden list of perks he can learn**, yours and everyone else's. It never changes and nothing in the
    game shows it. A perk takes half a season of one on ones, 13 weeks. Then it's one roll: 20% if it's the coach's best
    perk, 10% if it's one of his others, and nothing at all if it isn't on the man's list. When it doesn't take you aren't
    told why: bad luck, or he was never going to. TRY AGAIN puts him straight back on it, as often as you like, and the
    card counts his tries. He still needs the stats a perk asks for before he can start (shown in red when he hasn't).
    Nothing else moves the chance: not the coach's rating, not how the man works, not his age or mood.
  - Lessons already under way when you update carry on with the weeks they have.
- **TRAINING, BUILT OUT (v367).** Five tabs: COACHES, HIRE, PLAN, ONE ON ONE and REPORT.
  - **The week's plan.** Five days, Monday to Friday, the same every week till you change it. LIGHT, BALANCED, HARD and BIG
    GAME set all five; tap a day to change just that one. Each day gives something and takes something:
    - Technical, Finishing, Defending and Fitness bring that side of the game on, more so with a good coach. A side with
      no day on it comes on a third slower. Fitness days cost the legs, bring moods down and hurt men now and then.
    - A Day off or a Team day gives the legs back and lifts moods. A Team day costs money ($1,500 in Division 2).
    - A Match plan day puts 2% on every stat in your next game, 4% for two days. It shows beside his stats like his mood.
    - The chart is your nine's fitness each morning up to Saturday, on the plan as it stands. The card says how fast each
      side comes on, injuries, moods, the cost, and who likes the week or doesn't. BALANCED is about how it was before.
  - **Coaches with characters.** Eight kinds, each good for something and bad for something: Taskmaster, Father figure,
    Youth man, Old hand, Perfectionist, Hothead, Club man, Climber. The coaches you already have get one too. Letting one
    go asks first.
  - **One on ones.** A coach takes one man, two from a rating of 4.0, three from 7.0. The man works on one or two of the
    coach's stats, and they come on about twice as fast. Or, if the coach has a perk to teach and the man's stats are up to
    it, he works on the perk (how long and how likely changed in v368, above). Skill moves can't be taught.
  - **The report.** Every third week, how every man has come on: his rating, the change, his season as a line. Beside it,
    where the squad's change came from: each coach, posts with no coach, games, low moods, age. Tap a man for the stats
    that moved and why, or a coach for what he's added and to whom.
  - **Decisions at training.** Now and then on a Monday, never two within three weeks, something happens: two men square up,
    a man's late again, a coach and a man clash, a youngster's flying, another club wants your coach. Four answers, each
    with who it lifts and who it hurts, the team's mood with them. It waits till you pick one.
- **NEW STADIUM, SQUAD AND CLUBHOUSE PAGES (v366).** Laid out like Transfers: the list or the picture on the left, and
  beside it a summary until you tap something, then that thing with an arrow back.
  - **Stadium.** GROUND is the ground (from the air since v402), each stand with its seats or what it costs to build.
    Beside it, how full the level is, every upgrade left at this level, and the next level. Tap a stand
    for its own parts and BUILD. A stand with a sponsor carries the name. TICKETS puts the price on each stand and shows
    your last home games: what you charged, the crowd against the seats, and the gate. It no longer guesses the next crowd.
    From level 3 each stand can have its own price. SPONSORS lists every place, board by board: who's there, what they pay,
    how long is left and the bonus, or how many offers are waiting. Beside it, what the sponsors paid at your last games.
  - **Squad.** The wage bill is by the title on both tabs. MOOD has a row a man with his mood and a line of his last six
    weeks; beside it the dressing room: the team's mood over time, how many are happy, who's lifting it and who's dragging
    it. Tap a man for why he feels that way, what he's like, who he gets on with and who he clashes with. Tap his name for
    his card in full. CONTRACTS has rating, potential, mood, value, wage and time left on one row, and RENEW, CUT and LIST.
  - **Looking after them.** Six things to do for a man, each taken his own way (▲ for how much he'd like it, ▼ if he
    wouldn't): TALK, HIS ROLE, a BONUS, TIME OFF, PAIR UP and TRAINING. Each has to wait a few weeks before you can do it
    again, and the more you've done for him this month the less the next one lifts him.
    - His role is what he expects to play. A back-up told so doesn't sulk on the bench. A key man or a regular who isn't
      played like one over four weeks takes it badly.
    - Pairing two men brings them closer, so a clash can be worked off.
    - For everyone: a TEAM TALK, a MEAL (it eases clashes), a DAY OFF, or a WIN BONUS, paid only if the next game's won.
  - **Listing a man** costs his mood a point once a game's been played with him still listed. List him and take him off the
    same day and nothing happens. The button says DELIST while he's on the list.
  - **Clubhouse.** CLUB has four tiles: club value, fans, loyalty and global presence. Tap one and it opens out over the
    others: its line over a month, 6 months, the season or 5 seasons, and what moved it. The club's value takes the bank's
    place: what all your players are worth, and a season of what the club brings in. One good or bad result doesn't swing it.
    BUILDING has the four clubhouses down a line, ticked when built, the price at the right, and what each opens in green.
  - **The arrow by the fans up top** follows the fans now. It followed loyalty, so it could point down while fans grew.
- **THE NEW PLAYSTYLES IN A CAREER YOU ALREADY HAVE (v365).** A man keeps the style he was made with, so a career begun
  before the new styles came (v355, v356) had almost nobody who played them.
  - **The first time you open it,** some of the men at other clubs and among the free agents take one up: about as many
    Holding midfielders, Wide forwards, Complete DMs and the rest, in every division, as in a career begun now. The ones
    whose game is nearest a style get it: a Cover midfielder turns Holding midfielder, a Pacey winger Wide forward.
  - **As good as he was.** His stats move to suit his new style; his rating, potential and wage stay the same. His perks
    may change with his stats.
  - **Left alone:** your squad and academy, the star players, anyone on loan, and anyone you've scouted or have a bid in
    for. A career that has the styles already isn't touched. It happens once, and the news says how many.
- **WHAT'S ON TOP OF A MAN'S STATS (v364).** His mood, the team's mood and your home crowd have always moved your men's
  stats for a game; now you can see it.
  - **A plain +x or −x beside the number.** Green up, red down, on every card with your man's stats: Transfers (the web, the
    bars, his full card), the Squad page's ratings, the Gameplan's card and his card during a match. His rating has one
    too. A number with nothing on it has nothing beside it.
  - **Hold a stat to see why.** His mood, the team's mood and the home crowd, each with what it adds, and the reasons
    under them with an arrow each: good or poor results, happy or unhappy players, a good captain or one they don't
    rate, good or difficult characters, his contract, wanting more games.
  - **The number is his next game's.** The home crowd counts when the next game is at home. On the Gameplan and in a match
    a man out of position has that in it too (his rating there already has it).
  - Only your own men have them. Lists and the team sheet's small plates show his plain rating.
- **SKILL STARS ON TRANSFERS (v363).**
  - **His stars, always there.** On Transfers a man's skill stars show in the list (SKILL, between his name and his
    style: 4★), under his name on the card beside it, and by his name on his full card. They used to come and go. A man
    you haven't scouted has a ? where they'd be; one report on him shows them. Tap SKILL to sort by it.
  - **The card swipes round.** Past the last face you're back at the first, and back from the first you're at the last.
- **YOUR FIGURE BACK, A NEW BID, NO TALKS (v361).**
  - **Countering a bid for one of your men.** On Sell, an offer in has ACCEPT, COUNTER and DECLINE. COUNTER puts YOUR
    FIGURE over his card: 15% on their bid to start, − and + (2.5% of their bid a step), and four quick figures (+10%,
    +25%, +50%, and HIS WORTH, or YOUR PRICE if he's listed at more). ASK sends it, and they answer at once:
    - **They'll pay it:** he's sold, at your figure.
    - **Too much:** they come up part of the way. Three times at most; the third is their last word, and so is
      reaching the most they'd pay. Their box then says RAISED or THEIR LAST WORD, and COUNTER goes.
    - **Far too much:** they pull out.
    - The Monday papers' page for a bid has the same: YOUR FIGURE with − and +, then ACCEPT, COUNTER and REJECT.
  - **A new bid while they think.** A bid waiting for Monday's answer now has NEW BID and WITHDRAW (on Bids and on Buy).
    NEW BID opens his bid side at their price, or 5% over your bid if that's more. A new bid has to be more than the one
    in; it replaces it, and they weigh it up afresh (they may take it there and then).
  - **No talks after a deal falls through.** That club won't talk to you about that man for 12 weeks (about three
    months), either way. It counts when:
    - you walk away, withdraw your bid, or decline an agreed fee;
    - they give up waiting for you to meet their figure;
    - you turn their bid for your man down, or they pull out over your figure;
    - your man won't go, or they can no longer pay.
    - In that time they won't sell him to you or loan him to you, and won't bid for him if he's yours. Other clubs
      will. His row on Buy says NO TALKS, and his card's button says how many weeks are left.
    - A bid under 85% of their price that they turn down on the spot doesn't count: they've told you what it'd take.
      Nor does a deal the window shuts on.
- **TRANSFERS, AS THE A7 MOCKUPS HAVE THEM (v360).**
  - **Buy.** The list's columns are POS, PLAYER, STYLE, RATING, POTENTIAL and PRICE (WAGE for free agents). Tap a head
    to sort by it, tap it again to turn it round; the age sort is gone. A STYLE dropdown beside the positions shows one
    style at a time, with how many there are of each.
    - **Rating:** until a man's been scouted it's a range, in orange. Three bars under it light up, one for each
      scout's report on him.
    - **Potential:** ? till he's scouted. One report says the league he could reach (DIV 2, DIV 1, NAT DIV, PREM DIV,
      PD STAR), two give a range.
    - **Armbands:** every club's captain wears a C and his vice a VC (a club's two strongest voices). They cost more: a
      captain a fifth more, a vice a tenth (+20% AS CAPTAIN on his card).
  - **His card.** Its picture has three faces: the web of his six, his six as bars, and his personality. Swipe it, or
    tap it, to turn to the next; the face you leave it on stays for the next man. Hold one of the six to see the stats
    that make it up. His personality shows what your scouts can tell (two things after a second report, four after a
    third). On a captain you haven't scouted it asks, in gold, if he's a leader and calm.
  - **His full card.** Tap his name: his picture, his positions and perks, his personality, his six in their parts,
    what he costs and his last seasons. BACK takes you to his card.
  - **Bids.** CURRENT and PAST chips. A bid shows where it stands (THINKING, ACCEPTED, their ASKING price) with
    WITHDRAW, and once they've named a price, ACCEPT $ or DECLINE. PAST lists this season's bids that are done, each
    with how it was answered.
  - **Sell.** LIST HIM puts him up with no price: clubs bid what he's worth to them, as his worth goes. SET PRICE opens
    a panel: − and + steps, and HIS WORTH, +25%, +50% and TWICE, with how far over his worth it is and how clubs will
    take it. LIST AT $ lists him at it.
  - **Selling your captain.** His card (and the price panel) says what it costs you: IF HE GOES: TEAM MOOD −N. The room
    feels it more late in the season, the longer he's worn the armband and been at the club, and the louder his voice;
    less if they didn't rate him, half for the vice. When he goes, the papers say the dressing room feels it.
  - MAKE A BID, SIGN HIM, AGREE HIS WAGE and COUNTER still open the deal panel as before. You can't counter an offer for
    one of your men (accept or decline it), or make a new offer on a bid that's waiting for its answer.
  - Fixed: typing a bid and pressing Enter could throw an error as the page redrew twice.
- **THE GROUND AS THE STADIUM SHEET HAS IT (v359).** Every level and part of the ground now seats and costs what the
  Stadium and Sponsors sheet says, at the sheet's full prices (v354's half prices are gone).
  - **A new ground seats 1,400** (the North bleachers). The South bleachers are another 1,400 for $125,000, each
    extension 500 for $80,000, the South's ad board $50,000: 3,800 seats with them all.

    | Level | Costs | Seats, every part it needs built | Was (v354) |
    |---|---|---|---|
    | Bleachers | free | 3,800 | 3,000 |
    | Four stands | $500,000 | 10,200 | 7,400 |
    | Park | $900,000 | 20,400 | 14,800 |
    | Covered stands | $7M | 34,400 | 25,300 |
    | Grand stadium | $50M | 54,400 | 45,300 |

  - **Four stands:** the North and South rebuilt (800 more each), the East and West $200,000 for 1,200 each, their
    upgrades $100,000 for 400, the North and South upgrades $150,000 for 800; an ad board on the East or West $70,000.
  - **Park:** the North's second tier (3,500) comes with it; the South's is $700,000 for 3,500, the East's and West's
    $350,000 for 1,600. The boards behind the goals $100,000, a split board $150,000.
  - **Covered stands:** the North and South 2,000 more, the East and West 1,000; each corner $500,000 for 2,000; the
    North VIP section $1.5M.
  - **Grand stadium:** the top tiers as before; the South VIP section $2M, the owner's box $3M, the ads by the goals
    and at the corners $400,000 a set, the roof $10M.
  - Turning a terrace back into seats is $50 a seat again.
  - A career you have going: the parts you've built seat what they seat now, and the papers tell you the new room.
    Your money is as it was.
- **FREE AGENTS COST MORE, AND THEY STAY (v358).**
  - A free agent's wage is twice what it was. What he wants to sign is worked out as before (weeks of his old wage).
  - A man you sign on a free can't be sold, for as long as he's yours. No club bids for him, you can't list him or
    take an offer for him, and he never asks to leave. A new deal doesn't change it. He can still go out on loan, be
    released, or leave when his deal runs out.
  - On the Sell list he shows CAN'T SELL, and his card says SIGNED ON A FREE.
  - A career you have going: the men you signed on a free (as the game knows them) can't be sold from now on. Any of
    them on your transfer list comes off it, any bids for them go, and any asking out settle.
- **DEFENSIVE MIDFIELD (v357).**
  - The DM position is called defensive midfield now, not holding midfield. Nothing about how it plays changed.
  - The central midfield style **Holding midfielder** keeps its name.
- **THREE MORE MIDFIELD STYLES, AND WIDE MEN SWAP EASILY (v356).**
  - **Holding midfield:** the **Complete DM** (does it all from the base of midfield, no weak spot) and the **Double
    pivot** (one of two at the base of midfield: when he's the holder, the central midfielder beside him sits too, and
    the two stand level, side by side, instead of one a step behind the other).
  - **Central midfield:** the **Holding midfielder**, a central midfielder who stays home: strong in the tackle, he
    holds his place in front of the back line and lets the others go. The Cover midfielder reads the game and cuts it
    out; the Holding midfielder wins it.
  - **A wide midfielder on the wing, or a winger at wide midfield, is only one point off** his rating (a second position
    is two). It goes for every wide midfield and winger style, whatever positions the style lists, since there aren't
    enough of either to go round. On the team sheet it shows as a second position.
  - Holding midfield now has seven styles and central midfield eight; the older ones are a little rarer to make room.
- **MORE PLAYSTYLES (v355).** Thirteen new playstyles, and three gone.
  - **Gone: the Wide runner, the Trickster and the Speedster.** A man who was one, in a career you have going, is now
    the style of his position that his stats fit best, and rated by it (his stats are as they were). A trickster keeps
    five skill stars as his ceiling. The signature stars who were one are now Advanced forwards (two), a Wide forward,
    a Wide midfielder and a Power forward.
  - **Holding midfield:** the **Half-back**, a defender in midfield, who drops in close to the centre-backs while the
    ball's in our half to take it off them and start the play; the **Regista**, who runs the game from deep but carries
    it on, switches play and shoots from range.
  - **Central midfield:** the **Metronome** (short and safe, always showing for it), the **Box crasher** (late runs into
    their box) and the **Ball carrier** (picks it up and drives at them).
  - **Wide midfield:** the **Defensive winger** (tracks back for his full-back) and the **Crosser** (whips it in early).
  - **Wingers:** the **Wide forward** (past his man toward goal to shoot, not to the byline), the **Raumdeuter** (drifts
    into the gaps in the box and finishes) and the **Wide target man** (wins it in the air out wide, holds it up, attacks
    the far post).
  - **Strikers:** the **Advanced forward** (in behind all day, in the Speedster's place), the **Power forward** (strong
    and quick, hits it hard) and the **Second striker** (plays off the front man, shoots from the edge of the box).
  - Each of these positions now has four to seven styles; the old ones are a little rarer to make room. The wonderkid's
    STYLE chips and the transfer list's filter show them, commonest first. Exhibition sides' men are each the style
    their stats fit best, so a few take a new one.
- **CHEAPER TO BUILD AND COACH, MORE AT THE GATE, PERKS EXPLAINED (v354).**
  - **Coaches cost half** what they did: $350 a week for a one-star coach, about $740 for a three-star, $1,550 for a
    five-star. Coaches you already have take new deals at half their wage.
  - **The stadium costs half:** the four stands $250,000 (it was $500,000), the Park $450,000, covered stands $3.5M, the
    grand stadium $17.5M, and every part with them (the South bleachers $75,000, an extension $45,000, an ad board
    $25,000). Turning a terrace back into seats is $25 a seat.
  - **The North bleachers hold 1,500**, not 900, so a new ground seats 1,500 (3,000 with the South and both
    extensions). From the four stands on, every level seats what it did.
  - **Three times the crowd.** Three times as many of your fans come to games. A new club draws about 1,050 into its
    1,500 seats, $26,250 at the gate a home game (it was 350 and $8,750), and clears about $27,000 a week, not $15,000.
    The computer clubs' crowds are as they were.
  - **Shirt sales are paid monthly**, every fourth Monday, the four weeks' sales together; THE CLUB SHOP paper comes
    that Monday.
  - **Hold a perk** on a man's card to see what it does.
  - **PERK ENCYCLOPEDIA** in SETTINGS: every perk with what it does, the stats a man needs for it, the positions it's
    for, the playstyles it suits and how common it is; and a SUPERSTAR tab with the eight superstar perks and the stars
    who have them.
  - **Perks need the stats for them.** Most perks now need a man good at what they're about: Screamer long shots 6.5
    and shot power 6, Finesse long shots 6 and curve 6, Jumper heading 6, and so on (the encyclopedia has them all). A
    centre-back who can't shoot from distance won't have Screamer or Finesse. A man who meets them gets each perk half
    as often again as before, so the top league has about as many perks as it had (two men in three) and the lower
    ones fewer (about three in ten in Division 2, where few men have the stats). Perks follow a man's stats: one he
    grows into can come, one he loses can go. Careers you have going get their perks rolled again by the new rules.
  - **More skillers.** Every position's skill-star odds move half a step up: about twice as many four and five-star
    strikers and midfielders, half as many again of the wingers. A centre-back is still three stars at most. **A
    trickster is always five stars**, at any age. Careers you have going get their men's ceilings drawn again (the
    signature stars keep theirs).
- **THE CLUB PAGES REMADE (v353).** Transfers, the Stadium, the Squad and the Clubhouse share one layout now: the
  page's name with a chip beside it (the window's weeks, the ground's level and seats, the squad and its wages, the
  clubhouse's level), the tabs worded at the top right with a red count on any that wants you, a list on the left and
  the thing picked in a card on the right. Less to read: the card says what matters and a tap on its head opens the rest.
  - **Transfers: BUY, BIDS, SELL.** BUY is the old Search and Free agents in one: ALL, GK, DEF, MID, ATT or FREE AGENTS,
    the division and the sort, and the man picked with his range (his potential once scouted), his six, the asking price
    and wage, MAKE A BID and SCOUT. BIDS has the bids out now and every bid this season, with each club's answer. SELL
    is Offers and Selling in one: an offer shown against his worth, ACCEPT or NO (tap through when there are several), or
    PUT UP FOR SALE and SET A PRICE.
  - **Stadium: GROUND, TICKETS, SPONSORS.** GROUND draws the ground from above; tap a stand, corner or ad board for what
    it adds and BUILD, with the level's parts and LEVEL UP under it. TICKETS: the price with − and +, the crowd and the
    gate it would bring at the next home game, five prices round it to compare (tap one to set it), and the home games
    with their crowds. SPONSORS lists every place a sponsor can go, taken or open: the sponsor's badge, what it
    brings a week, and NEW when a rival has made an offer. A deal's card says how it pays and, for a bonus, where you
    stand now; END EARLY says what ending it costs (hold it for how that's worked out).
  - **Squad: MOOD, CONTRACTS.** MOOD puts the unhappiest first with why; his card shows his last six weeks, TALK (the
    captain's word when your talks are spent) and START HIM. ROOM, with the team's mood beside it, shows the dressing
    room. CONTRACTS puts the soonest to end first: what he's on, what he wants, the length, RENEW, OFFER LESS or CUT.
    BUY lists the men of the division you pick; there's no menu of single clubs now.
  - **Clubhouse: CLUB, BUILDING, RECORDS.** CLUB has four tiles, the bank, fans, loyalty and global presence, each with
    its line this season; tap one to see what moved it. BUILDING has the clubhouse's levels, each with the icons of
    what it opens (green for what's new); tap one for the list in words and UPGRADE. RECORDS
    keeps the club's records, all time or this season, beside the season so far; tap one for the full line, or for
    when it will be set.
- **THE CAREER HUB, TIDIED, AND ITS BAR ON THE PAGES (v352).**
  - **The bar across the top** has the club's name with its league and place under it, the week, then four coins: the
    club's money, the fans (an arrow when they're on the move), loyalty and global presence, then MENU. Tap the money
    for the club overview, or a coin for its own tab in the Clubhouse.
  - **The same bar stays up** over the Clubhouse, Training, Squad, Transfers, Stadium, Physio, Scouting, Academy and
    Decorate, so the money is always in sight where it's spent or earned, and it changes the moment it is. The Gameplan,
    the news and the fixtures have the whole screen, as before.
  - **No news or fixtures boxes on the hub:** the campus picture is bigger, with the next game in a strip under it and
    NEXT WEEK, taller, beside that. Tap the strip for the fixtures and the league. NEWS (with how many are unread) and
    FIXTURES are in MENU now, under NEXT WEEK.
  - MENU works from a page too: NEXT WEEK there closes the page and moves the week on. Transfers no longer repeats the
    budget over "Tap a player", since the bar shows it.
- **THE CAREER HUB AS IT WAS (v351).** The club town from v347 is gone: the career's home is the hub as v346 had it again,
  the campus picture with the buildings' buttons down the side, the papers, the news, the fixtures, the next game and the
  club overview, and the sun and moon when the week moves on. Every building's page looks as it did before the town, and
  its back button takes you to the hub. Decorations put down on the town go into store, with a line in the news, to be
  put out again on the campus from DECORATE. Everything else since v347 stays: the TV audience, the sponsors, the wide
  men, the full-time moment and the rest.
- **THE TV AUDIENCE, AND NO MORE PARTNERS (v350).**
  - **Every game of yours has a TV audience,** home, away or in a cup. It starts from the league's usual (60,000 in
    Division 2, 330,000 in Division 1, 1.09M in the National Division, 2.56M in the Premier Division), then goes up or
    down with:
    - **your club's draw:** your fans, global presence and loyalty against the league's usual;
    - **the other club's draw:** their fans and global presence (it counts a little less than yours), so a big club from
      a league above brings a crowd of viewers in a cup;
    - **what's on the game:** a derby half as many again; a cup tie more the further it goes (a final 2.6 times, the
      Continental Champions Cup final 4 times); a playoff semi-final 1.6 times and its final 2.2; in the second half of
      the season a game in a race for the title (up to half as many again), promotion, the playoffs or the top four, or
      the drop, more against a side in the same race; and the top three playing each other.
  - **The TV money goes by it:** half is the league's deal, paid every league week and more the higher you stand; the
    rest is $0.17 for every viewer, game by game, cup ties included (a cup tie's flat TV bump is gone). A usual club
    comes out with about the same TV money as before; a club that grows its fans, presence and loyalty gets more.
  - **Where to see it:** the FUND SUMMARY after a game puts the audience on the TV's line ("The TV · 43,200 watched").
    The Sponsors tab's TV AUDIENCE tile shows the last game's audience; hold it for the season's average and best and
    what a league game of yours draws as things stand.
  - **New sponsor terms, TV AUDIENCE (some risk):** a base every week and a bonus for every game watched by the deal's
    mark or more, cups too. The mark is set so that 30% to 60% of your league games reach it when it's offered: the
    higher the mark, the bigger the bonus. Town firms and up ask for it.
  - **No partners:** the flat weekly partners' money is gone, from the books, the Sponsors tab and the FUND SUMMARY. A
    career from before loses it once, with a line in the news. A usual club's season brings in about 10% less.
- **LESS TV, TWO SPONSORS TO A BOARD, MORE SHIRTS, CHEAPER MEN (v349).**
  - **The TV pays a third of what it did:** $15,000 a week in Division 2 (it was $45,000), $83,000 in Division 1,
    $300,000 in the National Division and $1.07M in the Premier Division, before your place in the table and your
    global presence move it.
  - **The partners pay half:** the flat weekly money from local businesses is $7,500 a week in Division 2 (it was
    $15,000), then $30,000, $125,000 and $750,000.
  - **Two sponsors to every ad board,** so a ground has twice the places to sell. In a match a board with two sponsors
    turns between them (since v378 slat by slat, whole names on it). The Stadium's tile and each stand's panel count AD PLACES (two to a board), and
    the Sponsors tab's OPEN row says how many are free.
  - **Shirt sales three times what they were:** $1 a week from each fan near the ground and 18 cents from one abroad,
    times the loyalty.
  - **Wages and fees 30% lower** with the money: every man's wage and price, the most a position has ever cost,
    coaches' wages, what the computer's clubs can spend and what the board lets you owe. A man of 57 earns $1,400 a week
    and is worth $105,000.
  - **What a season brings in** with every board sold and a shirt deal: about $2.0M in Division 2 (it was $2.6M), $9M in
    Division 1 (was $12.4M), $32M in the National Division (was $44M) and $169M in the Premier Division (was $202M).
    The boards are now the biggest single line for most clubs; the TV is about a fifth.
  - **A career you have already** has every wage, contract offer, asking price, bid and offer in it cut by 30% once, as
    it loads; the news says so. The bank stays as it was. Building costs, ticket prices and prize money are unchanged.
- **WIDE MEN UP, A SMOOTH DRIBBLE, A MOMENT AT FULL TIME (v348).**
  - **Wingers and wide midfielders push up.** In the other side's half they stay close to the other side's last line
    (a winger 6 m short of it, a wide midfielder 10 m) and keep a step ahead of the man carrying the ball up. One
    well short of his spot sprints there. They used to drop 12 to 18 m off that line and trail the ball. Told BALL AT
    FEET, they still come short.
  - **No more bouncing ball.** The dribbled ball no longer goes out and back at every stride. It sits out in front
    and stays there: further out flat out, and further for a poor dribbler. A poor dribbler's ball still wanders off
    his line, smoothly.
  - **Full time, a moment.** At the whistle everyone stops where they are. The winners jump for joy, the losers
    stand, and nobody moves after a draw. FULL TIME and the score show for a few seconds (confetti if you won), then
    the result. A tap skips it.
  - **The bench drag.** Carrying a man from the bench (or the men not taken), a small ▲ or ▼ by each head on the pitch
    shows what he would be rated there. Held over one, a box shows both: the man going off (▼) and the man coming on
    (▲). The man you carry sits centred on your finger, and a bench man keeps the bench's look while carried.
  - **Stamina on the match's team sheet** shows each man's ceiling, the most he can get back to, not the bar he
    sprints on. That is what drops through a match and what a sub fixes. Men off the pitch show their fitness.
  - **Talk requests less often.** At most one player asks for a word in a fortnight, only under 4.5 morale, and the
    same man waits 5 weeks after he asked or you talked to him, unless his morale drops a full point more.
  - **No sticky note in the papers.** The handwritten "to go" note is gone; the stamps above the cutting say how
    many are left.
- **YOUR CLUB AS A TOWN (v347).** The career's home is now your club's grounds as a little town in the woods, seen from
  above at an angle and drawn from scratch in new pixel art. Every building stands on its own plot: the stadium (built
  stand by stand as you build it, in your colours, its name over the gate), the clubhouse with your crest on it (the
  shed, the cabin, then bigger at each level), the transfer office, the training ground, the physio, the scouts' house
  and the academy. One you haven't built is a dug plot, roped off while it waits for its clubhouse. A tag over each
  building gives its name and level (a padlock and what it needs while it's locked); tap the tag or the building and
  the camera moves in on it before its page opens (TRANSFERS opens at once while it's still your phone). Drag the town
  to look around. Up top are your crest and club, then your money, fans, loyalty (a heart) and global presence (a
  globe) as coins, each a tap from the Club overview, and the menu. Along the foot sit SQUAD, GAMEPLAN, PAPERS, NEWS,
  LEAGUE and DECORATE as round buttons, with the next match, the day and NEXT WEEK on the right. Every screen opens as
  it did, and a building's back button reads TOWN. When the week moves on, night falls on the town for a moment: its
  windows and floodlights come on, then the day comes back (a tap skips it, and it doesn't play if your phone asks for
  less motion). Decorations go down on the town's squares of lawn: drag one, green where it fits and red where it
  doesn't (on a building or its plot, the stadium's gate or another decoration), then PUT IT HERE; MOVE THEM on
  DECORATE picks up one that's out. A save from before this puts its decorations in store, with a line in the news, to
  be put out again. Each building's page shows the town's own picture of it.
- **THE STICK AS IT WAS (v346).** The move stick is back to v338-v344: the dashed ring 40 px from where your thumb
  lands, a walk inside it, his run building up past it to full speed where the knob stops, and a sprint past the outer
  ring. v345's change is undone.
- **FULL RUN PAST THE DASHED RING, A SMALLER WALK ZONE (v345).** On a phone your man now runs at his full running
  speed as soon as your thumb is past the move stick's dashed ring; from v338 he only got there near the stick's edge, so
  most pushes left him at 70 to 90% of it and he felt slow. The dashed ring is smaller too (30 px from where your thumb
  lands, it was 40), so the walk inside it is a shorter push: still a slow walk just past the middle, a brisker one
  near the ring. Easing your thumb back onto the ring keeps the run, so he doesn't flicker between the two. Past the
  outer ring he sprints as before. Your team-mates and the computer's men always moved at their full pace, and still do.
- **SAVES THAT CAN'T BE HALF WRITTEN (v344).** Your careers are copied to your account so a browser that comes back
  empty gets them back. A big save goes up in two pieces or more, and if the game was put away while it went up (a
  phone closing the app straight after a match), the account's copy could end up half old and half new, and then
  couldn't be read back at all. Now each slot keeps two copies there and a new one never touches the one that's whole:
  cut short, you get the copy from before it. A copy left half written by an older version is read back if all of the
  new save got there. And the account's copy is only ever marked deleted when you delete the slot yourself.
- **FULL FITNESS, DARKER GREEN (v344).** On the Gameplan the darker green bar is kept for a man at exactly 100%; 85 to
  99 are the usual green. The yellow or red ring round a tired man's plate on the pitch and bench is gone: the colour
  of his fitness line says it.
- **NO GRASS ALONG THE FOOT (v343).** The strip of bushes and grass along the bottom of the career's screens is gone.
  Every page now runs down to the bottom of the screen's safe area instead, about 16 px lower on a phone held sideways:
  the campus, the Gameplan (its pitch and panel taller, the men spread further apart), the squad, every building's page
  (its picture taller), the stadium, the clubhouse, the match report and the career maker. The settings, the skill moves
  and the match's own Gameplan gain the same room. The title page is as it was.
- **THE BENCH GROWS WITH YOUR STADIUM (v342).** On the Gameplan's TEAM SHEET the bench is now a place of its own, and
  in a career it gets better as your stadium does. At level 1 (Bleachers) the five sit on a plank on two concrete
  blocks, the grass worn to mud under their boots and the metal bleacher behind. At level 2 (Four stands) they get a
  metal bench with a slatted back on the same ground. At level 3 (Park) they sit in a brick dugout under a tin roof, on a
  green bench along its wall. At level 4 (Covered stands) it is one long padded bench in front of the advertising boards.
  At level 5 (Grand stadium) it is a dugout under a clear roof with a blue bucket seat for each man. An exhibition always
  has the grand stadium's dugout. The men on the team sheet are also a little smaller, on the pitch and on the bench.
- **THE MEN STAND ON THE TEAM SHEET (v341).** On the Gameplan's TEAM SHEET (the career's and the match's) each of
  the nine now stands on the pitch as his whole self, in your kit (the keeper in his), on a small pixel shadow. Under his
  boots a little plate gives his rating, his position (coloured by how well he fits the spot), his name and a thin
  fitness line along its foot; a man under 85% gets a ring round his plate. The pitch is taller: WITH BALL and WITHOUT
  sit side by side with SHAPE, WIDTH and STYLE in one slim row under it, and the ? and UNDER 85% (or ALL GOING STRONG)
  are small badges in the pitch's top corners, the men kept clear of them. The bench stands on its own strip of turf,
  each man over a tag with his rating, position and name; the men NOT TAKEN are one-line chips, two to a row. Full
  fitness is a darker green everywhere on the sheet. On TACTICS the men stay as dots, and the line buttons (DEF HEIGHT,
  BACK LINE, ENGAGE) are bigger, sit inside the near touchline instead of on it, and carry a new two-arrow drag mark.
- **STATS IN TENTHS (v340).** Every stat now goes from 1 to 10 in tenths of a point (6.3, 6.4) instead of half
  points (6.0, 6.5). In a career, men grow and fade a tenth at a time, about as fast overall as before, so a rating
  moves more smoothly and the news line every third week names a mover most times. New men, staff, the exhibition
  sides and the squad editor's sliders are all in tenths too. The exhibition sides come out a little differently: most
  numbers move by a tenth or two, a few men are made a bit differently, and each side's average rating stays within a
  point of where it was. An old save loads as it was: every stat where it stood, and each man's progress towards
  his next half point turned into tenths, so a man most of the way there steps up a few tenths straight away, and his
  rating with them (most stay put; some go up a point or two). Hidden values (how quickly he learns and the like) stay
  as they were.
- **THE WALK UNLESS HE'S SPRINTING (v339, a trial).** Every outfield man, yours and the computer's, is now drawn
  walking at any pace short of a sprint, his running pace too, and drawn running only while he sprints (and on his run
  to the scorer after a goal). His steps keep pace with the ground he covers, so at a running pace he walks with
  quicker steps and his feet never slide. To go back to the run at a running pace, ask for v338's look.
- **SPEED FOLLOWS THE STICK, AND A WIDER WALK ZONE (v338).** On a phone, how far you push the move stick now sets how
  fast your man goes, instead of two set speeds. Everything inside the dashed ring is the walk zone, now wider than in
  v337: just past the middle he walks slowly, a quarter of his running speed, and the further you push, the brisker he
  walks, the knob pale all the way to the ring. Out past the ring he picks up into a run, at his full run where the knob
  stops, and past the outer ring he sprints as before. With your thumb resting in the middle, a ball he goes and
  collects by himself is still run at.
- **A BIGGER WALK ZONE, WITH ITS RING (v337).** The walk on the move stick is easier to hold: a dashed ring now sits
  inside the stick, and while your thumb stays inside it your man walks. Past it he runs, and past the outer ring he
  sprints as before (the dashed ring hides while he sprints). The walk zone is a third wider than in v336, which was
  too small to hold with a real thumb.
- **WALK WITH THE STICK (v336).** On a phone, a short push on the move stick now walks your man: he moves at a bit under
  half his running speed and is drawn walking, and the stick's knob goes pale. Push it further and he runs, and past
  the ring he sprints as before. It changes over a little further out than it changes back, so it doesn't flicker
  between the two when your thumb sits on the line.
- **ONE HEAD FOR EVERYONE (v335).** Every outfield man now has the artist's own head, in every move: walking, running,
  standing, shooting, passing, sliding and taking a throw-in, and in the menus' portraits. The hairstyles (crop, afro,
  bald, long, mohawk, bun) and the beards and headbands are gone. Each man keeps his own hair colour, skin and eye
  colour, so the faces still differ. The keepers kept the head they had till v394.
- **NEW RUN AND WALK (v334).** The men on the pitch move with the artist's new drawings: a run, a walk, and a standing
  pose (the walk's first step). A man walks while he's slower than about three quarters of his own running speed and
  breaks into the run above it, so you see men stroll into shape, jog back and then run. Their heads, hair, skin and kits
  are the game's own, as before, put on the new bodies. The shirt and the shorts are split at the waist in your kit's
  colours until the artist draws them in colours of their own. The body portraits in the menus show the new standing
  pose. Shooting, passing, sliding and the throw-in are still the old drawings, as the keepers were till v394.
- **THE NEW CRESTS (v333).** Every crest in the game is now drawn as the crest master sheet draws it: a shield or a
  roundel (a white disc in a ring), a pattern or an emblem in the middle, a trim, and three colours. There are 13 shields,
  3 rings, 16 patterns and 68 emblems in 11 themes, each drawn small (44 by 50) and big (90 by 102); the small one shows
  where a crest is small on the screen (the scoreboard, the club's name in town) and the big one where it's large (the
  next game, the full-time card, the match report, the career maker).
  - The CREST step of a new career has three tabs. SHAPE: shield or roundel, which shield or ring, the trim (ink, gold,
    silver or your tertiary colour), an inner ring, a thick trim. MIDDLE: none, a pattern (sixteen, four across) or an
    emblem (the themes one at a time, each emblem a button with its picture). COLOURS: primary (the shield, or the ring),
    secondary (the pattern or the emblem), tertiary (the ring's band, and the trim if you pick it).
  - Under the crest it says what it is, such as FRENCH · LION.
  - A career saved before keeps its crest as near as it can: its shape and colours, and its emblem if it had one (the
    emblem's colour becomes the secondary), else its pattern. A letter is dropped, and the BLOCK shape becomes a TOMBSTONE.
  - Every other club's crest is drawn again from its name and colours, so it looks new but is the same every time.
  - The clubhouse's sign carries your crest brought down to its size.
- **FOUR CREST EMBLEMS TAKEN OUT (v332).** The star, the tower, the tree and the bird are gone from the crest maker, as
  they are from the crest sheet: the emblems are now none, a ball, a crown, an anchor, a bolt and a letter. A career
  saved with one of the four keeps its crest with a ball in its place; every other emblem stays as it was. The other
  clubs' crests are drawn from the six, so a club that had one of the four shows another now.
- **THE COMPUTER KNOCKS IT ROUND YOUR MAN (v331).** With your man straight in his path, close and coming at him, one of
  theirs now knocks it round him at a sharp angle and runs on to it, as you would, whenever he'd get there first, and he
  chances it with a smaller lead than before. Still no further than your knock-on (5 to 8 m), and not with your man
  close enough to poke it off his foot. Running straight at one defender in 12 breaks he knocked it 5 times: 3 went
  clean and each ended in a goal; your man got a toe to the other 2 and won one. In v330 he never knocked it there.
- **THE COMPUTER'S KNOCK-ON KEEPS CLEAR OF YOUR MAN (v330).** One of theirs knocks it past your man only on the side your man
  isn't on, and only with him far enough off that he can't poke it off his foot as it's struck. Before, he'd knock it
  straight past a man in his path, and in breaks played out in the game your man got a toe to it and had it 3 times in 5.
  Straight at a man he carries it or shields it instead.
- **THE COMPUTER'S KNOCK-ON, AS FAR AS YOURS (v329).** One of theirs knocking the ball past one of ours and running onto
  it now knocks it exactly as far as you do with your knock-on: his pace that way plus the knock-on push, as far as his
  Dribbling reaches, about 4 to 8 m off his foot (7.6 m against your 7.7 m at the same pace). Before, he aimed it 7 to
  16 m past your man and hit it as hard as that took, 20 m and more. Short as it is, he only plays it with your man close
  and coming at him, so it's by him before he can turn and get a foot to it; a man already sliding in has read it.
- **THE BREAK, AS COACHED (v328).** From the Coaching the Attack sheet. On a break the two men nearest the man on the
  ball (not the back line) now run with him at a sprint, level with the ball, each in his own lane about 13 m off him:
  one each side of him when there are two. They never run offside: they stop short of the last defender, or of the ball
  once it's past him. Before, they kept their places in the shape, 15 to 20 m behind the ball, and the man on the ball
  ran on his own.
  - **The ball into the space ahead:** a man running with a break gets the pass played into the space ahead of him while
    he's still up to 12 m short of their last man. Before, it went to his feet until he was level with that man.
  - **The diagonal:** his runners all on one side of him and a defender in front, the man on the ball bends his run away
    from them, and the gap that opens is where that pass goes. With a runner each side, or when he's the wider man, he
    goes straight on.
  - In 60 breaks played out against the computer's defending (2 v 1 and 3 v 2), the man running with him got the ball
    in 34 (5 before), and the breaks ended in 16 goals (13 before), 36 shots (31) and 20 balls lost (26).
- **SHIELDING TIRES YOU, AND A TIRED MAN IS WEAKER (v327).** Shielding the ball (SKILL held, the stick left alone)
  counted as standing still, so a man got his breath back while he did it. Now it costs him a little: four tenths of
  what running with the ball costs, about 1% to 1.6% of his bar a second by his Stamina. Standing with the ball without
  shielding it still gets his breath back. And Strength now goes with his legs the way his speed does: his stamina now
  and the ceiling the match has worn it down to. Fresh, he's at full strength; tired, about a tenth weaker; at the very
  worst, about a third. So a tired man holds one of theirs off less well when he shields it, and a tired defender is
  easier to barge off the ball. The computer's shield works the same way, and it no longer sprints while it shields
  (it did, and paid a sprint's legs for it).
- **THE COMPUTER KEEPS THE GROUND (v326).** The changes picked in the lab are in the game: A, B, D and F (from v322)
  and G. With the ball in your half the computer won't give the ground back. A ball back may drop 30 m behind the
  furthest up it's got, down to 10 m as that nears your third; once it's been in your third, no further back than 10 m
  behind that line, for every pass after too. Below it a pass back, or running it back, costs it most of what the ball
  is worth, unless two of your men are on him (one isn't enough). Its forward up front holds the ball up while its
  midfield is still coming, and a ball into your third counts for a little more. Two of v322's changes, left switched
  off in the lab, are back to v321: after a ball back the next man no longer looks to play it forward straight away
  (C), and the computer's first touch no longer pushes the ball into space (E).
- **THE TACTICS PITCH KEEPS ITS MEN APART (v325).** On the Gameplan's TACTICS pitch, without the ball, your men stand
  where they defend even with the lines pushed up. Before, nobody went further than just over halfway, so with the back
  line near halfway and ENGAGE further up the striker sat on a midfielder and the holding man on a centre-back. And no
  dot lands on another now, with the ball or without: a man too close to the one behind him in his lane steps up the
  pitch till they're clear (at the far end, the other steps back).
- **THE CLUBHOUSE'S TABS: FANS, GLOBAL PRESENCE AND LOYALTY (v323).** The Clubhouse has five tabs now: CLUBHOUSE (the
  building and its levels, as before), CLUB OVERVIEW (the club now, its history and its records, which the hub's CLUB
  OVERVIEW box opened as THE CLUB), FANS, GLOBAL PRESENCE and LOYALTY. The bank has moved from the header into the row
  under the clubhouse's picture, at its right.
  - **Each of the three** has a graph of the number and what moved it. Pick the stretch at the top: MONTH (4 weeks),
    6 MONTHS (26), SEASON (this one) or 5 SEASONS; it stays picked as you go from one to another. Three tiles: where it
    is NOW, what the stretch did to it (green up, red down), and where it's going (HEADING FOR for the fans and the
    global presence, SETTLES AT for the loyalty). The graph has the league's usual dashed across it (NORMAL 35 for the
    loyalty) and the seasons along its foot. Hold the name for what the number is and what moves it.
  - **WHAT MOVED IT,** down the right, lists each change in the stretch, the latest first, with its season and week
    and how much it moved: each game (the score, who against, away, the derby, a cup tie or a playoff), each week's
    drift, the honours (champions, a cup, promoted, relegated), the awards (Player of the Year, the Golden Boot and
    Glove, Player of the Month), the press conference, a day in the community, a fans' favourite sold and a star signed.
    Hold a row to read it in full.
  - **To get there,** tap a tab, or tap Fans, Loyalty or Global presence (each with a › now) on the Club overview or
    on the hub's CLUB OVERVIEW box; the rest of that box opens the Club overview.
  - The record starts with a new career, or the first time an older career is loaded, and keeps five seasons.
- **THE BENCH STAYS WHERE YOU PUT IT (v323).** On the Gameplan's Team sheet, a swap or a drag no longer sorts the
  bench: each man stays where he was dropped or swapped to. It sorts itself again once you leave the Team sheet (for
  TACTICS, or out of the Gameplan) and come back.
- **THE FULL-BACK KEEPS GOING (v323).** A full-back on his overlap, underlap or outlet run now keeps it going when the
  striker, a wide midfielder, the holding midfielder or the attacking midfielder has the ball, as he already did for a
  central midfielder or the winger. He used to stop and drop back when the ball went to one of them, with the attack
  still on. He still stops once the ball's back behind the line where runs end, switched out wide to the far side, or
  lost.
- **HOLD FOR A TIP (v322).** The lines of grey instructions and descriptions are gone from the screens. Hold your
  finger on a choice, a button or a heading for about a third of a second and a small tip floats over it with what it
  does; let go and it fades. A hold never picks the thing it's on. A heading with a dotted line under it has a tip that
  shows on a plain tap too.
  - **Where:** the Settings rows and their choices; the button layout editor's two halves and its title; the career
    maker's wells (IN YOUR KIT, YOUR FORMATION, YOU AND YOUR CLUB, ON THE SCOREBOARD); the Gameplan's instruction
    choices; the team sheet strip, whose line about tapping and dragging is now a small ?; the quick sub slots, their
    heading and FORCE SUB; THE GROUND in the Stadium; the player talks; the wonderkid's styles; the papers' LEFT UNREAD
    and UNDER 85% warnings; the dressing room; a ? for a man your scouts haven't seen; HOME TO STAY; the bids note on
    FOR YOUR MEN; and what the league's places mean, on the table's #.
  - A talk you can't have still says why under it, and a keeper's style still says he has none to pick.
- **GOAL REPLAYS (v322).** Every goal can be watched again.
  - **Straight after it,** once the goal's been celebrated and before the kick-off, its replay plays by itself: the last
    5 seconds before the ball went in and a second and a half after, the last moment and the finish at half speed. A
    band along the foot says REPLAY, the minute, who scored and for which side, with a line for how far through it is.
    The stick and the buttons are put away while it plays, and the match waits. Tap anywhere (or Esc, Enter or Space)
    to skip it.
  - **In the match's menu,** REPLAYS sits under SIM THE REST once there's been a goal. It lists the goals, a row each;
    tap one to watch it, and you're back at the list after. BACK returns to the menu.
  - **At full time** a card shows the score and the goals, a row each to watch again, then CONTINUE (a career match) or
    PLAY AGAIN (an exhibition). A match with no goals goes straight on as before.
  - The men are shown as they were drawn, every frame, so their runs, tricks and the keeper's dive are all there, with
    the camera as it moved. A new match keeps none of the last one's goals. Not in practice or the labs.
- **TRANSITION, WITH THE BALL AND WITHOUT (v322).** A row in each of Tactics' panels for the five seconds after the
  ball changes hands. After that your men go back to how they play the rest of the time. A throw-in, a corner, a goal
  kick or a kick-off ends the five seconds.
  - **With the ball,** the five seconds after you win it back. PATIENT: nobody sprints, and they jog into the attacking
    shape (no break either: the man on it settles). BALANCED: as before, the men with a long way to go get there at a
    sprint. QUICK: the midfielders and forwards sprint into the open space they see, and the defenders push up without
    sprinting. ALL OUT: everyone sprints upfield, the defenders as far as the DEF HEIGHT line.
  - **Without the ball,** the five seconds after you lose it. BACK: everyone gets back into shape at once, at a sprint,
    and the man nearest the ball stays in front of it to slow them down; nobody presses. BALANCED: as before. QUICK
    PRESS: the two or three men nearest the ball go straight at it, and the rest step up to cut off the short passes.
  - **GEGENPRESS comes with QUICK PRESS** (its counter-press came with the style before), and you can change it. Every
    other style starts on BALANCED, both rows. Sprinting costs fitness as it always has; ALL OUT costs nothing extra.
  - **On a small screen the rows scroll** (WITHOUT THE BALL has six now), fading at the foot while there's more below.
    A tap on one keeps your place.
  - **Measured,** computer against computer, a match each with one side told one thing and the other on its defaults,
    counted in the five seconds. BACK: nobody pressed, 4.4 men sprinted at a time (3.1 on BALANCED), and those upfield
    of their places got back at 5.2 m a second (4.7). QUICK PRESS: pressing all five seconds (42% of them on BALANCED),
    3.1 men closing on the ball (2.7). PATIENT: nobody off the ball sprinted (0.7 on BALANCED). QUICK: 3.5 of the
    midfield and forwards sprinting at a time (0.7), the back line not. ALL OUT: 6.2 sprinting, the back line's highest
    man 47 m from his goal (32).
- **THE GAMEPLAN: THE PITCH ON THE LEFT, THE PANEL DOWN THE RIGHT (v322).** GAMEPLAN, in the career and in a match, is
  laid out as the design canvas's J has it.
  - **The whole pitch on the left,** always. Under it, WITH BALL / WITHOUT and the plan's three chips (SHAPE, WIDTH,
    STYLE).
  - **Your men are cards again,** as v312 had them, a little smaller: his face, his rating and position, his name, and
    his fitness along the foot. They get smaller still when a shape doesn't fit.
  - **TEAM SHEET's panel:** SQUAD with BEST 9 at its head, then the bench and the men not taken in one list that
    scrolls down, then QUICK SUBS at its foot. In a match its head says SUBS and how many you have left, with a pip for
    each; BACK TO THE GAME (KICK OFF before one) sits at its foot. The grey line about dragging a man is gone.
  - **TACTICS' panel:** INSTRUCTIONS, and which half it's for, over its rows. A row of four choices is two rows of two;
    a row your shape has no use for is one thin bar. Hold a choice and what it does shows in a small tip over it.
  - **The lines are dragged on the pitch only.** The rail and the steppers beside the pitch are gone. Each line has a
    short name: BACK LINE and ENGAGE without the ball, DEF HEIGHT with it, each with ⇆. The metres show while you hold
    one.
  - **Deeper lines.** Without the ball the back line goes down to 10 m from your goal (15 m before), and ENGAGE can be
    anywhere at least 15 m in front of it (it stopped at 30 m before).
  - **In a match** the buttons that open it say GAMEPLAN, and the quick sub's box opens over the action buttons, not
    under them.
- **THE COMPUTER IS SHARPER ON THE BALL (v322).** The lower divisions' computer was too easy to rob: it ran into your
  man or into two of yours, and missed open passes up the pitch. Now:
  - **It sees the pass up the pitch.** While a man is still getting a ball under control he used to look past most
    passes forward. A ball 8 m or more up the pitch is now in his sights out to 1.4 times as far, and playing it early
    costs him a third of what a square or back one does.
  - **Boxed in, it goes back.** With one of yours within 4 m of him, or two within 6 m, a ball back costs him no more
    than the ground it gives up, so he recycles it rather than running on into you. Two men on him also make holding it
    or carrying it at them less likely to come off, the more so the poorer his dribbling and control.
  - **Then it goes forward.** For 5 seconds after a ball back the side looks to play it forward, a little more ready to
    risk it, and another ball back costs more, boxed in or not. Recycle it once, then be direct.
  - **The first touch into space.** A ball to him along the grass with room about him: he pushes his first touch into
    it, up the pitch if it's open or away from a man coming, and goes after it, as a flick on SKILL does for you. Only
    when he'd surely get there first. He sees it about a third of the time at Off IQ 1, nearly always at 10, less with a
    poor touch. Not in your box (a ball there he hits or sets), and never your own man.
  - **Knock it past and race.** Running at one of yours who's coming to meet him, with open grass behind, he knocks it
    past him and sprints after it (KNOCK-ON, in his side's colour). Only when none of yours could cut across the ball's
    path and he'd win the race by a fifth of a second or more, counting how fast each is going and how long a man coming
    the other way takes to stop and turn. Not with a second man covering.
  - **Measured,** a Division 2 side against a stand-in for you, six matches each way: you won the ball off it 3.1 times
    a match (6.4 on v321). It left 46% of its open passes up the pitch unplayed (62%), and holding it with two of yours
    on it, it lost it 11% of the time (20%). Computer against computer at that level, over three matches each, it kept
    the ball 67% of the time (62%), shot 2.7 times a match (1.7) and was tackled 1.7 times (3.3). It pushed its first
    touch into space about 32 times a match; its side had the ball next 81% of the time, yours 3%.
- **THE COMPUTER SLIDES IN TOO (v321).** The sliding finish isn't only yours now. A man the computer runs (theirs, or
  one of yours you're not on) near their box, with a loose ball he can't get to on his feet before one of the other side
  or their keeper (a ball through with the keeper coming, one running across the box, a rebound), slides in and strikes
  it, as SHOOT does for you. Only where his slide meets it is a real chance (worth 0.08 of a goal or more: about the
  six-yard box's width, out to the penalty spot), and only if none of his own will get there first on his feet. He looks
  ten times a second and goes for it on a look a quarter of the time at Off IQ 1, seven times in ten at 10. He doesn't
  always time it right: he goes in up to a quarter of a second early or late at Off IQ 1, a tenth at 10. A little off,
  he still gets a foot to it but scuffs it, its accuracy down by as much as half; well off, it's past him or he's gone
  in front of it, and he's left on the ground. Late is the worse: a ball across him at full stretch is gone a twentieth
  of a second late, where he can be a sixth early and still meet it. One coming straight at him is easier to time. In
  computer-against-computer matches (10 minutes, 16 of them) the stronger side slid in 21 times: 16 got a foot to it,
  10 of those a touch off and scuffed, and 5 missed it. The SLIDING IN call is in the slider's colour, red for theirs.
  Your man still slides in only when you press SHOOT.
- **THE COMPUTER ATTACKS (v320).** The computer gets forward and gets its shots off. In computer-against-computer matches
  (10 minutes, champion against a neutral side, 16 games each), a neutral side's shots went from about 4 a match to 7, a
  control side's from 3.5 to 7 and a counter-attacking side's from 6.5 to 8, and what those shots were worth by two-thirds
  and more. The other side's chances stayed where they were. Four changes, made by your side's computer-run men as well as
  theirs unless it says otherwise:
  - **Every side breaks.** Win it short of two-thirds of the way up the pitch with five or fewer of theirs goal-side of
    the ball, and any side goes for it the way a counter-attacking side does: forward, quick, runners in behind and the
    back line sprinting up, for 3 s and for as long as the ball keeps going forward (up to 7 s). A counter-attacking side
    still breaks every time it wins it, and for longer.
  - **A man kept up (the computer only).** Defending, its highest forward stays 10 m in front of the ball and onside,
    and its next one 36 m out while the ball's in its third. Most of its breaks used to start with nobody, or one man,
    ahead of the ball.
  - **The man who wins it moves it on.** For a second after he's won it, with one of theirs close, he plays it first time
    or goes away with it flat out, rather than settling on it and shielding it.
  - **In their third.** A ball back out of their third is less tempting and a cutback more so. When an attack stalls, a
    man who can strike it from range has a go from the edge of the box.
- **FRESH AFTER A FORTNIGHT (v320).** A day's rest between matches gives back at least 3 points of fitness, however
  little a man is short and however worn he is. Two weeks' rest now always gets him to 100%: a worn regular used to stop at
  93% to 97%. A man who plays every week comes out 1 to 3 points fitter for it. The physio's A DAY tile says so when tapped.
- **OVERPRICED (v320).** Ask more than a man's worth and the clubs bid what he's worth to them: 90% to 115% of his value,
  never more than you ask. At twice his value the bids come in around his value, not around twice it. At his value or
  under, bids work as before.
- **BACK ON THEIR FEET A LITTLE SOONER (v319).** Between matches a man gets back 5% more each day than he did: with no
  physio 16.8% of what he's short of fresh a day (it was 16%), with the best 26.25% (it was 25%). The physio's page says
  19% at level 1, 23% at level 3, 26% at level 4. Wear still slows it the same way.
- **A BARGAIN DRAWS A CROWD (v319).** List a man under his value and the clubs notice. At his value or over, a bid comes
  about half the weeks, from one club, at 82% to 108% of your asking price, as before. The further under his value, the
  more often a bid comes (nine weeks in ten at half his value), the more clubs bid at once (up to three), and the more of
  your price each one bids (98% to 125% of it at half his value: still under what he's worth). Listed at 60% of his
  value: a bid four weeks in five, about three times the bids. One who wants out goes at his value: no bargain.
- **THE MATCH'S TACTICS AS THE GAMEPLAN; THE SUB'S WORD BESIDE THE CHIP; MISSES BY A WHISKER (v318).**
  - The tactics page in a match looks and works like the career's Gameplan: GAMEPLAN, with its TEAM SHEET and TACTICS
    tabs, and a tab for each side. It's the same page from the pause menu's TACTICS, at half-time, from ALL SUBS and
    before an exhibition's kick-off. PLAYER SWAP is gone.
  - TEAM SHEET: the nine on the pitch seen from the touchline, each with his face, his rating at his spot, his position
    and his stamina bar, the bench and the men subbed off in the dock under it. Tap a man for his card, with his STAMINA
    where the career shows fitness. Drag one of the nine onto another and they swap places; drag a bench man onto one
    of the nine and he comes on for him (while the ball's in play, at the next break). Before kick-off that's a change
    of team and uses no sub. Their side you can look at but not touch.
  - TACTICS: the nine as dots, with the ball and without, the instructions' card beside them with the lines' rail, and
    SHAPE, WIDTH and STYLE under the pitch with BACK TO THE GAME (KICK OFF before the game).
  - It opens on TACTICS from the pause menu and half-time's tactics, and on TEAM SHEET from ALL SUBS, half-time's subs
    and before kick-off.
  - The word about a sub you've made sits to the left of the SUBS chip, level with it, no longer under it over the
    match.
  - A volley he snatches at misses by a whisker more often than not: of those that go over the bar, about three in five
    clear it by under a metre and one in seven is skied 2.5 m or more over. Wide, it's the same from just past the post
    to 3 m wide. A man through on goal with the ball at his feet doesn't snatch at it any more.
- **THE MEN NOT TAKEN, TWO HIGH; SQUADS OF 22 (v317).**
  - On the Team sheet's strip the men not taken are small tiles without their faces, half a bench man's height and
    two to a column: name on top, rating and position under it, fitness along the foot. At 844 wide a full squad of 22
    (five on the bench, eight not taken) fits the strip without scrolling.
  - A squad is now twenty-two at most, every club's (twenty-one before).
  - QUICK SUBS takes less width: 64 px (118 before), stacked, ▲ over QUICK SUBS over the count (✕ STOP while
    picking), so the strip is 54 px wider.
  - The strip's hint (Drag a man from one list to the other...) shows only when it fits whole, so with a small squad;
    the › at the strip's edge only while men are off it.
- **QUICK SUBS AT THE END OF THE TEAM SHEET'S STRIP (v316).**
  - QUICK SUBS sits at the right end of the Team sheet's strip, past the bench and the men not taken, reading how many
    are planned (0 OF 3). A tap pops up the three; + ADD lets you pick the pair right there on the same pitch, and while
    you pick the chip lights up as ✕ STOP. No more hopping between TACTICS and the Team sheet.
  - TACTICS' plan under the pitch is SHAPE and WIDTH side by side with STYLE across both.
  - On phones 700 px wide or less the strip's hint is left out, so the men have the room.
- **THE TEAM SHEET FOR YOUR MEN, TACTICS FOR THE PLAN; FORMATIONS THAT FIT (v315).**
  - **Two tabs: TEAM SHEET and TACTICS.** The Team sheet is your men alone: the nine on the pitch, and under it the bench
    and the men not taken in one strip (no SQUAD / PLAN switch). The Instructions tab is now TACTICS, and under its pitch,
    on the side the card leaves free, are SHAPE, WIDTH, STYLE and QUICK SUBS. SHAPE and WIDTH are the ones for the side
    the card shows (WITH BALL or WITHOUT), and the Team sheet shows the nine for that side too. QUICK SUBS pops up the
    three; + ADD takes you to the Team sheet to tap the two men, then brings you back.
  - **The card slides.** Flipping WITH BALL / WITHOUT slides the card across to the other half, eased, and the chips fade
    in on the free side.
  - **Fewer instructions.** ENGAGE WITH is gone, here and in a match: it comes with the style (a COUNTER-ATTACK engages
    with the midfield, every other style with the forwards). FORWARDS is DEFEND THE LINE or PRESS UP; CONSERVE is gone, a
    saved one goes back to the style's own, and Paris Eiffel now defend the line. No N CHANGED count, BACK TO USUAL or
    note on the screen; a changed row still has its dot.
  - **The lines' field.** In the card under its rows: the whole pitch small, each line on it with a handle. Drag a handle,
    or tap the strip to bring the nearer line there. It reaches the stretch the card covers on the pitch, shaded on the
    strip. On a short screen (370 px high or less) the card's rows sit a little tighter, so the five rows and the lines'
    field fit with nothing to scroll.
  - **A quick sub's pop-up:** one row of switches on top, EITHER / BOTH (greyed unless both whens are on) and AUTO; then
    HIS STAMINA UNDER and THE MATCH PAST, each with a switch in place of ON / OFF.
  - **A man's card** has no 65 and 85 marks on its fitness bar.
  - **Formations fit.** A man's rating badge counts as part of him now: a line too tall for the pitch is staggered, and a
    man still touching another moves sideways, so no badge sits on the plate of the man above. A line whose spots run past
    the top or foot of the pitch is moved back inside whole, keeping its spacing, so WIDE still spreads a shape on a short
    screen (it used to squash against the stand and look just like COMPACT). Every shape, with the ball and without, at
    seven phone sizes.
- **CUT A MAN FROM CONTRACTS; QUICK SUBS ON SWITCHES (v314).**
  - **CUT on the Squad's Contracts tab.** Pick a man and his panel has SELL, CUT (red) and NEW DEAL at its foot. CUT
    asks first ("Cut him? Paying off his contract costs ..."), then he's gone, half what's left on his deal paid off, as
    RELEASE HIM on his card's DEAL side always did. Not a man on loan, your only keeper, or one that takes you under 13.
  - **A quick sub's pop-up says less.** No SUGGEST IT WHEN over its two rows. With both on, EITHER or BOTH is a sliding
    switch, the word it's on lit; MAKE IT BY ITSELF is a switch at the end of its row, nothing after it (made at the
    next break once its when has come, as before). With only one on, the blank where the switch goes is the switch's
    height, so nothing jumps as you toggle.
- **SQUAD OR PLAN; FACES ON DISCS; THE INSTRUCTIONS ON THE PITCH; KEEPERS STAY FRESH (v313).**
  - **The dock under the team sheet is a switch: SQUAD or PLAN.** SQUAD shows the bench and then the men not taken in
    one strip that scrolls sideways, a label and a count before each (BENCH 5, NOT TAKEN 7), so a man goes from one to
    the other, or onto the pitch, in a single drag. PLAN holds the six chips (SHAPE, WIDTH, STYLE, SHOWING, INSTRUCTIONS,
    QUICK SUBS). The switch itself shows the counts (SQUAD 5 + 7) and the shape (PLAN 3-3-2). Picking a man up opens
    SQUAD; while you plan a quick sub SQUAD stays up with ✕ STOP at the strip's end, and PLAN waits till you're done.
  - **The nine on the pitch are discs:** his face in a ring that is his fitness (green, amber under 85%, red under
    65%, running down as he tires), his rating on a badge at the shoulder, his position and surname on a plate under
    it, the plate ringed amber or red too. When a line is crowded (a 3-3-2 at 844 wide, four across the middle on a
    phone) the discs get a size smaller, then smaller again, so every name shows and WIDTH still shows; on a pitch too
    short for four stacked, the line staggers sideways instead of piling up. A disc carried
    stays a disc the size of the rest, its ring lit orange.
  - **INSTRUCTIONS are drawn on the pitch.** The nine are dots in your kit, and the sheet of instructions covers the
    half they aren't about: WITHOUT the ball over theirs, WITH BALL over ours (switched on the sheet). Each row's choices
    are buttons, the one in force lit, with a dot by a row changed from the style's usual; a row the shape has no men for
    is greyed with the reason (NO WINGERS IN A 3-3-2). Tap a choice and the pitch shows it: the men it moves lit, arrows
    to where they go, the offside line for the trap, the opponents it's about, and its note under the pitch with the
    style's usual. The DEF and ENGAGE lines (without the ball) and BACK LINE UP TO (with it) are dragged on the pitch,
    or by their tags; BACK LINE UP TO also has − and +. Under the pitch: how many you've changed, and BACK TO USUAL. ✕
    goes back to the team sheet.
  - **Keepers stay fresh.** A game costs a keeper a quarter of what it costs an outfield man, as long as he's had five
    days or more since his last one, and five days without a game clear his wear. So with a game a week he starts
    every one at 97% to 99%. Two games a week (a Wednesday cup tie and the Saturday) cost him 0.8 of an outfield man's
    each and the wear builds: under 85% within a fortnight. A keeper never tired during a match, and still doesn't.
- **GAMEPLAN ON A PITCH; EVERY STAT ON HIS CARD (v312).** The team sheet is a pitch now, seen from the touchline
  with your goal on the left, in place of the rows and the small pitch beside them.
  - **The nine stand on their spots,** a tile each: his face, his rating at that spot, his own position (coloured by
    how well the spot suits him: amber out of position, red far out of it), his name and his fitness as a bar along the
    foot (ringed when he's under 85%). On a small screen the tiles get smaller rather than sit on each other.
  - **Over the far stand:** what a tap or a carry does (TAP FOR HIS CARD · DRAG TO SWAP), how many of the nine are
    under 85% (or ALL FRESH), and BEST 9.
  - **Under the pitch, the dock:** BENCH or NOT TAKEN with how many each has, their men as tiles in a strip that
    scrolls sideways (a › at its end when there are more), and six chips: SHAPE, WIDTH and STYLE (each a menu that
    opens upward over the pitch), SHOWING (WITH BALL or WITHOUT; a tap shows the other), INSTRUCTIONS (AS USUAL, or how
    many you've changed; a tap opens the tab) and QUICK SUBS (how many of the three are planned).
  - **Moving men:** drag a man onto another and they change places, as before. While he's carried every other man
    shows the swap: a man of the nine carried, each other man's rating at his spot; a man off the pitch carried, his
    rating at each of the nine's spots. Held over a man, the carried man's own tile shows who'd take his place there
    ("DUNN ON HERE", or TO THE BENCH, or LEFT OUT). Held at either end of the dock's strip, it rolls on.
  - **Quick subs:** the QUICK SUBS chip pops up the three. + ADD, then tap one of the nine and a man on the bench (the
    rest step aside: the keepers can't be picked); the three come back with the new one in place. Tap a planned one for
    when it's suggested, drag one to change the order, as before.
  - **His card shows every stat:** the six two by two (PACE, PHYSICAL, TECHNIQUE, PASSING, SHOOTING, DEFENDING, or the
    keeper's own six), each with its number and every stat in it underneath with its own bar and number, nothing to open.
    A keeper's one-stat groups (DIVING, REFLEXES, REACH, SPEED, HANDLING) are a single bar; KICKING lists its four.
- **GAMEPLAN AS A TEAM SHEET; HIS CARD POPS UP; THE BACK LINE'S TOP A LINE TO DRAG (v311).** Gameplan has two tabs
  now, TEAM SHEET and INSTRUCTIONS, in place of Tactics and Selection.
  - **Team sheet:** THE NINE as rows, a line at a time from the keeper up, each with his spot, his face, his name (and
    "CM AT DM" in amber or red when he's out of his own position), his fitness and his rating at that spot. Beside them
    BENCH or NOT TAKEN (a switch between the two), and QUICK SUBS as three tiles under it (an empty one is + ADD). On the
    right the shape small and upright, a shirt number a man (ringed when he's under 85%; never one on another), the side's TEAM rating and
    FITNESS, BEST 9, WITH BALL or WITHOUT, and SHAPE, WIDTH and STYLE each as ‹ value ›.
  - **His card:** tap a man (a row, or his number on the small pitch) and his card pops up over the sheet. FITNESS is
    big at the top, with marks at 85% and 65% and a word on what it means (fresh, may tire early, will tire fast,
    injured and for how long). Under it the six (PACE, PHYSICAL, TECHNIQUE, PASSING, SHOOTING, DEFENDING; the keeper's
    own six for a keeper), a bar and a number each; tap one and its stats open under it. On the right WHERE HE PLAYS: his
    rating at each spot, coloured by how well it suits him, where he is now ringed. No form or mood on it.
  - **Moving men:** drag a man's row onto another's and the two change places. While he's carried, every other row
    shows what he'd be rated at that man's spot (or that man at his), and his number is ringed on the small pitch.
    Hold him over the other half of BENCH / NOT TAKEN and that list opens, so a man of the bench can go out for one
    not taken. The card has no buttons; a quick sub starts from an empty QUICK SUBS tile.
  - **Instructions:** WITH THE BALL and WITHOUT THE BALL a column each, every row ‹ value ›, a dot on any row changed
    from your style's usual; the winger and wide-mid rows shut when your shape has no wingers or wide midfielders. On the
    right THE LINES: two small pitches to drag on, a row tapped explains itself, and ALL BACK TO USUAL.
  - **The back line's top, a line to drag:** BACK LINE TO is gone from the rows. On the WITH THE BALL pitch a line
    shows the furthest up your back line goes when you have the ball, from 40 m to 75 m (60 m to start); drag it. It's a
    limit, not where they always stand: they step up behind the play only as far as it.
  - The fitness report and the word before kick-off now say TO TEAM SHEET.
- **BEFORE KICK-OFF: A WORD ABOUT TIRED LEGS (v310).** Press PLAY MATCH or SIMULATE with any of your nine under 85%
  and a cutting comes up first: how many of your nine are under 85%, then a row for each, the least fit first, with his
  position, his fitness (red when he's tired, under 70%), worn if he is, and the best man to come in for him today among
  the men not in your nine (as the matchday fitness report picks him), or NOBODY FRESHER. TO SELECTION takes you back to
  Gameplan's Selection to change them; PLAY ANYWAY (or SIMULATE ANYWAY) goes on with the side as it is; a tap off it
  leaves things as they were. With all nine at 85% or more nothing gets in the way.
- **THE SUBS BUTTON REMADE; LATER PUTS A TRANSFER PAPER DOWN (v309).** The SUBS chip in a match is new: arrows up
  and down, SUBS, and a pip for each sub you have left (lit, ringed while one waits for a break, dark once used). A man
  tiring, or hurt, lights it amber with a count in its corner. Pressed, it opens a box under it: QUICK SUBS and how many
  are left, a ✕ to close it, then a row for each change it suggests, the man off with what's left in his legs as a bar
  (HURT for a hurt man) and the man on, with both men's ratings at that spot on the day (the rating less what each has
  lost to tiredness), so you can see the change is worth making. A change waiting for a break reads AT THE BREAK. With
  nobody tired it says so and offers the most tired man (FORCE SUB); ALL SUBS is always at the foot. On a phone the box
  stays on the screen.
  In the papers, LATER on a bid for one of your men, your own bid, a buyback deal or a loan now puts it down: it leaves
  the pile and waits in Transfers, Offers, under PUT DOWN (the Offers tab counts them), till you READ IT and answer, or
  the deal lapses. It isn't in next Monday's pile again. Contracts, sponsors and men who want out still go to the bottom
  of the pile, and so does everything before the Transfers building is up.
- **A FITNESS REPORT ON MATCHDAY, AND FRESH LEGS IN (v308).** The morning of each of your games, under the table in
  the matchday papers, comes THE FITNESS REPORT: your nine's fitness on average, how many are tired (under 70%) and
  worn, the bench's fitness, then the nine man by man with what each has in his legs (green from 85%, red under 70%,
  WORN by a man worn down game after game). For each man under 85%, the worst first (three rows at most), it names the
  best man for his place today among the men not in your nine: his rating at that spot, as Selection shows it, less
  what he's lost to tiredness, and at least 10 points fresher; a keeper only for a keeper, never a man who's hurt. So
  the stand-in can be a man of another position who suits the spot. REST HIM makes that change (the tired man takes
  the stand-in's place, on the bench or out of the squad), PUT HIM BACK undoes it, REST ALL makes every row's change,
  and TO SELECTION opens Gameplan's Selection to do it by hand. It needs no answer: go on without it and it's one to
  read. The hub's word on tired men now points to Gameplan · Selection and this report, not Training.
- **SHORTER BUTTON MEMORY; A SHOT FROM DEEP SLOWS LIKE A PASS (v307).** PASS pressed with the ball on its way to you
  is kept 1 s now (it was 2), and only while the ball is still coming your way: knocked off its path, left to roll on
  past him or bobbling away for more than 0.15 s, and the press is forgotten, so a ball he picks up later is his to
  take, not passed on first time from a press you made before. SHOOT pressed before the ball is there waits 1 s (it
  was 1.6). A low shot no longer skids on regardless: its drag on the grass is by where it's struck. Within 31 m of
  goal it keeps the skid it had (0.3 of a pass's drag, so it carries to goal); from 44 m out it slows on the grass as
  a pass of the same speed does, and in between it's in between. So a shot hit by mistake in midfield dies on the
  grass as a pass would (struck along the ground from halfway it rolled on most of the way to goal). In the air
  nothing slows it, as before.
- **THEY MAKE SUBS TOO; FULL-BACKS AND KEEPERS PRICED BY LEVEL (v306).** In a career match you play, the other side
  has a bench of five now (its next keeper first, then its best fit men) and makes its own subs at a break in play,
  as yours come on: a man of theirs hurt goes at the first break, for the bench's best at his spot; a tired one
  (under 70% of his legs) from the 55th minute or at half-time, and one flagging (under 85%) from the 70th, when
  someone on the bench would do his job better on fresh legs. Two at a break at most, and one sub kept back for a man
  hurt till the 75th. Each is said under your SUBS chip in amber, their name first ("EAS ✚ Dagher HURT · Brady ON").
  Their men who come on get the game and its minutes. Full-backs and keepers cost more lower down: in Division 2 a
  full-back fetches 85% of what a midfielder of his rating does and a keeper 75% (it was 45% and 38% in every league,
  so a good one came at half what his rating was worth), the gap opening with his rating to 55% and 50% at the
  Premier Division's level. Centre-backs and holding midfielders are as they were.
- **WORN DOWN BY GAME AFTER GAME (v305).** Fitness no longer settles after a few games. Under it there's now wear: each
  game a man plays adds some (about 7% for an ordinary man, more with poor Stamina or past 30), and the more he
  carries, the less each day gives back, up to 60% less when fully worn. Days alone don't clear it: it halves each
  game he sits out (left out, on the bench or injured) and in a week without a game (pre-season, the winter break),
  and a new season clears it all. So a man who plays every game keeps sliding: with a game a week and no physio, 85% by
  the fifth game, about 70% by the twelfth, near 60% past the sixteenth (about 75% at worst with the best physio). One
  game out in five keeps him at 80% to 95%. His card says WORN once he carries a quarter or more, with what it costs
  him, and the hub warns when some of your nine are worn down. The computer's clubs rest their tired men, so their
  wear clears too. The Stamina Sim Sheet has the three rules as sliders, a Rested option and the wear line.
- **SPONSOR DEALS: YOUR LENGTH, A WAY OUT, AND RIVALS (v305).** Each offer comes with the firm's length, from half a
  season to four years, and LENGTH − + on it sets yours before you sign: a longer deal pays a little less a week (4
  years 15% less than one), a shorter one a little more. A deal always runs to the winter break or the season's end
  after that long, rounded up (signed five weeks into a season for a year, it runs to the next winter break). Under
  each deal, END EARLY: it costs 40% of the deal's fee for every league week it has left, so the longer it has to run
  and the more it pays, the dearer; tap PAY to be sure, or KEEP. A rival firm is nearly always waiting for a place that's
  already taken (v402; a few times a season before): signing it ends the deal it replaces at that price (for a
  board, the one you pick), and the offer says who and what it costs. A season target that ends at the winter
  break is paid at the break on half of it. The OFFERS and YOUR SPONSORS lists scroll now (they went over pages). And
  a fix: a season target on an ad board is paid at the season's end (v304 left it out).
- **SPONSORS PAY BY RESULTS (v304).** Every sponsor now pays by how you do, and what it asks for goes with its size.
  A local business wants a steady deal: some of its money every week and the rest for each league point you take, so
  a bad run costs a little and no more. The town's firms mostly do the same, or ask for a season target, or a place in
  the table. The bigger the firm, the riskier the deal:
  - **Table:** so much a week while you're in the top so many after a league game (a place better than you're expected
    to finish, two for a national company or a global brand), nothing below.
  - **Win runs:** a little for each league win, a big bonus for three in a row, and more for every win the run goes on.
  - **Big games:** a little a week, and a big bonus for every game, cup ties too, against a club whose global presence
    is over its mark (about the third biggest in your league; a global brand's the second).
  - **Global reach:** so much a week for every point of your global presence.
  - **Season target:** 60% of it a week, and a bonus at the season's end for a finish, wins, goals, clean sheets or crowds.
  Each is set so a club that finishes where it's expected to gets about what a flat fee would have paid: a steady deal a
  little less, the risky ones a little more. Do better and the risky ones pay far more; do worse and they can pay
  nothing. In one simulated season a side that finished 14th of 14 got 74% of the flat fee from a steady deal, 60% from
  a season target, 16% from win runs and nothing from a table deal. Each deal's row says what it pays, with a line under
  it naming the kind, its risk (SAFE, SOME RISK, RISKY, the colour of its edge) and where you stand on it now; the
  Monday papers' offer says the same. Deals signed before this version keep paying as they did.
- **THE BALL AT HIS FEET (v303).** Dribbling, the ball sits at his feet again. v302 had it riding a stride ahead of him at
  pace, about 15 px off his body running and 19 flat out. Now it's about 6 and 8, each stride's knock taking it out and
  him catching it up, and it still never drags back inside him the way it did before v302. The better he dribbles, the
  closer it stays. Two new dials, Dribbling: ball off his feet and Dribbling: in closer at pace, are on the Trap Lab's
  TUNE with the stride's knock, to try other distances.
- **THE FIRST TOUCH, CLEANED UP (v302).** Three of the nine changes tried on the Trap Lab sheet (A, B and G), for your
  men and the computer's alike:
  - **Every ball on the grass comes to his foot.** Standing or on the move, it now meets him at his front foot, where it
    gets to him, instead of being pulled in from the edge of his reach or caught a frame late inside him. The ball no
    longer jumps at the touch.
  - **No step onto a ball already at his feet.** Just after a clean touch, with the ball sitting at his feet and going
    with him, he stays where he is instead of stepping onto it, which put the ball inside him.
  - **The ball rides with him.** Carried at pace it now sits 0.6 to 0.7 m in front of him instead of being dragged back
    against his legs (it was inside him in about one carried frame in nine). Standing, it's where it always was. In test
    matches the ball changed hands about as often as before.
- **LET IT COME TO HIM (v292).** Taken in his stride, a ball now comes right in to your man's front foot before he
  knocks it on, whatever his Ball control. In v291 it was knocked on the moment it got into his reach, as far as 1.6 m off
  him with a good touch, so it looked to bounce off a forcefield round him. One going past beside him he takes at its
  nearest.
- **THE MIDDLE KEPT (v292).** When the middle man of a back three steps out to the man on the ball, the other two close
  in and play as a back two, one of them on the striker, so the space he left isn't a free ball to the centre-forward.
  With a midfielder near enough to take the man on the ball, the centre-back stays and the midfielder goes.
- **IN BEHIND, FLAT OUT (v292).** One of the computer's men through on the ball, nobody but your keeper in front of him
  and someone chasing, sprints for it, tired or not, and doesn't stop to shield it out there. In computer-v-computer
  matches the man in behind on the ball sprinted 82% of the time, up from 19%.
- **SNATCHED AT (v292).** A low cross volleyed first time goes off line more and comes off slower, and now and then he
  drags it wide or skies it over the bar: about half of firm low crosses on target, from three in four. A ball rolled to
  his feet is as easy as ever, and headers haven't changed. Through on his own on the keeper, a man snatches at it now
  and then too, less often the better his composure in front of goal.
- **SAVE SLOTS (v292).** The save mark is a gold game cartridge on its own dark tile (the blue disk was lost against the
  blue behind it), and the slot box sits in the middle of the screen on NEW GAME and LOAD GAME.
- **TAKEN IN HIS STRIDE (v291).** A ball your man runs onto, head-on or from the side, is knocked on in front of him
  as he goes, the way a player takes a pass in his stride: he keeps his pace and is back on it a few steps later. The
  better his Ball control, the closer and truer the knock; a poor touch knocks it further and a little off line. A ball
  from the side bounces off his foot into his path instead of going into him. Before, a ball met on the run could end up
  under or behind him, and he had to stop, gather it and set off again. Standing still, or with the ball above his waist,
  he takes it as before.
- **A DRESSING ROOM YOU HAVE TO EARN (v291).** The side's mood moves each week a third of the way to where three things
  put it: its men's moods, its last six results judged against what the room expected (a win lifts it, a draw only
  against a better side, a defeat it didn't expect hurts most), and how the men get on (its fit). A captain the room
  likes, two natural leaders or charismatic men in good spirits and team players help; a captain it doesn't rate,
  hot-heads, the easily frustrated, anyone who wants out or has turned sour, more than three big egos, and a leader who
  is low himself (his mood spreads) all hurt. Lifts count for less the happier a man or the room already is, a fall
  slows near the bottom, and each man drifts back to his own level, which depends on his character. Benched men who
  expect to play sour faster. Before, it climbed every week a leader was in it and sat at the top whatever the results.
  A season's sums: champions run about 8 to 8.5; a mid-table side left alone slides to 4 or 5 as its bench sours; a
  losing side you talk to, answer the press for and keep together holds 5 to 6, one left alone sinks to 2 or 3. A low mood
  now costs a man a third of what it did (0.9 off each attribute at worst), so a bad run can't spiral a side into
  losing every game. The dressing room card shows RESULTS and FIT under the mood, each a tap for why.
- **SLOWER BACK TO FITNESS (v291).** Between games a man gets back a share of what he's short each day (16% with no
  physio up to 25% with the best) rather than a set amount, so the first days give the most and the last of it comes
  slowly. Playing every week he settles short of fresh, about 90% with no physio and 95% with the best (less with poor
  Stamina or past 30), and a week out puts him nearly back; with midweek cups he's soon nearer 70% unless you rotate.
  Before, every man but the least fit was fresh for every weekend game.
- **YOUR STARTING FORMATION (v282).** A new career has a fourth step, FORMATION, after the crest: the sixteen shapes,
  four by four, and the one you pick drawn on a pitch in your kit with each man's position on his shirt. The career
  starts in it, and your first squad is dealt for it, with a man of the right position for every spot: a 3-3-2 gets two
  wide midfielders, the 3-2-3 (2) two holding men, a back four two full-backs. It is 3-3-2 unless you pick another, and
  you can change it any time in GAMEPLAN. The computer's clubs are dealt as before.
- **THE GROUND PART BY PART, AND THE FANS' THREE NUMBERS (v281).** The stadium is built part by part. Five levels:
  the Bleachers (free), Four stands ($500K), the Park ($900K), Covered stands ($7M) and the Grand stadium ($35M), each
  with its parts: the stands and their tiers, extensions, ad boards, the corners, the away sections, two VIP sections,
  the owner's box and a roof. A level's NEEDED parts are built before the next level (BUILD THE n NEEDED FIRST), then
  its clubhouse and its price; what comes with a level is built at once. A new club has 900 seats (2,400 with the
  bleachers' parts), the grand stadium 45,300. From the Park each stand has its own price and its name is open to
  sponsors once it has its second tier, and the East or West can be a terrace: 35% fewer seats, three-quarters of the
  price, the fans' loyalty 3 higher; the first change free, every change after $50 a seat; a terrace brings a tifo to
  a cup tie, a playoff or a derby at home. Covered stands bring the corners, 300-seat away sections in the North and
  South (the visitors' fans at the going rate, six in ten of them, every seat for a cup tie or a derby), a 600-seat
  North VIP section to buy at four times the rate, and the ground's name for a sponsor; the grand stadium a South VIP
  section, the owner's box (global presence +4), ads by the goals and at the corners, and a roof (for the look of it:
  the game has no weather yet). The Stands tab lists the level's parts, the NEEDED first, two to a row; a stand tapped
  lists its own. The executive boxes and the members' club are gone. A save keeps its level, with every part it needs
  built, its VIP seats and roof, and at least as many boards as it had.
  The fans are three numbers now: FANS (everyone who follows the club, 5,000 for a new one (v294), 2 million (v297) for a usual
  Premier Division side), LOYALTY (0 to 100, 35 to start and the normal (v296; 55 before)) and GLOBAL PRESENCE (0 to 100, the league's usual 5, 12, 25,
  45). Presence says how many fans live abroad and how far the following grows (it doubles for every 10 points over
  the league's usual; 12 before v294), and moves the TV money (70% to 160% of the league's) and the sponsors who call. Loyalty says how
  many of the fans near the ground would ever come, what they'll pay (at most 1.5 times a section's rate and a bit
  more the more loyal: $51 for a $25 seat at 35), how little a dear ticket puts them off, and the shirts they buy (every fan
  buys: 33 cents a week near the ground, 6 abroad). It settles by the table (25 to 45; v296), the terraces and the hometown
  and academy men in the side, lower the more fans live abroad (v294), rises with wins (more at home and on a run),
  falls with defeats and dear tickets after a loss, and swings more in a derby; new fans come in less loyal (v294); a
  gain above 35 counts for less the higher it is (v296). A
  title brings 10% more fans and presence, a cup 8%, promotion 15% and 5 loyalty (v297; 15% and 40% in v294 to v296; 10%, 5% and 30% before),
  a win 1% more fans (v297),
  relegation costs 8; a favourite sold costs 5 loyalty, a star signed brings 1% more fans; the Player of the Year 4%,
  the Golden Boot and Glove 2%, the Player of the Month 1%; the press conference and the community move loyalty. The
  going rate rises up to half as much again when more want in than there are seats.
  THE HOME CROWD: a loyal crowd lifts the side at home. Loyalty 30 to 45 (v296; 40 to 60 before): +0.5 stamina and
  composure; 45 to 70: +1 to both, +0.5 defensive IQ; 70 to 100: the same and +0.5 to tackling, slide tackling and
  interceptions (v370). The computer's clubs get the same by how full their ground is (40%, 60%, 80%), the
  Premier Division's no higher than the middle band, a club abroad the middle band.
  The Ticket tab's tiles are FANS, LOYALTY, PRESENCE and LAST CROWD (the gate a tap on it), its head the going rate, and
  each section its rate and the most it can cost. A save from before has its fans worked out from its old count.
- **THE ELASTICO IS AN S (v280).** Draw an S: out to one side, then back across to the other, and he goes out the
  side it swings to last (an S ahead that bulges right then left takes him out to his left). Drawn across him, he goes
  the way it runs. The curl round behind him that was the elastico since v276 is nothing now, so a roulette's circle
  not quite closed is never taken for one. A flat S still counts; a stroke ahead with a wobble in it is still a knock-on.
  The SKILL MOVES page draws the S.
- **THE BACK POP, AND THE RAINBOW OFF IT (v279).** The drag turn is a right angle now: a stroke back, then a
  turn of about 90 degrees (65 to 115) to the side, and he goes out mostly sideways. A wider corner is the rainbow's or
  the V drag's, so the two no longer get mixed up. A new move at four stars, the BACK POP: tap SKILL while he drags the
  ball back (or just after, a quarter of a second), and he rolls it to his heel and pops it up behind him, about chest
  high. The rainbow is drawn off that ball only (back, then ahead, while it's up), and flicks it over his head and the
  man's; drawn off a ball at his feet it says RAINBOW: BACK POP FIRST. The computer's men still do the rainbow in one
  go. The SKILL MOVES page lists fifteen moves; the back pop's drawing is the drag-back's stroke with a ring and TAP at
  its end. The drawings under the clips are the right way up again: since v246 they were drawn upside down and cut
  off at the top, so the drag-back seemed to go ahead.
- **EXHIBITION OPPONENTS AT THEIR OWN STATS (v278).** An exhibition's opponents play with the stats their players
  have, as in the career. Since v242 every one of them had +3 on every stat (ELITE), which made them too hard to beat.
  The computer still plays at CHAMPION; only the boost is gone, for settings kept from before too.
- **THE SKILL MOVES IN ONE COLUMN (v277).** The SKILL MOVES page lists the fourteen moves in one column on the right
  again, nine in view; the list scrolls to the rest. Picking a move leaves the list where you scrolled it, and opening
  the page brings the move last picked into view.
- **THE SKILL MOVES SHEET, IN THE GAME (v276).** Fourteen moves now, in order of the stars they need. One star: the
  knock-on and the shield (SKILL held still), so every man has them. Two: the drag-back, the V drag (a sharp V back
  behind him and out ahead the other side) and the ball pop (a tap on SKILL: up to about his waist, on with him). Three:
  the croqueta and the roulette (both slow him now), the drag turn (an L back, then to the side; v279: a right angle) and the juggle (a tap
  with the ball up in his reach, truest at his knee). Four: the sprint croqueta (the L at a sprint, hardly any pace lost)
  and the elastico (one curl now: out to one side, round behind and out the other). Five: the rainbow, the sombrero
  (drawn off a ball pop, his back to the man) and the sprint roulette (the circle at a sprint). The Cruyff turn and the
  heel flick are gone. A popped ball goes over a slide tackle and he skips over the man on the ground; at his feet, the
  slide still wins it. A tap costs 1% of his stamina, a drawn move 3%, and the sprint moves keep him sprinting. The SKILL
  MOVES page lists all fourteen, in two columns of seven so nothing scrolls, with a clip and a line on how; the
  computer's men pick from the same list by their stars.
- **THE STADIUM'S WORDS SET STRAIGHT (v275).** The PARTNERS tile says what they do: the same sum all season, more the
  higher the league (it said your place in the table counted; it never did). MORE BOARDS says its $20,000 floor. A
  local business has no fee for the ground's name, since it never gets to name it: a town firm at the least.
- **GAMEPLAN, AND FINANCES GONE (v274).** A new rail button, GAMEPLAN, with three tabs that share one pitch at
  the same size. FORMATION: with the ball and without, the shape, and a box with the man you pick: where he plays
  now and his rating there, and where he'd go (the spot under your finger or mouse, his rating there); once moved,
  where he was and where he is. Every other spot shows what he'd be worth there. BEST 9 is a small button, bottom
  right. SELECTION: the bench and the men not taken in a list on the right, your quick subs under it. Tap one man
  and then another (on the pitch or in the list) and they change places, or drag one onto the other. Press + and
  pick a man on the pitch and one on the bench, either first: the pair fills the first free quick sub (the last when
  all three are set). Drag a quick sub onto another to change their order; tap one for its pop-up: suggest it when
  his stamina is under a mark, when the match is past a minute, either or both; CHANGE or REMOVE it. A man carried
  to the top or the bottom of the list scrolls it on, so any bar can be reached. TACTICS: the
  width, the style and the instructions. TRAINING keeps the pitch and the coaches. FINANCES is off the rail: the
  contracts are a tab of the SQUAD (MOOD and CONTRACTS), the sponsors a tab of the STADIUM. The clubhouse's levels
  are buttons, each one's cost under it; the right shows what the level picked has (yours: everything open now) or
  would unlock, with UPGRADE for the next; your bank is top right, no money against the next level. The news, the
  fixtures and the league scroll instead of going over pages (the fixtures from two games before your next). On the
  transfer list: DIVISION is a menu (your own division, or the Champions Cup while you're in it), then POS and TEAM;
  a position picked, its types are chips under them; SORT is an icon on the right; IN BUDGET is gone. In a match,
  the quick subs chip's arrow is on its left, clear of the chip beside it.
- **$350,000 ON THE NEW CAREER SCREEN (v273).** The line under your name and your club's says you start with
  $350,000, what a career has in the bank since v271 (it still said $20,000).
- **YOUR NOTES ON THE TEMPLATES (v272).** The STADIUM SUMMARY and FUND SUMMARY have SKIP and NEXT side by side
  along the foot (SKIP brings in every line still to come at once), then CONTINUE alone. The paper warning's slips read
  READ THEM and CONTINUE WITHOUT READING (GO ON ANYWAY before), and the papers' slip reads BACK (PUT THEM DOWN before).
  YOUR PLAYERS' columns are PLAYER (his number, name and place together), RATING, GOALS, SHOTS, ASSISTS, PASSES,
  PASS %, TACKLES and INTERCEPTIONS: ON TGT and SAVES are gone. SETTINGS has no CAMPUS MENU: the buildings are always
  down the left.
- **$350,000 TO START (v271).** A new career's club has $350,000 in the bank, not $250,000. A career already
  under way keeps the money it has.
- **REFRESH LIST (v270).** The button under the men to hire (NEW MEN NOW since v265) reads REFRESH LIST, with a
  circular arrow on it, on Training's Staff tab and the academy's COACH tab. It works as before: an agency's fee for a
  new list now, once every three weeks, the six weeks to the next list starting again.
- **SQUAD (v269).** A page on the rail in STAFF's place, for how your players feel. On the left, the dressing
  room's mood and every man as a row, the unhappiest first: his mood's number, why under his name, C or VC for the
  armband, and SPOKEN once you've had a word with him this week. A badge over them for the unhappy and one for those who
  want out, and the SQUAD button counts them on the campus. On the right, with nobody picked, the dressing room: its
  mood, what it's worth to each man on match day, the captain and his vice, how many are delighted, content, settled,
  unsettled and unhappy, who wants out and who's waiting for a word. Tap a man and his card opens on its PERSONALITY
  side: his mood and why, TALK TO HIM (once a week), his character, the armband (C or VC, now on every one of your own
  men's PERSONALITY side too) and the traits that have come out. Tap him again for the dressing room. The coaches are
  Training's again, its fourth tab: Tactics, Selection, Pitch and Staff.
- **New coaches once every three weeks (v268).** NEW MEN NOW on the Staff page (and the academy's COACH tab) can
  be paid for once every three weeks, each list on its own; in between the button reads AGAIN IN 3 WKS, 2, then 1, and
  can't be tapped. The men still come new by themselves every six weeks, and a paid list starts those six weeks again
  from the week it was paid for.
- **Pace off the floor (v267).** A man's Speed and Acceleration under 5 (10 on the sheets) come up part of the way:
  each keeps six tenths of the way under 5, so a 1 is a 2.5, a 2 a 3, a 3 a 4 and a 4 a 4.5. From 5 up nothing moves,
  and the quickest are as quick as they were. It's the lower leagues it changes: a new career's Division 2 has nobody
  slower than 2.5 (there were men at 1), the slowest tenth at 3 where they were 2, and its middle man at 4 where he was
  3.5. A man is still made to his rating, so one lifted off the floor is a touch lower in the rest of his game; an
  exhibition side's men are lifted too (a side kept from before as it was saved). Age takes a man's legs no lower than
  2.5. A career saved before has every outfielder's pace lifted once, his best and his ceiling with it, and is rated
  again: a slow man comes up a point or so, on the same wage. The keepers are as they were, and the stars as the sheet
  has them.
- **Each stand its own level (v266).** On the Stadium's Stands every stand shows its own level as pips, and the
  ground's BUILD IT is the total upgrade: every stand short of the new level comes up to it, with the boards, the
  premium seats and the roof that come with that ground. From the big bleachers on, a stand's panel has STAND LEVEL in
  place of MORE SEATS: a stand can go one level ahead of the ground on its own (+960 seats and $756K for the North or
  South Stand at the big bleachers), for its share of seventy percent of the next ground's price, once the clubhouse
  that level needs is built; then A LEVEL AHEAD until the ground catches up. The ends are on the plan before they're
  built: a tap on one opens its panel, NOT BUILT, and BUILD IT puts up an open terrace ($294K at the big bleachers).
  The ground's next level costs that much less for each stand already built up to it, so a stand built early costs
  nothing extra (the East End and the North Stand early, $1,050,000, and the covered stands $1,950,000: $3M either
  way). Nothing ever comes down. A stand ahead sells its own seats at its own level's price from the next home game,
  its name is open to sponsors once it's a covered stand (its level 3, whatever the ground), and a covered North Stand
  is what the match shows. The bleachers are one stand and go up with the ground. A career from before keeps every
  stand at the ground's level and the seats MORE SEATS built.
- **A stand of its own, and the sponsors in two (v264).** On the Stadium's Stands a tap on a stand lights it and
  opens its own panel on the right: its name (THE GROUND to go back), its seats (what's been built on it as a pill),
  the crowd in it at the last home game, its name's sponsor (FREE, or the covered stands it waits for) and its boards
  (a chip each, a bare one FREE). MORE SEATS extends it by a tenth of its seats, three times at each ground, each time
  a quarter of the first price dearer ($72K, $90K, $108K for the bleachers; $400 a seat at the field to $2,500 at the
  grand stadium); MORE BOARDS puts another ad board along it, two at most, for eight weeks of the least a board pays
  now ($20,000 at least). What's built counts in the ground's seats, the seats each stand sells and the boards round
  the pitch; it stays when the ground goes up a level (the bleachers' to the North and South Stands), and a new ground
  can be extended three times again. A board signed goes along the first stand with a bare place. A tap on the stand
  again, on the pitch or on THE GROUND goes back to the ground, whose tiles are SEATS, LAST CROWD and BOARDS (no FANS:
  the Ticket tab has them). Building the ground and its stands is in the week's money as Building and decorating (a
  new ground was Anything else). Finances' Sponsors: the money on top as before, then YOUR SPONSORS (each deal, the
  stand a board is along, and what's OPEN or waiting for the cabin or a bigger ground) or OFFERS (who calls, and the
  offers waiting, SIGN or NO), each with its count, OFFERS in the warning colour while some wait.
- **The career's pages rearranged, and the Clubhouse a town hall (v263).** The rail down the left: CLUBHOUSE,
  TRAINING, STAFF, STADIUM, TRANSFERS, FINANCES, then the physio, the scouts' house and the academy. The Clubhouse is
  one page now, like a town hall: on the left its picture, the clubhouse it is and its level, its four levels in a row
  (the next with its price) and your money against it; on the right, what the next level unlocks, a row each (a
  building it lets you put up, marked NEW, or how far one can go then; the decorations with clubhouse 3, the shirt
  sponsor with the cabin), and UPGRADE with its price. Nothing else to build on it: each building is built up on its
  own page. At the hall, EVERYTHING OPEN. TRAINING has Tactics, Selection and Pitch; STAFF, its own button, the
  coaches. FINANCES has Overview (the bank, a week's money, the wages and the season's transfers as tiles, the books
  under them), Contracts (the squad and their deals, the Clubhouse's Squad before) and Sponsors (the Stadium's before).
  The Stadium has TICKET (the ticket rate a stand, its − and +; no BACK TO THE GOING RATE) and STANDS. The hub's NEWS
  box opens the news, its FIXTURES box the fixtures and the league table, its CLUB OVERVIEW (MORE ›) THE CLUB: the
  club now, its history and its records. DECORATE is a button on the campus beside PAPERS, a padlock on it till
  clubhouse 3. FINANCES counts the men asking for a new deal and the sponsors' offers waiting, and the campus's lines
  about them say Finances.
- **Selection by swaps, nobody hurt picked, and a TEAM filter (v262).** On Training's Selection a man dragged onto
  another and the two change places, wherever they are: in the nine, on the bench or among the men not taken (on the
  bench and in the rest he used to go in where he was put, the others moving along). The bar he'll land on is lit
  while he's carried, red if he can't go there. Nobody hurt stays in the nine or on the bench: whenever the side is
  read, the best fit takes a hurt man's place (from the bench, else the men not taken), and a hurt man dragged at the
  nine or the bench moves nothing and a note says he's injured. Transfers' Search has a TEAM filter: ALL, or one club
  of the division, its men only, its code on the button; another division puts it back to ALL. And the hub's
  Clubhouse button is plain: its name, no bar, no count, no next price.
- **The hub's menu, and a cash shop (v261).** MENU on the career hub opens a pop-out list under it, in the
  templates' look: NEXT WEEK, CASH SHOP, BACK TO MAIN MENU and BACK, the week in its well. NEXT WEEK does what the
  week's button does on a Monday (on to the matchday, or the next week in pre-season and the winter break); on a
  matchday's morning it waits for the game (AFTER TODAY'S MATCH), and after the season for its review. BACK TO MAIN
  MENU goes to the start menu, as MENU did before; BACK, a tap off the box or Escape closes it. THE CASH SHOP, for now,
  puts money straight into this career to try things with: +$100,000, +$1,000,000, +$10,000,000 or +$100,000,000, your
  money in its well, saved at once and on the week's money as its own line (Cash shop).
- **Training's Tactics as its template (v260).** Three boxes of four columns, no frame round them: the pitch with your
  nine on it; the nine as rows, the rating, the place and the name, with THE BENCH · 5 at the foot (a tap turns the rows
  over to the bench, and ON THE PITCH back); and the side's tactics, WITH BALL and WITHOUT, SHAPE, WIDTH and STYLE, then
  the man you've picked (his figure, rating, fitness, places and six numbers, SWAP), and INSTRUCTIONS and BEST 9 at the
  foot. Every man, on the pitch or in the rows, can still be dragged onto another or picked and swapped: a man on the
  bench's rows dragged onto one on the pitch comes on for him. A man tapped is lit on the pitch and in the rows both.
  The men on this narrower pitch are narrower too, so a line of four fits and WIDE has room to spread them. A rating
  opened on his card has the box to itself (each part's name over its bar), the row of tactics back when it shuts;
  with the side's instructions up, WITH BALL and WITHOUT stay and SHAPE, WIDTH and STYLE step aside. On a phone 700
  wide or less the man's box is five columns and the rows three.
- **The stadium as its templates (v259).** No frame round its tabs now. Money has its four figures as tiles across the
  top (fans, seats, the last crowd and gate), then a box: TICKETS in a well, a panel a stand with its seats and its price
  between - and +, BACK TO THE GOING RATE, then THE BOOKS and their sections, a well each over their rows, a page at a
  time. Sponsors has what sponsors, partners and the TV pay as tiles, then a box: who calls, a row of choices, then the
  boards and the shirt, the stands and the ground's name as rows. Stands is the ground on the left (its plan and the
  North Stand as it is) and on the right its level, its figures, its levels and BUILD IT.
- **Scouting's Reports and Assignments, the Academy's Prospects as their templates (v258).** Reports is a list and its
  man, as on the market: how many you've scouted in the list's well, the columns with POT, and the man you pick in short
  (MAKE A BID, or OFFER A DEAL for a free agent); with none yet, NO REPORTS YET in a panel. Assignments has the scouts'
  house on the left with how far its reports go, and on the right the four leagues, each its price and a row of four
  buttons, GKs, DEFs, MIDs and ATTs. Prospects is the lads a row each with what they could become, the one you pick in
  short (his rating, what he could be, his mood and fitness) with RELEASE and PROMOTE at the foot.
- **The transfer market as its templates (v257).** Search, Free agents and Selling are a list and its man: the list's
  well says how many, with the window as a badge (WINDOW OPEN and its weeks, or WINDOW SHUT); the filters in one row of
  28 (each says what it's set to); the columns and the rows you tap. On the right your budget, then the man you pick in
  short: his figure, name and what he plays in a well (a tap opens his card, ◀ back), his numbers as rows, and the
  buttons at the foot: SCOUT and MAKE A BID (SIGN HIM once agreed) on Search, OFFER A DEAL for a free agent, SET A PRICE
  and PUT UP FOR SALE (or TAKE HIM OFF) on Selling. Bids is two boxes, OUT NOW with your budget under it and HOW THEY
  WENT with the season's count as a badge; Offers is one box, FOR YOUR MEN. With nothing in them they say so in a panel,
  what it means a tap away.
- **Training's Selection and the Staff as their templates (v256).** The Selection is three boxes, no frame round
  them: the nine on the pitch (five columns); the bench's five over the men not taken, three of them to a page with ◀ and
  ▶ by their heading (four columns); and your three quick subs with HOW IT WORKS under them, a tap away (three columns).
  Every man is a bar 28 high you tap or drag as before (26 on a short phone), the one picked lit; a man dragged in among
  the men not taken shows on his page. The Staff is a list and its man in three: your posts as rows down the left (the
  post of the man you've picked lit), how many there are to hire and when new men come at its foot; the men to hire
  in the middle; the man picked on the right, his rating and wage as rows, what he's good and poor at, and HIRE (or
  RELEASE, for yours) at the foot. The academy's Coach is the same, its one post.
- **A building's page as its template (v255).** Training's Pitch, the Physio, the Scouts' Network, the Academy's
  Facilities and a building not put up yet share it: on the left, five columns, its picture, its level in a panel (lit
  at the top; NOT BUILT and the clubhouse it waits for), its levels in a row (done ✓, the one it's at lit, the next with
  its price, one its clubhouse isn't up to locked) and what the next costs against your money; on the right, seven,
  WHAT IT DOES (AT LEVEL 1 before it's up), its numbers as tiles two to a row with what the next level makes them, and
  the one button bottom right: BUILD IT and its price, CLUBHOUSE when that's what it waits for, AS GOOD AS IT GETS at the
  top.
- **Decorate as its template (v254).** The trees, the garden and the plaza as cards three across, four columns each,
  two rows to a page: the thing in a well, its name and how many you have out and in store, and its buttons at the foot,
  PUT ONE OUT when there's one in store and BUY with its price (dimmed when it's more than you have); the pages at the
  foot of the page.
- **The Clubhouse's News, League and Fixtures as their templates (v253).** Each is one box across the page, its head on
  every page and the pages at its foot inside it. News: the season and the week in its well, then a row a story, the
  week small over it, newest first. League: the four divisions a row of choices at the top, the table in rows of 24 with
  your club lit (the places that go up, play off and go down marked), then the division's top scorers and its last
  results, each from a page of its own. Fixtures: the competitions you're in as a row of choices (your league, then each
  cup; NO CUPS beside it when there's none, why a tap away). Your league is the season in order, your cup ties in the
  midweeks between, each game at home (its mark) or away, its result, NEXT, or their rating; a cup is how far you've gone,
  then its rounds, and in the Continental Champions Cup your group's table.
- **The Clubhouse's Squad as its template (v252).** Two boxes, no frame round them: the list seven columns wide, the man
  you pick five. The list's well says how many and the wage bill, with the deals ending as a badge; under the columns'
  heads every man is a row of 28 you tap, the one picked lit, eight on the screen and the rest a swipe away. Nobody
  picked, the right box has the lineup on its small pitch (a man held in the list and dropped on a spot goes there). A man
  picked, it has him in short: his figure, name and what he plays in a well, his rating, mood, fitness, wage and deal as
  rows (each a tap from its sentence), SELL and NEW DEAL at its foot. A tap on his well opens his card, its four sides as
  before, with ◀ back to him in short; NEW DEAL opens it on its DEAL side; SELL takes him to the transfer market's
  Selling.
- **The Clubhouse's Club as its template (v251).** Three boxes of four columns, the page's height, no frame round them.
  THE CLUB NOW: the bank, the fans (▲ ▼ by your last game), a week's money and the dressing room; under it HISTORY:
  seasons, promotions, titles and where you are now. Each is a row with its mark, and a tap says the rest. THE BUILDINGS:
  a row each, tapped to go to it; the clubhouse first and lit, MOVE IN with the next one's price (red while it's more than
  you have), THE HALL once it's the best; a building waiting for a clubhouse NOT BUILT, with a lock. RECORDS: the club's
  seven, the record on the right and who holds it beside it, the biggest win's club by its code (its name a tap away).
  The tiles, the form dots, the campus strip, the clubhouse's path and the season chips are gone from it.
- **A building's frame and the season review as their templates (v250).** Every building's page has the templates'
  header: CAMPUS two columns wide with its back mark, the title at 18, the tabs on the right, each a button 36 high (the
  open one lit). The season review: where you finished at 28 in a well over the middle of a box across the page, with the
  season and division at its top left and what it meant under it; the prize money, your top scorer and next season in three
  boxes under it. Then a box a page, no frame round them: the cups and the sponsors' bonuses, the awards (each with its
  mark, your own Player of the Year lit), your squad a year older in two columns with who left and retired under it, and
  around the leagues; a box that runs long goes on over the next page. NEXT four columns wide at the foot, the arrow back
  beside it, START SEASON on the last page.
- **The career's story cards and the signing overview as their templates (v249).** The phone call, the chairman, the
  hometown hero and the wonderkid each come up in a box over the career home: a face in a well at its top left (the phone
  ringing, then still, for the call; the man himself for the hero and the wonderkid), the title beside it, what's said
  under it, and the one button filled at the foot on the right. The hero's card has his name, his rating and his wage in
  rows and a line on who he is; the wonderkid's is ten columns wide, his name, rating and ceiling by his face, where he
  plays and how in rows of chips across it (the one picked lit), SIGN HIM bottom right. The overview of a man you've just
  signed or kept: a box ten columns wide, his figure in a well, his name, what he is and where he is in your squad, his
  rating at 28 in a well with what he could be beside it, his deal in rows on the right, his six as tiles, SEE HIM IN THE
  SQUAD and DONE along the foot.
- **After a match as its templates (v248).** THE RESULT: AFTER THE MATCH along the top; a box across the page with each
  club's crest 16 in from its side, its name between the crest and the score and pushed to it, the score at 28 in a well
  over the middle four columns and who won under it; then a box for each side's goals (the scorer and the minute, a row of
  them, a tap on one for the whole of it, the assist included; your injuries under yours) and, in the last two columns,
  where it leaves you: the table and the places it moved you, or how the cup or the playoffs stand. NEXT bottom right.
  YOUR PLAYERS: every column as before in a box across the page, the heads in its well, a row of 22 for each man, your
  best lit and starred, both sides' totals under them; when it runs to a second page, the page turner sits under the box
  by CONTINUE. The FUND SUMMARY: a box eight columns wide, the lines in rows of 24 (what came in green, the wages red),
  the week's net, then what's in the bank with the fans gained or lost after its words; CONTINUE along its foot. The
  Stadium Summary in the same box, across the page. THE PAPERS: the cuttings pinned in a pile over the hub, darkened --
  the one you're reading on top, tilted, its foot torn; the next three under it with only their stamps showing; a sticky
  note at the left with how many are left, in marker; the answers on paper slips along the cutting's foot, taped down,
  PUT THEM DOWN first and the main answer last, in red. No day, week or morale over them: the dressing room's cutting has
  the morale by the week's change. A cutting with more on it than fits sets closer. The warning on going on with papers
  unread is a cutting on top of the same pile, GO ON ANYWAY and READ THEM on slips.
- **The labs and the match's cards as their templates (v247).** The labs: the match screen with a lab bar along the top,
  as the template draws it. EXIT LAB top left (where the score box is in a match), then the lab's name, how it's going
  (no balls yet, or the tally), your man and the menu along the header; every setting a button you tap through in one row
  under it, its name small and what it is now big, the ball (SERVE, or NEW) the lit one at the end; the hint, or the last
  go, under that, six columns wide in the middle. In the Shooting Lab your last shots have a box of their own on the right,
  YOUR LAST SHOTS over the goal. In a match: the menu is a card six columns wide (MENU and the score, the minute and the
  subs left to the left; TACTICS, SKILL MOVES, CONTROLS, SETTINGS, EXIT GAME and SIM THE REST in pairs, each with its
  mark; BACK TO THE GAME lit along the foot), and so is the menu at full time; half-time shows the crests either side of
  the score at 28 in a well, the numbers so far (a career's), SUBS and TACTICS with their marks, SECOND HALF lit; the
  quick subs box is four columns wide under SUBS, FORCE SUB and ALL SUBS full buttons; your corner's box is three
  columns wide, YOUR CORNER in its well, the − and + 28 square.
- **The Start screens as their templates (v246).** The first of the templates built into the game, the Start section's:
  every screen on the templates' grid (twelve columns 8 apart, 72 px in from the sides at 852 wide and less on a smaller
  phone, never inside a notch), with a header 36 high along the top (the back button two columns wide, the title beside
  it, any tabs at the right end), boxes under it in a thin light rim, rows 28 high you tap and 24 you read, and the main
  button bottom right. The title: the logo 64 high with NINE A SIDE under it, then CONTINUE, LOAD GAME, NEW CAREER,
  EXHIBITION and SETTINGS four columns wide, 36 high and 8 apart. NEW CAREER and LOAD GAME: BACK and the title, the three
  slots in a box over the stadium (56 high, the save mark, SLOT 1 · EMPTY or the club and its division; the red square
  beside a saved one deletes it). The career maker: CANCEL, NEW CAREER and CLUB, KIT and CREST along the top; YOU AND
  YOUR CLUB on the left (your name, the club, its three letters, then where you start), ON THE SCOREBOARD on the right
  (your crest, the score box, NEXT at its foot, START CAREER on the crest). A question (yes or no): the question at 16,
  a line on what it means, CANCEL and the yes. SETTINGS: one box with the list scrolling in it, each setting and its line
  on the left, its choices on the right (the one in use lit), BUTTON LAYOUT, SKILL MOVES and LABS as rows of their own,
  the credits at the foot. LABS: the five as a column. SKILL MOVES: the moves as rows with their stars on the right, the
  one you tap drawn and playing on the left. HOW TO PLAY: the eight in two columns of four (MOVE, PASS, SHOOT, CROSS;
  SKILL, DEFENDING, CORNERS, MENU), a mark, the name and a line each, the whole of it a tap away, BACK TO THE GAME
  bottom right. The icons are the icon sheet's whole solid set now.
- **The tactics cards' shadows behind them (v245).** On the match's TACTICS and PLAYER SWAP pages (and before an
  exhibition's kick-off), each man's card throws its shadow on the grass behind it, up the field and off to the right, as
  from a light at your back. Every shadow lies under every card, so a card always stands in front of its own shadow and
  its neighbours', and the shadows slide with the cards when WITH BALL or WITHOUT moves them.
- **The hub as the Hub template (v244).** The career's home is laid out as the templates page's Hub. Along the top, one
  bar with your crest and club ("Career mode" under it), the day and the week, the season and the division, and MENU;
  beside it, the week's button (NEXT WEEK, FORWARD TO MATCHDAY, or SIMULATE and PLAY MATCH on a matchday). The seven
  buildings run down the left, each with its icon and a padlock in place of the icon while it can't be built. The campus
  sits in a box in the middle, as wide as the box with the stand and the clubhouse in view, and PAPERS sits in its
  corner where DECORATE was, with the stories still to read in a red badge (dimmed when there are none). Under the
  campus, NEWS (the two latest headlines, and how many have come in since you last read the Clubhouse's News) and
  FIXTURES (your next three games, each marked home, a derby or a cup tie); a tap on either opens that tab of the
  Clubhouse. Down the right, NEXT GAME (the two crests and names, and the league's week or the cup's round, home or
  away) and CLUB OVERVIEW (league position, the season's record, funds, capacity, and the fans with an arrow for what
  the last game did to them). The icons are the icon sheet's solid set in one colour. NET/WK and the strip along the
  campus's foot are gone. DECORATE is the Clubhouse's last tab now, and MOVE THEM is on its screen; putting a
  decoration down still spreads the campus over the page. CAMPUS MENU: RIGHT puts the buildings on the right and the
  next game and the club on the left.
- **The exhibition as a face-off, the match's tactics in two, the ground filling up (v243).** EXHIBITION puts the two
  clubs face to face: each side's best man drawn in its kit (as he plays, not a shirt), his name, position and rating
  and the kit under the club's name, the side's rating in a small box, its shape and style in two chips, and VS on the
  line between the two. A switch on each side picks between the Premier League's clubs and the Champions Cup's, and the
  arrows go round that list; BACK is up by the title, TACTICS and KICK OFF along the foot. The match's tactics are two
  pages, a tab each. TACTICS is the field on the left, its men as cards standing up off the grass with a shadow under
  them, and the tactics on the right (WITH BALL or WITHOUT, SHAPE, WIDTH, STYLE, INSTRUCTIONS, then KICK OFF before a
  match or BACK TO THE GAME); there's no man's card and no bench on it, and two men tapped one after the other swap
  spots. PLAYER SWAP has the bench under the field and a stamina strip under every man: tap the man coming off and the
  man going on, see the two side by side (face, rating, stamina and their six face to face) and MAKE THE SWAP, a change
  of team before kick-off with no sub used. ALL SUBS and the half-time card's SUBS open PLAYER SWAP. A six's colours run
  from grey at 1 through white at 3.5 and green at 6.5 to blue at 10, wherever one is shown. After a home game the
  STADIUM SUMMARY has the ground from above beside its lines: every stand an empty box till its line comes up, then
  filling from the bottom as full as it was, with how many came and the percentage (the North Stand along the top, the
  premium seats in a row under it, the West End and the East End either side of the pitch, the South Stand along the
  foot; at level 1 the bleachers down both sides). Under the ground, how many were in and how full; under the lines, a
  running total that ends as what the gate took. And no button's words have a shadow under them now.
- **Your notes on the screen templates (v242).** SETTINGS is one list that scrolls, with no pages: MATCH LENGTH, CAMPUS
  MENU, HALF-TIME and TIPS, then BUTTON LAYOUT, SKILL MOVES and LABS. GRAPHICS, EXHIBITION OPPONENTS and TEXT SIZE are
  gone: the game is pixel art, an exhibition's opponents are ELITE (v278: at their own stats again) and the text is its usual size, even for settings kept
  from before with other choices in them. LABS opens a page of the five labs whose BACK goes to SETTINGS, and SKILL MOVES
  comes back to SETTINGS too; from a match's menu SETTINGS has neither (the menu has its own SKILL MOVES). Careers save
  themselves, so the slots have no export and LOAD GAME no IMPORT A CAREER, and the hub's NET/WK opens nothing now. A new
  career goes CLUB, KIT, CREST with NEXT (Enter too): a step not reached yet can't be picked, START CAREER is on the crest
  page only, the club's name is 20 letters at most, and ON THE SCOREBOARD shows the match's score box with your crest and
  short name, its strip in your shirt. In a match the corner panel and the subs' list are never up together: open the
  subs and the panel waits, back when they shut. With nobody tired the subs' list says "No one's tired yet" and FORCE SUB
  takes the most tired man off for the best on the bench for his place. After a match the cards have no "N OF M" over
  them, and the result's crests sit at the same place either side, a long name cut short between each and the score. The
  money comes (until v375) on two cards a line at a time, NEXT for the next line and CONTINUE once they're all there, scrolling when
  long: STADIUM SUMMARY (the fans in the ground, each stand from the cheapest seats to the dearest as fans x price, then
  what was taken at the gate) and FUND SUMMARY (v295: the game's own money -- the gate, the TV, a cup tie's prize, the
  partners and sponsors -- against the wages, and what it came to; until v294 the whole week from the bank to the bank). The
  season review turns its pages with NEXT and a small arrow back, START SEASON on the last.
- **A word before you go on with papers unread (v241).** Press the hub's button to go on (NEXT WEEK, FORWARD TO
  MATCHDAY and the rest) with papers still on the desk and a paper comes up first: BEFORE YOU GO ON, how many you
  haven't read, and the papers themselves, those that need an answer first and marked (four at most, then "and N more").
  READ THEM opens the pile; GO ON ANYWAY goes on, a decision you leave waiting in next Monday's papers while it stands,
  as before; a tap off it leaves things as they were.
- **Every window boxed as the match screen's (v240).** The menus, the career's windows and cards, the match report and
  the tactics take the look of the boxes along the top of a match: a dark outline, one thin light rim inside it and a dark
  see-through fill, with 6 px corners (a 2 px light rim over a darker one, on the window colour, with 10 px corners, before).
- **Keepers as their squads have them (v239).** In an exhibition or a career match each keeper now plays with his own
  numbers: before, both played with the keepers the game had loaded with (Reflexes 6.5 each, where a club's might have
  8.5 or 9.5). Two tests that failed most runs now measure what they mean to: a defender's read of a runner only while
  he's on the runner, and a midfield's lines in the order they stand while holding the block.
- **The sheets' changes (v238).** The stars' perks as the Signature Players sheet has them now (30 of the 33 with
  some; Torrent Hendrinks' numbers changed there too), and a False nine keener on a run in behind: 0.7 of a man with no
  lean either way, where he was 0.5, as the new Playstyle Tendencies sheet has it.
- **Seven more perks, and the near post (v237).** Wide vision (a pass before he's ready goes half as far off line),
  Last ditch (the last man back, his slide goes and reaches 20% further), Screamer (a shot from outside the box loses
  35% less of its pace), Cushion (his first touch on a pass from 25 m or more 30% cleaner), Contest (Strength +1.5 with
  the ball loose) and Pest (Acceleration and Agility +2 as the nearest of his side to their ball). What was Screamer, a
  long shot's curl, is Finesse now: a saved career's men and the stars who had it have Finesse. All regular: with
  twenty-six, about seven in ten outfielders have one. And from inside the box, off to one side, a shot at the near post
  sprays a fifth less and one along the ground at the far post a fifth more (a long shot, or one from the middle, as before).
  (v369: the near post a tenth more, not a fifth less. v374: a twentieth more.)
- **The stars' perks (v236).** Each star plays with the perks given him on the Signature Players sheet (three at
  most): 25 of the 33 have some, from Messiah Petita's Untouchable, Quickshot and Whipped to Van Veers' Aura Defense,
  Shot blocker and Clear head. Six have numbers changed there too (Luka Magic, Michaelangelo Donnatello, Messiah
  Petita, Torrent Hendrinks, Ryan Kane, Zacary Zayn), as the sheet has them now.
- **Ten more perks (v235).** Shot blocker (centre-backs: his block reach 30% bigger), Interceptor (a 20% bigger burst
  onto a pass he's cutting out), Clear head (headed clearances find a team-mate 50% more surely), Hook slide (a slide
  tackle pops the ball up behind him), Hold up (strikers: Strength +2 holding it up, Short passing +2 on the pass after),
  Engine (sprinting costs 20% less), Doctor from Ibiza (back from injury 75% faster), Big game player (composure +1 in
  cup ties and derbies), Clutch (Composure and Shot accuracy +1.5 in the last 15 minutes) and Phantom
  (defenders read his runs as if their Def IQ were 2 lower). All regular: with twenty, about six in ten outfielders have
  one. Tune how common each is on the Perks Master Sheet.
- **Perks (v234).** What a man does on the pitch beyond his numbers, a chip each on his card (a superstar's in gold; a
  tap says what it does). Regular perks come to men by chance -- each one his position can have, likelier for the
  playstyles it suits -- and stay his, three a man at most (a star too): Presser, Jumper, Whipped pass, Bend it like.., Screamer, Touch
  pass, Reliable, Fox in the box, Quickshot and Press resistant. About a third of defenders and midfielders have one,
  nearly half of the forwards. Superstar perks go to the stars you give them on the Signature Players sheet: Untouchable,
  Apex, Godspeed, Predator, Tiki taka, Maestro, Joga Bonito (v391), Aura Defense and Glorious Leader (one man with each of
  those last two at a club). Their numbers, and how common the regular ones are, are on the Perks Master Sheet. (A man's character traits,
  Natural Leader and the rest, are another thing and stay as they were.)
- **Each side's colour in the score box (v233).** By each side's score is a strip in the colour of the shirt it's
  wearing, the way the scoreboards on TV show a side: its change kit's when the shirts clash, as on the pitch, so
  Liverpool against Arsenal are their dark green. A faint light rim keeps a dark shirt (black, navy, a dark change kit)
  from vanishing into the box. Your side is still the top row.
- **On the pitch.** The man you control has a dotted green ring on the grass round his reach: how far from him he
  can take the ball, by his Ball control. A ball touching the ring is in his reach. The ring's bright while the
  ball's in it and faint while it's out of his reach. (It was a solid ring at his reach, always the same, and read as
  a marker under the man you're on more than as how far he can get to the ball.) The ring under whoever had the ball
  is gone. Since v190 it's drawn smooth -- round dots spaced evenly the whole way round, a dark edge just under them so
  they read on the light turf -- as are the other rings on the grass (the amber one on the man your cross is for, your
  corner's reticle, where your keeper's punt comes down); they were in the pitch's 2 px whole pixels, and the dots
  came out uneven, running together down the ring's sides. The ball is drawn in whole pixels like the players: white with
  dark patches, turning as it rolls, its patches amber while it's bending. It has a pixel shadow, and a solid ring
  marks where it will land while it's in the air.
- **A goal goes in the net.** A ball that crosses the line between the posts and under the bar carries on into the
  goal, and it's a goal once all of it is over the line. Play stops, but the ball doesn't: it runs on into the net.
  - **The net is 1.6 m deep**, with a back, two sides and a roof that falls from the bar to the back bar.
  - **Each part gives where it's hit**, the harder the shot the further: up to 0.8 m (20 px). It takes all the
    ball's pace on the way, eases it back off and lets it drop to the floor of the goal.
  - **Nothing goes through it** or out of the back.
  - The netting is drawn pushed in where it was hit, and it wobbles back after.
  - Off a post or the bar it comes back into play; wide of a post or over the bar it's out -- a goal kick or a corner
    (v138: before, it came back off the line there too).
  - **The near post and side netting are in front.** A ball in the goal, or a keeper on his line, is drawn behind
    the near post and seen through the near side netting. Before, they were drawn over them. Once the ball is in,
    every part of the goal nearer the camera than the ball is in front of it.
- **Defenders block shots.** A shot that passes close enough to a defender, below his shoulders, is blocked: it
  comes off his body or a leg, losing most of its pace, and it's a loose ball. How close is his block reach: 1 m
  (the Shot block: reach dial), a little more or less for his Def IQ, 22 px at Def IQ 1 up to 28 px at 10. The
  difference is kept small on purpose (Block: Def IQ spread, 12% either way). Hard shots are checked along their
  whole path, so one can't skip through a man between two frames. A scuffed or rolling shot is just a ball he can
  take.
- **The keeper closes a man down.** With one of theirs on the ball coming in on goal (from 5 m outside the box), the
  keeper comes off his line to narrow the angle. He's about 2.5 m out with the man at the edge of the box and 6 m or
  so with him 8 m out, leaning to his near post as before. Once the man is close (7 m), with none of his own
  between them, he goes straight at the ball, and at the man's feet he takes it off him. His reach and a dive at the
  feet (Diving) decide how close that is. Out closing a man down he can leave his posts, anywhere in his box.
- **Going down big (v78).** Out at one of theirs -- closing down the man on the ball, or running at a loose ball one
  of theirs is getting to -- and that man shoots from close enough that he'd hide the goal down there (v371: within 4 m
  of him, or within 7 m with nine tenths of it covered; v78 to v370, from anywhere within 10 m), the keeper goes down low and makes himself as
  big as he can: one knee down, the other leg out, arms spread. Down there he's a wall across the shot's way, as high
  as he stands: just his body as he starts going down (coming out at a man, he isn't set), and once he's all the way
  down his reach and a quarter of his dive (1.9 m either side for an average side's keeper; 1 m at Reach and Diving
  1, 2.3 m at 10). Getting down is his timing and his Reflexes: he reads the strike, and as often as not he's a moment
  late (up to 0.14 s, less the better his Reflexes), then he takes 0.22 s (Reflexes 1) to 0.1 s (10; v372: 0.24 and 0.12 before) to get all the
  way down. So from close in a shot can be past him before he's down, and from further out one into the corner is
  past the end of him.
  - **It comes back off him, never held**, however soft: back out the way it came at a third to a half of its pace, up
    off the turf and off to one side -- out wide, away from the middle of the goal, the better his Handling (as with a
    save he can't hold: 95% of them at Handling 10, a little over half at 1). The shot's over and it's anyone's ball,
    the shooter's as likely as anyone's.
  - **One past the end of him, or over him, goes on**, and he's no help with it: he's down 0.7 s and takes 0.45 s more to
    get up. Anyone else he stays up for and dives at.
  - Drawn going down, halfway, then spread, and up on a knee as he gets up (v394; two rows of the keepers' old sheet before).
  - Before, he stayed up and his reach was looked at frame by frame, which a hard shot from close can step past. His
    wall is looked at all along the ball's way.
  - **One on one**, measured at v78: a forward (an average side's) running at goal from 24 m with you on the stick, the keeper
    (an average side's) doing what he does -- coming out, closing him down -- and from the spot the forward shoots as
    you would, low into a corner, full power, either side in turn:

    | He shoots from | The keeper, from him | v77 | v78 |
    | --- | --- | --- | --- |
    | 11 m out, in the middle | 3.7 m (down big) | 72% | 39% |
    | 12 m, in the middle | 6.2 m (down big) | 67% | 54% |
    | 12 m, 4.5 m off the middle | 7.1 m (down big) | 75% | 48% |
    | 13 m, in the middle | 8.3 m (down big) | 78% | 70% |
    | 14 m, 4.5 m off the middle | 10.2 m (down big, just) | 78% | 65% |
    | 15 m, in the middle | 11 m (he stays up and dives) | 70% | 55% |

    60 shots a row on v77; 120 on v78 (60 for the last two). Give or take 5 to 7 points. From any nearer the keeper
    has it off his feet first. So a one on one is a contest now, not a goal: let the keeper get out to you and down in
    time and fewer than two in five go in; hit it while he's still coming and one into the corner beats him.
- **The keeper claims crosses.** A cross into his six-yard box (or half a metre past it), that he can get to while
  it's within his reach (hands up, a little higher than the bar), he comes for, over everyone's heads: the men going
  up for it leave it to him. One that comes down further out he leaves to his defenders. (v107: a little less of
  everything -- see **He comes for the ones that are his**.)
  - **Nobody reaches higher than a keeper.** A header tops out at the top of a man's head and a little over it at
    a stretch: 61 px at the very most (Heading 10, at the top of his leap; 47 standing), against the keeper's 78
    (82 before v107).
    Yours used to reach 51 px over your head, up to 97 px, and your clearing header 87 px, over the keeper's hands.
  - **He reads it first (v178).** Struck, the cross has him set where he is for a moment -- his read, by his
    Reflexes: 0.4 s at 1, 0.33 s at 5.5, 0.26 s at 10 -- and only then does he go. He comes for the same crosses he
    did; he gets to them later, and at a stretch more often than not. (Till v178 that moment only decided which
    crosses he went for: he was off his line the instant it was struck, there with the moment to spare and set for it.)
  - **Catch it or punch it.** He catches only what comes straight to him (v178): the ball's way, over the next
    moment, passing within 0.15 of his reach of him at Handling 1, 0.3 at 10 -- into his chest -- a short step (a
    quarter of a metre) allowed. Anything else he punches clear: across him at a stretch, or with one of theirs up with
    him (2 m from it) and it not already in his midriff. Up and away to the side it's on, 12 to 18 m, nobody's ball;
    how far he can get a fist to it is as it was. The Crossing Lab calls it PUNCHED CLEAR. Your cross to your nearest
    man, two of ours and two of theirs, 140 crosses: he came for 25 and punched all 25 (v177: 26 of 120, all caught).
    A poor crosser's ball that hangs and drifts in on him he still catches (Crossing 4, from the byline: 7 of the 7 he
    came for), and a true one aimed at his spot. Till v178 he caught anything he could bring to four-fifths of his
    reach running to it for a quarter of a second (two metres for most): all but a handful of the crosses he came
    for. (Tried for v178 and dropped: a quarter of his reach to two-fifths -- still two in three of your crosses to
    your nearest man that he came for, met at full stride three and a half metres off his line; and no catch after a
    run of more than 2 m -- no catch at all, not even of a ball dropping on him, which he meets three metres early,
    where it first comes down within his reach.)
- **The keeper's hands (Handling).** Whatever shot he gets to -- on his line, at the end of a dive, or coming for it --
  he holds only if it's slow enough as it reaches him and close enough to his body. How slow and how close is his
  **Handling**, a keeper's stat like the rest (1 to 10; an average side's keeper has 7): up to 430 px/s right at him at
  1 (a header, a scuff), up to 760 and a good way out toward his fingertips at 10. A struck shot flies, and gets to him
  nearly as hard as it was hit, 700 to 800 px/s, so an average keeper parries almost any struck shot even straight
  at him and holds headers and soft ones; at 10 he holds about half the hard ones at him. A dive is a stretch, so only very safe hands hold a diving save, and a
  slow one at that; a curling shot is harder to hold. At the edge of the window it's even money. A slow one -- a
  header, a scuff -- he goes to, as before, and has it if he gets there.
  - **What he can't hold he pushes away**: wide of his near post the better his Handling (15% of them at 1, half at
    5.5, 90% at 10) -- round his post and out for a corner, away from the danger (v138: off the line beside the goal
    and back out wide, before) -- and out in front of
    him the worse, for whoever's first to it. Either way the shot's over: it's anyone's ball, the shooter's
    team-mates' too, and he can't claim it back for a moment (getting up, or set again). Before, a shot he got to
    came off him anywhere at random -- or, if it came within a stride of him, he simply held it, however hard it was.
  - **A stretch isn't always enough.** A hard shot he only gets to at a stretch -- a dive, or the end of his reach --
    can go on in anyway, slower and pushed a little further from him: the further he's had to go and the harder it's
    hit, the likelier, up to 60% at his fingertips to one at 800 px/s (36% at Handling 10). A long dive to a forward's
    shot beats an average keeper about one time in eleven; one at his body, or a soft one, never.
  - **Long shots keep their pace.** The Long Shots stat still decides how true a shot from distance flies, but it
    takes off only half the pace it used to, so one on target from 20 m is hit hard enough to beat a keeper at full
    stretch.
- **He dives a tenth further (v78).** Diving 1 to 10 flings him 33 to 110 (it was 30 to 100; v372: 52 to 110): a little quicker across
  his goal, and the same dive is less of a stretch, so a little less often beaten at his fingertips (see above) and a
  little more often held by very safe hands. It's a tad, as asked: shots he has to dive for go in a little less often
  (below).
- **Following a shot in.** When a team-mate shoots, the computer's forwards and midfielders in and around the box go
  in after it, to 5 to 8 m out on the side it's going, for whatever the keeper can't hold.
- **What v77 did to the score** (the keeper's hands, long shots, following in, and the reads below; 84 club pairings,
  every man on the computer, 6-minute matches, against the same 84 on v76): goals 1.99 a match → 2.31, goalless draws
  18% → 14%, five goals or more 5% → 12%. Shots from 20-25 m go in 13% of the time (2% before), from further out 3%
  (none in 137 before). Like any 84 matches it's give or take about 0.3 a match.
  - **His positioning is as it was**: he still comes for a ball near him, a shot included, and for a slow one in his
    box; only what happens when he gets to it is new. Sending every shot to a keeper on his line, diving, made him
    better at close range than he'd ever been (headers from 8-12 m went in 27% of the time, not 49%, and the score fell
    to 1.77 a match), so he doesn't.
  - **The computer's chance table is as it was.** Measured again with the new keeper (the same 32 shots a spot, struck
    the computer's way with nobody else about), it came out a little higher from wide of the posts 18-23 m out -- and
    put in, the computer shot from there three times a match instead of under twice, where in a match those go in
    one time in fifty, and scored 1.43 a match. So long shots are more dangerous when it takes them, not more often.
- **What v78 did to the score** (going down big and the dive; the same 84 club pairings, every man on the computer,
  6-minute matches, against v77). Run twice -- once with his wall starting at his reach, once as it's shipped,
  starting at his body -- goals came to 2.23 and 2.01 a match, against 2.31: about 2.1, each give or take 0.2, so
  likely a little fewer than before, and nearly all of it from further out. From 20-25 m 13% of shots went in on
  v77, 3% now (90 shots); from 16-20 m 46% → 38%; from 12-16 m 54% → 51%. Goalless draws 14% → 19%, five goals or
  more 12% → 11%. The keeper goes down big about once a match and stops about one in four of those with his wall;
  two in five go in anyway (the computer's forwards go for the corners).
- **The ball goes out (v138).** All of it over a touchline, it's a throw-in to the side that didn't touch it last, from
  where it went out; all of it over an end line, not in the goal, a goal kick -- or a corner, off a man of the side
  whose goal it is (a save pushed round the post, a block, a clearance behind). Off a post or the bar it comes back.
  Play stops, the man taking it goes to the ball while both sides take up their places, and then he takes it. Nobody's
  offside from a throw-in, a corner or a goal kick. (The labs, the drills and FREE PLAY keep the walls round the pitch:
  there the ball still comes back off them. Before v138 it did in a match too -- no throw-ins and no corners, and a
  goal kick only if a ball ever got past the line, which it never did.)
  - **The ball that went out runs on** (v140) off the pitch -- over the far touchline up toward the boards and into the
    stand -- and a new one comes in where it's taken from: faded in from 0.8 s to 1.3 s after it went out, the old one
    fading as it does, and all of it there as soon as the man taking it is over it. (It jumped to the spot the moment
    it went out.)
  - **A throw-in**: the nearest of the side -- a full-back or a wide man before a man from the middle -- takes it on the
    touchline, the ball over his head in both hands, facing the pitch. Two or three of his men come to offer for it --
    down the line, infield, and back toward his own goal -- each with one of theirs goal-side of him; the rest hold
    their shape, and theirs stay 2 m off him. It's thrown, in the air all the way, to a man's feet or into the space
    ahead of him, 3 to 25 m, a touch less true the worse his passing. The computer's goes once his side's had a moment
    (about a second) and a man's free enough -- after 2.8 s, to the best there is; with nobody in reach, down the line.
    Yours: you're put on him. The stick aims (onto the pitch: he won't throw it off it) and PASS throws it to the man
    that way at about the range you held PASS for -- a tap 5 m, the whole bar 25 m -- picked as your pass picks him (a
    tap on a man: him); nobody that way, into the space that way. You go with it. Left alone, it goes after 5 s (the
    stopwatch over his head for the last two). On a phone the big button reads THROW.
    - **Drawn as a throw-in** (v140): he holds it in front of his face in both hands, a hand either side of it, his arms
      as short as they always are, bent up from his shoulders (v141: in v140 they reached up over his head to the ball,
      twice the length of his body) -- his frame's hanging hands left out and his arms drawn in his own kit's and skin's
      pixels. From the near touchline it's in front of him, behind his head. To throw it he takes it back for a quarter
      of a second (it goes up 2 px) and lets it go, and his hands come down to his chest; he stays where he is for those
      0.3 s, then he's off. (The ball hung over his head and went.)
  - **A corner**: the nearest of the side who isn't a forward or a centre-back (they're wanted in the box), the better
    crosser first, takes it from the quadrant. Four of his best in the air go into the box -- the near post, the far
    post, the spot and the back post -- a forward or a centre-back first, the nearer the box the likelier; one goes to
    midfield, 24 to 36 m out (v180: he stood on the edge of the box), and two stay back for the break. Theirs leave one man up, put a man goal-side of each man in the
    box, one on the near post and one on the six-yard line, and stand 9.15 m off the ball. The computer's taker waits
    for his men to be on their spots (up to 3.5 s once he's over it) and crosses it to the best placed of them; with it
    on its way, anyone of his in the box goes for it, a centre-back too. Yours: you're put on him, over the ball -- the
    stick doesn't walk him off it: it moves your reticle (v180: see **Your corner's reticle**) -- and CROSS crosses it
    in, to the reticle, PASS plays it short to the man you aim at, SHOOT has a go; left alone, it's crossed for you
    after 8 s (v142: 5 s), to the reticle too, the stopwatch over him for the last two. Crossed, by you or for you, you're on the man it's for
    (v142: see **You're on the man it's for**).
    - **Your corner's set-up** (v142): while a corner of yours is being taken -- your man walking to it, and over it --
      a panel at the top of the screen says how many of your men are IN THE BOX, how many are BACK for the break, in
      your own half, and how many are in MIDFIELD: the rest. `Q` and `E` are one fewer and one more in the box, `Z`
      and `C` one fewer and one more back (on a phone, tap the panel's − and +); at most six in the box and five
      back, and one more of either only if there's a man in midfield for it. Your men go at once. Back, a defender
      before a midfielder before a forward, the weaker in the air before the better; in the box, the best in the air
      of the rest, a forward or a centre-back first, the nearer the box the likelier; midfield,
      between the edge of the box and halfway, 24 to 36 m out (v180; it was the edge of the box first, 16 to 19 m out). It starts at four in the box and two back, as the computer's, and it's kept for your
      corners after (on the device, with your settings). The computer's own corners are as they were.
    - **Your corner's reticle** (v180): over the ball, the stick moves a reticle -- an amber ring, pulsing -- round
      their box. It starts 8.5 m out in the middle and goes at 12 m a second, anywhere in the penalty area but the
      1.5 m by the goal line, and your cross goes there (CROSS's hold picks no man at a corner, and there's no amber
      ring under one); left alone, the one crossed for you goes there too. You're on the man of ours who'll get to it
      first. The computer's corners have none. Till v180 your cross went to the man your hold picked, and the one
      crossed for you wherever the computer's would have gone.
  - **A goal kick** is the keeper's, from his six-yard box, as it was (yours: you're on him -- see **Your keeper with it
    in his hands**). The other side go out of his penalty area, and none of them can come back into it till it's taken.
    He walks to it (v140), up off the turf first if he's down -- 7 m takes him about a second and a quarter; he was put
    there.
  - **At the end of a half** the side taking a restart has the ball: in the other half (a corner, a throw-in up the
    pitch) it's taken and played out; in its own half -- or the other side's, while one side's attack is being played
    out -- the whistle goes (see **The advantage at the end of each half**).
  - **Measured** (computer v computer, 40 exhibition matches, STAR, 4-minute halves): 3.2 throw-ins, 1.4 corners and 1.7
    goal kicks a match. From going out to taken, a throw-in takes about 2 s, a corner about 5.7 s and a goal kick 3.7 s:
    the ball's dead for restarts about 4% of a match. The side throwing it keeps it about four times in five. As a
    corner's taken, 3.8 of the attackers and 6.7 of the defenders are in the box on average; three in five lead to a
    shot or a header within 4 s, and 2 of the 57 went in. Nobody was flagged offside off a restart.

- **Made for a phone held sideways.** Every screen fits 844×390, 844×340 (Safari's bar showing) and 667×375 (an
  iPhone SE), and no word or number runs out of its box (checked at 640×360 up to 932×430).
  - **Nothing scrolls -- but a list of players (v171).** A list or a table with more in it than fits shows a page of
    it, with ◀ 2 / 3 ▶ along its foot; hold an arrow to flip through the pages. Pages break between rows, never through
    one: a table keeps its head row, and a heading moves over with the rows it heads. A player's card never goes over
    pages, anywhere: it's made to fit. Measured on a new career at 844×390: the league table over 3. (Until v171 the
    lists of players went over pages too: the squad over 4, the market's list of Division 2 over 42.)
  - **A list of players you swipe (v171).** The squad, the market's search, free agents and selling list, the scouts'
    reports and the academy are one list each, moved up and down with a finger -- never pages, never a button to see
    more (the coaches you can hire scroll the same way). A man is one line: his position in a coloured chip (keepers yellow, defenders
    blue, midfielders green, forwards red), his name with ▲ or ▼ if he's on the way up or down, his age (and his club,
    if he isn't yours), his rating, then for your own men five mood dots and a thin fitness bar, and his wage or
    price. A coloured edge on the left marks your starting nine (a fainter one the subs), a man away on loan and a man
    on the transfer list. Words only when there's something to do about him, two at most and coloured: DEAL ENDS, NEW
    DEAL, UNSETTLED, BUYBACK, WANTED, OUT 3W. The line over the list -- how many are in it and, in the squad, the
    wage bill and how many deals end -- the market's filters and the column heads stay put as the list moves under
    them; a fade along its foot with 6 MORE on it says how many are still below, and goes at the end. A list keeps its
    place when you tap a man or drop him on the pitch, and starts at the top when you change a filter. On a phone held
    sideways (844×390) 12 rows of the squad show at once and 11 of the market's (11 and 10 on an iPhone SE; it was 4 to a page). What used
    to be a line or two over a list -- what free agents are, how selling works, what a youngster costs you, when a
    report fades -- is a tap on its count (the dotted underline), and the transfer window is a badge, WINDOW OPEN · 17
    WKS or WINDOW SHUT, its sentence a tap on it. In the squad a finger up or down the list scrolls it and a finger
    across a man carries him to a spot on the little pitch. The academy, the scouts' reports and a market list sorted
    by POTENTIAL give his potential a column of its own, POT; the squad list doesn't show it (it's on his card).
  - **The Clubhouse on one screen (v172).** The Clubhouse's Club tab is the club at a glance, in two columns with no
    pages, its figures in tiles, dots, pips and chips and not a sentence among them. On the left the club now: the
    crest, the name, the league and your place in it, the season and the week; BANK, FANS (▲ or ▼ by what your last
    game did to them), the week's net (PRE/WK in pre-season and the winter break: the shirts) and MORALE (the dressing
    room, ten bars and its number); the last five league results as dots and the next game (vs for a home one, @ for
    an away one); the six buildings as tiles, each one's levels as pips, the clubhouse lit, one that isn't open yet
    dimmed with a lock -- a tap on one goes there -- and the ones the next clubhouse opens or lets you build up ringed;
    and the clubhouse's own path, its four as nodes (✓ the ones you've moved out of, the one you're in filled, the next
    with its price, the rest dim), your money against the next one's price, and MOVE IN. On the right the club's
    story: your seasons, promotions and titles as three big numbers, a chip a season (S4 · 1ST: green for a promotion
    or a title, red for a relegation; the season on now lit), and the club's seven records, a card each, the record
    first and who holds it beside it (212 MORLEY), "—" till one's set. Every tile, dot, node, chip and card says the
    rest when tapped: the exact money, the fans won or lost, what the dressing room's mood means, what a clubhouse
    brings, a season's league and finish, who holds a record and when it was set, or what sets it. (It was the
    clubhouse's picture, a paragraph on the next one, every clubhouse's unlocks in sentences, then your career, your
    seasons and the records in rows, over five pages.)
  - **A building's screen (v173).** The training pitch (its Pitch tab), the physio, the scouts' house (Network) and
    the academy (Facilities) each have one screen in the Clubhouse's manner, and so does a building that isn't up yet.
    Its picture; its name and its level as pips (or NOT BUILT, and NEEDS CABIN or whichever clubhouse it waits for, on
    a chip); what it does as the numbers it changes, a tile each, with the next level's under it -- the physio's
    TIRING −8% (LEVEL 2 ▸ −16%), HALF-TIME 60%, A DAY +5.2%, INJURIES −13%, BACK SOONER 10% and BACK FIT 84%; the
    training pitch's TRAINING ×0.65 and TACTICS ALL; the scouts' RANGE 8, REPORTS 1 OF 3 and what a man costs; the
    academy's INTAKE 3, RATED 39–48 and CEILING +14–29 -- then its levels as a path (✓ done, the one it's at filled, the
    next with its price, a lock on any its clubhouse isn't up to), your money against the next and BUILD IT UP (or,
    while it waits, your money against the clubhouse on the way and ◀ CLUBHOUSE). Every tile and level says the rest
    when tapped, and the name what the building is for. The scouts' Assignments are a grid, a league a row with its
    price, a button a line. (They were a picture and rows of words, a line a level and the price at the foot, over two
    pages; a building not up was a paragraph and THE WAY TO IT.)
  - **State, not sentences (v177).** The handoff's rules for every career screen, audited: what a thing is shows as
    pips, dots, bars, chips and numbers, a label is a word or two, and the sentence that explains it is a tap on it
    (the dotted underline marks one). The last of the explaining lines on a building's screen went with the audit: the
    fixtures' form is five dots (green a win, amber a draw, red a defeat), a season with no cups a NO CUPS chip, the
    squad's little pitch its shape (3-3-2 WITH THE BALL, how to put a man on it a tap away), the Selection tab's how a
    tap on HOW IT WORKS, and an empty list a chip -- NO BIDS OUT, NO OFFERS, NO REPORTS YET, EMPTY -- with what to do
    a tap away. The news, like the papers' stories, is the game's voice and stays words; the campus's line of what
    has a deadline stays a line of short phrases.
  - **The menus are pixel windows**, after a handheld RPG's menu kit: a dark outline round rounded corners, a thin
    light rim inside it, buttons in two tones (a light top over a darker band) and text with a one-pixel shadow.
    What's picked is lit orange; being lit is the only mark. Nothing you tap is under 36 px.
  - **One colour scheme** (v221): blue buttons, orange for what's picked. A money figure, a result or a rating is
    green, yellow or red by how good it is; in a match PASS is green, SHOOT red, CROSS amber and SKILL blue. Until
    v221 Settings had COLOURS, four schemes to pick from (BLUE, RUBY, SILVER, MINT); a pick saved then isn't read.
  - **One font** for every word and figure, menus and match alike (v224): Roboto Condensed (the Roboto Project
    Authors, SIL Open Font License), in three weights, embedded in the page; buttons are in its semibold. Its
    symbols (▶ ◀ ▾ ★ ✓ ✕ ☰ ✚ and the like), which Roboto Condensed doesn't draw, still come from DotGothic16
    (Fontworks, SIL Open Font License), the game's one font until v224, cut to the game's characters with those
    symbols drawn in on its dot grid (`tools/fonts/make_ui_font.py`; the licence is in `assets/fonts/OFL-DotGothic16.txt`).
  - **Settings** are a player's: match length (3, 4 or 5 minutes a half: 4 unless you pick another, v136 -- it was 3),
    how good exhibition opponents are (v228: no DIFFICULTY for now -- the computer plays at CHAMPION), pixel or simple
    graphics and which side of the career's campus its buildings are listed down, kept in this browser (`ftc_prefs`),
    plus the button layout on a touch screen. Settings also credits the campus's tilesets and the font. The 92 feel dials are the game's
    own tuning: players never see them and their saved values aren't loaded. A developer gets them back (with the
    labs' TUNE and EDIT STATS) with `?dev` in the address or five taps on the build number on the start menu.
  - **The buildings.** One line across the top: ◀ CAMPUS, the building, its tabs. A message shows as a toast along the
    bottom. The squad, the market's lists, the scouts' reports and the academy put the list on the left (swiped, v171:
    see above) and the man you tap on the right. His card is drawn as on the tactics screen, never goes over pages and
    has no long text on it: his figure, name, own position, style, age, stars, rating and potential (as you know it:
    see **His story**) on top, then the spots he plays (v116): PLAYS and the ones that are his own, lit green, ALSO and
    the ones he can play well enough (a second position: a little off his reading of the game), outlined -- his
    archetype's since v118, e.g. a wing-back PLAYS FB WM ALSO W, a stopper PLAYS CB and nothing else -- and his
    popularity under his potential. Along the card's foot, a tab for each side
    -- RATINGS, DEAL, CAREER, PERSONALITY (v116: in the Squad tab ◀ TEAM first, back to the little pitch) -- the one
    showing lit; the side you're on stays as you go from man to man. (Before v116 one small button under his rating,
    DEAL ▶ and so on, turned it a side at a time.) His trait tags show on his ratings side, and while one of the six is
    open his season's facts give way to it. One side has his six numbers (pace, physical, technique, passing, shooting, defending, each the average of
    its attributes, as in **The six** below; tap one and what it's made of opens under them, a coloured bar for each
    rating, tap it again to shut it), and for your own man his games and goals this season; a man you haven't scouted
    shows ? for each, with SCOUT HIM (once the scouts' house is built); one you have, what the reports say (see
    **Scouting**). The second side, his deal, has what he earns or
    costs in a small grid, then what you can do about him, a line each: in the clubhouse's Squad tab his contract (a
    new deal, releasing him); in the market's Selling tab selling him (the two best bids, the transfer list); for
    another club's man the asking price, scouting him and your offer; for a free agent signing him; for a youngster
    promoting him. The third side is his career (see **His story**). The fourth, his personality (v116): his mood,
    then his character in words, never numbers, two to a line -- TEMPER (explosive, volatile, even, calm, ice cool),
    WORK (lazy to model pro), LEARNS, DRIVE, LOYALTY, VOICE, GRIT, BODY and SETTLES -- then the traits that have come
    out, each with its good side and its cost (see **Character and morale**). That's yours and your academy's, whom you
    know; another club's man shows what your scouts have found stands out about him, and SCOUT HIM or SCOUT MORE.
    In the Squad tab his card has the right side to
    itself (◀ TEAM in its tabs, or a tap on him in the list, for the little pitch), and the little pitch comes back as you pick
    a man up to drop on it.
  - **Tactics** (in a career, on the training pitch: every shape and style from the start -- v130: its level decided
    which your side could have; see **The campus**). The pitch first, upright (v226: on the Studio's pitch picture, your goal at its foot; it was on its side, as in a match). Above it, one
    row: with or without the ball, then menus for the shape, the width and the style -- just the names, the style's
    seven two to a line -- and, at its end, INSTRUCTIONS and BEST 9 (v116: INSTRUCTIONS was a button on his card). Beside the pitch, on one line, the bench (down its side on a phone 760 px wide or more, under it on a narrower one: v226): five men, the subs you'll have in a
    match, and no one else (who's taken at all is the Selection tab's: below). Drag one onto a man on the pitch, or
    on the bench, to swap them. BEST 9 puts the next keeper first on the bench and the best four of the rest after
    him. The tokens narrow to fit; if they still don't, they show a page at a time, with a small 1/2 ▶ button to
    turn to the next, so the pitch never loses height. (The rest of the squad used to sit after the bench, in
    reserve, dimmed: with squads of twenty-one that crammed the pitch's screen.) On the right, from under that
    row to the foot of the screen, the card of the man you tapped. Every man on the pitch shows his face (his own
    look, in the club's kit) beside two lines: his rating and his own position (GK, CB, FB, CM, WM, WNG, STK)
    on top, his name and shirt number under them. The bench has the same two lines without the face, in a shorter box,
    so the pitch gets the height. The lines sit inside each token with room round them, clear of its edges.
  - **Selection** (in a career, on the training pitch): who you take, and your quick subs. The whole squad as one
    list, top to bottom: the keeper, then the eight on the pitch (each beside the spot he's in, with the ball), the
    five on the bench, then the rest, who aren't taken. It's wrapped into three columns where its parts meet -- ON THE
    PITCH, THE BENCH, NOT TAKEN -- so a squad of twenty-one fits a phone held sideways without scrolling; the fourth is
    QUICK SUBS (below). No faces: a bar a man,
    with his place in the list, his name, his position (on the pitch, the spot he plays) and his rating (there:
    lime in a second position of his, amber out of position). Drag a bar up or down (or across) and put it down:
    - **On the pitch's part** (the keeper or one of the eight), or anywhere if he came from there, the two change
      places: he takes the other's spots, with the ball and without it, and the other takes his place in the list.
      So a man dragged from NOT TAKEN onto your right back plays there, and the right back is not taken.
    - **On the bench or in the rest**, coming from there, he goes in where you put him and the men in between
      move along one: a man dragged up into the bench pushes its fifth out to the top of NOT TAKEN; dropped below
      a column's last bar, he goes to the end of it. Over a bar to swap with, it lights; where he'd go in, a line
      shows. The bar follows your finger, a little above it, so you can see what's under it.
    - **QUICK SUBS** (v116: they had a Subs tab of their own): your quick subs, planned before the match -- up to
      three pairs, a man on the pitch to come off and one on the bench to come on, down the fourth column. Tap a bar
      on the pitch and one on the bench (either first; the first lights) to pair them -- a tap, where a drag moves
      him; a man paired again leaves his last pair for the new one, and ✕ takes a pair off. A paired man's bar is
      marked, with the other's number. In the match they're first on your quick subs, ready to tap, tired or not --
      and one of yours hurt comes off for his. The career keeps them; a pair goes when either man is no longer on
      the pitch or the bench. The keepers aren't in it.
  - **The width shows on the pitch.** COMPACT draws each line's men closer together and WIDE spreads them, the lines
    running down the pitch's height (a WIDE line's end men reach its edges). No man is drawn over another or off the
    pitch, at any phone size: on a short screen a line's men stay at least a man's height apart, and on a narrow one
    the keeper and the three lines close up, a man's width each, rather than overlap -- in a match's tactics and the
    Squad tab's little pitch too. It used to look the same whatever the width, and a four across the middle overlapped.
  - **The right-hand side has two sides**: INSTRUCTIONS, up in the top row left of BEST 9 (lit while they're up;
    a tap on it again, or on a man, and it's his card), turns it over (v116: it was a small button on his card,
    INSTRUCTIONS ▶, then ◀ PLAYER). One is his card: all of him, head to toe (a keeper in a keeper's top), his name, his
    own position, style, age, skill stars, the spots he plays (PLAYS, ALSO: as on a building's card) and rating (lime in a second position of his, amber out of position: no line of text says
    so, nor that he's on the bench), and in a match his stamina: the word and a bar, no figure; under it the six (tap
    one and what it's made of opens under them: its name and a row for each rating, with a coloured bar; on a phone
    360 px tall or less a category of four ratings puts them two to a line). The other is the TEAM's instructions for
    the phase you're looking at (v112: see **Team instructions**) -- the same whichever man you tapped. Neither goes
    over pages: each has the whole right-hand side, and everything on it fits, down to 640×360. On a short phone his
    figure and name are drawn a little smaller; on a narrow one (700 px wide or less) his name stays on one line. A
    match's tactics have INSTRUCTIONS at the top row's end too, for your side.
  - **The other phase's spots** (v161): tap WITH BALL or WITHOUT and each man's card slides from where he stood to
    where he goes (0.4 s), so you see who moves where, on the training pitch and in a match. There's no box under the
    spots any more: before, each man's spot in the other phase was a small lit box with his number and name off the
    corner of his spot (and before that a full token tucked under the man). With Reduce Motion on, the cards go
    straight to their spots.
  - **In a match**, the pause menu is five buttons: TACTICS, SKILL MOVES, SETTINGS, EXIT and BACK. TACTICS opens the same
    pitch-first screen on the match itself, with each man's stamina on his card (and the two sides: the other team's
    men show their ratings only). Your five subs are on the bench: drag one onto a man to bring him on, on fresh
    legs. That's three subs a match (it was two), and a man taken off can't come back. Every exhibition club has a bench of five
    too (a keeper, a man for each line and another defender), a little short of its starters.
    Swapping men's spots is free, and the other side is there to look at.
  - **The match** has the clock and the score along the top on the left, then on the right SUBS, the way you're
    kicking, THEIR MAN (v228: the one you're up against) and, beside the menu, **your man's window**: his number, full name and position over his stamina bar (the red tick on it is
    how far it can come back, as over his head) and his skill stars, lit gold up to his number, so you know what
    he can do with the ball. Switch and it's the new man's. A club's man in an exhibition has only his surname
    on his card, so the window gives him a first name, always the same one. No stars over anyone's head now.
  - **Quick subs**, first on the right of the top row (v228; it was just left of your man's window): SUBS and how many you've left. Press it and a small list drops
    down, a sub a line -- the man coming off, his stamina under him, ▸ the man coming on: in a career match your
    planned subs first (Training's **Subs** tab), then your most tired men (by how far his stamina can come back, the
    red tick), each with the man on the bench who'd do his job best, when on fresh legs he'd do it better than the
    tired man can now (his rating at the spot, the tired man's taken down by what his legs have left) -- a man on the
    list once his stamina can only come back to under 90% (v179; it was 85%). Three lines at most: 200 px wide and
    under 120 high. It only ever drops down when you press it, and stays down until you press it again. When one of
    yours gets too tired -- his stamina only able to come back to 70%, about 8% off his top speed (v179; it was 60%, a
    tenth off) -- the chip lights up amber, and that's all.
  - **A sub comes on at a break in play (v179).** Tap a line, or make the change in TACTICS, with the ball in play and
    the man coming on waits on the touchline: his line ringed (and both men ringed on TACTICS' pitch, its SUBS LEFT
    saying how many wait), the sub counted, the word ON AT THE BREAK; at the next break -- the ball out for a throw-in,
    a corner or a goal kick, till it's taken; a goal, till the kick-off's played; offside's free kick; the whistle --
    on he comes, every one waiting at once. Tap a ringed line again and he stays on. With the ball dead already (or at
    half-time, from its card) he's on there and then. One of yours hurt in a career match stays on, a red cross over his
    head, till you take him off (v180): he tops the list, and tapped he goes at the next break like any sub. Till v179 a sub was made there and then, mid-move -- a man with the ball at his feet once he'd
    played it -- because a match's only dead balls were the goals and half-time, and a sub that waited for one could
    wait a half; since v138 the ball goes out. ALL SUBS opens TACTICS for any other sub. The keeper is never one of
    the quick subs' lines. With no subs left it goes, and it isn't there in a lab. (In v63 it was twice the size, and
    it dropped down by itself.)
  - **Their subs** (v306): the other side brings a bench of five (its next keeper first, then its best fit men) and
    makes its own subs at a break in play, looked at once a break: a man hurt at the first, for the bench's best at his
    spot; a tired man (under 70%) from the 55th minute or at half-time, one flagging (under 85%) from the 70th, when
    the bench has a man who'd do his job better on fresh legs; two at a break at most; a sub kept back for a man hurt
    till the 75th. Each is said under the SUBS chip in amber, their name first. You can see their bench on the
    match's PLAYER SWAP with their side picked. (Before v306 they never made one.)
  - **The match report** (v106), after a career match you played, is two screens. THE RESULT: the score between
    the two clubs with their crests, each side's goals -- the minute, the scorer, who made it -- anyone hurt, and
    where it leaves you (the league position and how it moved; through or out of a cup; the playoffs); NEXT. YOUR
    PLAYERS: a row for every one of yours who played -- his rating, goals, assists, passes found of those tried and the
    share, shots on target of his shots (headers on goal among them, v135), tackles won, interceptions, a keeper's
    saves -- your best on the day starred;
    CONTINUE. Back at the club, after the press conference: THE MONEY (see the manager career).
  - **After the game, one at a time (v148).** THE RESULT, YOUR PLAYERS, the press conference, THE MONEY, the papers
    (a story -- the phone, the hometown hero, the wonderkid -- ahead of them all): one at a time, in that order, none
    opening under another, each with where it is in the run by its title (YOUR PLAYERS · 2 OF 4; the papers' 5 OF 5 when
    they come). Before, the club drew itself the moment a game ended, before the report was up, and the press
    conference opened then -- under the report, out of sight, its buttons dead until the report went (three of three
    full times, measured) -- or, with no press to wait for, THE MONEY did; and the papers never waited for the money.
  - **Half-time (v148).** The whistle stops the match on a card: the score and the goals, and in a career match both
    sides' numbers so far (shots, on target, passes, the share found, tackles, saves); SUBS and TACTICS open the match's
    board (any change: tired or not) and its BACK comes back to the card; SECOND HALF (or `Enter`, `Esc`) plays on. In
    the settings, HALF-TIME: A BREAK, or PLAY ON as it was -- the whistle, two seconds, and the second half. Never with
    the computer on both sides. Before, there was no break: a pause was the only moment for a change.
  - **The quick subs (v148)** with nobody tired say so -- and that ALL SUBS takes anyone off, any time (on at the next
    break in play since v179): the tired men are a suggestion, never a gate.
  - **The goal, celebrated** (v106). A goal of theirs: GOAL, big in the middle of the screen with the score under it,
    and play held a moment as before. One of yours: GOAL! grander -- gold, bigger, the scorer's name under it -- and
    the scorer wheels away toward the corner flag at the end he scored at (top left or top right, in front of the far
    stand), his team-mates after him, the camera with them, and they celebrate as big as the goal was:
    - *small* -- an early goal, one more on top of a lead, or a consolation: he runs a few strides toward the corner
      (8 m at most), the two nearest get to him, a hop or two. Play's held 2.8 s.
    - *big* -- a goal that makes it level or puts you in front in the second half (EQUALISER! / IN FRONT!): off toward
      the flag (16 m at most), every team-mate after him, jumping round him as they get there, a little confetti and
      the cameras flashing in the stand. 4.6 s.
    - *epic* -- the winner at the death (level, in the last twelfth of the match or the advantage at its end):
      WINNER!, a knee slide toward the flag, the whole team on him -- the keeper running up from his goal too -- confetti
      everywhere. 6.8 s.
    The clock is stopped through it, as for any goal, and the side that conceded kicks off after it. The cameras
    only go off for your big and epic goals, and with reduced motion not at all.
  - **Sim the rest** (v106). The pause menu's SIM THE REST (it asks first, the match waiting): the rest of the match
    simulated from where it stands -- the time left of both halves, each side's men on the pitch now (their ratings),
    the goals a simulated game gives for that much of a match (the home side a little more), the scorers picked as a
    simulated game picks them (a forward most often, a defender now and then, the keeper never) with an assist three
    times in four, at times in what was left -- and it's full time. In a career the report and the money follow.
  - **As wide as the phone.** The game screen's height is fixed and its width follows your screen's shape, so a
    phone held sideways sees more of the pitch across (1169 wide at 844×390) instead of black bands either side.
    The buttons stand over the pitch's bottom-right corner, the stick starts anywhere on the left, and buttons
    you've placed yourself in BUTTON LAYOUT stay where you put them.
  - **Fixed along the way.** A new career can be started by touch (Start was cut off below a card that didn't
    scroll). In a match the tactics card is no longer left blank after a visit to the career's tactics. The pause
    menu, Settings and the new-career card keep clear of the notch.
- **No player lock.** You control whichever of your players has the ball. When you pass, you're on the receiver as
  soon as the ball is played, and while you leave the stick alone he runs to meet it (sprinting if it's far), once
  he's read it (his Off IQ: see **Off IQ meets the ball**).
  Without the ball, PASS (`J`, or the PASS button, which reads SWITCH) switches player. Push the stick as you press it
  and you get the nearest team-mate within 60° of that direction. With the stick centred, or nobody that way, you get
  the one nearest where the ball will be a moment from now. `SPACE` does the same. On a phone you can also swipe off the
  SWITCH button: the swipe's direction picks the man and overrides the stick. After any switch, the man you get
  keeps running the way he was going for 0.25 s (the Switch: keep his run dial) before the stick takes him over, so
  the direction you held for the last man doesn't snap him round. You can also tap or click a team-mate
  to switch to him. On the left side of a phone screen the stick still starts too. A tap that isn't on one of your
  men, a button or the stick does nothing: it used to switch player wherever you tapped on the right. When one of
  theirs crosses it, you're put straight on the man of yours marking the one it's for (within 3 m of him) -- unless
  another of yours is clearly nearer where it comes through head height in or by your box (or where it comes down, if
  it never does) -- and for a cross to nobody in particular, on whoever's nearest there.
- **Who your pass is for** (v134). PASS goes to the man the way you aim it -- the stick, or the way you face -- at the
  range you held it for: a tap finds a man about 12 m off, held half its fill about 24 m, all of it 40 m and more (its
  meter fills in 0.5 to 0.72 s, quicker the better your Passing). The way you aim counts most: anyone within 55° of
  it, the nearer your line the better; then the range; how free he is a little. Your keeper only when it's plainly
  him: aimed within 15° of him, no more than 35 m off, and nobody of yours within 25° of the way you aimed it. With
  nobody that way, it's kicked that way, dying about where you held it for. (It was the way you aimed and how free a
  man was, from 72° either side, and how long you held it no part of it: a free man well off your line got it ahead
  of the one you aimed at, the near one of two the same way got it however long you held it, a tap back toward your
  keeper from up the pitch went to him from 40 m and more, and a kick to nobody went 31 m whatever you did.)
- **One-touch passing.** With a ball on its way to you, press PASS (`J`, or the PASS button, which reads 1-TOUCH),
  or tap/click a team-mate. It's played first time the moment it arrives, to the man you tapped or whoever is that
  way, and you're on the receiver. It's kept 1 s, and only while the ball is still coming to him (v307: off its way
  for 0.15 s, a deflection or a ball rolling on past him, and it's forgotten; it was kept 2 s whatever). "That way" is the stick's direction as the ball reaches you. On a phone, swiping
  off the 1-TOUCH button sets the direction instead and overrides the stick. The swipe counts as soon as it's 18 px
  long, so the ball can arrive while your finger is still down. You're put on the man it's going to (played into
  space, whoever's best placed to get to it). He takes a beat to see it's his (0.35 s at Off IQ 1, 0.15 s at 10)
  before he turns to it and goes to meet it, and the stick you aimed it with, still held that way, doesn't steer him
  until you let it go or push it somewhere new. How true it goes depends on the ball and the man. Quicker and higher is harder:
  chest height is the hardest, slow along the grass the easiest. Passing counts for most of it (70%), Ball control
  for the rest. The worst case is a dial (One-touch pass: worst spray, default 16°, also in the Pass Lab's TUNE).
  Measured mean error off line, Passing/Ball control 2/2 against 9/9: slow along the grass 3.0° v 0.8°, hard along
  the grass (1200 px/s) 4.3° v 1.7°, chest high 7.0° v 2.4°.
  - **One-touch passes are short passes.** A first-time pass only goes to a team-mate within 18 m (the One-touch
    pass: longest dial, in the Pass Lab's TUNE), along the grass. Tap a man further away as the ball comes in and
    it isn't played first time: the screen says TOO FAR TO PLAY FIRST TIME, and you take it as normal. With nobody
    near enough the way you've aimed, it's a short ball (14 m) into the space there. The computer's first-time
    passes, played while it's still looking up, are short too: a longer ball waits for a touch.
  - **No through ball off a first touch (v180).** A one-touch pass was never a through ball, and now nor is a pass
    played off your first touch: pressed with the ball still loose off his trap or a directional touch (up to 0.9 s
    after it), a drag off PASS plays it to the man that way as a pass, not into the space ahead of him -- played as
    he gets to the ball. Once it's at his feet, or off a touch longer ago, a drag plays it through as ever. The
    computer never picks a through ball first time either: it waits for a touch.
- **A shot at a ball that's nobody's (v139).** With the ball not at anyone's feet and not in a keeper's hands -- bouncing
  loose in the box, a pass on its way to you, one of theirs gone astray -- SHOOT is a shot. In your reach that moment it's
  struck first time (or headed, at your head in their box); otherwise it's asked for (SHOT … on the screen) and your
  man goes to meet it, the stick left alone (steer him and he's yours), and strikes it first time the moment it's in
  his reach -- heads it if it gets to his head in their box -- or, if his first touch takes it, hits it at once. It
  waits 1 s (v307; it was 1.6). Not a team-mate's ball (his knock-on, our pass on its way to him): SHOOT tells him to shoot, as before.
  Only a ball of theirs -- at a man's feet, in his stride, in their keeper's hands -- is a slide on the phone's SHOOT
  button, which reads SLIDE then and SHOOT otherwise. **In your own half** (your man in it) SHOOT is a slide as it was,
  whatever the ball, unless it's in his reach to strike there and then (v140): there's no shooting from there, and on
  the keyboard K asks for no shot.
  - **The sliding finish.** Should he not get there on his feet before it's away -- running from him, or one of theirs
    or their keeper there first -- and his slide can get to it as it comes past, he slides in and strikes it at goal: at
    0.4 of full power and a little less true than a first-time shot standing. It's a shot, never a tackle -- slid into
    the man on the ball, he keeps it. How far the slide goes is his Shot accuracy -- his finishing -- not his Slide
    tackle: about 1.4 m at 1 to 3 m at 10 (a slide tackle's 1.6 m to 5.2 m), with his foot at the end of it. It costs
    half a slide tackle's stamina.
  - **A volley (v179).** Struck first time, a ball is harder to keep true the higher it is and the quicker it comes, as
    a one-touch pass is: up at his waist and coming quickly (32 m/s) it keeps 0.72 of his accuracy, at his knee (22
    m/s) 0.86, rolling to him at walking pace all of it -- two-fifths less at the most. Yours, the sliding finish and
    the computer's first-time finish alike (the computer's kept all of it before, settled or not). From 12 m out,
    inside the posts, 2000 each, before → now: yours on the grass 74% → 75% (as it was), at the knee 74% → 71%, at the
    waist 76% → 70%; the computer's on the grass 79% → 81% (as it was), at the knee 81% → 75%, at the waist 82% → 71%.
  - **After your shot's saved** (or blocked), SHOOT is a shot again -- it used to bend the old one for the rest of its
    1.1 s, so a rebound in that time got nothing.
  - (Before, on a phone, SHOOT was a slide tackle at any loose ball not in your reach that moment -- a pass a fraction
    of a second from you included -- and on the keyboard it told a team-mate near it to shoot, or did nothing. Measured,
    your striker 12 m out and SHOOT tapped 0.1 to 0.6 s before the ball got to him, 12 times each: a pass along the
    grass 12 slide tackles before, 12 first-time shots now; a pass in the air 3 slide tackles, 7 nothing and 2 headers
    before, 6 first-time shots and 6 headers now; a ball rolling across him 12 slide tackles before, 12 first-time
    shots now.)
- **Turning and passing costs accuracy.** A pass played the moment you've turned to face it goes less true than one
  you've been lined up for. The game reads your facing over the last moment (0.3 s at Off IQ 5.5) against the way the
  ball goes.
  - **The angle.** Up to 20° costs nothing. The worst spray is 3.7° turned square and 8.4° right round, at any Off IQ
    the moment he's turned (0.6 of the Turn-and-pass: worst spray dial, in the Pass Lab's TUNE). Most passes land well
    inside the worst.
  - **Off IQ** is how soon it wears off (v210): his sense of where he's facing catches up in 0.5 s at Off IQ 1, 0.31 s
    at 5.5 and 0.12 s at 10 -- not a share taken off it (it was all of it at 1, a fifth at 10). See **Receive, settle,
    then go; and a pass got ready (v210)**.
  - **Facing it for a moment takes it away.** Turned square and held there, at Off IQ 5.5 the penalty is 76% after
    0.1 s, 44% after 0.3 s, 14% after 0.6 s and gone by 1 s.
  - **Every pass gets it**, yours and the computer's, one-touch passes and through balls included. The computer
    knows it. With time on the ball (nobody within 5.6 m), a man about to play it across his body turns to face it
    for 0.3 s first. With a man close, he plays it as he is. Measured over 15-minute computer-against-computer
    games, a side now loses the ball 33.5 times against 30.7.
- **Exhibition setup is just the two clubs.** There's no "you control" picker: you start on whoever kicks off, and
  switch from there.
- **Touch passing.** With the ball, a quick tap or click on a team-mate passes to him, struck for how far away he is.
  A drag or a held press still does what it did before (the stick, a swipe shot, a skill-move drawing).
- **Through balls along the grass** are struck like an ordinary pass (the same pace and lift for the distance), into
  the space ahead of the man. Yours are always along the grass (v81: no lofted through ball), and since v167 the
  computer's are too: there's no lofted pass in the game (see **No lofted passes (v167); no backspin (v169)**). (Where yours
  goes: into the runner's path, the drag leaning it -- see *Controls*.)
- **The computer's through ball** along the grass is struck to die where the runner will be, but never harder than
  900 px/s (the Computer through ball dial; it was 1500, quicker than anyone could get across to). A long one would
  need more, so it gets there after him or not at all, and he doesn't play it. It's harder to judge than a pass
  to feet, too:
  - the passer misreads how soon each of your men can get across, by 0.3 s at Off IQ 1 and 0.1 s at 10;
  - its weight errs, 14% at Passing 1 and 5% at 10, and how far ahead of the runner it goes errs with his Off IQ;
  - its line errs as any forward ball's through traffic does.

  Measured in three-minute computer-against-computer matches: the last commit (on the old pitch), the old through
  ball on the smaller pitch (to tell the two changes apart), and this one:

  | | Last commit | Smaller pitch, old through ball | Now |
  | --- | --- | --- | --- |
  | Matches | 12 | 12 | 24 |
  | Computer through balls a match | 6.9 | 8.8 | 2.6 |
  | Struck at (median) | 1479 px/s | 1367 px/s | 891 px/s |
  | How far (median, the pitch's metres) | 20 m | 21 m | 14 m |
  | Got to the runner | 60% | 49% | 63% |
  | Cut out | 39% | 43% | 29% |
  | To the keeper | 1% | 1% | 5% |
  | Got through, a match | 4.2 | 4.2 | 1.7 |
  | Shots a match | 4.3 | 6.3 | 4.2 |
  | Goals a match | 1.8 | 2.1 | 1.1 |

  So it's played under a third as often as the old one would be on this pitch, and gets through 1.7 times a match
  where it got through 4.2. The computer only plays it when it's on, so more of the ones it does play get to the
  runner. Fewer goals go in, too: 1.1 a match between two computer sides, against 1.8 at the last commit.
- **Losing the ball to a slide** puts you down longer than a standing tackle (0.5 s): 0.65 s against Slide tackle 1,
  up to 1.05 s against 10, and you can't touch the ball for 0.2 s after that. When they win it, you're moved to a closer team-mate if one is
  more than 6 m nearer than your man.

- **Skill moves instead of a trap.** With the ball, draw a pattern. On a touch screen, start on the SKILL button and
  draw from there. On a computer, hold the left mouse button anywhere on the pitch. The pattern is read when you let go,
  against the way your man is going (the way he's running, or else the way he's facing) as it looks on the screen, as
  a stick is in other football games. The same shape is the same move whichever way he's going on the pitch, so the
  same stroke on the screen can be two moves: rightwards, it's a knock-on for a man running right and a drag-back for one
  running left. (It's read on the screen because the pitch's depth is squashed there: read on the pitch, a stroke drawn
  across a man running up or down it wobbled ahead or back, and an elastico could come out as a sombrero.)
  - **Knock-on** (a straight stroke anywhere in the half in front of him, 1 star): he knocks it on along the grass the
    way you drew, over in 0.1 s, and runs on to it. It gets about 2 m clear of him, out of reach of a foot stuck out,
    and it's loose until he's back on it. It replaces the flick, which popped it up a little off his foot.
  - **Drag-back** (a straight stroke anywhere in the half behind him, 2 stars): he stops, rolls it back under his sole
    the way you drew and turns to go with it.
  - **Croqueta** (an L, to the side first and then on, 3 stars): the ball is shifted foot to foot, and he shifts about
    1.8 m the way the L's first stroke went, still running the same way. Drawn the other way round (on, then to the
    side) it's nothing.
  - **Roulette** (a circle, 3 stars): clockwise he goes out to his left, anticlockwise to his right. The ball goes a
    little that way first and then diagonally on; it never swings out on the other side, toward the man. He goes round
    it on his sole: a quarter of the way round he's beside it, facing it, and halfway he's in front of it with his back
    to the man, shielding it. He comes out of it seven-eighths of the way round (315°), face on, going diagonally away
    past the man on that side, about 1.9 m across. (It used to swing the ball out the other way first, toward the man.)
  - **Cruyff turn** (a hook, 3 stars): he shapes to shoot or cross, drags the ball behind his standing leg and goes
    back the way the hook ends.
  - **Rainbow flick** (back, then ahead, 4 stars): over 0.35 s he eases off and rolls the ball back up the back of his
    leg, then flicks it over his head. It peaks about 3.5 m up, is in the air about 1.15 s, and drops 1.6 m ahead of
    where his run would take him. It checks up where it lands, as the lofted pass did. Leave the stick alone and he bursts
    on to it. It beats a man who has committed to you. A defender who can simply turn round gets there first, and
    one already in tackling range takes it during the wind-up. He lets it drop and takes it in his stride, the way
    he's going; he used to chest it down again and again as it came down beside him, and turn round to a ball that
    had dropped a stride behind him.
  - **Sombrero** (ahead, then back, 5 stars): for when his back is to one of theirs. He eases off and pops it up a
    little off his foot (0.18 s), then flicks it back over his own head and the man's to drop about 2.3 m past the
    man, and turns and goes round him to it, taking it in his stride as he does the rainbow. With nobody behind him it
    drops about 3.3 m behind him. (It used to go over a man in front of him.)
  - **Elastico** (out to one side and back, 5 stars): out with the outside of his foot, the ball and his weight going
    that way, then snapped back the other and popped up about half a metre, so it gets over a foot stuck out, past the
    man in front on the side it came back to. He goes after it.
  - **Heel flick** (a loop with a straight line out of it, 5 stars): he checks and rolls it to his heel, then backheels
    it past the man in front on the side the line goes while he goes round him on the other, and picks it up beyond.

  (The step-over, nutmegs and the rest came in v387 and v389.)

  **Holding SKILL** without drawing, the ball at his feet (on a computer, the left mouse button held down and kept
  still). After 0.12 s it's a hold; a finger that moves more than 12 px first draws a move instead.
  - **With the stick, he strafes:** he goes the way it points but keeps facing the way he was, the ball tight at his
    feet. It's slower than running with it: just under two-thirds of his pace straight on, about half going across
    (measured: 75 px/s, against 152 turning to run across with it), and a third backing up.
  - **Without it, he shields it:** he turns his back to the nearest of theirs within 5.6 m, the ball on his far side
    (the screen says SHIELD), and keeps his back to him as he comes round. Then who gets it off him is:
    - **Strength,** how well he stays put. He's planted, and counts as 1.5 points stronger: pushed in the back for a
      second by a level man he gives up two-thirds of the ground he would off the stick, at 9 against 3 next to none
      and at 3 against 9 nearly twice as much. It counts for his cushion, and against barging and being muscled off it.
    - **Dribbling and Ball control,** from where it can be nicked: only by a man within 80° of the way the ball lies
      from him at 1, 30° at 10 (both counted, averaged). Round his back or his side, nobody can get a foot to it.
    - **Off IQ,** how well he moves to keep it away: how soon he reads where the man's gone (0.4 s at 1, 0.06 s at 10)
      and how quickly he turns his back to him (2.5 to 8 radians a second). With a man walking round him at 1.6 m, his
      back is 6° off square to the man on average at Off IQ 10 and 32° at 1.

  **Skill stars** say which moves a man has, one to five, and they're nothing to do with his ratings. Each man has a
  ceiling, drawn once for him from the odds for his position in the league his rating belongs in (halfway between his
  rating and his potential, for a career's men); a keeper always has one star. In the Premier Division most wingers have
  three or four and one in fourteen has five; most strikers three, some four, and one in fifty five; midfielders mostly
  one to three, with five very rare (one in 330 in the middle, one in 170 attacking, one in a hundred out wide);
  centre-backs one or two, three at most; full-backs one to three, and never more than one five-star full-back in the
  world. The leagues below have fewer: nobody in the bottom two has five, and their defenders nearly all one or two. A
  new career's world has about three or four five-star men, most of them Premier Division wingers.
  - **His stars grow with him.** A young man is a star or two short of his ceiling and grows into it between 19 and 23;
    about half lose one between 32 and 35. When one of yours gains or loses a star, the news says so. An exhibition
    club's men have no age, so they play at their ceiling.
  - **A move above his stars doesn't happen**, and the screen says how many it needs ("SOMBRERO ★★★★★ ONLY"). The stars
    show on every player card, and in a match in your man's window.

  **SKILL MOVES**, on the start menu and the pause menu, shows every move: its name and stars, what to draw (the way
  he's going is the arrow along the foot of the drawing) and a clip of a man doing it, on a loop, at 0.8 speed. The
  clips are this game's own: `tools/clips/record_skill_clips.cjs` plays each move in the game, a man running at one of
  theirs 3 m ahead who stands his ground and watches the ball, and records where the two men are, their sprites'
  frames and the ball, every 1/30 s. The page plays them back with the game's sprites and ball, the camera following
  the action (out as the ball goes up). Change a move and run it again (`node tools/clips/record_skill_clips.cjs`):
  the clips carry a signature of the moves' code and of SKILL_PATH, and `tests/classic-moves.mjs` fails until they're re-recorded. On a
  big phone held sideways they're three a row, all nine on one page at 844×390 (two pages at 844×340); on a smaller
  one, two a row and four to a page.

  A move gives you little for free. The ball is wherever the move puts it, and a defender who can reach it while it's
  showing takes it, just as he would off the stick. Beating a man means moving the ball out of his reach as he
  commits. A move that fools the man in front of you fools him till it's over, oftener the better you both are, and the better
  you are than him (v387; see **The computer does skill moves**). Each move costs a little stamina. How quick a move is and how far it carries you is
  your Dribbling: the times and distances here are at Dribbling 10. Out of it the ball's at your feet, ready for the
  next turn or burst, whatever your Dribbling (v215: v208 to v214 a poor dribbler's was off his feet a moment).

  **Directional first touch:** a flick on SKILL while a pass is coming to you pushes your first touch that way as it
  arrives, by the First touch push dial (your own pace along it is added). It goes on from where it meets your foot,
  and you turn to go after it at your own pace; sent on behind you, it curls round you (v216). It's pushed into space
  (v214): you can't have it back until you've caught it up and it's at your feet -- about
  2 m from you as you go after it, and on it again in about half a second. (It was yours again a fifth of a second on,
  still inside your reach ring, and hardly went anywhere; the push dial is 100, it was 55.) It pops up off your foot as
  it goes (v215), about 8 px, 0.4 m, and comes down as you catch it up. After the flick, leave the stick alone and you
  go to meet the ball; hold it and it's yours, you go where you push it (v215, as before v212). How near the way you
  flicked it the touch goes, and how near the weight you meant, is your Ball control (v217): within a degree or two
  and just the weight at 10, typically 12° off and a third heavy or light at 1.
  - **Any ball on its way to you arms it:** one played to you, one led into space ahead of you, or one whose path runs
    within 6 m of you, from as far as 40 m off. It stays armed until the ball gets to you, or someone else touches it.
    (It used to need the ball heading straight at you from within 15 m, unless you'd left the stick alone since the
    pass.)
  - **A quick flick counts (v169).** A phone often gives a quick flick as no more than its two ends, with a single move
    between; the game needed three points to read any drawing, so a flick like that went unread and he took the ball
    dead. A straight flick needs only its two ends now.
  - **A flick begun as the ball gets to you, or up to 0.2 s after,** is still your first touch, as long as it ends
    within 0.6 s. The ball is still on your foot, so it goes the way you flicked rather than turning into a cut. On a
    short pass the ball is often there before the flick is done.
  - **While it comes, you open your body to it:** halfway round from the ball toward the way you flicked, but never
    more than 60° off the ball or off the way it's coming, so you're never turned away from it.
  - **Leave the stick alone and you go to meet it** -- or hold it the way you flicked, as you would to go after the
    ball (v212): you still go to meet it, and your first touch takes it that way; the stick's yours again once you've
    touched it. Held that way before, it took you off the ball's line before it got to you, and it ran past you: 8
    balls in 14 flicked 30° to 150° off its line, the stick then held that way. Now none, all taken within a few
    degrees of the flick.

- **Dribble Lab instead of Trap Lab.** You start on a mark with the ball and one defender ahead, and try to get
  past him. You have all five stars there, to practise every move. A run is called BEAT HIM once you're 1.8 m past him with the ball, or TACKLED, LOST IT, or TOO SLOW
  after 10 s.
  - The defender sees the ball 0.2 s late and lunges at it when he's close (about 2.3 m, 2.8 m when pressing). The
    lunge is a 0.22 s burst at where he saw it, and it wins the ball if it's showing when he gets there. He then
    needs 0.45 s to recover.
  - Each move you made is listed with its timing against his lunge, e.g. "he lunged 83 ms later" or "17 ms after he
    lunged". The tally counts runs, beats, tackles, and for each move how often it was the one that got you past.
  - Measured against a closing defender from 10 m: a croqueta started 4.4 m from him beat him 6 times in 8, at 3.6 m
    8 in 8, at 2.8 m 3 in 8, and from 5.2 m or further, or once he'd lunged, never. A rainbow started 5.6 to 6.8 m
    from him beat him 7 times in 12, and from 8 m or further, or at 4.4 m, never.
  - Chips: DEFENDER (stands and waits, closes you down, or presses at a sprint), FROM (5, 10 or 16 m), SLIDES
    (whether he slides in), plus the usual NEXT, TIME, NEW BALL and TUNE.
  - TUNE has the skill-move dials, which also apply in matches: the croqueta's and the roulette's distance and time,
    the knock-on's push and time, the rainbow's lead, height and wind-up, the first-touch push, and the Dribbling, Agility and Tackling baselines
    (v208: and how quickly a ball out from his feet is back, and how fast it comes round with him; v215: how far off his feet it was out of a move, gone).
    A move's time and distance are the dials' at Dribbling 10. At the Dribbling dial's 5.5 a move takes 1.23 times
    as long and goes 85% as far, so set it to 10 for moves as quick as they were (and as the timings above were
    measured).
  - Keys: `1`-`3` distance, `B` defender, `C` slides.

- **Crossing Lab.** A cross from out on the right, over and over: the computer's, to watch who he picks and how true it
  goes, or yours. Everyone in the box is the computer, exactly as in a match; the lab only clears everyone else off
  the pitch.
  - Each ball is called: headed in, headed and saved, headed but not in; scored, saved or missed off his feet; his to
    keep; cleared; the keeper's; or nobody's. With it, who it was for and how close it came to him at a height he
    could head it (a low cross: take it). The tally counts each, how many got to one of ours (headed, or to his
    feet), how close they came on average and how far from where they were aimed. On the pitch: the spots our men are
    waiting on, where it was aimed, and its flight with its shadow.
  - The computer crosses 1.4 s after the ball's put down, once his men have taken their spots. With CROSSER: YOU it
    waits for you: hold CROSS for the man you want (the amber ring), or double-tap it for a low cross.
  - Chips: CROSSER (COMPUTER or YOU), FROM (the byline, or 8, 16 or 24 m out for an early ball, as far out as anyone
    crosses from), OURS (1-3 in the box), THEIRS (0-3), KEEPER (on or off), plus the usual NEXT, TIME, NEW BALL and
    TUNE. TUNE has Crossing, Curve, Heading, Off IQ, Def IQ and the keeper's reach and speed.
  - Keys: `1`-`4` from, `C` crosser, `,` `.` ours, `[` `]` theirs, `B` keeper.
- **Every player looks like himself.** Players are put together from swappable parts. There's a body and a head
  in one of seven hairstyles: mop, crop, bald, afro, long, mohawk or bun. A beard and a headband can go over any
  style, and the headband is in the kit's trim colour. On top of that each player gets one of seven skin tones,
  a hair colour (natural shades, plus the odd dyed one), an eye colour, a boot colour and a slightly different
  height. A player's look is seeded from his name, so he looks the same every match (the eye colour is drawn last,
  so nobody's other picks changed when it came in). Keepers get their own skin, hair and eye colour.
  - The art follows the reference overworld sprites (the handheld Gen-5 style). The head is about two-thirds of the
    figure, on a short, stocky body with the hands held out from the sides. The hair falls in clumps under a band of
    sheen, with the fringe hanging to the eyes and the outline in black. The face is small and framed by the hair,
    with 2×2 eyes (lid and iris over white and pupil, the pupils turned in) and a one-pixel mouth. Bald heads keep
    their brows.
  - The diagonals follow an 8-direction reference: turned toward you the face slides to that side and the ear to
    the other; turned away, the cheek and ear show at the edge.
  - Every sprite stands on a flat oval shadow of whole sprite pixels instead of the soft one, which comes back if
    the sprites are switched off (`V`).
- **The pitch is in the town's style.** It's drawn the way Ekat's tiles are: mint turf mown in the 14 bands and specked,
  a dithered edge to the run-off and a lawn past it, the lines, goals (mesh nets, white posts edged in navy) and
  corner flags (a salmon pennant on a navy pole) all in whole pixels.
  - The ground is rendered a pixel to a dot and enlarged by a whole number (v381; it was at half size, doubled), so it's as chunky as the players. Each screen row always shows
    the same line across the pitch, so every row's ground is worked out once and a frame only samples it; drawing a
    frame takes about a millisecond longer than the old vector pitch did. The specks are fixed to the pitch, so they
    travel with it as the camera pans.
  - The far side is a strip for each level a ground can be built to (see **The ground**): a metal bleacher at
    halfway with trees all round and a white rail (1), a longer, taller one with a press box (2), a covered stand
    most of the way along under a green roof (3), the timber stand the full length under a grey tiled roof, four
    terraces of fans, a picket fence (4, the strip as it was), two tiers the full width with boxes between them
    under a white truss roof (5). Each has sky, trees where the stand doesn't reach, and a paved track. It pans with
    the camera at the stand's own depth, a touch slower than the far touchline. (v390) The stands behind the goals and the
    corners are drawn in perspective over it (see **v390: the ends and the corners**).
  - The game puts the boards along the front and the stand's name on its panel itself: the ground's own boards,
    centred on halfway, and none on a new career's field; away from a career, the old stand with the game's words
    on its boards.
  - The camera's far touchline is now 100 px down the screen instead of 64, so the stand shows over it.
  - **The supporters (v187).** The fans are drawn pixel by pixel, in rows on the steps: seen from the chest
    up with their hands on the seat in front, the front row up against the wall, men and women with the players' skin
    tones and hair, a few with their arms up. They're smaller than the men on the pitch, as they're further off, and
    quieter in colour (the back rows a touch dimmer), so they don't take the eye off the game: 111 in the first
    bleacher (163 with its extension), 334 in the second (417 with its extra row), 249 under the covered stand and in the
    timber stand (325 on the strip the corners are cut into), and 440 over the grand stadium's two tiers. The strips are drawn at twice the stand's pixels for it.
  - The strips come from `python3 tools/sprites/make_pitch_art.py --embed-classic`, then
    `python3 tools/clips/make_stand_layers.py`, which seats the supporters. `PITCH.enable(false)` in the console puts
    the old vector pitch back.
  - The labs' tally line sits on a dark pill now that it's over the turf rather than a night sky.
  The parts come from `tools/sprites/make_player_sheet.py --embed-classic`; the styles are in
  `tools/sprites/head_variants.py`, and `assets/sprites/player_looks_preview.png` shows a few looks. A career
  player's look is seeded from the player himself, so he looks the same at every club.
- **Headers are a real leap.** Going up for a header lifts a player's feet 8 px (Heading 1) to 14 px (Heading 10),
  a quarter to two-fifths of his height. It used to be up to 83 px, over two and a half times his height. That
  covers your attacking header (K), your defensive one (J) and the computer's. Your header arms in their box
  whichever end you're attacking: it used to work only at the right-hand end, so after half-time it never did.
- **Stamina bars in the team's colour**, with no shirt number beside them. The bar is the colour of the shirt the
  team is wearing, on a dark track under a light colour and a light track under a dark one. Shirts follow the
  usual rule: your side wears its home kit, and the other side wears its home kit unless the shirts are too alike,
  then its change kit, then plain white or black. So the bars never clash either.
- **Tactics: one shape with the ball, another without it.** In a match, PAUSE > TACTICS has an OFFENSE and a
  DEFENSE tab, each with its own formation, width and way of playing (the pitch there is drawn the right way round
  again: it had been squeezed into the Office's narrow one, cutting off the keeper). In a career, the training pitch's
  Tactics tab has the same settings under WITH THE BALL and WITHOUT THE BALL.
  - **Formations.** There are sixteen shapes for eight outfielders: eleven (v127) -- 3-3-2, 3-2-3, 3-4-1, 3-1-3-1,
    3-2-1-2, 3-1-2-2, 3-2-2-1, 4-2-2, 4-3-1, 4-1-3 and 4-1-2-1, in that order on the menus -- and five copies of
    theirs, each right after the one it's a copy of (v213: see **Copies of a shape (v213)**). Five of the eleven are
    in four lines, with a defensive midfielder's spot (DM) and an attacking midfielder's (AM) where they have them:
    3-1-3-1 is a DM, two wide midfielders either side of an AM, and a striker; 3-2-1-2 two central midfielders, an AM
    and two strikers; 3-1-2-2 a DM, two wide midfielders and two strikers; 3-2-2-1 two central midfielders, two wide
    midfielders and a striker (v213, as set on the sheet: 3-1-2-2's was a central midfielder, 3-2-2-1's two were DMs);
    4-1-2-1 a DM, two wide midfielders and a striker. 4-1-3's one in the middle is a central midfielder. Every shape is
    for either phase. (v124 had eight, each one of the seven-outfielder shapes with a man more at the back; 2-4-2 and
    2-3-3, two at the back and for attacking only, went in v127, and 5-2-1 and 5-1-2, five at the back and for defending
    only, in v126.) The same eight men play in both shapes. A back three's middle man is a centre-back and its outside
    men centre-backs or full-backs, either in his own position there (v127); a back four has a full-back at each end,
    who goes up his flank with the ball as the side's instructions tell him. In a four-line shape the two midfield lines
    are a step apart. With the ball the DM holds in front of the back line as the pivot (a second DM holds beside him),
    the AM plays in the hole, between their lines behind the forwards (and the central midfielders a step behind him),
    and two wide midfielders on their own in a line hold the touchlines. Without it the deeper line screens, halfway
    between the back line and the midfield, and a lone AM stands halfway between the midfield and the forwards. Each
    man's defending spot starts as the one nearest his attacking spot, and you can rearrange either shape. A computer
    side defends in the shape it attacks in, with some exceptions. A front three drops a man into midfield unless the side
    gegenpresses, so 3-2-3 defends as 3-4-1 and 4-1-3 as 4-3-1. A direct counter sits deep and makes a back four of some:
    3-2-3 and 4-2-2 defend as 4-3-1. A shape saved before v124 is read as its new one (2-3-2 as 3-3-2; 4-2-1, which
    defended with four at the back, as 4-3-1); 5-2-1 and 5-1-2 as 4-3-1 and 4-2-2; and 2-4-2 and 2-3-3 as 3-4-1 (the
    shape it defended in) and 3-2-3 (its front three kept), each man in the spot of it nearest his old one.
  - **Width.** COMPACT, BALANCED or WIDE, set separately with and without the ball. It spreads each line, and how far
    out the wide men go, by ×0.84, ×1 or ×1.18.
  - **Seven styles, and the style is the whole game.** Each says how a side plays with the ball and how it defends
    without it, so there's no posture to set any more (PRESS HIGH, MID BLOCK and SIT DEEP are gone, and so is
    TIKI-TAKA). The STYLE menu, on both tabs, has the seven two to a line; a match's tactics have the same.
    - **BALANCED**: positional play. Wide men on the touchlines, a forward pinning their back line, two men always
      open for a pass, and runs in behind when the man on the ball can find them. Without it, a compact block around
      halfway that goes at the ball together as it comes over its line of engagement, the forwards screening the pass
      into midfield. (v112: each style's block is now its team instructions -- its lines, its press, its tackling: see
      **Team instructions** -- set as the style's picked, and yours to change.)
    - **GEGENPRESS**: win it high and go. A high line; when they play out from the back the forwards and midfielders
      mark their men; and when it loses the ball the whole side goes straight back at it, together, for five seconds.
      With the ball it's quick and forward, men running in behind, and straight at them when it's won high.
    - **CONTROL POSSESSION**: keep the ball. Three men always close for a pass, short passes and patience (it gives a
      move 10 s before it starts forcing it, against 8), few long balls and few runs in behind until the chance is
      clear. Without it, a mid block, and two seconds straight back at the ball when it's lost.
    - **WING PLAY**: wingers high on the touchlines, the full-back on the ball's side overlapping (in a shape with
      full-backs: see below), early crosses and the forwards attacking the near and far posts. A mid block without it.
    - **DIRECT**: forward quickly. Long balls up to the forwards, the midfielders up behind them for the second ball,
      and the keeper kicking long. A mid block without it.
    - **COUNTER-ATTACK** (v204, in place of FLUID COUNTER and DIRECT COUNTER): a compact block a little deep -- the
      back line at 24 m, the midfield on the line of engagement at 42 m, narrow, nobody stepping out till the ball's
      in its half -- and one forward up on halfway. When the ball's won it goes: in behind when the run's on, else
      forward on the carry and in short, quick passes, the wide men and a midfielder sprinting up past the ball and a
      man staying near it for the next one, for as long as the break keeps going (up to 10 s). Mixed from the back.
      (Till v204 there were two: FLUID COUNTER, a mid block that broke on the carry and short, and DIRECT COUNTER, two
      tight banks at the edge of the box that broke long and in behind and kicked long from the back. A side, a club
      or a career kept as either is a COUNTER-ATTACK; a career's club that played either keeps the shape it had.)
    - A save from before keeps its way of playing, yours and every club's: TIKI-TAKA is CONTROL POSSESSION; a
      COUNTER is a COUNTER-ATTACK (v204; a DIRECT COUNTER if it sat deep and a FLUID COUNTER otherwise from v116 to
      v203); BALANCED with PRESS HIGH is GEGENPRESS; any other style keeps its name and now defends in its own block.
    - **Measured.** Each style against a BALANCED side, the computer playing both sides, two 30-minute games with the
      ends swapped (ARS v MCI), per 15 minutes of the style's side. Ball: its share of the time a man of either side
      had it. Average pass, under 13 m, 25 m or more: of its passes that reached one of its own. Spread: how far apart
      across the pitch its men were with the ball. Back line: how far its defenders were from their own goal without
      it. Pressing: the seconds it spent pressing. Won back in 5 s: of the times it won the ball, how many came within
      5 s of losing it.

      | | Ball | Passes | Average pass | Under 13 m | 25 m or more | Shots | Shots against | Crosses | Spread | Back line | Pressing | Won back in 5 s |
      |---|---|---|---|---|---|---|---|---|---|---|---|---|
      | BALANCED | 49% | 177 | 19.4 m | 34% | 21% | 6.0 | 6.0 | 2.5 | 48.8 m | 33 m | 128 s | 25% |
      | GEGENPRESS | 52% | 189 | 19.7 m | 35% | 21% | 8.2 | 8.2 | 5.0 | 48.1 m | 42 m | 178 s | 31% |
      | CONTROL POSSESSION | 44% | 187 | 15.0 m | 54% | 13% | 5.0 | 5.5 | 1.5 | 46.7 m | 33 m | 177 s | 19% |
      | WING PLAY | 52% | 172 | 22.0 m | 27% | 29% | 5.5 | 6.2 | 4.2 | 51.8 m | 33 m | 121 s | 25% |
      | DIRECT | 41% | 139 | 21.3 m | 30% | 25% | 8.7 | 5.2 | 2.0 | 48.0 m | 32 m | 152 s | 22% |
      | FLUID COUNTER | 49% | 164 | 20.2 m | 34% | 23% | 8.0 | 6.5 | 2.2 | 45.9 m | 32 m | 133 s | 26% |
      | DIRECT COUNTER | 51% | 172 | 20.6 m | 33% | 25% | 5.7 | 4.2 | 2.2 | 46.4 m | 24 m | 86 s | 30% |

      GEGENPRESS defends 9 m higher than anyone (42 m to BALANCED's 33), presses longest (178 s to 128) and wins the
      most back within 5 s of losing it (31% to 25%); its games are the most open, 8.2 shots a side, and it plays the
      most passes (189). CONTROL POSSESSION plays the shortest (15.0 m, over half of them under 13 m, few long), though
      in these two games it had less of the ball than BALANCED (44%). WING PLAY spreads widest (51.8 m) and goes long
      most (29% of its passes 25 m or more); GEGENPRESS crossed more here (5.0 to 4.2). DIRECT has the ball least (41%)
      and plays the fewest passes (139), and shot the most (8.7). DIRECT COUNTER sits deepest (24 m), presses least
      (86 s) and lets the fewest shots in (4.2). Measured on the code with positions (v45). Two games a style, so a shot
      or two either way is noise.
  - **Your keeper with it in his hands (v114).** The moment your keeper has it in his hands you're on him, as you'd be on
    any man with the ball -- not left on whoever you were. The stick turns him and walks him round his box with it;
    PASS throws it to the man you're aiming at (as your pass picks him: that way, the free one -- an amber ring marks
    him), along the grass as a pass would go, and you go with it, on to him (`J` `J` threw it overarm, up and over,
    till v167: two taps now throw it as one does);
    a tap on a team-mate throws it to him, a drag off PASS throws it that way, and with nobody that way it's thrown
    into the space. CLEAR -- or SHOOT -- is his punt (v115; v169, as far as you hold it): held, it charges (the ring
    round the ball), and let go it's punted the way you're aiming, as far as it was charged -- a tap 20 m, the whole
    charge (0.9 s) 60 m. It's to a man of ours only if he'll be about where it comes down (within 6 m): then it's down
    at his feet, and you go with him; otherwise it's into the space there, for whoever gets to it. While it charges,
    where it'll come down is ringed on the pitch, and so is he if it's his. Up in the air and down (still lofted: v167
    took away the lofted pass, not this). (v115 to v168 it was pinged at once to the best man that way, 10 m to 60 m
    out, however short the press -- a tap went 60 m -- and it came down a twentieth long, over his head: a ball for a
    man 53 m up came down 64 m out. In v114 it was booted as far up as it would go, a clearance.) A goal kick is the same, kicked -- the
    ball's on the ground, so the stick turns him but he stays at it. He still has 5 s: for the last 2 s a red
    stopwatch flashes over his head, and when it's up it goes to the man you've got lit (with nobody lit, where the
    side's style says). Before v114 you were left on an outfielder and PASS played it out by the BUILD-UP -- short to
    the nearest free man, mixed to you, long up to the forwards; the computer's keeper still plays it so, by his
    side's style since v116 (the BUILD-UP instruction is gone: CONTROL POSSESSION plays it short, DIRECT and DIRECT
    COUNTER long, the rest mixed): long kicks it up to a man who can win it (with nobody, after a moment, up the
    emptier side anyway), short and mixed find a man near him when one's free (short, made to play it, takes a closer
    call before going long).
  - **The keeper and the rules (v113).** His hands only in his own penalty area -- and never to a ball a team-mate
    has kicked to him on purpose (a pass, a cross, a clearance), unless someone else has touched it since (one of
    theirs, a deflection) or it came off a team-mate's head (a header isn't a kick). Anywhere else he plays it with
    his feet, like anyone: a pass back to him, a loose ball he comes out of his box for (it used to be booted
    upfield, KEEPER CLEAR), a man on the ball he comes out at beyond his box (KEEPER OUT!: off his feet, not into
    his gloves). He used to handle everything.
    - **Yours at his feet**: you're on him -- the stick moves him with it, PASS and SHOOT do what they do for anyone,
      by his own stats (a keeper's passing is a keeper's), CLEAR is his long ball (a long pass to the man you aim
      at: v115), and one of theirs can take it off him. Played
      on, you go with it, on to the man it's for; lost, you're on the nearest of ours. You can pass it back to him
      yourself (he's one of the men your pass can pick out), and he comes for it -- your pass doesn't put you on
      him until it's at his feet.
    - **The computer's at his feet**: a touch to settle it, then a short ball to a man of his who's free -- or, one
      of yours closing in (7 m), or a side that goes long (DIRECT, DIRECT COUNTER), kicked up the pitch; with nobody
      free, a moment, then long.
      He never sits on it: one of yours stood off him gets it played past him (and see **nobody sits on it for
      free** under the line of engagement).
    - **A goal kick** sits on the ground in front of him and is kicked, short or long -- never thrown, never in his
      gloves.
  - **Winning the ball back counts.** All a side does on winning it -- a counter's break, the men going up the pitch
    at a sprint, the counter-press, a deep block noting that it lost the ball high -- starts when the ball changes
    hands. That was read from the last touch alone, and a tackle, a block or a first touch makes the ball the
    winners' before one of them has it at his feet, so it hardly ever started: over 12 minutes a GEGENPRESS side's
    counter-press was on for 151 frames, about one loss's worth, against 4313 now. Now it's the side that last had
    it at a man's feet that lost it; restarts and kick-offs are as they were.
  - **Team instructions (v112).** One set for the whole side, by its lines -- not a man's, nor a spot's -- on the other
    side of the right-hand column (INSTRUCTIONS, at the top row's end left of BEST 8: v116), for the phase you're
    looking at. Each setting is a row; under them,
    a line saying what the one you touched last does. A career keeps your side's, an exhibition club its own (only
    where you've changed its style's), and picking a style sets that style's (see below); then change them as you like.
    - **Without the ball**, first a little pitch of their own, to scale, our goal on the left: the DEFENSIVE LINE (how
      high the back line holds, with the ball far off) and the LINE OF ENGAGEMENT (where the side starts to go at it),
      each a line to drag -- a finger anywhere on the pitch takes the nearer one -- with its distance from our goal on
      it, and dots for where the three lines stand. The back line goes from 15 m to 50 m, the line of engagement from
      30 m to 80 m, and never closer to the other than 14 m: dragged into it, a line stops. Then the rows: ENGAGE WITH
      (FORWARDS: the forwards on the line of engagement, the midfield halfway between them and the back line; MIDFIELD:
      the midfield on it, the forwards a few yards ahead, further if they're told to PRESS UP); DEFENDERS (HOLD THE
      LINE: their height held, and a runner picked up a beat late, as before; OFFSIDE TRAP: with the man on the ball
      facing them, free to pick a pass, and one of theirs on their line, they step up together 3.5 m for a moment --
      leave a man on the old line and he's off when it's played; they don't track runners, they leave them to the
      flag; FOLLOW RUNNERS: a runner picked up from further, at once, from a wider zone, and gone with across the pitch;
      PRESS UP: out to a man dropping in front of them, tight); DEF TACKLES and MID TACKLES (STAY IN FRONT: goal-side,
      a yard further off, and in only when the ball's there to win -- not at a man running at him; BALANCED: as before;
      TACKLE: tighter, and in for it half as often again); FORWARDS (CONSERVE: up the pitch for the ball out, no sprint
      back; DEFEND THE LINE: on the line of engagement, in the way of the passes into midfield; PRESS UP: at the ball
      beyond the line, and on the men it could go to); FWD SPRINT (v284: SPRINT, as before; JOG, the forwards never
      sprint while the other side has it, whatever the moment).
    - **The line of engagement, in the match.** With the ball beyond it (and a stride, 10 m), nobody goes and gets it:
      the man nearest waits on his line, in the lane between his place in it and the man on the ball, and the block
      waits with him; the ball coming over it springs the block, all of it at once (it used to be the middle third,
      for every side). Only forwards told to PRESS UP go beyond it. A man a long way upfield of his place in the block
      (15 m; a forward told to DEFEND THE LINE 18 m) gets back at a sprint, so a deep block forms quickly. But nobody
      sits on it for free: a man who keeps the ball within 5 m of where he had it for 3 s gets the nearest of theirs
      out to him wherever their line is (about 1 to 8 s more, by how deep they sit) -- without it, a man stood still
      on the ball in his own half kept it all day.
    - **With the ball (v284).** WINGER RUNS and WINGER WIDTH (a shape with wingers), WIDE MIDS (one with wide
      midfielders) and DEF OVERLAP: see **WITH THE BALL, SOMETHING TO SET AGAIN (v284)**. The centre-backs, the midfield
      and the forwards still play as below.
    - **With the ball: nothing to set (v161 to v283).** The instructions were for without the ball. With it, each line's runs
      are the same for every side -- the full-backs support, one central midfielder holds and the others play between
      their lines, one forward pins their last line and one comes short, the wide men stay high and wide -- and what
      makes a side's attacking its own is its style (WING PLAY's full-backs overlap and the crosses come early, DIRECT
      goes long to the forwards, the counter styles break, GEGENPRESS goes forward quickly...: see **What a style
      sets**) and each man's habit (a wing-back gets forward, a poacher runs in behind, a false nine drops in, a
      target man holds it up). WITH BALL's INSTRUCTIONS says so, under the style's name, with a button over to WITHOUT
      THE BALL. Before, there were four to set: DEFENDERS (STAY BACK, SUPPORT, PUSH UP), MIDFIELD (STAY BEHIND,
      BALANCED, GET FORWARD), FORWARDS (COME SHORT, BALANCED, IN BEHIND) and WIDE MEN (TO FEET, BALANCED, IN BEHIND);
      a career's settings for them are dropped as it's loaded. How the side plays out from the back -- the keeper's ball, and how the back
      line moves it on -- was BUILD-UP (SHORT, MIXED, LONG); since v116 it isn't an instruction but the style's:
      CONTROL POSSESSION short, DIRECT long, the rest mixed (DIRECT COUNTER's was long till v204).
    - **What a style sets.** BALANCED and WING PLAY (and FLUID COUNTER, till v204): the back line at 32 m and the line of engagement at
      54 m (where the old mid block stood), everything else BALANCED (and the defenders HOLD THE LINE, the forwards
      DEFEND THE LINE, the full-backs SUPPORT; v284: the wide men BALANCED, the forwards SPRINT, DEF OVERLAP FINAL
      THIRD but WING PLAY's IN BUILD-UP and COUNTER-ATTACK's NEVER). GEGENPRESS: 46 m and 68 m, both lines TACKLE, the forwards PRESS UP.
      COUNTER-ATTACK (v204): 24 m and 42 m, the midfield on the line of engagement (DIRECT COUNTER's were 20 m and 34 m,
      and long from the back, as DIRECT;
      CONTROL POSSESSION short: the style's own, no instruction since v116). The computer's clubs play their style's -- they used to have no
      instructions at all. (The block the old code still reads -- high press, mid block, low block -- follows them: a
      high one with the forwards pressing up and the line of engagement at 62 m or more, a low one with the back line
      at 24 m or less.)
    - **Measured** in computer v computer matches (Arsenal against Aston Villa, ten minutes, three a setting, Arsenal
      told one thing, Villa on BALANCED's). Without the ball -- with Villa on it a while in their own half:

      | Arsenal told | Back line | Midfield | Forwards | A man on theirs on the ball | Won it in their half |
      |---|---|---|---|---|---|
      | BALANCED's (32 m, 54 m) | 30 m | 46 m | 58 m | 16% | 10 |
      | Lines deep (18 m, 36 m) | 21 m | 40 m | 51 m | 2% | 9 |
      | Lines high (46 m, 70 m) | 42 m | 56 m | 65 m | 34% | 22 |
      | ENGAGE WITH MIDFIELD | 30 m | 54 m | 61 m | 31% | 25 |
      | FORWARDS PRESS UP | 31 m | 47 m | 60 m | 20% | 18 |
      | GEGENPRESS's | 40 m | 55 m | 63 m | 36% | 22 |
      | DIRECT COUNTER's | 20 m | 42 m | 52 m | 4% | 10 |

      (Three matches' worth; the lines measured where they stand, the defenders' mean.) Both TACKLES at TACKLE: 99
      tackles in three matches, against 54; at STAY IN FRONT, 36. DEFENDERS PRESS UP: 73 tackles, the back line 1.5 m
      higher. The OFFSIDE TRAP: with Villa on it in midfield, the back line 2.5 m higher, and two offsides in three
      matches (the computer won't play a ball to a man it can see is off, so it's your passes it catches). FOLLOW
      RUNNERS is the subtle one: the nearest defender half a metre nearer a runner in mid-run. CONSERVE plays as DEFEND
      THE LINE in a mid block (the forwards are up anyway); in a deep one its forwards stay up for the ball out. With the
      ball: runs in behind in three matches -- BALANCED's 319, the WIDE MEN TO FEET 178 and IN BEHIND 342, the
      FORWARDS COME SHORT 255 (the strikers 9 m deeper) and IN BEHIND 350, the MIDFIELD GET FORWARD 356; STAY BEHIND
      keeps the central midfielders 5 m deeper; DEFENDERS PUSH UP has the centre-backs 1.5 m further up and STAY BACK
      3 m further back. The computer's keeper told LONG kicks it every time, told SHORT throws or rolls it.
    - **Centre-backs.** One told to STAY BACK sits 2.4 m further behind the ball once it's past our third.
    - **Without the ball.**
      - A centre-back told to STEP UP picks up a man 16% of the time (4%); a wide midfielder told to, 33% (14%).
      - A striker told to STAY FORWARD waits 7.5 m higher, and one told to COME BACK 5.4 m deeper.
      - A central midfielder told to INTERCEPT is in a passing lane 10% of the time. One told to COVER WING is
        2.7 m nearer a ball that's been out wide for 1.5 s.
  - **Anyone can play anywhere**, the keeper included. Swap any two men, or put an outfielder in goal (the keeper
    then takes his spots in both shapes). BEST 9 puts a keeper in goal and the best eight by their ratings in the
    spots they're in, a man in his own position ahead of an equal one out of it.
  - **Positions: his own, his second ones, and the rest.** A spot in a shape is a CB, FB, DM (a defensive midfielder's:
    v127; a holding midfielder's till v357), CM, AM (an attacking midfielder's: v127), WM, W (a winger's) or ST. Since v118 it's a man's ARCHETYPE that
    says where he can play, not his position: the spots it plays are his own, and the ones it covers his second
    positions -- a stopper is a centre-back and nothing else, a cover CB can go out to full-back, a libero is a
    centre-back and a defensive midfielder both, a false nine a striker who can drop into the hole (an AM's spot). Every
    archetype's are in the table under [Playing styles](#playing-styles). The outside spots of a back three are a
    centre-back's and a full-back's alike (v127): a full-back there is in his own position, nothing off him, as a
    centre-back is. (A man without an archetype -- none in a career now -- goes by his position, as every man did
    before v118: a CB also FB; a FB also WM and CB; a DM also CM and CB; a CM also DM, AM and WM; an AM also CM, W and
    ST; a WM also FB and W; a WNG also WM and ST; a STK also W.)

    Anywhere else he's out of position. What it costs him is his reading of the game. In a second position he loses
    0.6 of his Def IQ out of possession and 1.2 of his Off IQ on the ball; out of position, 3 of each. In a match it's
    the spot he takes with the ball that costs him Off IQ and the one he takes without it Def IQ, so a winger who
    drops to wide midfield without the ball loses a little Def IQ and nothing else. His other ratings are as they
    were. His rating in a spot is his own in his own position; in a second one, his own less a point for each point of
    IQ he loses there (2); out of position, his rating for that line less 6 (what his attributes make him there, if
    it's not his own line). On the tactics pitch a man's rating is lime in a second position of his and amber out of
    position, and his card says why under the number, in Training and in a match: "74 → 72 · second position" (v152;
    it was "74 at CB", and in a match nothing, and a man two under his rating read as a fault). In Training a second
    line has him on the day, his fitness and his mood counted as a game counts them: "today 69 · tired, unsettled".
    The computer's clubs pick each
    spot's man by position: in a new career about 83% of them play in their own, 15% in a second one and 2% out of
    position (v127: 85%, 12% and 3% before -- a holding or an attacking midfielder in a central one's spot is in a
    second position; v118: archetypes are choosier than positions were -- 72%, 27% and under 1% before -- so a computer
    squad's positions are dealt to fit its shapes: see [Playing styles](#playing-styles)). Who defends where, when a side's shape without the ball isn't its shape with it (yours too, when you
    change one), is still each man to the spot nearest his, but now in a position of his own before another: a second
    position counts as a little further off, one he'd be out of position in as about a spot further on. So a side
    that drops a midfielder into its back line without the ball drops one who covers there -- an anchor, who covers
    centre-back -- rather than a playmaker beside him (v118). The computer's clubs had
    about 7% of their men out of position without the ball, then about 4% (about 6% with archetypes, v118), none of
    them further from their spots; what's left is the shape's doing (a back three from a side with two defenders in
    it). Before, nothing was lost in a match, and a man was only rated afresh for a spot in another line (a winger at
    wide midfield was rated as a midfielder: 90 down to 78; now 88).
  - **Moving men is a drag.** Touch a man and move your finger, and he's up at once: there's no hold to wait for
    (nothing on the pitch scrolls, so a moving finger can only mean him). A tap, however long, only shows his card. With a
    mouse, just drag. He stays where you picked him up and moves with your finger from there. While he's up, every spot on the pitch shows what he'd be rated
    there, in the scheme's colour in his own position, lime in a second one and amber out of position. Drop him on another man and they swap
    spots (in the shape you're looking at), or on a sub and the sub comes on (in both shapes). In the clubhouse's
    Squad tab you can drop a man from the list onto a small pitch above his card (v171: a finger across him carries
    him; up or down, it scrolls the list).
- **Clearances read the game.** Def IQ decides how far a clearance can go and how surely it finds a team-mate up the
  pitch. That covers your CLEAR, the computer's clearances and headed clearances.
  - **Your clearance, charged (v107).** With the ball at your feet in your own half, CLEAR (`L`, or CROSS on a phone)
    charges it: hold it and the meter round your man fills (blue, 0.6 s to full), and it goes as you let go. A tap
    clears it a short way and low -- two-fifths of how far he can clear one, rated 5.5 coming down some 11 m on and
    1.4 m up at the top -- a quarter charged 15 m, held full the whole way, high (28 m on, 4.2 m up, rolling on to
    about halfway: as every clearance went before). A loose ball coming at you, the press arms a first-time clearance
    as before: still holding as it reaches you, it goes the whole way; let go, as far as you'd charged it. Headed
    clearances are one press, no charge: how far is his Heading.
  - **How far.** A kicked clearance can carry ×0.85 of what Shot power gives it at Def IQ 1, and ×1.3 at 10: for a
    man with Shot power 4.5, about 18 m against 27 m.
  - **Where to.** It looks for a free team-mate upfield within reach 25% of the time at Def IQ 1, and every time at
    10. If you're pushing the stick, it looks the way the stick points; if not, anywhere upfield. Its spread narrows
    from up to 4.6° to 1.1°.
  - **Measured in open play**, a clearance finds a team-mate 8% of the time at Def IQ 1, 31% at 5.5 and 65% at 10.
  - **Headers.** A headed clearance goes ×0.9 to ×1.15 as far, from Def IQ 1 to 10, and is aimed more surely and
    truly at a team-mate. So is your own defensive header.
- **Strength is body on body.**
  - **Running into each other.** Two men who run into each other are pushed apart, and the stronger holds his
    ground: 7 against 5 splits it 27/73 and 9 against 3 4/96 (it was 42/58 and 25/75). A stronger man running into
    a weaker one also knocks him off his line, by the square of the gap: near-equals hardly notice, a big gap sends
    him clearly aside, and a huge one (4 points or more, run into hard) puts him down for a moment, and off the
    ball if he had it. The strong man barely checks.
  - **The cushion.** The man on the ball holds one of theirs off his back and sides, as if he had an arm out. It
    grows with his Strength (0.4 m at 10) and more with how much stronger he is than the man trying to get through
    (another metre for the whole scale between them): 9 against 3 keeps him about 1 m off, level men 0.2 m, and a
    weak man on the ball against a strong one has next to none. It covers his back and sides and fades out 45°
    either side of the way he's facing, so in front of him nothing has changed. Flat out it's a third smaller.
    - A man leaning on it can only edge round it, the slower the bigger the gap between them.
    - Leaning on it wears it down: a stronger man is through it in under a second, a level one in about 1.7 s, and
      a much weaker one hardly dents it (a 3 on a 9: an eighth of it in 2 s). Off it, it comes back. A stronger man
      who's through it, up against his back, muscles him off the ball: 9 against 4, about two times in three inside
      a second.
    - His tackle reach doesn't count through it.
  - **Measured**, with you running upfield with it (not sprinting) and one of theirs pressing from 2 m behind you,
    straight behind or off your shoulder, 12 goes each over 4 s:

    | You against him | Robbed, straight behind (before → now) | Robbed, off your shoulder (before → now) |
    | --- | --- | --- |
    | 8 against 4 | 3 → 0 | 4 → 1 |
    | 7 against 5.5 | 2 → 1 | 11 → 0 |
    | 5.5 against 5.5 | 7 → 4 | 11 → 12 |
    | 4 against 8 | 12 → 12 | 12 → 12 |

    Standing still with it, you're robbed every time, before and now: he comes round you and takes it from in
    front (22° to 55° round from the way you're facing). At 8 against 4 that takes him 1.1 s from straight behind
    (it took 0.8 s). Hold SKILL to shield it instead (see **Holding SKILL**).
  - **Holding it up.** The computer's centre-forward is keener to hold it up the stronger he is: no keener at
    Strength 5.5, up to 1.6 times at 9 and over. How sure he is of keeping it under pressure leans on Strength more
    too.
- **Curve is one stat.** It was Shot curve. Now it's Curve, and it bends crosses, through balls and long passes as
  well as shots (a shot's curl is as it was).
  - **Crosses swing.** Facing the byline it's an outswinger, bending away from goal; facing back toward his own
    goal, an inswinger, bending in toward it; side-on, whichever brings it onto the run of the man it's for (him
    standing, away from the nearest of theirs to where it's going). It's aimed with the swing in, so it still comes
    down on the spot: a 25 m cross at Curve 10 bows about 1.9 m off the straight line and comes down within 0.5 m of
    the spot (Crossing 10); at Curve 1 it hardly bends. Crosses no longer lose pace skimming the grass as they're
    struck, so they get there on time and at head height (they used to arrive a tenth of a second late, nearly on
    the grass).
  - **Everyone reads the swing:** the keeper coming for it, and the men attacking it and defending it. It's still
    harder to deal with. A defender's chance in a heading duel drops by up to 10 points at Curve 10, his headed
    clearance goes a fifth less far and twice as wild, and the keeper's reach for it is 15% shorter.
  - **Passes bend only when it helps, and not much.** A through ball (till v167: see **Through balls, bent as they
    were drawn (v167)**), or a long pass (along the grass over 24 m, your lofted ball over 20 m while there was one),
    to a man running across its line bends a little into his path. At Curve 10 a pass turns
    16° at most over its flight, and a through ball gets to him turned 7° his way; at Curve 1, 1°. It used to turn up
    to 40°, a banana that took a long ball round almost anyone in its way. One with a man of theirs on its line bends
    a little away from him, not round him: at Curve 10 it passes a man 0.6 m off its line 0.1 m further off than at
    Curve 1. To a man running along its line it goes straight. Yours bend the same way as the computer's. In the
    computer's games a curled long ball at Curve 10 now bends 15° on average, where it bent 36°. Whether a long ball
    gets there doesn't hang on Curve, though: with every man at Curve 10 or every man at 1, about nine in ten passes
    of 20 m or more reach one of ours.
  - **The computer's through ball round their line.** A through ball to a man running in behind their back line
    goes through a gap in it -- between two of their back line 3 m or more apart, or, the run being out past their
    outside man, between him and the touchline -- and bends on round onto the runner along a steady arc (the same
    turn every metre, however it slows), as much as that takes and as much as the passer's Curve gives him: 6° of
    turn over its flight at Curve 1, 43° at 10 (34° before v165; over 15 m, from a few centimetres off the straight
    line to a metre and a quarter). He chooses it on that path, not on a straight line through a man, so a passer who can bend it finds
    balls in behind that one who can't misses: where the straight ball goes a couple of metres from one of theirs, a
    Curve 10 passer bends it away from him and its chance of getting there goes from about 0.23 to 0.30; out wide,
    with the runner outside their full-back, from 0.36 to 0.60. One he'd have to bend more than he can, he bends as
    far as he can (or half that, if the full bend takes it onto the next man), or plays it straight. It's weighted
    as any through ball is, a touch harder for the longer way round; everyone reading the ball reads the bend, and
    a touch on the way ends it. Yours go where you drag them, as before.
  - **Curve in through balls (v165).** Curve counted for nothing in your through balls, and worse than nothing at
    10. Measured on 1000 varied scenes a Curve (a man breaking past a back line of two at an angle, their keeper in
    goal, everyone fresh and free to go for the ball), 68 in 100 of your through balls ended up yours at Curve 1 and
    63 at 10. The reasons, and what's changed:
    - **Your man reads the bend.** Once a through ball's played he's yours, run onto it while you leave the stick
      alone, and he ran to where it would come down if it went straight: for a bent one, a long way wrong (10 m off
      in the test's scene). He now runs to the spot it was played to, then after the ball once it's past, as your
      team-mates always have. A straight one he reads as before.
    - **No bending round a man it's flying over.** Your through ball is lifted as any pass is (over 10 m or so it's
      over a man's head for most of the way), but it bent round a man on its line wherever he was: in more than half
      the scenes, round a man who couldn't have touched it. Now only a man it'll be low enough for counts.
    - **Bent away from the man closing on it.** With nobody in its way and one of theirs closing on where it's going
      -- the one of theirs who'd be there soonest, if he'd be there by the time it is (none of it half a second
      behind it) -- it's bent away from him, so it comes in from his far side. Otherwise into the runner's path, from
      3° off his line (a long pass, 7°).
    - **More bend.** A through ball turns up to 29° over its flight at Curve 10, 16° at 5.5, 2° at 1 (a long pass,
      still 16° at most). The computer's round their line, up to 43° (34°).
    - **Harder to deal with.** As a curling cross is, by the bend it was struck with, till anyone gets a touch on it:
      a man of theirs has up to a fifth less reach for it at Curve 10 (a ball 0.9 of his reach off him he gets to
      straight, and not curling), and a worse touch on it (on the game's 0 to 1 scale, about a quarter lower); the
      man it's for takes it a little the cleaner. The computer's men read it so, cutting it out and choosing it.
    - **What it comes to.** Your through balls on the same 1000 scenes a Curve: 69 in 100 yours at Curve 1, 68 at
      5.5, 70 at 10 -- Curve no longer costs you. The computer's (a team-mate's, or theirs, chosen as the computer
      chooses, along the grass: 419 a Curve where it chose one), 70 in 100 getting to their man at Curve 1 and 75 at
      10, where it was 68 and 71.
  - **Through balls, bent as they were drawn (v167).** On the coaching page, ten through-ball chances from the game's
    own matches were drawn as they should be played, the ball through to the runner. Nine of the ten were bent hard:
    43° to 87° of turn over the flight (67° on average), bowing 2.5 to 3.7 m off the straight line, the turn coming
    late -- about a sixth of it done halfway along, two-fifths three-quarters of the way -- and every one with its
    belly away from the nearest of theirs to where it was going. The shortest, 11 m, went straight. So now:
    - **Hooked in late.** A through ball, yours or the computer's along the grass, sets off a little wide and runs on
      almost straight, then hooks in onto the spot: the turn on it comes with the cube of the way it's gone (an eighth
      of it done halfway along, two-fifths three-quarters of the way). It finishes on the spot it was played to and
      gets there when it would have, struck that much harder for the longer way round (7% further at 72°). Everyone
      reading the ball reads the hook.
    - **As much as his Curve gives him.** 9° of turn at Curve 1, 40° at 5.5, 72° at 10 (v165: 2°, 16° and 29°), none
      on a ball of 11 m or less and all of it from 15 m. At Curve 10 a 21 m ball bows 3.3 m off the line.
    - **Which way.** Its belly away from one of theirs on its line (one it's low enough for there), or else from the
      nearest of theirs short of the spot within 18 m -- a man beyond the spot it would only turn in toward -- unless
      another way clearly keeps it further from their men along the way: hooked the other way, half as much either
      way, or straight. A runner through a gap between two of them gets it straight: its belly would take it into
      one of them. Against the drawings, it bends each of the nine the way it was drawn. With nobody of theirs near
      it goes straight (v165 bent it into the runner's path; none of the drawn balls were).
    - **The computer** hooks it the same way and chooses it on its hooked path, and plays it straight where the way
      round would be further than it can get it there (it never drives one harder than 900 px/s). (Choosing among the
      ways on how soon each of theirs could get to it was tried: it took the full hook far more often, and only a
      third of those came off.) Its ball round their line is as hard to deal with as it was: as curling as a through
      ball can be from 29° of turn (against the hook's 72° it would have counted for less). Every ball along an arc -- the
      computer's round their line too -- now turns, each step, to the way it should be going halfway through the
      step rather than at its end, so a quick one finishes where it was meant to.
    - **What it comes to.** On 1000 scenes like the drawn ones -- a man breaking in behind with one of theirs a few
      metres off him, level or behind, the other well across, their keeper home -- 82 in 100 of your through balls
      end up yours at Curve 1 and 89 at 10, where it was 81 and 82. Through a gap between two of them (v165's 1000
      scenes), 70 at Curve 1 and 70 at 10 (67 and 70). The computer's, chosen as it chooses: with one of theirs off
      the runner, 91 and 92 in 100 getting to their man (89 and 91); through a gap, about 72 at both (about 68 and
      75). These move a few in 100 from one run of the same scenes to the next.
    - **Where it's played to stays.** The drawn balls ended about a quarter further ahead of the runner than the game
      plays them (10 m on average, against 8). Played that far ahead (30% further), 57 in 100 of your through balls
      ended up yours through a gap at Curve 1, against 67 before: the runner got there later, their keeper sooner. So
      it's played as far ahead as it always was.
  - **Through balls, as much bend as they need (v168).** The second coaching round: twelve more moments with a Curve 1
    ball and a Curve 10 ball to draw on each (nine were drawn), each line made a smooth curve the game could strike,
    with the spot it's met at marked on it. What they showed:
    - **Less bend, met on the curve.** The Curve 10 balls bowed about half as far as the game's by the spot (0.8 to
      2.9 m, where the game's bowed 2.5 to 5.4 m: "curve 10 is overshooting"), had turned 30° to 50° by the time they
      were met, about four-fifths of the way along the line, and were still turning: left alone, they bent on past the
      spot. The Curve 1 balls were close to straight, 2° to 4° by the spot.
    - **Only as much as it needs.** The clearer the straight ball's way, the less the Curve 10 ball bent: straight with
      4 m clear of everyone (the nearest man 4 m from the spot, behind it); about 45° with one of theirs in its way; a
      little more on a longer ball. Its belly away from a man in its way, else the nearest short of the spot (seven of
      the eight bent ones).
    - **Met toward the passer's side.** Every spot was on the passer's side of the runner's line: as far ahead of him
      as the game's, and about half that again across.
    So now:
    - **Bent as much as it needs.** By the spot a through ball has turned as much as the passer's Curve gives him, 6°
      at Curve 1 and 45° at 10 (v167: 9° and 72°, all of it by the spot), times as much as the pass needs: all of it
      with the straight ball to the spot passing within 1.75 m of one of theirs, none with it 4.75 m clear of them all,
      and a little more for each metre over 15 m (none on a ball of 8 m or less, all of it from 11 m). Through an open
      lane a Curve 10 ball goes nearly straight, as a Curve 1 ball would.
    - **Met on its curve.** It's met four-fifths of the way along its curve, the turn still coming, so left alone it
      bends on past the spot. Struck that much harder for the longer way round, it gets there when it would have.
    - **Round whom.** Its belly away from a man of theirs in its way (within 2.5 m of the straight ball, a tenth of the
      way along or more and not at the spot: not the man closing down the passer), else from the nearest of theirs
      short of the spot within 18 m; another way only when that's clearly the safer, by a wider margin than before.
      Played to the spots drawn, it bends seven of the eight bent balls the way they were drawn (the eighth was bent
      toward its man), within about 7° of the drawn bend on average.
    - **Where it's met stays.** Played half that again across toward the passer's side, as drawn, your through balls
      were lost far more often (the man of theirs on that side got there): through a gap at Curve 10, 50 in 100 yours
      against 69; with a fifth of it across, 65. So it's still played along the runner's line.
    - **Out wide, the computer's hooked too.** Its ball in behind down the line, between their outside man and the
      touchline, now hooks in late as drawn (34° by the spot) where it went round him on a steady arc (43°): with
      less bend on the hook, that's become the safer of the two.
    - **What it comes to.** Your through balls on the same 1000 scenes a Curve: through a gap, 71 in 100 yours at
      Curve 1 and 68 at 10 (70 and 70 in v167); with one of theirs off the runner, 80 and 82 (82 and 89). There the
      v167 hook kept more: a curling ball is harder for them to deal with, and the bend no longer goes on balls whose
      way is clear (with the full bend on every one that has someone to bend round, it was 86). The computer's, chosen
      as it chooses: through a gap 71 and 80 in 100 getting to their man (about 72 and 72), with one of theirs off the
      runner 90 and 94 (91 and 92). These move a few in 100 from one run of the same scenes to the next.
  - **Curve by level, by length and by the spin on it (v169).** Curve was too strong in the middle of the scale -- a
    man of 7 or 8 bent it nearly as a 9 or 10 did -- and short passes bent as much as any. So now:
    - **A share of the most, by his Curve:** none at Curve 1, 5% at 2, 10% at 3, 15% at 4, a quarter at 5, 35% at 6,
      half at 7, 65% at 8, 80% at 9 and all of it at 10, in between by how far he is between them (30% at 5.5); and
      the most is a twentieth less than it was. Shots, crosses and passes alike (v180: crosses by tenths instead -- see **A cross bends by Curve a tenth at a time**). (It went evenly from a little at
      Curve 1 to all of it at 10: two-thirds of it at 7, more than three-quarters at 8.) A through ball by the spot,
      needing all its bend on a middling ball: none at Curve 1, 13° at 5.5, 21° at 7, 28° at 8, 34° at 9, 43° at 10
      (6, 26, 32, 36, 41 and 45). A long pass 15° at most (16), the computer's round their line 41° (43). A Curve 1
      cross had no spin on it at all (v180: a tenth of Curve 10's), and a Curve 10 one swings a twentieth less; a shot's curl the same -- none at
      Curve 1, a Curve 1 man's swiped shot goes where it's swiped -- and the computer's shooter curls one only with
      enough on it to beat the keeper, from about Curve 6.5 (it was 3.5).
    - **By how far it's going:** a pass or a through ball bends best over a middling distance -- all of it from 17 m
      to 27 m; less on a short one, none at 8 m or less and half at 12 m (a short pass); less on a long one, 80% at
      32 m (a long pass) and half from 42 m. A cross's swing and a shot's curl as they were. The computer's through
      ball along the grass doesn't get much past 18 m at its top pace, so most of his are bent less than they were.
    - **The hook, by the spin on it.** A ball with spin on it is pushed sideways by the air it drags round with it --
      quicker past one side than the other (Bernoulli: the Magnus effect) -- the harder the quicker it's going, so it
      turns as its spin over its pace; and along the grass its pace falls off steadily with the way it's gone. So a
      hooked through ball bends from the moment it's struck and the more as it slows: by halfway to the spot two-fifths
      of the turn it has by the spot, by three-quarters of the way two-thirds of it, and on it bends past the spot
      (v167-v168, fitted to the drawings: the cube of the way it had gone -- straight, then a dip at the end, 15% of
      it halfway, 46% three-quarters). A Curve 10 ball 19 m to the spot, needing all its bend, has turned 43° by the
      spot, bulging 1.8 m off its line; on a 16 m ball with a man of theirs 2 m off its line, it comes in turned 20°
      toward the runner's side, where the dip had it 31°.
    - **What it comes to**, on the same 1000 scenes a Curve as before (v168 → now). Your through balls ending up
      yours, through a gap: 71 → 67 in 100 at Curve 1, 67 → 68 at 8, 68 → 69 at 10; with one of theirs off the runner,
      80 → 76, 79 → 79, 82 → 81. The computer's, chosen as it chooses, getting to their man: through a gap 71 → 66,
      82 → 85, 80 → 80; with one of theirs off the runner 90 → 87, 95 → 93, 94 → 95. With no bend at all a Curve 1
      ball loses 3 to 5 in 100; at 8 and 10 they're as they were. These move a few in 100 from one run to the next.
  - **A cross bends by Curve a tenth at a time (v180).** A cross takes 10% of the most a cross can bend at Curve 1,
    20% at 2 and so on, all of it at 10 -- not the table above (none at Curve 1, half at 7). From the byline a Curve 1
    cross bows 3 or 4 px (about 0.15 m) where Curve 10's bows 43 or 44 (1.9 m), and counts as curling 0.095 -- for the
    keeper coming for it and the header off it -- where Curve 10's counts 0.95. Through balls, long passes and shots
    keep the table. (v169-v179: the table for crosses too, so no bend at Curve 1.)
- **The six** on a player's card are each the average of the attributes under them. They're only what the card
  shows: a man's rating comes from his playstyle's weights (v202; his line's before -- see **Ratings**).

  | | Attributes |
  | --- | --- |
  | PAC Pace | Speed, Accel, Agility |
  | PHY Physical | Strength, Stamina, Heading |
  | TEC Technique | Ball ctrl, Dribbling, Composure, Curve |
  | PAS Passing | Short passing, Long passing *(v163)*, Crossing, Off IQ |
  | SHO Shooting | Shot acc, Shot power, Long shots |
  | DEF Defending | Tackle, Slide tackle, Interceptions, Def IQ |

  Agility went from Physical to Pace (it's how he turns on the run), Heading from Defending to Physical (it's a duel
  at both ends) and Curve from Shooting to Technique (it bends his crosses and passes as well as his shots).
  A keeper's six: DIV Diving, REF Reflexes, REA Reach, SPD Speed, KIC Kicking (distribution, long passing, ball control,
  composure) and HAN Handling (v77; composure and ball control were a CMP of their own).
- **Passing in two (v163), one composure (v370).** Passing is **Short passing** and **Long passing** (on the cards: Short
  pass, Long pass). Composure was split in two as well from v163 to v369; it's one stat again.
  - **The pass's stat, by its length.** A pass up to 12 m goes by Short passing alone, one of 32 m or more by Long
    passing alone, and between them by a blend that moves along the way: a quarter Long passing at 17 m, half at
    22 m, three-quarters at 27 m. Everything that went by Passing goes by that: how true it goes (the short drift and
    the long ball's spread), a through ball's weight, the computer's own reckoning of a pass. How far a man can hit it
    well (281 to 713 px), how quickly your pass winds up and the check on a long pass where it lands (v167; the
    computer's lofted balls did, while there were any) go by Long passing; a
    one-touch pass and a throw-in by Short. Composure and Curve come in as they always did. Measured on the pitch, nobody
    near: a man of Short 10 and Long 1 is 0.05° off on average at 8 m and 10.6° at 40 m; one of Short 1 and Long 10,
    0.14° and 1.35°.
  - **One composure (v370).** A man's Composure is what he keeps of his game under pressure, whatever he's doing and
    wherever he is (see **Pressure and composure (v209, v370)**). A mood high or low, the dressing room, a loyal
    crowd and the big games move it.
  - **Every man has both passings.** A role's usual make: a keeper's Long passing 5 (Short 5.5), a defender's 5.5 (6), a
    midfielder's 6.5 (7.5), a forward's 5 (6). Each archetype has its own on top: a deep creator 2.5 more Long passing,
    a ball-playing centre-back, a playmaker and a wide playmaker 1.5. An exhibition side's men keep every stat they had
    (Long passing is made after the old ones are drawn, as Handling was); a career's men are made with it. A career from
    before gets it once, as it's loaded: each man's from his own Short passing, moved as his role and archetype move it
    -- his best and his ceiling the same way. It develops like the rest, with the technical coach, as Short passing and
    Composure do.
- **No lofted passes (v167); no backspin (v169).**
  - **No lofted passes.** There's no double-tap of PASS to put it in the air any more: two taps are a pass, struck
    as low as any pass that long, so a tap of PASS goes at once (it waited 0.15 s in case a second tap was coming).
    Your keeper has no overarm throw (two taps throw it as one does), and the computer never lofts one: no lofted
    switch of play out to a man on the far side, no chip over a man in the way of a long ball. A long pass still has
    the lift it always had (the longer, the higher); goal kicks, the keeper's long ball, crosses (a double-tap of
    CROSS is still the low one), clearances and the skill moves are as they were.
  - **No backspin (v169).** A long pass runs on through its bounce as any pass does, whatever his Long passing: the
    same pace through it at Long passing 1, 5.5 and 10, the same way on, through balls too. (v167 to v168 a long pass
    from a man with the Long passing for it checked up where it landed: through the bounce it kept 60% of its pace at
    Long passing 10, 80% at 5.5, all of it at 1, by how much of a long pass it was -- a 33 m pass stopped 37 m on at
    Long passing 10 and 46 at 1, and got to the man it was for at 8 m/s against 17.)
- **Ratings (v122).** A man's rating is a weighted average of his stats (times ten), the weights out of 5 and set by
  his line -- keeper, defender, midfielder, attacker -- not his exact position or his archetype. (v202: by his
  playstyle now -- see **By his playstyle**, below; the table is his line's, which a man is still made by.) What his line's game
  is made of counts 5, then 4 and 2, and every other outfield stat 1, so even a defender's shooting counts a little:
  a Division 2 centre-back goes from 49 to 55 with his three shooting stats taken from all 1s to all 10s (his tackling
  the same way: 37 to 65). Before v122 the weights were 1 to 3 and a good many stats counted for nothing -- crossing
  and curve for anyone. A keeper's rating is his keeping, and a little his feet.

  | Stat | Defender | Midfielder | Attacker |
  | --- | --- | --- | --- |
  | Def IQ | 5 | 2 | 1 |
  | Tackle | 5 | 1 | 1 |
  | Interceptions | 5 | 2 | 1 |
  | Slide tackle | 4 | 1 | 1 |
  | Strength | 4 | 1 | 1 |
  | Heading | 4 | 1 | 2 |
  | Speed | **6** *(v144; 4 before)* | **6** *(v144; 2)* | **6** *(v144; 4)* |
  | Acceleration | **5** *(v144; 2)* | **5** *(v144; 1)* | **5** *(v144; 4)* |
  | Agility | 2 | 4 | 4 |
  | Stamina | 2 | 4 | 1 |
  | Composure *(v370)* | 2 | 4 | 4 |
  | Short passing | 1 | 3 | 1 |
  | Long passing *(v163)* | 1 | 2 | 1 |
  | Off IQ | 1 | 5 | 4 |
  | Ball control | 1 | 4 | 4 |
  | Dribbling | 1 | 4 | 5 |
  | Crossing | 1 | 1 | 1 |
  | Curve | 1 | 1 | 1 |
  | Shot accuracy | 1 | 2 | 5 |
  | Shot power | 1 | 1 | 4 |
  | Long shots | 1 | 2 | 2 |

  (v163: Short and Long passing share what Passing weighed -- 2, 5 and 1 -- a defender's and an attacker's with 1 more for
  the stat that's new to them. v370: Composure weighs what it did before it was split in two, 2, 4 and 4.)
  Keepers: Reflexes 5, Reach 5, Diving 4, Handling 4, Distribution 4, Keeper speed 2; Composure, Passing and Ball
  control 1 each (Short passing: a keeper's as it was). The scale is kept where it was: a man of his line's usual make rates what he did before at any
  level, so a Division 2 man is still rated as one and prices and wages don't move with the change; what moves a man is
  how his lesser stats compare with a usual one's. A career from before v122 has every man rated again on these, once
  (a new world made on v121 and read on v122: about half the men the same, most of the rest a point either way, a
  few two, the leagues' averages where they were). Played somewhere else, a man's rating is his own in his own positions, two less in a
  second one, six less out of position -- and out in another line he's rated on that line's weights, then six less.
  - **The rating shown (v194).** What a card, a list, a fixture or a line of news shows is a man's rating stretched at
    the top: up to 60 as it is, every point over 60 a point and a fifth, 99 at most -- 60 shows 60, 70 shows 72, 80
    shows 84, 86 shows 91. The best are rated higher and the low end stays where it was. Nobody's stats change, and
    neither does anything the game works out from a rating -- how good a man is made, his wage and his price, a side's
    strength, a simulated result -- which all read the rating itself. A scout's range, a ceiling and a change in a
    rating are shown the same way, and an exhibition side's OVR is the average of what its starters' cards show.
    (v195: it's stretched from his exact rating -- the whole number the game keeps and the fraction his stats put on
    it -- so every number comes up; stretched from the whole numbers alone, 63, 69, 75, 81, 87 and 93 never did.)
    (v391: past 83, an ordinary man's most, which shows 88, the stretch flattens out toward 98. Only Messiah and Star show 99.)
  - **Pace, the dearest of all (v144).** Speed weighs the most in every outfielder's rating, 6 -- above every other
    stat -- and acceleration 5 (they were 4 and 2 for a defender, 2 and 1 for a midfielder, 4 and 4 for a forward). A
    usual man of each line still rates what he did (69, 67, 72 at the averages; 71, 69 and 74 since v229), but three points more pace on him is
    now worth 6 points of rating to a defender, 7 to a midfielder and 7 to a forward (it was 4, 2 and 5). A man is made
    to a rating, and his pace is left as it comes while the rest of his game is moved to make it -- so a quick man pays
    for it in the rest of his game: of men made at 70, the quickest quarter have 0.91 of a point less of the rest of
    their game than the slowest quarter for a defender, 0.52 for a midfielder and 0.87 for a forward (it was 0.70, nothing
    at all and 0.38). One who's quick and good at the rest as well rates among the best there are. Keepers are as they
    were. A man's development still reckons what matters to him on the weights from before (or most of every man's
    growth would go to his pace: pace mostly comes with the man). A career from before v144 has every man rated again
    on these, once, his potential too: on average no change (-0.1), the quick types up -- a wide runner +3.8, a
    wing-back +1.5, a speedster +0.9 -- and the slow ones down: an anchor -2.1, a stopper -1.9, a target man -1.5, a deep
    creator -1.4. Exhibition matches computer v computer score as they did (40 a version: 1.73 goals and 9.7 shots a
    match, against 1.63 and 9.7). (v203: in a man's rating pace now counts as much as his playstyle is about pace --
    see **By his playstyle**; men are still made with their pace priced as here.)
  - **By his playstyle (v202).** A man is rated on what his playstyle is good at: each playstyle has weights of its
    own, from its numbers on the master sheet -- its best stats count 5, its worst 1, the rest between by where each
    sits. So a wing-back's crossing and stamina count 5 and his heading 1, a stopper's heading and tackling 5 and his
    dribbling 1, a deep creator's long passing 5. Pace goes by the same measure (v203): speed and acceleration count as
    much as his playstyle is about pace, by where each sits among all its numbers -- a speedster's 5 and 4, a pacey
    winger's 5 and 5, a stopper's 3 and 2, an anchor's and a target man's 2 and 3 (in v202 they were 6 and 5 for
    every outfielder, as they'd been since v144, more than anything else: a stopper's speed over his heading). Till v202 a man was rated on his line's weights: a wing-back on a centre-back's, a winger
    on a striker's. Each playstyle's usual man still rates what he did, at any level, so the leagues and the positions
    stay where they were (a new career's men within a tenth of a point of what their line's weights gave them, by
    position, and about half a point either way a man); nobody's stats change, and men are made as they always were
    -- by their line's weights, then nudged a half point here and there to the rating they're made at, by their
    playstyle's. What moves a rating now is how a man compares with his playstyle's usual one at what that playstyle
    does. Keepers are rated as they were. A career from before v202 has every man rated again, once,
    his potential too; a side kept in an exhibition is rated again as it's loaded; and a new man's wage is set on the
    rating his stats make him. The stars moved most: Mancala 74 to 80, Nagala Kone 79 to 83, Kyle da Bastion 89 to 92,
    Lorry Maddsen 92 to 95, Paolo Zeevata 86 to 79 (a defender's numbers on a wing-back), Van Veers 90 to 87, Greasy
    Man 85 to 82. A man's bars on a card (the stats that make his game) are his playstyle's that count 4 and up.
    **As set on the sheet (v205):** the weights are now each playstyle's as set on the Signature Players sheet's
    Ratings page, stat by stat, 0 to 5 -- and 0 doesn't count at all (a stopper's and a cover centre-back's crossing).
    Pace with them: a stopper's speed and acceleration 2 and 2, a speedster's 5 and 5, a target man's 3 and 3.
    Calibrated as before, so each playstyle's usual man still rates what he did; the stars moved three points at most
    on their cards (Paolo Zeevata 79 to 82, Michaelangelo Donnatello 93 to 95, Van Veers 87 to 89; Lorry Maddsen 94 to
    93, Hernan Javier 93 to 92, Le CutInside 90 to 89), as the sheet showed them. A saved career is rated again when
    it's loaded.
- **Off IQ meets the ball.** A man a ball's played to reads it as well as his Off IQ lets him: the computer's men, and
  yours when you've passed to him and left the stick alone.
  - **He sees it's his a beat after it's struck:** 0.4 s at Off IQ 1, 0.23 s at 5.5, 0.05 s at 10. Till then he
    carries on as he was.
  - **He reads where it's going** out by up to 2.5 m at Off IQ 1 (none at 10), less the nearer it is to getting to
    him, so he corrects as it comes.
  - **A good one goes to meet it, a poor one lets it come.** At Off IQ 10 he goes for the first point on its path he
    can get to as it does, low enough to take; at 1 he waits on its line where he is (or where it stops, if it won't
    get to him); in between, he goes part of the way. Going for it, he runs a little quicker than he would anywhere
    else, the more so the higher his Off IQ (up to 10% at 10). Measured, a 15 m pass in midfield with a marker 2 m
    off him, 10 each: at Off IQ 10 he goes for a spot 1.6 m nearer the ball than he is, at 5.5 0.6 m, at 1 0.3 m
    (medians). Before, everyone went at once for where it would first come down, whatever his Off IQ: on that
    pass, 1.4 m behind him.
  - **Crosses.** Only the two of ours best placed to get to it go for it (forwards and midfielders); the rest keep
    their places. A good one goes for the first point of its flight he can get to at head height and times his
    run: he holds, then attacks it at pace. A poor one goes at once to where it will have come down to his head
    (the last of its flight he could head) and waits there for it, so a man attacking it gets there first. In the
    air he hardly corrects his read: 80% of it is still there as the ball gets to him. (He used to wait where it
    would come down on the grass, a step goal-side of it: about 3 m past where it was aimed, so he stepped off its
    line and let it drop behind him. See **Crosses find a man**.) Measured, a cross from the byline to the penalty
    spot, our man 13 m out with a marker goal-side of him who now goes to meet it too, 48 each, headed: 4 at Off IQ
    1, 22 at 5.5 and 36 at 10 (Off IQ is in the duel in the air now: see **Crosses find a man**). When the marker
    went to where it would land, 16 each: 10 at Off IQ 1, 12 at 5.5, 16 at 10.
  - **First-time finishes.** A chance of xG 0.3 or better (inside about 16 m and within 8 m of the middle, with a
    clear sight of goal) a high Off IQ hits first time, rather than taking a touch and giving it away: not at all at
    5.5 or under, all the way from 9. Measured, a ball pulled back from the byline to a man 13 m out with nobody
    near him, 10 each, hit first time (before → now): 0 → 9 at Off IQ 10, 0 → 0 at 5.5 and 1. Squared to him 22 m
    out, nothing like a chance from there, Off IQ 10 takes a touch first.
  - **In their box, first time (v169).** In their box anyone hits it first time, on a chance as good as his Off IQ
    asks of it -- 0.15 at Off IQ 1, 0.1 at 5.5, 0.06 at 10 -- whatever else he might weigh: the touch first was what
    got him closed down and the ball taken off him. A ball played into the box to him 11 m out, off the middle, with
    one of theirs 6 m off and closing, per 100 (v168 → now): at Off IQ 1, shots 17 → 38, all of them first time now
    (8 before), and holding on to it 3 s without a shot 25 → 0; at 5.5, shots 42 → 69 (first time 33 → 69), holding on
    33 → 0; at 10, shots 83 → 81 (first time 50 → 81), holding on 8 → 0. The rest are passes cut out before he gets
    there: at Off IQ 1 he waits for it and their man nips in, as before (58 → 62 in 100). At the edge of the box and
    outside it, as it was.
  - **Not a hopeless one (v180).** A shot that would go in less than one time in 25, as he sees it -- the chance from
    there, how clear his way to goal is, his finishing and, from beyond 18 m, his Long shots -- isn't on his list at
    all: he carries it on, or passes it, to a better one. Straight on with the way clear and his finishing 5.5, a man
    of Long shots 1 tries it from 18 m and no further, 3 from 18.5 m, 5.5 and 10 from 19 m: from straight out the
    chance falls to 1 in 100 by 20 m. Twelve computer-against-computer matches on each, every outfielder's Long shots
    3 (a lower league's), v179 → v180: shots 10.3 → 5.9 a match, from 20 m and further 43 → 8 in all and from 25 m
    and further 30 → 1, goals 25 → 25. Till v180 a shot of 1 in 100 stayed on his list, out to 34 m, and his choice
    -- misjudged the more, the lower his Off IQ -- took one now and then.
  - **The computer's passer** picks his pass a moment before he strikes it, so the game could tell the man it's for
    where it's going early. It doesn't: that would be reading the passer's mind. He reads it from the strike.
  - **Over whole matches** (16 six-minute computer-against-computer games on each, per 6 minutes, before → now):
    crosses 6.9 → 8.6, headers on goal 1.6 → 1.7, shots 5.0 → 4.2, goals 1.8 → 2.2, and 87-88% of passes reach a
    team-mate either way. The shots and goals are inside how much one batch of games differs from the next; a
    first-time finish comes up about once a game.
- **Crosses find a man.** The computer's crosses went where nobody was. Measured over whole matches, the man a cross
  was for was within 1.5 m of it at head height a quarter of the time, and a fifth of them were headed by one of ours.
  - **Waiting in the box.** With the ball out wide in their third, the men going into the box take spots a cross can
    find, all inside the posts (5 m either side of the middle: the goals are the men's size, not the pitch's). How
    far out they wait goes by the pitch's markings, so it's the same spot in the box whatever the pitch's size. Before,
    a forward would come toward the man on the ball, out past the near post.

    | In the box | Where they wait |
    | --- | --- |
    | One | The middle of the box, 9 m out |
    | Two | One favouring each post: 3.6 m toward the ball's side and 7 m out, and 4.2 m to the far side and 8 m out |
    | Three | The two posts, and one in the middle 12 m out, far enough back that a cross to him clears the keeper |
    | Four | And one on the edge of the box, 16 m out, toward the ball's side |

    Who takes which spot keeps everyone's run shortest, and they don't swap about unless it saves 4 m. Until it's
    crossed they wait onside, level with their last man, and none of them comes out to help the man on the ball.
  - **Aimed at a man.** The computer crosses to one of ours: to his spot if he'll be there as it is, to him if he's in
    the box already, or to where his run is taking him. It goes to whichever of them it's likeliest to find first,
    against how soon one of theirs, or the keeper off his line, could be there; a header from in front of goal
    beats one from wide of a post or further out. With nobody in the box yet, it goes to the near post, the penalty
    spot or the far post for whoever can run onto it. It used to go to one of those three every time, for whoever
    was nearest as the crow flies. How soon a man gets there is worked out the way he'd run it: a beat to read it,
    then side-on watching it over a step or two, or turned and sprinting on a longer way.
  - **How true it goes is his Crossing**, and how far out he crosses it from. From level with the six-yard box or
    nearer the byline most crosses go close to where they're aimed, and the worst still go as wide as ever (up to 9°
    off at Crossing 1, 1° at 10); further out they go wider (see **Crosses come from 24 m out at most**). Measured in
    the Crossing Lab from the byline, they came through head height about 0.6 m from where they were aimed at
    Crossing 8, and 1.4 m at Crossing 1.
  - **Our man heads it.** A man under a cross of ours no longer tries to bring it down at his feet instead of heading
    it. A man going for it who reads it poorly now waits where it comes down to his head, not where it lands (see
    **Off IQ meets the ball**).
  - **Their men meet it in the air.** The two of theirs best placed to get to it go to meet it at head height, a step
    goal-side of it, once they've read it: 0.4 s after it's struck at Def IQ 1, 0.05 s at 10. If neither can get
    there, the man nearest where it comes down goes there. Before, only the man nearest where it would land went, and
    to where it would land, so our men met it in the air before he could.
  - **The duel in the air.** When one of ours and one of theirs go up for it together, it's Heading against Heading
    as before, and now the timing of it too: the attacker's Off IQ (his run, his jump) against the defender's Def IQ
    (his read of it), worth up to a quarter of the duel either way, and nothing between two men level on them. That
    goes for your headers too.
  - **Measured in the Crossing Lab,** 16 crosses each from the computer at Crossing 8, the men in the box on the dials.
    On average they came through head height 0.6 to 1.6 m from where they were aimed, the further out the wider:

    | From | Ours v theirs | Headed by ours | Cleared |
    | --- | --- | --- | --- |
    | 8 m out | 2 v 0 | 16 | 0 |
    | 8 m out | 2 v 2 | 6 | 10 |
    | 8 m out | 3 v 3 | 13 | 3 |
    | The byline | 1 v 1 | 14 | 2 |
    | 16 m out | 3 v 2 | 7 | 9 |
    | 24 m out (early) | 2 v 0 | 16 | 0 |
    | 24 m out (early) | 2 v 2 | 4 | 10 |

    The contested ones move by three or four from one run of 16 to the next. With one of theirs against one of
    ours, he goes out to the crosser. How many headers go in swings a lot from run to run, so it isn't shown here.
  - **Your cross picks its man.** Hold CROSS (`L`) and let go: how long you hold it picks which of ours it's for, of
    the men in their box or on their way into it (and onside), nearest the ball first. A tap is for the nearest (the
    near post), the whole bar for the furthest (the far post), and the bar is shared out between them; with three in
    the box, under a quarter of a second for the near post, half a second or more for the far post. While you hold
    it, the man it's for has an amber ring under him. It goes where the computer's would for him (his spot, where he
    is, or his run), timed as the computer's is, and your Crossing aims it. It used to go to whichever man was
    nearest the penalty spot every time, and the hold only made it float or drive.
    - **Into the heart of the box (v180).** A cross goes no further out than 12 m (between the penalty spot and the
      edge of the box), no wider than 9 m off the middle and not within 1.5 m of the goal line: one for a man further
      out or wider goes as near him as that allows, and he goes in to meet it. A man well out of it -- 2.5 m beyond
      it and more, as on the edge of the box -- isn't one of the men your hold picks from while any of ours is in it;
      on his own, the cross goes in front of him, 12 m out. Yours and the computer's alike, and the computer counts a
      header from further out for much less (0.3 for every 4.4 m beyond 9 m, where it was 0.12). Till v180 a cross
      could go to a man on the edge of the box, 15 or 16 m out, with no chance from there.
    - **Double-tap it for a low driven cross** to the man the second press picks (a quick second tap: the nearest;
      hold it: further across). It's flat and quick, up to 30 m/s, and comes in at his knees, low enough to take or
      hit first time. He reads it as he would a pass (his Off IQ), and their men can cut it out as they would one.
      The grass in this game drags a ball along it to a stop too soon for a cross to skim all the way, so it's in the
      air until its last stride: it gets about 1 m up over 13 m, 1.5 m over 22 m and 2.5 m to a man 29 m away,
      against 4-5 m for a lofted cross.
    - A single tap waits the double-tap window (the pass's, 150 ms) in case a second tap is coming; a held press goes
      as you let go. A second press just after your cross has gone doesn't turn into a slide.
    - **You're on the man it's for** (v142), as it's struck: the one of ours who'll get to it first where it comes
      through head height in or by their box -- the man it was aimed at, unless another of ours is there a clear
      0.2 s sooner (a cross gone over him to the far post: the man at the far post). With the stick left alone he
      sprints to the first point of it he can get to, read as the computer's man reads it (his Off IQ), and waits
      there. Press SHOOT (`K`) any time from the moment it's struck and he goes up for it -- one of theirs at it has a
      duel on his hands, Heading against Heading -- and heads it on goal as it gets to his head, as the computer's
      man would: not a jump at it while it's still over him, nor a slide under it. No SHOOT, no header: he takes it
      down if he can. Steer him and he's yours. A low one: you're on him and he meets it as he would a pass (SHOOT:
      first time). A corner of yours is the same, crossed by you or for you. (You stayed on the crosser, and the man
      it was for headed it himself.) Measured over 150 crosses from the byline (the same set-ups each time: two of
      ours in their box, three of theirs and their keeper), with SHOOT pressed as it's struck: 36% headed on goal and
      9% in, against 23% and 3% for the computer's man in v141 (210) -- yours sprints straight there where his times
      his run. With no SHOOT he never heads it (0 of 30; the other man of ours did, 4 times). Low ones (30): with
      SHOOT, 25 shots and 6 goals; in v141 the computer's man got to 3 of them and shot at none.
    - **A header's away off his head** (v142): the man who heads it can't touch it again for 0.3 s. Yours used to be
      chested down by you as it left your head, often enough to cost two headers in five.
  - **The predicted flight** of a ball that's just been lofted now allows for the grass dragging at it till it's off
    the ground. It used to run every cross on 8% too far in its first moments.
  - **Over whole matches** (computer against computer, 12 six-minute games each, per 6 minutes, before → now):
    crosses 7.9 → 4.3, headers on goal 1.9 → 2.3, shots 4.6 → 5.6, goals 1.9 → 2.4; 86-88% of passes reach a
    team-mate either way. There are fewer crosses because the computer now only crosses when a man of ours can be
    there to meet it, and more than half of them end in a header on goal, where it was one in four. Goals are up by
    about as much as one batch of games differs from the next.
- **Crosses come from 24 m out at most, and go less true the further out.**
  - Nothing's crossed from more than 24 m from their byline. The computer doesn't choose one from further out (it
    would, from up to 29 m); your CROSS does nothing out there (it crossed from anywhere in their half; on a phone
    it's dimmed now until the ball's 24 m out or nearer); and a team-mate you call for one doesn't cross it (he would
    from about halfway on).
  - The further out it's struck, the less true it goes, the best crosser's too: the computer's, yours (lofted or low)
    and one you call for. From level with the six-yard box or nearer the byline it's as it was. From 24 m out its line
    goes over twice as wide (2.9° off on average at Crossing 8, against 1.0° nearer in; 7.1° against 3.1° at Crossing
    1), and its weight's out as well, up to an eighth of its length over or short (a fifth at Crossing 1). In between,
    in proportion.
  - **A poor crosser comes up short (v107).** He hasn't the power to whip one in, so his miss on its weight is mostly
    short: at Crossing 1 three times in four, by up to 22% of the way (9% off on average from the byline), and the
    other time over by up to 8%; from 24 m out short two times in three. A good crosser's weight is spot on from the
    byline (Crossing 10 exactly, 1.7% off at Crossing 8), and from 24 m out as often over as short. Before, a poor
    crosser's ball from the byline went as far as a good one's, and when it missed its man it carried on, bouncing,
    to the far side: an unmet cross to the far post came to rest some 19 m past it. Now his come through head height
    1.7-2.6 m short of the man from the byline (3.5-4.8 m from 24 m out) and stop 7-15 m past the spot on average. (A
    cross nobody meets, a good one included, still bounces on: that's the ball, as for any lofted ball.)
  - Measured in the Crossing Lab, the computer's crosses with two of ours in the box (with two of theirs and without;
    96 to 144 from each spot at Crossing 8, 48 at Crossing 1): how far from where they were aimed they came through
    head height on average.

    | From | Crossing 8 | Crossing 1 |
    | --- | --- | --- |
    | The byline | 0.6 m | 1.4 m |
    | 8 m out | 0.5 m | 1.5 m |
    | 16 m out | 1.1 m | 2.5 m |
    | 24 m out | 1.8 m | 4.1 m |

    Before, it went as true from 24 m out as from the byline: 0.5-0.6 m at Crossing 8 and 1.4-1.8 m at Crossing 1
    from anywhere. Ours still get to most of them, reading where it's going and going to it, but not all: from 24 m
    out at Crossing 1 with nobody of theirs there, 10 of 24 went to nobody (1 before).
  - The computer weighs it up: a cross is worth less to it the further out, the more so the poorer he crosses (from
    24 m out about 0.7 of what it would be from nearer in at Crossing 10, half at Crossing 1), so he takes it on
    toward the byline when he can.
  - Over whole matches (computer against computer, four 24-minute games each, two with both sides on WING PLAY and
    two on BALANCED, before → now): crosses 2.9 → 2.5 per 6 minutes; from within 8 m of the byline 35% → 53% of
    them, from further out than 24 m 1 in 46 (from 28 m) → none; headed on goal by the side that crossed it 59% →
    52%.
- **The computer does skill moves.** Taking his man on, one of the computer's men with the moves (his skill stars)
  does one to get past him, only those his stars allow: a one-star man knocks it on past him; with more, a knock-on or
  a croqueta most, a drag-back with the man right on him, a roulette only when he's well the better of him, a Cruyff
  turn out wide or near the byline, a rainbow flick with nobody behind him to pick it up, and at five stars an
  elastico, or a heel flick round him close up.
  - **Who.** Wingers and wide midfielders most. Central midfielders and strikers now and then. A full-back only when
    he's pushed on (told to attack, or already in their third) and is clearly the better man (by 1.5 or more). A
    centre-back never.
  - **How keen** is how much better he is on the ball than the man in front of him is at stopping him, not how good
    either of them is: his Dribbling (counted twice), Ball control and Agility against that man's Tackling (twice),
    Def IQ and Agility. Level, he's a third as keen as at 2 better; at 1 worse, not at all. A 5 against a 2 is as
    keen as an 8 against a 5. Keener out on the touchline (×1.3) and in their third (×1.15); never in his own half.
    The keener he is, the more often he takes his man on at all (about twice as often at the keenest).
  - **Which move.** He goes into it about 3 m from his man, toward the side away from him: a croqueta or a knock-on
    most often (knocked on diagonally, away from him), a rainbow flick with nobody behind his man to pick it up, and
    a roulette only with the man right on him and when he's a good deal the better (by 2.5 or more). (v387) And the new
    ones his stars allow: a step-over, a fake shot within range of your goal, a chop most out wide, a nutmeg close up, a
    McGeady spin, a heel to heel with nobody behind his man, a triple elastico; at a sprint, their sprint versions. (v389)
    A five-star man hocus pocus, the tornado, a rabona fake (most within range of your goal), a seal dribble with nobody
    behind his man, and the double roulette when a roulette would do.
  - **The sombrero is for a man behind him.** A five-star man on the ball in their half, his back to one of ours 1 to
    3 m behind him and nobody else of ours within about 6 m of that man, now and then flicks it over them both: he
    looks four times a second, and takes it up to one look in six, the keener he is (see **How keen**). (v389) Close to him,
    half the time it's the back-heel nutmeg instead. With four
    stars, or with the man in front of him, never.
  - **A move sells the man in front of him,** yours as well as the computer's. Anyone of theirs within 5.5 m and not
    behind him may be wrong-footed: he goes at where the ball was and can't win it, till the move's over and 0.15 to
    0.45 s after (v387; it was 0.1 to 0.35 s in all). Against an equal that's about 1 time in 3 at 5, 2 in 3 at 7 and
    nearly always at 9; it's all but certain at 3 better, and hardly ever at 3 worse. A move that needs more stars, and
    stars to spare, help. When it doesn't come off he's still slowed for a part of it. (Not in the Dribble Lab, where
    it's your timing against his lunge.)
  - **A move's pace and reach are the man's Dribbling,** yours too. At Dribbling 10 it's as the dials have it (as
    quick as before); at 1 it takes 1.6 times as long and carries him and the ball 30% less far; at 5.5, 1.23 times
    as long and 85% as far. A poor dribbler shows the man the ball for longer and gets less far from him.
  - **Measured** over six 6-minute computer-against-computer games: 35 moves, about 6 a game. 30 were by wingers, 3
    by central midfielders and 2 by strikers; 15 croquetas, 14 cuts (flicks chopped square, before the knock-on) and
    6 rainbow flicks; 22 out on the touchline.
    He still had the ball after 26 of them. A winger against a defender closing him down, 8 runs each: at 9 against
    4 he did a move 8 times, got past 5 times and never lost it; at 7 against 6, 5 moves, 1 past, lost it 3 times;
    at 5 against 8 he never tried one.
- **The career is a manager's career.** You don't play in it. On the first screen, NEW CAREER, three tabs: CLUB, where
  you name yourself and your club and give it a three-letter short name (it suggests one from the club's name,
  shown on a scoreboard as you type); KIT, its colours; and CREST, its badge. START works from any of them. You
  start in Division 2, the bottom of four 14-club leagues (Division 2, Division 1, National Division,
  Premier Division), with a weak squad of 15 and $350,000 (v271; $250,000 from v149, $20,000 before). A squad is twenty-two at most (every club's; twenty-one v124-v316), thirteen at
  least; nine start, five are on the bench, and the rest aren't taken (the training pitch's Selection tab: see
  **Selection**). It was fifteen at most, with a bench of four, then twenty with eight starting (v124: a man more
  each for nine a side, a fifth defender among a new squad's fifteen). The game is buying and selling players:
  nobody's stats are built up by hand.
  - **The season runs a day at a time** (since v379; by the week before), 52 weeks a year since v377. The league's 26 games are in weeks 1 to 30, one a
    Saturday, home and away -- in some weeks a cup game on the Wednesday before it, never in the league's first three
    weeks -- with week 8, the winter break (15 and 16) and week 24 off; then the playoffs for those in them (31 and 32),
    the season review, and the off-season to week 52, its last three weeks pre-season.
    - **Each week starts on a Monday**: your decisions (your team and tactics in Training, transfers while the window's
      open, the clubhouse, the buildings; more to come), then NEXT DAY, or the blue button beside it to run the days on to
      the game or till something needs you. On the matchday's morning you PLAY
      it (the live match, in your colours, with the home side in its home kit) or SIMULATE it, and after it it's
      that evening. In a week with a Wednesday cup game there are two days between it and Saturday's (your team can still
      change, for tired legs). Division 2 has no cups, so never two games in a week.
    - The days between bring your men their legs back, their training, and what turns up. The money still
      moves once a league game, as it did (a week without one costs and earns nothing).
  - **The league.** The top two go up. 3rd, 4th and 5th play off for a third place (v384): 4th v 5th
    at 4th's ground, then the winner at 3rd's, with a shoot-out if it's level. The bottom three go down. There's no
    sack: however badly it goes, you carry on.
  - **Fitness carries from one game to the next.** Every man has it (100%: fresh). A game costs him about a quarter of
    it -- 22% with Stamina 10, up to 33% with Stamina 1, a point more a year past 30; taken off, 60% of that; brought
    on, 40% -- and every day after it he gets some back: 4.5% a day with no physio, up to 7.5% with the best (the
    computer's clubs: by their league, the Premier Division's the best). A live match starts with it as his legs'
    ceiling: a man 60% fit can't get past 60% of his legs all game (and comes back at half-time only as far as
    that), so he's slower from the kick-off. In a simulated game he counts 15 points under his rating for all he's
    short of fresh (at 80%, 3 under). Who plays for you is yours (Training's Selection tab shows each man's fitness as a bar along his name, the
    tactics pitch along his token, his card as FITNESS; the hub warns when some of your nine are under 70%).
    - **A game a week, and they're fresh for it**, whatever the physio: a week's rest is more than a game costs. What a
      man's fitness reads between games is what he'll start the next one with.
    - **Two games a week, and only a good physio keeps up**: four days from Saturday to the Wednesday game, three to
      the next Saturday's. In
      the Premier Division with the Continental Champions Cup and the cups and no rotating, a side with no physio starts its
      games about 70% fit on average, at worst under half; with the best, 99% (a season each, simulated). Even
      then a man with poor Stamina, or past 30, can run down to 60% or so: a game costs him more than two days' rest
      gives back, so rest him now and then.
    - **Wear** (v305): under fitness, a slow number each game adds to (a quarter of what the game cost him) and only a
      game sat out or a week without one clears (half each time); the more of it he carries, the less each day gives
      back (fully worn, 60% less). A man who plays every game keeps sliding instead of settling; the card says WORN.
  - **Injuries.** A man can get hurt -- mostly in a game, now and then in training. A full game costs a fresh,
    ordinary man of 25 about a 1.6% chance with no physio; more when he's tired (2.9% at 60% fit), past 29, not durable
    (a hidden value), or in the three weeks after he's back from one (x2.5). In a season the four leagues have about
    300 (five or six a club).
    - **The physio is the one against them** (a computer club's by its league): each level is as good as a point more
      durability for every man (to 10 at most) -- fewer injuries (an ordinary man's risk 1.6% a game with none, 1.4%,
      1.2%, 1.0%, 0.8% with the best: half) and lighter ones -- gets a man back 10% sooner a level (40% with the
      best), and back fitter (80% with none, 4% more a level: 96% with the best). The coaches have nothing to do
      with injuries: they develop players.
    - **How bad**: a knock (3 to 8 days) more than half the time, a strain (10 to 28 days) three times in ten, a torn
      muscle (30 to 90 days) about one in eight, now and then something serious (four to nine months) -- worse the
      older and the less durable; in training mostly knocks. He heals by the day, and comes back short of fitness
      (see the physio, above). From 28, a torn muscle or worse takes half a point off his legs for
      good, and their decline comes on sooner and steeper; younger, it heals clean.
    - **Who plays**: the computer never picks a man who's hurt. Yours, if he's in your nine at kick-off (PLAY or
      SIMULATE), gives his place to the best fit off the bench -- a man of his line, the fittest -- and the hub says so;
      nobody hurt is among the subs.
    - **In a match you play**, a man can get hurt in it: he slows (his legs' ceiling down to 40%), can't sprint, and
      doesn't get better at half-time, and a red cross on a white square stays over his head while he's on (v180;
      theirs too). ✚ (HIS NAME) IS HURT comes up by the quick subs, and he stays on till you take him off: he tops
      their list -- for your planned man for him if you'd one, else the bench's best at his spot -- the chip lit (it
      never drops down on its own), and tapped he comes off at the next break in play, as any sub does. (v116-v179
      he came off by himself.) With no subs left he plays on. The
      report lists him. In a simulated game it's a roll for each man at his share of it.
    - **Where you see it**: OUT and the weeks out by his name in the squad lists (v171: OUT 3W; it was ✚) and ✚ in Training's Selection list, his
      token on the tactics pitch faded, ✚ INJURED · a strain · 2 weeks on his card, the hub (✚ and who, and whether
      he's in your nine), and the news.
  - **Match ratings and form.** Every man who plays gets a rating for the game, 3 to 10 (6 an ordinary one).
    - **In a game you play** it comes from what he did in it, counted as it happens: passes tried and found, shots
      and on target, goals, assists, tackles won, interceptions, clearances and blocks (v147), the ball lost, a
      keeper's saves. His role's work counts most -- a forward's shots and goals, a midfielder's passes found, a
      defender's tackles, interceptions, blocks and clearances (a clearance half), a keeper's saves -- and each goal
      counts less than the one before (one 7.2, two 7.9, three 8.4 for a forward); the result counts (a win about
      seven tenths above a loss), and for the back and the keeper the goals let in (a clean sheet half a point). An
      own goal costs a point.
    - **Not how busy he was (v147).** A keeper's saves count less each, as goals do: the first 0.45, the lot never
      more than 1.1 (none to 1, 2, 4, 8 and 12 saves: 5.7, 6.2, 6.4, 6.7, 6.8, 6.8 in a draw). They were 0.3 apiece up
      to eight, 2.4 in all, and his passes counted found and never missed, so the keeper on the side that lost -- the
      one with the most to save -- was nearly always its best. Every goal past him counts now, up to six (four
      before); his passes, every ball he plays out, count a little. A defender's side giving them few of the shots
      while he's on counts for him (up to a third of a point), never against him. And every man's rating starts from
      how good he is beside the 18 on the pitch: a fortieth of a point for each point of rating, a third of a point at
      most.

      | Beaten 0-4 (the playthrough that found it) | v146 | v147 |
      |---|---|---|
      | The keeper, rated 47: eight saves, 22 of 26 balls out found | 7.6 | 5.6 |
      | A centre-back rated 70 who played well (3 tackles, 3 interceptions, 3 clearances, a block) | 6.0 | 6.8 |
      | A centre-back rated 59 who did little (a tackle, 2 interceptions, a clearance) | 5.3 | 5.6 |
      | A keeper's five saves, a clean sheet and a win | 8.4 | 7.9 |

    - **The numbers in the report (v147).** PASSES is the passes he tried, % the share that found one of ours,
      SHOTS every shot he took (blocked and off target too) and ON TGT the ones on target, each its own column with
      its word on what it is under the pointer; under them both sides' totals, theirs from the whole match. They were
      found/tried and on target/all, easy to read the wrong way round. On a short screen the table turns pages as the
      game's other boxes do (it ran off the foot of its box). Every ball a keeper plays out -- kicked,
      thrown, rolled, a goal kick -- is a pass of his: tried, and found when one of ours has it next.
    - **In a simulated game** it's guessed: how good he is beside both sides (v147: his own side before), the
      result, his goals and the luck of the day. Most goals have an assist (three in four). Over a season a better
      man rates higher: in his own league the correlation is 0.62 to 0.66 (0.51 to 0.55 before), across all four
      about 0.2 (each league's ratings are its own, as its results are).
    - **His form** is the drift of his last few ratings; it fades back to ordinary without games to keep it. It
      counts in his development: in good form he grows faster (twins at 19, a season: 13.8 half points against 7.9);
      in poor form his touch, his reading of the game and his composure slip (not his legs).
    - **What match actions build** is only two things: his goals a little more finishing (each worth less -- five
      goals in three weeks against one is no more growth all told) and big games (the Continental Champions Cup, a cup's last
      two rounds, the playoffs) a little more composure. Funnelling everything through one man doesn't make him a
      star.
    - **Where you see it**: the report lists your men's ratings, the best starred; his card has THIS SEASON (games,
      goals, assists, a keeper's or defender's clean sheets) and RATING · FORM (his season's average, his form). The
      numbers start again each season; his form carries on.
  - **Character and morale.**
    - **Traits** are a man's character in a few words, never numbers: drawn from his hidden values, each with a good
      side and a cost. Natural Leader (steadies a bad run; his moods spread), Charismatic, Calm Under Pressure,
      Hot-Headed (higher highs, lower lows), Highly Ambitious (grows fastest when he plays; the bench eats at him),
      Loyal Servant (three seasons at the club: renews for less, won't want to go), Quiet Professional, Poor Trainer,
      Determined (bounces back fast; pushes too hard -- a little more injury risk), Easily Frustrated, Team Player,
      Inconsistent (his form swings). A man has none to a few. Yours come out over his first weeks at the club, one
      every four weeks, and on his card (a touch on one says both sides of it).
    - **Morale**, 1 to 10 (6.5 settled): each of yours his own, the side its own. After each game the side moves by
      the result against what was expected -- beating a better side lifts it most, a shock defeat sinks it -- its
      falls softened by a leader with the armband (a Natural Leader by about four tenths, the vice for the captain
      when he's out) and sharpened by a hot-head's. No defeat is a shrug (v170): before any of that a defeat counts
      at least 0.35 of a result -- losing to a better side cost about a tenth of one, and now costs about half a
      point, ten in a row nearly five. Every Monday each man moves by the week's minutes against what he expects (the
      better and the more ambitious expect more, a team player less; the easily frustrated mind most), his form, the
      side's mood pulling at his, and his resilience bringing him back to settled -- half as quick under 4 (v170): a
      miserable man doesn't heal by the calendar, it's minutes, results and a word that bring him round (a benched,
      ambitious man at 3 is still under 3.5 three weeks on); the side by its men's. Promotion, a title or a cup lifts
      it; going down sinks it.
    - **What it does**: on match day (that game only, played or simulated) high morale is a little more stamina and
      composure: +0.17 at 7, +0.5 at 8, +0.83 at 9, +1 at 9.5 and over (a midfielder at 9 rates two points over
      himself). Low morale costs far more (v170): half a point off every attribute he has for each point under 6.5,
      2.75 at most -- -0.75 at 5, -1.25 at 4, -1.75 at 3, -2.75 at 1 -- so a man at 4 plays 1.25 under himself on
      the attributes' scale, 13 points off his card's rating, and a side all at rock bottom about 24 points weaker
      on paper. Misery costs more than happiness pays. (v150 to v169 it was only his stamina, composures and reading
      of the game, and much less: -0.25 at 5, -0.42 at 4, -1.5 at 1.5 and under -- a midfielder at 4 rated a point
      under himself. Before v150, nothing at all from 3.6 to 7.9 -- where nearly everyone lives -- and then all of it
      at once.) **The dressing room on the pitch (v155)**: the side's mood is a little more of every man's stamina,
      composure and reading of the game on top of his own, along a line -- a quarter of a point at 10 (+0.5 on each
      man's rating) and, below settled (v170), 0.5 off at 3 and under (v297; 0.6 before): a dressing room in the gutter costs each man
      1.3 points of his rating on the day (it was a quarter of a point a stat, half a point of rating, as on the way
      up) -- played or simulated alike, and the matchday's paper says what it's worth today ("The dressing room:
      buoyant (8.6) · +0.3 on each man's rating today"). It touched nothing on the pitch before v155: the side's
      spirit was only the shirts. In training it steadies or upsets him, and a long low costs his touch and his reading of the game. An
      unhappy, ambitious man asks to leave: the news says so, clubs bid for him as if he were listed, and he won't
      renew till he's settled. So does an ambitious man (Ambition 7 or more) turned down twice for a new deal -- NOT
      NOW, or left waiting till he stops asking (v150); one who isn't sulks a point each time, and a new deal forgets
      the noes. Putting a man on the transfer list upsets him; a new deal lifts him.
    - **The captain and his vice**: the side's strongest leaders (charisma, with a little for experience) till you
      name them on the DEAL side of a man's card (ARMBAND: C or VC). Named, he's lifted; an ambitious senior passed
      over minds. (C) and (VC) by their names.
    - **A word with him** (v103; v70's check-ins before; v150: once a week -- a second word the same week, "You've spoken
      to him this week", does nothing. It lifted him every time, so his mood was yours to pump): in the Monday papers (below), the two unhappiest men who
      aren't asking for something else each ask for a word. TALK TO HIM and it says how he's feeling and why (wants
      more games, his form, the results, his contract...), his fitness, the coaches' word on how he's coming on, and
      brings out a trait; it lifts him a little, more if he's low. **From his card** (v152): the top of a man's
      PERSONALITY side is his mood and why, and TALK TO HIM, any of yours, any week -- after it, SPOKEN THIS WEEK, and
      what he said under it till the week's out. Before, only the two unhappiest each Monday could be spoken to: an
      unsettled man of yours had no remedy you could find.
    - **The Monday papers** (v103). Each Monday the week's papers are on your desk, a pile to go through -- since v106
      waiting off to the side for you: PAPERS on the campus's top bar, how many there are in an orange box on its
      corner (it pops in when they come, and the button glows till you've opened them; v103 to v105 opened the pile by
      itself over the hub, after the phone, the hometown hero or the wonderkid, never over the day going by) -- a paper
      at a time, the side's morale and how it's moved over the pile. First the dressing room: its mood now and last
      Monday, who's happier and who's less happy, who wants to leave and who's settled. Then what needs deciding,
      each with its buttons: a club's bid for one of yours (ACCEPT, REJECT), a club's answer to your bid (SIGN HIM on
      the seasons you set, or MEET their price, or WALK AWAY), a sponsor's offer (SIGN, NO THANKS -- see **Sponsors**),
      a man who's come on and wants a new deal (GIVE IT HIM, OR OFFER less, NOT NOW -- see **Contract talks**), the
      deals running out (v110: at the winter break, in the league's last four weeks and through the playoffs, your men
      whose deals end with the season, each with RENEW and LET GO, and TALK TERMS to his card), one who wants to leave
      (TALK HIM ROUND, LIST HIM), one who wants a word. Then the reports: bids of yours that fell through, sponsors'
      deals that ran out, the physio's (who's hurt, how and for how long, who's fit again), the coaches' every third
      week (who's coming on, who's going back), the scouts' (with a scouts' house and the window open: three men worth
      a look, LOOK to go to him in the market), your next game (where, their place and form, their top scorer) and the
      week's money. LATER puts a paper to the bottom; ✕ puts the pile aside, and PAPERS (with how many are left) opens
      it again. **The numbers first (v176):** a factual paper leads with its facts, a chip each under its headline --
      a bid's WORTH, RATED, AGE, WAGE and DEAL; a sponsor's A WEEK, TILL and FIRM; a new deal's ON and ASKS; the
      physio's man by man, OUT 3W; the coaches' SMITH +2 → 61; the next game's THEY'RE 6TH, FORM and TOP SCORER; the
      week's IN, WAGES and IN THE BANK -- and its words after them say no number the headline or the strip shows (the
      dressing room's page has the week's change, the morale itself being in the pile's head). The ones that are the
      game's voice -- a man who wants a word, one who wants to leave, a deal run out -- stay words. A decision you leave is in next Monday's pile while it stands (STILL WAITING): an offer for one of
      yours or a sponsor's lapses after two weeks. What you decide there is decided as it would be anywhere else --
      the market, the stadium, the clubhouse -- and done there instead, it's gone from the pile. Since v105 the
      dressing room's paper is every man in it: the side's mood and how it's moved, then each man's mood and how far
      it's moved since last Monday (the happiest first; one who wants out in red), then who wants to leave and who's
      settled. And the club shop's paper comes before the week's money: the week's shirt sales, the three best sellers
      and the season's shirts so far (see **Popularity** and **Shirt sales**). Since v152 the dressing room's paper
      gives the side's mood now, as the pile's head does: it gave it as it was when the papers came, so after a game
      or a word since, the two differed (6.3 and 6.5).
    - **The matchday paper** (v105). The morning of each of your games -- a Saturday's league or playoff game, a
      Wednesday's cup tie (CUP DAY) -- the table, on a small pile of its own that opens by itself over the hub: every
      club's place, goal difference and points in two columns, who's gone up or down since the last round (▲ ▼), the
      places that go up (green), to the playoffs (gold) and down (red) marked down the side, yours shaded and today's
      opponents in red. Over it, where you stand ("5th in Division 2, 18 points"), today's game (where, and their
      place), and in a line how far you are off the top, the top two, the playoffs or the drop. The season's first
      day has everyone on nothing. NEXT and it's read; the table's in the Clubhouse's League tab too.
    - **The hub** says when the dressing room is low or buoyant, and who wants to leave.
  - **The press conference** (v104). After each of your games, played or simulated, the press want a word -- its own
    screen, after the match report and before the money and the Monday papers -- in a press room drawn beside the
    questions as big as the club's league (v106): Division 2's a back room -- a painted wall with a damp patch, a small
    window, a calendar, a folding table, one microphone, a plastic cup, two reporters; Division 1 a banner in the club's
    colours, a cloth on the table, two microphones, four reporters with their hands up; the National Division the sponsors'
    wall, a name plate, three microphones, a TV camera and the odd flash; the Premier Division (and any Continental Champions Cup
    night, under its stars) the full room -- a long table, a row of microphones, two rows of reporters, TV cameras at
    the sides, photographers at the front and their cameras going off (small flashes; none with reduced motion). Three
    questions (v293; two before): the result's (a derby won, drawn or lost; the playoff final won, the semi-final won or
    out; a cup tie won or lost on penalties, won or lost; a giant-killing; a shock defeat; a big win; a heavy defeat; a
    clean sheet; a goalless draw; an ordinary win, draw or defeat), then one of your men's (one who went off hurt, a
    hat-trick, the keeper's clean sheet, two goals or the day's best rating, a youngster who played well, one who wants
    out, one who's not been playing, the captain, else your best man on the day), then the season's or the week
    ahead's (a winning run, a losing run, a run unbeaten, top of the league, the top two, the playoff places, the drop
    zone, the derby next, a cup tie next, a big game next, the window open, the next game; not the same one two weeks
    running). 84 questions in 40 situations, most asked more than one way and never the same way twice running. Four
    answers each (three before), and each moves something a little: the dressing room ("All of them. The lads were
    brilliant."), a man ("He's the best I've worked with."), the fans ("This one's for the fans."), sometimes one up and
    another down ("I'm sorry. We owe them one.": the fans like it, the dressing room doesn't). After each, what came of
    it. SEND THE ASSISTANT and nothing's said, nothing moves.
  - **The week's events** (v104), in the Monday papers:
    - **Windfalls**, about one Monday in ten (not in a career's first weeks): money nobody planned on -- a will, a
      council grant, the supporters' lottery win, an insurance payout, the TV picking your game, a benefactor, a
      sponsored walk, an old sell-on clause -- $1,500 to $6,000 in Division 2, up to $30,000 to $120,000 in the
      Premier Division, in the bank at once.
    - **The community**, about one Monday in six: the town asks something of the club -- a coaching day at the
      primary school, a charity match for the hospital, a visit to the children's ward, a youth club's kits, an open
      training day, a collection for the food bank. YES and the fans think more of the club (1.5% to 3% more of the
      league's usual following), sometimes the dressing room too; some cost money (by the league), some a little of
      your nine's legs. NOT THIS TIME, and nothing happens.
    - **The derby**: a club in your league is your rival, the club down the road (picked when a career starts, and
      again in a season they're not in your league). The week you play them the papers build it up (where they are,
      their form, your record against them); the result counts 1.6 times as much in the dressing room and with the
      fans, win or lose, and a home derby brings every fan the club has, as many as the ground holds (v120; it was a
      quarter more at the gate: see **The turnout**). The press conference after it has its own question.
    - **The cups' draws**: your first round (or a bye, or the Continental Champions Cup group), and after each round you're
      through, the next draw -- who, home or away, the Wednesday it's on and what winning it pays; or that you're out.
    - **Loans**, in the transfer window: a club wants one of your fringe men (out of your nine, 24 or under or
      not happy) to the end of the season and pays his wages -- LET HIM GO and he plays there and comes back when the
      season's over; or lends you one of theirs out of their nine for a share of his wage (30% to all of it, the
      better he is to them the more; v150: at least 60% for a man who'd walk into your nine) and a fee up front, an
      eighth of what he's worth (v150: before, only the wage share -- a season of a man on loan cost 4% to 7% of a
      season's buying, his club's price and his wage, in the runs measured; it's 16% to 22% now) -- TAKE HIM. The same fee comes to you for a
      man of yours a club takes on loan. LOAN HIM on another club's man in the market asks for one yourself
      (a man out of their nine, the window open, room in your squad). A man on loan isn't his club's to sell,
      release, renew or lend again till he's back, and nobody bids for him (the transfer list says who of yours is
      out on loan, and doesn't list the man you have on loan; his card says ON LOAN). Everyone goes back at the
      season's end: in the review, and the Monday papers say how yours did.
    - **The Player of the Month**: every four league weeks, your league's best over them (three games rated at
      least; the best average rating, goals to split a tie). One of yours: the league pays the club ($25,000 in
      Division 2, $100,000, $300,000, $1M in the Premier Division -- v170: it was $2,500 to $40,000, never rescaled with
      v149's money; the Player of the Year four times it, the Golden Boot and Glove twice), the fans love it (3% more
      of the league's usual following) and he's lifted. Another club's: the papers say who, and who your best was.
    - **Deadline day** (v105): the winter break's last Monday is the window's last day -- it shuts when the week's done,
      till the summer -- and its paper comes straight after the dressing room's (the hub says so too). The clubs
      that still need someone are desperate: the bids for your men come thick and fast (two-thirds more than in a
      pre-season week), a fifth over the usual fee, and three times in five a bigger club comes in late for one of
      your best three, at half as much again as he's worth or more (A DEADLINE-DAY BID). The sellers cut their prices
      (15% under), and a bid you make is answered there and then -- yes, or what they want (a counter to meet before
      the window shuts) -- with no Monday left to wait for. TO THE MARKET goes straight there.
    - **A youngster on a buyback clause** (v105): now and then in a window (about one week in five of pre-season
      and the winter break, one in sixteen of the league's first half) a bigger club -- a league or more above yours;
      in the Premier Division, one of its top five -- offers you a youngster it has no use for yet: 21 or under, out of
      its nine, too raw for its first team or not doing it there, no worse than your weakest in his part of the side
      less two, with more to come, at a fee you can find. A fifth under their price, on a buyback clause: at the start
      of either window, to the end of next season, they can have him back for twice what you paid -- and they will if
      he's come on (four points or more, and within five of their league's level): he goes, the money comes in, and
      the papers say so. If they never do, the clause runs out and he's all yours. SIGN HIM (on the seasons you set),
      NO THANKS or LATER; the clause is on the DEAL side of his card (BUYBACK: who, for what, till when).
  - **Popularity** (v105; across the whole game since v161). Every man has one, 1 to 99, on his card under his
    position: how well known he is -- in the whole game, not just his league. 99 is the best-known in it, a Premier
    Division or Continental Champions Cup star; a Division 2 man is barely known however good his season. It comes first of how
    good he is, on a steep curve (a 62 is 11, a 72 26, an 82 49, a 92 80 -- each a 60, 70, 80 and 90 before v229), and then of what he does and where he does
    it: his season (1.5 a goal to 15, a little for assists and, for a keeper or a defender, clean sheets; his form: his
    average rating, from three games, up to 12 for 7.5), his years at the club (3 a season, to 12), the armband (5),
    coming up through your academy (6), being a bright young thing (4: 21 or under and near the league's level) --
    all of it counting a quarter as much in Division 2 as in the Premier Division, two-fifths in Division 1 and two-thirds
    in the National Division, and a third more again (and 5 on top) in a side in this season's Continental Champions Cup. A man at a
    club from abroad has his season there taken as a good one, as it isn't played here. Then his honours (to 30: a
    Player of the Month adds 5 and of the Year 10, the hometown hero and the wonderkid come with some, the manager's
    praise a little -- each as big as the stage it's won on; a fifth of it fades each summer). A man of yours goes a
    fifth of the way to that each Monday, and an honour lifts him at once too, by the stage (the Player of the Month 10
    in the Premier Division, 2.5 in Division 2; "He's the best I've worked with." at a press conference 3 there; a goal in
    a derby 1.5, 3 in a win). A new man starts under it (8 in the Premier Division, 2 in Division 2): he has to win the fans
    over. Anyone else's is what it comes to at his club. Halfway through a season (v161, measured): Division 2's men 3 in
    the middle and 17 to 19 at best, Division 1's 10 and 33 to 37, the National Division's 21 and 52 to 55, the Premier
    Division's 47 and 99, the clubs from abroad 59 and 90 to 98. (Before, it went by his league -- 35 at its level, 2.5 a
    point either side -- so Division 2's best were 70 and more, as well known as the Premier Division's, and the best men in
    the game, abroad, 60 at most. A career from before is brought over once: its honours as big as its league, its
    men's popularity afresh.)
    - **Your three most popular** bring people through the gate -- against your league's usual, so a Division 2 side's
      barely-known men draw as well as a Premier Division side's stars do there: from 40 between them on the old scale
      (your three times 4.5 in Division 2, 2.3 in Division 1, 1.4 in the National Division, 0.82 in the Premier Division: a
      league's usual side's three come to about 10, 19, 34 and 62, and came to 46, 44, 47 and 51 before), 1% more
      for every 3 points, up to 20% (the books say so: "Your stars' draw") -- and sell the shirts the same way (see
      **Shirt sales**).
  - **A tap says what it is (v152).** On a phone a title's never seen, and the stars by a man's stamina were a
    mystery. Now a tap on his skill stars, his rating's ▲ or ▼, his potential, his popularity, his fitness or stamina
    bar, an unscouted man's six, or the match's top right (YOUR MAN, THEIR MAN since v228, and which way you're attacking) puts what it is
    in a line by it for a few seconds; a tap anywhere else takes it away. A man your scouts haven't seen has
    "not scouted" under his rating's range where his potential was "?". And the ▽ is over the man the top right names: your keeper with the ball in his
    hands is yours to play, and named there, but the ▽ was over nobody.
  - **His story.**
    - **Potential is never a number**, not even your own men's: on their cards and in the lists it's a range round
      it, the same every time you look -- 12 points wide with no coaches, down to 4 with a coach rated 10 (your best;
      the academy's lads by its youth coach) -- and another club's man's by how well he's scouted (?, the league he
      could reach, 10 wide, 6 wide). The wonderkid's ceiling comes as a range too.
    - **An honest potential (v155).** The range holds his potential somewhere in it, and its top was as much as
      twelve over it -- which past 22 nobody reaches: a 23-year-old rated 49 read "49–61". Measured over four
      seasons, every computer club's man in a new career: from 23, nine in ten of those with room came on no more
      than 5 points at 23, 4 at 24, 3 at 25 and 26, 2 at 27 and 28, 1 after. So from 23 the top's no higher than
      that over his rating (or his potential, if it's higher: the range always holds it), a late developer counted
      three years younger. The top was on average 7.9 over a man's rating from 23 (no coaches); now 3.1. Of men
      23 to 25, the top's reached within a point by 38% in four seasons (it was 12%), 26 to 28 by 50% (10%); the
      ones short of it are mostly men who don't play or train well. 22 and under, as it was.
    - **His character, explained (v155).** Each word on his PERSONALITY side says what it does when tapped --
      TEMPER how far his mood swings, WORK how well he trains week to week, LEARNS how fast he comes on, DRIVE how
      many games he expects (and whether he'll ask to leave), LOYALTY the Loyal Servant he becomes, VOICE the
      dressing room from the armband, GRIT how fast his mood comes back, BODY how often he's hurt, SETTLES how fast he
      comes on at a new club. **Settling in** is new: a man's first twelve weeks at a club -- bought, loaned, signed
      free or back from a loan -- he comes on at 0.92 (settles badly) to 1.1 (anywhere) of his rate. Adaptability
      was the one hidden value nothing read.
    - **His career** is his card's third side: his seasons, the latest first (this one so far, then the last three on
      record: season and league, club, games, goals, assists, average rating), his last two moments, and for your own
      man his games and goals for you. A season goes on record for every man who's played for you, and for anyone
      who's won something; the moments are his debut, his first goal, his 50, 100, 200 games and 25, 50, 100 goals
      for you, joining, leaving, being released, coming up from the academy, the armband, promotion, a title or a cup,
      an award.
    - **The season's awards**, in the review and the news: your league's Player of the Year (the best average, from
      ten games rated; v104, its Player of the Season before), its best young player (21 or under), the Golden Boot
      (its top scorer, assists then rating to split a tie) and the Golden Glove (v110: the keeper with the most clean
      sheets, from ten games), and your own Player of the Year (from five). The league's Player of the Year one of
      yours: the league pays the club four times the month's prize ($10,000 in Division 2, up to $160,000 in the Premier
      Division), the fans love it (8% more of the league's usual following) and he's lifted -- in the review, the news
      and the next Monday papers. The Golden Boot or Glove one of yours: twice the month's prize ($5,000 in Division 2),
      4% more fans, a lift; either way the winners are famous for it, and on the summer's first paper (THE LEAGUE).
      Any of these honours counts as a fine season when a man asks for a new deal.
    - **The club's records** (the Clubhouse's Club tab, CLUB RECORDS: a card each since v172): the most games and goals for the club, the
      youngest to play and to score, the biggest win, the record signing and sale. They're kept from your first
      season; from your second the news says when one goes (in the first, every debut would be one).
  - **The staff and training focus.**
    - **Five coaches, a post for each from the start**, so it's never a choice of which -- only who's the best you
      can get for each. Each develops one field: **fitness** (speed, acceleration, agility, stamina, strength),
      **technical** (ball control, dribbling, short and long passing, crossing, curve, composure),
      **finishing** (shot accuracy and power, long shots, heading, Off IQ), **defending** (tackling, sliding, interceptions, Def IQ) and
      **goalkeeping** (reflexes, reach, diving, handling, distribution, a keeper's speed). The Training building's **Staff**
      tab (v174) has the five posts as tiles across the top -- FIT, TEC, FIN, DEF, GK, each with its coach's name (or
      VACANT) and his rating as five pips, half a pip a point, and NEW on them in the week new men come -- and under
      them the men to hire, two for each post, new ones every four weeks: a row each (his post on a coloured chip, his
      name, WON'T COME if he's too good for your league, his rating and its pips, his wage), the list scrolling under
      the posts and the count over it (1 OF 5 POSTS · 9 TO HIRE · NEXT IN 3 WKS). A held post's tile is its coach's
      card; a vacant one says what to do. (It was a line a post, "vacant" in words.)
    - **The academy's youth coach** is the academy's, never the first team's: its **Coach** tab, a post of his own
      (a YOUTH tile, as the Staff tab's), two men to hire every four weeks. He's good and poor at whole fields of his lads' game (fitness, technical,
      finishing, defending, keeping), by his rating the same way as the first team's coaches; he trains the academy
      0.04 a point (a field he's good at half as well again, one he's poor at not at all) on top of its level's 0.6 +
      0.1 a level.
    - **A coach** is rated 1 to 10 in half points; the better he is the more he costs (about $50 a week for a 1,
      $220 for a 5, $1,400 for a 10), and the best won't come to a small club (above 4 + 1.5 a league up: 5.5 in
      Division 2, 10 in the Premier Division). Hiring needs the post empty (release the man in it first) and four
      weeks' wages in the budget; releasing one pays him four weeks. Their wages go on the weekly bill.
    - **What he's good and poor at**: each is strong in some of his field and weak in some of it, by his rating --
      up to 3, two weak spots and nothing special; 4, one weak spot; 5, one of each; 6, one strength; 7 and 8, two
      strengths; 9 and 10, three and no weak spot. His card says which (GOOD AT, POOR AT).
    - **What they do**: your training of each attribute is the pitch's (0.58 + 0.07 a level: 0.65 at level 1, 0.86
      at 4) and its coach's: 0.04 a point above 1 on each attribute of his field, a strength half as well again, a
      weak spot not at all (1.3 at most). A level-1 pitch and no coaches trains as it always did, and a coach never
      makes it worse. A finishing coach rated 8 at a level-4 pitch: 1.14 for shooting, Off IQ and composure, 1.28 for
      his two strengths, 0.86 for everything else. Coaches develop players and nothing else: stamina on the day and injuries are the physio's (see
      **Injuries** and **The campus**). A computer club trains by its league, as before.
    - **A man's FOCUS** (RATINGS side of his card, a tap a step: BALANCED, FITNESS, TECHNICAL, FINISHING, DEFENDING;
      a keeper's BALANCED, FITNESS, KEEPING) puts his training on one coach's field: a quarter more there, a tenth
      less on the rest. His card's season facts make room for it: ASSISTS · CS for a defender or keeper, RATING ·
      FORM beside FOCUS.
    - **A career saved before**: its tactics coach becomes the defending coach, every coach gets what he's good and
      poor at, the men to hire are made again, and a focus on PHYSICAL becomes FITNESS (on MENTAL, BALANCED).
  - **The cups.** Division 2's clubs play only the league. Division 1 and up play the **Coco Cup** (the league clubs'
    cup: the 42 clubs of Division 1, the National Division and the Premier Division), the National Division and up the
    **Fashion Cup** too (their 28), and the Premier Division's top four play the next season's **Continental Champions
    Cup** (v196: it was the Champions League) with the twelve clubs from abroad: sixteen. In a first season it's the
    Premier Division's four strongest. (v196 had eleven from abroad, and one more of ours: the holders if they weren't
    in already, else the fifth. Seville FC, the twelfth, made that place theirs in v197.)
    - **The clubs from abroad** (v196; Seville FC from v197): **Madrid Royale** (ROY), **Catalunya Garnet** (CAT),
      **Madrid Athletics** (ATH), **Seville FC** (SEV), **Paris Eiffel** (PAR), **Milan Centrale** (CEN), **Milan Red**
      (RED), **Bergamont Juvenile** (JUV), **Bohemia Munich** (BOH), **Dortmund Yellow** (DOR), **Lisbon FC** (LIS)
      and **Istanbul FC** (IST), each in its own colours (Madrid Royale all in white, Seville FC white with red,
      Dortmund Yellow in yellow and black, and so on) and a new squad each season at its level: the Premier Division's
      mid-table side and its own few points either side -- Madrid Royale seven up, the best in the game; Bohemia Munich
      and Paris Eiffel six; Catalunya Garnet five; Milan Centrale four; Madrid Athletics three; Dortmund Yellow two;
      Milan Red one; Bergamont Juvenile level; Lisbon FC and Seville FC one down and Istanbul FC two. They play nothing
      else. A club in the leagues with one of their letters keeps them (the club from abroad takes others), and none
      made since takes theirs. A career from before v196 has its ten old clubs from abroad renamed in place (Inter
      Vallera is Madrid Royale, and so on down the list: their new levels come with the next season's squads) and the
      other two made; one from v196 keeps its eleven as they are and gets Seville FC. An exhibition has them too
      (v198: see **Exhibition**).
    - **The stars** (v198): the thirty-three men made by hand (v201) are at their clubs in a career, once -- a new
      career's from the start, one from before from when it's loaded: the Premier League's at their clubs' career
      counterparts (Arsenio, Ashton Town, Chaelsae, Livermoore, Mancunian City, Mancunian United, Tot in Haem Spurns),
      the rest at the clubs from abroad (as in an exhibition). A saved career knows each by the name the list has for him now (v199: Van Vander's Van Veers).
      His skill stars are the sheet's at any age (v200). A star changed on the sheet reaches a saved career too when
      it's loaded (v200): his name, numbers (his ceiling too), age (by as much as it changed), position, playstyle and
      skill stars -- and his club, if he's still a computer club's or a free agent (one you've signed stays yours). Each is in for the weakest man
      in his position there -- else for a man the club can spare, in a position it has more men in than its shapes
      need (v201: so every club still has a man for each of its spots) -- as he was made: his numbers (his ceiling too), his age, his rating (Messiah Petita 94 in
      the game's own terms, 99 on his card), his playstyle **UNIQUE**. A club from abroad keeps its stars through its
      new squad each season. From there a star's career is anyone's: he ages, he can be bought and sold (those at home;
      the clubs from abroad aren't on the market), and in time he retires.
    - **Every round is on a Wednesday**, in the league week its calendar says: the Continental Champions Cup's six group games
      in weeks 4, 6, 8, 10, 12 and 14, its quarter-finals, semi-finals and final in 18, 21 and 26; the Coco Cup's six
      rounds in weeks 5, 9, 13, 15, 19 and 22; the Fashion Cup's five in 7, 11, 17, 20 and 24 -- none in the league's
      first three weeks. A cup game is the week's first matchday on the hub (COCO R32, CCC G1 and so on) when you're in
      that Wednesday's round; one you're not in is played on the way to Saturday.
    - **A tie is one game** at the home side's ground (the draw says who's at home), penalties if it's level. The
      Coco Cup's first round is ten ties, its 22 best clubs through on a bye; the Fashion Cup's twelve, with four
      byes. The Continental Champions Cup draws four groups of four from four pots by strength; each plays the others home
      and away, and each group's winners are at home in the quarter-finals to another group's runners-up.
    - **The money**: the gate (or the away share) and a television bump for each game, and prize money for each round
      won -- the Coco Cup $5,000 for the first up to $200,000 for the final, the Fashion Cup $20,000 up to $500,000;
      the Continental Champions Cup $300,000 to be in it, $40,000 a group game won, $200,000 for getting through, then
      $350,000, $500,000 and $1.5m. No week's wages or partners' money: those are the league week's. The cup games
      count as appearances; their goals aren't the league's.
    - **Where to see them**: the Clubhouse's Fixtures tab says how far you are in each, your Continental Champions Cup group's
      table, and has your cup ties among the league's games; the match report, the season review and the news too.
      A career from before the cups has none that season: they start with its next.
  - **Your phone rings on the first day of pre-season (v83)**, the window's first day: it's the chairman -- from now
    on transfers go through it (agents, other clubs, free agents) -- and TRANSFERS opens in the menu (ANSWER, then GOT
    IT). The transfer market is never bought. (It used to ring after your second game.)
  - **Two men come to you in your first season.** After matchday 2 (once you've taken the call) a veteran comes home: a man of 33 to 35, rated
    72 to 81 (70 to 79 before v229), once of a Premier Division club, who'll play for the club he grew up with on under a third of his wage,
    to the end of next season. He came home to play, not for the money: he never asks for a new deal, however well
    he does, and a new one keeps him on what he's on (v109). Where he plays and how are the luck of the draw, but
    he's never a keeper (v109). After matchday 5 a wonderkid asks to join: 16, rated 62 to 71, with a ceiling of 87 to 92 (60 to 69 and 85 to 90 before v229) (the card gives it as a
    range six wide). You pick where he plays and his style (the card says what each style does), and he signs for
    half his wage, to the end of the season after next -- and waits his first season before he asks for more (v109).
    Both go straight into your squad, even a full one; a card on the hub tells you, and so does the news.
  - **Finding a man (v116).** The market's Search tab lists a league's men (◀ ▶ for another league), filtered and
    sorted by drop-downs whose options take the list's place while one's open: POSITION (his own: GK, CB, FB, DM, CM,
    AM, WM, WNG, STK -- v127: DM and AM again; from v118 to v126 a CM was both), TYPE (his archetype -- a position's own once one's picked, the
    commonest first, and picking one picks its position; with every position, all 31 of them, open across the whole
    screen), SORT (RATING, POTENTIAL as your scouts know it -- the list shows it then, in a POT column since v171, a man they haven't looked at
    closely a ? and last -- PRICE ▲ cheapest first, PRICE ▼ dearest first, AGE ▲ youngest first, AGE ▼ oldest first:
    v117), and IN BUDGET, only the men you could pay for. The Free agents tab has POSITION, TYPE and SORT too (v117),
    its price the wage he'd ask (WAGE ▲, WAGE ▼); the two tabs share what you've picked. (Before v116: the league and
    ALL, GK, DEF, MID or ATT, by rating -- and Free agents just ALL, GK, DEF, MID or ATT until v117.)
  - **The transfer window** is open from the first week of the off-season to the end of the winter break -- the first
    half of the season with it -- and shut for the second half. While it's open you can bid for anyone at another
    club (see **Bids** and **What a club asks**). Once a fee's agreed you agree his contract: 1 to 4 seasons at the
    wage he asks, which isn't up for haggling (see **Wages**). A man rated two leagues above yours won't come. Put a man on the transfer list at your price
    (the market's Selling tab) and clubs bid for him -- most in pre-season and the winter break, now and then in the
    weeks between (now and then they bid for your best men anyway -- never for a man you signed on a free, who can't be sold: see **Free agents**); a bid stands for two weeks; accept or reject. Free agents sign any time, with no fee to a club (see **Free agents**). In the red you
    can't buy or sign anyone until you're back in the black, but selling still works. All of it needs you on the
    transfer market first: your phone, which rings on the first day of pre-season (see above); till then nobody's
    bought, sold or signed, and nobody bids for your men.
  - **Bids (v83)** aren't a yes or no on the spot. A bid a quarter or more over the club's asking price they take
    there and then. Over it, as often as not, though they may sit on it to see who else comes in. From 85% of it
    up, they make you wait while they hear the other offers, and answer on Monday:
    - **yes**, if they like yours (always, if it's over their price and nobody's bid more);
    - **the price they want**, if it isn't enough;
    - **more, with another club in for him**, who's bid more than you. Another club is likelier to come in for a
      young man (23 and under) and one a bigger league would want. Match their price (the other club's bid and 5%)
      inside the week and he's yours; leave it, and he goes to them.

    Under 85% they turn it down at once and say roughly what it would take. A counter stands a week: meet it (MEET
    IT) and he's yours; WALK AWAY to drop it; or haggle. An agreed fee stands until the window shuts. On his card:
    AGREED (sign him), YOUR BID (they answer on Monday), THEY WANT (and whether another club's in). The window
    shutting ends them all.
    - **Haggling (v116).** Their figure isn't take it or leave it. COUNTER -- on his card, or on their paper on
      Monday -- with a fee between your last bid and their figure (− / +, a fortieth of it at a time; it starts
      halfway), and they answer there and then: at or over what they'd settle for and he's yours; short of it, they
      come down part of the way to you (a third to a half of the gap). What they'd settle for is 86% to 96% of their
      figure, the greedier the club the less it gives; with another club in for him, never under that club's bid.
      They'll come down three times at most -- the third, or reaching what they'd settle for, is their last word, and
      after it only MEET IT or WALK AWAY. A counter no higher than you bid before moves nothing. (Before v116 you met
      their figure or walked away; a lower bid meant waiting for Monday again.)
  - **A bid in a tap (v151).** Under OFFER: HALF, 3/4, THEIR PRICE, +10% -- or any figure typed into the field
    beside them (on the iPhone's number pad the figure in full, 2500000, bid as you tap off the field; "2.5m" and
    "750k" are read too; never under half their price). It was − and + alone, 5% a
    step: a bid at their price from half of it was ten taps. A price to list a man at the same way: HIS WORTH, +25%,
    +50%, TWICE, or typed (with no bids in the way: the card never pages). Once a man's scouted, his card has what
    he's WORTH beside what they're ASKING -- in red when they want more than a third over it, green when it's a
    tenth under. **What he'd want a week**, unscouted, is read from what he's paid now -- what a club pays a man is
    no secret -- within 15% of what he signs for about nineteen times in twenty; from the middle of his rating's
    range, as it was, about one time in five (an unscouted rating is eight points wide: the playthrough's "around
    $520" that signed for $320 was one of those). **Releasing a man** costs half of what's left on his deal, as before,
    but never more than twice what he's worth (a cheap man on a long deal cost ten and sixteen times his worth).
  - **Your bids, and your budget (v108).** The top line of every transfers tab has your budget (and, once a fee's
    agreed, what's agreed and not yet paid) beside the window. The Bids tab has every bid you've placed: those out
    now -- waiting on Monday, agreed (sign him), or a price they've come back with (MEET IT and WALK AWAY right
    there) with HIS CARD -- then how each one went, the newest first: SIGNED (and for what), TURNED DOWN (and what
    they'd want), YOU WALKED AWAY, WENT ELSEWHERE (who, for what), THEY GAVE UP WAITING, HE MOVED ON, THE WINDOW
    SHUT; and the season's count, how many signed and what they cost. (Until v108 your live bids sat at the top of
    the Offers tab and went from sight once they were over.)
  - **What a club asks (v83)**: each club prices its own men, no two quite alike.
    - **His position (v116; v119 more so)**, as the real market has it: goals cost the most. A striker asks 80% more
      than a midfielder of the same rating and age, a winger 60% more, a defender a quarter less, a keeper half -- a
      25-year-old rated 66 in Division 2 about $79,000 as a striker, $70,000 on the wing, $44,000 in midfield, $33,000 at
      centre-back, $22,000 in goal. What he's worth to you (his VALUE) goes the same way. (v116's was an attacker 30%
      over a midfielder, a defender a fifth under and a keeper a third: about one rating point's worth -- a point is a
      third on a man's price -- so a striker a point below a midfielder, or at a club pricing him a little low, cost the
      same or less, and strikers looked cheap. Now the cheapest strikers in the world, for their rating and age, ask
      more than the dearest midfielders.)
    - **Full-backs and keepers by level (v306)**: lower down a man's rating is what you pay for, so a full-back or a
      keeper rated 57 or under fetches 85% and 75% of a midfielder of his rating, the gap opening with his rating to
      55% and 50% from 81 (a full-back of 65 about 75%, a keeper 67%). Before, 45% and 38% at every level: a good one in
      the lower leagues came at half what his rating was worth.
    - **His rating and his age**: the younger the dearer. A man rated 60 asks about 2.4 times as much at 19 as at 29,
      four times as much as at 33.
    - **His potential, as far as the club's scouts can see it.** Each club has its own scouts, better as a rule the
      higher its league, with plenty either way. A club with poor scouts prices a man on what he is now, whatever he
      might become; one with good scouts prices what he could be too. A 19-year-old rated 60 with a ceiling of 85
      asks about the same as one with a ceiling of 60 at a club with no eye for it, and over twice as much at one
      with the best.
    - **Its temperament**: 0.85 to 1.25 times the rest, its own. More for one of its first nine, less in the last
      season of his deal.
    - **A small club is nobody's fool.** A man in fine form (7.2 and up) gets noticed, as a good scout would see him.
      Two bids or more over its price for him -- yours, or another club's -- and it knows it has a gem: it sees all
      of his potential, and asks more than the best of them. What it's heard is forgotten when the window shuts.
  - **Wages (v83)** are set by how good a man is when he signs (the wage a man of his rating earns), not haggled
    over, and they stay put. (v149: in the real game's money -- $2,000 a week at 55, $69,000 at 79, and at 57 and 81 since v229: see **The real
    game's money (v149)**. The figures below are from before it.) They climb with his rating faster from v120 -- a 52 (Division 2's run of the mill) earns
    $110 a week (it was $90), a 60 $280 ($190), a 68 $770 ($420), a 79 $3,020 ($1,200): about a fifth more for Division
    2's men, half again for Division 1's, twice for the National Division's, two and a half times for the Premier Division's,
    as ticket money grows far faster up the leagues than the old wages did. A save from before v120 puts every man's
    wage up the same way, in the world as well as your squad. A man who's come on a lot -- worth 30% more than he's paid, with more than this season
    left on his deal -- asks for a new one: NEW DEAL on the squad list (v171; it was WANTS A NEW DEAL), HE WANTS A NEW DEAL on his card, and
    the news says so. GIVE IT HIM (his new wage from now, the deal no shorter than the one he's on), or NOT NOW: that
    stings, a point off his mood, and he asks again in eight weeks. Leave him waiting, and every three weeks it costs
    him a point: twice, and then he stops asking (he won't forget it) and asks again eight weeks on.
    - **Who asks, when, and for what (v109)** is his age and his season. The young are modest: a man of 22 or under
      doesn't ask in his first season with you (the wonderkid signs for half his wage, and waits his turn); a man of
      20 or under asks only once what he could get is 60% over his wage (at 21 and 22, 45%), and asks for 12% under
      it (6%), though never for less than he's on -- "would like a new deal". A man in his prime (24 to 29) knows his
      worth: he asks once it's 20% over, and for 5% more than it -- "knows what he's worth now". A fine season brings
      it on sooner still and dearer: up to 15 points off when he asks and 15% on what he asks for -- "has had a fine
      season". A fine season is measured against what's usual for his place in the side, about the best one in seven
      in his league: goals and half his assists (a forward 14, the most at 19; a midfielder 11; a defender 4.5), a
      keeper's or defender's clean sheets (9), or a Player of the Month or Year. This season's counts, and early in a
      new season so does last season's, fading over the first fifteen games. Ratings don't come into it: a game you
      play rates a man by what he did in it, a simulated one by a rougher sum, and they come out differently. At 23,
      and from 30 on, it's as it was: 30% over, for what he'd get. A new deal you offer him yourself is on the same
      terms. (A man in his prime after a great season can ask once he's worth just 5% over his wage, for a fifth more
      than it; a lad of 20 waits till he's worth 60% more, and asks for less than he could get.) Two seasons
      simulated from a new career, four careers each: in v108 the veteran asked in every one, for 3.6 to 4.2 times his
      wage, and none to two others did; in v109 he never does, and one or two men ask, all in their prime, for 22% to
      33% more.
    - **Contract talks (v110).** On his card's deal side -- the wage in his new-deal row steps down from his ask with
      − / +, a twentieth of it at a time: AGREE (GIVE IT HIM, if he's asking) at his ask, OFFER under it -- or on his
      paper (OR OFFER, − / +), offer him less than he asks, or a longer deal for less. The least he'd take is his ask
      less his give: 15% at 20 or under, 10% at 21 and 22, 5% for anyone else, a fine season taking up to 3 points off
      it; a Loyal Servant gives 5 more and the Highly Ambitious 3 less; a happy man (7 or more) 3 more, an unhappy one
      (under 4.5) 4 less. A season over two is worth something to him -- 6% at 30 or more, 3% from 23 to 29, 1% at 22
      or under -- and a one-season deal costs that much more. Never under what he's on, when he's worth more. At or
      over the least he'd take, he signs for what you offered (pleased, if less than with his ask). Under it by up to
      8% of his ask, he comes back that week with a figure halfway from it to his ask (HE'LL SIGN FOR, in its own row
      on his card in RELEASE HIM's place that week, and on his paper): MEET IT, or offer again -- and under it a
      second time he's had enough. Further under is an insult. Either way he walks out: a point off his mood, no talk
      of terms for four weeks (NO TALKS on his card, the wage his ask), and if he was asking he stops, as for NOT NOW.
      His ask in full (GIVE IT HIM, AGREE) is always there. NOT NOW sits beside RELEASE HIM, so the card has no more
      rows than before and still fits the smallest phones without paging. The paper says roughly how far he'd go
      ("Young and keen: he might take a little less"; "After a season like his, he won't go far under it").
  - **Contracts.** Every deal runs to the end of a season. Renew it in the clubhouse before it ends, or the player
    leaves as a free agent; since v110 the Monday papers say so first (DEALS RUNNING OUT, above), and LET GO tells a
    man you won't keep him. A new career's men start on deals of one to three seasons, so about a third end with the
    first. Releasing a player pays off half of what's left on his deal.
  - **Squads, as the world is made** (v110): about three men in ten are youngsters of 17 to 22 (it was one in ten),
    the rest 18 to 34, most about 26 -- a new squad of fourteen has two to five of them, rated under what they'll
    become; across the league about three in ten.
  - **Free agents** are mostly old hands past their best. They used to be any age from 18 to 34, up to Premier Division
    standard, the best of them kept in the pool from one summer to the next and the young ones growing while they
    waited, all for an ordinary wage.
    - **Who's out there.** Nobody wanted them (v178). Three in four of the men a summer brings are 29 to 35, two
      points under the level they played at for every year past 29; the rest are younger men nobody kept, a little
      under it and with next to nothing left to grow into. The level they played at was eight under a mid-table
      side's in Division 2 or Division 1 (give or take three): of 3000 the middle man is rated 45, one in twenty 55 or
      more, one in thirty at Division 2's mid-table (57) or over (v229: each two up, as every rating is). Players out of contract, released or let go join them.
      (Till v178 it was four under, give or take four, a point and a half a year, and a sixth of them from the
      National Division: the middle man 50, one in twenty 65, a third at Division 2's mid-table or over -- a new career in
      Division 2, its nine averaging 50, could sign a dozen men at its league's mid-table or better for a wage.)
    - **No young man with a future is left without a club.** One of 24 or under whose ceiling is 5 or more above him
      is signed by a club at his ceiling's level the day he's free (yours included, if you let his deal run out).
    - **A season without a club** he hardly grows -- little training, no games -- and loses his sharpness and his
      legs (rust: a point or two of his rating in a season, more for an older man); after two seasons without one
      he's out of the game.
    - **What they ask.** From 29, twice his wage (v358; just his wage before, as from anyone). Younger, he reckons
      he's worth more than the club that let him go did: up to two and a half times his wage at 21 and under, sliding to his wage at 29, and a fee to
      sign of up to twelve weeks of that (TO SIGN on his card), the younger the more. And a man who'd walk into most
      sides in your league knows it (v178): two weeks of his wage to sign for every point he's over its mid-table less
      three (over 54 in Division 2, 62 in Division 1, 70 in the National Division, 78 in the Premier Division; v229: each two up), thirty weeks at
      most, at any age and on top of the young man's. And since v358 the wage is twice all that (the fee to sign is
      still weeks of what it was). In Division 2 a 54 of 29 asks $1,800 a week and nothing to sign; a 60 of 29 $4,400
      and $26,400 to sign; a 64 of 29 $9,000 and $90,000; a 60 of 25 $7,700 and $70,200.
    - **Signed on a free, he can't be sold (v358).** Nobody wanted him while he was without a club, so nobody bids
      for him -- not in the window, not on deadline day, not a club watching him -- and you can't sell him, for as
      long as he's yours: no list, no offers, he never asks to leave, and a new deal doesn't change it (CAN'T SELL on
      the Sell list, SIGNED ON A FREE on his card). He can go out on loan, be released, or leave when his deal ends;
      released, he's a free agent like any other. (v178 to v357: nobody bid for him while he was on the deal he signed
      with you, unless you listed him, he wanted out or he'd come on four points; a new deal ended it. Till v178 a man
      you'd picked up for nothing could draw bids within the week. A career from before v178 finds its men signed on a
      free in the transfers' log, as they were when they came -- one you've given a new deal since among them, as the
      log can't tell; one from before v358 marks them all can't-sell when it's loaded.)
  - **Scouting** needs the scouts' house built (see **The campus**). What you know of a man at another club (or a
    free agent) goes in levels, as far as your scouts' house's level:
    - **None**: a rating range, 8 points wide, 6 and then 2 as you grow your scouting network; ? for the rest.
    - **A report** (one scouting, $200 a man in Division 2 up to $6,000 in the Premier Division, or an assignment: your
      scouts round a league's goalkeepers, defenders, midfielders or forwards): his exact rating and attributes, and
      COULD BE -- the league his potential could take him to (a Division 1 player, a Premier Division star...).
    - **A second** (SCOUT MORE on his card, a scouts' house at 2 or more): his potential within ten points, and the
      two things about his character that stand out most, a word each -- WORK (a model pro, a hard worker, cuts
      corners), LEARNS (quickly, slowly), BODY (robust, injury-prone), TEMPER (calm, volatile), DRIVE (ambitious,
      content), LOYALTY (loyal, mercenary), GRIT (resilient, fragile), VOICE (a leader, quiet), SETTLES (anywhere,
      slowly); nothing stands out in an ordinary man.
    - **A third** (a scouts' house at 3): his potential within six points, and four things about him.
    - **Playing against him** is half a report a game, up to two (short of a report, his rating's range narrows): your
      league's regulars are known after you've played them twice. A man who's played for you, you know as well as a
      second report when he goes. Each report loses a level when the season ends. The market's lists say SCOUTED (★
      for a second report, ★★ for a third); the Scouting building's Reports tab has every man you've scouted.
  - **Players develop every third week**, not once a year. A man's 26 attributes are his own (saved with him, a
    letter a half point), and his rating is what they rate. Every third week each attribute moves along a hidden
    meter; when it fills he goes up half a point, when it empties he drops half a point. What you see is what plays.
    - **What fills it**: the room under the attribute's ceiling (his potential, shaped round his own strengths: he
      can reach it, never pass it, and growth slows as he gets near), his age, how good his training is (yours by
      the training pitch's level and its coaches, attribute by attribute, and his focus: see THE STAFF AND TRAINING FOCUS; a
      computer club's by its league), how much he plays (his share of his side's games,
      with diminishing returns: half the games is three quarters of the good of all of them), his professionalism,
      how quickly he learns, how much the attribute matters where and how he plays (his role and his style: nobody
      turns into an all-rounder), and his momentum -- a slow drift of good spells and bad. Your academy's youngsters
      grow by its level; a man with no club, hardly at all.
    - **What drains it**: age, by kind of attribute -- his legs (speed, acceleration, agility, stamina, strength)
      grow to 24-26, hold, drop a little from 29 to 32 and more every year after; his touch fades from 31; his
      reading of the game (Off IQ, Def IQ, composure) keeps growing into his thirties and never fades with age -- and
      bad weeks: poor training (a man without a club, or one who barely plays at a poor club) loses his sharpness
      and his legs. Below the best an attribute has ever been, it fills a good deal faster: a man gets back to a
      level he's been at (not his legs, past 29).
    - **His hidden values**, 1 to 10 in half points, are his from the start and never shown: how quickly he learns,
      his professionalism (a professional trains as well every week; the others come and go), and the rest of his
      character, for what's to come. One in sixteen grows late: his touch and his legs keep coming three years
      longer.
    - The dice are his own, the season's and the week's: reload a save and the same weeks come out the same.
    - The season's end grows nobody now: everyone is a year older, and players retire from 34. The season review
      says how far each of yours came. A line in the news every third week says which of your men moved. Once it's
      built, the youth academy takes in 3 to 5 youngsters aged 16 or 17 every summer, the first of them the day it
      opens (more and better as you build up its facilities). Promote them, or they leave at 19.
    - **Which way he's going (v152).** A rating shows whole points, so a man coming on could go weeks looking no
      different (the playthrough: three games in, nobody's had moved). Every third week his rating is now taken to
      the hundredth -- his attributes with how far each meter has filled -- against the last time, the ticks before
      counted half as much each time back: up a tenth of a point a tick or more and he has a green ▲ by his rating,
      down as much a red ▼, on his card, in your squad's list and your academy's, and on his card in Training. A tap
      on it says how fast, and the coaches' word on him (sharp in training, steady, off the pace). Measured over a
      whole season, every man at every club (840): of the men whose rating went up, three in four had ▲ at the first
      tick, three weeks in, and every one who went up two points or more; of the men with ▲ then, one in a hundred
      ended the season lower. About half the men have an arrow at a time. (A twentieth of a point lit three in four
      of everyone; three twentieths caught only half the men who came on.) The coaches' paper every third week names
      who went up or down a point.
    - **The world stays the world.** A new man's prime is drawn round his league's level, and the young are made
      short of it by what they have to grow into, so each generation peaks where the one before did. Twenty
      seasons, simulated: each league's best eights stay within about four points of where they began, and the
      number of men rated 85 or more stays between about 5 and 30 (before, the leagues climbed 7 to 11 points and
      85+ men went from about 20 to 140).
  - **The computer clubs** buy from each other and from the free agents while the window's open (most of it in
    pre-season and the winter break, a little in the weeks between), bid for your players, and fill their squads up
    every summer. A club goes for a man if he'd come within what it spends on one man -- 60% of its money, the
    Premier Division's 65% -- haggled down as far as his club would settle (86% of the ask), and pays what it can, never
    more than the ask nor under that (v170: only for an ask under 60% of its money, at the ask, so a man of 92 or more
    asking $230M to $250M could never move between computer clubs).
    - **Who they pick.** Their best keeper and eight best outfielders on the day, but not always. Up to three men too
      tired for a game (under 90% fit; under 78% in a big one: the Continental Champions Cup, a cup's last two rounds, the
      playoffs) sit it out for a fresh man not much worse. Their young men (21 and under) get a start now and then in
      the league, and three of them once the league's settled for the club (promotion sure -- in the Premier Division
      a Continental Champions Cup place, the top four (v196: the top six before) -- or the top six out of reach (in
      the Premier Division the top four: v197) with relegation out of reach too: by the last few weeks a
      good few clubs have nothing left to play for). In a cup below its level a club rests its regulars: two leagues
      above the cup's lowest (the Premier Division in the Coco Cup), four of its eight are youngsters (or the reserves),
      a league above, one or two. The Continental Champions Cup, a cup's last two rounds and the playoffs get their best.
      When you play them live, the nine they picked are the nine you face. Each has its own style, with shapes and widths to suit it: a wing side
    plays wide with three up, a counter-attacking side compact, a direct counter deep and compact without the ball.
    The better leagues have more control and gegenpressing sides, the lower ones more direct play and deep counters.
  - **Crests.** Yours is 16 by 18 pixels: a shape (shield, round, classic, block, oval), a pattern in two colours
    (plain, halves, stripes, hoops, sash, quarters, chevron, cross, border, top band) and an emblem in a third
    (none, a ball, a star, a crown, a tower, an anchor, a tree, a bird, a bolt, or the club's first letter), ringed in
    ink (in light, round a dark one). Its colours are the kit's until you pick your own. Every other club's is drawn
    from its name and colours, the same each time. The crests sit beside the short names on the scoreboard, and
    yours by the club's name on the campus and on its clubhouse and academy. Your short name is yours alone: no other club is given it.
  - **Money.** Tickets, the club's partners (local firms: $15,000 a week in Division 2, up to $1.5M in the Premier
    Division -- v149; it was $300), TV ($45,000 a week in Division 2 to $3.2M; it was $150 to $15,000), shirt sales, and the
    ground's boards and sponsors (below). Prize money comes at the end of the season: $500,000 for winning Division 2, up to
    $60M for the Premier Division (it was $12,000 and $1.5M), less the lower you finish -- but never under a tenth of the
    champions' (v170: 14th in Division 2 had $7,300, under two days' wages for a season's work; it's $50,000), and on a
    line of its own in the week's money, League prize money. All of it in the real game's money
    since v149: see **The real game's money (v149)**. The broadcast share follows
    your league position, and the partners' money grows when you go up. The ground doesn't. The Stadium's Money tab
    has it all: the gate and the tickets, then the books (the budget, every week of the season, matchdays, the
    season's transfers, the last few weeks). (Until v116 there were concessions too -- food and drink stalls, a
    megastore and a jersey stand, bought on a Concessions tab for a little more from each head at home games; they're
    gone, and a career that had built them got what they cost back.)
    - **The real game's money (v149).** Every figure in the career is now what the real game pays, as the change list
      the designer wrote set it out. **A man's worth**: $150,000 for a central midfielder of 57 in his prime (55 before v229: every figure in this
      table is at two over the rating it was), each
      rating point 22% more, by his age and what he could become (as before, but the veteran's slide steeper:
      three-tenths at 32 and 33, 15% from 34 -- two-fifths and a quarter before), then by his position, and never more
      than the most the real game has paid for one -- only the generational reach it, from about 94:

      | In his prime | 57 | 67 | 77 | 81 | 87 | 92 | most |
      | --- | --- | --- | --- | --- | --- | --- | --- |
      | Striker, winger, wide midfielder (x1.10) | $165k | $1.2M | $8.7M | $19M | $63M | $169M | $200M |
      | Attacking midfielder (x1.05) | $158k | $1.1M | $8.3M | $18M | $60M | $161M | $190M |
      | Central midfielder | $150k | $1.1M | $7.9M | $17M | $57M | $154M | $180M |
      | Holding midfielder (x0.68) | $102k | $739k | $5.4M | $12M | $39M | $104M | $120M |
      | Centre-back (x0.55) | $82.5k | $598k | $4.3M | $9.6M | $31M | $84M | $100M |
      | Full-back (x0.45) | $67.5k | $489k | $3.5M | $7.8M | $26M | $69M | $80M |
      | Keeper (x0.38) | $57k | $413k | $3.0M | $6.6M | $22M | $58M | $70M |

      It was $2,000 at 55 and each point a third more (a striker of 79 $2.7M, of 90 $34M; by position a striker 80%
      over, a winger 60%, a defender a quarter under, a keeper half). A club's asking price is made as before but never
      more than a quarter over the most for his position. Money is rounded a notch finer from $10,000 to $1M than it
      was (to the $100 under $100,000, the $1,000 under $1M), now wages and most fees live there: an $11,000 ask was
      rounded to the $1,000, a negotiation in 9% steps. **A wage**: $2,000 a week at 57, each point 16% more -- $1,110
      at 53, $8,730 at 67, $38,110 at 77, $68,710 at 81, $166,350 at 87, $347,560 at 92, $626,660 at 96 (each at 55 to 94
      before v229; it was $150 at 55 and $3,020 at 79): a new club's 15 on about $10,000 to $17,000 a week, a great side's 21 on $3.5M. A coach
      twenty times what he was ($1,000 to $20,000 a week). **Round it**: the TV ($45,000 a week in Division 2, $250,000,
      $900,000, $3.2M -- it was $150, $500, $1,800 and $15,000), the partners ($15,000, $60,000, $250,000, $1.5M -- $300
      to $9,000), a seat ($25, $30, $40, $60 -- $5 to $20), the league prizes ($500,000, $3M, $15M, $60M -- $12,000 to
      $1.5M), the cups (the Coco Cup $50,000 to $400,000 a round won, the Fashion Cup $500,000 to $5M, the Continental Champions
      Cup $12M to be in it, $2.5M a group game won, $8M, $10M and $15M for the knockout rounds), the computer clubs'
      budgets ($400,000, $3M, $25M, $150M at the summer's reset -- the richest can hold about $345M and sign a $200M
      man), the sponsors' fees (50 times for a local business to 100 for a world name), the windfalls 27 times, a new
      club's bank $250,000 ($20,000). What it costs: the buildings (the tables below), scouting a man $3,000 to $100,000
      ($200 to $6,000), the decorations $2,500 to $200,000 ($150 to $12,000), a community day what its fans pay back in
      half a season (it took three). Shirt sales are as they were. **A league game's TV money** is the week's broadcast
      and no more -- what the stadium says is what comes in; a cup tie brings the cameras (80% of a week's on top, more
      against a better side). It was paid for league games too: a few dollars on the old money, $280,000 a season on
      the new.

      | A season, measured | The change list | v149 |
      | --- | --- | --- |
      | A mid-table Division 2 club, before prizes and transfers | ~$1.5M | $1.4M |
      | ...Division 1 | ~$10M | $9.1M |
      | ...the National Division | ~$38M | $33.7M |
      | ...the Premier Division | ~$162M | $140.6M |
      | A new club's first season, no transfers (six runs) | ~$1.8M | $1.8M (14th) to $2.9M (9th): the TV and the prize go by the table |
      | The computer clubs' paid moves, two seasons | every band | 47, three of men rated 85+ in the Premier Division ($65M on average, $90.5M the most) |

      (Before, a mid-table club made $13,000 a season in Division 2 and $5.6M in the Premier Division, and a new club
      $70,000 in its first; the gate was most of a club's money from Division 1 up. Now the TV is.) **The hometown hero
      (HOME TO STAY)** is never sold: no club bids for him, he can't be listed or loaned out, he never asks to leave,
      and on the selling screen he says so -- "He came home to finish his career here. He won't be sold." He plays,
      renews, retires or goes when his deal ends as anyone does. **A career from before** is put into the new money
      once: every man's wage as wages went at his rating (his deal against the going rate kept), a coach's twenty
      times; what's asked, bid or owed for a man as his worth went; the bank 22 times (a club's weeks of income in hand
      as they were); the computer clubs' money as their league's budgets went; the sponsors' fees as the firms' went;
      your seat prices as the going rate went.
    - **The week's money (v151).** NET/WK on the hub says it's projected -- NET/WK (PROJ.), a league week's partners,
      TV, sponsors, shirts, half a home gate and half an away one, less the wages -- and in a pre-season week
      PRE-SEASON/WK, what comes in: the shirts (no games, so no gate, TV, partners or wages till the league starts;
      before, it showed a league week's figure and only the shirts came in). Tap it: THE WEEK'S MONEY, every dollar in
      and out of the bank this week by what it was -- the gate, the TV, partners, sponsors, shirts, prizes, transfers
      and loans, wages, building, scouting, the week's events -- from Monday's bank to what's there now, to the dollar
      (anything not in a line of its own in one of its own, so the lines always add up); last week's the same, and a
      league week projected. A game's week runs to the next Monday: played or simulated, its money is last week's.
      (v160: on a phone its lines page -- ◀ 1 / 3 ▶ -- between the title and BACK, so BACK is always on the screen; and
      a tap anywhere outside the card closes it. Before, held sideways, three weeks' lines ran some 300 px past the foot
      of the screen with BACK under them, and nothing closed it: the card couldn't be left.)
    - **What he'd do for your nine (v156; gone in v162).** A man to buy, or a free agent, had YOUR NINE on his card's
      deal side: your starting nine's average rating now and with him in it, to the tenth, or "no change". It gave the
      game away -- which men were the better ones, without a rating to go on, an unscouted man's too -- so it's gone:
      what a man's like is his range till he's scouted, and his rating once he is.
    - **He's yours (v164).** A man signed by a tap -- bought, a free agent, on loan, on a buyback clause -- or one of
      yours on a new deal, from the market, his card or the papers: an overview of him there and then. SIGNED (ON LOAN,
      A NEW DEAL), his figure, number and name, position, archetype and age, rating, stars and potential; where he came
      from and what he cost (a new deal: his wage before and after), his wage and his contract (a loan: the fee up
      front, his wage and your share of it, to the end of the season; a buyback clause: its fee and how long it runs);
      where he is in your squad -- in your nine, on your bench, or neither yet (Training's Selection picks him) -- and
      his six. SEE HIM IN THE SQUAD takes you to his card in the clubhouse; DONE, or a tap outside, closes it; two at
      once, one after the other ("NEXT (1 OF 2)"); over the papers, they're still there after. All of it fits the
      smallest iPhone held sideways. Before, a signing was a line along the foot of the screen for a moment and the man
      was gone from the list, so you couldn't always tell he was yours.
    - **A signing leaves your lineup be (v164).** A man who joins goes to the end of your bench, outside your nine and
      your matchday five, till you pick him. Before, every man added -- signed, on loan, promoted from the academy --
      had your whole nine picked again for you (the best of them by rating, him in it if he was good enough) and was
      listed twice, so a lineup you'd set was gone after a signing.
    - **His agent's cut (v156).** A man from your academy sold -- a bid accepted, or the board's sale -- his agent takes a
      tenth of the fee; the bid says so ("academy: $450,000 after his agent"). Measured (Division 2, an academy at level 3
      from the start, three seasons with nobody sold): the club's surplus about $1.66M a season; an academy striker or
      winger worth a median $994,000 at 18, $893,000 after a season of his first-team wage, the rest $336,000; the best
      three $2M to $2.6M -- more than a season's surplus each. The striker and winger premium is the real game's and
      stays; the cut is a tenth of every academy sale.
    - **Interest you can see (v156).** A star at a small club (three or more over his league's level) draws a bid in
      12% of a window's weeks (8% before), and a bid turned down for an ambitious man (Ambition 7 or more) by a club a
      league or more up costs him 0.6 of his mood (a point if he wanted out), and he says so; a Loyal Servant's glad to
      stay. When no bid comes, a club may be seen watching him (the news; once a window): a bid or a watching club in
      about 86% of windows for a man eight over his level, where a bid alone, as it was, came in about half.
    - **The board's limit (v150).** What the board lets the club owe -- about two weeks' income: $150,000 in Division 2,
      $1M in Division 1, $3M in the National Division, $15M in the Premier Division -- is read at last (it was set, and nothing
      looked at it). Over it, nothing is bought: no signings, no loans, no building or decorating ("The board won't let
      you spend"), and THE BOARD says how far over on the hub. Still over it when the season ends, prize money and all,
      and the board sells your most valuable man -- never the hometown hero -- for what he's worth, to the club near
      his level with the most to spend. In the red but inside the limit, buying waits, as it always did. And a squad
      that falls under thirteen (or has no keeper) is topped up by the board to thirteen, no more, with free agents to
      make up the numbers: about nine under the league's level (it was five, as good as the squad they were making up).
    - **Nobody tells you the crowd (v186).** Setting ticket prices no longer shows how many will come or what they'll
      pay: the stadium's screens, the stands' plan and the books showed a league game's crowd, projected, stand by
      stand. Now you find out on the day. The far stand in the match is as full as its seats sold -- the share of its
      fans that came are drawn, the same ones each time at that ground, the rest of the stand empty -- and at full
      time, after a home game you played, THE GATE comes up before THE MONEY: the crowd of the capacity, then each
      stand's crowd, seats, share full, price and takings, and what the gate took. That game is what the stadium
      shows afterwards: LAST CROWD and LAST GATE on the Money tab, what each section sold on the ticket table, how full
      each stand was on the plan (all blank before your first home game), and the picture of your ground as full as it
      last was. The books and the hub's NET/WK count the gate as it's gone -- half the last home gate, half the last
      share away, nothing till both are known -- not as it's guessed. A match away, or one that isn't a career's, has
      the ground's usual crowd: a third of the first bleacher up to nine in ten of the grand stadium.
      The stands come in three layers for it (every seat taken, nobody in, and whose pixel is whose), from
      `python3 tools/clips/make_stand_layers.py`, which draws them with `tools/sprites/make_pitch_art.py`'s own code
      and seats the supporters (v187). Since v187 exactly that share of the seats is taken, the first so many in the
      ground's own order, not each seat on a throw of the dice.
    - **Tickets (v108).** The going rate for a seat is $25 in Division 2, $30 in Division 1, $40 in the National Division and $60
      in the Premier Division (v149; it was $5 -- v110; $7 in v108 -- $10, $14 and $20, and before that $3, $5, $8 and
      $14), and a new career starts on it. With the
      field and bleachers it's one price for the lot. From the big bleachers on, each stand has its own -- the main
      stand (the North) a fifth over the going rate, the South at it, the ends a fifth under (a quarter while they're
      open terraces) -- and seats sold at a premium come with the ground: VIP seats in the main stand (60 with the big
      bleachers, 150 covered, 300 with four stands, 600 in the grand stadium) at four times the going rate, executive
      boxes (twelve of ten seats with four stands, thirty in the grand stadium) at fourteen times, and the members'
      club (800 seats, the grand stadium) at seven. The fans who'd come at the going rate share out over the stands by
      their seats, and each stand thins the dearer it is against its own rate (fuller the cheaper, to its seats -- and
      never past its share of the fans: see **The turnout**); the
      premium seats sell to the money in the town -- about a fifth of them in Division 2, all of them in the Premier
      Division -- and mind the price more. The fans see the prices too: dearer than the going rate, their loyalty slips
      (more after a defeat); cheaper, it grows. A price you've never touched goes up with the going rate when you're
      promoted; one you've set stays. On the Money tab, each section: its seats and going rate, its price with − and
      +, how full it'll be, how many and what it takes; and BACK TO THE GOING RATE. (There's no longer a rule that the
      price can only go up while the ground's 85% full.) A save from before v108 left at the old going rate moves to
      the new one. In money: a first season in Division 2 now ends with $140,000 to $172,000 in the bank, against
      $84,000 to $87,000 on v107 (three simulated seasons each). (v120's turnout and wages: see below.)
    - **The turnout (v120).** The club's fans are everyone who'd ever come: the most a game can bring, not who
      comes. A league game at the going rate brings about seven in ten of them -- up to a tenth more top of the league,
      a tenth fewer bottom (the table counts in full five games in; before a ball's kicked it doesn't) -- and a big
      game more: a cup tie 8% more, a playoff 15%, a side better than yours up to 15% (one rated ten points over you).
      A derby brings every one. Your stars' draw comes on top (see **Popularity**), and cheap tickets fill a stand
      only up to its share of the fans. The Money tab's projected attendance says how full the ground will be and
      what share of the fans a league game brings. (Before v120 every fan came to every game, and a popular side or
      cheap seats brought more people than the club had fans: a new career's 1,000 fans filled 1,150 to 1,300 seats.)
      Two simulated seasons from a new career in Division 2 (four careers, doing nothing in the market): the first ends
      with $83,000 to $107,000 in the bank (v119: $125,000 to $169,000; v120's wages count in this too), and the second
      adds $82,000 to $95,000 (v119: $114,000 to $148,000).
    - **The money** (v106), back at the club after a match you played, after the press conference: a line at a time,
      each figure counting up -- where the bank stood before the game, what the game brought in (the gate or your
      share of it, the TV, the week's partners, sponsors and boards; a cup's prize), the wages out, and where it
      stands now, as the books have it; and the fans the result brought. The Monday's shirt sales come after, in the
      papers.
    - **Shirt sales** come in at the start of each week, on its Monday (v105: they used to come with a matchday's
      money), every week of the year, pre-season and the winter break too, and the Monday papers say what came in
      (THE CLUB SHOP: the week's sales, the best sellers, the season's shirts so far). Your fans buy the shirt --
      $3.30 a fan a week in Division 2, up to $5.40 in the Premier Division (v170: fifteen times what it was, 22 to 36
      cents, never rescaled with v149's money; a new career's 1,000 fans: about $3,300 a week) -- more the more popular your three most popular men (0.65 and a hundredth of their popularity against
      the league's usual, as the gate has it: from 15% less to 60% more; see **Popularity**) and with a happy dressing room (6% a point of the side's mood either side
      of settled). Who sells the most is shared out by popularity, squared.
  - **The ground.** A new career's is a field with two metal bleachers, one down each side, and one board -- bare
    (YOUR AD HERE) -- round the pitch: 1,800 seats. It's built up a level at a time in the Stadium building (its Stands tab), only when you pay, and only as
    far as your clubhouse lets you (see **The campus**):

    | Level | Seats | Boards | Costs | Needs |
    | --- | --- | --- | --- | --- |
    | 1 Field & bleachers | 1,800 | 1 | (where you start) | |
    | 2 Big bleachers, a press box | 4,200 | 3 | $800,000 (v149; it was $45,000) | the shed |
    | 3 Covered stands, terraces behind the goals | 8,500 | 6 | $3M ($140,000) | the cabin |
    | 4 Four stands, floodlights | 16,000 | 10 | $10M ($380,000) | the clubhouse |
    | 5 Grand stadium, two tiers | 36,000 | 16 | $35M ($1.2M) | the hall |

    Promotion builds nothing: a bigger league brings more fans (and a sold-out ground lets you put the price up),
    not more seats. The stands change to match in the match itself (the far one; see the pitch above), and the
    Stands tab (v175) shows the ground from above: the pitch, and round it each stand it has -- its name (a sponsor's
    once it has one), the ground's level as pips, its price on a chip and how full it is as a bar, a tap for its seats,
    price, rate and crowd; the bleachers at level 1 down both sides, the ends once there are covered stands -- the
    premium seats as chips under it and the far stand as it is, boards and names on (not on a short phone); beside it
    SEATS, FANS, FULL and BOARDS, the next level's beside each, and the ground's five levels as a path, your money
    against the next and BUILD IT (or the clubhouse it waits for). (Before v175: that stand as it is and as the next
    level would build it, and four sentences.) The building's door reads the ground's name.
    - **Sponsors** (v103) come to you: nobody's heard of a new club. It starts with its one board bare and no
      offers; they come in the Monday papers, a firm calling about a free place now and then (the longer it's been
      free, the likelier -- a new club's first call usually comes in its first few weeks), two at most in a week,
      each offer standing two weeks. Who calls is the club's size -- its league most of all, then its fans against
      what its league's clubs have, its ground and where it stands in the table: first the businesses round the
      corner (a coffee shop, the tyre place, the bakery, the barber's: $45 to $120 a week for a board, to the end of
      the season), then the town's firms (car dealers, builders, solicitors) a league up, regional companies, national
      companies, and global brands at the top with a grand stadium -- each size paying more (a board $90 to $240
      a week from a town firm, up to $1,100 to $3,000 from a global brand; the shirt $180 to $480 from a local business,
      $9,200 to $23,000 from a global brand; v130: a local business pays three times what it did, a town firm 2.2
      times, a regional company 1.3, the biggest 1.15), now and then a bigger firm taking a punt or a smaller one calling.
      Where they can go: boards, as many as the ground's level has (1, 3, 6, 10, 16), never bought, bare till
      someone takes them (YOUR AD HERE on the far stand); the shirt once you've moved into the cabin (clubhouse 2;
      v108 -- it was from your second season); the stands' names once there are covered stands (level 3: the North and South
      Stands, the East and West Ends); the ground's name once there are four (level 4; never a corner shop's). A
      deal holds its fee wherever you go, and ends when its seasons are up (the news says so, the name goes back,
      the board comes down, and the Monday papers say so too). The Sponsors tab in the Stadium shows each board and
      place, who has it, the offers waiting (SIGN, NO) and who's calling now (v175: SPONSORS, PARTNERS and TV a week
      as tiles; CALLING, the five sizes of firm with the one calling lit, your standing and the mark for the next; each
      place a row with its firm's size as five squares, the size calling for a free one outlined, a tap saying what the
      next size would pay; a place not open yet a chip naming what it waits for: NEEDS CABIN, COVERED STANDS, FOUR
      STANDS); the advertisers' names go on the boards
      along the far touchline, the shirt sponsor's colours on the kit (a patch on the chest), the ground's name and
      the North Stand's on the far stand and over the kick-off. The club's partners still pay their share every week,
      as before. (On a new club's first season this is about $25,000 less than signing everything there was on the
      first day used to bring; a first season still ends well in the black.)
    - **A sponsor's bonus** (the shirt's, the ground's and a stand's, from a town firm up), paid at the season's end
      for hitting its target in the league -- one to three tiers, the
      highest reached paying, a harder one more (one tier: 8 weeks of its fee; two: 4 and 10; three: 3, 7 and 12).
      A shirt sponsor asks for a finish (top 10, top 6, top 2) or wins (9, 12, 15); the ground's for full crowds (the
      season's home games, 55%, 75% or 95% of the seats on average); a stand's for goals (35, 42, 48), clean sheets
      (6, 8, 10) or crowds. (A typical season is 10 wins, 36 goals, 6 clean sheets; the champions', 16, 48, 10.) Each
      offer shows its bonus (BONUS · top 10 +$990 · top 6 +$2.3K · top 2 +$4.0K), each deal where you stand as the
      season goes, the season's review the bonuses paid (SPONSORS' BONUSES), and the news. The base is about 15%
      under what a deal paid before bonuses came in: a middling season comes out about even, a good one ahead.
    - **Paid by results** (v304): every new deal is one of six kinds, from its flat fee (the size's range above) and
      where the club is expected to finish. A local business: STEADY (55% of the fee a week, a quarter of it for every
      league point). The town's firms mostly steady, or a TARGET (60% a week and the bonus above, 5, 13 and 22 weeks
      of the fee for three tiers) or TABLE. Bigger firms ask for TABLE (2 times the fee a week while you're in the top
      so many, a place better than expected; 2.6 times and two places for a national company or global brand), WIN
      RUNS (55% of the fee a win, 6 weeks of it at three in a row, 3 for each win more, scaled up for a club expected
      low down), BIG GAMES (35% a week and a bonus for every game, cup ties too, against a club over its mark of global
      presence) or GLOBAL REACH (so much a week a point of your presence). A club that finishes where it was expected
      gets about the flat fee from each (steady 0.9 of it, the risky ones 1.15 to 1.2). A deal from before keeps its fee
      and bonus.
    - **Lengths, ending early and rivals** (v305): a deal runs half a season to four (the firm's length to start with:
      a local business half a season to a season and a half, a global brand two to four; LENGTH − + sets it), always to
      a winter break or season's end; longer pays a little less a week (5% a year over one). END EARLY costs 40% of its
      fee for every league week left. A rival calls about a taken place now and then; signing it ends that deal at its
      price.
    - **Away**, a club's ground is about as big as its league's tend to be, every board let, now and then a
      sponsor's name on it; its shirt may carry a sponsor too.
    - A save from before gets the level that seats as many as it had (6,000 seats: covered stands, 8,500); one from
      before v103 keeps as many of its boards as the ground has now, each paying what it did to its season's end.
  - **The campus** (the hub until v376; since then only its stadium and buildings are drawn, on their own pages and as a day goes by) was the club from above, in the tilesets' tiles (see **The campus** under Sprites), all
    lawn. The stadium runs along the top and off it: drawn as big as a stadium is beside a clubhouse, so what shows is
    its outside -- the fence and the back of a bleacher at level 1, up to the bowl's two tiers at 5 -- with the pitch
    over it while it's low enough to see over. The clubhouse is in the middle, the training pitch to its left, the
    physio's clinic to its right, the scouts' house and the academy under them, each on a roped-off plot till it's
    up. No paths, and no trees but the ones you buy.
    - **The clubhouse** is the club's keep, as a town hall is in a building game: a new career has the shed, the
      stadium and a rough training pitch, and each clubhouse after it -- for the money alone (v108: it used to need
      the next league up first) -- lets you put up more and build up what you have:

      | Clubhouse | Costs | Brings |
      | --- | --- | --- |
      | 1 The shed | (where you start) | the training pitch; the stadium to level 2 |
      | 2 The cabin | $400,000 (v149; it was $30,000) | the scouts' house and the physio (to 2); the training pitch to 2; the stadium to 3; the shirt open to sponsors |
      | 3 The clubhouse | $2M ($120,000) | the youth academy, decorations; the scouts', training pitch and physio to 3; the stadium to 4 |
      | 4 The hall | $8M ($450,000) | the academy to 2 and 3, the training pitch and physio to 4; the stadium to 5 |

      Its screen: the club at a glance (v172: see **The Clubhouse on one screen (v172)**; it was the next clubhouse
      and what it brings, then your career, season by season); the squad and their contracts (a new deal, releasing a man); the news; the league (all four tables, the top
      scorers); the fixtures (yours, then every result: a game to come has the other club's rating -- since v152 its
      best keeper and eight others' ratings, as they are, the same all week; it was its strength on the day, fitness
      and all, so a club was 50 on Monday and 51 by Saturday). Your crest is on each clubhouse, your three letters on the
      cabin's board and the hall's sign.
    - **The buildings**, a level at a time (level 1 is putting it up), each level waiting for its clubhouse:

      | Building | 1 | 2 | 3 | 4 |
      | --- | --- | --- | --- | --- |
      | Training pitch | (where you start) | $150,000 | $700,000 | $2.5M |
      | Physio | $75,000 | $300,000 | $1M | $3M |
      | Scouts' house | $200,000 | $250,000 | $1.2M | |
      | Youth academy | $400,000 | $400,000 | $2.5M | |

      (v149: the real game's money -- see **The real game's money (v149)**. They were $10,000, $40,000 and $120,000;
      $5,000 to $130,000; $12,000 to $60,000; $25,000 to $120,000.)

      - **The training pitch** is where the tactics are made (shape, width, style, instructions, who plays and who's
        taken: its Tactics and Selection tabs), and its level is how well your men train (see **What they do**).
        Every shape, every style, the width and every team instruction are yours from the first day, in a match's
        tactics too (v130: the shapes and styles came with its levels -- at 1 the 3-3-2, 4-2-2 and 3-2-3 and the
        balanced and direct styles, the rest locked on the menus till 2, 3 or 4; the team instructions have been
        open from the start since v112, every player instruction since v106). Its Pitch tab says so, and what each
        level trains.
      - **The transfer market** is your phone, not a building on the campus, and not bought: it rings on the first
        day of pre-season, and from then TRANSFERS in the menu, straight in. Till then it's locked in the menu.
      - **The physio** is stamina on match day and injuries. Match day: through a game their legs go 8% slower a level
        (32% at 4); at half-time they get back half of the legs they've lost without one, 60% at level 1, 70% at 2,
        78% at 3 and 85% at 4 (v121; it was a quarter, up to 65%); between games they get fit again sooner (see **Fitness**): 4.5% a day without one, 5.2% at level 1
        up to 7.5% at 4; in a simulated game nothing more (v155: it was 0.4 a level on your side's rating, hidden, and no
        computer club's physio did the same -- its help is in the fitness and the injuries, as theirs is). Injuries: each level is a
        point more durability for every man (fewer and lighter: half as many with the best), 10% sooner back, and 4%
        fitter on his return (see **Injuries**), and a bed (v373: see **The Physio**). Its BUILDING tab says all of it,
        each level against the one before; TREATMENT, AT RISK and STAFF are what you do with it.
      - **The scouts' house** is scouting (see **Scouting**): its level is the network's.
      - **The youth academy**: its first intake the day it opens, then one every summer; its level is its facilities'.
    - **Decorations** (until v376, which took them away with the campus's picture and gave back their price) came with the clubhouse (level 3): DECORATE, at the campus's top, sells thirty -- thirteen
      trees; flowers, a flower bed, pots, pumpkins, a scarecrow, a haystack and a beehive for a garden; a lamp post,
      benches, a bin, a bike rack, the copper maple leaf and the team bus for a plaza -- from $150 to $12,000, one at
      a time. A bought one goes over the campus to put down: drag it where you want it (green where it can go; red
      on a building, a plot, the stadium or another decoration) and ✓ PUT IT HERE pays for it (✕ or `Esc` leaves
      it). MOVE picks one up again (tap it, drag it, ✓), or PUT AWAY puts it in store, to put out again (PUT ONE OUT,
      in the shop) for nothing. One in the way of a building as it goes up or grows goes into store by itself.
      They're for looks only.
    - (Until v376, whose hub has a card for each page instead.) The buildings are listed down the left (the right, if Settings says so): Clubhouse, Training, Stadium,
      Transfers, Physio, Scouting, Academy -- one to buy with its price, one not open yet with a lock and the
      clubhouse it needs, a badge where something's waiting (bids for your men in a window, the academy's
      youngsters). The week's button is at the foot: FORWARD TO MATCHDAY (or NEXT WEEK) on a Monday, SIMULATE and PLAY
      on a matchday's morning. The week and its day, the next match, the budget, the fans
      and the week's net run along the campus's own foot, put shorter where there's less room.
    - Tap a building, in the list or on the campus: its button lights, the camera goes in on it with its name over
      it, and you're in. ◀ CAMPUS takes the camera back out. One to buy says what it's for, what it costs and what
      you've got (BUILD IT); one not open yet, what it's for and the clubhouse it needs.
    - **Touch first (v158).** A drag was the only way to move a man in three places; now each has a tap. Training's
      Selection: your keeper or a man not taken, tapped, is lit; then any man, and they swap (him again: let go) --
      taps on your nine and the bench still plan your quick subs. Training's pitch, and a match's ALL SUBS: a man
      tapped shows his card, SWAP on it lights him, and the next man tapped changes places with him (in a match, from
      the bench that's a sub). A ✕ (YOUR FIRST WEEK's, the papers') and +N MORE take a tap from 9 px round them as
      well as on them, as they look, and a bid's quick figures are a size up. Measured at 844 by 390, the smallest
      were a ✕ at 10 by 16 px, a chip (C, VC, FOCUS) at 17 by 18, a − at 22 by 22; nearly everything else 28 px and up,
      as big as nine men, a bench and a card allow on a phone held sideways. A wider place round a chip or a − ran past
      the foot of a box that pages, so those stay under 44 px; **TEXT SIZE** in Settings: LARGE puts a building's
      screens a size up (by 15%), them and their buttons with them; its pages hold less and turn more.
    - **Your first week (v157).** A new career opens with YOUR FIRST WEEK over the campus's left: pick your nine
      (Training), meet the squad (the clubhouse's Squad), answer the phone (Transfers: it rings in pre-season), play
      your first match -- each ticked as it's done and a tap to where it's done (the match: the week's button, lit);
      ✕ puts it away, and it goes by itself when all four are. A new career dropped you on the campus with nothing to
      say what to do first. The menu says NEW CAREER for it.
    - **A path, not a loop (v153).** A building not open yet says under its name in the list what it waits for --
      "needs clubhouse 2" (it was a lock and "2", which read as a building already at level 2) -- and the clubhouse
      what the next one costs, "next $400K", with a bar under it of your money against that. Tapped, a building
      waiting for its clubhouse (or a level of one) had THE WAY TO IT: each clubhouse on the way, in order, then it --
      ✓ the ones you have, ▸ the next to buy with your money against its price and a bar, · the rest with theirs (v173:
      its levels a path with a lock on one its clubhouse isn't up to, NEEDS CABIN on a chip, and your money against the
      clubhouse on the way: see **A building's screen (v173)**).
      The clubhouse says what the next one UNLOCKS, and its list has each clubhouse ticked as it's done, the next lit,
      each one's price. It said the next "puts up the physio's clinic... builds up the training pitch to 2", and beside
      a level's "clubhouse 2" that read as what the clubhouse needed: a loop, the playthrough said. From the campus
      now: the cabin first, $400,000; it opens the physio and the scouts.
    - **What's waiting on you (v153)**, a number on its building in the list (hold a finger on it for what it is):
      the clubhouse -- deals that end this season (not the men you've let go) and men asking for a new deal; training
      -- no keeper in goal, men in your nine hurt or tired; the stadium -- sponsors' offers; transfers -- clubs' bids
      for your men and their answers to yours (only the academy's and the bids' were counted). And over the campus,
      what has a deadline inside two weeks, and when: a bid for one of yours lapsing this week (they stand two weeks),
      a club's yes to sign before the window shuts, a club wanting more to answer this week, a sponsor's offer and
      its two weeks, the window shutting in two weeks or this one, a man asking for a new deal, and the deals that
      end with the season from its last eight weeks (it was six); four at most, the first three and +N MORE (LESS
      takes it back). The deals running out are in the season's first Monday's papers too, as well as the winter
      break's, the last four weeks' and the playoffs': a deal can't run out unsaid.
    - **The day's end.** When the week moves on (FORWARD TO MATCHDAY, NEXT WEEK) the sun goes down behind your
      stadium as it stands, the stars come out, the moon comes up and goes down, and the sun comes up again, the new
      day written over it (WEEK 5 OF 26 · SATURDAY): three seconds, the menu waiting. A tap (or `Esc`) ends it; a player whose system asks for less motion
      doesn't see it.
    - It's drawn as the club is: the stadium at its level with its name on it (on the gate at levels 1 and 2, a board
      on the stand's roof at 3 and 4, big letters on the bowl at 5), the clubhouse at its level, each building or its
      plot, the decorations where you put them.
    - On a phone it's at 1x, cut to its middle where there's less room (the clubhouse in the middle, the stadium along
      the top quarter); a bigger screen shows more lawn round it.
    - A career saved before the clubhouse came in is as built up as it was: the hall, the training pitch at 4, on the
      transfer market, its scouting and academy as they were (no physio yet). One from the last version that had only
      begun building starts in the shed, keeping what it built, with its plants' money back.
  - Careers save to three slots (`ft_mgr_slot1` to `3` in `localStorage`). Careers from the old player-manager
    mode (`ft_save_*`) aren't carried over.
    - **Old careers, brought up to date (v154).** A career saved before the season ran in weeks (save version 3
      and older) was cleared the moment LOAD GAME or NEW GAME opened -- one update could take a player's longest
      career. Now it's brought up to date as every career is when it's loaded, its season put on a week's Monday
      where it was (its league and matchday kept), and tried on a copy -- its side, its next game, its money, its
      table; it's kept if all that goes, and cleared only if it won't. LOAD GAME says which: "Brought up to date
      from an older build: SLOT 2", or that one couldn't be.
    - **A career to take with you (v154).** ⇩ by a saved career in LOAD GAME exports it: a line of text (the save
      gzipped, in base64, `FTC1:` in front; `FTC0:` unzipped, where a browser can't zip) to COPY, or SAVE AS A FILE
      (`football-classic-<club>-s<season>.txt`; v155: in the published page the viewer saves it, asking first -- a
      plain download does nothing there, and its list of file types has no `.ftc`, the name it had in v154). IMPORT A CAREER, under the slots, takes one back -- pasted, or
      CHOOSE A FILE -- into the slot you pick (a slot with a career in it asks first), brought up to date and tried
      as an old career is, and written only if it goes; anything that isn't a career is turned away. A career is
      about 360,000 characters new, levelling off near 510,000 by its sixth season (the other clubs' 990 men are
      nine-tenths of it); exported, about a quarter of that. Three full slots are about 1.5 million characters:
      inside a phone browser's storage, though not by much, so a career you mean to keep is worth exporting.

Drills and the labs still lock you to one player. The Trap Lab is back on the start menu (v212), taking the ball as a match does. Everything else is unchanged, including the
AI and the stats. Changes to `index.html` aren't carried over to `classic.html` automatically.

## Controls

**How to play, in the game (v148).** HOW TO PLAY -- the screen's buttons, on a card -- comes
up before your first career match (KICK OFF from it), and again from **?** over the pitch (right of the menu) and
CONTROLS in the pause menu, the match waiting while it's up. And the first time each thing comes up in a match you play,
a word on it over the pitch for a few seconds: shooting (the ball yours within 24 m of their goal), crossing (out wide
in their half), clearing (deep in your own), passing (the ball yours anywhere else), and defending (theirs). Each
once, one at a time, at least 8 s apart; TIPS in the settings turns them off, and on again starts them again. Before,
a career had no word on the controls anywhere: the only teaching was in the labs.

**An iPhone's controls, whatever it's opened on (v159).** Football Classic ships as an iPhone app, so every word the
game says on how to play is about the screen's buttons and a finger: the card (the left of the screen to steer, PASS,
SHOOT, CROSS, SKILL, defending, your corner's − and +, ☰), the tips over the pitch, each lab's first line and its tally
("tap ▶ NEW BALL to reset"), the TUNE drawer's notes, the skill moves page. The labs' chips and your corner's panel
carry no key hints. Before, opened on a computer, the same places spoke of WASD, J, K, L, SPACE and the mouse. The keys
still play it (see **Keys**, below the iPhone's), but nothing in the game mentions them.

**On a computer, an iPhone held sideways (v166).** Opened on a computer, Football Classic puts up a phone held
sideways -- a screen 852 x 393, an iPhone 15 or 16's -- as big as the window takes and in the middle of it, and runs
the game in it as on the phone: the game's screen is the phone's (it lays itself out for 852 x 393, a touch screen),
the screen's buttons are on it, and the mouse is a finger. Press, drag and let go of the left button are a finger's
touch where it went down: the menus are tapped with it, the left of the pitch is the stick, PASS, SHOOT and the rest
are pressed and let go of. A touch the game takes for itself (in a match) takes the click after it, as a tap on a
phone makes none; a drag off the screen lets go. The keys still play it when the window has the phone. A bigger or
smaller window, a bigger or smaller phone (the game's screen the same). Its corners are rounded less than a real
phone's: a computer can't give the game the margins an iPhone keeps clear of its corners, and the game's corner
buttons sit right in them. If the phone never starts (a host that won't run the game inside it), 10 s on the page
puts the game on itself instead, as before, for as long as that tab's open. A phone or a tablet runs it as it is, as does a browser a test drives (the tests read the
game on the page, as before: classic-phone.mjs puts the phone up). Before, a computer showed it its own way: as wide as
the window (up to 1280), the screen's buttons hidden, mouse and keys.

**On the iPhone** -- the controls Football Classic tells you about, and the only ones (v159).

Drag on the left half to move. **Push the stick out past its ring to sprint** (the ring lights up
orange) and ease back inside it to stop, without ever lifting your thumb; push on out and the
stick follows your thumb, so you can't run off its edge. A double-tap on the left half still
sprints too. The big right-hand button is
context-sensitive — TRAP / CALL / PASS depending on the moment (THROW at a throw-in of yours, v138). Separate SHOOT / SLIDE
(SLIDE only with one of theirs on the ball: with it nobody's, SHOOT shoots -- v139) and hold-to-CROSS buttons sit alongside it (Football Classic: hold CROSS longer for a man further across, double-tap it
for a low driven cross); in your own half CROSS reads **CLEAR** and clears it (hold it to charge, as `L` in the keys below), and in theirs it's dimmed while the ball's more than 24 m from their byline (too far out to cross). Anywhere else on the right half, off the buttons, is TRAP too (Football Classic, in a match: nothing, unless it's a tap on one of your men, which switches to him).

**Directional first touch** — press TRAP (the button, or anywhere off the buttons on the right half)
and **drag** the way you want the ball to go. The trap is timed from the moment your finger lands,
exactly as a tap is; the drag only aims it. It can come before the ball gets to you or in the
moment just after (up to 0.2 s after your finger lands: the touch is still on your foot), so a
press-and-flick in one movement works. An arrow under your player shows the way it'll go. Perfect
timing puts the ball where you aimed, a couple of metres ahead to run onto (your own pace along the
aim is added); worse timing strays further off and is heavier, and turning the ball away from where
it would come off you anyway narrows the timing window, more so on a quick ball. No drag is the plain
trap. The push, aim error, turn difficulty, drag window and how far a drag has to go are dials (in
the Trap Lab's TUNE drawer and Settings).

**Button layout** — **SETTINGS → BUTTON LAYOUT** shows the game screen with PASS, SHOOT and CROSS on
it: drag them wherever suits your thumbs, tap one and set its size (70 to 180%), RESET for the
standard cluster in the corner, DONE to keep it. It's kept on the device and used in every match and
lab; the left half is still the stick and the rest of the right half still TRAP.

A ball you're running with is knocked a stride ahead every step or two, and a trapped ball comes
off you before you gather it. Either way it's still yours while it's a step away: it's back at your
feet as soon as it's in your reach again, and if you let go of the stick your player steps onto it
and collects it himself. PASS, SHOOT
and CROSS (on any device) mean what they say: pressed with the ball in reach, it's played from
where it is; pressed with it just out of reach, it goes once it's back at your feet (or is dropped
if it isn't within about half a second). Just after a ball reaches you (a pass you receive, or
your own trap) the big button reads TRAP for a quarter of a second, so a late trap tap can't turn
into a pass. Running with the ball never sets that off.

**Passes** — tap PASS for a low, firm pass to the teammate your move stick points at (or the
way you're facing): the longer it is, the more it's lifted, but never so hard it arrives too hot to
control. **Double-tap** it for a **lofted pass** (the button reads LOB on the second
tap). (Football Classic, v167: no lofted pass -- two taps are a pass; v169: and no backspin on a long one: see **No
lofted passes (v167); no backspin (v169)**.) **Press PASS and drag** off the button for a **through ball**: the stick still picks who gets
it. To a man on a run it's played into his path, where he's already going (the spot he's running to,
or the way he's running), and the drag only leans it: a third of the drag's angle off his line, 15° at
most either side (v81; it was half, and 25°). Drag along his run and it goes dead along it; drag across
it and it leans that way, still in front of him. To a man standing still the drag picks where in front of him it goes, as it used to,
and to one only just moving, something in between (v80). It's weighted so they run onto it as it gets
there, and the receiver sprints for it. The spot it was
played to flashes on the pitch. A through ball is always along the grass: a drag on the second tap of a
double-tap plays the same one (there's no lofted through ball, v81). (A quick tap waits ~0.15 s before it goes, to see whether a second tap is coming;
a held pass, a drag and a double-tap go at once. Football Classic, v167: a tap goes at once.)

**Swipe to shoot** — (Football Classic: swipe the way your man is facing. Up to 25° off it costs nothing; further
round, the shot is struck across his body, slower and wilder. At 150° or more it loses 45% of its pace and most of
his accuracy, and it grows evenly in between: the Swipe shot: off his line dials, in the Shooting Lab's TUNE.)
With the ball, swipe toward goal on the right half of the screen (off the
buttons). The line the swipe sets off on, cast from your player, picks the spot on the goal line (point past a
post and it goes for that corner; straight at the middle lets your player pick the better corner,
as a shot off the SHOOT button does). How fast you flick it sets the power (v393, as before v388): it doesn't charge, and
keeping your thumb down adds nothing. **Bend the swipe to curl the
shot**: it still goes for the spot you set off at (v374), the ball bows out the same way your swipe did and bends back
onto it, so a curled shot still finds its target while starting out away from the keeper. The bigger the bow, the more
spin, and your Curve stat sets how hard it bends. A tap, or a swipe back toward your own goal,
doesn't shoot.

**Keys** -- First Touch's, and Football Classic's in a browser while it's built and tested. Football Classic never
mentions them (v159: it ships as an iPhone app); the tests drive it with them.

| Key | Action |
| --- | --- |
| `WASD` | Move (double-tap a direction to sprint) |
| `J` | Call for the ball / pass (the way you aim; hold for a longer ball: see **Who your pass is for**) · head-clear an incoming cross · a throw-in of yours: thrown to the man you aim at, about as far as you held it (Football Classic, v138: see **The ball goes out**) · your keeper with it in his hands: you're on him, and it's thrown to the man you aim at (`J` `J`: overarm; Football Classic, v167: as one) -- a goal kick, kicked (Football Classic: see **Your keeper with it in his hands**); with it at his feet, a pass like anyone's (**The keeper and the rules**) |
| `J` `J` (double-tap) | **Lofted pass**: up over everyone and down at the receiver's feet, checking up where it lands (Football Classic, v167: none -- two taps are a pass) |
| `K` | Shoot (hold to wind up: while you do, a defender who was behind you can't take it off you) / header / command a teammate to shoot · the ball nobody's: a shot, struck first time as it gets to you, or a sliding finish (Football Classic, v139: see **A shot at a ball that's nobody's**) · your cross on its way (you're on the man it's for): he goes up for it and heads it as it gets to him (Football Classic, v142: see **You're on the man it's for**) · standing tackle · your keeper with it in his hands: his long ball, as `L` (v115) |
| `K` + `↑`/`↓` (hold) | Curl the shot |
| `L` (hold) | Cross — or, without the ball, request a cross from a wide teammate, or slide in when they have it. (Football Classic: the longer you hold it, the further the man it's for, nearest first; `L` `L` double-tap: a low driven cross. See **Your cross picks its man**. Only from 24 m out from their byline or nearer: further out it does nothing, yours or a team-mate's. See **Crosses come from 24 m out at most**.) |
| `L` in your own half | **Clear** it instead: with the ball, hold it to charge (the blue meter round your man fills in 0.6 s) and it goes as you let go -- a tap a short way and low, held full high and long; a loose ball is struck first time the moment it reaches your reach ring, no trap needed (press as it comes, or hold it for up to two seconds); one dropping over your head, you jump and head it away. The stick picks the direction if it points upfield, otherwise it goes up and out toward your touchline. Your keeper's -- in his hands or at his feet -- is his long ball, a long pass pinged to the man you aim at (the button reads LONG; v115) |
| `Q` `E` · `Z` `C` | A corner of yours being taken (Football Classic, v142): one fewer · one more of your men in the box; one fewer · one more back for the break -- the rest in midfield (the panel at the top; on a phone, tap its − and +). See **Your corner's set-up** |
| `SPACE` | Trap: press a hair before the ball reaches your reach ring (leave it and it runs past) |
| `V` | Toggle the pixel-art players / plain vector players |

## Exhibition

**EXHIBITION** opens a match setup before kick-off. Pick **your team** and the **opponent** from the
2026/27 Premier League or the Continental Champions Cup (◀ ▶ step through the clubs, the Premier League's and then
the Champions Cup's; tap a club for the full list, a tab each: PREMIER LEAGUE and CHAMPIONS CUP), then pick the
player **you control** from your team's eight outfielders (a striker by default; switching clubs keeps you
in the same position). **KICK OFF** (or `Enter`) starts it; `Esc` or BACK leaves.

- **The Continental Champions Cup's twelve (v198)** are the career's clubs from abroad: Bergamont Juvenile, Bohemia
  Munich, Catalunya Garnet, Dortmund Yellow, Istanbul FC, Lisbon FC, Madrid Athletics, Madrid Royale, Milan Centrale,
  Milan Red, Paris Eiffel and Seville FC, in their career colours and letters, each in a shape and a way of playing of
  its own (Madrid Royale 3-1-3-1 CONTROL POSSESSION, Catalunya Garnet 3-2-3 CONTROL POSSESSION, Bohemia Munich 4-1-3
  BALANCED and wide, Paris Eiffel 3-2-3 BALANCED and wide, Madrid Athletics 4-2-2 and Bergamont Juvenile 3-2-2-1
  COUNTER-ATTACK -- v205, as set on the sheet -- and so on) and made at their
  career level, their men named from their own countries' names (nobody's name is used twice). A match with one of
  them in it is billed CONTINENTAL CHAMPIONS CUP. Madrid Royale and Catalunya Garnet are rated 85, Paris Eiffel 83,
  Bohemia Munich 81, Seville FC 68. While the full list is open, the two cards fold their kits away to give it room
  on a phone's short screen.
- **The stars (v198)**, thirty-three men made by hand (v201; fifteen before), play for their clubs. In the Champions
  Cup: Messiah Petita, Yemen, Anders Nesta and Hernan Javier for Catalunya Garnet; Christian Star, Luka Magic, Mancala
  and Zacary Zayn for Madrid Royale; Le CutInside, Bobby Lebowski and Tomas Lamb for Bohemia Munich; Michaelangelo
  Donnatello and Needemeyer for Paris Eiffel; Paul Madreen and Ruby Ganga for Milan Red; Jobe Bowling and Yanet Audi
  for Dortmund Yellow; Paolo Zeevata, Lorena Parlor and Paul Jolla (v205; Aston Villa's till then) for Bergamont
  Juvenile; Greasy Man for Madrid Athletics; Lorry Maddsen for Milan Centrale. In the Premier League: Torrent
  Hendrinks and Paul Worra for Arsenal; Nagala Kone and Alan Haggerd for Chelsea; Van Veers and Mo Celeste for Liverpool; Igor Hollinger and
  Kyle da Bastion for Manchester City; Ryan Kane and Peter Sole for Manchester United; Soo-min Hyuk for Tottenham. A
  club's stars are placed together (v201), each in for the man in a spot of his own position where there's one for
  him, else one of his second positions -- as many at home as can be, none out of position -- in that man's shirt,
  with his own numbers exactly as he was made, and his playstyle reads
  **UNIQUE**: underneath he plays like the style he was made on (a false nine, a complete forward, a ball-winner...),
  which is what his side asks of him, and he's rated as one (v202). A star with one name goes by it (v202: Mancala,
  Needemeyer and Yemen; in a match, a club's man with only his surname is given a first name in his window, a star
  isn't). Where each plays can be set (v202: see **The clubs, as set**). Everyone else at the Premier League's clubs is the man he was; a side
  of theirs you'd kept from before gets its stars too, each in for the man he replaces, and a kept side's stars are as
  the list has them now (v199: a new name, new numbers; a star a club no longer has gives it back the man he was in
  for). They're made on the Signature Players sheet, skill stars and all (v200: each star's skill stars are his
  own, from the sheet -- before, the game drew them like anyone's). See **The stars**.

- Each side plays in its club colours, and the scoreboard reads the club codes (`ARS 0 : 0 LIV`).
  Your team wears its home kit. The opponent wears theirs too, unless the shirts are too alike to
  tell apart at a glance (brightness counts most, so colour-blind players can tell them apart);
  then it's their change kit, or a plain white or black one if that's no better. The keepers pick a
  top unlike either team's shirts and the grass.
- **Every club has its own shape**, loosely after how it lines up (a back four is three here, a front
  three three), and the setup shows it under the club's name:

  | Shape | Clubs |
  |---|---|
  | 3-3-2 | Bournemouth, Coventry City, Everton, Newcastle United |
  | 3-2-3 | Arsenal, Leeds United, Liverpool |
  | 3-4-1 | Aston Villa, Fulham, Manchester City *(v205; 4-1-3 before)* |
  | 3-1-3-1 | Tottenham Hotspur *(v127; 2-3-3 before)* |
  | 3-2-1-2 | Brighton *(v127; 3-4-1 before)* |
  | 3-1-2-2 | Hull City *(v127; 2-4-2 before)* |
  | 3-2-2-1 | Chelsea *(v127; 3-4-1 before)* |
  | 4-2-2 | Brentford, Manchester United *(v201; 4-3-1 before: two in the middle for its two stars)*, Nottingham Forest |
  | 4-3-1 | Crystal Palace, Ipswich Town |
  | 4-1-2-1 | Sunderland *(v127; 4-3-1 before)* |

  Both sides kick off in their club's shape, and a club's squad is made for it: wingers on the flanks
  of a front three, wide midfielders where its shape has them, a holding or an attacking midfielder in
  a DM's or an AM's spot (v127), full-backs at the ends of a back four (wing-backs with nobody wide
  ahead of them), who go up the flanks with the ball. Change a shape
  in the match and the club keeps it. A club whose line-up you'd saved before clubs had shapes stays in
  the 3-3-2 its 2-3-2 grew into.
- **Nine a side (v124).** Every club's eight from before are the same men, and a ninth joins them: a
  centre-back of its own, in the middle of its back line (the outside centre-backs of a back three that's
  a back four now are full-backs). A side you'd kept from before gets him too, and everyone else keeps his
  spot.
- **Every club has its own way of playing** too -- its style, loosely after how it plays -- shown on the setup
  screen under its shape, and each side plays its own (they all used to play whatever you'd last picked, BALANCED
  unless you'd changed it):

  | Style | Clubs |
  |---|---|
  | CONTROL POSSESSION | Manchester City |
  | GEGENPRESS | Brighton, Liverpool |
  | WING PLAY | Brentford, Crystal Palace, Leeds United, Manchester United |
  | DIRECT | Chelsea, Everton, Hull City, Sunderland, Tottenham Hotspur |
  | COUNTER-ATTACK *(v204)* | Bournemouth, Coventry City, Fulham |
  | BALANCED | Arsenal, Aston Villa, Ipswich Town, Newcastle United, Nottingham Forest |

  (v205: as set on the Signature Players sheet. Till then Arsenal, Brighton and Ipswich Town kept the ball,
  Bournemouth and Newcastle pressed, Chelsea and Tottenham played on the wings, Brentford went direct, Aston Villa,
  Crystal Palace, Nottingham Forest and Sunderland counter-attacked and Coventry, Fulham and Hull were BALANCED.
  Manchester City play a 3-4-1 now, a 4-1-3 before.)

  Change your club's style or width (before kick-off or in the match) and the club keeps it, as it keeps a shape;
  set it back to the club's own and nothing's kept as a change.
- **The clubs, as set (v202).** Each club's shape, its way of playing and where each of its stars plays are set on the
  Signature Players sheet's Clubs page -- the Premier League's twenty and the Champions Cup's twelve -- and go into the
  game as the stars do. A star given a spot plays in it (one in a second position of his, or out of it, if that's
  where he's put); the rest are placed round him as before, as many in their own positions as can be, and the squad
  players are made for the shape. A side you'd kept with a club stays as you left it while the club's set the same
  way; once it's set another way, the side starts again from the new settings (one kept from before v202 is taken as
  kept under the settings v202 starts from). In a career, a club of the same name plays the same way -- the Premier
  League's under their career names (Arsenio as Arsenal, Mancunian City as Manchester City...; Fulham and Ipswich have
  none), the clubs from abroad as themselves -- its shape and style from a new career's start, and in a saved career
  as soon as it's loaded (till v202 a career club's style was drawn at random and its shape from that); and in a
  match its stars play in their spots. **(v205)** On the sheet's Teams page (its Clubs page till then) a club can
  also have a shape of its own without the ball, a width of its own and team instructions of its own, and they go in
  the same way, in an exhibition and a career. Without them it plays its style's: its style's block without the ball
  (an exhibition side went by whatever block the last match had left till v205) and its style's width (an exhibition
  side was BALANCED whatever its style; a career's played its style's already). Paris Eiffel defend in a 3-3-2, their
  forwards conserving, and play wide with the ball; Bohemia Munich play wide. A side you keep now keeps its width as
  it is; one kept from before with none is BALANCED, as it was.
- **TACTICS before kick-off.** Beside KICK OFF on the setup screen, TACTICS sets the match up and waits: its tactics
  screen comes up before kick-off -- your shapes with the ball and without it, width, style, every man's card and the
  team's instructions, the other side's to look at. ◀ CLUBS goes back to the setup screen, KICK OFF ▶ plays it, everyone
  in his spot in the shape you picked. A man off the bench dragged onto one in the team is a change of team there,
  not a sub: the other goes to the bench (and back again if you like), and all three subs are still yours. It's all
  kept with your club, as a change in the match is. KICK OFF on the setup screen still goes straight in.
- The squads are made up: fixed names, numbers and stats for each club, with stronger squads for
  clubs that finished higher last season. Every outfielder has a **playing style** (shown under his
  name, with a line about it in the TACTICS menu), and his stats are built around it (see
  [Playing styles](#playing-styles)). Line-up and stat changes you make in the match's TACTICS menu
  stay with that club for next time (and never touch the custom GRN / RED squads the labs use). A
  club kept from before styles gets its generated players back once, styled; its line-up stays.
- Your last setup is remembered.

## Trap Lab

**Football Classic (v217):** how near the way you flicked it a touch goes, and its weight, is the man's Ball control: at
the lab's 5.5, typically 5° off and a seventh heavy or light; set Ball control in ⚙ TUNE to feel a 10's or a 1's.

**Football Classic (v216):** a flicked touch goes on from where it met him, and he turns to go after it at his own
pace; one sent on behind him curls round him. It used to jump round to the side it was going, and him with it.

**Football Classic (v215):** a flicked touch pops up off his foot as it goes, about 8 px (0.4 m), and comes down as he
catches it up. After a flick, the stick held is yours: he goes where you push it.

**Football Classic (v214):** taken as they come, the touch is only as good as the man: at the lab's Ball control 5.5,
about a third PERFECT, half CLEAN and one in seven LOOSE on a 20 m/s ball (it was nearly every one PERFECT). A touch
that comes off him, he goes to get with the stick left alone, as in a match (the magnet works in the Trap Lab). A
flicked touch is pushed into space, about 2 m from him before he's on it again.

**Football Classic (v212):** TRAP LAB is back on the start menu, first of the labs, and takes the ball as a match does.
There's no press to time, so no timing meter and no guide: your first touch is your own (Ball control, Composure, the
moment), and a flick on SKILL as the ball comes, or just as it gets to you, sends it that way. Leave the stick alone
and you meet the ball; hold it and it's yours (v215: v212 to v214 you met it all the same). For every ball the result line gives the touch's grade, how much of its pace it
kept and which way it went; for a flicked one, which way you flicked against which way it went (the arrows as they look
on the screen) and whether your flick ended just after he'd taken it (off his foot); and how soon he's on it again.
The tally counts the grades, the balls that ran past, and the flicked touches with how far off they went on average.
The computer's man takes it with his own first touch, on a tally of his own. The chips are SERVE, PACE, LINE, NEXT,
TIME, RECEIVER and ▶ SERVE. ⚙ TUNE (in developer mode) holds the first touch's dials: Ball control, the directional
touch's push and (v217) its aim and weight at Ball control 1 and 10, the cone, the reach, the pace a touch keeps and the
computer's touch. The old timed press
is gone: its sweet spot, window, late tolerance and lockout, and the drag on TRAP, are off Settings. The rest of this
section is the original game's Trap Lab.

**TRAP LAB** on the start menu is a practice session for testing and tuning the first touch.
A ball machine serves at you (or at an AI receiver) and the lab shows, for every ball:

- a **timing meter**: the trap window drawn around the moment the ball reaches your reach ring
  (the dashed ring; the dotted one inside it is the gather radius)
  (perfect / clean / loose / heavy zones), where each of your presses landed, and dots for
  recent balls. With **GUIDE** on, a cursor shows the ball approaching in real time.
- a **result line**: the grade, how many ms early or late you were, pace in and out, which way
  the ball came off you and how far you were off its line, and how long it took to settle —
  or why it ran past (no press, pressed too early, locked out, pressed after it had gone). A
  directional touch (on a phone: press TRAP and drag) reads where you aimed and how far off it
  went, whether you dragged just after the touch, and how much turning it narrowed the window; an
  amber line on the pitch shows the aim under the white one for where it went.
- a **tally** of grades, balls that ran past, average error, and how many you settled.

The chips across the top set the serve. Each has a desktop shortcut:

| Chip | Key | What it does |
| --- | --- | --- |
| SERVE | `1`–`5` | Rolled, bouncing, thigh-high, chest-high, or a mix |
| PACE | `[` `]` | The ball's speed as it reaches you (the machine works out the launch) |
| LINE | `,` `.` | Shift the ball's line off you, to test the glancing bounce |
| NEXT | `Q` | Serve automatically, or only on cue |
| TIME | `Z` | 1×, ½× or ¼× speed |
| RECEIVER | `C` | You, or an AI teammate (kept on its own tally) |
| GUIDE | `G` | Show or hide the approach cursor |
| ▶ SERVE | `R` | Serve a ball now |
| ⚙ TUNE | `T` | The trap's dials, live: ball control, sweet spot, window, late tolerance, pace kept on a perfect / botched touch, bounce pop, re-press lockout, gather radius, the directional touch's push, aim error, turn difficulty, drag window and drag distance, AI timing error, AI reaction |
| clear | `X` | Reset the tally |

The tuned values are the game's settings, so they carry into matches. **EXIT LAB** (next to ☰)
goes back to the start menu.

## Pass Lab

**PASS LAB** (next to the Trap Lab on the start menu) puts you on a mark with the ball and a
teammate to pass to. Every pass is called in the result line: what you played (a pass, a lofted
pass, a through ball, a lofted through ball; Football Classic, v167: a pass or a through ball), its pace and how high it went, and then whether it
got there — the receiver's first touch and its grade, how soon it was under control — or that it
was cut out, or where it stopped instead. The tally counts passes received, by type, and the
receiver's touches. On the pitch you see your mark, where the receiver started (and their run),
and the ball's path, lofted ones drawn up in the air. Once the ball is on its way the receiver
reads and takes it exactly as in a match.

| Chip | Key | What it does |
| --- | --- | --- |
| DISTANCE | `1`–`4` | Short, medium, long or very long |
| WHERE | `,` `.` | Ahead, diagonally up or down, square up or down, or random |
| RECEIVER | `C` | Stands, or makes a run in behind (for through balls) |
| DEFENDER | `B` | None, one stood in the passing lane, or one marking the receiver |
| NEXT · TIME | `Q` · `Z` | A new ball after each pass or only on cue · 1×, ½×, ¼× |
| ▶ NEW BALL | `R` | Reset now |
| ⚙ TUNE | `T` | Passing, pass loft and pace, the double-tap window, the drag that makes a through ball, through-ball lead, lofted-pass hang time and check-up (Football Classic, v167: the cross's double-tap window, the keeper's long ball's hang time, a chip over a man's check-up), and the receiver's ball control, AI timing error and AI reaction |

## Shooting Lab

**SHOOTING LAB** puts you on a spot with the ball and their keeper in goal (who stays on the
line until you shoot). Every shot is called — goal, saved (and how), off the post, wide or over (and by
how much), or short — with its power and pace, how far from where you aimed it crossed the
line, and how far it bent. The goal panel in the corner keeps where your last shots crossed,
seen from where you shoot, with the spot you aimed at; the pitch shows the last shot's flight
and its shadow on the grass, so you can see the curl. Swipe shots on a phone are called as
swipes.

| Chip | Key | What it does |
| --- | --- | --- |
| FROM | `1`–`4` | Penalty spot, edge of the box, 25 yards, long range |
| ANGLE | `,` `.` | Centre, left, right, or random |
| KEEPER | `B` | On or off |
| NEXT · TIME | `Q` · `Z` | A new ball after each shot or only on cue · 1×, ½×, ¼× |
| ▶ NEW BALL | `R` | Reset now |
| ⚙ TUNE | `T` | Shot power, accuracy, curve and long shots; the swipe's curl, the flick for full power and the bend for full spin; the keeper's reflexes, reach, diving and handling |

In both labs your player uses the dials (not their own stats), so what you tune is what you
test, and like the Trap Lab the values are the game's settings.

## What's in the engine

- **9v9 match sim** (eight outfielders and a keeper a side, since v124: it was 8v8) with 3D ball physics (loft, curve/spin, bounce), offside, restarts, and possession-aware team
  phases, on a pitch marked like a real one -- penalty areas, six-yard boxes, penalty spots and arcs, the centre
  circle and the corners -- at nine-tenths of the men's size: they're 25 px to the metre, the pitch 22.5. It's
  99.75 m by 71.4 (2244.375 × 1606.5), a twentieth shorter than a full-length one and a twentieth wider than a usual
  one (v125: nine a side was cramped on the 99.75 by 68 before it): it was 2625 × 1700 at 25 px to the metre, then a
  tenth smaller every way (2362.5 × 1530), then a twentieth shorter goal to goal (2244.375 × 1530), then a twentieth
  wider (v125 made it full length too, 105 m, and v126 took that back: it spread the play out). What goes by the
  pitch shrinks with it: its markings, where the men wait in the box for a cross, where the keeper starts coming
  off his line (5 m outside his box) and how far out a cross can be struck from (24 m). What goes by the men
  doesn't: their size and pace, how far they'll shoot and pass from, and the goals, the men's size, so a little
  wider than real ones. The camera is as it was: it always shows the full width, the far touchline under the stand
  and the near one about nineteen-twentieths of the way down the screen (nine-tenths on the narrower pitch; the lawn
  past it below), the men, the ball and the
  goals as big as ever, and it follows play along the length. The far stand's middle -- its name, its boards -- is
  over the halfway line (it was drawn for the first pitch, and sat a little right of halfway).
  - **Smaller still was tried, and taken back.** A tenth smaller again every way (2126.25 × 1377 at 20.25 px to
    the metre, v55; 80 club pairings, each played on both pitches, every man on the computer, 6-minute matches):
    goals 2.56 a match → 3.02, shots 7.3 → 10.0, +0.46 goals a match pairing by pairing (95%: +0.01 to +0.99).
    Then a fifth shorter and a tenth narrower than that (93 1/3 m by 68 at 18.225, v56): 3.66 goals a match, but
    shots 17.2, most of the new ones from 20 m and more, and it played cramped. Then v55's, a twentieth shorter
    (v57). What was kept was v54's pitch with a twentieth off its length (not measured: too small a step to show in
    80 matches), until nine a side made it bigger again (v125).
- **v178: keepers punch, and free agents are what nobody wanted.** A keeper coming for a cross stands his read out
  before he goes (0.4 s at Reflexes 1, 0.26 at 10 -- he used to be off his line the instant it was struck), and
  catches only what comes straight to him, punching the rest: your cross to your nearest man, he came for 25 of 140
  and punched all 25 (v177: 26 of 120, all caught). How far he comes and how far he can punch it are as they were. Free
  agents are weaker -- eight under their leagues' mid-table, League 2's or League 1's: the middle man 43 where he was
  50, one in twenty 53 or more where it was 65 -- a man who'd walk into most sides in your league wants two weeks'
  wage to sign for every point over its mid-table less three, and nobody bids for a man you signed on a free while
  he's on that deal (deadline day included) unless you list him, he wants out or he's come on four points. See **He
  reads it first**, **Catch it or punch it** and **Free agents**.
- **v265: the tactics as in a match.** renderTactics draws .tacB1.tacMt: .tbMain (a tplBox) with .tbLeft (the .tpitch,
  tbMen with ptkShadows) and .tbRight holding one .mtPanel: the menus (seg, the three tbDrop, insBtn, .mtGap, .tbBest),
  .mtInsV (seg and insBtn over #cTacRight with the team's instructions) or .tacManV (tacMan: .tacBack data-tman="0"
  over #cTacRight with tbCard). tacticTap sets statViewRi and tacMan, and the same man again clears tacMan; the
  [data-tman] handler clears it. The #mtacOv rules are shared as #bpBody .tacMt; tacList, data-tlist, .tacTpl and the
  training bench are gone. benchSort(d,lu), called by ensureLineup after lineupFit, sorts lu.bench's first BENCH_N and
  the rest each by ovr, highest first, in place (stable). mgSquadTab has no mgSquadPitch (and .sqPitch is gone).
  mgFinanceOverview: .fnBooks holds .fnScroll.plPane (data-pl FN:finance/Overview) and a .plFade; plFoot counts
  .mgRow, .finRow and .mrLine. STAFF_WKS=6 for staffCands and youthCands; staffFee(d) (two weeks of a coach's wage at
  the league's level, to the thousand, 2000 at least); staffAnew(d,youth) charges it to ledg 'staff' (LDG_NAME
  'Finding coaches') and deals new men; mgStaffTab's .stfAnew (data-mg canew, data-y for the academy). fwSteps, fwPaint,
  #cpFirst and d.fw are gone. mgShowReport's YOUR PLAYERS: .mrStatsBox holds .mrScroll.plPane (sticky thead) and a
  .plFade, each body and total row .mrLine (no data-pages). The run: pressShow waits while MGUI.money is set, moneyShow no
  longer waits for the press, and MGUI.seq is result, players, gate/money, press, pile. At max-width 700px .tacMt's
  .tbLeft grows by 1.5 (not 1.85), so the card's name is whole; at max-height 400px .tacManV pads 4px and .tacBack is 26px.
  tbCard's ratingWhy lines sit at the foot of the head's middle column (grid-column 2 / -1), not in .cardEnd under the
  number, where they widened its column and squeezed the name; hidden at max-height 360px as before.
- **v293: the press, three questions, four answers.** PRESS_BANK is keyed by situation (40 keys, 84 questions, 337
  answers), each key a list of {q, a:[[text, fx, only?]]} wordings with {opp} {club} {s} {you} {them} {cup} {name}
  {age} {n} {next} {stage} {did} filled in. pressAsk(d,key,V,man) picks a wording other than last time's
  (d.pressLast[key]), keeps answers marked 'same' only after a win and 'more' only after a game not won, takes four, and
  points mor/pop at the man. pressMake asks the result (derby, playoff, cup pens, cup, upset at PRESS_UPSET 8 (was 5: a
  new career's side is 1 to 12 below every side in its league, so most of its wins were giant-killings), big, nil,
  plain), then the man (hurt, hat-trick, keeper, star, young, wantsOut, sad, captain, mom: rat[0]), then the first of
  winRun, lossRun, unbeaten, top/promo/playoffs, drop, nextDerby/nextCup/nextBig, window, next that isn't
  d.pressLastT. applyLoyalty keeps d.lstreak (defeats in a row) and d.unb (games unbeaten). Four answers fit the card's
  column as it was: at 667x375 the longest question and answers come to 315 px of 375.
- **v294: new fans less loyal; fans easier, loyalty harder.** FAN_START 0.5 (a new career's d.fans is FAN_USUAL[1]
  times it), LOY_NEW 35, LOY_ABROAD 20. fansTo(d,n) sets the fans and, when they rise, makes d.loy the average of the old
  fans at their loyalty and the new ones at LOY_NEW (2 decimals); falling fans leave it. fanWeek (1.5% of the way up,
  was 1%; the goal doubles every 10 presence points over PRES_USUAL, was 12), fanBump (a title 15%, a cup 8%, promotion
  40%: were 10, 5, 30) and the Player of the Month, Year and Golden Boot/Glove fans all go through fansTo. loySettle
  takes off LOY_ABROAD times fanAbroad(presence). applyLoyalty: a win +0.8, +1.2 at home (were +1, +1.5). Measured
  with the Fans Sim Sheet over 40 runs of a new career: fans about 6.6K after a season, 8.5K after three, 36K after six
  (29K before); loyalty's median about 60 by season 4 (74 before), 80 never reached without terraces or local men.
- **v295: the FUND SUMMARY, the game's own money.** finishCareerMatch adds tvAll (the game's TV bump and, for a league
  game, the week's broadcast money), partners (sponsorWk) and sponsors (commercialWk) to MGUI.money; a cup tie has none
  of those or wages. moneyShow's FUND SUMMARY lists gate, tvAll, prize, partners, sponsors and -wages (LDG_NAME's words,
  any that are 0 left out; v375: a card each), then one .mnRow.net.tot line, "After wages" (or "In all" with no wages), their sum in green
  or red with the loyalty change after its words. It no longer reads the week's books (d.wl, d.wlPrev) or the bank.
- **v296: normal loyalty 35, and above it a fight.** LOY0 35 (was 55), LOY_NEW 20 (was 35). loyFx(Y) puts loyalty on
  the old scale for what it does (35 -> 55, linear to 0 and to 100): fanShare, priceTop, priceElas, shirtSales' loyF and
  fanWeek's decline all read it, so the computer's clubs (fanShare(LOY0)) and a usual club's money are unchanged.
  loyGain(Y) = 1 - 0.75 x (Y-35)/65, 0 to 1 clamped: applyLoyalty sums the lifts (win, run, cheap seats, giant-killing)
  and the drops (defeat, dear seats) apart and adds lifts x loyGain(Y) and drops in full, after the 5% pull; loyBump
  scales a positive n the same and returns what it came to (the press answer's words show it; commFans shows the
  community's scaled figure, commDo bumps by c.fans). loySettle 25 + 20 x (14-pos)/13 (was 45), LOY0 before the first
  game. loyBand(Y) 30/45/70 for your own home crowd (crowdBand, the Ticket tile; crowdBandOf stays for the computer's
  fill). fanMigrate: a save without d.ly296 has d.loy mapped back through loyFx (55 -> 35, 80 -> 71.11), once; a save
  from before v281 starts at 35 and 13 a 100% over (20 to 70). Measured with the Fans Sim Sheet over 40 runs: a new
  career's loyalty about 27 after a season, 41 to 43 from season 4; with two terraces and four local men 44 to 48;
  a usual Premier Division side about 32; band 2 (45) reached by strong sides, band 3 never.
- **v297: the Fans and Team Mood sheets' changes; fans follow wins.** FAN_USUAL[3] 120,000, [4] 2,000,000; FAN_LOW
  {5200, 21000, 49000, 620000} and FAN_TOP {15700, 69000, 840000, 10000000}: aiFans(t,s) takes a computer club's fans
  from FAN_USUAL toward FAN_TOP (or FAN_LOW) by (s - MG_LEVEL[t])/6, clamped to 1, on a log scale, for aiFill (it was
  FAN_USUAL x 2^((s-level)/5)). FAN_UP 0.025 in fanWeek (was 0.015); FAN_WIN 1: mgPlayGame fanBumps a won game, after
  the loyalty and the derby, so the new fans come in at LOY_NEW; FAN_TITLE 10, FAN_CUP 8, FAN_PROMO 15 at the season's
  end (were 15, 8, 40). applyLoyalty: a win +0.3, +0.6 at home. morWeek: MOR_EXPECT 0.65 (was 0.55), MOR_MIN 1.2 (0.8),
  MOR_FORM 0.1 (0.15), MOR_OUT 2.5 (3.5), MOR_OUT_P 0.15 (0.25), MOR_SETTLE 4.5 (5.5; the talk that brings a man
  round uses it too); TM_DOWN 0.5 (0.6). The Fans sheet gains the rule "Fans from a win" (winF) in its engine.
- **v298: the Premier Division's strongest club.** FAN_TOP[4] 30,000,000 (was 10,000,000), from the Fans sheet. It only
  moves aiFans, so aiFill for a strong Premier Division computer club, whose ground was already full.
- **v299: BACK LINE TO; the overlap's numbers; MOR_FRUST.** A new TI_OPTS row dpush (ph 'atk', no need: every shape):
  deep/half/bal/high, TI_PUSH 0.40/0.50/0.60/0.70 x FW, pushOf(team); teamPlan's uCB clamp takes it (was FW*0.60), a
  centre-back told to PUSH UP goes to cap+0.04 with the ball deep (was 0.64) or min(0.5,cap), a wide CB min(0.55,cap-0.05).
  Default bal everywhere, so nothing moves unless it's set; tiClean keeps it in a save. OV_BUILD 38 and OV_FINAL 58 (m:
  ovU, were FW*0.42 and FW*0.65) and OV_LINE 1.5 (overlapY's least gap to the touchline, was 2.5 m), from the sheet's
  db doc coach/overlap; DEF OVERLAP's tips say the metres. morWeek: MOR_FRUST 1.65 (the hard-coded 1.1). Tests:
  classic-tactics and classic-wideins read the new row; classic-wideins checks the four ceilings with the ball 92 m up.
- **v300: far out of position.** POS_FAR (by archetype key, with base positions CB..STK, DEF/MID/ATT and GK; the three
  keeper types take GK's: every outfield spot). posFit returns 'far' when no spot of a 'CB/FB'-style fit is main or second
  and every one is in POS_FAR, else 'out' as before. FIT_PEN.far {offIQ:5, defIQ:5} (rateAt: -10; posPenOf in a match),
  FIT_FAR.far 0.3 (mapDefOrder and the computer's defending picks steer clear of it). fitCls ' far' (and for an outfield
  man in goal, was ' oop'), FIT_COL ' far' var(--bad), fitWhy 'far out of position'; .ptk.far, .tacB1 .ptk.far,
  .fitFar and .selRow.far in red. The transfer AI's "can he play there" check treats far like out. Tests:
  classic-tactics (fit strings with x for far, the keeper outfield and an outfielder in goal, red marks, IQ far below
  out, the computer's clubs 0% far), classic-roster and classic-midfield (the anchor far at AM).
- **v301: the triangle and after the run.** OVT (metres and seconds, from the overlap sheet's db and snapshots): laneW
  15.5, room 9, wAheadHold 15, wHigh 6, wLine 3, wInU 13, wInV 12, outBack 8, outIn 6, under 12, wideLine 5.7, runB 13,
  runF 19, runPast 4, byline 6.5, cmAhead 2, cmLane 21; holdT 3, dropBack 20, swapT 4, tuckIn 18, resetLine 45, cutDepth
  11, sprintStam 0.30, coverTo 8; stam and hold 0 (off). New jobs UNDERLAP, OUTLET, HOLDLINE (JOB_PRI 3) and SHORT (4);
  OV_RUNS. teamPlan: the trigger's hysteresis counts any OV_RUNS job, one man a flank; tri (a Map built before the wides
  loop, for each man in ovs with the ball on his flank: CM carrier inside/wide, wide carrier, or the man himself on it)
  sets f, the winger (first in the wides loop, near the box too) and the SHORT midfielder (after the inside loop, over
  PIVOT or INSIDE: inside, holds and the pivot, nearest the ball). S.ov (mkPlanState) holds {t0,last,side,h0,swap,mode,
  hu} per man on a run: modes hold (WIDTH at hu, wideLine in), swap (WIDTH at the winger's spot) and tuck (REST at uCB,
  tuckIn from the middle, after the defs loop); hold and swap sides join ovSide, so the winger stays INSIDE. Cleared with
  the ball behind resetLine or a plan gap over 2 s. Runs sprint 8 m or more short; q.ovAway (a time) for a DEF in S.ov
  10 m up from uCB. ovAwayNow (8 s); ovCoverFor (blockSpot, central MIDs: DM else nearest) returns the man's block spot,
  cleared within coverTo; the sprint call's recovering skips him under sprintStam; obCrossOpt null within cutDepth of
  the goal line. planSupport: OVERLAP/UNDERLAP/OUTLET (DEF) and SHORT 99, HOLDLINE +1.5. planRun: UNDERLAP runs as OVERLAP
  (kind 1.6, reach 600, own lane j.y, no overlapY swap), HOLDLINE kind 1.2 down the line. Tests: classic-wideins (the six
  snapshots as scenes; after the run: hold, back, swap, tuck, cover; OVERLAP or UNDERLAP in the old scenes).
- **v362: replays keep who was on, a slightly easier first touch, the ball kept in by the line, a soft cap on tickets, rested men.**
  - REPLAYS: rpAs(p) is who a man was ({team, side, r, pname, lookKey, num}), kept on p._rpAs and made afresh only when he
    changes (a sub overwrites the same object: applyEntry); held from a goal till its clip's cut (RP.pend), since a sub
    waiting comes on at the dead ball the goal makes. rpRec records it in place of the man himself.
  - DEAD_TOUCH=0.77 (receiveTouch: gather over it, not over 0.8; trapGrade's names unchanged, PERFECT still over 0.8).
  - THE LINE BY HIM: linesOf(x,y) the lines he's to mind (the goal lines only clear of the goal: byGoal), byLine within
    LINE_NEAR (90 px). SLOW_BALL (60 px/s): by a line, a ball under it is picked up like DEAD_BALL's 25, unless a one-touch
    or a flick is asked for. gather sets p.lineAt; for LINE_T (0.5 s), and on till he's sent at the line (0.3 of the stick)
    or the ball's in off it: lineBrake checks his run at it (stepOutfield), lineHold keeps carry's target LINE_IN (3 px)
    inside, lineSlow the ball's own speed at it. lineTouch, after strideTouch or trapTouch in receiveTouch: a CLEAN touch
    or one off a ball under LINE_SOFT (150 px/s) is trimmed to stop short of the line. All only with outsOn(); both sides'
    men alike; a flicked touch isn't trimmed.
  - Tests: classic-replaysubs (new, 5 checks), classic-linetouch (new, 7 checks: 216 balls by the lines, none out; the
    version before put 98 out).
  - TICKETS: SEAT_MOST (by tier, an ordinary seat), seatMost(d,id) = that x seatRate(d,id); payWill(price,most) = 1 to it,
    (most/price)^MOST_K past it, on seatPlan's want after the min with the fans there are, home and VIP sections (never the
    away's). goingRate stops at SEAT_MOST (only Division 2's moves: 38 -> 35); seatTop = min(rate x priceTop, seatMost x
    MOST_TOP), seatTopWhy its words. d.tk362: saved prices down to seatMost, once (mgMigrate).
  - RESTED: mgTireGame notes yours not hurt and under REST_YEL (0.85) as it kicks off; after it, p.wrs += what he missed x
    REST_OK (0.9), or all of it under REST_RED (0.65); morWeek adds it to his share when he's short of what he expects
    (never over it) and clears it; talkWeek skips a week short of half only by rest. A sub's or a man taken off's missing
    part counts too. The colours are condBar's.
- **v373: the treatment room.**
  - WHERE: p.inj = {k, d, z}; INJ_Z names a place at each of the four grades, injSay / injNm say it (an old save's, without
    z, by its grade alone; injAt gives it one, always the same). p.ws a weak spot once one's been made ('' none), else
    weakOf's by his seed and durability; p.lz the last place, p.bz where he's just back from.
  - THE RISK: injRisk = injBase (INJ_GAME, 0.0145, by durability and staff) x fitness x comeback (p.bx, INJ_BX 2.5) x age x
    weak spot (INJ_WEAK 1.75), + plRisk if he's playing on one, x STRAP_R (0.6). INJ_GAME was 0.017 and INJ_TRAIN 0.002
    (0.0017): a quarter of them have a weak spot now, and a season hurts as many: 352 computer men and 10 of yours over
    the same seasons before, 350 and 9 after.
    riskSteps gives the same sum a step at a time, rounded so the steps add up, for the next game's morning (condAt runs
    legDay over the days till it: the same as mgRest will).
  - WAYS: x.way on the injury, x.d always the days it takes resting; wayRate takes them off quicker; wayPass keeps the
    days so far and their risk (x.h, x.hb), so p.bx is what they come to. x.sp: a specialist's paid for. p.pl is the
    injury of a man who's playing, in place of p.inj, so all that asks "is he hurt" leaves him alone; plCap holds his legs.
  - EASING: ezNow reads the side and qpPlans; ezSet writes them (a planned sub with ez:1, auto at 60). A simulated game
    shares it by ezShare. physGame takes EZ_OFF days off p.injB, and what he misses goes to p.wrs, so it isn't held
    against you. p.rst is a man you rested, put back by physAfter; p.oq who took a hurt man's place.
  - THE STAFF: d.med, d.mcand; medRisk, medHeal, medBx, medTrain, condDay, medWear are where they count, yours only.
    Wages with the coaches' in the ledger.
  - THE WEEK: mgWeekStart runs physWeek after planWeek; p.lw 1 this week, 2 the week just done (injTraining), p.lwn light
    weeks since devTick last looked (o1Grow: a third of his three weeks' growth each).
  - PAGES: PH_TAB in renderBuildingBody (phTreat, phRisk, phStaff, phBuild), phDo for every tap (data-mg="ph"), MGUI.ph the
    man, post and candidate picked. mgPhysioBody is gone. A greyed button here is aria-disabled, not disabled: a tap on
    it says why. MOM_CAN.fine, scene 'clinic'.
  - Tests: manager-physio (new). manager-injury, -hub, -pages, -papers follow the tabs and the names.
- **v374: a swipe's line, and a tad less error.**
  - readSwipe: ux,uy, the way it's shot. |bow| up to SWIPE_BENT[0] (0.015): start to end, as before. From SWIPE_BENT[1]
    (0.03): swipeLead(pts,bow), the angle it set off at, off its first SWIPE_LEAD (0.22) of the way and the next, read back
    to the very start (0.6 of the turn between them) when that turn is the way it bows. Between the two, some of each. Spin
    is off the bow, as it was. Not toward their goal: that way under 0.25, or a bent one ending up behind where it began.
  - swipeCast(dx,dy): where that line meets their goal line as proj draws it, in posts (1 = just inside one, 99 = never).
    swipeAim(dx,dy,ex,ey) clamps it; ex,ey (start to end, a bent one) hold one bent back in from outside a post at the post.
    screenDirToPitch(dx,dy,y) alone was right only at the middle of the screen. sw.dir (swipeAcross) is given x now too.
  - MARKS.shotAcc 0.24, 0.465, 0.69, 0.875 (0.2129, 0.4444, 0.6759, 0.8611). POST_NEAR 1.05 (1.1), SWIPE_OVER 1.18 (1.15),
    SWIPE_WIDE 0.65 (0.7). Long shots, the keeper and volleys are as they were.
  - Tests: classic-swipecurl (new, by touch too). classic-saves and classic-perks to the new numbers.
- **v376: the hub's cards, the table and the brackets, the cups' draws.**
  - renderHub fills #careerHub: .chTop, #chNextB (hubGame: hubNext's game; a tap is brOpen on the one it's in), .chFoot (the
    papers and #chBottom, whose words hubBtnFit shortens to data-s when they'd go under 14 px) and #chCampus, a 3 by 3 grid of
    .bldg cards. hubMarks(d) says what's waiting on each: a card's .bBadge has data-k '!' or 'lock' and its title the words.
    The week's text (#chPhase) has data-long, data-short and data-tiny and takes the longest that fits. CAMPUS.scene, the
    decorations' code and #chWarn are out; CAMPUS.preview and .stadium still draw the pages' pictures and dayScene.
  - #brPane, over the hub under its bar: brOpen(tab, play), brClose, brAct (x, again, skip, tab), brPaint, and brView, which
    draws a bracket, a round's ties, the groups or a table. Everything is drawn finished; the movement is CSS animations
    with their own delays on top of it, so SKIP, the end and reduced motion are the same picture. BRV is its state.
  - nightSet (from mgPlayGame) puts the round in d.night: {k: lt, po or a cup's key, s, t, md or r, leg, g, seen}. nightShow, in
    renderHub's run after the report, the money and the press and before the papers, opens it once. window.__nightOff stops
    it opening by itself; the harness sets it for career tests unless open({nights: true}).
  - CUP_CAL has [cup, round, game]. clRound, cupDraw and cupNext keep the bracket: from cupBk[key] a round's ties are the last
    one's winners two by two in order. d.cup.cl.ko[i].l1 is the first games, sides swapped, in the ties' order (weeks CL_ONE);
    tieOf(tie, first) adds them up: {s, t, w, how: '' | 'away' | 'pens', aw}. cupPay once a round, when it's settled.
  - m376, in mgMigrate: DECO_COST's prices back into the budget with one line in the news, d.deco and d.store gone; cupCarry(d)
    puts an old save's rounds into bracket order and makes a quarter-final or semi-final that hasn't started two games.
  - Tests: manager-cups and manager-nights (new). manager-hub rewritten; classic-ui, manager-career, -pages, -papers, -board,
    -deadline, -economy, -fulltime, -injury, -later, -morale, -select, -squad, -stands and -week go by the new hub.
- **v402: the ground is built over weeks, drawn from the air; more sponsors calling.**
  - Jobs: `S.work` (S = `stadOf(d)`) holds {k: 'part' | 'terr' | 'lvl', id | st | lv, from, to} in days. `partWks(p)`, `WK_PT` and `WK_LV` are the weeks,
    `workAdd` starts one (the money goes then), `workDay(d)`, at both ends of `mgDay`, finishes those that are due: the seats, the news, and an entry
    in `d.bltQ` {w, was, now, seats}. (`d.built` was taken: saves from before the clubhouse keep their buildings in it, see mgMigrate.) `mgRunOn`
    stops for one that's finished. `partBlock` and `stadBlock` say why not: one job a stand (ad boards aside), nothing but ads while the ground's rebuilt.
    A test that builds wants `for(const w of S.work) w.to = 0; workDay(d);` after each job.
  - The picture: `AIR` draws the ground a dot at a time; `laGroundPic(d, key, line)` puts it in `.gdAir` with a button `.gdS.at<id>` for each stand
    there is or can be (`i.wk` a job's weeks, `i.buy` a price). `airFit(w, h, lvl)` picks whole dots that fit, a level at a time on small screens.
  - The cards: `laGroundCard` (`swCard('gd')`, this level and the next) and `laStandCard` (`swCard('gs')`, the stand, then a `partFace` each). `jobFace` is a
    job's page: how big, the time, the cost, the button or the bar.
  - The opening: `#builtModal`, `builtShow(d)` in renderHub's run after the captains, `builtOpen(d, b)`. `window.__momOff` keeps it away in tests.
  - Sponsors: `SP_RIVAL` and `SP_STAY` in `spOffers`, the longest waiting first. `spFresh(d)` counts what the badge and the hub's mark count: offers for empty
    places, and rivals' not looked at yet (`o.seen`). `spSign(d, id, 'b3')` gives the new firm the fourth board deal's place. With every place let the shirt and the
    boards each have someone waiting in about 19 weeks of 20.
  - Tests: manager-stands rewritten for the page; manager-career, -money, -pages, -tickets and classic-ui go by the new rules.
- **v401: the Squad rebuilt; roles, bonuses and captains; Training's cards turn.**
  - Roles (beside `ROLE_N`): `p.sqr` {k, w, n, s, h}. `roleOwn(d, p)` is his own idea, 0 to 3, from how many of the others are better than he
    reckons he is (ambition lifts it, a team player's trait drops it; a keeper counts only keepers): three key men or so, five regulars, the rest under.
    `roleOf` gives the role (his own idea till you set one), `roleFret` the weekly cost of one under it, `rolePlays` what he has played of his
    last four weeks with a game he was fit for, `ROLE_MIN` what each expects, `ROLE_BREAK` what four weeks short costs, `roleBlock` a man he
    can't stand ahead of him. In `morWeek` more than he expects lifts him a little, capped. A test that benches a man for weeks should clear `p.sqr` between.
  - Mood, four to six seasons a side, same nine every week and nobody looked after: the squad ends about where v400's did (men under 4.0 on 22%
    of man-weeks on both), the men who play a little happier, the fringe a little less.
  - Captains: `capProg`, `capFree`, `capHit(d, vice)`, `CAP_FOE`, `capsClash`; pop-up `#capModal` (`capOpen`, `capShow`, once a season
    by `d.capQ`; `window.__momOff` keeps it away in tests). Bonuses: `BONUS`, `bonusOdds`, `d.bon`, `bonusDay`, and the moments `heard` and `press`.
    `TEAM_X` and `teamCost` price meals and win bonuses. FOCUS is gone for the squad (`p.fo` is dropped).
  - Pages: `m7Room` (`swCard('sqR')`), `m7Man` (`swCard('sqM')`), `m7Big`, `tkChip` and `tkDay` for the talks. Cards over a decision: `popCard`, `popMan`,
    `popStaff` in `#cardPop`. Page CSS is written for `:is(#bpBody,.bpX)`, so a pop-up with the class bpX gets the same looks.
  - Training: `trFaces(d, c, mine)` is a coach's three pages; `swCard` keys trC, trH, trP, trO, trM and trR.
- **v400: scouting rebuilt; men picked out for the match; soft shots; the chop.**
  - Rules: "SCOUTING (v400)" holds them. `d.sc.men` are player scouts (`scMax` by level), `d.sc.op` the opponent scout; `scMake` and
    `scMakeOp` make them, `scCands(d, op)` the names on offer, `scHire(d, id, out)` takes one and lets `out` go. `scDays` is how long a
    look takes by rating. m400 carries an old save over: trips, regions and the game plan (`scPlan*`) are gone.
  - `scSaw(d)` is what's known of the next opponent: {N, X, K, dan, weak, ov, side}. `oppMen` and `oppTab` draw it for both pages.
    Their first men across (x under 36) stand on OUR LEFT.
  - Picks: `d.sc.nx` has tgt, wat, dbl, mrk. `eyeFor(d, g)` hands them to the match as `EYE_NEXT`, which `eyeReset` turns into `EYE`.
    `eyeJobs(team, c, engager)` gives the jobs each step: `two` closes the doubled man with the engager, `sh` shades him before it comes
    (the next nearest when one is there by the shape already), `on` marks. With nobody picked none of it runs. `drawEye` draws the
    icons; `eyeOff(si)` clears a man who's been taken off.
  - `eyeRowHtml`, `eyePopHtml` and `eyeSet(live, d, k, id)` are the Gameplan's two labels and the pop-up, before and during a game.
  - The career's drag handler leaves `.opMan` alone: it used to swallow the tap on one of their men.
  - Shots: `MARKS.shotPower` [710, 755, 800, 900] and `MARKS.shotAcc` [0.34, 0.53, 0.69, 0.875] at 1, 4, 7 and 10; only the two low
    ends moved. Clear on goal from the middle against a good keeper, a 2 scores about 25% (was 13%), a 5 about 51% (33%), a 9 about the same.
  - Right-hand cards that turn: `swCard(k, F)`, F = [[name, html], ...], the face in `MGUI.sw[k]`; a swipe or a tap on the head turns it.
  - Tests: manager-marks (new); manager-scouting rewritten; manager-them, -story, -market, -career and classic-saves go by the new rules.
- **v399: Austin's first list: stands, scouting on the Gameplan, the league's three pages, half time, buildings.**
  - Stands: `HIGH_AT`, `TIER2`, `ROOF2` and `TOP2` are what the ends and the far strip both go by, so a tier is the same height all
    round; the strips from `tools/sprites/make_pitch_art.py` and `tools/clips/make_stand_layers.py` are redrawn to match.
  - `#brPane` is the league's pane: `brTabs` gives lt (table), fx (fixtures), st (stats), then the playoffs once drawn and the cups
    you're in. `lgPage` draws the three, `lgGames` lists your season's games, `lgStat` a division's leaders. `BRV.div` is the division
    looked at. The hub's card opens it with brOpen('lt'); the old FIXTURES building and its tabs are gone.
  - Their side: `oppLv(d)` is how well you know them (0 to 3, `d.sc.nx.lv`, set by the scout who went when his report's in), `oppRt` a
    rating as rough as that, steady for a man and a game. `oppTab` is the career's tab (curTab.plan 'Scouting'), `oppMatch` the
    match's (MT.view 'them'); `oppHtml` draws both. renderMatchTac leaves `#mtTeams` empty in a career's match.
  - Half time: `ftStart(true)` holds the match for `HT_HOLD` seconds (halfBreak opens the card).
  - Buildings: `medLv(d, k)` is how good the man in a post is, as levels; what MED gave for the building's level goes by it. `FAC` has
    the Academy's rooms, each bought (facHas, facBuild); `m399` in mgMigrate gives an old save the ones its level had. `LV_OPEN` has
    the lines each level's page shows.
  - The match's drag: `shCmpHtml` and `shCmpAt` are the box with both ratings, the career's and the match's. `QP_NEW` is what a new
    quick sub starts with. mgSelectTab, the Selection tab of v158 to v310, is gone.
  - Tests: manager-league and manager-them (new); classic-moves, -fulltime, -qsubs and -ui, and manager-academy, -care, -career, -cups,
    -economy, -ends, -explain, -firstweek, -fulltime, -locked, -match, -menu, -pages, -stats, -story and -year go by it.
- **v398: five heads, flags by loyalty, whole boards by the corners.** Only how things look has changed.
  - Heads: `assets/sprites/artist/` has head4_ and head5_ (walk and run sheets). `HEADS` in add_artist_moves.py has all five;
    `NEAR_BLACK` takes head five's few dots a shade off black as the outline they're part of. make_keeper_moves.py draws them on the
    keepers as it did the others (`keeper_moves_four.png`, `_five.png`). `makeLook` still draws the first pick from his seed among the
    first three; then a draw of its own (`head|` and his seed) gives a fifth of the men head four and a fifth head five, so the rest
    keep the one they had.
  - Flags: a ground has `loy` (groundOfYours: loyOf; another club's: `clubLoy`, 25 at the foot of its table to 45 at the top, 35 till
    it has played, and abroad; none given, 35). `flagShare` is what share of the places for a flag have one: none at 8 or less, 29% at
    35, all at 100. A place's turn goes up by `GOLD` from the last one's, so any share of them is spread evenly along the row, and a
    larger share has all of a smaller one's. The far stand's places are `FLAG_GAP` apart (namePanel); the grand stadium's top and
    bottom tiers have theirs from the usual loyalty up (`FLAG_MORE`). The ends' (endsSet) are in every third row of a terrace, every
    other row of open seats, and the front two rows of a covered stand, where the roof doesn't hide them.
  - `bendIn` is how far along the far side a filled corner's bend starts: boardsAt had it for a career's boards, and the game's own
    boards (composeFor) and the flags keep clear of it too.
  - Tests: classic-sprites (five heads, the keepers' too), manager-ends (the flags at seven loyalties at each kind of ground).
- **v397: calmer terraces, and a tall grand stadium.** Only how they look has changed.
  - `HORIZON`, the far touchline's place down the screen, is a `let` now: 100, or `HIGH_AT` (144) at a ground whose far strip is taller
    than the others'. `sight()`, first thing in PITCH's compose, sets it and what's worked out from it (`DY`, the grass's `rows`, the
    ends' `SHEETS`). proj, screenDirToPitch and the rest read it as they go, so a swipe or a pass goes where it's drawn. The near side
    (`NEAR_Y`) and the men's sizes don't move.
  - `PITCH_ART_META.lift` is how many rows more a level's strip has over the top of the usual 43: 29 at level 5. The boards, the track
    and the wall are still the strip's last rows, so everything there counts from `cfg.lift` rows down; `picture`, `dress`, `boardsTurn`
    and `draw` take it into account.
  - The far side: `level5` in `tools/sprites/make_pitch_art.py` (its tiers' rows are the constants over it) and `tier_into` in
    `tools/clips/make_stand_layers.py`, with two smaller supporters for the middle tier and the upper (`SMALL`).
  - The ends: `TIER5` in endModel is the same three tiers, a row there meeting the row it is over here round the bend. A supporter up
    there is drawn at `sc` of his size. A terrace is fifteen rows at that level, nine elsewhere; each step is 18 high, not 15, for more
    of their shirts to show.
  - `TERRACE_ART` again (`tools/sprites/make_terrace_art.py`): a head and a chest each, arms down, and four plain flags. The flags go
    every third row, one to so many along it, in place of one man in nineteen, so no two are ever together.
  - A frame at a grand stadium's end takes about 1 to 2 ms more, and setting one about 25 ms more, once a match.
  - Tests: manager-ends has the tiers, the height, where the pitch starts, a swipe there, and the flags; classic-pitch the taller strip.
- **v396: whose ground it is, and the wall.** Only how a ground looks has changed: its parts, its seats and its money are as they were.
  - `clubLook(c, yours)` gives {main, trim, name, back, mow, roof}: the club's shirt colours, and a view (`LOOK_BACK`), a cut of grass
    (`LOOK_MOW`) and a roof (`LOOK_ROOF`) picked by its name, so they're the same every time. Given yours, it never picks your view,
    cut or roof, and changes its two colours round if the first is too like yours. groundOfYours and groundOfClub carry it as
    `look`; setTeamsFromClubs uses your side's. A ground with no look is drawn as before, tan and grey (the labs).
  - `lookOf` turns a look into the inks a ground's drawn in. `dress` repaints the far strip: seats and walls by what they were, and
    shirts by the fan map (its blue channel marks them now, dark to light: `tools/clips/make_stand_layers.py`). PITCH_ART_SIDE has two
    more rows for the same in the supporters at the ends. `namePanel` puts up the name, the shields, the plates and the flags.
  - `backdrop` draws what's behind (`SCENES`, the last two kept); `cutGrass` the mowing (`MOWS`), only when it changes.
  - A terrace at level 3 on is a `bank` in endModel: nine rows, 20 deep and 15 high each (18 since v397), under a roof of its own, and round a filled
    corner it comes down to the far stand's height (`zf`). endsSet fills it from behind the goal out. Its people and flags are
    `TERRACE_ART`, made by `tools/sprites/make_terrace_art.py`; clubArt puts a club's colours on them.
  - PITCH.picture, the Stadium page's, puts the match's ground back as it was.
  - A frame takes what it took. Setting a ground takes about 20 ms more, once a match.
  - Tests: manager-ends has every club's look against yours, the colours at each level, the seven views and cuts, and the wall.
- **v395: the corners.**
  - An end with `cor` runs along s: the goal line's y down to CY, then a quarter circle of CR (190) about (CX, CY) for its front
    wall, and wider for each row back, to the far stand. atS(side, u, s) is the place on the pitch, turnOf(s) how far round it's
    gone (0 to 1). bendOf(E, u) keeps, for the camera where it is, which s is at each column, so face() can fill it a column at
    a time like the straight; seamAt(side) is the column where the bend meets the far strip.
  - downAt gives the row on the screen. The far strip is drawn in whole dots, so it's a little bigger or smaller than its true
    size on some screens: round the bend the heights and the wall's foot go over to the strip's own (FARK, FARY), and a face can
    bring its own heights at the far end ([u, z, u, z, colour, far z, far z]).
  - draw() cuts the far strip at the seams, with strip 0 (sky and trees, no stand) beyond them. The far boards keep clear.
  - Rows past the fourth stop where the bend starts: they'd stand up over the corner's roof. (v396: a terrace's go all the way round.)
  - PITCH_ART_SIDE has a second row, the same 64 people facing you, for the seats past half way round.
  - 4c starts a whole number of planks further out than 4 does, so the middle of the stand is the same picture either way.
  - Tests: manager-ends has the bend, the wall's run to the far stand, nobody over the roof, the boards, and an open corner.
- **v394: the keepers from the artist's men.** `KEEPER_ART` (a picture a head) and `KEEPER_AT` (by head and drawing, [x, y, w, h, ox, oy]:
  where it is in the picture, and its corner from the ground between his feet) take the place of KEEPER_SHEET and its palette. Made by
  `tools/sprites/make_keeper_moves.py`: see **Sprites**.
  - `pickKeeper(kp)` gives [drawing, turned over, dots up, his shadow's dots up]. All are drawn facing right and turned over for the
    left. It keeps its own notes on him (`kp._an`: when a dive began, when he went down, when he got the ball), and gkLaunch and gkShort
    leave how he let it go (`kp._off`). Both are for his drawing alone: nothing he does goes by them.
  - A dive goes up as far as it takes for his gloves to meet the ball where it'll be (`DIVE_AT`, `diveUp`), and so does a jump at a
    cross. The shadow's wider under him off his feet or down (`keeperLow`), and the marks over his head go up with him (`keeperTop`).
  - `gkBake` puts his colours on with the same swaps as a field man's. The gloves, the badge and the ball are colours nothing swaps.
  - Tests: classic-sprites (every drawing there, on each head; the run and the walk against the field men's, dot by dot; none asked for
    that isn't there), classic-saves (the drawings as he goes down big).
- **v393: a swipe doesn't charge.** `readSwipe` takes the charge from the flick's quickest 70 ms and the swipePow dial, exactly as
  before v388; v388's winding up during a swipe (swipeWind, swipeTime, swipeOff) is gone. `shotFill` stays, for SHOOT.
  - Tests: classic-swipepower (was classic-swipecharge).
- **v392: the stars' numbers in tenths.** STARS' v is the game's own 1 to 10 now, in tenths, as the sheet's docs (sc 10) have it;
  starStats only clamps (it halved the sheet's 1 to 20 before). A new v is a new starSig, so mgStarSync brings every saved
  career's stars up to date once. STAR_V369 is gone: its marks were for numbers nobody has now.
  ovrTop(p) is what a rating's cut to when it's worked out again (an injury, a new style, an old save): 99 for a star, 97 for
  anyone else. potRange stops at 99, and rangeShownOf shows one number when both ends of a star's range show the same.
- **v391: the leagues' ratings.** MG_LEVEL is {1: 57, 2: 64.6, 3: 70.4, 4: 76.8} (57, 65, 73 and 81 before), an ordinary man's most
  OVR_MAX 83 (88 shown; rateMax). MG_TOP is how many men a division has who are too good for it, and how good (mgTopMen). MG_BAND
  is how many over a rating it keeps: each summer mgMoveUp sends the rest, the best first, up a division, each in the place of
  the weakest man of his position there, who comes down. Nobody you've bid for or your scouts have found goes.
  - The Premier Division has nobody coming up from below, and in ten seasons its men slipped three or four points. So each summer
    mgKeepTop brings its clubs' best nines back to MG_TOP9 (77.4, as a career begins): one club after another signs a man for
    the weakest of its nine till that's made up. Over ten seasons its middle man is 81 at the start and 81 at the end.
  - A man's ceilings never rate more than his most (capCeil in devCeil and rateMine). What an unscouted man would ask is read back
    from his wage on this scale (payB, the other way about from payR). And a man playing in your division already isn't
    "dropping" to it, however good he is (mgWontCome): each division has a few too good for it.
  - Money goes by payR(rating), the old scale's rating of a man of the same standing, so a wage or a worth is what it was.
  - `d.m391`, in mgMigrate: rate391 puts an old career's men on the new scale (rateNow), stats and all, with one line in the
    news. Perks they have, they keep. PAY_WAS holds the old scale while the older migrations run.
- **v391: a man of his own.** ownShape(...) deals a man his leans from LEAN (each a stat up with the ones that go with it, and
  the ones that pay for it down), a little on every stat (OWN_SD), and now and then one strength or weak spot (OWN_ODD), kept
  in OWN_LO and OWN_HI by how much the stat matters to his playstyle; ownSane keeps pairs from drifting apart (long and short
  passing, speed and acceleration, ...). madeTo then lifts or lowers the lot to his rating. From his seed, so always the same man.
- **v391: the rating shown.** ovrShown(r, top): past OVR_MAX, 87.6 + 12 (1 - e^(-(n - 83)/17)), OVR_TOP2 98 at the most; TOP_MEN
  (petita, star) keep the straight stretch, up to 99. topMan(p) says who. The Signature Players sheet reckons it the same way.
- **v391: Joga Bonito.** PERKS.joga {sell 20, reach 7, hold 0.2, boost 1.5, secs 1.5, over}: skillSells takes his reach, adds the
  chance and holds the man fooled longer; as a move ends skillStep sets p.jogaT, and perkTick adds the boost till then.
  - Tests: classic-perks has it. manager-economy goes by payR, classic-stats by the new levels, classic-roster by the wider
    spread. classic-copies has a side kept from before dealt afresh, and classic-shots brings its own keeper for the crosses.
- **v390: the ends and the corners.**
  - A match's ground (groundOfYours(d, m), groundOfClub(c)) goes through groundParts(G, S, pairs, fill): from the parts it has
    (partHas), `ext` (N1x or N2x), `cor` {NW, NE}, `ends` {W, E}, each {lv, up, terr, boards, boards2, fill, corner}, and
    `far`, `far2`, the boards along the far side. `lv` is a bleacher (2), a green roof (3), covered (4) or the bowl (5). An
    end that isn't built has no entry, and its boards go to the far side. g.boards is still every board the ground has.
  - standFills(d, m) gives a stand's share of seats sold by its id: N, S, E, W, C (the corners), or B's for all of them under
    the Park.
  - PITCH draws an end from faces: [u, z, u, z, colour], u back from its front wall and z up, run along the goal line in the
    pitch's own perspective (endModel, face). What's behind its supporters goes in the ground's picture (or on `ebuf`, over the
    far stand), what's in front of them (wall, rails, posts, roof, boards) on `kbuf` with the goal's back, and the supporters
    (PITCH_ART_SIDE, 64 of them turned to the pitch) are laid between. endsSet() seats them once a ground.
  - A filled corner ran the end on to EFAR, row by row onto the far stand's rows, till v395 (see it). farIm picks the far strip: 1, 1x, 2, 2x, 3,
    4 (stops at the corner flags), 4c (runs on past both; half of it for one corner), 5. make_pitch_art.py draws them all.
  - It takes about a millisecond more with an end in view.
  - Tests: manager-ends (new). manager-boards goes by where the boards stand.
- **v390: the SUBS chip.** WebKit gives a button that's a flex box its own idea of its width: #qsBtn is 72 px and its well 26,
  set outright. #rDir is gone, with what painted it.
- **v390: the step-over's way out.** `sk.o` is half way, on the screen, between his way and the second stroke's, put on the pitch
  and kept within OVER_OUT degrees. The view's flat: 64 degrees on the grass is about 32 across the screen. A `diag` move's `lean`
  back over the ball never takes him further round than its `way`: skillStep turns what's over into a push along it. (17 px of
  slide on top of his run had him going 85 degrees round on the grass when he pointed 75; classic-fivestars had looked at
  where he pointed as he came out, and now goes by the path he took.)
- **v389: the six, and the step-over.** `readSkill` gives `circle` a `twice` (RS_TWICE of turning), and a new kind, `loop`
  (`readLoop`: a stroke that crosses itself and goes on past both ways; looked for before the S). `skillFor` turns them into
  dspin, hocus and tornado; bhnut is a stroke back with `skillManAt` finding a man there; rabona comes from `fakeShot`, a stroke
  back with SHOOT held. `skillG.up` (`ballUpNow` as the thumb goes down) says it was begun with the ball up, so the tornado and
  the seal dribble count though it's landed: he pops it up again himself.
  - SKILL_PATH has more in it: `under` (from when to when the ball's kept behind his feet on the screen, by its y, so the draw
    order and the replays need nothing new), `roll` (the ball at the foot he's facing it with, all the way round), `hop`, `air`. A move
    with a `5` after its name is a five-star man's own (stepover5, sstep5).
  - A step-over's way out is `sk.o`, from `skillOut` (see v390).
  - THE SEAL DRIBBLE is `sealStep`, not a table: the stick steers (the computer's by `sk.d`), SEAL_PACE of his running pace,
    SEAL_TIRE of stamina a second, SEAL_BUMP seconds of a man on him before it's off his head, by their strengths.
  - Tests: classic-fivestars (new); classic-moves, -drawn, -skill and -ui to thirty-four moves. The clips are recorded again.
- **v388: SHOOT held past a full charge.** `shotHoldPace` is his pace with SHOOT held: SHOT_HOLD of it till SHOT_PLANT[0] seconds in, then
  smoothly down to none over SHOT_PLANT[1]. `skillSprinting(p,true)` goes by the sprint more than his pace, and a sprint fake shot
  starts from SHOT_HOLD undone or 0.85 of his sprint, whichever's more, so one begun as SHOOT slows him is still the sprint one.
  (A swipe charged as SHOOT does from here till v393.)
  - Tests: classic-newmoves (SHOOT held on), classic-moves and classic-skill to the new stars.
- **v387: selling a man, and thirteen moves off a table.** `skillSells` scores a move on each man near him: SOLD_AT, SOLD_LV by his
  level (Dribbling twice, Ball control, Agility), SOLD_EDGE by `skillEdge`, SOLD_MOVE by the stars the move needs, SOLD_STAR by
  those he has over, and SOLD_LUCK either way. At 1 or more the man's `soldT` runs to the move's end and SOLD_AFTER past it (a
  nutmeg SOLD_LEGS more); under it, a part of the move. While it runs he steers at where the ball was (the computer's), and can't
  win it in contactTackles, going to ground, or off the ball knocked on out of the move. Yours is never held: he just can't win it.
  - `BURST`: the least of his running pace a move leaves him at, by `sk.q` (his Dribbling, 0 at 1 and 1 at 10).
  - `SKILL_PATH` is the new moves' table: time, pace, way, facing, lean, ball and pose through the move, each side by `sk.s`,
    played by one branch of `skillStep` through `pathAt`. SKILL_SPRINT says which are done at a sprint.
  - Reading: `readSkill` counts bends (three or more is `ess3`). `skillFor`: ahead then back is a chop, ahead then side a McGeady
    spin, out and back a step-over; SK_HEEL (165 degrees) is how straight back and ahead a heel to heel is. `skillManAt` finds a
    nutmeg's man by where he is on the screen, within NUT_R and 18 degrees of the stroke.
  - The fake shot: `fakeReady`, `fakeShot`. SHOOT let go before the stroke's done waits for it. Held, SHOOT slows him to
    SHOT_HOLD of his pace, so a sprint is judged by that, and he has the pace back. Near their goal a fooled man may slide in to
    block it (FAKE_SLIDE).
  - Measured, two computer sides for 80 minutes each way: moves that kept the ball 45% to 69%, past his man 22% to 61%; goals per
    ten minutes 3.6 and 3.4. 1,500 drawings of each as a thumb makes them: every one of the new ones 99% or better.
  - Tests: classic-newmoves (new); classic-moves, -drawn and -skill know the new moves. The clips are recorded again, 28 of them.
- **v386: reading a drawing.** `evenPath` lays the line out as RS_N (40) points evenly along it, smoothed. `readSkill` finds the
  corner where straight lines there and on to the end turn the most: when that's RS_CORNER (0.7) of all the drawing turns it's
  a corner (`el`, `vee`), and otherwise a turn of RS_ROUND (2.8 rad) or more is a `circle`, closed or not. `hook` is gone. In
  `skillFor`, back then ahead is the rainbow only with the ball loose off his back pop; on the grass the corner, and how far
  ahead the second stroke goes (SK_VEE, SK_VLEAN), say V drag or drag turn, and SK_VSIDE keeps a croqueta that leans back.
  On 1,500 drawings of each as a thumb makes them, right: circles 56% to 100%, Vs 19% to 90%, drag turns 69% to 99%,
  croquetas 68% to 100%, the S 93% to 98%, straight strokes 100% as before.
  - Tests: classic-drawn (new), those drawings and real circles and Vs drawn on SKILL on a phone; classic-moves (arc200, vWide,
    vRound; backAhead a V drag on the grass and a rainbow off the back pop).
- **v385: the computer's nine by position.** `cwSpots(form)` is a shape's eight spots, `cwFit` how a man fits one, `cwWorth` what
  he's worth there; `cwLine(M, Q, {must, pins, any, raw})` finds the best eight men for the eight spots together (every set of
  spots tried once, by bits), nobody out of place unless nobody else can play there. `mgPickEight(L, ctx, d, club)` picks for
  the club's shape and gives the men in its spots' order; without a club, still the eight best. `mgNineOf` is a club's nine on
  paper and `mgRegulars(c)` the same kept: ratings, loans, asking prices and `mgAiTrades` go by it. `cwWeak(c)` is its weakest
  spot, `cwGap(c)` one nobody plays in, which `mgRefill` fills first. `mgEight` is only your own squad's now.
  - Tests: manager-week picks for every club; manager-board, -deadline and -events go by mgRegulars.
- **v384: Scouting and the Academy.** `d.sc` = {men, cand, finds, log, nx}, `d.ac` = {int, lg, aim, dn}, a lad's plan in `p.fo`,
  `p.ment`, `p.yw`, `p.yl`, `p.xp`, `p.mor`, and `d.grads`, `d.ast`; each part's note says what its fields are. `m384` brings an
  old save over: a scout for each level its building has, its graduates from the men who came up.
  - A scout's job is a trip, a check or a watch (`scSend`, `scCheck`, `scNx`); `scDay` moves them a day on, `scBack` brings a
    trip's men home, `scLearn` fills a find's four numbers `k` (stats, potential, character, body, 0 to 3), `scEst` is what he
    makes of a rating and how far out he could be. `scTell` puts it in `d.kn`, so `knOf` is still the one thing the pages ask.
  - The plan for a game: `scPlanPlay` changes both nines' stats before kick-off; `scLift` is what it's worth in rating points in
    a simulated one (SC_PLAN). A report on the spot, and a whole league's position at a time, are gone: `mgScout` is a check.
  - The academy: `yCtx` says what a lad trains on and how much he plays by his week, `yRate` puts a copy of him through six ticks
    of it, `yReady` is how near your bench he is; `acIntake` / `acDone` / `acSettle` the intake day; `acLeague` / `acRound` /
    `acPlay` the youth team's ten rounds; `gradUp`, `gradSee`, `gradSold`, `gradOut` the graduates; `sonPay` a cut kept.
  - Two moments at training more: `rival` (another club watching a find) and `big` (a bigger club after a lad).
  - Pages: `scScouts`, `scFindsTab`, `scNext`; `acLads`, `acInt`, `acGames`, `acStaff`, `acGrads`; BUILDING is v383's `laLevels`.
    A heading sorted by hangs its arrow over the gap beside it (`.sxPg .laHead`), so no column has to be as wide as it. Up to
    660 px wide the finds' KNOWN and the lads' GROWTH go, and the names have the room.
  - Tests: manager-scouting and manager-academy (new); manager-market, -explain, -story and -staff go by them.
- **v384: three in the playoffs.** `d.po[t]` = {seeds: [3rd, 4th, 5th], bye: 3rd, semis: [the first game], final, winner}; one
  without `bye` is v383's, and is played out as it was. `poWait(d)`: you're 3rd and the first game's to come. `mgDay` plays it
  without you on its Saturday (`poWaitDay`), `daysTo` counts that week, `hubNext` hands the hub `or`, the two it could be. No
  gate and no wages that week, like a week off. `PO_LAST` (5) is the last place that plays: the table's colours, what's said
  of the gaps, `mgSettled`, the season's result and TV's race go by it. The bracket's a ladder: a tie with `bye` isn't drawn.
  - Tests: manager-playoffs (new).
- **v384: the home side first.** `hfT()` is a match's two sides in that order, `hfS()` and `hfL()` the score in it, `hfBox()`
  turns the score box over (`#rScore.aw`). In a bracket `brUp(t)` says a tie's second row goes on top, `brAt(t, i)` where row i
  is; the ties themselves keep their order, so who plays the winner of what is as it was. Tests: manager-homefirst (new).
- **v384: the Gameplan's slide.** `tokSlide` took a standing man for a tile standing on its foot, but his plate hangs `--dn` below
  his feet: he started that far off, and finished with a jump. It moves him with `translate` now, on top of whatever places
  him; `tokPics` puts the pictures already drawn into the new page, so nobody blinks; `tokWhole` stands everyone on whole dots
  of the screen. Tests: manager-switch (new), every frame of it, both tabs, in the career and in a match.
- **v383: a building not up yet.** `laLevels(d, id)` is the physio's Building page made anyone's: `phBuild`, Scouting's Network,
  the Academy's Facilities, and `mgBuildBody` for the three of them at level 0. `LV_PG[id]` has a row's chips and the card's
  lines [name, now, then, a word for a hold]; a line whose two numbers are the same is left out.
  - `laPhone(d)` is Transfers before the call; `data-mg="answer"` closes the page and opens the story card on the chairman.
  - `laChip` says NOT BUILT, WINDOW SHUT or RINGING at level 0, and any page is as wide as the bar (`laOn`) while it is; Scouting's
    and the Academy's own tabs keep the older, narrower frame once they're built.
  - Gone: `bldScreen`, `BS` (its tiles and its words) and their styles.
  - Tests: manager-locked (new): five screens, every level, each button. manager-hub, manager-career, manager-pages, classic-ui.
- **v382: smaller further off.** `upAt(y)` is the game's units, on the screen, to a pitch unit of height at y: `MAN_FAR` (1.10
  to a dot of the art) at the far touchline, evenly up to `MAN_NEAR` (1.50) at the near one. `proj` hands it on as `up` and
  lifts what's off the ground by it; `UP`, the one size v381 had, is gone.
  - `pxMan(im, sx, sy, w, h, x, y, k)` puts a bit of a picture on the screen at k screen dots to one of its own, k any number:
    `blownUp` enlarges it to the next whole number with its dots square (kept, two lots of 400 cells), and that is eased down
    to size. Measured against the exact picture it is the evenest of the ways tried, at every size.
  - Through it: the men and the keepers (`SPRITE`'s `putCell`), their shadows, the ball and its shadow. The feet are put on a
    whole dot of the screen first. The throw-in man is put together once in a cell of his own (`sheet._throws`).
  - The goals' and flags' heights go by `upAt` where they stand, so a ball under the bar looks under it. The ground, the lines,
    the posts' width, the stand, the stamina bars and the marks over men are whole dots (PXA), as in v381; so are the menus.
  - A frame takes about as long to draw as before.
  - Tests: classic-pixels has the new sizes and the width of a man's dots, far to near, on five screens.
- **v381: true to the pixel.** `fitStage` gives the canvas the screen's own dots (CSS size times devicePixelRatio) and
  `setView` works out `PXK` (screen dots to one of the game's 540 rows) and `PXA` (screen dots to a dot of the art: the
  nearest whole number to `ART_AT` of the game's units). The game's own units haven't changed: the canvas is scaled by PXK.
  - `pxRaw`, `pxPut` and `pxDots` draw in screen dots, a picture at PXA a dot, or in dots of the art. The men, keepers, ball,
    shadows, stamina bars, your man's mark, the hurt cross and the stopwatch all go through them. `proj` lifts what's off the
    ground by `UP`, the same near and far (`scale` is still the ground's), and nobody has a height of his own any more.
  - PITCH's picture is a dot of the art to a pixel and is put on the screen at PXA; its rows are worked out again when the
    screen changes. The lines are a dot thick far off and one more near.
  - The far side is made at the screen's size once (`enlarge`), at `standDot()` screen dots to one of its own: an even
    number where that's at least four fifths of what fits, as its supporters are drawn at half a dot, else the most that fits
    with the supporters blended evenly; bigger only if its end would come into view.
  - The menus: fitStage sets `--d1_25` to `--d3`, each about that many px to a dot and a whole number of the screen's dots,
    and the men's pictures are 20 by 28 (or 18) of them. On a screen of one dot to the px the small ones stay as they were.
  - A frame takes about 2 ms to draw where it took 1 (932 x 430 at 3, in this container).
  - Tests: classic-pixels (new) reads the squares off the picture on five screens; classic-pitch, -shots, -touch and -ui
    look at the canvas in its own dots.
- **v380: three heads.** assets/sprites/artist/ has head2_ and head3_ (walk and run sheets; the run's head is the same
  drawing). add_artist_moves.py cuts all three (`HEADS`) out of their walk sheets into an atlas, a row a head and a column a
  view (S, SE, E, NE, N), and the body sheet has no heads in it again: `makeLook` picks one (drawn last from his seed, so
  everything else about him is as it was), and `composeLook` puts it in every cell. PLAYER_PARTS: `artHeads` (it was
  `oneHead`), `heads` (each view's place), `atlas`, `drawn.fade` (the shaved hair: `lookSwaps` mixes his hair 30% toward his
  skin). The menus' pictures (`cut`) are 20 wide (they were 18), as head two's hair is; a kit from `keeperKit` has `gk`
  (the first head till v394, his own since). Checked in classic-sprites.
- **v379: a day at a time.**
  - The day: d.dow (0 Monday to 6 Sunday; dowOf reads an older save's from d.wday), d.gd (the day this week's last game was
    played) and d.gwk (its week of the year). absDay(d) counts days across seasons; dateOf, daySay and wkN0 make dates. A year is
    364 days, so a date falls on the same weekday every year.
  - mgDay(d) is one day. mgForward(d) goes to the next stop (a game's morning or Monday), mgToGame to the game, mgNextWeek a week,
    mgRunOn(d, days) till something needs you, and says what. mgPlayGame(..., stay) leaves you on that evening (mgAfterGame).
  - postOut holds the week's bids, sponsors, loans and town requests in d.post till their day; postIn delivers them.
    window.__postMon has them all on Monday (the harness sets it unless post: true). winShut shuts the window.
  - d.cal is what happened and when: [day, kind, text or game], the last 100. calGames and calEvents make a month of it with
    what's to come; calPaint draws it, calRun plays the days going by with daySky, and calOpen is the calendar at rest.
  - Tests: manager-day (new). toMatchday(page) in the harness runs the days on to the next game.
- **v378: the match's boards.**
  - groundOfYours(d) pairs the ads as the Stadium does (boardPairs: a stand's ads two by two), sold boards in the middle of
    the side and bare ones at its ends. g.boards and g.boards2 are each board's first and second firm (the same one twice when
    it has the board alone).
  - PITCH: BD_Y, BD_H, BD_LOW (rows below the strip's own foot), BD_W (the widest a board gets). boardsAt(g) is where they are; boardFit picks the letters (F5, 5 by 7, or F3) and
    the whole name or sp.short. boardAt(i, now) is a board's place in its turn, from BOARD_HOLD, BOARD_TURN and BOARD_LAG;
    boardsTurn draws the turning ones over the strip from cfg.strip and cfg.strip2. cfg.now sets the clock (tests, pictures).
    Reduced motion: the name changes with no turning.
  - Test: manager-boards (new).
- **v377: the 52-week year.**
  - MG_YEAR 52, MG_OFF {7:1, 13:2, 20:1} (weeks off after a matchday), MG_END 30 (the league's last week), MG_OUT 22 (the
    off-season's weeks, d.day 1 to 22 in phase 'summer', pre-season the last MG_WINDOW.summer). yrWeek(d) is the week of the
    year, mdWeek(m) a matchday's (the fixtures' WEEK column and cupWeeks go by it too). Every week off is phase 'winter': d.md says which, d.day the week of it; inBreak(d) is the
    winter break, offLeft(d) and sumLeft(d) the weeks to go. mgNewSeason starts the off-season on day 1, 2 or 3 (poWks(d):
    the playoff weeks you were in), so a year is always 52 Mondays.
  - holSum(d): the off-season before pre-season. mgWeekStart skips development, training injuries, moods, one on ones, moments and
    contract asks in it, wkHold(d) moves each man's week counts on so that they stand still, and pileBuild makes a pile only when
    something happened. talkCan, talkDo's error, careOpts and teamWhy say HOL_SAY or HOL_ALL.
  - wkCounts(d) and d.tw: the weeks that count, thirty a season as before (3 of pre-season, 26 of the league, the winter
    break's first). mgDevelop runs when d.tw%DEV_EVERY is 0; the fans, popularity, shirts, windfalls and the community go by it too.
    devIn(d) is the weeks to the next report. bizK(d) and bizP(d, full, league) spread a summer's bids, loans and buybacks over it.
  - mgRunOn(d) goes week by week to the first new paper in RUN_STOP or pre-season; mgAct 'forward' uses it in the off-season, 'week'
    goes one. mgForward is still one week. mgWearOff isn't run in the three new weeks off. Over forty
    seasons, men never rested start the last six league games at 86% on average (79% in v376).
  - Saves: d.y52. mgMigrate, once: summer day 1 to 3 becomes 20 to 22, a winter break day 2, d.tw d.weeks.
  - Tests: manager-year (new). manager-week, -career, -contracts, -deadline, -dev, -hub, -money, -board, -economy, -events, -explain,
    -training and -transfers go by
    the new calendar.
- **v375: the after-match page.**
  - moneyShow(d) builds #moneyModal's one page (.amHead, .amStage with .amPg stadium and funds, .amOver over both, .amFoot)
    and AFT, its state. aftGo(A,from,to) runs AFT.t over the clock; aftPaint(A) draws the frame at AFT.t (every number, seat
    and note comes from it alone); aftFit(A) sizes what must fit and measures where things fly to; aftEnd() puts it down.
    AFT.t: 0 to rest (7.1 s, 6.6 on a poor day) the ground, T1 on the money, st1[i] each card's moment, net, end. #careerHub
    has .barUp and .mnUp while it's up, and aftPaint writes #chBudget.
  - amSeats(d,G,left): the seats of the built stands, [x, y, y/n/t/e, when he sits, when he leaves, stand, way round],
    seeded by the game. AM_SP is each stand's place and size in squares. amLines(d,M): the cards; anything between them and
    M.to over a few dollars is OTHER. amHist(d,M,from): the last five of d.ledger as bars, below 0 under
    the line.
  - gateWho(d,G,{opp,competition,derby}): {y,n,t}, kept as d.lastGate.who and d.gateLog[].who by gateNote; it changes neither
    att nor gate. MGUI.money has res (the result, for the head) and spB (the sponsors' bonus). A save needs nothing.
  - [data-mn="go"] is SKIP while it runs and CONTINUE at rest, [data-mn="again"] at rest only; a second tap within 0.4 s of a
    SKIP is let go. amHtml redraws a part only when it's changed; the parts are contain:layout.
  - Gone: .mnStep, .mnSt, .mnSoFar, .mnRow, .mnFoot and the .gt* styles, data-mn="skip".
  - Tests: manager-aftermatch (new); manager-flow, -fulltime, -match, -tv go by the new page.
- **v372: four marks for a stat.**
  - RUSH.d [11, 22] (18), GK_TYPE.sweeperkeeper.charge 1.15 (1), ROUND.rush -0.06 (0.1: now what it is with him not rushing).
  - MARKS (by statLerp) holds what shotAcc, longShots, react, spread and dive come to at 1, 4, 7 and 10; statMark(s,k)
    goes straight between them, and on past 10 for a perk's stat. shotAccOf, longShotsOf, gkReact, spreadGrow and divingOf
    read it; the first two stop at 1, react at 0.05 s, spread at 0.02 s. reflexOf (0 to 0.6) is as it was for all else.
  - A header at goal (ball.headAt, set by headOnGoal, cleared by a shot from the foot) keeps the reaction from before,
    0.40 - 0.34 x reflexOf: gkReact's last argument, from keeperUpdate alone. With the marks, a headed goal from a
    cross came a third as often (4 of 48, against 13 of 40 without them).
- **v371: when the keeper goes down big.**
  - gkGoesBig(kp,x,y,far): far < SPREAD_NEAR (4 m), or far < SPREAD_RANGE (7 m, 10 before) with spreadCover(kp,x,y) >=
    SPREAD_COVER (0.9): the share of the goal, seen from the ball, that his wall is in the way of.
  - Not that near but within SET_RANGE (13 m): he's set where he is. kp.setAt, setLate (his moment late, never past SET_OFF,
    half, of the ball's way to him) and setFar. gkSetMix(far,out,line) eases both his reaction and his dive (SET_DIVE,
    0.35 of the pace) from that to what they are off his line, between 10 and 13 m. He doesn't drift home while it's on.
  - Set, he judges whether it's on target by where it crosses the goal line (yOn), not where it passes him, and dives at
    where it passes him. goalGap reckons the same, so the computer's shooters know it.
- **v370: one Composure.**
  - compFinal is out of ARCH, STYLES' offsets, STYLE_SHEET, OVR_W_SHEET, STARS and DEV_KEYS (27 now, a man's strings 28
    long with the ! first). NEW_STAT_KEYS is longPass alone, so STAT_KEYS_V162 and every seeded draw are as they were.
  - composureStat(p), composureOf(p) and poiseLoss(p) take no kind; finalBall, passPoise and the finalXg dial are gone.
  - OVR_W: Composure 2, 4, 4; a style's own weight in OVR_W_SHEET is the more of what its two were. OVR_RATE_V 370.
  - composureOne(d), in mgMigrate after devTenths: any man whose strings are longer than DEV_KEYS is packed again. His old
    perks are read first; one a man of yours would lose goes to p.pkl, for good. (STAR_V369, the
    stars' marks with compFinal in them, went in v392: they all have new numbers.)
- **v369: the keeper coming out, the open goal, the near post.**
  - Near post: POST_NEAR 0.8 -> 1.1 (postK). swipeAim no longer clamps to 1 on the near side: past SWIPE_OVER (1.15) it goes
    on by SWIPE_WIDE (0.7) of the way, 1.5 at most. gkReact(kp,x,y,ty,gx) is the reaction time everywhere (keeperUpdate,
    evalShotCorners, goalGap): GK_NEAR (0.8) of it for the near post from inside the box (atNear).
  - gkFoe(kp) is the man on the ball, or whose dribble it's in: before, a ball a step off his foot sent the keeper home.
    kp.mode 'return' gives way to 'line' when one of theirs has it near goal.
  - THE RUSH: gkAlone (through on goal), gkRushNow (RUSH.d, his nerve that time in kp.rushD, x his archetype's charge; or a
    heavy touch he'd be level for), gkRushStep (GK_BURST 1.5 x his speed, RUSH.turn rad/s). kp.rush = {c, a}. A shot at him
    in full flight: he goes down big up to RUSH.late late, by how near he is (all of it from 5 m, none from 9).
  - AT HIS FEET: gkFeetOdds (FEET), gkBeaten (kp.groundT, kp.beatBy so separateBodies lets the man by).
  - THE RACE: gkRace meets the ball along ballAt, against obChaseT for theirs and ours; one misread a pass (kp.read, SWEEP).
    kp.sweep is the claim at that point; beaten to it within 6 m, it turns into a rush.
  - THE OPEN GOAL: goalGap(x,y,gx,kp,sp) is the widest stretch he can't reach -> {w, y, a}. OPEN_W (0.55) or more and
    obShotOpt returns a shot with open set, by gapOdds, not OB_XG; obChoose takes it at P 0.45 whatever else is on; shootAt
    puts it in the middle of the gap. obRoundOpt / obRoundStep (ROUND, p.rnd, tag OB-ROUND): run, cut, go.
  - Average men (5.5), swipes with nobody back, before -> after. Near post from 14 to 16 m: 48% -> 15% goals, 25% -> 65%
    saved. Near post from 10 to 13 m: 35% -> 23%, 34% -> 53% saved. Down the middle from 14 to 16 m: 61% -> 49%, 8% -> 30%
    saved. The computer's one on ones from 26 m: 60% -> 44% goals.
  - Full matches, computer v computer (36 before, 38 after): 1.18 -> 0.96 goals a side, 5.1 -> 5.0 shots, 2.2 -> 2.5 saves.
    So about a fifth fewer goals from the same shots.
  - Tests: classic-comingout (new, 18 checks); classic-perks to the near post's new number.
- **v368: three coaches a post, hidden lists of perks.**
  - Coaches: POST_MAX 3. coachesOf(d,k) best first, coachOf the best, trainers(d) all of them. coSum adds CO_SHARE (1, 0.2,
    0.1) of each; coMix is the same shares averaged, for what their characters do, so three Hotheads are one Hothead. A
    character's weekly mood is once a post. mgHireCoach refuses a fourth and never replaces; staffCands draws three a post.
  - coachMind fills c.pks (one to three, his best first, by the same hash). An old c.pk goes first in it and is dropped.
    CO_PERKS covers all 26 regular perks between the five posts.
  - learnList(p) is the hidden list: a hash of his id, never saved, never sent to a page. Three or four, one more from 70
    potential and another from 80 (a keeper one or two), off the perks open to his position, less any he has or could come
    to have by himself (rollPerks with all=true). It leans to his playstyle's (3x) and away from perks his ceiling can't
    meet (0.2x). Only staffWeek reads it, at the roll. Don't show it, hint at it or let a page call it.
  - A lesson: PK_WKS 13, PK_ODDS [20, 10], pkOdds(c,k). p.pkt counts tries a perk, p.noc {k, c, w} is the last that didn't
    take (for TRY AGAIN). perkWhy is asked only before he starts (position, room, PERK_NEED), never at the roll. His mood
    +0.6 learned, -0.3 not, the same whatever the reason. An old save's lesson keeps its pw. o1Put takes a coach's id or a post.
  - The report: repShare splits a post's part between its coaches by coSum's shares; R.cv is by coach, m.cv a man's.
  - Pages: trCoaches (.trTl tiles), trHire (n/3 chips, 3 OF 3 TAKEN), trSess (a row a coach, chips a post once there are more
    than five; U.spot is a coach's id), trO1Man, trRepCo (U.rcc the coach), trTeach the perk tiles.
  - Worked out over the men of a new career: a perk a man is able to start is on his list 43% of the time, 68% when it suits
    his playstyle. So a try works about 9% (best) or 4% (others) at random, 14% or 7% when it suits him.
  - Tests: manager-training (4,000 rolls a case, the 13 weeks, the same words for both kinds of failure, no page ever asking for
    the list, three a post worth 1.3, old saves, every card at three sizes with 1 a post and with 15); manager-staff to three a post.
- **v367: Training.**
  - Rules: TRAINING (v367), before INJURIES. The plan: d.plan (five keys of PLAN_DAY; null is PLAN_SET.bal), planPass spends
    the days as mgForward passes them (legDay on every man's cond; d.pw, d.shp), planWeek adds the week up each Monday
    (moods, d.pinj, d.pa the days a field had since the last devTick). planCast is the forecast, by legDay itself, so
    it's what happens. A cup Wednesday takes that day's place. planMul(d,field): PLAN_BON by days, more with a better coach.
  - The match plan: planLift(d) = 2% a day, two at most; planStats adds his own stat x that (never the mood's part of it,
    so a match and the card agree: bstOf's "Match plan"), and it's gone after the game.
  - Coaches: coachMind gives c.ty (CO_TYPES) and c.pk (CO_PERKS or null) by a hash of his id and name, so an old save's coach
    is the same man every load. coGrow(c,p) his growth for a man; c.hp (-2 to 2) how he's getting on, fading; c.cw a Climber's
    weeks. staffWeek is their Monday.
  - One on ones: c.o1 = [{pid, ks, w, g, pk, pw}]; o1Gain picks a new man's two stats; o1Mul 1.7 + 0.2 x rating; o1Learn
    needs perkWhy null (his field, room for it, PERK_NEED); o1Odds 20 to 90; learned perks are p.pkl, read by careerPerks.
  - The report: devTick keeps where each point came from (L.k), devLog shares a man's change over games, coaches, mood and
    age, repMan and repClose file it in d.rep (REP_N 8 a man; a coach's c.ad, c.at). repWk is the week as the top bar has it.
  - Moments: MOM_CAN (one maker a kind), momWeek rolls on a Monday, d.mom waits in the save, momView builds the four answers,
    momDo does one. #trainModal shows them, before the papers.
  - Pages: "---- TRAINING ----" (trCoaches, trHire, trPlan, trO1..., trReport); buttons are data-mg="tr" data-a data-v, done by
    trDo; MGUI.tr holds what's open. mgStaffTab still draws the academy's coach.
  - A save is about 8 KB bigger (manager-dev's limit 670 KB).
  - Tests: manager-training (new: the plan's trades and forecast, the match plan, the kinds, spots, a perk taught, the
    report's sums, the five tabs tapped, every card at three sizes, all five moments); tests' open({moments}) and
    pileAside hold the moments back unless asked for. manager-staff, manager-pages, manager-career and manager-dev to the new pages.
- **v366: the A7 mockups of Stadium, Squad and Clubhouse in the game.**
  - Shared: .a7Pg (list, card), a7Card, a7Back(field), a7Sec, .a7Hd/.a7Nm/.a7Bg (a man's head), laShrink with laOver(e)
    (a name with a .hic mark is measured by its text, not scrollWidth). MGUI: gSt, tkSt, spSel, spO, sqSub, sqSay, sqMode,
    clK, clAn, thLv; openBuilding clears them. Short phones: the max-height:350px block.
  - Stadium: .gdGr draws the stands (gdSt, atN..atSW); gdFit sizes a sponsor's name (n7 for seven letters). d.gateLog and
    the weeks' sponsor money are read back, never guessed: laGuess and the five prices are gone.
  - Squad care: LOOKING AFTER THEM (v366) has the rules. careOpts(d,p,kind) -> the lines, careDo does one, teamDo the four
    for everyone, careWeek (from morWeek) keeps or breaks a place, careAfterGame pays d.winb and bites the list (d.lsNew).
    p.care [[kind, week]], p.sqr the role, p.trx/p.tsh what the next devTick reads, d.rel the pairs moved, relOf the rest.
  - Club value: cvNow (the men's mgValue plus computeFinance's week times MG_MD), the gate, TV and shirts eased a fifth a
    week (CV_EASE), more seats at once. cvNote after every game, week and look: d.cv.p [t, s, value, men, income, gate, tv,
    sponsors, shirts], d.cv.e the men, seats and sponsors noted, d.cv.b0 where the record begins. cvMoved(d,N,E,b,all) makes
    the lists: men and sponsors as noted, the gate, TV and shirts net since row b, and the remainder, so they add up.
    cvPack thins what's older than half a year. A save from before starts its record when it's next looked at.
  - The open tile counts from t0 (the record's row at the stretch's start) for all four; v323 to v365 took the row on the
    edge as the start and still listed what had made it.
  - #chFansT: the fans' week (clPts 'f'), not d.loyD.
  - Tests: manager-care (new: every kind of care, waits, fading, roles kept and broken, pairs, the list, the win bonus);
    manager-squad, manager-stands and manager-tickets rewritten; manager-pages (the value's lists add up over two seasons;
    no press or papers over the page), manager-hub, manager-career, manager-explain, classic-ui (the new lists at each
    size), classic-stats and the squad ones to the new names.
- **v365: the v355 and v356 styles dealt into careers from before them.**
  - mgMigrate, last of all, once (d.sty365; a new career has it set): mgStyDeal(d) -> how many were restyled, and the news
    line. Nothing is done when the career has at least half of what there'd be of STY_V355 (advanced left out of the
    count: speedsters became it in v355).
  - Groups: each tier (the free agents with tier 1), the euro clubs apart; within one, by sub. Targets are STYLES' w of
    the list by largest remainder. A man can be taken only from a style over its target and only to a new one under it.
    lean() is how far his stats are from a style's make with his level taken out; the smallest lean(new)-lean(old) go
    first, then pairs swap while that lowers the sum. No dice: the same men every time it's opened.
  - Left out: d.roster, d.youth, p.star, p.loan, a pid in d.bids, knOf >= 1.
  - mgRestyle(p,k): at, cl and bs move by STYLES[k].d less STYLES[p.style].d; at is nudged to the rating it had and cl to
    the potential (ovrMainBut first, then every stat but pace, then pace, for a man with nothing left above 1), cl never
    under at, bs between them, pace no lower than PACE_MIN. seed, hv, pg, sp and wage are kept; the perks roll again by
    pkKey.
  - Tests: manager-newstyles (new: a new career untouched with or without the flag; one with the styles taken out has all
    sixteen, by tier and sub within a man of the share; rating, potential, wage and position kept; roster, stars, loans,
    scouted and bid-for men the same; twice the same, once only; the Transfers STYLE filter lists them).
- **v364: what's on top of a man's stats, shown beside them.**
  - bstOf(d,p,o) -> {st0, st, parts:[{l, dl:{stat: what it adds}, by:[[1|-1, why]], spot?}]} or null. The parts in the game's
    order: his mood (morDeltas), the team's (tmV on TM_ON, which morStats now reads too), the home crowd (crowdBand,
    CROWD_BOOST; o.g the game, mgNextGame if not said), and his spots' cost (bstSpot, FIT_PEN; o.at [with the ball,
    without it]). bstMake walks them clamping 1 to 10 after each and keeps what each really added, so st is exactly
    crowdStats(morStats(...)), the match's own.
  - Why: bstHis (what morWeek moves him by) and bstRoom (roomLevel's four parts, the largest first; 'the last few weeks'
    when none goes the way the mood does, since d.tm lags).
  - Shown: bstV (tenths, a skill the average of its stats), bstEm (em.bst.up/.dn, beside the number's b, never in it),
    bstCell (the em and the row's hold tip), bstRate (whole points on the rating as shown; the spot's cost left out).
    Rows of numbers get .hasB and a .bstW column so they stay in line. laFace draws it into the web's SVG (.bstS).
  - The hold tip lays a text with tabs out in rows (.hTip.rows: what, its number, then an arrow and why). On Transfers'
    side card laHoldHtml lists the same under the skill's parts; .laHold is fixed now, kept on the screen by laHoldAt.
  - mgPlay sets e.bst on your squad (and, away, the home side's crowd) before the crowd's boost goes on e.stats; mtCardHtml
    shows e.bst.st0 with mtBst beside it.
  - mgCard no longer offers SCOUT MORE on your own man when a six is open.
  - Tests: manager-boosts (new: base plus parts is what morStats and crowdStats make, home and away; each card's numbers;
    the hold's sums; a match's SQUAD.G plays with exactly those).
- **v363: skill stars on every Transfers list and card, the card's faces swipe round.**
  - laStarN(d,p,mine) is how many he has, 0 when he's not known (mine, or knOf>=1 for a report); laStar the short one for a
    list (.laSk, 4★ or ?★), laStarRow all five (starsHtml, or .stars.no with a ?), laStarCol the SKILL column (sorts, the
    unknown last). laHead carries stars, laCard puts them under his line; laFull and mgCard use the same.
  - The grids .gBuy, .gBids and .gSell have one column more. Under 760 px the style goes, the stars stay; under 660 px the
    columns close up; under 700 px with a deal beside the list the stars go too.
  - The swipe on the card (settle, turn(el,to)) goes from the last face to the first and back, the face coming in drawn on the
    side it comes from.
- **v361: countering a bid for your man, a new bid while they think, no talks after a failed deal.**
  - NO TALKS: d.noTalk {'club:man': the week it ends}, NO_TALK_WK=12 (d.weeks, the career's Monday count). ntSet,
    ntLeft (weeks left, 0 when they'll talk), ntPrune (mgWeekStart), ntMsg. Set by mgWalk (every WALK AWAY / WITHDRAW /
    DECLINE of your bid, papers' too; it logs 'walked'), mgBidReplies' 'gaveup', mgRejectOffer, mgAcceptOffer's
    refusals (a loyal man, their money, a full squad) and mgOfferCounter's pull-out. Read by mgBid, mgLoanWhy,
    mgAiBids' fits and ddDay's deadline bid; the Buy row (NO TALKS first in its line), laBuyParts (a dead button
    'NO TALKS · N WKS', held: ntMsg) and mgBuyActions. Not set by a bid under 85% (the 'no' answer) or 'shut'.
  - YOUR FIGURE BACK: mgOfferCounter(d,oid,fee) -> {ok,fee} (sold through mgAcceptOffer at your figure), {more,was,msg},
    {off,msg}, or {msg}. o.top (ofTop, lazily): their bid ×1.08 to 1.30, or his worth ×0.9 to 1.0 if more, capped by
    their money. Over it they come up 30% to 55% of the gap, firm at o.top or the third try (o.firm; o.up once raised);
    from 15% over o.top a pull-out chance rising to certain at 65% over. The figure in hand: MGUI.ctr {oid, fee} (ofFee,
    15% on their bid by default; ofCtrStep, a step of ofStep = 2.5%). laCounter draws it over laSellCard (the price
    panel's classes); mgAct 'ctr', 'ctrstep', 'ctrset', 'ctrx', 'ctrgo'; 'sel' clears MGUI.ctr. Papers: 'ofee' and
    'ocounter' (the paper closes if the offer's gone).
  - NEW BID: mgBid takes a higher fee on a 'wait' bid and weighs it as new (returns raise:true when it waits again);
    no higher, "a new bid has to be more". mgBidMin / mgBidFee0 give the figure in hand (their price, or 5% over your
    bid); bidQuick(…, over) leaves out quick figures not over your bid. laBidParts and laBuyParts: NEW BID
    (data-mside="deal") and WITHDRAW; mgBuyActions' wait branch: YOUR BID … WITHDRAW, and a NEW BID row.
  - laShrink also fits .laActs buttons; a row of three buttons gets 6 px padding and less letter spacing.
  - Tests: manager-counter (new, 11 checks); manager-transfers' bid card now expects NEW BID, and manager-later's
    put-down offer paper ACCEPT, COUNTER and REJECT.
- **v360: Transfers as the A7 mockups (BUY, BIDS, SELL, the card's faces, the full card).**
  - The TRANSFERS block's layout A code: laBuy/laBuyParts/laBuyCard, laBids/laBidParts/laBidCard, laSell/laSaleParts,
    laPricing/laSellCard, laFull. Helpers laRt (the number, or mgOvrTxt's range with .rng in orange; laPips(knOf) under
    it), laPot ([text, colour, sort key, label]: potRange after two reports, POT_SHORT's league after one, ? before),
    laSty (styleOf's name), capBand/capSub, laFoot.
  - Sorting: laList takes o.heads (laHeads: a button per column, data-mg="lasort" with data-t/k/n). mgAct 'lasort' sets
    MGUI['so'+t]={k,dir}; a new numeric key starts at dir -1, the same key flips. laSoOf(t,def) and laSortBy(L,cols,so,
    tie). The Buy style dropdown is MGUI.laSty (laDrop, 'ALL STYLES' then 'NAME · N').
  - Armbands at other clubs: clubCaps(d,c) (WeakMap AI_CAPS, keyed on the squad size, week and season): the two highest
    leadOf. capTag(d,p,club); mgAsk times CAP_PREM {C:1.2, VC:1.1}.
  - The face: laFace (MGUI.face 0 web, 1 bars in .laSkB, renamed from .laBars, which the squad mood uses; 2 personality,
    laNineKnown as hvSay's two or four strongest). A percent strip (.laStrip 300%, translateX(-(100/3*face)%)) moved by
    a pointer IIFE: swipe past a third of the width turns it, a tap steps it, a 400 ms hold on a .laHd name shows
    laHoldHtml (the stat's parts). laFB lays the face beside the boxes. laFull: .laFullPg with laF3 (picture and spots,
    mind, blocks), six .laBlk, laHist. The name (laHead's go, data-mside="rate") opens it: any side but 'sum' or 'deal' shows it,
    so in Transfers it replaces the rate, career and mind sides; BACK is 'sqback' (mgSide 'sum').
  - No-price listing: d.lnp[pid] (set by mgAct 'list' with np, and the player talk's 'list'; 'unlist' clears it).
    lnpOf, listShown ('no price' or the money) in the four places that showed d.listed's price. mgAiBids asks his
    mgValue for a no-price man. Pricing: MGUI.list {pid,price}; 'lapr' opens it, 'laprx' shuts it, 'listset' (k of
    LA_QUICK) and 'liststep' move it; 'sel' resets it.
  - Captain sold: capMark(d) keeps p.capS (the season he got the armband; called in the captain functions), capGoCost
    (0.3 + 0.15 a season with the armband (to 4) + 0.1 a season here (to 5) + 0.1 x hvLvl(ch) + 0.2 Natural Leader,
    x the season gone (summer 0, else md/MG_MD, at least 0.2) x 1 liked, 0.4 toxic, else 0.7; half for the VC; at
    least 0.1). mgAcceptOffer: tmAdd(d,-cost) and the news line.
  - amtGo has a re-entrancy guard (amtBusy): Enter fired mgAct and the blur redrew again inside the first redraw.
  - laShrink (run by fitAll): a card's name and the line under it (.laWho b and i) and a box's label, figure and note
    (.laBox i, b, em) that would overflow take an inline font-size, down to 8 px, in place of the dots.
    The side boxes (.laSide > .laBox) are flex 1 1 auto with their lines at line-height 1.2, so a box with a third line
    (an offer's count) gets the room it needs on a short screen instead of all three clipping.
  - Tests: manager-transfercard (new: rows, ranges, pips and potential; armbands and the premium; the captain's card;
    swipe, tap and hold; the full card and BACK; bid tags; LIST HIM and an AI bid at his worth; SET PRICE +25%; the
    captain sold). manager-transfers to the new heads, sorting, style menu, CURRENT/PAST and the bid buttons;
    manager-market's price test through the panel. classic-ui: .laFaceW among LAFIT's scroll boxes, the man in short
    not counting what's inside .laStrip (the face window clips it), and the card walk opens the full card (in the box,
    six blocks, nothing cut) and goes BACK.
- **v359: STAD_PLAN from the Stadium and Sponsors sheet, at full price.**
  - STAD_PLAN: each level's cost and each part's seats and cost as the sheet's plan (L1 to L5); N1 1,400 (1,500 in
    v354), N2 800 (0 in v354). STAD_START 1400, TERR_FEE 50 (25 in v354). Level caps 3,800, 10,200, 20,400, 34,400,
    54,400.
  - Migration d.m359: d.capacity = stadCapOf(stadOf(d)), with a news item when it changed. New careers start with m359.
  - Tests: manager-stands, manager-tickets, manager-economy and manager-career to the new seats and prices.
    manager-career also pins each man's perks before its fitness checks (careerPerks, then p.pk = []), and the playoff
    check gets 30 tries (a side of 59s makes the top six about 1 season in 6). manager-fulltime's fund summary expects
    the loyalty words only in a week the loyalty moved (d.loyD).
    The busy-season fitness checks average two seasons each (one season's cup run swung them by several points).
- **v358: free agents' wages doubled; signed on a free, never sold.**
  - mgFreeAsk: FREE_WAGE 2 -- wage mgRound(w0*2), where w0 is what it was (mgDemand x (1 + 1.5 young)); the fee is still
    mgRound(mgRound(w0) x weeks).
  - p.fs (set in mgSignFree after mgRosterAdd; kept on a new deal; deleted in mgToFree, in mgSignDeal, and when a man
    whose deal ends on loan stays at that club). mgNoSale(p): HOME_MSG for the hometown hero, FS_MSG for p.fs, else
    null. It replaces p.hometown in mgAiBids (with mgFaKept and FA_GROWN gone), ddDay's late bid (which now skips the
    hometown hero too), the board's forced sale, the asking-out checks (MOR_OUT, the listhint talk, cRefused), the
    papers' LIST HIM and 'list', the market's 'list' and 'sqsell', and mgAcceptOffer (after mgCanLose). Loans and
    releases go through mgCanLose, which doesn't look at it. UI: noSaleHint (mgSaleActions, the squad card), the
    squad's sale list (no price, the tag), laSell rows (CAN'T SELL, FS_MSG), laSellCard (WORTH, WAGE and the tag).
  - Migration d.fs358 (before fa178): a man not on loan nor the hometown hero, with p.fa or whose last arrival in d.tx
    was from 'free agent', gets p.fs; his d.listed entry, his d.offers and wantsOut go. New careers start with fs358.
  - Tests: manager-career (asks at FREE_WAGE; nothing bids for him listed, four points on or on a new deal; an offer
    refused; the migration).
- **v357: the DM position named defensive midfield.**
  - POS_NAME.DM is 'DEFENSIVE MIDFIELD' (was 'HOLDING MIDFIELD'). Screens show the position as DM, so nothing on them
    changes; the README's position names and the playstyle table follow. The CM style holdingmid ('Holding midfielder')
    keeps its name.
- **v356: completedm, pivot and holdingmid; the wide swap (FIT_PEN.wide).**
  - STYLES: completedm (DM, also CM, w13), pivot (DM, CM, 12), holdingmid (CM, DM, 11); DM re-weighted to ballwinner 22,
    deepcreator 18, anchor 15, halfback 10, regista 10 and CM to completemid 24, boxtobox 15, covermid 12, metronome 10,
    boxcrasher 9 (mezzala 10 and carrier 9 as they were). STYLE_SHEET and OVR_W_SHEET rows; POS_FAR W and ST for all
    three; INS_LEAN cmSupport -1 for pivot and holdingmid; HOLD_PREF holdingmid -120, pivot -100, completedm -90; OB_TYPE
    rows; SKILL_KEEN pivot 0.6, holdingmid 0.5; TK_LEAN holdingmid 1 (a step tighter, where covermid reads it at -1);
    perk favs (reliable, touchpass, pressres, interceptor, clearhead, hookslide, pest). SQ_DM gains completedm and pivot,
    SQ_CM1 and SQ_CM holdingmid.
  - teamPlan: dblPivot when the holder (pivot) or holds[0] is a 'pivot' style. The holder and holds[0] then stand at
    Math.min(uP,uOn), level, at YC+(B.y-YC)*0.35 -/+ FH*0.08*wf (holds[0] on his homeY's side, the holder the other);
    without it holds stand 30 behind and FH*0.16*wf off as before. A 'pivot' holder with nobody in holds takes the
    deepest inside man whose cmSupport isn't 'run' and who isn't at AM.
  - posFit returns 'wide' after 'main' and before 'second' when wideOf(nat) (a WM-sub style or WM: 'W'; a WNG-sub style,
    WNG or W: 'WM') is in the spot. FIT_PEN.wide {offIQ 0.6, defIQ 0.4} (rateAt: his own ovr less 1), FIT_FAR.wide 0.01,
    fitCls ' sec'. A wing-back (FB sub) isn't one.
  - Tests: classic-midfield (the DM and CM lists; the wide swap for every WM and WNG style, 69 for a 70 against 68 in a
    second position, a wing-back not one), classic-roster (the w lists; the fit strings with w), classic-tactics (WANT
    with w, the three new styles; the card's f1 for wide), classic-shape (a double pivot level with the man beside him, an
    anchor a step ahead of his; a double pivot holder takes a complete midfielder with him, an anchor doesn't; spots
    read from window.__pre, before spaceNear), classic-perks (47 styles), classic-clubs (44 outfield styles).
- **v355: thirteen styles in, mwinger, trickster and speedster out.**
  - STYLES: halfback (DM, also CB CM, w13), regista (DM, CM, 12), metronome (CM, DM, 11), boxcrasher (CM, AM, 10),
    carrier (CM, AM WM, 9), defwinger (WM, FB W, 20), crosser (WM, W FB, 18), wideforward (W, ST, 15), raumdeuter (W,
    AM ST, 10), widetarget (W, ST WM, 10), advanced (ST, W, 16), power (ST, none, 12), second (ST, AM, 8); the rest
    re-weighted so each sub's w adds to 100. Each has a STYLE_SHEET row (its make) and an OVR_W_SHEET row (its rating
    weights, calibrated to STYLE_REF as the others are), and entries in POS_FAR, INS_LEAN, RUN_MUL, HOLD_PREF, OB_TYPE,
    CARRY_WAY and SKILL_KEEN; the perk favs (presser, jumper, whipped, bendit, finesse and the rest) name them.
    SUB_STYLES is sorted by w after it's built, so the chips and mkArchOpts list the commonest first.
  - Squad lists: SQ_WM widemid twice, defwinger, crosser, wideplaymaker (pickSquadStyle's exception 'widemid'); SQ_CM1
    and SQ_CM gain metronome (SQ_CM boxcrasher and carrier too); SQ_W the six wingers, winger twice; SQ_ST advanced twice
    in the speedster's place, power and second; SQ_DM halfback and regista. BENCH_STYLES ATT advanced, poacher, target,
    winger, wideforward, complete.
  - holderSpot: a halfback with the ball in our half (U(B.x) under half the pitch) stands at deep+4% of the pitch (20%
    with no deep line), between 12% and 50%, where the others stand 10% in front of deep and the ball's 240 back.
  - TYPE_GONE mwinger 'WM', trickster 'WNG', speedster 'STK': typeKept picks by stat fit. mgMigrate re-rates a man whose
    label changes (ovr and pot by cwOverall of p.at and p.cl on the new style, subRole from it) and gives a non-star
    ex-trickster sp 5. isTrickster, the TRK star row and the trickster 5s in entryStars, careerStarPot and careerStars
    are gone. Stars re-based: donnatello and hendrinks advanced, needemeyer wideforward, hyuk widemid, audi power.
  - Tests: classic-roster (the lists, the three gone, a kept career's ex-styles relabelled, rated by the new style, sp 5
    for an ex-trickster), classic-tactics (the WANT fit strings), classic-shape (the half-back nearer the centre-backs
    than an anchor in our half, level with him in theirs), classic-pace (advanced and paceywinger; MID's gap 0.2),
    classic-perks (the 44 styles' men roll the same perks every time), classic-clubs (41 outfield styles on their own
    weights), classic-moves (no TRK row; a young Wide forward made with sp 5 shows three stars at most), classic-midfield
    (the DM and CM lists; Tottenham's star, a Wide midfielder now, kept in 2-3-3 goes WM to CM).
- **v354: coaches and the stadium at half, GATE_X, shirts monthly; perk hold tips and the encyclopedia; PERK_NEED; more
  skill stars.**
  - COACH_PAY 500 (staffWage = mgRound(COACH_PAY*PAY_K*1.45^(r-1)): $350, $740, $1,550, $9,900 at 1, 3, 5, 10);
    staffFee's $2,000 floor kept. STAD_PLAN's costs halved (levels $250K, $450K, $3.5M, $17.5M; every part); N1 seats
    1,500 and N2 0, so the North is 1,800 from level 2 as before and only level 1 changes (1,500 to 3,000);
    STAD_START 1500; TERR_FEE 25 (terrFlip). fansAll = fansNear*fanShare(loyOf)*GATE_X (3); aiFill keeps
    fanShare(LOY0) as it was, so computer grounds and their home crowd boost are unchanged.
  - SHIRT_MONTH 4: shirtWeek adds shirtSales(d).wk to d.shirtAcc each Monday and pays it in (budget, ledg 'shirts', the
    shirts paper with mo:1, "this month") when d.weeks%4===0; shirtPayIn(d) is the weeks to the next. The ledger row
    'Shirt sales (a week’s, paid monthly)', the finance tab's 'Shirt sales (paid monthly)', the club kv tip.
  - perkChips writes data-tip (perkLine) and data-tiph (the name) for holdTipShow, in place of title. SETTINGS has a PERK
    ENCYCLOPEDIA row (data-setperks): it hides #settingsOverlay (settingsOpen kept, so a match stays paused) and opens
    #perksOverlay (tplPageOv; .peL's #peList of .peRow, .peR's #peCard; tabs data-petab 'reg' and 'super'; data-pepick;
    BACK data-peclose and Escape go back to SETTINGS: closePerks calls openSettings). The card: perkLine; a superstar's
    WHO HAS IT (peStars); a regular one's NEEDS (peNeed, STAT_LABEL's names), POSITIONS (peWho), SUITS (STYLES' names) and
    HOW COMMON (peOdds of perkChance, for any playstyle and for one it suits).
  - PERK_NEED: 23 perks' least stats; perkMeets(k,st) (no stats: met). rollPerks(seed,sub,style,st) draws each perk's
    R() before skipping it, so the draws stay put and a man's perks change only at a threshold. perkChance(k,style) =
    chance*PERK_SET.x (1.5)/100, times favMul for a playstyle it suits, 0.95 at most. perksOfEntry passes e.stats;
    careerPerks rolls again when p.pkv!==354 or p.pkAt!==pkKey(p), a short hash of p.at (a full copy of p.at made a
    five-season save about 30 KB bigger); the v237 Screamer-to-Finesse mapping is gone with it.
    Outfielders with a perk: Division 2 28%, Division 1 35%, National 48%, Premier 66% (62% to 68% everywhere before).
  - SKILL_UP 0.5: each STAR_ODDS row moves half of each count up a star (a CB's capped at three). isTrickster(e)
    (typeNow 'trickster'): entryStars, careerStarPot and careerStars give 5 (a signature star keeps his sheet's).
  - m354 (a new career sets it): staff and candidates' wages halved; every non-star's p.sp cleared, to be drawn again
    from the new odds; d.capacity from stadCapOf; a news line when there were coaches.
  - Tests: classic-perks (a held chip's bubble; the encyclopedia from SETTINGS, NEEDS, the SUPERSTAR tab, BACK; no unmet
    perk over 51,000 men of random stats, a CB with long shots 5 never Screamer or Finesse; perks rolled again when his
    stats change; the shares with no stats at 1.5 times the odds), classic-moves (STAR_ODDS as v353's half a step up;
    a trickster five at any age; the world's five-stars), manager-economy (coach wages, the nets measured, the stadium's
    levels), -money and -deadline (shirts paid on the fourth Monday, nothing the three before), -stands and -tickets
    (1,500 seats, the halved prices, level 1's 3,000), manager-career (the new ground's 1,500 seats, level 2 at
    $250,000), classic-settings (PERK ENCYCLOPEDIA's row), manager-dev (a five-season save under 660 KB).
  - TICKETS' home games: a derby's DERBY moves under the name, by the crowd (beside a long name and the bigger gate it
    was cut at 667 wide).
- **v353: layout A on Transfers, the Stadium, the Squad and the Clubhouse.** The la* module (before scouting) draws the
  four pages: MG_BLDGS tabs club ['Club','Building','Records'], market ['Buy','Bids','Sell'], stadium ['Ground',
  'Tickets','Sponsors'] (squad's Mood and Contracts as before). LA_OLD maps the old names (laTab, from openBuilding,
  paintBuilding and cltab): Search and Free agents to Buy (MGUI.laFree), Offers and Selling to Sell (Offers sets
  MGUI.laSell 'off'), Ticket to Tickets, Stands to Ground, Clubhouse to Building, Club overview, Fans, Loyalty and Global
  presence to Club (LA_CLK picks the tile, MGUI.clK). The head gains #bpChip (laChip: the window's weeks, the ground's
  level and seats, the squad's size and wages, the clubhouse's level); a tab's red count (data-n) is laBadge (Bids: the
  answers waiting; Sell: live offers and papers put down; Sponsors: offers; Contracts: men asking). #bldgPanel.laOn has
  the bar's 12 px gutters. The body: laPanes, .laPg a grid of minmax(0,1fr) and clamp(250px,36vw,300px): the list (laList:
  .laTop with the chips .laChip and a right-hand note or menus .laDrop, .laCols, then .plPane.laScroll keyed
  'LA:<bldg>/<key>' for plFoot's N MORE) and the card (laCard: .laHd, whose data-mside opens mgCard's sides as before,
  the body of .laBox wells, .laActs of .laBtn; a button that can't be used is disabled with its reason as data-xpl).
  mgAct: 'sel' on market and squad picks without toggling, mgSide 'sum'; 'la' sets MGUI[k] (a number when it looks like
  one; a list's filter clears sel, drop and offI and fitForget's its scroll); 'lago' opens another page's tab; 'lastart'
  (laStart: into the nine for the weakest man of his line, the keeper for a keeper). laAuto picks the first row when
  nobody in the list is picked. Renderers: laBuy and laBuyCard (mkDivIds, mkSorted; POT on the bar at knOf 2), laBids and
  laBidCard (OUT NOW, THIS SEASON from bidLog), laSell and laSellCard (laOffers; offI cycles a man's offers; ACCEPT and
  NO, no counter-offer), laMood and laMoodCard (p.mh, the last five weeks and now; laMoodWeek, on Mondays before morWeek, keeps six; MGUI.laMood 'room' shows sqRoom, a man tapped there going back to 'all'; with no talks left, CAPTAIN'S WORD in TALK's place when talkCan allows it),
  laContracts and laDealCard (LA_DEALS sorts; laWksLeft), laGround (a grid of .laSt stands and corners, .laAds strips
  an/as and .laPitch; MGUI.part; the .laPart card and the .laLv level card with LEVEL UP), laTickets (MGUI.tkSec; TICKET PRICE
  only when there are no section chips; the price stepper; laFore's five prices as bars, data-stad="seatset" sets one; laNextHome and d.gateLog's games, NEXT
  under the week in .laW),
  laSponsors and laSpCard (laSpPlaces: the boards two a stand, the shirt, the stands and the ground's name, locked
  ones with what opens them, and any place with a deal or an offer though spAvail says no; a row's PAYS is
  kPrice(spWeekExp), its sponsor the spChip alone (.laSp b hidden), TERMS one tag, 'N NEW' before the risk; .laOff is
  badge, spAmtTxt and risk; a taken place with offers shows a .laLine of its terms and end above them; PAYS adds
  dealNowTxt; END EARLY and PAY carry the SP_BREAK sum as data-xpl), laClub (LA_CLT's four tiles, laSpark of the season's flLog points before now and now;
  WHAT MOVED from flLog's events, or the week's money from d.wl and d.wlPrev), laBuilding (CLUB_LV's rows, MGUI.thLv; the level as a number in .laLvT; OPENS as .laIcs, the .hic
  icons of thBrings, or thHave at level 1, .new green, the names as data-xpl)
  and laRecords with laSeasonCard (d.rec, ALL TIME or THIS SEASON; each row's data-xpl the full line, or 'Set after your first game.' and the like). laCard's .laBig takes .rng (22 px) for a range. RENEW's wage is kPrice'd. Fit: the @media (max-height:380px)
  block (667x375 included) tightens rows and boxes; at max-width:700px .gSp is minmax(0,1.2fr) minmax(0,.8fr) 70px 62px,
  .laWho b 16 px and its sub two lines; .laPr's names wrap. Lists and short cards keep trendHtml's arrow by the rating; a man scouted once shows POT NOT SCOUTED (data-xpl potNo), the six's ? sixNo. Data: gateNote calls laGateLog (d.gateLog, the last
  12 home gates {s, w, md, opp, comp, derby, att, cap, gate, tv}; d.rec.bc the best crowd); flPoint keeps the budget as
  its sixth value. A stadium action's stadNote shows as the page's toast (MGUI.msg), applyStadium clearing it first. No
  save change (no m353): p.mh and d.gateLog fill in as weeks pass. The old renderers (mgSearchTab, mgSellingTab,
  mgClubTab, flTab, renderStadiumTab and the rest) stay for the man's full card and the tests that call them.
  Tests: classic-ui, manager-career, -contracts, -events, -explain, -firstweek, -hub, -injury, -later, -market, -money,
  -morale, -pages, -ratings, -select, -signed, -signing, -squad, -staff, -stands, -story, -talks, -tickets, -touch,
  -transfers and classic-tactics read layout A's rows, chips and cards (by data-pid, data-k and data-v) where they read the old lists, wells
  and tabs; checks of parts the pages no longer have are gone. classic-ui adds a fit pass (nothing out of its box, no
  word cut) over every layout A page at 844x390, 844x340, 667x375 and 640x360. manager-injury checks each injury's news
  line as it's written (mgNews keeps 90); manager-signed lets the men not taken sort by rating (benchSort) after a
  signing, the nine and the five subs as they were.
- **v352: the hub as F4 of the remake's mockups; the career bar on the money pages.** #careerHub's grid: the top bar
  across all twelve columns (36 px), the nav and the campus (cam) under it, and under the campus the next game (.chNext,
  nxt) and #chBottom (btn, 58 px, the week's button stretched to it). .chTop holds the crest, #chClub and #chSub
  (MG_LEAGUE and ordinal(mgPos)), #chPhase, .chCoins (four .chCoin buttons, data-hub="overview" with data-ft: #chBudget
  money(), #chLoyal fansShort(fansOf) with #chFansT, #chLoy, #chPres) and MENU; hubBar(d) fills it, from renderHub and,
  on a BAR_BLDGS page (club, train, squad, market, stadium, physio, scouting, academy, decor), from paintBuilding.
  openBuilding sets #careerHub.barUp for those ids, hideBldg clears it: .barUp .chTop is position:fixed at z-index 64
  over #bldgPanel (63), full width, and the page's .bpInner starts 44 px lower. On a short screen (max-height 370) the
  bar on a page is 30 px, 4 from the top (crest 20x24, #chSub hidden, panels and MENU 24, coins 20), the page head 30
  and .bpInner 34 lower; at max-height 350 the page's gap is 6 and a man's card's pane 2 in. cardSnug(root), from
  fitAll, measures each man's card in #bldgPanel afresh: one that would run over its pane gets .snug (head margin 2,
  .mgFacts no margin, .mgAct and .mgSides 2), then .snug2 (.mgFact line-height 1.3, the head's .mgCardSub 1.2 with a 1 px margin), so a listed man's deal or a long
  name on two lines still fits, 844x390 included. The .chNews, .chFix and .chOver boxes
  and #chMeta / #chPos / #chRec are gone; hubBoxes(d) draws only the next game (.chNg with .chNgS, NEXT GAME). The hub
  menu gains news and fixtures (data-hm, after next; news shows newsUnread); its next hides an open page first and its
  add repaints one. mkPick0 drops mkBud. No save change (no m352). Tests: classic-ui (the hub's check list, the bar over
  the campus and the strip beside the week's button, NEWS from the menu, FIXTURES from the strip, THE CLUB from the
  money's coin, the hub's low edge from .chNext and #chBottom), manager-menu (six choices; NEWS and FIXTURES; MENU on
  the Squad page; NEXT WEEK from a page closes it), manager-pages (the coins and #chSub; the bar on the nine pages and
  not on plan, news or fixtures; the coin follows money spent on a page), manager-career (#chSub; the strip for the
  fixtures), manager-story (the money's coin). classic-ui's list counts follow the page's lower top: the market at
  844x390 at least 6 rows at once (7 before), the squad of 25 at least 7 (8 before; 844x340 at least 6). The Stands
  tab under the bar: .sgSide's gap 4, .sgLvHd 22 high, the five levels' THE GROUND caption hidden, and fitPH(box) 32
  for .sgParts (its pager's own height), so the bleachers' five parts fit on one page and later levels' parts four to
  a page, as before.
- **v351: the club town undone; the hub as v346 had it.** classic.html's v347 changes (ce6a681..686cfb8, the club town:
  TOWN_ART, TOWN_META, TOWN, #careerHub's #cpView / .twDock / .twGo, CPV, cpGo, the grid decorations, decoGrid, the
  town's bldPic, dayScene's night) reversed exactly, onto v350: the game equals v346 plus v348 to v350's changes, line for
  line. Saves: m351 in mgMigrate puts every decoration on the town's grid ({k, gx, gy}, no x) into store, keeps the
  pixel ones ({k, x, y}), and says so in the news once; a new career starts with m351. tools/town stays in the repo
  (the town's art kit), unused by the game. Tests: the hub selectors back as v346 had them (#chCampus [data-bldg],
  #chBottom, .cpPapers, the campus's #cpView and #cpPlace) in every test the town changed; manager-career checks m351
  (two grid oaks into store beside a pine already there, the pixel bench kept, one news line, a second load does
  nothing). Older checks brought up to date: classic-ui's bench drag expects v348's man centred under the finger, and
  its Stands tab v349's AD PLACES (both had failed since then); manager-tv's TV AUDIENCE estimate is checked against
  its formula (base + pay x tvOver), which can sit at the base when none of the season's games so far reached the mark.
- **v350: the TV audience; TV money by it; the TV AUDIENCE deal; no partners.** THE TV AUDIENCE (by broadcastFor):
  tvAud(d,mine) = TV_USUAL[tier] (60,000, 330,000, 1.09M, 2.56M) x tvPullYou(d) x tvPullOf(d,opp)^0.8 x tvStakes(d,mine),
  to the 100. tvPull(fans,pres,loy,t) = (fans/FAN_USUAL[t])^0.45 x tvPresF (1+0.02 a presence point over PRES_USUAL[t],
  0.6 to 2.2) x tvLoyF (1+(loy-LOY0)/60, 0.7 to 1.6), 0.3 to 6, against YOUR league's usuals; a computer club's from
  aiFans(its tier, mgStrength), presOfClub, LOY0. tvStakes: cup (coco/fashion 1.1+0.7r/(n-2), the final 2.6, fashion
  x1.1; cl groups 1.8, QF/SF/F 2.4/3/4), playoff semi 1.6 and final 2.2, league (competition 'league' only) 1+race x L
  with L = (md-MG_HALF)/MG_HALF clamped 0..1 and TV_RACE(t,pos) 0.5 top three, 0.3 to 8th (tier 4 to 6th), 0.35 the
  bottom five (tier>1), x(1+0.2L) against a side in the same race within two places, x1.2 for a top-three meeting from
  md 4; mine.derby x1.5. THE TV MONEY: tvFixed(d) = TIER_BROADCAST x 0.5 x the old place factor (1 to 1.74), each
  league week; tvMoney(aud) = aud x TV_PER (0.17), each game. applyWeek pays tvFixed + tvMoney(mine.aud) (income = sp
  + tv + gate), applyCupGame tvMoney(mine.aud); both return aud, set mine.aud before the sponsors look, and tvNote()
  keeps d.tvA {s, n, sum, last, best, all}. broadcastFor(d) = tvFixed + tvMoney(tvAudExp(d)), tvAudExp the mean of
  tvAudList(d) (the season's 26 league games, competition 'flat', derbies in; memo TV_MEMO by club, season, tier, md,
  week, fans, presence, loyalty). presTv and broadcastGameBump gone. SP_TERMS.tv 'TV AUDIENCE' risk 1, SP_EDGE 1.15,
  SP_MIX sizes 2 to 4 (2, 2, 3); spTermsFor: x = tvMark (two figures) of the tvAudList value at a share of 0.3 to 0.6,
  base wk x 0.35, pay wk x (E-0.35) x MG_MD / games at or over x; spWeekPay and spCupPaid pay it on mine.aud >= x;
  spWeekExp base + pay x tvOver(d,x) (the season's games once five, else tvAudList); spAmtTxt "$base +$pay/40K".
  NO PARTNERS: FIN_TIER loses sponsor, computeFinance sponsorWk (poolWk = broadcast + commercial + shirts), applyWeek's
  ledger line, the Sponsors tile (TV AUDIENCE, tvAudTile), mgFinanceTab's row, the FUND SUMMARY's line (its TV line
  carries ".mnAud · N watched"), mgNewSeason's and the new career's sponsorWk, econV149/econV349's. mgMigrate m350:
  delete d.sponsorWk and a news line (new careers m350). LDG_NAME.partners kept for an old week's books. Tests:
  manager-tv (new: the draw, a league game's audience and TV, the season's record, what's on it, TV_RACE, the deal, the
  tile and the FUND SUMMARY, the migration), manager-economy (TV by league: the deal and a usual audience; no
  partners; a mid-table season $0.4M, $3.3M, $12M, $85M with no boards; the audiences by what's on them),
  manager-career, -money, -market, -fulltime, -flow, -stands (no partners; the TV AUDIENCE tile).
- **v349: the money rebalanced; two sponsors to a board; PAY_K.** TIER_BROADCAST a third (15,000, 83,000, 300,000,
  1,070,000); FIN_TIER sponsor halved (7,500 to 750,000) and debtLimit x0.7 (105,000 to 10.5M); SHIRT_NEAR 1,
  SHIRT_FAR 0.18 (three times 0.33 and 0.06). AD_PER 2, adSlots(S) = AD_PER*S.boards: adsAlong gives each stand
  AD_PER*standBoards places; spOpen('board') and spOffers' pending count go by adSlots. groundOfYours returns boards
  (S.ads 0..n-1, padded with AD_EMPTY) and boards2 (S.ads n..2n-1, else the same board's first); groundOfClub keeps its
  first draw (ground names unchanged) and draws boards2 from rng32(hashStr('ground2|'+name)). PITCH: composeFor(g,side)
  draws g.boards2 for side 1; compose() makes cfg.strip2 only when boards2 differs; draw() shows strip2 on odd
  BOARD_FLIP (8,000 ms) periods of performance.now(). PAY_K 0.7 on mgWage, valCurve, the VAL_POS caps, staffWage and
  ovrOfWage (the unscouted man's rating read from his wage); MG_AI_BUDGET x0.7. econV349(d), once (mgMigrate, flag
  m349; new careers and saves going through econV149 set it, and econV149's coach and club budget factors carry PAY_K):
  every wage, loan wage, contract ask and talk, mk.hi, bb.fee, staff and candidate wages, listed asks, offers, bids,
  AI budgets and the papers' bboffer fee and back x0.7; bidMemo cleared; sponsorWk from FIN_TIER; a news line; the bank
  untouched. Screens: the Stadium tile and the stand panel's row are AD PLACES (n OF adSlots, FREE chips to
  AD_PER*nb), the Sponsors tab's OPEN chip "N AD PLACES", partBuy's news adds "places for N sponsors". Tests:
  manager-economy (the new figures; no boards sold, a mid-table season $0.6M, $4.1M, $15.6M, $113M; a new club's
  first season +$0.4M to $2M), manager-money and manager-stands (two to a board, 32 places at the grand stadium),
  manager-board (limit $105,000), manager-career (Division 1's partners $30,000).
- **v348: wide men up; no bounce; a full-time moment; the bench drag's both ratings; fewer talks.** WIDE MEN UP
  (after MID_UP): WIDE_HI {W 6, WM 10} m short of uol in their half (uB past halfway, no kpPhase), plus wLead (the
  carrier's speed up the pitch, at most 9 m/s, times WIDE_LOOK 0.8 s); wideHi(q) joins the Math.max of the tri inSpot,
  the ovSide and narrow INSIDE sets and the final WIDTH/INSIDE set ('short' men neither); WIDE_UP 5 m short of the
  spot sprints (a.sprint, a.up). planSupport: in their half a support spot less than WIDE_SUP 5 m ahead of the ball
  costs a W 0.9, a WM 0.5. NO BOUNCE: runTouch sets p.touchLead (the knock's mean out and back over a stride) and
  p.carryDrift (the knock's wobble as rad/s); the carry eases touchKnock to touchLead (LEAD_EASE 4 a second) and turns
  carryAngle by carryDrift; both reset with touchKnock. FULL TIME: FT_HOLD 3.6 s, ftStart from endHalf and simRest,
  ftStep (winners jump in turn, losers and a draw still, keepers still, a loose ball rolls on), drawFT (FULL TIME,
  the score, confetti on your win); the result waits for !ftWait(); a tap skips; window.__ftOff for the harness.
  BENCH DRAG: tile() adds the .shTV chip (▲/▼/=) by each of the nine for the man carried; cmp(a)/cmpAt() draw .shCmp
  (off ▼, on ▲) over the carried man; the ghost centred (st.dx, st.dy half the tile); .bn.pxGhost keeps the bench
  plate. mtLegsOf: staminaCap for a man on the pitch. TALKS: WORD_UNDER 4.5, WORD_GAP 5 weeks, wordWeek(d) (d.wordWk,
  one a fortnight), wordDue(d,p) (p.wordWk or p.talkWk, p.wordMor) before pileBuild. PAPERS: the sticky note (.plNote, plNote) and
  the FTC Marker font (assets/fonts/ftc-marker.woff2 and its licence) removed. Tests: classic-dribble (means only for
  the first carry check; a NO BOUNCE check, max minus mean 2.5 at most; getting going by 2; poor vs good flat out by
  8), classic-pressure (knocks from touchLead), classic-fulltime (new; the harness sets __ftOff for the rest),
  manager-morale (one word, then now and then), manager-papers (no note), manager-sheet (the chips, the box, centred).
- **v347: the club town replaces the campus.** THE TOWN: TOWN_ART (four data URLs: ground, front, sprites, lights) and
  TOWN_META (world 620 x 344, grid GN 31 of 16 x 8 diamonds from OX, OY; plots, every piece's place, deco footprints,
  crest and sign spots), written by tools/town/make_town.py --embed-classic (iso.py its drawing kit, preview.py puts the
  town together off the game, as TOWN.draw does). TOWN.draw(cv, o) paints o = townOf(d) (levels, stadium stands from
  stadKeys, the club's colours over the magenta and cyan keys, crest, ground name, deco, ghost, grid, night 0 to 1);
  TOWN.boxes / hit / tileAt / P / preview / whenReady. #careerHub: #cpView > #cpWorld (canvas + #cpTags, a .bldg per
  building with .tLv) under .chTop (chId, #cpStats coins, menu), .twDock (squad, plan, papers, news, fixtures, decor) and
  .twGo (chNextB, chPhase, chBottom). CPV {s, tx, ty, busy, zoomed}: cpFit scales TOWN_CORE to fit (whole device pixels,
  never under cover, so the woods reach every edge), cpKeep clamps a pan, pointer drag pans, a tap hits TOWN.hit;
  cpGo zooms (z 1.4 to 2.6 of s, 300 ms, #cpTag over it) then openBuilding (the market at level 0 opens at once),
  cpBack on hideBldg. dayScene replaces the
  sun and moon: cpPaint's night sin-ramped over 2.8 s, the phase label at 0.4, a tap ends it, skipped under reduced
  motion. Decorations: {k, gx, gy} on the grid (decoFoot, decoFree off plots, DECO_BLOCK and others, decoSpot the
  nearest free square from viewMid); PLACE {on, k, gx, gy, ok, buy, move, idx} with the #cpPlace bar (PUT IT HERE,
  PUT AWAY, ✕, DONE), drag by the piece only; decoGrid (mgMigrate) stores pre-v347 pixel decorations and says so in the
  news. bldPic is TOWN.preview of the building. The back button reads TOWN. Tests: every hub selector moved to
  #careerHub [data-bldg] and the dock; classic-ui (the town covers the screen at whole pixels, the foot on the safe
  line), manager-career (decorations on the grid, the town as the club has it, the day's end), manager-pages (the
  tags and the dock), manager-select (the clubhouse tag). The v345 and v346 notes below call it set aside; it is back
  here unchanged on v346's stick.
- **v346: v345 undone.** padDrag, #pad .walkRing and classic-stickwalk as v344 had them (PAD_WALK_TO 40, the ramp
  from PAD_WALK_TOP to his full run at PAD_RUN_AT, no padRunOn). The club town stays set aside.
- **v345: full run past the dashed ring; the walk zone 30 px.** padDrag: PAD_WALK_TO 40 -> 30, and past it padK is 1 at
  once (v338-v344 ramped 0.70 -> 1 out to PAD_RUN_AT, 50 px, now only where the knob stops). padRunOn holds the run
  till the thumb's back in under PAD_WALK_BACK (26 px), set by a sprint too, cleared on touchstart and touchend; the
  walk class and the walk's padK (PAD_SLOW 0.25 just past PAD_DEAD, rising to PAD_WALK_TOP 0.70 at the ring) only
  while it's off. #pad .walkRing 60 px across (80). The WIP club town (d7f1888) is set aside in 3f59d6c, so this ships
  on v344's hub. Tests: classic-stickwalk (14, 20, 28 px a walk; 34 px his full run; back to 28 px still a run, 22 px a
  walk; the ring 60 px).
- **v344: two piece sets a slot; the green at 100% only; no tired ring.** cloudUp reads the head fresh, writes the new
  copy into the set it doesn't name (b: 'a' or 'b'; pieces s1.a0 ... / s1.b0 ..., cloudPc), then the head {u, n, v, len,
  b, o} (o: the other set's count), then deletes the set's extra pieces past n (up to the old head's o) and, once, the
  pre-v344 single set (s1.0 ...). cloudGone writes the gone head first, then deletes both sets. cloudFetch reads the
  head's set; if that isn't whole (a piece missing or another stamp, or it doesn't decode to a manager save with
  updated = u) it tries cloudSalvage on the other set, or on the single set for a pre-v344 head: pieces pre0, pre1 ...
  while they exist and share the first one's u, kept if they decode to a manager save with updated = that u. cloudPull
  puts back a copy read whole that's newer than the browser's, and marks it to go up when it isn't the head's (u !==
  H.u). CLOUD.del: deleteSave adds the slot; cloudPush sends cloudGone only for a slot in it (a slot with no local copy
  and not deleted here sends nothing; one written again leaves it). The why: a v343 copy at 199,613 characters grew past
  CLOUD_PIECE, and a pagehide push cut after s1.0 left the head naming the old save and s1.0 half the new one.
  The team sheet: shBar, the match tile and the card add .full at Math.round(c*100) >= 100 (the tile at w >= 100), and
  .shTile .shCond.full i / .shFitB.full take #52c264 (v341-v343: every bar and card fit, 85 and up); the .tired/.spent
  .shTM box-shadow on pc and bench plates is gone (the not-taken chips keep their rim). Tests: manager-cloud (both sets
  through a big save and back; a write cut after the new set's pieces keeps the old copy; a pre-v344 copy half new but
  whole read back and put up as set a; half of a two-piece save left alone, the slot empty, no fault; a head's set
  mixed, the other set's copy back; a browser's copy gone missing doesn't mark the account's gone).
- **v343: no grass along the foot.** The v225 footer is gone: its CSS (the --cfH padding rules and their media queries,
  .cfFoot with .cfL/.cfM/.cfR and their base64 webp art, about 95 KB) and its three markups (the hub's, #bldgPanel's, and
  the end of the match report's string). --tplB, the content's foot, is max(8px, env(safe-area-inset-bottom), 100dvh -
  372px) (v225 to v342: 100dvh - 356px), the safe line 21 px up at 393 high, so every use of it (#bldgPanel .bpInner's
  bottom and about 140 more) sits 16 px lower. #careerHub pads its foot max(env(safe-area-inset-bottom), clamp(8px,
  100dvh - 372px, 21px)); #matchReport's padding is 0. The start menu's .smVer and .smItems keep their 356/365 sums.
  shPitchFit, met by the taller pitch: the longest line (3 men or more) a hair too tall for the box (by its 2 px
  gaps alone) spaces its men h+up apart, touching, not h+up+2, rather than failing every try; and when no try fits
  clean, the one that came closest (its worst overlap least) is kept, not the last (4-3-1 (2) with the ball at 667x375:
  2.6 px off in its first xs try, 6.5 in the sideways one that won).
  Tests: classic-ui (no .cfFoot anywhere; the campus and the Clubhouse end on the safe line at 844x390, 844x340 and
  667x375), manager-squad (the hint's words inside the page's foot).
- **v342: the bench grows with the stadium; the men smaller.** .shMan is 30x46.667 (five thirds of the 18x28 art, so
  each art pixel is five device pixels at a devicePixelRatio of 3; v341 2x, 36x56): .shOval 23.333x8.333 at 3.333,40,
  the pitch tile 88x67 (sm 76x66, xs 64x65) with --dn 23/22/21 unchanged and --hw 25, .shTM at top 50, .shTQ at 5px,
  50%+11px. The bench box .shDkBn keeps 98px but pads 10px at the top and its tiles are 88 high. mgSheetTab adds
  lv+benchLv(d) to it, mtSheetHtml lv+benchLv(CAREER.data when matchReturn is 'hub', else null); benchLv(d) is
  clamp(stadOf(d).lvl,1,5), 5 without a career. Each .shDkBn.lvN is one background stack in the box's own pixels (the
  men's heads from 17, feet at 54, tags from 59; a 2px gap kept for the rim's inset shadow, which paints over the
  background): flat linear-gradient strips, things at the left, the middle and the right (posts, legs, blocks), and
  repeat-x SVG data-URI tiles for texture (grass, concrete, rubber speckle, brick, tufting, the ad boards a third of
  the width each). A man's own piece rides on .shMan::before (z-index -1, .shMan z-index 0): mud under his boots at
  lv1/lv2 (32x8 at -1,42), a bucket seat at lv5 (36x26 at -3,19). The turf stays as .shDkBn's plain background for a box
  with no level. The art follows the design canvas's row Q (Q1 to Q5). Tests: manager-sheet (lv1 to lv5 as the stadium
  level changes, the pieces, every man 30x47), classic-tactics (a career match's bench at its level), classic-exh (an
  exhibition's lv5 with seats).
- **v341: the men stand on the team sheet.** shManW(who,kit) (before shLight) draws SPRITE.body at 2x (36x56, feet at
  y 53) over SH_OVAL, a 14x5 pixel-oval SVG; mgSheetTab and mtSheetHtml use it in place of shFaceW and the face span, the
  .shBar/.shCond line moves inside .shTM, and the bench is wrapped in .shDkBn (turf). The pitch tile is 88x76
  (sm 76x75, xs 64x74), anchored at the feet: transform translate(-50%, calc(-100% + var(--dn))), --dn the plate's
  drop below the feet and --hw the man's half-width for the badges. shPitchFit reads both: y0 2, the low bound
  y0+h+up-dn, the high H-4-dn, and keep() pushes a man down below any .shStrip .shTip or .shUnder he would stand under
  (obstacles {x0,x1,y1}). SH_FY0/FY1 4/96 (from 21/97) and the same in mAt, the tactics line drag. .tbMain rows
  minmax(0,1fr) 40px (from 62px); .shPh 132px wide in a row, 106 under 700px. Tactics tags (.shI .shTg[data-shtag]) 22px,
  .near lifts them inside the touchline, SH_DRAG (an SVG of two one-barbed arrows) replaces the text ⇆; .shTg.far
  (OFFSIDE LINE, AT THEIR BACK LINE) sits 3px under the far touchline, there being no room over it now. Fitness green
  #52c264 (.shCond i, .shFitB). Tests: manager-sheet, classic-ui, classic-tactics, manager-career read .shMan, .shBody
  and .shDkBn; classic-ui's apartTiles bounds the men by the pitch's top and counts a man under a corner badge as a clash.
- **v340: stats in tenths.** statR (round to 0.1) and STAT_STEP = 0.1 sit before newStatsFor; every place that made or
  stepped a stat by halves now uses them: newStatsFor, paceLiftR, exhibition generation, gkHandlingFor, normalizeSquads,
  the squad editor (step 0.1), cwStatsForOVR (60 nudges of a tenth), mgDeriveStats (300), mgSetOvr (2000), devCeil,
  staffMake and mgSignKid's ceilings (1500). The strings: devPack writes DEV_T ('!') then a char a stat, 35 + tenths
  over 1 ('#' is 1.0, '~' is 10.0, skipping 92, the backslash); devUnpack reads both that and the old 'a'-'s' half
  points (lengths counted after the '!'). Hidden values (p.hv) keep devEnc/devDec. The meters (p.pg) are in tenths:
  DEV_PER = 0.5/STAT_STEP = 5 of them to an old half point, so devTick adds (gain - drain) * DEV_PER and steps a tenth
  a whole; pg0 and p.ld divide by DEV_PER, so the coaches' 1.2 and -0.6 hold. devTenths(p), once a man (p.pgT; devInit
  sets it for new men), multiplies old meters by 5 and turns whole tenths into stat steps within his ceiling and the
  pace floor, best raised with them, and rates him again (ovr, pot) when a stat moved; devTick and mgMigrate (every
  man in the world) call it. mgMigrate's old-length
  repack skips '!' strings. Left in half points on purpose: hidden values, the stars' fixed stats (in tenths too since v392), the injury's 0.5 off
  his legs, and dials such as the exhibition's opponent shift. Tests: manager-career and manager-dev (the '!' format;
  meters over 5 in the progress sums; a season's news at most once a development week; a pre-Handling save cut to old
  letters; a whole world saved in half points with random meters, read: each attribute plus its meter where it was,
  bar ceilings and pace's floor, rated afresh, and a second read changes nothing), manager-injury (meters over 5; the bench's best of two as good the first, as the game takes him),
  manager-pace (the floor in tenths: 1 to 2.6, 2 to 3.2, 3 to 3.8, 4 to 4.4), manager-staff (rated in tenths),
  manager-morale (+1 to the hundredth), classic-stats (a v163 save in old letters, its new two to the tenth),
  classic-saves (Handling in tenths), classic-roster (the mezzala 0.2 over the box-to-box and ball-winner, the same
  averages as before without the half-point rounding).
- **v339: the walk unless he's sprinting (a trial).** stepOutfield sets p.sprintNow to 0.2 while sprintingNow and runs it
  down by dt each frame (at its top, so in a slide or a stumble too); celebStep sets it to 0.2 on the run to the scorer
  and to 0 once there. pick() draws the run when p.sprintNow > 0 and the walk otherwise (v334-v338: the run from 0.76 of
  runSpeedOf, back to the walk under 0.70; that line is gone, so to go back, restore it). The fifth of a second's hold
  keeps a sharp turn's dropped sprint (sprintDropT) from flickering to the walk. Skill moves' feet and the airborne
  frame still use the run's rows; replays use the pose as drawn (_rp), so they follow. Tests: classic-sprites (the
  walk drawn up to his running pace, the run only for a sprint, the air or a skill move, nobody sprinting drawn
  walking), classic-stickwalk (the walk at 46 and 55 px of push, the run sprinting at 1.35 of his running speed).
- **v338: speed follows the stick, and a wider walk zone.** padK replaces padWalk. padDrag sets it from the push l:
  1 in the dead zone (PAD_DEAD 10 px, the 10 in humanIntent, kept as written since five tests hook that line), while
  sprinting and with the stick up; from PAD_SLOW (0.25) just past the dead zone rising evenly to PAD_WALK_TOP (0.70) at
  the dashed ring, PAD_WALK_TO 40 px (the walk zone: 30 px of push, v337's 22); then from 0.70 up to 1 at PAD_RUN_AT
  50 px (moveStick's max, where the knob stops), and 1 beyond. humanIntent copies it to controlled.padK (1 with no
  stick down). In the movement update, for your man not sprinting, MAX *= padK (after the bursts, before the dribble
  penalty; v336-v337 capped it at runSpeedOf x fatigue x 0.45). #pad gets class walk inside the ring (past the dead
  zone, not sprinting); .walkRing is 80 px across (PAD_WALK_TO as its radius). pick() draws the walk under 0.70-0.76 of
  his speed, so the walk zone is drawn walking throughout. Tests: classic-stickwalk (0.31 of his run at 14 px, 0.47 at
  25, 0.65 at 37, all drawn walking with the knob pale; 0.88 at 46 and 1.00 at 55 drawn running; a sprint past the
  outer ring with the dashed one hidden; slow again at 14; padK 1 in the dead zone and with the thumb lifted).
- **v337: a wider walk zone, with its ring.** PAD_WALK_IN 24 -> 32 px and PAD_WALK_OUT 30 -> 38 (v336's 24 px was
  about 4 mm, inside a real thumb's wobble, so a push read as a run). #pad gets a .walkRing: 64 px across (PAD_WALK_IN
  as its radius), dashed in the accent at .35, centred on the pad, hidden under #pad.sprint. Tests: classic-stickwalk
  at the new distances (walk at 26 px, held between the edges at 35, run at 48, sprint at 70, a walk again at 22) and
  the ring shown, 64 px wide.
- **v336: the stick walk.** padDrag sets padWalk under PAD_WALK_IN (24 px from where the thumb landed) and clears it
  past PAD_WALK_OUT (30), never while padSprint; a new touch starts with it on, lifting the thumb clears it, and #pad
  gets class walk (a paler knob). humanIntent copies it to controlled.padWalk each frame (with the stick down only).
  In the movement update, for your man with padWalk and not sprinting, MAX is capped at runSpeedOf(p) x fatigue x
  PAD_WALK_K (0.45), before the ball's dribble penalty, so pick() draws the walk. Keys are unchanged (full pace).
  Tests: classic-stickwalk (on a phone: a short push walks, 0.45 of his speed and drawn walking; between 24 and 30 px
  it keeps what it was; a fuller push runs, drawn running; the ring still sprints; lifting the thumb clears it; the
  test's copy keeps one man under the thumb, setControlled held).
- **v335: one head.** add_artist_moves.py now draws the artist's head (assets/sprites/artist/walk_head.png, frame 0
  of each of the five ways; run_head.png is the same drawing, kept for reference) into every cell of PLAYER_BODY, all
  56 rows, its chin on the cell's chin: in the artist's rows the chin pixel, in the generated ones where the 'at' box
  put the hairstyle (chin_of: 7 right of the box and 14 down, 8 right when the head faces right). The head's hair is
  the drawn hair ramp; its skin the skin ramp; its lid (#c1c5e2) the lid; the hair's middle brown beside the lid or the
  eye's white is the iris; the white is #fcfcfc, in no ramp. PLAYER_PARTS has every 'at' null (composeLook puts on no
  hairstyle) and oneHead true; makeLook still picks a style and extras (so every other pick stays as it was) but
  returns style 'one' and no extras under oneHead, so a team's sheet is one per tone, hair, boots and eyes. PLAYER_HEADS
  is still loaded, unused. cut()'s comment: the head is rows 7-22. Tests: classic-sprites (oneHead, every 'at' null,
  every look 'one', three hair colours or more).
- **v334: the artist's run and walk.** tools/sprites/add_artist_moves.py takes the generated sheet (player_body.png and
  player_parts.json, rows 0-39) and the artist's body layers in assets/sprites/artist (run_body.png and walk_body.png:
  five views, S, SW, W, NW, N, by four frames of 32 x 32; anchors.json: each cell's chin pixel; run_drawn.png and
  walk_drawn.png, the whole drawings, for reference) and writes player_body_artist.png (56 rows), player_parts_artist.json
  and player_artist_preview.png; --embed-classic puts the sheet and parts in PLAYER_BODY and PLAYER_PARTS.
  - Rows 8-15 are now the artist's run, 40-47 the standing (walk frame 0) and 48-55 the walk. The game's eight rows
    (S, SE, E, NE, N, NW, W, SW) come from the five views, with E, SE, NE and SW mirrored (ROWS). Each cell's head sits
    at the chin: hx = ax - 7 (mirrored in flipped rows), hy = ay - 14, written to PARTS.at.
  - Colours: the two navies go to shirt[1] and shirt[2] above the waist and shorts[1] and shorts[2] below it (WAIST, a
    row per move and view, read off the fold in the drawings); the two greys to boots[1] and boots[2]; the three skins to
    skin[0], skin[2] and skin[3]; the chest badge (every channel e0 or more) to trim[3]; black stays. Any other colour
    stops the tool.
  - ANIM: idle row 40, run 8, walk 48 (new), shoot 16, pass 24, slide 32. Rows 0-7, the old standing, stay for
    THROW_SRC. pick(): idle under 14 px/s; p._gait turns to the run above runSpeedOf(p) x 0.76 and back to the walk under
    0.70; the run's frame is floor(animPhase / 14) % 4, the walk's floor(animPhase / 10) % 4. animPhase counts from
    12 px/s (was 30) and wraps at 280 (was 56), in the main update and the celebration. cut()'s FACE is a row lower
    (y 7). Tests: classic-sprites (56 rows; men stand, walk and run in a match; the walk's middle pace under 0.76 of
    running speed, the run's over 0.7).
- **v333: the master sheet's crests.** The old 16 x 18 crest (crestIn, crestPat, crestPixels, CREST_ICONS, CREST_FONT)
  is gone. CREST_ART holds every part as the sheet's db has it (exported from the sheet with its live parts docs), small
  and big, run-length coded a row at a time ("=" repeats the row above): 13 shields, 3 rings, 16 patterns (BORDER worked
  out by borderRows), 68 emblems in CREST_EGRP's 11 themes. CREST_PX ports the sheet's coreIdx, fitMid, resample and
  crestPx line for line (a check of 241 crests, small and big, against the sheet: every pixel the same). A crest is
  {t, s, ring, mid:{k,n}, trim, thick, inner, c:[primary, secondary, tertiary], v:3}.
  - crestNorm makes any crest one of these, in place: one without a type (v332's {s,p,e,c,l,ev}) goes through
    crestTo332 first, then keeps its emblem (c becomes [c0, c2, c1]) or else its pattern; LETTER is dropped, BLOCK is
    TOMBSTONE. mgMigrate runs it on every saved club's crest, crestFor on any club's, mgMakeClub on a copy of the one it's
    given. Colours are made #rrggbb.
  - crestURL(cr, big) caches a PNG of either size; crestShow/crestTag/crestSet pick small under 32 px wide and big from
    32 up (the sheet's rule), pixelated where the screen has as many device pixels as the drawing, smooth where it has
    fewer. Scoreboard 16, hub 24, maker scoreboard 15: small. Next game 36, half and full time 40, match report board 48,
    maker 56 and its 90 x 102 canvas: big. crestDown(cr, w, h) brings the small one to the clubhouse's 8 x 9 or 16 x 18
    (the colour most of each patch is, the ink edge left out, then a 1-cell ink edge).
  - crestFor draws a computer club's from rng32(hashStr('crest3|' + name)): a roundel 28%, shield weights
    [16,8,14,8,9,9,5,6,6,5,5,5,4], ring [5,3,3], a pattern 36%, an emblem 59% (BALL 5, TROPHY 2, the rest 1), none 5%,
    trim [50,20,16,14], inner 30%, thick 20%; the tertiary whichever of gold, white, black and the secondary stands out
    most from the other two.
  - The maker (MM.ctab: shape, mid, cols; MM.theme; MM.lastPat and MM.lastEmb kept when you switch the middle) starts
    from a random crest of the sheet's; crestEmbURL draws each emblem button in the middle's colour with a 1 px ink edge.
  Tests: manager-career (the three tabs; a roundel with a ROPE ring, then a FRENCH shield, gold trim, inner ring; sixteen
  patterns; LAND ANIMALS' twelve emblems; LION; the caption FRENCH · LION; the saved crest; five old crests made new).
- **v332: six emblems.** CREST_EMBLEMS is NONE, BALL, CROWN, ANCHOR, BOLT, LETTER (STAR, TOWER, TREE, BIRD and their
  CREST_ICONS out). A crest made since carries ev:2; mgMigrate runs crestTo332 on every saved club's crest without it,
  moving e by CREST_OLD_E ([0,1,1,2,1,3,1,1,4,5]: the four to BALL). crestFor's emblem weights [5,18,14,12,10,18].
  Tests: manager-career (the maker's crest a crown, e 2; a crest saved with the old TREE, e 6, loads as BALL, e 1, and
  CROWN, e 3, as CROWN, e 2).
- **v331: round him.** AI_KR_ANG to 85. krClear's late loop (AI_KR_CLOSE) gives way to krRace(p, d, K): along the roll,
  the first t the man is on it (obChaseT(d, b(t), winReachR + ball.r, AI_KR_REACT)) against the first t ours is (the
  ball slowed to runSpeedOf, obChaseT(p, b(t), 25, K.T)); ours first by AI_KR_RACE (0.1 s); a man sliding, 9. AI_KR_PAST
  (1.5 m beyond him) gives way to AI_KR_ROUND: the stop at most 2.5 m short of where he'll be after AI_KR_REACT.
  AI_KR_MIN 0.2 to 0.1. Probe (BRK, ai, R, 12 a scene): straight 5 knocks, 3 clean (all goals), 2 touched (1 lost); goals
  6 against v330's 1. Tests: classic-aimoves (7 m off in his path, charging: round him at 85 degrees, his again; 3.5 m
  off in his path, or standing 10 m off: off; with cover: square at most).
- **v330: the knock-on's early reach.** krClear also runs t from 0 to AI_KR_REACT: the ball (at his feet till T, then
  rolling) against where the man is carrying on to (d + v t), with his full reach, winReachR + ball.r; under 0, no knock.
  So it goes past him on his open side or not at all. In 36 breaks (probe, BRK, ai, R) v329 knocked 5 times and ours had
  3 of them; v330 knocked none. Tests: classic-aimoves (3.5 m off and 2 m to one side, charging: on, and his again 4 of 4;
  10 m off, or straight in his path: off).
- **v329: the computer's knock-on weight.** knockStop(p, ux, uy) also returns T (skCutT / skillPaceOf); its weight is
  mkSkill's KNOCK-ON (sp0 along the line + skCutPop x skillReachOf), so obKnockRunOpt picks only the line, AI_KR_ANG
  [10,25,40,55,70] either side, and obExec's knockrun passes no v to aiSkillMove. Gone: the 7 to 16 m len and 4 to 13 m
  side aim, AI_KR_COMMIT and vp. The presser between AI_KR_NEAR (1.5 m) and 11 m; the stop AI_KR_PAST (1.5 m) beyond
  where he'll be after AI_KR_REACT. krClear(p, d, K): the ball (at his feet till T, then K.L(1 - e^-k(t-T))) against the
  man, who carries on for AI_KR_REACT (0.35 s), then closes at AI_KR_CLOSE (0.8) x sprintSpeedOf x legsOf with winReachR
  + ball.r, up to T + 0.9 s; under 0, no knock. A man sliding: his slide (0.03^t decay, slideContact's reach) for his
  stateT. Others: AI_KR_PATH points, obChaseT with winReachR x 1.5 against the ball's time there. Fitted on 320 forced
  knocks: where it says go, ours first 9 in 10. Tests: classic-aimoves (3.5 m charging: on; with cover or 7 m off: off;
  played out 4 of 4, each no longer than yours at his pace + 0.3 m, his again at least 3 of 4).
- **v328: the break's runners.** planBreak(S, c, atk, U, uol, mates), before teamPlan, runs after the near-ball
  spaceNear step when SP.brk, not kpPhase or boxPhase, not the keeper's ball or a restart, and the man on the ball more
  than BRK_SUP.box (22 m) from their goal line; otherwise S.brkC is cleared. BRK_SUP {n 2, reach 30, gap 13, minGap 9,
  lead 1, look 0.5, onside 1.5, line 4, box 22}: the n nearest outfielders not in the back line (roleIn atk DEF) within reach m get job BREAK, sprint,
  at U(c) + look x his speed upfield + lead, capped at max(uol, U(ball)) - onside; across, a lane kept in S.brkLane for
  as long as c has it (the first man on his own side, gap m off; the second the other side; flipped when inside line m
  of a touchline; never under minGap). JOB_PRI BREAK 7. QUICK and ALL OUT keep BREAK jobs (sprint, tr) out of their
  spaceNear move. passLead: a through ball also when onBreak(mate.team) and the mate's within BRK_THRU (12 m) of
  lastDefX. obCarryOpts: bSide from PLAN[team].last's BREAK runners within BRK_DIAG.near (25 m), only with one of theirs
  in the 120 degrees ahead; none with runners both sides or the carrier more than 2 m wider than a runner; forward
  headings (atk x ux over 0.5) away from them (uy x bSide under -0.3) x BRK_DIAG.k (1.12), into their lane (over 0.3)
  x BRK_DIAG.into (0.85). Tests: classic-breakrun.
- **v327: shielding's cost, and strength's legs.** strengthOf multiplies by legsOf(p), as top speed does
  ((0.78 + 0.22 x stamina) x (0.74 + 0.26 x staminaCap)); holdStrength's SHIELD_PLANT by legsOf too. stepOutfield: a
  branch before running with it, hasBall and (shieldingNow(p) or p.shieldT === simNow), drains drainCarryOf x
  SHIELD_DRAIN (0.4) a second, the ceiling untouched (it fell through to standing still's full recovery). The
  computer's shield (obMove's OB-SHIELD with a man within 160 px) sets p.shieldT, and the sprint call drops p.sprint
  for it (the critical calls had it sprinting at a quarter pace: a sprint's drain and the ceiling's wear). Tests:
  classic-shieldstam (new).
- **v326: the lab's pick (A, B, D, F, G).** TERR_ON true (v324's G). OB_RECYCLE_ON false: obUrge's floor after a ball
  back and obPassOpt's OB_RECYCLE[2] on another both skip, as v321 (the lab's C). AI_FT_ON false: aiTouchAim returns
  null first, as v321 (the lab's E). A, B, D and F (OB_SETTLE's ball forward first time, a ball back boxed in at its
  ground's cost, obTwoK, obKnockRunOpt) stay as v322. Tests: classic-ground (on in the game), classic-aimoves (its
  scenes with AI_FT_ON switched on; off in the game).
- **v325: the Tactics pitch's dots apart.** shInsMen: no cap without the ball (um, .5 + 5.8 over the far touchline's
  width: a leftover from v313 to v321, when the sheet covered the far half); .97 both ways. shInsApart(men) after it:
  sorted up the pitch, each man against every man before him, in the pitch box's pixels (648 by 234 through shAt, a dot
  22 across, 25 apart). Within 25 px across, he steps up to sqrt(25² - dy²) along; past .97 he stays at .97 and the
  other steps back. The arrows and tags read the moved u. Tests: manager-sheet (3-1-3-1, 4-3-1 and 3-4-1 GEGENPRESS,
  the back line at 48, 55 and 10 m, with the ball and without: nine dots, none on another).
- **v324: keeping the ground (the lab's G; off in the game).** TERR_ON false, read through obTerrOn(team) (the lab
  patches it to its switch). obTerrAt(u): the lowest a ball back may go for a spell with the ball that's got as far as
  u: none in his own half, u less TERR[0] m at halfway shrinking to TERR[1] m at the line of their third, and from
  their third on that line less TERR[1] m. Metres are the pitch's (MK), not OBM. obTerrHi(p,C), set as C.hi in obCtx
  when it's on: the furthest up this spell (terrHi; a new spell when theirs have had it since, or 3 s off it), reset to
  where he is once the ball's dropped below its line, so three short balls back are as far back as one long one and a
  side pushed back builds again from there. obPassOpt: a ball back (fwdD under -3 m) below obTerrFloor(C) loses
  C.vHere x obTerrCut (TERR[2] a metre below the line, at most TERR[3]; with two on him, C.pr2 under OB_BOXED[1] m,
  TERR[4] of that: one man within 4 m, C.boxed, is nearly every pass the computer plays), and OB_AGGR.backOut is
  skipped (the line does its job); a ball from outside their third into it is worth TERR_IN more. obCarryOpts: the
  same for a run into their third, and the same cut for a run back below the line. obHoldUp(p,C,held), from where he is: in their half, under TERR_HOLD[0] s
  and without a second man within OB_TWO[0], the share of the side's men (the back line aside) TERR_LAG m or more
  behind the ball, all of it for a forward, half for anyone else; obHoldOpt takes TERR_HOLD[1] x that off the time
  part of its cost, is worth TERR_HOLD[2] x it more, and returns it as o.up (the lab counts a hold-up when one is
  picked). classic-ground.mjs reads it off scenes with the switch both ways.
- **v323: the overlap kept.** ovKeep(q), in teamPlan after ovOut: a man already going (S.last) keeps his run while c
  (heldBy()||gkHold) is another MID or ATT, whatever the slot (DM, AM, WM, CM, STK, W), the ball at or past resetLine
  and not out wide on the far side (|B.y-YC| over FH*0.17 opposite wideSide(q)). The run's test is ovKeep(q) or the old
  ovOut test with its hold. The triangle's cCM is any MID or ATT who isn't a wide man (isWideMan), so a striker on it
  reads as the central midfielder. Tests: classic-wideins ON WITH THE ATTACK (3-1-3-1: the left CB's run, then the
  ball to ST, AM, DM and WM; his job OVERLAP, UNDERLAP or OUTLET at 0.3, 1.8 and 5.8 s; v322 fails it), and AFTER THE
  RUN now gives the ball back to a centre-back for hold, back and swap.
- **v323: the bench held.** benchSort returns early while benchHold is set: benchHoldOn() in careerSwap (past its
  same-row return) and both selMove branches, only with curBldg 'plan' on its Team sheet; openBuilding, hideBldg and
  paintBuilding off the Team sheet clear it. The match's sheet (mtBench) never sorted, and BEST 9 sorts its own.
  Tests: manager-select (each drag an exact swap and unsorted; sorted again after TACTICS and back, and after leaving
  and reopening), manager-career (sorted once you've left the Gameplan).
- **v323: the fans' record and the Clubhouse's tabs.** d.fl = {p, e}. flPoint(d) adds [t, season, fans, loyalty,
  presence] (t = flT: d.weeks, plus 0.4 on a Wednesday and 0.7 on a Saturday; the last two to 1 dp), replacing a point
  at the same t; flNote(d, x, before, h) logs {t, s, w (wkN), x, v (the three changes), h} when any moved, then a point;
  flAround(d, x, f) wraps a change. Hooks: mgWeekStart (x 'week', h = [fanGoal, presTarget]), mgPlayGame (fl0 after the
  match is played, before applyLoyalty; noted after the win's fanBump), the season's end (League champions, a cup won,
  Promoted, Relegated), the awards, commDo, pressAnswer, favSold and starSigned. Five seasons and 400 rows kept; the
  first point in mgNewCareer, or in mgMigrate for an older save. fanGoal(d) out of fanWeek. MG_BLDGS.club has the tabs
  Clubhouse, Club overview, Fans, Global presence and Loyalty (MG_BLDGS.history gone); mgAct cltab (a row to its tab)
  and flrg (MGUI.flRg); the hub's chOver rows carry data-ft, the box's rest opens Club overview; cpGo and goclub open
  the Clubhouse tab. flTab(d, k) with FL_K and FL_RG: an SVG at viewBox 0 0 100 100 (preserveAspectRatio none) under
  HTML labels (.flY, .flRefT, .flDot, .flX, .flTk). The BANK (.thBank) in the town hall's .clId row, its separator off.
  bpTabsFit() after the tabs are painted (and on a resize): tabs wider than their room get .tight (3 px apart, 7 px
  padding, no 60 px minimum), then TAB_SHORT's names (Overview, Presence) if still too wide.
  Tests: manager-pages (the tabs, the bank, a 16-day run whose rows add up to each number's change, the stretch kept
  across tabs, the rows' taps), classic-ui (five tabs at every size, J1's audit on each), manager-career, manager-story.
- **v322: hold tips.** Any element with data-tip (and data-tiph, its head) shows a .hTip bubble when held: a capture
  pointerdown starts a 380 ms timer (cancelled by a move past 8 px, a second button or a disabled element), holdTipShow
  places the bubble above the element (below if there's no room) and the click that follows within 500 ms is eaten
  (HTIP.eat), so a hold never picks. tipAt(text, head) writes the attributes, escaped; a hoisted function, so markup
  built before it in the file can call it. A .tipQ label (a dotted underline) shows its tip on a plain tap too, from
  pointerup, for 1.2 to 4 s by its length. contextmenu is stopped on [data-tip] so a long press doesn't open the
  browser's menu. SH_HOW is the team sheet's how-to, on the strip's ? (shTip q). POT_Q sits on a POT cell of ?;
  mkPotHint returns ''. The old data-xpl taps (xq) are unchanged. Tests: manager-sheet, manager-squad, manager-stands,
  manager-career and manager-formation read the tips where they read the lines.
- **v322: the skill clips re-recorded.** tools/clips/record_skill_clips.cjs now runs a clip on past its 0.55 s back on
  the ball to the first frame with the ball within 30 px of him (1.1 s at most), so the loop ends at his feet and not out
  on a touch: classic-moves' check (34 px) failed on a fresh recording at v321 too (the croqueta, 37).
- **v322: goal replays.** The RP module sits before goal(side). Constants RP_PRE 5, RP_POST 1.5, RP_SLOW [1.0, 0.35]
  (the half-speed stretch around the goal). RP = {ring, clips, pend, on, eat, ft}.
  - Recording: SPRITE.draw keeps what it drew on the man (p._rp, [name, f, dx, dy] or ['throw', pose]), drawKeeper on the
    keeper (kp._rp, pickKeeper's [drawing, turned over, dots up, his shadow's]; [row, f, bob] till v394). rpRec(), after the actors are drawn each frame, pushes a frame {t: simNow, cam: camX,
    b: the ball, m: the men, k: the keepers} to the ring, trimmed to RP_PRE+RP_POST+1 s. Not in practice, the labs, while
    one plays or after the final whistle; while scoredT>0 with nothing pending the ring is cleared (the celebration).
  - goal() ends with rpGoal(team), which marks pend {t, g: the goalLog entry, team}; rpCut() keeps RP_PRE before to RP_POST
    after as a clip (more than 10 frames), once simNow passes pend.t+RP_POST.
  - Playing: rpPlay(c, then) sets RP.on and body.rpOn (the pad, the action buttons, the tap ring and the corner set
    hidden). frame() hands each frame to rpStep(rdt) while RP.on, ahead of the match. rpDraw puts camX and the ball where
    the frame had them, draws drawPitchBase() (draw()'s first part, now its own function), the men by depth through
    SPRITE.drawRec (rpMan's plain bodies when the art's off), the ball, the goals' fronts, and rpChrome's band, then puts
    them back. rpStop() restores camX and calls then.
  - Straight after a goal: the celebration's countdown wraps its restart as go and calls rpAuto(go) first, which plays the
    last clip once (c.auto) and the restart after it. Off with window.__rpOff (the test harness sets it), __aiAll,
    practice or LAB.
  - Skipping: capture listeners on window. A pointerdown while one plays (not on #menuBtn) stops it and marks RP.eat; the
    click of that same touch is eaten (within 450 ms, and a new pointerdown clears the mark). Escape, Enter or Space stop it.
  - The pause menu: a REPLAYS button (data-pause="replays", shown while RP.clips has any) and #rpPauseList, rows from
    rpRows('pause') and BACK (rpback). rpPauseList(on) swaps it with #pauseGrid; openPause and rpReset call it with false.
  - Full time: frame(), at matchOver, asks rpFTWants() (any clips, not practice, the labs, __aiAll or __rpOff). rpFT(then)
    fills #htModal's card (FULL TIME, the crests and score, rpRows('ht'), and data-ht="ftgo": CONTINUE ▶ with a career
    fixture, then finishCareerMatch; PLAY AGAIN ▶ without, then newMatch). htGo runs rpFTGo while RP.ft is open. The
    canvas tap that started a new match waits while RP.on or RP.ft. newMatch calls rpReset().
  - Tests: classic-replay (new); _harness's STAR sets window.__rpOff = true unless a test set it.
- **v322: the computer on the ball.** (C) OB_SETTLE [8, 0.3, 1.4]: in obChoose, a pass 8 m or more forward is skipped
  while looking only past oneTouchMax x 1.4, and its first-time penalty is x 0.3. (D) obCtx: presser2/pr2 (the second
  nearest of theirs) and C.boxed (prD < OB_BOXED[0] 4 m or pr2 < OB_BOXED[1] 6 m); the ball-back costs (back, backHigh,
  backAfter, backOut) skip C.boxed; backPressed is gone. OB_RECYCLE [5, 0.8, 0.85]: obPoss[team].backT set in obExec on
  a pass 3 m or more back; for 5 s obUrge returns at least 0.8, and a ball back is x 0.85 more, boxed or not. (E)
  obTwoK(p, C, most) = 1 - most x statLerp((dribbling + ballControl)/2, 1, 0.5) x clamp((OB_TWO[0] 5 m - pr2)/2 m): hold
  pk x obTwoK(OB_TWO_HOLD 0.4), carry pk x obTwoK(OB_TWO_CARRY 0.12) when heading at either man. obChaseT(o, x, y, r, rt):
  a chase time from his current velocity (react rt, stop at ACC x turnBack x agility, then accelerate to sprintSpeedOf x
  legsOf); obOppT for keepers. aiTouchAim(p, intercept): in attemptCaptures' computer path before receiveTouch, not
  intercepts, controlled, keepers, a ball above WAIST, another side's last touch, their box or LAB; AI_FT_HEAD (nine
  headings from straight up the pitch), each at ftPush + FT_SIDE (+ his own run's carry), inside the pitch, his
  obChaseT (rt 0.1) at least AI_FT_MARGIN 0.3 s under all of theirs; value obVal x obRoom(obNearAt); taken over here x
  AI_FT_GAIN 1.12, or here x 0.9 with one of theirs AI_FT_SOON 0.7 s off; not when in stride that way already; seen at
  statLerp(offIQ, AI_FT_SEE 0.35 to 0.95) x statLerp(ballControl, 0.7, 1). directionalTouch(p, s, aim) then (no
  ftAim, no LAB, no grade). obKnockRunOpt(p, C) in obOptions: the presser 2.5 to 11 m ahead; spots AI_KR_LEN x
  AI_KR_SIDE m beyond him, AI_KR_IN 4 m inside the lines, 6 m on at least; his reach on the ball's way past (with the
  dribble exposure); no opponent's obChaseT to AI_KR_PATH points (reach x 1.5) under the ball's time there; the race to
  AI_KR_SHORT 0.9 of the weighted stop, margin >= AI_KR_MIN 0.2 s; P = clamp(0.45 + 1.2 x margin, 0.1, 0.9) x
  statLerp(dribbling, 0.85, 1); rel. obExec: aiSkillMove(..., 'knock', force {d, v, grace}) with a dribbling-graded
  spray (6 to 1.5 degrees) and weight (0.15 to 0.04); mkSkill's knock takes m.v and m.grace. Measured with a diagnostic harness (not in the suite; OVR 56 against a
  stand-in for you, 3 matches x 2 seeds each way): wins off R 6.4 to 3.1 a match; open forward balls left 62% to 46%;
  held with two within 6 m, tackled within 1.5 s 20% to 11%. Computer v computer, 3 matches each: at 56, possession 62%
  to 67%, shots 1.7 to 2.7, xG 0.42 to 0.71, tackled 3.3 to 1.7; at 81, tackled 11.3 to 7.0 but shots 4.7 to 1.3 (xG
  1.15 to 0.56), too few matches to read. 'ft' 31.7 a match (R), its side next 81%; 'kr' 1.2, 86%. A side on TACKLE
  goes in about half as often (classic-teamins: 26.5 a match against v321's 52.5; STAY IN FRONT 21 both). Tests:
  classic-aimoves (new).
- **v322: TRANSITION.** Two keys in TI_OPTS: trA (ph 'atk': patient, bal, quick, allout) and trD (ph 'def': back, bal,
  press), each last in its panel; TI_STYLE.gegen gets trD 'press'. TR_WIN is 5 s. own()'s lostBy block sets TRW[winner]
  and TRL[loser] to simNow+TR_WIN and clears the other two; trClear() runs in doRestart and after the kick-off's own().
  trWon(t) and trLost(t) give the row while its window is open, else 'bal'.
  - Without: counterPressOf reads trD (press TR_WIN, back 0, bal CONTROL POSSESSION's 2 s, else 0), and the swarm is
    trD 'press' (it was style 'gegen'). BACK: pressing() returns false, the man engaging plays as STAY IN FRONT does,
    nobody marks high (marksHigh), and every man more than 3 m upfield of his spot gets p.recover (a sprint).
  - With: in teamPlan, PATIENT clears every job's sprint, sets transitionT to 0 and the break off (in own()), and the AI
    sprint call drops any off-the-ball sprint but a loose ball. QUICK: MID and ATT jobs (not REST) take spaceNear from 6 m
    up their spot (onside), never back off it, and sprint with a.tr (p.planTr: sprints down to 20% stamina); DEF jobs
    don't sprint. ALL OUT: as QUICK, and DEF jobs go up to dp at a sprint. QUICK and ALL OUT hold transitionT at 5 s.
  - .shShRows scrolls (it already could) and gets .more, a fade, from shRowsMore; SH_ROWS_SC keeps where each panel was
    scrolled across a redraw, with the row touched in sight.
  - The drag's roll() rolls the side panel's list up and down when it scrolls that way (it only went sideways).
  - Tests: classic-transition (new), classic-tactics, classic-wideins, manager-sheet, classic-ui, manager-career.
- **v322: the Gameplan as the design canvas's J.** One grid for both tabs, career (#bpBody) and match (#mtacBody):
  :is(#bpBody,#mtacBody) .shT.shP > .tbMain, columns minmax(0,1fr) and clamp(244px, 33%, 300px), rows minmax(0,1fr) and
  62px. .shPf (col 1, row 1) is the whole pitch; .shBar (col 1, row 2) holds shPhSeg(ph, 'ctphase' | 'mtph'), the
  WITH BALL / WITHOUT toggle (.shPh .shPhB), and the plan's chips (shPlanHtml / mtPlanHtml, no .mtGoW). .shSide (col
  2, both rows): on TEAM SHEET .shSide.shDock, .shSdHd (SQUAD and BEST 9 .tbBestS; in a match SUBS and .shSdN "N
  LEFT" with SUB_MAX pips, i.u for each used or planned), .shDockW > .shDockL (a list wrapping down, overflow-y auto,
  shDockMore's .more fade now for either way), then .shDkQs (QUICK SUBS) or .shSdFt with mtGoBtn(); no shDkNote. On
  TACTICS .shSide.shSheet: .shShHd (INSTRUCTIONS, em.shShPh WITH / WITHOUT THE BALL), .shShRows, .shNote (the last
  touched row's tip, its option's name in bold; TI_OPTS[k].tip), and c.foot (the match's .shSdFt). .shOpts.n4 is 2 x 2;
  .shTi.off is a 24 px bar, its options hidden. shSheetAt returns null (the sheet no longer slides); the dp stepper and
  the lines' rail are gone (the rail's pointerdown handler finds nothing to start on). TI_TAG {dl: 'BACK LINE', loe:
  'ENGAGE', dp: 'DEF HEIGHT'}; tiTagTxt(k, m) adds the metres only while SH_DRAG_K === k (set on the pitch drag's
  pointerdown, cleared at its end). shInsPf: lo 3, hi 97, tx -50% unless the tag is pinned left or right; shInsDraw
  keeps the tags in the box and the dl and loe tags apart. Cards: .selRow.shTile.pc 88 x 38 (face 28, rating 16 px,
  position 9 px, name 12 px, .shCond along the foot, tired and spent as inset rings), 78 x 34 in .shPf.sm and 68 x 30
  in .shPf.xs (an eighth smaller than first built: at 667 px wide five columns of the old 76 px card didn't fit); bench tiles a third of the panel wide, 60 tall. Under 760 px wide the bar's toggle is 92 px and its chip
  values 13 px. TI_DL [10, 50], TI_LOE [25, 80], TI_GAP 15 (v112-v321 15, 30, 14). #qsWrap.open z-index 8. The match's
  Gameplan buttons say GAMEPLAN. Tests: classic-ui, classic-tactics, classic-teamins, classic-qsubs, classic-exh,
  classic-wideins, manager-sheet and manager-pages to the new layout.
- **v321: the computer's sliding finish.** aiSlideShot(p), from the AI frame loop ahead of aiBrain, for every man but
  controlled (not in the lab or practice): state normal, tackleCd 0, the ball nobody's (not owned, not in a dribbler's
  grace, no gkHold, no restart, z <= 30), within PA_D + 8 m of their goal line, PA_HW + 4 m of the middle and 8 m of him;
  a look every AI_SS_LOOK (0.1 s); onside; keen on a look at statLerp(offIQ, AI_SS_KEEN 0.25 to 0.7); slideShotFor(p)
  (SHOOT's own test: not when he's there first on his feet) with obXg0 at the hit >= AI_SS_XG (0.08); no man of his
  side's meetTimeOf <= S.t + 0.1. His timing: e uniform in +-statLerp(offIQ, AI_SS_ERR 0.24 to 0.1) s, and he slides
  at ballAt(max(0, S.t + e)) (e > 0 early); p.ssScuff = 1 - AI_SS_SCUFF (0.5) x min(1, |e|/0.24), slideShotStrike's
  accuracy x p.ssScuff for any man but controlled. Its own branch of the frame loop, else if(aiSlideShot(p))
  stepOutfield(p,0,0,dt), ahead of aiBrain's. slideShotStrike aims the computer's at clamp((YC - p.y)/(GOAL_W * 0.9))
  (yours by curIy, as before). startSlideShot's SLIDING IN grade in the slider's colour. Measured (diag, 16 games, the
  stronger side R): 21 started, 16 struck (10 with |e| >= 0.03), 5 whiffed; with e pinned at 0, struck about 7 in 10 as
  well (the ball touched first, or the keeper there): timing tells across him, little on a ball at him. Tests:
  classic-looseshot (the computer's striker at full stretch slides in and strikes it, the look's roll and his timing
  pinned; a roll of 0.5 his at Off IQ 10, not at 1; 0.1 s early, met and scuffed; 0.12 s late or 0.25 s early, no shot;
  not with it at his feet, not 32 m out; your man never without K).
- **v320: the computer attacks.** breakSt[t] gains on (a break) and who (the man who won it). own(), on a change of
  hands: brkOn = the counter style, or uW < FW*BRK_U (0.65) and oa <= BRK_OA (5) (their outfielders goal-side of the
  ball); transitionT 4.0 for the counter style, BRK_T (3.0) for a break, else 2.0. onBreak(t) = transitionT[t]>0 &&
  breakSt[t].on stands for every off==='counter' && transitionT>0: obMods (tr; its numbers now max/min to the counter
  break's 1.6 fwd, 0.45 tempo, 1.3 carry, 0.7 risk, 1.25 range, patience 2, gain 3, the same for the counter style's 1s;
  gegen's won-it-high boost only off a break), obPassOpt (the break's tilt ahead of the style's own; the second counter
  branch, never reached, gone), obSprints, a centre-back's 0.85, obOptions' keeper pass, stylePlan, aiBrain's burst in
  behind. updatePossConf extends any break while the ball goes forward (10 s counter, BRK_RUN 7 s else). blockSpot, isCpu
  only: the top ATT's u >= min(uB + OUTLET_AHEAD (10 m), the offside line's u - 1 m) as well as FW*0.45; the next, top2,
  >= FW*OUTLET2 (0.4) while uB < FW*0.34. wonIt(p,C): breakSt.who===p within WON_T (1 s), prD < WON_PR (130): obStart's
  look x WON_LOOK (0.35) and pressed; obHoldOpt's pk x WON_HOLD (0.85); obCarryOpts weighs every heading at his sprint;
  obMove sprints. OB_AGGR.backOut 0.8 (a ball back from past 2/3 of the pitch to short of it) and cutK 1.2 (from deep
  and wide into the box, no more than 40 px forward). obShotOpt: lsKeen = clamp((urge - LS_URGE 0.7)/0.3) x
  clamp((longShots - 5.5)/4.5); its floor OB_SHOT_MIN - (0.04 - LS_MIN 0.02) x ls; ev xg x (1 + LS_K 0.5 x ls).
- **v320: a day's floor.** COND_FLOOR 0.03: mgRest steps day by day, cond += max((1 - cond) x k, COND_FLOOR) (a part
  day pro rata), capped at 1, deleted at 0.995 as before; k as before (COND_DAY, Reliable, wear). Tests: manager-career
  (fully worn, a day back 3 points at 60% and at 90%; a fortnight from 60%, fully worn: 1).
- **v320: overpriced.** mgAiBids: OVER_BID [0.9, 0.25]; with ask > val, f = min(ask, val x (0.9 + rnd x 0.25)), then
  x prem as ever. Tests: manager-signing (at 130%, the mean fee 0.92 to 1.1 of his value and none over the ask).
- **v319: recovery 5% faster.** COND_DAY = v291's [0.16, 0.18, 0.2, 0.22, 0.25] x COND_FAST (1.05). Tests:
  manager-career (a day back: 16.8% with no physio, 26.25% with the best; fully worn 2.69% of the 40% short).
- **v319: a bargain draws a crowd.** mgBargain(d,p,ask): b = clamp((1 - ask/mgValue)/BARGAIN_AT, 0, 1), BARGAIN_AT 0.5;
  0 for no ask or one at value or over (wantsOut asks mgValue, so 0). mgAiBids: the first bid's chance (0.5 +
  BARGAIN_P*b)*k, BARGAIN_P 0.4; the bid itself a closure, bid(), its fee ask*(0.82 + 0.16b + rnd*(0.26 + 0.01b))*prem
  and its club from the fitting ones not already bidding; then up to BARGAIN_MORE (2) more, each while b>0 and rnd <
  BARGAIN_EACH*b*k (0.6), stopping at the first with no club left. b 0 draws no extra random numbers. Tests:
  manager-signing (2000 weeks at value, 60%, 130%).
- **v318: the match's Gameplan; the sub's word; snatched misses.** MT is {team, phase, drop, pre, fromHT, view:
  'sheet'|'tac', card} (view 'tac'|'swap', off, on, sel and arm before). The Gameplan's helpers take a root and their
  data: shInsMen(S,who,o,ph), shInsPf(men,o,ph,nk), shInsDraw(root), shPitchFit(root), shDockNote(root), shInsHtml(c)
  (mgInsTab wraps it for the career), shInsPut(root,html), shCardOf(m) (shCardHtml wraps it; m.gkit the keeper's kit).
  291 rules widened from #bpBody to :is(#bpBody,#mtacBody). mtSpots(t,ph): a Map by squad index, the keeper then
  careerSlots(formFor, ph, widthSnap) paired with LINEUP. mtSheetHtml(t): .selRow.shTile.pc|bn with data-mk
  gk|field|bench, data-si, data-ln and data-pos; the men off .shNt.mtOff in .shDkNt, no data-mk. mtCardHtml(t,si,S):
  shCardOf with fl STAMINA, at mtRating and the match's words. mtPlanHtml: SHAPE, WIDTH, STYLE and mtGoBtn. mtTacHtml:
  shInsHtml with a.ti 'mti' and a.ph 'mtph', ro for their side. Gone: mtPos, mtTok, mtCard, sixVals, legCol,
  mtTacPanel, mtSwapPanel. openMatchTac(pre,view): view 'tac' or 'sheet', else TACTICS once kicked off and TEAM SHEET
  before. pxDrag on '#mtacBody .shT:not(.ro) .shTile[data-mk]': lift shows each target's rating (qpNo on the rest),
  over a preview and a shOnTag, drop mtSwap. The lines' rail drag's ctx(el) takes the match's (TI.G; TAC.G.def from
  tiPosture, keepTI, renderMatchTac) or the career's. #mtacOv's head copies #bldgPanel's (.bpTopBack, .bpTab).
  #qsMsg sits at right:calc(100% + 6px), top 0, the chip's height. shootAt: the one-on-one snatch gone (oneOnOne,
  OO_SNATCH, OO_FAR, SKY_SHARE); a snatched volley (VOL_SNATCH*vd*(1-0.4*acc), 0.6 at most) takes m=random^MISS_POW
  (4): MISS_OVER (0.55) of them cross the line at GOAL_H+ball.r+2+MISS_UP*m (90 px), the rest wide of their post by
  GOAL_W/2+ball.r+2+MISS_WIDE*m (70 px). Tests: classic-exh, classic-tactics, manager-touch, classic-midfield,
  classic-copies, classic-teamins, classic-ui, classic-snatch, classic-shots.
- **v317: NOT TAKEN two high; MG_MAX 22.** mgSheetTab's tile(k,sp,nt): nt adds .shNt; the men not taken go in .shDkNt
  (grid, grid-auto-flow column, two rows, 54px columns, gap 4) after the NOT TAKEN label (margin-left 4, 8 before).
  .selRow.shTile.bn.shNt: width and height auto (the grid's cell, 54x33), padding 1px 2px 5px; its .shFW stays in the
  markup (shPreview copies innerHTML both ways) but is hidden; .shCond 2px at 2px. shPreview's tag on a .shNt is NAME
  OUT (LEFT OUT on a bench tile). shDockNote (from shPitchFit) adds .cut (display none) to .shDkNote unless it fits whole
  at scrollLeft 0. .shDkQs 64px (118 v316): its .shCh a centred column, .shChI order -1, the .shChT i width
  min-content (QUICK over SUBS). MG_MAX 22 (21 v124-v316). Tests: manager-sheet (the .shDkNt box: no face showing, half height, two
  rows, ceil(n/2) columns), classic-ui (22 men: bench tiles one size, men not taken another, half as tall; at 844 all in
  the strip, no ›; 23 men all in view or the › showing; QUICK SUBS 56 to 72 wide), manager-career (22 PLAYERS OF 22; rest 14-21; listKs reads into .shDkNt).
- **v316: QUICK SUBS on the Team sheet.** mgSheetTab's .shDock is .shDockW (flex 1, .shDockL inside) then .shDkQs (flex
  0 0 118px): one .shCh, data-mg shqs reading N OF SUB_MAX with ▲, or in qpMode lit (.on), data-mg qpmode, ✕ STOP (the
  in-strip .shDkStop gone). The strip's note shows only out of qpMode, hidden under max-width 700px. shPlanHtml(d,ph)
  takes no qm and returns SHAPE, WIDTH, STYLE (STYLE's .shChW grid-column 1 / -1). mgInsTab draws no shQsPopHtml; the
  pop-ups are the Team sheet's alone. MGUI.qpFrom gone: qpat stays on the tab, gpSelTap's pairing sets MGUI.shQs on
  'plan', qpmode just clears it. Tests: classic-qsubs (the chip in the dock, the flow on the Team sheet), manager-sheet
  (three chips; the dock's one chip; ✕ STOP lit on it), manager-pages (QUICK SUBS@end), classic-ui (the chip right of
  the strip, on screen, 80x44 or more).
- **v315: TACTICS, the plan's chips, the card's rail, the pitch fit.** MG_BLDGS.plan.tabs ['Team sheet','Tactics'];
  paintBuilding renders mgInsTab for 'Tactics'. mgSheetTab's dock is .shDock > .shDockW > .shDockL alone (no .shSeg2;
  MGUI.shDock unused). shPlanHtml(d,ph,qm): .shPlan (absolute, bottom 6, 70 high, z 7, opposite .shSheet) > .shChips,
  2 x 2: SHAPE, WIDTH, STYLE drops (tbMenuHtml) and QUICK SUBS (shqs, or ✕ STOP in qpMode). shQsPopHtml(d,qm): qpPopHtml
  for MGUI.qpEdit, else the three (MGUI.shQs), on either tab. qpat on Tactics sets MGUI.qpFrom and curTab.plan 'Team
  sheet'; gpSelTap's pairing and qpmode's STOP go back to it; a tab tap clears it. .shRail sits in .shSheet after
  .shShRows (36 high, inset edge), .shRlTg centred on the strip (translate(var(--tx),-50%)); shInsDraw's shade and
  spacing and the drag IIFE's rAt unchanged. shSheetSlide fades .shPlan in. TI_OPTS.eng.ph 'style' (no row; tiClean
  keeps the style's); aline opts line / press (tiClean drops a stored conserve to the style's); Paris Eiffel aline
  'line'; the engine's conserve paths unreachable. mgInsTab: no .shStrip, count, .shTipBox or SH_LNOTE; case 'tiusual'
  gone. qpPopHtml: a .gpTogs row (.gpBoth, its .two switch disabled unless both whens; .gpAuto), then switch rows for st
  and mn (.gpTog gone). shCardHtml's .shFitBar has no <u> marks. shPitchFit: gy=h+up+2 (the badge counted), a line too
  tall staggered (line mode), then x mode pushes sideways; the size steps down while worst>=.5 or a man moved more than
  h*.4 (.35 before); tiles carry data-ln; before the clamp, a line (data-ln) past lo or hi is shifted whole by as much
  as the other end has room for. @media (max-height:370px): .shShRows gap 2, .shTi gap 1, .shTiL 11 high,
  .shOpts / .shOpt 20 high (rows 186 of 186 at 844x340, 175 of 175 at 852x329). Tests: manager-sheet (the tabs, the four chips, + ADD over and back, the rail
  in the card, the slide), classic-qsubs, classic-tactics, classic-ui (every shape both ways; apartTiles' fill: COMPACT already reaching strip to foot on a short pitch), classic-teamins (ENGAGE
  WITH by the style), classic-clubs (Paris), classic-copies, manager-pages, -career, -select, -touch.
- **v314: CUT, and the quick sub pop-up's switches.** sqSum's foot is .sqFoot.cut (1fr 1fr 1.4fr, 6 apart): SELL,
  button.tplBtn.warn[data-mg=release][data-cut=1] CUT (the red of .mgBtn.warn, its ic close), NEW DEAL. mgAct 'release'
  reads ds.cut for its words ("Cut X?", yes 'Cut', "has been cut."); the checks (mgCanLose) and the cost (mgReleaseCost,
  mgRelease) are unchanged. qpPopHtml: no tplLbl; sw(on,a,c,x) makes button.gpSw[role=switch][aria-checked] with an i
  knob (44 x 24, the knob 18, left 3 or 23; .on orange with a white knob; .two a dark track with an orange knob either
  way); .gpBoth is a .gpPopRow of span.gpSwW EITHER, the .two switch (data-v the other way, so a tap flips it) and
  span.gpSwW BOTH, the one it's on .lit; .gpAuto is the label and the switch pushed right (margin-left auto); .gpPopX is
  gone; .gpPopNone is 32 high, the row's height. The handlers (qpboth, qpauto) are as they were.
- **v313: SQUAD or PLAN, the discs, the instructions on the pitch, keepers' fitness.** The dock: MGUI.shDock 'squad'
  (the default) or 'plan' (data-mg shdock); dk is forced to squad while qm (PLAN disabled), and the drag's live line sets
  it to squad. MGUI.shList, shlist and v311's flipAt hover are gone. .shSeg2 holds the two .tplSegB with a <b> each (nB +
  nO, the form). SQUAD is .shDockW > .shDockL[data-v=squad]: .shDkLbl BENCH n, the bench tiles (k n8 to nb-1), .shDkLbl.nt
  NOT TAKEN n, the rest; .shDkNone for an empty part; then .shDkNote (three spans, for J1) or button.shDkStop[data-mg
  qpmode] ✕ STOP. The discs: .selRow.shTile.pc is a ring .shFW (img.shFace) with the .shTO badge and the .shTM plate
  (.shTN, shBar); .tired and .spent recolour the ring; shFaceW. shPitchFit steps the box down to .sm (78 x 48) and then
  .xs (66 x 40) when the push can't separate them or moves one more than 0.35 of its height from where it stood (its spot
  clamped into the box); if even xs leaves an overlap (four in a line on a pitch 200 px tall), run(true) carries on from
  where the push left them, pushing every pair still overlapping sideways, so the line staggers. A disc carried (the drag's clone, appended to body) takes g+sm / g+xs from its .shPf, and the sm
  and xs rules are written :is(#bpBody .shP .shPf.sm .shTile.pc, .shTile.pc.pxGhost.gsm) so they reach it;
  .shTile.pc.pxGhost has no box-shadow (a drop-shadow filter) and its .shFW the lit ring. The instructions: mgInsTab(d) returns
  .shI.<ph> with .shPf[data-shlines=ph] (shInsPf: svg.shDraw for lines and arrows, .shGh ghosts, .shThem opponents,
  .shDot[data-ri] (.hot lit, .gk), .shTg tags; a line's tag is .b.near[data-shtag] and a handle for it), .shStrip
  (.shChg N CHANGED or AS USUAL, .shReset tiusual), .shTipBox (.shTipH: label · value and .shUsual; .none: two short
  spans) and .shSheet (.shShHd: INSTRUCTIONS, .shShSeg data-ctphase, .shShX data-tab Team sheet; .shShRows of
  .shTi[data-tirow] with .shOpt[data-cti][data-v], .on the one in force, .n4 for four choices; .off rows disabled with an
  em; atk's dp row − .shOptV +). shInsMen(d,o,ph) places the nine (without the ball by tiBlockAt and each group's mean,
  capped to stay in sight; with it from dp); shInsPlan(men,o,ph,k) returns hot, hl, yl, arrows, ghosts, them and tags for
  the key touched (SH_INS); shInsDraw() draws in px (markers #shAhY and #shAhW, arrows trimmed at both ends) and then
  keeps dots and tags off the sheet and the two line tags apart; shInsLive(d) repaints the pitch, the note and the rows
  (scroll kept) during a drag. The drag: pointerdown on .shPf takes the tag's line, else the nearest line within 7% of
  the box, captures the pointer, and on each move calls tiSet on st.d.ti read afresh (ensureForms replaces d.ti on every
  paint); its end saves and paints. Post-paint calls gpFitName, shPitchFit and shInsDraw (and resize does). Keepers:
  KEEP_EASY 0.25, KEEP_TIGHT 0.8, KEEP_REST 5, isKeep(p) (role GK). condTire costs a keeper condCost x share x
  (p.kd set ? KEEP_TIGHT : KEEP_EASY) and sets p.kd 0; mgRest adds the days to p.kd and at KEEP_REST deletes kd and wear
  (yours and the computer's); mgFreshen deletes kd; wearTxt tells a keeper five days clear it. In a live match keepers
  have no stamina to lose (they don't go through stepOutfield). Tests: manager-sheet (the dock and its SQUAD, the
  instructions sheet, its drawing, drags, stepper, ✕, reset), manager-career (keepers: the two costs, wear cleared,
  97% or more with a game a week, under 85% in a busy season), classic-tactics (the sheet's rows, choices, line drags by
  tag and on the pitch), classic-ui, classic-qsubs, manager-pages, manager-select, manager-touch, manager-injury,
  classic-copies.
- **v312: the team sheet as a pitch.** mgSheetTab(d) returns .shT.shP: .tbMain holds .shPf (the pitch, absolute,
  80 px off the box's foot) and .shDock. The field is shPitchSvg() (cached in SH_SVG; viewBox 0 0 100 100,
  preserveAspectRatio none, lines non-scaling): the apron, the grass, six lighter stripes, nets, lines and the centre
  circle, all through shAt(u,v) (u along from our goal, v across from the far side; SH_FY0 21 and SH_FY1 97 the far and
  near touchlines, SH_FW0 76 and SH_FW1 97 their lengths, in % of the box). A man's tile is tile(k,sp): a .selRow.shTile
  (so the selection drag takes it unchanged) with data-k, data-ri, data-o (his own rating) and data-np (natPos); .pc on
  the pitch (104 x 42, translate(-50%,-100%) at shAt(1-sp.y/100, sp.x/100)) and .bn in the dock (56 x 70); .shTO his
  rating there (ovrShownOf), .shTP natPos coloured FIT_COL[fitCls], .shTN surname, shBar, .shTQ QSn; classes .tired,
  .inj, .at, .qpCan/.qpNo/.qpOn, .paired. .shStrip: .shTip (.go while carrying or planning), .shUnder (.ok: ALL FRESH),
  best8. The dock: .shSeg2 (shlist), .shDockW/.shDockL (overflow-x auto; .more when it scrolls on, shDockMore), .shChips
  (3 x 2: data-tdrop form/width/style with tbMenuHtml inside .shChW, opening upward; SHOWING data-ctphase the other
  phase; INSTRUCTIONS data-tab with tiChanged(d), now shared with mgInsTab; QUICK SUBS data-mg shqs, or qpmode as ✕ STOP).
  MGUI.shQs (shqs on, shqsx off; qpat and qpmode clear it; gpSelTap sets it again after a pair on the Team sheet) pops
  .shQsPop with the three .gpQs.shQs tiles (data-qk, or empty data-mg qpat). Pop-up order: qpEdit, then shQs, then
  shCard. shPitchFit() (after gpFitName in paintBuilding, on resize and on scroll) pushes overlapping tiles apart in
  pairs (gaps w+4, h+3), keeps them under the strip and inside the box (80 rounds), else .shPf.sm (84 x 34). The selection
  drag: LIST covers .shDockL (scrollLeft kept on repaint), roll() scrolls it sideways, and shPreview(a) copies the target
  tile's innerHTML into the lifted one with .shPrev and a .shOnTag (ON HERE, TO THE BENCH, LEFT OUT), restored from
  st.pv; .selRow.shTile.pxGhost keeps z-index 400. tokSpots/tokSlide include the pitch's tiles (a -100% base). The
  card's six: .shSixA of .shSG[data-grp] (.shSGH name and mean; .shSGP rows, a stat each with .shSGB; .one: a single bar);
  sixOpen no longer used by it. The old sheet's CSS (rows, chips, small pitch, steppers, the six's accordion) is gone,
  which also ends the card's FITNESS figure always showing green. .gpPopC.tplBox is solid (rgb 20 26 44), so the pitch's
  men don't show through a pop-up. Tests: manager-sheet rewritten; classic-ui, tactics,
  qsubs, career, injury, pages, select and touch follow the pitch (classic-ui lets .shDockL scroll sideways).
- **v311: the team sheet.** curTab.plan is 'Team sheet' or 'Instructions' (MG_BLDGS.plan.tabs); mgSheetTab(d) and
  mgInsTab(d). mgSheetTab: sheetSpots(d,ph) (ri to role, pos, lbl, line, x, y), rows .shRow data-k in selList order
  (.nine, .inj, .qpOn, .paired, .qpCan/.qpNo, .at while a man is carried, MGUI.shDrag: the others at his spot or him
  at theirs), MGUI.shList 'bench' or 'rest' (data-mg shlist; a row held 380 ms over the other half opens it, flipAt in
  the row drag, which repaints keeping the row lifted), .shQs tiles (data-qk; empty ones data-mg qpat), .shDot per man
  on the small pitch (data-tac, data-ri; .tired under FIT_OK, .on for the man picked), the steppers (data-cstep,
  .shVal data-tdrop with tbMenuHtml) and best8. A tap with nothing picked sets MGUI.shCard (roster index):
  shCardHtml(d,ri) in a .gpPop.shPop (data-mg shcardx closes; the card data-mg qpstay): .shKit (bodyImg on his kit,
  rating at his spot by FIT_COL, perkChips), .shFitB (condOf; good, mid, low or inj; ticks at FIT_OK and 0.65), .shSix
  from SIX or SIX_GK with sixOpen (data-six, opened in the careerHub click before data-mg), .shWhere from SH_WHERE
  (eight spots, plus GK for a keeper) with fitCls f0 to f3 (his spot ringed at the first of a two-way pos such as
  CB/FB); no buttons on it (SWAP HIM, QUICK SUB and SQUAD CARD came off before release). The header's tip reads TAP
  FOR HIS CARD · DRAG TO SWAP, and PUT HIM ON A MAN: THEY SWAP while one is carried. A row tapped calls quiet() before
  gpSelTap: on a finger the click after the tap landed on the card's backdrop (data-mg shcardx) and shut it, on the
  lower rows. shDotsFit (after gpFitName in paintBuilding, and on resize) measures .shDots (inset 8px 4px) and pushes
  apart numbers whose squares touch, along the axis they're furthest apart on (same line: sideways), clamped to the
  pitch; if any still touch, .shDots.sm makes them 16 px. mgInsTab: TI_OPTS rows by phase (.shTi, .off without the
  need W or WM, .shDotC when changed), THE LINES with nChg (rows, lines moved, dp moved), tiPitchHtml(o,'cti',false)
  and (…,'atk'), the tip (tiNoteK) and tiusual. The back line's top: TI_DP [40,75], ti dp default 60 (tiDefault,
  tiLines clamps, tiClean takes an old dpush through TI_PUSH deep 40, half 50, bal 60, high 70), pushOf = dp /
  PITCH_LEN; the atk pitch's .tiL.dp line and BACK LINE UP TO tag drag k 'dp' (data-tiph atk), with a .tiZone hatch
  and three def dots. The fitness paper's and fitWarn's slip reads TO TEAM SHEET and opens the Team sheet. Tests:
  manager-sheet (new); classic-wideins (dp); copies, fitwarn, fitreport, injury, select, pages, touch, career, qsubs,
  ui and tactics follow the new tabs.
- **v310: before kick-off.** mgAct 'play' and 'sim' call fitWarnShow(d,a) first (not with ds.sure, nor window.__fwOff,
  which the test harness sets unless fitWarn: true). fitWarnShow: no next game or an empty fitPlan(d) -> false; else
  #paperWarn's .pwCard gets a cutting with no note or papers under it: stamp BEFORE KICK-OFF, title FW_NW[n] of your nine
  is/are under 85%, a .pwRow.fw per man of fitPlan (PW_ROWS 4, then "and n more"; data-pid; i natPos · pct, .dn under
  FIT_TIRED else .wn; b name and · worn at WEAR_SHOW; em.up IN: SURNAME pct, or NOBODY FRESHER), the dim line, slips
  data-pw play or sim (PLAY ANYWAY or SIMULATE ANYWAY) and sel (TO SELECTION). #paperWarn's click: sel opens plan on
  Selection; play and sim call mgAct with sure. CSS: .pwRow.fw 78 px first column, ink, .dn red, .wn amber, em.up green.
  Tests: manager-fitwarn (new); _harness.mjs's fitWarn option.
- **v309: the SUBS chip remade; LATER puts a transfer paper down.** #qsBtn: a .hW well (the .qsIco pixel arrows), .hP
  (SUBS over #qsPips, a pip a sub of SUB_MAX: on, .wait for SUBS.G.q, .used), #qsHot the count of tired, trig or hurt
  men (.hot rings the chip), .open while the box is down. qsRender: #qsDrop 256 px under the chip, clamped to the
  viewport; .qsHd (QUICK SUBS, n LEFT or n AT THE BREAK, .qsX data-qs close); a .qsRow a suggestion, two lines (off with
  ✚ if hurt, stamina bar and % or HURT, on; v2 pos rO ▸ rI, rO round(r0*qsLegs(cap)), rI round(r1*qsLegs(cond)), .up
  when better, AT THE BREAK while waiting), stripe tired, plan or hurt; empty: .qsNone and the qsForce row
  (data-qs force); .qsAll always. qsDo's #qsMsg: i.up NAME ON, i.dn NAME OFF. Papers: LATER_KINDS offer, bid, bboffer,
  loanout, loanin; 'later' with lvOf(d,'market') moves the paper from d.pile.list to d.later (laterLeft prunes by
  pileLive), else to the bottom as before. pileBuild skips offers and bids already down. Transfers, Offers (mgOffersTab):
  the PUT DOWN well and a .mkDown slip a paper, READ IT (data-mg trayopen) opening it in #pileModal alone (MGUI.trayX:
  pilePaint shows that paper, PUT DOWN stamp, no LATER, no note; answered or lapsed, trayShut repaints the building;
  BACK leaves it down). The Offers tab's data-n, and hubWaiting's market count adds the put-down papers that aren't
  offers or bids. Tests: classic-qsubs (head, pips, badge, rows at 256 px, the on-the-day ratings, AT THE BREAK),
  manager-flow (No one’s tired yet, FORCE SUB), manager-papers (LATER puts a bid down), manager-later (new).
- **v308: the fitness report.** pileMatchday ends with {k:'fit', sw:[]} after the table (PILE_STAMP fit 'THE FITNESS
  REPORT'). fitPlan(d): the nine (gk and atk) under FIT_OK 0.85, least fit first; for each, the pool (not in the nine,
  not inj, GK for the keeper only, condOf at least FIT_GAIN 0.1 over his) not yet used, best by condOvr(ovr at his spot
  via fitAt: careerSlots(formation,'atk')[j], ovrAt(role, spotFit)), or none. fitSwap(d,a,b) swaps one man of the nine
  with one not in it through gk, atk, def and bench, then benchSort; it refuses both in, neither in, or the incoming man
  hurt. pileBody 'fit': facts THE NINE / TIRED (under FIT_TIRED 0.7) / WORN (wearOf at WEAR_SHOW) / THE BENCH (the
  uninjured five), the .plMor.plFit grid (column flow, three rows, GK/DEF/MID/ATT order; .in green for a man brought in
  here), FIT_ROWS 3 plRows with frest1 (REST HIM), x.sw rows with fback (PUT HIM BACK), slips next, fsel (TO SELECTION:
  done, plan building on the Selection tab), frest (REST ALL n, two or more). PILE_READ {next, fsel, frest}: a paper
  whose buttons are all in it is one to read in paperWarnShow. The hub's tired warning names Gameplan · Selection.
  Tests: manager-fitreport; manager-deadline expects table, fit on matchday.
- **v307: shorter button memory; a shot's drag by where it's struck.** queueOneTouch keeps oneTouch ONE_TOUCH_MEM
  (1 s; simNow+2 before). oneTouchStep (passStep, every frame, before crossFlush) drops it once it's not his
  controlled man's, past until, the ball owned or in a keeper's hands, or off its way for over ONE_TOUCH_OFF (0.15 s
  of frameDt, o.off): on its way means comingMyWay() or incomingAny() or within controlROf + ball.r + 40 of him.
  SHOTQ_T 1.6 to 1.0. shotSkidAt(team,x,y): SHOT_SKID 0.3 within SKID_NEAR 700 px of the goal's middle, 1 from
  SKID_FAR 1000 px, linear between; set as ball.shotSkid wherever shotT is (shootAt, the header, the shooting lab's
  shot), and the roll's drag is P.friction × ball.shotSkid while shotT > 0 (× 0.3 before, wherever it was struck).
  curlSwing / curlPath take the skid so a bent shot's aim allows for it. Tests: classic-memory, classic-skid.
- **v306: their subs; full-backs and keepers by level.** aiBench(club,xi): BENCH_N of its fit men not in the nine,
  its next keeper first, then by condOvr; careerSquad takes it as a fourth argument and puts it after the nine, so
  mtBench('R') is its bench. aiSubs(ht) runs each frame after subsAtBreak (and at the half-time whistle with ht):
  once a break (AIS.brk, cleared with the ball in play), with SUB_MAX-SUBS.R.used left and the bench's outfielders:
  isHurt men first (any minute; the bench's best by mtRating at aiSlot × qsLegs(cond)); then, from AI_SUB_MIN 55 or
  at half-time, men under AI_TIRED 0.7 (AI_FLAG 0.85 from AI_LATE_MIN 70), most tired first, when that best beats
  mtRating × aiLegs(cap) + 1 (aiLegs = 0.5 + 0.5c), keeping one sub while under AI_KEEP_MIN 75; AI_SUB_AT_ONCE 2.
  matchSub('R') does the swap; aiSubSay writes #qsMsg (.them, amber, TEAM.R.code first, lines joined). After it:
  mgTireGame and mgRateGame read SUBS.R as they did; mgTheirSubsOn adds the men who came on to mgCredit (a game each).
  Prices: VAL_POS FB 0.55 and GK 0.5 at the top; VAL_LOW FB 0.85 and GK 0.75; valPos lerps from VAL_LOW at MG_LEVEL[1]
  (57) to VAL_POS at MG_LEVEL[4] (81) by p.ovr (valKey: natPos, else the role's). Tests: manager-theirsubs (new),
  manager-transfers (the prices by position at 55, 66 and 82).
- **v305: wear; sponsor lengths, buyouts and rivals.** Wear: p.wear 0..1 (wearOf). condTire adds cost×share×WEAR_GAME
  (0.25); mgRest's k is ×(1-WEAR_SLOW×wear) (0.6); wearOff halves it (WEAR_OFF 0.5, deleted under 0.01): mgTireGame
  clears it for every man of the club who didn't play that game (live: share 0 or not in SQUAD; simulated: not in the
  xi), mgNextWeek for every man (mgWearOff, before its days), mgFreshen all of it. The cards: Fitness 78% · WORN (sqSum,
  from WEAR_SHOW 0.25, wearTxt in its explanation), mgTalk's "· worn down", plFit's title, a hub warning for starters at
  0.5 or more. Sponsors: an offer's o.n1 holds its terms at a year; spLenSet(o,yrs) (0.5 to 4 in halves) scales wk, t's
  money fields (SP_MONEY) and m's amounts by spLenF(yrs) = 1-0.05×(yrs-1); spOfferFor draws yrs from SP_LEN[sz]
  ([0.5,1.5], [0.5,2], [1,3], [1.5,3.5], [2,4]). spNowT(d): seasons gone (0.5 at the winter break, md/26 in the league);
  spUntil = ceil((now+yrs)×2)/2, so a deal's until may be x.5 (the winter break of the season after). dealsExpire(d,half)
  runs at the winter break too (now = season-0.5; until <= now ends), paying dealHalfBonus (counts halved, pos and crowd
  as they are, half the amount). spBreak = r10(0.4 × wk × (until-now) × 26); spEnd(d,key) (key: the place, or b and a
  board's index) pays it to the books' sponsors. spAvail (the place exists) and spOpen (and is free); spOffers calls
  about a taken place with SP_RIVAL [0.02 + 0.02 a week, at most 0.15], one a week; spSign on a taken place spEnds
  spRivalOf first (the place's deal, or the board cheapest to end), refusing without the money. dealBonuses pays the
  boards' m too. The Sponsors box is .tplScrolls (a .tplScroll plPane, plFoot counting .spDeal); offers get a .spLen
  line (data-stad splen) and a .spRep line; deals a .spEndL line (spend, then spendgo / spendno, MGUI.spEnd); the
  papers' card a FOR − + (data-pile splen) and a rival's line. Tests: manager-career (a game's wear, a worn day, wear
  off, the never-rested side sliding), manager-money (lengths, ends, spBreak, rivals, signing over a deal, END, the
  winter break, the scrolling list).
- **v304: sponsors pay by results.** spOfferFor still draws o.wk from SP_SIZES (the flat fee) and adds o.t from
  spTermsFor(d,place,sz,wk,R): a kind from SP_MIX[sz] (local {steady}; town {steady 5, target 3, top 2}; region {steady 2,
  target 3, top 3, run 2}; nation {target 2, top 3, run 3, big 2, reach 2}; world {top 3, run 2, big 3, reach 3}), set
  from wk and spExpRank(d) (its top nine's ovr rank in its league, moving toward mgPos by 0.7×md/26) so a club finishing
  where expected comes out about SP_EDGE×wk. steady: 0.55wk a week + 0.25wk a league point (0.9; a champion about 1.06,
  the bottom side 0.75). target: 0.6wk + DEAL_BONUS2 {1:[14], 2:[7,18], 3:[5,13,22]} weeks for its m (DEAL_PICK.board
  added: wins, goals, pos). reach: 1.1wk / presence at signing for each point. top: n = round(e)-1 (nation and world -2),
  2wk (2.6wk) a week while mgPos<=n. run: 0.55wk a win, 6wk at three in a row, 3wk each win more, all
  ×clamp(1.15/runEv(e), 0.6, 2.5) (RUN_EV from a model of a 14-club league). big: 0.35wk a week + 0.8wk×26/(2n) a game
  against a club with presOfClub >= x (bigMark: the third biggest presence among the others in the league, a world
  brand's the second), cups too (spCupPaid). presOfClub: a computer club's PRES_USUAL[tier]×(0.6 to 1.5 by hashStr of
  its name), a club from abroad 55+5×bias. applyWeek pays spPaid(d,mine) (spWeekPay a deal; d.winRun, league wins in a
  row, reset each season; one news line a game for the bonuses, spBonusNews) instead of f.commercialWk, and returns it
  as sp (the FUND SUMMARY's sponsors); computeFinance's boardsWk and dealsWk are spWeekExp, about a week as things
  stand. A deal with no t (from before v304) pays x.wk and its m as before. The Sponsors rows: spAmtTxt, then a .spTerms
  line (edge .r0/.r1/.r2 by SP_TERMS risk) and the BONUS line, each deal in a .spDeal.fitWhole so the pager keeps it on
  one page; the papers' card shows the kind and risk, and "They'd pay ...". Tests: manager-money (what each size asks
  for, the steady split, a target's 5/13/22 weeks, the offers' terms), manager-career (a local board is a steady deal,
  the books' deals are spWeekExp), manager-papers (the card's STEADY SAFE and terms).
- **v303: the ball at his feet.** carryDist is p.r+ball.r+max(0, P.carryGap.val-(speed/300)*P.carryIn.val) plus touchOff
  and touchKnock: carryGap 5 (v302's 5), carryIn 12 (v302 had +12 px further out at 300 px/s, so -12), its spot clamped at
  his body. Both are on the trap and dribble labs' dials with dribTouch (trap lab). Measured: classic-dribble at Dribbling
  5.5, 25.9 px from his middle running (v302 35.2, v301 20), 27.7 flat out (38.7, 19.3), each knock out to 32.5 (41.9, 27);
  Dribbling 10 within 26.4 (40, 24); the drag-back back within 27 px again in 0.07 s; in two 4-minute exhibitions its gap
  off his body at pace (median) 5 px (v302 14, v301 about 0), owned frames with it inside the carrier 44, 68 (35, 58; 809,
  991). Tests: classic-dribble back to v301's limits but the Dribbling 5.5 band (24 to 28 running, 25.5 to 30 flat out,
  out to 29.5 to 35) and Dribbling 10's furthest (27.5 and 28; D10 slow turner 28).
- **v302: the first touch (the Trap Lab sheet's A, B and G).** footWait(p,intercept) takes strideWait's place in
  attemptCaptures' ground path (your man unless a one-touch or a late aim is armed, and everyone else): any ball at or
  below WAIST still closing on him waits till it's p.r+ball.r+STRIDE_FOOT off him, or its nearest going past wide
  (cutting out their pass still needs strideOK); solved for the time t it gets there, it's met there within the frame
  (moved on by its velocity times t) when t <= frameDt, the frame's dt (set in frame()). strideWait stays on the loose
  ball's stride path. trapTouch no longer pulls the ball in to P.gatherR before the touch. magnetPull, the stick alone:
  {ix:0,iy:0} for his own touch (ball.dribbler===p, dribbleGrace) within controlROf(p)+ball.r-2 and under 150 px/s against
  him. The carry's spring (k 280) damps ball.v-p.v, not ball.v: the steady lag of about 0.12 s of his pace behind the
  carry spot is gone (carryDist unchanged). Measured: in the Trap Lab, rolled balls at 450 and 700, a jump over 3 px at
  the touch on about one in three -> none, frames inside him after it on about half -> none (classic-footwait); in two
  4-minute exhibitions, owned frames with the ball inside the carrier 809, 991 -> 35, 58, its gap off his body at pace
  (median) about 0 -> 14 px, possession changes 50, 51 -> 47, 44; classic-dribble at Dribbling 5.5: 35.2 px from his
  middle running (20), 38.7 flat out (19.3), each knock out to 41.9 (27). Computer v computer (classic-forward, 8 and 9 runs
  of two matches): 454 -> 493 passes, 35 -> 36% back, 40 -> 39% forward. Tests: classic-footwait (new); classic-dribble
  and classic-stridefoot retuned to the new distances; classic-forward's more forward than back now at least about even.
- **v292: at his foot; the middle kept; in behind; snatched; the slots.** strideWait(p,intercept): a ball he'd take in
  his stride isn't touched till it's within p.r+ball.r+STRIDE_FOOT (2 px) of him while it's still closing, and
  strideTouch snaps it onto his front foot (STRIDE_PLACE) only then; the ground and the air/knee triggers both wait (your
  man unless a one-touch or a late aim is armed). The back line: goalSideScore adds STEP_OUT_COST (110) for a DEF when
  outOfLine(q) -- the carrier STEP_OUT_U (5 m) or more in front of the line and a mate who isn't a DEF within
  STEP_OUT_MID (260 px) of him -- so that mate engages; blockSpot, with a line of three or more DEF and one stepped out
  (steppedOut), spreads the rest as a line of rest.length. In behind: inBehind(p,C,ux,uy) -- not a DEF, ball.z <= 10,
  stamina over IB_STA (0.08), none of theirs but the keeper within IB_AHEAD (15 m) in a cone as wide as it is deep along
  the run, and one within IB_CHASE (15 m) less than 2 m ahead of him along it. obMove's carry sprints on
  it (p.ibT=simNow, tag OB-INBEHIND); its shield, with nothing better on, runs at goal flat out instead when inBehind
  toward goal and over IB_NEAR (11 m) out; obCarryOpts weighs runs at sprint pace when nobody is in front (ibOK); the
  sprint call's breakaway (carrying and p.ibT===simNow) is critical. `chased` and `through` no longer count the keeper
  as a man in front (he always is, so neither ever came). Snatched: shootAt(...,vol) for firstTimeShot, the slide shot
  and the computer's first-time shot; volleyHard = oneTouchDifficulty's d + VOL_ACROSS (0.75) x the share of the ball's
  speed against his that's across his strike, ramped in over VOL_ROLL (60 to 320 px/s); the strike turned off line by up
  to VOL_DEV (0.12 rad) x vd x (1 - 0.4 acc) and slowed by VOL_PACE (0.25) x vd; snatched with chance VOL_SNATCH (0.45) x
  vd x (1 - 0.4 acc) + OO_SNATCH (0.22) x oneOnOne x (1 - 0.6 composureOf 'final'), at most 0.6 -- skied (SKY_SHARE,
  0.6: vz to clear the bar by 18 to 78 px) or dragged 12 to 62 px wide of the near post. oneOnOne(p,gx): within OO_FAR
  (20 m) and no outfield man goal-side between the ball and the posts (1.5 m either side). Measured: the stride touch met
  at 0.85 to 0.95 m (contact 0.89) against 1.11 to 1.65; a firm low cross volleyed 50% on target, 14% over, 23 m/s
  (v291 76%, none, 29); knee high 43% (70%); rolled to him 75% (71%); one-on-ones from 13 m at PRO 35% scored (41%);
  the computer's man in behind on the ball sprinting 82% of the time over four matches (19%).
  The slots: HUB_IC.save a cartridge; .tplSlots centred top to bottom (margin auto, its height fit-content), its icon a
  32 px dark tile in gold.
- **v291: in his stride; the dressing room; fitness.** strideOK(p,intercept) (not your man with trapAim set, speed at
  least STRIDE_MIN of his run, the ball below WAIST, not an intercept of a ball over 400, facing the run, the ball
  closing on him along it) sends receiveTouch, and the air reception below the waist, to strideTouch: in his run's frame
  the ball is pushed on (push 60 to 200 by touch quality, at least his speed plus 30), steered into his path at
  STRIDE_PLACE (40 degrees) at most, bounced off him by its sideways pace (STRIDE_SIDE), kept low (z 6 at most), and
  marked strideAt; settleOf allows STRIDE_FRONT (65 degrees) for it, and strideNear lets the late flick read it
  (FT_LATE_STRIDE 0.3 s). The room: morHead damps lifts by headroom, morFloor (v-1)/3 from 0.3 damps falls; morAdd and
  tmAdd use both; morAfterGame records got minus roomBar(exp) in d.rf (six) and moves tm by it (DEFEAT_FLOOR on a loss);
  roomFit(d) returns {v,good,bad,hid} from the captain, voices, team players, the sour (capped at FIT_BAD) and egos;
  morWeek pulls tm ROOM_PULL (0.3) toward roomLevel (MOR0 + 0.4 of the men + 5 x roomForm + fit); each man's dm takes
  the minutes gap (0.8, frustrated 1.1, over 0.25), form, the room (0.08), results for the ambitious, then headroom or
  floor and morSwing, and drifts to morBase(p,d). The leaders' weekly ratchet is gone; press answers lift tm by half
  (PRESS_TM). MOR_DOWN [0.18,0.9] (was [0.5,2.75]). sqRoom adds RESULTS and FIT. COND_DAY [0.16..0.25] is a share of
  the shortfall a day (mgRest: 1-(1-c)(1-k)^days, fresh at 0.995); the physio tile shows it.
- **v287: ball in place first.** stepOutfield: ballFirst (the controlled man, withBall, settleOf above 0, so a fresh ball
  more than SETTLE_FRONT off the way he's pushing) caps MAX at his speed times exp(-SETTLE_BRAKE x dt), SETTLE_BRAKE 14,
  and takes his acceleration to 0; his facing and the carry bring the ball round as before (ballLeash, ballTurnOf), and
  settleOf clearing settleT (or SETTLE_MAX, 1.5 s) lets him go. The computer's men keep v210's settleSlow. settleSlow's
  hint says so. tests/classic-settle.mjs compares yours with one of theirs (a man of ours receiving it is handed the
  control by own, so the computer's man there is now the other side's).
- **v286: six more player talks.** TALK_KINDS has ten (comfort, praise, challenge, target, promise, future, mentor,
  captain, reprimand, listhint); TALK_FREE (captain) costs no talk and sets no p.talkWk, only d.capWk (once a week).
  talkCan(d,p,k) gives why one doesn't apply (no captain or him, the captain's word this week; mentor under MENTOR_AGE 24,
  mentoring already, or no talkKid; a target open; wants out already), shown on the .tkOpt.off button (disabled) in its
  line's place; with no talks left the rest are greyed as they are and .tkHd says NO TALKS LEFT. talkRivals (his
  subRole's men, else his role's), talkKid (21 or under, no live mentor, his subRole, then role, then youngest),
  capLiked (not talkToxic, voice 6 or a leader or charismatic), talkDriven (am 6.5), talkLazy (hvLvl pro 1 or less).
  mgTalkDo: praise moves rivals -0.25 (driven -0.4), half if talkLiked; target sets p.tgt {w,gl,got,n,k,dr}, counted in
  mgRated (goals for ATT, else ratings of 7+) and ended by talkTgtEnd (met +0.8/+0.5 x k and form +0.2; missed -0.8/-0.5;
  news either way); future sets p.fut (FUTURE_WKS 12) when talkFret (until <= season, no live p.fut), which mgWhy uses
  for "his contract" and morWeek for -0.02 a week; mentor sets the kid's p.ment {by,w,until} (12 weeks) when talkLiked,
  and devTick's gain is x1.2 (mentF) while the mentor is still in the squad; listhint sets wantsOut (and news) for an
  unsettled man who's driven or under 4.5, else for a lazy man p.jolt (JOLT_WKS 6: devTick trains him at pro+2) and form
  +0.3. talkWeek drops a lapsed target (10 weeks) and spent ment, fut and jolt. The talk panel: .tkWrap holds .tkGrid
  (a .plPane, scrolling) and its .plFade; plFoot counts .tkOpt; .mgCard:has(.tkPanel) shrinks to the box so the card's
  tabs stay on it. tests/manager-talks.mjs.
- **v285: GAMEPLAN in three columns; player talks; quick subs by themselves; loyalty and presence on the hub.**
  MG_BLDGS plan tabs are Tactics and Selection (Formation's tab gone; renderBuildingBody sends Tactics to
  renderTactics(d,tacPhase,'gp')). renderTactics' mode 'gp' builds .tacB1.tacMt.tplPage.gp3.gpform: .tbLeft the tvP
  pitch, .tbMid (.mtPanel.gpForm: the phase seg, drop form, width and style, gpMoveHtml), .tbRight (.mtPanel.gpR: the
  instructions in .tacCard.gpIns#cTacRight with cardSide 'instr', or with MGUI.gpPick set a .tacBack data-mg gpunpick
  and tbCard(d,ri,phase,true), noSwap hiding SWAP). tacticTap on plan's Tactics picks and swaps through MGUI.gpPick
  (careerSwap, gpMoved). mgSelectTab is .gp3.gpSelT: .tbMid THE BENCH (data-pl GP:plan/Selection) and the quick subs,
  .tbRight NOT TAKEN (GP:plan/Selection/R) with BEST 9 (best8) in .gpFoot, or a man picked (not qpMode) his card
  under ◀ NOT TAKEN; cardSide is set to rate before tbCard. Quick subs: qpPopHtml loses CHANGE (qpchg) and gains
  .gpAuto (qpauto toggles q.auto, setting q.st=QS_TIRED when there's no when; no when, no auto); qpWhen adds · AUTO;
  QS.noAuto (a Set of out>in, cleared by qsReset) holds a waiting sub cancelled in the match; qsPlanned returns auto,
  and qsTick makes the first planned auto sub whose trigger has come (qsMake), then closes the panel. Training:
  MG_BLDGS train has no tabs and renders mgStaffTab; lvOf('train') is max(lv.train, min(4, lv.club)); BS.train,
  trainAdds and mgTrainTab are gone; clubBrings skips train, thBrings and thHave list the pitch's level. coachTrains(c)
  replaces coachChips: CO_WORD bands (under .08 POOR, .18 AVG, .3 GOOD, else GREAT) on coachHelp, or the youth coach's
  0.04 x rating; .coTrains/.coGrid/.coT. Talks: TALKS_MONTH 2 by talkMonth (weeks/4) in d.tk {m,n}; talkGrace by
  weeks since p.talkWk (under 4 .25, 8 .5, 12 .75, else 1); TALK_KINDS and mgTalkDo(d,p,k) (comfort, challenge setting
  p.chal, promise setting p.prom {w,k,n}, reprimand moving every other man and d.tm); talkWeek, from morWeek, keeps or
  breaks a promise (+0.3 at two games of half a match or more; at four game weeks -1.5 and a news item); mgRated adds a
  challenge's lift for a 7 or better (twice at most). mgTalk's lift for the papers is times talkGrace. The mood card's
  sides are mgSideTabs(back, MG_SIDES_MOOD): BACK (sel), RATINGS, PERSONALITY; talkopen, talkx and talkdo replace
  talkcard (.tkPanel, .tkGrid, .tkOpt); .sqTalks on the dressing room's head; SPOKEN and To talk to mean a talk within
  four weeks. The hub: HUB_IC loyalty (a heart) and presence (a globe); #chLoy and #chPres (loyTxt, presTxt) replace
  #chCap; mgClubTab's THE CLUB NOW adds both. CSS: .sgPitch is 70px high at aspect-ratio 105 / 68. gpFitName (from
  paintBuilding on plan and paintCareerRight, which now shows MGUI.gpPick on Tactics) steps a long .mgCardName in
  .gp3's right column down by up to 3px (12px at least), then gives the first name's initial. tiPanelHtml's .tiNote, in
  the career (attr cti), waits for a tap (tiNoteK); openMatchTac sets cardSide 'rate', which GAMEPLAN leaves at
  'instr'. TALK_KINDS' lines are two at most and .tkOpt pads 4px, so the card's tabs stay on it.
- **v284: with the ball, the wide men and the overlap; FWD SPRINT.** TI_OPTS gains fsprint (def: sprint, jog) and four
  with-the-ball keys, ph 'atk': wmove (bal, run, feet; need 'W'), wwidth (inside, bal, wide; need 'W'), wmmove (invert,
  bal, wide, run; need 'WM') and dover (build, final, never). tiPanelHtml(o,phase,attr,ro,ctx,back,has) shows a row
  with a need only when has (tiHas(form): POS_OF's spots in the shape with the ball) holds it; tiWithHtml and
  STYLE_WITH are gone, and the career's and the match's INSTRUCTIONS pass tiHas of the shape with the ball. TI_RUNS
  loses wide; TI_STYLE: wing {dover:'build'}, counter {dover:'never'}; STYLE_PLAN loses fbOver. insOf: fbRuns from dover
  (never back, final support, build attack: fbRunsOf); wSupport from wmove (feet short, run run) for the winger on the
  ball's side (wideSide against ballSideFor), else bal; wmSupport from wmmove (run fwd); wWidth from wwidth and wmWidth
  from wmmove (invert narrow, wide wide) -- wideWdOf -- with INS_SCALE wWidth [inside, narrow, bal, wide] and wmWidth
  [narrow, bal, wide], invwinger and wideplaymaker a step in (-1; they were 'narrow' whatever). teamPlan: the outside
  men of a back line of three or more (defs[0] and the last, sorted across) -- ovOut (on the ball's side, B out past
  0.17 FH on it, 0.10 once he's overlapping) and uB past ovU (attack 0.42 FW, support 0.65 FW) puts him in wbs and ovs,
  an OVERLAP at uBk+150 (overlapY past the man on the ball when he's out wide on that flank); a full-back otherwise up
  as before (attack past 0.36 FW, support past 0.66), a back three's outside man not; one man always stays back. A
  flank in ovSide: its first wide man, not told STAY WIDE and not near their box, comes INSIDE at wy(0.22). wmInvert(q)
  (a WM told INVERT): past 0.3 FW and not on the keeper's ball, HOLE at clamp(uol-250, uP+200, uOn-60), across
  YC+(B.y-YC)*0.25+side*FH*0.20*wf; planSupport's wide-men-stay-wide cost from 0.08 FH for him (0.20 for the rest), and
  a DEF on OVERLAP is never a support (99). A wide man told short stands from uCB+200 (the rest uCB+380), so BALL AT
  FEET can be level with the ball. applyInstrAnchor's full-back bombing on reads dover 'build' (it read WING PLAY). The
  sprint call: doSprint false for roleIn(p,'def') ATT while oppHasBallTeam, fsprint 'jog'. Tests:
  classic-wideins.mjs (new); classic-tactics, classic-teamins, classic-ui and classic-runs to the new panel and keys.
- **v283: saves kept with your account.** CLOUD {on, pulled, col, dirty, busy, t, first, heads, back, keysAt}, by
  SAVE_KEYS. cloudStart (after showStartMenu): claude.use('db') and ('user'), user.id(), the collection
  data/users/<id> (each viewer's own, private); cloudPull reads each slot's head (s1..s3: u = the save's updated, n
  pieces, v, len; or gone + u) and brings back a slot whose head is newer than the browser's copy (cloudFetch: pieces
  s1.0..: {u, i, t}, all with the head's u, joined, textToRaw, its updated checked) into localStorage as it was; a
  newer local copy, or one the account hasn't got, is marked dirty; a gone head newer than the local copy removes
  it; an open career keeps the browser's. ft_cloud marks a browser that has synced: one that hasn't takes the prefs
  doc's keys (CLOUD_KEYS: ftc_prefs, ft_btnlayout, ft_exh, ft7_squads, ft_clubsq, ft_mgr_last) and, on the menu, puts
  them into the game (prefsFrom + applyPrefs, btnLayout, EXH, loadSquads). writeSave and deleteSave call cloudMark;
  cloudPush (CLOUD_WAIT 12 s after the last mark, CLOUD_MAX 60 s after the first, 0.5 s for a delete, and on
  visibilitychange hidden and pagehide) writes one document at a time: cloudUp (saveToText, CLOUD_PIECE 200,000
  characters a piece, the head last, pieces past n deleted), cloudGone (head {gone, u}, pieces deleted), then
  cloudKeysUp (prefs {u, keys}, only on a change; a 45 s check). unavailable or resource_exhausted: tried again
  later; any other refusal: cloudOff, the browser only. textToRaw split out of textToSave; prefsFrom out of the
  PREFS boot line. smVerPaint adds "saves kept with your account". renderSlots notes CLOUD.back. Published with the
  db and user capabilities (and downloads). Test: manager-cloud.mjs, a stand-in window.claude with a store in memory.
- **v282: the starting formation.** MM.form ('3-3-2', reset in openMgrMaker), MM_STEPS ['club','kit','crest','form'],
  mmLast() (START CAREER, data-mm go, on the last step). renderMgrMaker's form step: .mkForms, a grid of .formBtn
  (data-mm form, data-f) four across; mmPitch() draws .mkPitch, careerSlots(MM.form,'atk') on its side (left 100 - y x .96,
  top 8 + x x .84, the keeper at 7/50), each man a dot in the kit (--kitP, --kitS, --kitI from mmInk) with his position.
  mgCreate passes form; mgNewCareer sets formation formOKAtk(o.form,'3-3-2') and passes it to mgBuildWorld, which makes
  your club with it. mgSquadSubs with a form (only yours has one): the four midfielders are mgMidsFor(form) (each
  midfield position as often as the shape has it with the ball, then any more defFormFor(form,'neutral') has, four at
  most), a WM if there is none, the rest drawn by MID3_DRAW; without one (the computer's clubs) the middle three and a WM
  as before. Tests: manager-formation.mjs; the career tests click #mgGo four times.
- **v281: the ground part by part; fans, loyalty, presence; the home crowd.** STAD_PLAN[1..5] {n, short, cost, what,
  parts}; a part {id, st (N S E W, C the corners, G the ground), n, seats, boards, cost, need, w (comes with the level),
  base, req, k (terr, vip, away, box, roof, name), cn}; PARTS/PART, and STAD_LEVELS derived (cap: the w and need parts'
  seats; boards: every board part). S.got[id], S.terr[st], S.tf[st]; partHas, standRaw/standSeats (TERR_KEEP .65),
  standBoards, stadCapOf, vipSecOf, awaySecOf, stadHomeSeats, stadNeeds, stadCapNext, partBlock/partBuy, terrCost
  (TERR_FEE $50 a raw seat after the first), terrBlock/terrFlip, stadBlock (needs, STAD_CL, debt, budget). stadOf
  migrates a save without S.v281 (needed parts to its level, N4v from 4, S5v and G5r at 5, board parts to its old count;
  sl and ex dropped; d.seats.vip to vipN, box and club dropped); OLD_CAPS/OLD_BOARDS for saves from before v103.
  Tickets: SEAT_RATE, TERR_RATE, SEAT_VIP (vipN, vipS), VIP_SEATS 600, VIP_X 4, AWAY_SEATS 300; goingRate (base times
  clamp((fansAll x TURN_BASE x popDraw / home seats)^.25, 1, 1.5)); seatTop (priceTop(loyalty)); seatSecs (B below the
  Park, else each stand less its cuts, then VIP, then away); seatPlan (priceElas; the away fill .6, 1 for a cup, derby or
  playoff). Fans: FAN_USUAL, PRES_USUAL, LOY0, POP_USUAL; fanAbroad, fanShare, fansNear, fansAll; presTarget, fanWeek
  (mgWeekStart), fanBump, loyBump, presHonour, fanMigrate (mgMigrate, from d.loyalty against LOYALTY_BASE); presTv on
  broadcastFor; shirtSales (SHIRT_NEAR .33, SHIRT_FAR .06); loySettle, applyLoyalty in points; d.clKo, d.presH, d.topYrs.
  CROWD_BOOST bands 1-3, crowdBandOf (40/60/80), AI_SEATS, aiFill, crowdBand, crowdStats (10 at most), crowdLift;
  mgSimHome at the league, playoff and cup call sites, and mgPlay boosts the home side's SQUAD stats. UI: partRow,
  partXpl, kPartWhat; stadPlan's .sgParts[data-pages] (two columns, .sgLvHd.fitKeep, sorted NEEDED, to buy, built),
  .sgC corners from level 4, the go row; standSide's .sgRows2 and ITS PARTS; applyStadium part, terr, upgrade, seat±
  (clamped to seatTop, a note at the most; away ignored). A home cup tie, playoff or derby with a terrace puts a tifo
  in the news.
- **v280: the elastico's S.** readSkill reads an `ess` {dx,dy,nx,ny} after the circle and before the corners: the
  stroke goes somewhere (D at least 0.4 of its length), gets out over the line from its start to its end by
  max(8, 0.12 D) on both sides, and its heading swings at least 0.8 rad one way and 0.8 the other (cumT's rise and fall).
  n is the way out to the side it's on last. skillFor gives the elastico, side across(n) (or, for an S across him,
  across of its line); a `hook` gives null. SKILL_DRAWS elastico is a sine S ahead, 64 by 13, out right then left.
  classic-moves: sRight, sLeft and sLetter are elasticos (side -1, 1, -1), curlRight and curlLeft nothing, lineWobble a
  knock-on; the gate draws sRight. mkSkill and skillStep are untouched, so the clips stand.
- **v279: the back pop.** SK_RIGHT (65 to 115 degrees) is the drag turn's corner in skillFor's back branch;
  readSkill's el and vee give `ang`, and toSide(u,f,0.45) keeps the exit within 0.45 of his heading so it goes out to
  the side. A corner past 115 with a long second leg is the V drag or the rainbow. SKILL_STARS bpop:4, SKILL_NAME BACK
  POP (fifteen moves), SKILL_TAP bpop. skillTap starts a bpop during a dragback, or within BP_LATE (0.25 s) after one
  (bpLate, set at the dragback's end for the controlled man; skillCd is not checked there). mkSkill's bpop: T 0.3/k,
  he eases to 30% of his pace and turns back to f, the ball rolls to -0.75 of his reach along f, then skillPopOff lifts it
  from WAIST*1.3. The loose ball carries `kind`, so ball.popKind is 'bpop' and p.bpF holds his way; skillHeading keeps
  bpF while the back pop is up, and humanIntent holds him still (no magnetPull or ownTouchTurn) unless the stick moves.
  startSkill refuses a rainbow (RAINBOW: BACK POP FIRST) unless the ball is up, popped by him, popKind 'bpop'; the
  rainbow's air branch meets it behind him and lifts it to 18; the computer keeps the ground wind-up. SKILL_DRAWS bpop
  is the drag-back's line with tap:1 (skDrawGesture draws a dashed ring and TAP). Clips re-recorded (fifteen; bpop, and
  the rainbow off a bpop). classic-moves: turnLean, turnLeanL and turnWide shapes, the gate back-pops the rainbow's
  ball, RAINBOW: BACK POP FIRST from the ground or a plain pop, a late tap a bpop, scenes rainbow (bpop then rainbow at
  the top) and bpop (the ball behind him and up), clip ends within 34 px of him (it was 32; the croqueta's ends 33 off
  since v278's opponents), the rainbow's clip two peaks and the bpop's top 15 to 45. classic-ui expects fifteen moves.
  skDrawGesture's r is min(W/50, H/22): the strip is 56 px high, and at W/50 its box (6r to H-13r) ran upside down;
  the way he's going is along the foot (H-3r) and the box is 4r to H-9r. The tap's ring is 4.6r, TAP on the side the
  stroke ends going.
- **v278: no ELITE.** PREFS.oppShift is 0 and the load sets it to 0 whatever was kept (v242 to v277 kept 3 with `ev`
  1), so exhibOppShift adds nothing to the R side's stats; the dev dial still moves it for the session. classic-settings
  checks kept -3 and kept +3 both open at 0.
- **v277: the skill moves list scrolls.** #skList is a flex column again with overflow-y:auto (v276's two-column
  grid is gone). renderSkills keeps its scrollTop across the innerHTML rebuild; openSkills starts it at the top and
  skShowPicked brings the lit row into view. classic-ui lets .skList scroll (with .plPane and .setScroll), checks the
  list rather than its rows on the screen, and checks one column, the last row reachable, and a pick that keeps the
  scroll.
- **v276: the skill moves sheet.** SKILL_STARS and SKILL_NAME hold fourteen moves in star order; SKILL_TAP (pop,
  juggle) and SKILL_SPRINT (scroq, sspin). SK_AIR_LO, SK_AIR_HI and SK_KNEE, with airBallOf: the ball up in his reach,
  where a tap juggles it and only the sombrero can be drawn. readSkill: a circle turns more than 3.6 rad and ends within
  0.4 of its reach; a hook carries its first way (the elastico's side); the loop is gone. skillFor reads an L or a V by
  its two ways: croq or scroq, dragturn, vdrag, rainbow, sombrero. skillTap goes through skillGo; skillPopOff sends the
  ball loose with ball.popBy set (a pop at least 0.75 WAIST up). While popBy is set and the ball is up: no ground
  friction, the popper doesn't gather it above SK_AIR_LO, the controlled man's chest control leaves it, and slideContact
  passes under it above SK_KNEE and marks that slide beaten (slideTried, slideBeatBy; separateBodies lets the popper
  through while the slider is down). aiSkillMove's options follow the new stars. The SKILL MOVES list is a grid of two
  columns of seven (grid-auto-flow: column). The clips are recorded again (14); classic-moves, classic-skill and
  classic-ui test the new moves.
- **v275: the sponsors' sheet against the game.** SP_SIZES[0].fee has no ground (spOfferFor makes the ground a town
  firm's at the least, so it was never read); the Sponsors tab's tier tooltip reads the ground's size as max(sz,1).
  The TICKETS comment gives FIN_TIER's real going rates ($25, $30, $40, $60 since v149).
- **v274: GAMEPLAN.** MG_BLDGS.plan (Formation, Selection, Tactics) and train (Pitch, Staff); finance is gone
  (squad: Mood, Contracts via mgSquadTab; stadium: Ticket, Stands, Sponsors). renderTactics(d,phase,mode) draws one
  tacB1 box for 'form' and 'tac'; mgSelectTab draws the same pitch with the gpSel panel. MGUI.gpPick/gpLast drive
  the Formation well (gpSpot, gpMoveHtml, gpMoveTo from pxDrag's over and a mouse pointerover); TOKMARK/TOKFIT mark
  cards and show the picked man's rating at each spot. gpSelTap handles taps from the list and the pitch: a quick sub
  pair (MGUI.qpMode, qpTarget, qpPairAt) or selTap's swap. d.qsubs rows may carry st (stamina ceiling, 0.3-0.95),
  min (5-85) and both; qsPlanned(all) leaves out a row whose when isn't met, and a met one lights the chip (trig).
  mgTownHall: MGUI.thLv picks a level (thHave: what clubhouse k has); the bank is .bpBank in #bpTabs. News, fixtures
  and the league are .tplScroll plPane lists (data-plat scrolls to a mark on first show). Transfers: mkDivOpts /
  mkDivIds / mkDivOf ('cl' while you're in the Champions Cup), mkTypes chips, mkSortBtn; mgTierStep and MGUI.cheap
  are gone. The list's drag (and pxDrag with o.roll, from the pitch) rolls .gpList while the finger is within 26 px
  of its top or bottom edge, a rAF loop that re-aims as it scrolls.
- **v273: the maker's line.** MG_START_BANK (350000) is the bank mgNewCareer gives a career and the figure in
  the maker's .mkStep line, which had money(20000) in it since before v149.
- **v272: your notes on the templates.** moneyShow's card ends in .mnFoot: .mnSkip (data-mn skip, a tplBtn) and
  .mnGo; step() brings in one .mnStep, foot() sets NEXT or CONTINUE, hides SKIP once every line is in and marks the card
  .mnAll; skip runs step() to the end. Narrow, the two share the foot (flex 1 1 0, padding 0 8px each so they come out
  equal); wide, each is three grid columns at the right. paperWarnShow's slips are data-pw go (main, CONTINUE WITHOUT
  READING) then data-pw read (READ THEM); the row reverse puts READ THEM at the left. pileShow's .plClose reads BACK.
  The players' table has nine columns (PLAYER with <i class="pos">, RATING, GOALS, SHOTS, ASSISTS, PASSES, PASS %,
  TACKLES, INTERCEPTIONS); totRow takes no saves and kpOf is gone. SET_ROWS has no side row, applyPrefs sets
  PREFS.side to left, and #careerHub.cpRight's grid is gone.
- **v271: $350,000 to start.** mgNewCareer's budget is 350000 (250000 since v149); a saved career isn't touched.
- **v270: REFRESH LIST.** mgStaffTab's .stfAnew reads REFRESH LIST · its fee (or AGAIN IN n WKS) with data-ic
  refresh, a circular arrow new to HUB_IC (a ring with a gap at the top right, an arrowhead on its end); staffAgain and
  the words on the button and on .stfNext say the list is refreshed.
- **v269: the SQUAD page.** The rail's staff button is squad (data-bldg, BLD_IC and CP_NAMES), MG_BLDGS.squad a page
  with no tabs; train's tabs are Tactics, Selection, Pitch and Staff again, renderBuildingBody sending Staff to
  mgStaffTab. mgSquadMood(d) is mgTplPanes: a .sqHead well (tmWord and d.tm; a tplBadge for the men under 4, another for
  wantsOut), the .sqMoodL rows sorted by mor then ovr (mgWhy as .sub; C or VC, WANTS OUT unless the why says leave, and
  SPOKEN by talkedThisWeek), and on the right mgCard(d,sel,'mood') or sqRoom(d): a .sqSum card with Mood, On the day
  (tmOvr), Captain · vice, a five-cell .sqMoods grid by morWord, Want out, To talk to (under 5.5, not spoken to this
  week), and .mgPick0 at its foot. The 'sel' action sets mgSide to 'mind' on the SQUAD. mgArmband(d,p) is the ARMBAND
  fact with its C and VC buttons, in mgContractActions as before and on mgMindSide's facts for your own men. renderHub
  badges squad with sqLow(d), the men under 4 or wanting out.
- **v268: the agency every three weeks.** STAFF_PAID_WKS 3; d.cpw and d.ypw the week the Staff list and the academy's
  were last paid for (none in a save from before: free now). staffPaidIn(d,youth) is the weeks till it can be paid again
  (0 now); staffAnew refuses with staffAgain(n) till then, after the board's debt check and before the budget's, and
  sets cand.w (the six weeks) and cpw or ypw to this week. mgStaffTab disables .stfAnew with AGAIN IN n WK(S) in place
  of its fee while it waits.
- **v267: pace's floor.** PACE_MID 5, PACE_KEEP 0.6, PACE_MIN 2.5; paceLift(v) = v from PACE_MID up, else PACE_MID less
  PACE_KEEP of the way under it; paceLiftR to the half point (1 to 10); paceLiftSt(st) on STYLE_PACE_KEYS. cwStatsForOVR
  lifts an outfielder's speed and acceleration (at least 1 first) before rounding, so the nudge to his rating
  (ovrMainBut, never his pace) moves the rest; genStyledStats lifts an outfielder's after gkHandling's hash, so it stays
  his. devTick's decline stops an outfielder's pace at min(PACE_MIN, what he has). mgMigrate, once (d.pace267): every
  outfielder but a star has p.at, p.bs and p.cl lifted (bs and cl at least at), and p.ovr and p.pot rated again; a new
  career starts with pace267. Kept exhibition sides (SQUAD_V) are not touched.
- **v266: stand levels.** stadium.sl[id] is each stand's level (0 an end not built); stLv(S,id) reads it (the
  bleachers 1, everything 0 at ground 1), standsOf(S) the stands built, standCan(S,id) one with a panel (an end not
  built too). stadOf raises every stand in SEAT_SHARE[lvl] to the ground's level (a save from before: each at it).
  standBase(id,k) = STAD_LEVELS[k].cap x SEAT_SHARE[k][id]; stadCapOf sums standBase at each stand's own level and
  stadium.ex seats (MORE SEATS, v264-v265, kept; standExtend, extAdd, extCost, EXT_MAX and EXT_SEAT are gone).
  standCost(id,k) = STAD_LEVELS[k].cost x STAND_PART (0.7) x the share, to the thousand; groundCost(S) is the next
  level's cost less standCost for each stand already at it; stadUpgrade and bldBlock charge it. standNext(S,id) (an end
  3), standBlock (the bleachers, a level ahead, STAD_CL, BOARD_NO, budget) and standUp(d,id) (ledg 'building', news,
  d.capacity), applyStadium 'standup'. seatPlan takes the stands built at their own levels (shares by their seats,
  seatFair and seatPrice at the stand's level; seat-/seat+ too). stadStands and spOpen read a stand's own level (its
  name at 3); groundOfYours' lvl is the North Stand's. stadPlan: pips per stand; an end not built is .sgS.none with
  data-stad="stand" and a .sgNot line; stadCapNext for the SEATS tile; the next node and BUILD IT show groundCost.
  standSide: SEATS NOT BUILT, NAME COVERED STAND by the stand's level, and STAND LEVEL (data-stad standup; .tplBtn.off
  UP WITH THE GROUND, A LEVEL AHEAD, AS BIG AS IT GETS) beside MORE BOARDS (BUILD IT FIRST on an end not built).
- **v264: a stand's own.** stadium.ex[id] = {seats, spots, n}: standExtend adds extAdd (a tenth of the stand's share
  of the level's cap, to the ten) for extCost (EXT_SEAT[lvl] a seat, times 1 + 0.25n), EXT_MAX 3 a ground (n back to 0
  when it goes up); standSpot one board for spotCost (8 weeks of SP_SIZES[spSizeNow].fee.board[0], $20,000 at least),
  SPOT_MAX 2. Both say BOARD_NO over the debt limit and 'Not enough budget' short, and log ledg 'building', as
  stadUpgrade now does; stadUpgrade moves ex.B to N (half the seats rounded up, and the spots) and S. stadCapOf adds the
  stands' seats (computeFinance's capacity), seatPlan each stand's, stadOf's S.boards the spots. STAND_BOARDS shares
  each level's boards out among its stands; adsAlong gives each ad an at (the first stand with a bare place), in stadOf
  and spSign. stadPlan: .sgS and .sgPitch carry data-stad="stand" (no data-xpl), MGUI.stand (cleared by openBuilding)
  the one open, lit .sgS.on; standSide draws .sgWell (.sgBack), four .sgRow (.sgK, then its things) and .sgUps (two
  .sgUp: data-stad extend and spot, .tplBtn.off at the most). Sponsors: MGUI.spView 'now' or 'offers' (data-stad
  spview), .spSeg's two .spSegB, .spOpenRow's chips; data-pages ST:finance/Sponsors and ST:finance/Offers.
- **v263: the pages rearranged.** MG_BLDGS: club tabs null (mgTownHall), train ['Tactics','Selection','Pitch'],
  staff (mgStaffTab, tabs null), stadium ['Ticket','Stands'], finance ['Overview','Contracts','Sponsors']
  (mgFinanceOverview, mgSquadTab, renderStadiumTab(d,'Sponsors')), and three pages off the rail: news
  (mgHeadlinesTab), fixtures ['Fixtures','League'] (mgFixturesTab, mgTablesTab) and history, THE CLUB (mgClubTab, its
  three boxes without THE BUILDINGS). The hub's .chNews, .chFix and .chOver boxes carry data-hub news, fixtures and
  overview; .cpDecor (data-hub="decor") opens the decor building, .lock and the lock icon while lvOf(d,'club') is
  under DECOR_CL. mgTownHall draws .bpTpl.thTpl: the left box as a building's page (bldPic, .bpLvl, .clNodes, .clHave,
  red when short), the right a .thWell and a .thRow (28 high: icon, name, NEW, what) for each of thBrings(next):
  TH_IDS whose bldCapAt (as far as a building can go with a clubhouse) rises, DECORATIONS at DECOR_CL and the SHIRT
  SPONSOR at 2; then data-mg="up" data-b="club". mgFinanceOverview: four .clTile tiles in .stTiles over
  mgFinanceTab(d,true) (no Budget row) in .stBox. The ways to a man's deal (the papers' TALK TERMS, a signing's SEE
  HIM, YOUR FIRST WEEK's Meet the squad) set curTab.finance='Contracts' and open finance. Paging keys follow the
  pages (FX:fixtures/Fixtures, NW:news/, LG:fixtures/League, ST:finance/Sponsors, ST:stadium/Ticket,
  ST:finance/Overview). Badges: club and stadium none; finance the men with cAsk plus hubWaiting's sponsors' offers.
- **v262: Selection's swaps and the hurt out.** ensureLineup ends with lineupFit(d,lu): a man hurt in the nine swaps
  with the fittest best fit for his place on the bench (a keeper for a keeper), else among the men not taken; one
  hurt on the bench with the best of the men not taken. Each change in the nine goes on FIT_SW, and mgFitXI hands
  them to the news and empties it. selMove swaps everywhere now (no insert line: insA/insB aren't set): .dropOver on
  the bar under the finger, .dropNo (red) when selHurtIn says the swap would put a hurt man in the nine or on the
  bench, and then showNote and nothing moves. mgSearchTab: mkClubOpts(d,tier) for a TEAM drop-down (mkDrop
  'mclub'), the list cut to String(id)===MGUI.mclub, and MGUI.mclub back to ALL when the tier changes. The hub's
  clubhouse button: no .bProg, no data-sub, badge('club',0,'').
- **v261: the hub's menu.** data-hub="menu" calls hubMenuOpen (hubToMenu is BACK TO MAIN MENU's now): #hubMenu, a
  fixed layer over the hub, holds .hmCard.tplBox placed under the MENU button (its bottom + 6, its right edge on the
  button's). hubMenuPaint draws the list (a .tplWell with mgWeekShort, then .tplBtn data-hm next, shop, main, back) or
  the shop (the money, .hmGrid of SHOP_ADD sums as data-hm add, BACK as data-hm list). hubWeekAct gives NEXT WEEK the
  week's button's own action (forward on a Monday, continue, none on a matchday or after the season), run through
  mgAct. A sum goes on d.budget and on the week's ledger as 'shop' (LDG_NAME: Cash shop), then mgSave and renderHub.
- **v260: Training's Tactics.** renderTactics draws .tacB1.tacTpl.tplPage, three .tplBox boxes on the grid's four
  columns each: .tbLeft (the .tpitch as before), .tacList (a .tacHd well, then .tacRows of tbTok men with no place of
  their own, or, with tacList 'bench', the .tbBench's; .tacFlip, data-tlist, turns them over) and .tbRight.tacSide (the
  first .tbTop with the phase tabs and the three drops; #cTacRight, the card paintCareerRight repaints; a second .tbTop,
  .tacFoot, with INSTRUCTIONS and BEST 9). The rows are .ptk like the pitch's men, so pxDrag and the taps take them
  as they are; tokSpots reads the pitch's alone, and tacticTap lights both of a man.
- **v259: the stadium.** renderStadiumTab wraps every tab in .stTpl.tplPage (so .tplBody, no frame): Money's .stTiles
  and Sponsors' .spTiles across the top, then a .tplBox.tplRows.stBox paged by fitBox, its .bpSect headings drawn as
  wells, .tkRow panels, .finRow (finRow's rows, now with a class) and .spRow rows. stadPlan's .sgWrap is .sgTpl, its
  .sgLeft and .sgSide two .tplBox boxes, THE GROUND's well over the plan. stadNote is an .stNote over the page.
- **v258: Scouting and the Academy.** mgReportsTab and mgProspectsTab draw mgTplPanes, their wells .mkHead with an icon;
  mgCard's 'sum' side is open to a scouted man (as 'buy' or 'free') and to a youngster ('youth': mkSum without the budget,
  RELEASE and PROMOTE). mgAssignTab draws .asTpl, .asL (the house, .asLv) and .asR (an .asLbl and an .asRow of four
  .tplBtn for each league).
- **v257: the transfer market.** Search, Free agents and Selling draw mgTplPanes: the head is mkWell (the count and
  mkWin, the window's .tplBadge), .mkFilters (mkDrop now <i>label</i><b>value</b>, .set once chosen) and mkCols (plHead's
  columns alone). mgCard takes 'buy' and 'free' as well as 'sale' and 'squad'; for those its 'sum' side is mkSum (.sqSum
  .mkSum: mkBud, the .sqMan well, .sqKv rows, .sqFoot's .tplBtn). A pick on those tabs, SELL from the squad and HIS CARD
  on Bids all open him in short. Bids is .mkTwo, two .tplBox.tplRows boxes paged by fitBox; Offers .mkOne; an empty one
  shows mkNone, a .tplPanel with its sentence as data-xpl.
- **v256: Training's Selection and the Staff.** mgSelectTab draws .selB.selTpl.tplPage, three .tplBox .selBox boxes
  (the grid's five, four and three columns): the .selCol groups as before (xi; bench, then rest; .qpCol), their heads
  .tplLbl, the bars --selH high (28, 26 under 350 px). The rest's head is .selRestHd, its pager .selPg (data-mg selpg,
  MGUI.selPg); a bar not on the page is .selOff (SEL_RPG, three to a page), and selShowK turns to the page a drag put
  him on. Under the quick subs, .qpNow while a man is picked, then .qpHowL (its sentence a tap away). mgStaffTab draws
  .mgPanes.tplPanes.stfTpl: .stfPosts (the .stfHead well, .coPost rows, .stfNext at the foot), the .mgPaneL list (.coRow,
  WON'T COME after the name) and the .mgPaneR card .stfCard (.stfWho well, .sqKv rows, .coChips, .stfFoot's .tplBtn).
- **v255: a building's page.** bldScreen draws .bpTpl.tplPage: .bpL (.bpPic, .bpLvl with its .clChip chips, the
  LEVELS .clNodes as segments, a .clGo .clHave cost line) and .bpR (its .tplWell, .bsTiles of .clTile two to a row, and
  .clGo.bpAct with the one .tplBtn: data-mg up, goclub, or .off at the top). .tplBtn.off is a button's place with
  nothing to press.
- **v254: Decorate.** mgDecorTab draws a .tplRows.dcBox.tplPage (data-pages DC:) holding .dcGrid, three columns of
  .decoCard.tplBox cards (.dcPic, .decoTxt, .decoBtns with .tplBtn), each half the page's height less the pager's, so
  fitBox pages them two rows at a time.
- **v253: the Clubhouse's News, League and Fixtures.** Each tab is a .tplBox.tplRows.tplPage with its own data-pages
  (NW:, LG:, FX:), so fitBox pages its rows inside the box with the pager at its foot; its head is .fitKeep (on every
  page). .tplSeg is the templates' row of choices (.tplSegB, .lit), data-mg filt with ntier or fxc (a new choice goes
  back to page 1); .tplPanel a chip beside it. mgTablesTab holds mgScorersTab and mgResultsTab(d,true) as .fitBreak
  sections; mgScorersTab follows the division shown. mgFixturesTab draws .mgFx rows (.md, .nm with the home mark, .fxR
  for a rating, .fxNext) for your league with your cup ties (.cup) and .mgFxBreak, or a cup's .fxRun and rounds;
  renderBuildingBody no longer adds the scorers and results after them.
- **v252: the Clubhouse's Squad.** mgTplPanes draws a list and its man as two .tplBox boxes (.tplPanes.tplPage, the
  grid's seven and five columns): the list's head (.tplWell .sqHead with .plN, .sqBill and a .tplBadge; .plCols) over the
  .plPane rows, which scroll in the box. mgCard has a fifth side for the squad's own man, 'sum' (sqSum: .sqMan, the well
  that opens his card; .sqKv rows; .sqFoot's .tplBtn SELL, data-mg sqsell, and NEW DEAL, data-mside deal); a pick in the
  Squad sets it, and elsewhere it reads as 'rate'. His card's first tab is data-mg sqback (◀), not ◀ TEAM. .tplBtn is the
  templates' button, 36 high with its mark (.pri filled). On a phone 700 wide or less the boxes go six and six while his
  card is open, so all of it fits.
- **v251: the Clubhouse's Club.** mgClubTab draws .clTpl.tplPage: three .tplBox.clBox, each .tplWell headings and
  rows. .clKv rows (a .hic mark, .clLbl, b), the records .clKv.clRk (an em for who holds it, "–" unset); the buildings
  .clBld buttons, data-mg goto, the clubhouse's .lit with data-mg up and its .clPrice, disabled while bldBlock says no
  (.best at the hall, .lock for one waiting for a clubhouse). paintBuilding marks a body holding a .tplPage .tplBody (it
  was the review's .rvBody): no frame round it. clubTouches went with the rings it drew. In a match, a name a pixel too
  long for your man's window has his first name's initial (playerHud shortened it only once it ran over by more than one).
- **v250: a building's frame; the season review.** #bldgPanel .bpInner sits on the grid (--tplL / --tplR, --tplT to
  --tplB); .bpTopBack is two columns with its back mark, #bpTitle 18, .bpTab buttons 36 high, upper case. paintBuilding
  runs tpIcons over the body, and marks the review's .rvBody (no frame round it). mgReviewBody draws .rvTop (.rvSeason,
  .rvPos, .rvRes), .rvTrio and .rvBox boxes of .rvRow rows (and .rvGrew, two columns; .rvList); each .rvBox is marked
  fitBreak, which fitBox now honours: a box so marked starts a page of its own. rvFoot's buttons carry the back and next
  marks. On the grid a man's card has a narrower pane, so under 350 high the pane is padded 6 top and bottom, not 10: a
  deal's row on two lines still fits. The tactics card's column is narrow at every size now, so its head is laid out as a
  narrow phone's was (his name on one line, the lines under his style running on under his rating), and a long category
  opened under the six has its rows two to a line.
- **v249: the story cards; the signing overview.** #storyModal .stCard is a .tplBox look placed on the grid (eight columns,
  76 down, 224 high; .stBig, the wonderkid's, ten columns from under the header to the foot): .stFace (a well holding
  PHONE_SVG, or bodyImg of the man -- the wonderkid's from lookKey 'kid:' and his name), .stTop (the title, .stName,
  .stKvs, .stMsg, .stTag), the wonderkid's .stRow.tplSeg rows, and .cfBtns holding .stGo, filled, at the foot's right.
  #signModal .signCard: .sgTop (a grid: .sgWho, that is .sgFace and .sgId with .sgRate, beside .signFacts), the six as
  .sixC tiles (the label over the figure), .sgSee and .sgDone. The chairman's words lose their em dash.
- **v248: after a match.** #matchReport's pages are absolutely placed on the grid (.tplHead, .mrBoard 88 high with
  .mrCrest.l/.r, .mrNm.l/.r and .mrScore / .mrRes over the middle four columns; .mrGls.l/.r five columns and .mrTbl two
  from 148 to 44 over --tplB; #mrNextBtn / #mrContinueBtn two columns at the foot; the .cfFoot grass under them). Each goal
  is a .mrGoal span, "Surname 34’", its data-xpl the whole of it. YOUR PLAYERS' .mrStatsBox is a .tplBox marked fitOut:
  fitBox gives a box so marked all its height and hangs the pager under it (.fitOut > .fitPager). #moneyModal's .mnCard
  is a .tplBox on the grid (eight columns for the Fund Summary, twelve for the wide Stadium Summary), its NEXT / CONTINUE
  a span and the next mark. The papers: pilePaint (and paperWarnShow) draw .plNote, .plUnder.u1-3 (the next papers'
  stamps), .plSheet (the tilt and drop shadow) round .plPaper (the clip-path's torn foot), .plPin, and .plSlips (the
  close slip, then .plBtns in row-reverse, so the first answer, .main, is last). pileFit adds .dense, .denser, then
  .scroll to a cutting whose words run past its foot. The note's hand is 'FTC Marker': Permanent Marker (Apache 2.0,
  assets/fonts/LICENSE-PermanentMarker.txt) cut with pyftsubset to the figures and "to go" (assets/fonts/ftc-marker.woff2).
- **v247: the labs; the match's cards.** In lab mode #readout is a twelve-column grid on --tplL/--tplR (#labExitBtn columns
  1-2 with its back mark, #rBox 3-4 holding the lab's name, #rPlayer 9-11, #menuBtn 12) and #labHud sits over it:
  .labTallyRow the header's columns 5-8, #labBar a row of flex chips 44 down (each its <i> name over its <b> value; the
  ball #labGoChip's <i>BALL</i> over SERVE or NEW), #labResult a block (its words and marks inline) 84 down in columns
  4-9. The empty tallies read as the template's (no balls yet; with NEXT on cue, tap SERVE or NEW). #labLow (the Shooting
  Lab's goal) is a .tplBox in the last three columns 84 down, YOUR LAST SHOTS its well. tpIcons(document) runs once at
  start for the page's own marks. The menu (#pauseMenu .pauseMain) and the half-time card (#htModal .htCard; .htFace: the
  crests from #crG / #crR either side of .htScore) are six columns wide; #qsDrop four (left -24 px of SUBS), #cornerSet three.
- **v246: the templates' frame; the Start section.** CSS: --tplL / --tplR (max(the safe inset, clamp(12px, (100vw - 712px)
  / 2, 72px))), --tplT (8 px or the inset), --tplC (a column: (100vw - margins - 88px) / 12) and --tplB (the content's
  foot: max(8px, 100dvh - 356px)); .tplHead (.tplBack two columns by 36, .tplTitle 18 px, .tplTabs at the right end),
  .tplBox (--boxBg in --pxWin, 4 px in), .tplWell, .tplLbl, .tplSeg; .tplPage (a start-menu page) and .tplPageOv (an
  overlay whose card is the whole screen), with the title's menu hidden behind either. HUB_IC is the templates page's
  whole solid icon set, and tpIcons(root) fills every .hic[data-ic] under root. The slots: .tplSlots boxes from the third
  column to the tenth. showConfirm(msg, onYes, {q}) sets .cfQ (the question; else the first sentence of msg) over .cfMsg.
  renderMgrMaker writes .mkL and .mkR (same ids as before: mgName, mgClubIn, mgCode, mkSbBox, mgGo, mgKitCv, mgCrestCv;
  mkCrestBig new). Settings: the page rows (BUTTON LAYOUT, SKILL MOVES, LABS, ADVANCED) are .setRow with the old toggle
  classes on the row. Skill moves: skSel, the move picked (#skGrid holds its one .skCard, so skAnimate is as it was),
  #skList its rows (data-skpick). CTL rows: [name, icon, line, the whole], each .ctlRow carrying the whole as data-xpl.
- **v245: the cards' shadows.** renderMatchTac writes a .ptkSh for each man on the pitch (ptkShadows: the same tvPlace
  style as his card, data-shk his index) before any card, so each card, its own stacking context, paints over every
  shadow; .ptkSh is a card-sized box (--tw, --hw, --colW and --hh as a card's, 36 px high, the same depth scale) whose
  ::before is the shadow, skewed -42 degrees from its foot and nudged down 4 px. tokSlide moves each shadow with its card.
  The card's own ::before shadow (v243) is gone.
- **v244: the Hub template.** #careerHub is a twelve-column grid (areas top, btn, nav, cam, nws, fix, nxt, ovr; mirrored by
  .cpRight; the first two columns at least 58 px). .chTop holds #chCrest, #chClub, .chSub, #cpStats (.chDate with
  #chPhase) and .chSeason (#chMeta, "Season N · Division"); cpFitStats picks the week's words (data-top, else
  data-short) and the season's (full, "S1 · ", the division alone) together, measured with a Range to the fraction of a
  pixel. #chBottom sits in the btn area. hubIc draws HUB_IC (the icon sheet's solid icons, cut-outs as masks) into
  .hic[data-ic]; hubBldIc swaps a building's icon for the padlock. hubBoxes fills #chNewsN and #chNewsL (newsUnread:
  d.newsSeen, the key of the newest headline when the Clubhouse's News was last open), #chFixL (hubFixtures: the next
  league games and cup ties not played, with isDerby) and #chNextB; #chPos, #chRec, #chBudget, #chCap, #chLoyal and
  #chFansT are the club's box. data-hub news and fixtures open those Clubhouse tabs; PAPERS stays up (.none with
  nothing to read). cpFit scales the campus to the box's width (at most its own size, the canvas smoothed below 1x)
  with campus y 186 in the middle; #careerHub.placing spreads .cpMain over rows 2 to 4 at 1x. The Clubhouse's tabs end
  with Decorate, which opens the decor building; its MOVE THEM (data-hub move) hides the panel first.
- **v243: the face-off, two tactics pages, the ground filling up.** exhSideHTML: .exhOvr (clubOvrShown), .exhSideComps
  (data-exh sidecomp; exhSideComp(t,comp) puts the side on the other list's first club that isn't the other side's), a
  canvas drawn by SPRITE.previewMan(cv,seed,kit) for exhBest (the squad's best man who isn't a keeper, by ovr; seeded as
  the match seeds his look), .exhMeta his name, position and rating and kitKind, .exhChips (.exhForm, .exhStyle);
  exhCycle goes round CC_ORDER or CLUBS by the club's own list; BACK sits in .exhHead. #mtacOv has #mtTitle and #mtViews
  (data-mt view, data-v tac or swap) and MT.view, MT.off and MT.on; renderMatchTac draws .mtTacV (mtTacPanel: the seg,
  the three drops, insBtn and mtGoBtn, data-mt kick before kick-off and resume after) or .mtSwapV (the bench under the
  field; mtSwapPanel: a .mtSide for the man off and the man on, .mtCmp rows coloured by sixCol, data-mt doswap through
  mtSwap). openMatchTac(pre,view); a token takes --d (tvPlace's depth) for its scale and its cast shadow, and on PLAYER
  SWAP .offSel or .onSel and a .ptkSt strip. sixCol runs through STAT_STOPS (1 grey, 3.5 white, 6.5 green, 10 blue).
  moneyShow's STADIUM SUMMARY: .mnCard.mnWide, .mnGround with .mnMap (a .mnSt per stand by id, --f its fill, .noEnds
  and .noPrem), .mnFansIn, .mnList rows with data-seat and data-v, and .mnSoFar; every line it brings up is a .mnStep
  (the FUND SUMMARY's too), and a seat's line lights .mnSt[data-st] and adds to the running total. A rule at the end of
  the style sheet takes text-shadow off every button; .smBtn.disabled is var(--ink).
- **v242: the templates' notes.** SET_ROWS is halfMin, side, ht and tips; the settings card's middle is `.pScroll.setScroll`
  (it scrolls; no fitBox pages) with BUTTON LAYOUT, SKILL MOVES (data-setskills; skFromSet sends closeSkills back to
  SETTINGS) and LABS (data-setlabs: the new #labsPanel smPanel, its labsback to SETTINGS), and #settingsOverlay.fromMatch
  hides .setMenuOnly. The prefs loader sets pv, dk, art true and text 'n' every time, and oppShift 3 once, for settings
  without ev (ev 1 marks settings kept since). The harness's STAR sets oppShift 0 and ev 1 so the tests' exhibitions play
  as they were built; `classic-settings.mjs` sets ev 0 to check the change. renderSlots has no export and no import, and
  #chNetBtn no data-hub. The maker: MM.seen, MM_STEPS, mmCanNext and mmNext (its button and Enter), #mkSbBox.
  cornerSetOn needs !QS.open. qsRender with no suggestions: .qsNone and FORCE SUB (qsForce: the lowest staminaCap, then
  stamina, off for the best bench man for the slot, through qsMake). mgSeqTag returns ''. .mrBoard and .mrSide are grids
  with the crests at fixed columns. moneyShow builds two cards of .mnList rows shown one a press; the fund card's week is
  d.wl when it has a game's lines (gate, tv, partners, wages), else d.wlPrev with d.wl added (the club's already on the
  next Monday), else the match's own numbers, and whatever's left of the bank's move is "other". The season review's foot
  is rvFoot, from FITPG['B:review/'] (fitBox records n 1 when it fits), rvnext and rvback in mgAct, its pager hidden.
  Tests: `classic-settings.mjs` (new); the manager tests' 41 clicks on #mgGo are NEXT, NEXT, START CAREER now.
- **v241: the papers left unread.** mgAct's 'forward' asks paperWarnShow(d) first (unless ds.sure, from its GO ON
  ANYWAY, or window.__pwOff, a test's): with pileLeft(d) not empty it fills #paperWarn from pileBody and pileStamp -- a
  paper needs an answer when its buttons are more than NEXT -- PW_ROWS (4) rows, those first. The harness's pileAside sets
  __pwOff with the rest of the papers put aside, as does `manager-flow.mjs`; `manager-papers.mjs` checks the warning.
- **v240: windows as the match screen's boxes.** --pxWin is the outline and a 1 px --rim (the darker --rimLo ring gone),
  --rWin 6 px (it was 10), and every rule pairing --pxWin with var(--win) fills with --boxBg, rgb(20 26 44 / .9), the match
  chips' own; the campus picture's frame (.cpMain::after) the same thin rim. Tests: `classic-ui.mjs`.
- **v239: keepers, and two steadier tests.** buildTeams calls applyKeeperStats once the keepers exist (buildTeams.gk),
  so every exhibition and career match sets them from SQUAD and LINEUP as it does the outfielders (it ran once, at
  load). `classic-perks.mjs` checks both keepers against their squad entries. `classic-shots.mjs`: the runner check
  averages three runs, frames tagged TRACK or PAIR only. `classic-midfield.mjs`: without the ball, depths from frames
  tagged BLOCK; the lines' order checked, by a metre or two, not a fixed gap (a match's own block depth sets that).
- **v238: the sheets' changes.** STARS' pk and v from the Signature Players sheet; RUN_MUL's falsenine 0.7 from the
  Playstyle Tendencies sheet (styles/<key>: only what differs from OB_TYPE, RUN_MUL, SKILL_KEEN, HOLD_PREF, CARRY_WAY and
  GK_TYPE, as the game has them).
- **v237: seven more perks; near post and far post.** In PERKS: widevision (prepWorst), lastditch (slideLenOf and
  slideHitOf by lastDitchK: lastMan, none of his side's outfielders nearer his own goal), screamer (shootAt's LONG_PACE
  loss), cushion (touchDifficulty, by passLenM), contest (perkTick: ballLooseNow) and pest (perkTick: pestNow); the old
  screamer is finesse, in the same place in PERKS so a man rolls as he did (careerPerks maps a saved career's, once:
  p.pkv 237). postK (POST_NEAR 0.8, POST_FAR 1.2) scales a shot's spray by postSide, the post it's going for before any
  curl's aim inside; the far post's only along the ground (its peak a third of GOAL_H or lower), neither from outside the
  box or within POST_SIDE of the middle. Tests: `classic-perks.mjs`.
- **v236: the stars' perks from the sheet.** STARS' pk, as the Signature Players sheet gives each (players/<id>'s pk,
  matched by sheet id), and the sheet's numbers for the stars changed since v231. Tests: `classic-perks.mjs` checks
  every star's perks are known and three at most, Aura and Leader one a club, and a star in a match has his.
- **v235: ten more regular perks.** In PERKS: shotblock (blockReachOf), interceptor (the Def IQ burst in stepOutfield,
  its extra share bigger), clearhead (headClear's chance of a target and its error, and the defensive header's error),
  hookslide (slideContact sends the ball back over him: -170 px/s, up 150), holdup (perkTick: Strength while shieldingNow,
  then Short passing till p.holdUpT), engine (presserK, every sprint), ibiza (injHeal), biggame (bigGameNow: a career
  cup tie or isDerby, cached on careerFix), clutch (clutchNow: the second half's last third for 15 of 90) and phantom
  (readRun: the defender's Def IQ less 2 for a runner off the ball). Tests: `classic-perks.mjs` checks seven of them
  directly (Interceptor, Clear head and Hook slide by where they're used).
- **v234: perks.** PERKS, and PERK_SET (favMul 3, maxPer 3; PERK_MAX 3 for any man, a star included), with each perk's numbers as the Perks Master Sheet has them.
  rollPerks(seed, sub, style) rolls a man's regular perks from rng32(hashStr('perks|'+seed)): the seed his career id
  ('c'+id; kept on him as p.pk -- careerPerks) or 'n'+name+'|'+style. A star's are STARS' pk (starPerks), never rolled.
  applyEntry gives a match player his entry's (perksOfEntry). Each frame perkTick sets p.pkm, what his perks add just
  now, and p.pko, which of them may go over 10; statOf adds them: Godspeed (Speed 12), Untouchable on the ball (Strength
  +2, Acceleration +3), Predator onto a team-mate's through ball (predatorRun), Maestro after his touch (p.maestroT),
  Glorious Leader's team-mates (both composures +0.5, up to 10), Tiki taka (tikiRun: a side's completed passes in a row,
  ended by an interception or a change of hands; +0.1 a pass for each man with it, +3 at most, up to 10) and Aura
  Defense's opponents within 5 m (Off IQ -2, Ball control -1); one Leader and one Aura a side counts. statLerp takes a
  stat up to 15 (only a perk takes one over 10). The rest where they're used: presserK in the sprint's drain and the
  ceiling's wear; leapK in headJumpVz (Jumper; Apex at their goal); headPowerOf (Apex); curvePot(p,b,ov) for passes and
  through balls (Whipped pass), crossPot (Bend it like..), and for a shot from outside the box curveOf(p,long) and
  shotPowerOf(p,b,ov) (Screamer, Apex); the one-touch spray and prepWorst (Touch pass); mgRest (Reliable); foxRebound
  from keeperSave's parries and blockShots, the FOX rule in aiBrain, the burst in stepOutfield and your man's magnet (Fox
  in the box); the shot's charge, and the computer's on-ball cadence in range (Quickshot); touchPressure, runTouch's
  shake and aiTrapTiming (Press resistant: presResK -- the game's pressK is the K key); ballExposure (Untouchable's
  angle); directionalTouch (Maestro; a computer Maestro's pace comes on taking a team-mate's pass). perkChips draws them
  on the match card, the career tactics card and a career man's ratings side. Tests: `classic-perks.mjs`. Seen while
  testing, not changed here: an exhibition's or a career match's keepers keep the men the game loaded with, not their
  squads' keepers (applyKeeperStats runs once, at load).
- **v233: each side's strip in the shirt it's wearing.** `.sbNums::before` and `::after`, 4 px wide by each score, take
  --kitG and --kitR, which teamLabels() sets on #rScore from shirtCol(t): the club kit's shirt being worn (matchKits'
  change or third kit when the home shirts clash), else the drawn GRN / RED kit's (SHIRT_DEF, the shirts the keepers'
  tops are picked against). An inset rim at a third of the ink's white keeps a dark one in sight; the orange stripe
  that marked your score is gone. Tests: `classic-ui.mjs` checks both strips against the shirts on the pitch, and
  Liverpool's change kit against Arsenal. `exhibition-setup.mjs` is back as it was before v232: it plays First Touch
  Football (index.html), which v232 didn't change.
- **v232: the match screen as the scoreboard mockups have it.** #rBox holds the clock (#rClockChip: #rClock, and #rHalf
  1ST HALF / 2ND HALF; a word in place of a time, HALF TIME, FULL TIME or a lab's name, smaller and the well wider) and
  the score (#rScore: each club's crest, #tnG / #tnR shown only where there's none, and #sG / #sR in a 28 px panel), 122 x
  46 at the Studio's spot. SUBS, THEIR MAN and YOUR MAN are a well (.hW) and a panel (.hP) each, the way you're kicking and
  the menu a well, all 36 px and where they were; SUBS's word comes first in its markup, the number shown over it. The
  buttons keep their text (the code still writes PASS, THRU, SWITCH and the rest) with a drawing before it (.actBtn::before,
  masked by an SVG per mode) and a ring in --ring; the pulse and the armed glow keep the ring. Tests: `classic-ui.mjs`
  checks the new look (the box, the row's height, each button's ring and drawing) and finds the score box where the clock
  and the score were. YOUR MAN's name shares its line with his stars, so it has 76 px: about 19 names in 20 fit whole, and a longer one has his first name as an initial (the v228
  rule, T. Hendrinks); `manager-explain.mjs` takes that shorter name as his.
- **v231: the stars as the sheet has them now.** Thirty of STARS' lines take the sheet's numbers (its players; its
  clubs, formations and weights unchanged), their names, clubs, positions, playstyles, ages and skill stars as they were:
  shown ratings 1.7 up on average, from -3 (Tomas Lamb) to +8 (Mancala). starStats floors a star's numbers at 1: a 1 on
  the sheet's 1 to 20 halved to 0.5, under the game's scale (a career's packed numbers kept it at 1 already, so a star
  made there no longer matched his sheet), and the sheet's rating code does the same. A saved career's stars are made
  again as it's loaded (starSig). The sheet's thirty marked IN THE GAME (v231). Tests: `manager-career` and `classic-exh`
  compare a star's numbers with the sheet's halves floored at 1.
- **v230: the top of a stat counts for more.** A stat's value in a rating is x + g(w/wmax)(x - 1)^3/243 with g 1
  (OVR_CURVE): a point near 10 worth up to twice one near 1, by how much his playstyle counts the stat. Each playstyle and
  each line is set on it at its usual make and at the Premier Division's (OVR_TOP 81, ovrCurveCal), the straight line
  kept for what's reckoned from it (cwOverallLin, STYLE_REF); a man is made to a rating at the level his own playstyle's
  curve puts it (ovrDeltaFor) and nudged by that rating. Saved careers are rated again (OVR_RATE_V 230). The Signature
  Players sheet rates its stars on the same curve. Tests: `classic-clubs.mjs` checks the curve (where each playstyle is
  set, a deep creator's passing at the top and at the foot, men made to their ratings) and compares playstyles with their
  line's straight line; the migration checks in `classic-pace`, `manager-dev` and `classic-stats` allow for the curve's
  lift and a star's 99; `manager-economy`'s floor on a new club's wage bill is lower; `manager-career` takes the
  wonderkid's 87 to 92 (left at 85 to 91 in v229) and lets a man whose game costs more than a week's rest, by his Stamina
  or age, run down a little in Division 2 (the rest fresh); `classic-tactics` looks at what a man's spots cost his IQs
  with both lifted to 5 (one made with an Off IQ of 2 had no cost to show over the floor of 1), `manager-honest` the
  dressing room's mood on the side's most composed man (the same floor), and `classic-shots` their cross switching you
  with a crosser of Crossing 10 (a poor one's goes wide at random, and you're rightly put on whoever's nearest). Also: on the shortest phones (360 px high and under) a man's
  new-deal row stays on one line, a six-figure wage and all (the seasons figure 54 px wide, the gaps and AGREE a little
  tighter): it wrapped, and a listed man's deal side ran 5 px over the card (`classic-ui.mjs` lists him rated 85 now, so
  his row carries the longest wage). See **The top of a stat counts for more (v230)**.
- **v229: every stat two lower on the sheets, every rating two higher.** STYLE_SHEET and the stars' numbers two lower,
  a man's stats a point lower in the game (STAT_DROP), the ratings calibrated two higher (OVR_LIFT: STYLE_REF and
  OVR_REF 0.2 up), the leagues' levels 57, 65, 73 and 81. The money, popularity, skill stars, free agents' fees, youth
  intake, the story's two men, a cup tie's TV bonus (against a side of 90), the rating clamps and the ceiling two up
  with them, and an unscouted man's rating read from his wage on the new base. Careers (`st229`), kept exhibition
  sides and edited squads (squads v2) take the drop once. Tests: `classic-stats.mjs` checks the levels, a new career's
  Premier Division and a career from before loaded once; checks that set men at fixed ratings or rebuilt old careers
  moved two up (`classic-clubs`, `classic-moves`, `classic-pace`, `classic-roster`, `classic-saves`,
  `manager-career`, `manager-deadline`, `manager-dev`, `manager-economy`); scenes that rode on a
  man's own numbers set them (`classic-runs`, `classic-shots`, `classic-magnet`, `classic-touch`). See **Every stat
  two lower on the sheets, every rating two higher (v229)**.
- **v228: the match screen from the Studio; CHAMPION the one difficulty.** The Match screen's export from the Studio
  built in: the clock and the score on the left of the top row; SUBS, the way you're kicking, a new THEIR MAN chip (theirs
  on the ball, or else the nearest to your man), your man's window (169 px) and a wider menu on the right; no ? (the
  controls are in the pause menu); PASS 96 px and in from the corner, SHOOT, SKILL and CROSS placed from it, all clear of
  a notch. A long name in your man's window has his first name's initial. And the computer plays at CHAMPION with no
  choice for now: no DIFFICULTY row in SETTINGS, no chip on the exhibition screen, a level kept from before opens at
  CHAMPION (`dk` marks settings kept since). Tests: `classic-ui.mjs` checks the row and the buttons where the Studio has
  them and THEIR MAN; `classic-difficulty.mjs` the fresh and kept level and that there's no choice; `manager-flow.mjs`
  and `manager-firstweek.mjs` the controls from the pause menu only; the harness keeps a test's level with `dk`. See
  **The match screen from the Studio (v228)** and **Champion, the one difficulty for now (v228)**.
- **v227: the title page's stadium from the Studio.** The title screen's export from the Studio built in: its picture,
  the stadium by day (1672 x 941), behind the title page in place of v222's, under the same wash. The check in
  `tests/classic-ui.mjs` takes the new size. See **The title page's stadium from the Studio (v227)**.
- **v226: the tactics pitch upright.** The Tactics, a match's TACTICS and the Squad tab's little pitch draw the
  formation upright on the Studio's pitch picture, Retro Pixel Soccer Field (your goal at the foot), each line a row placed by the picture's
  perspective, the rows a man's height apart and every line inside the touchlines. The bench stands down the pitch's
  side on a phone 760 px wide or more. Checks in `tests/classic-ui.mjs` and `tests/classic-midfield.mjs` changed to
  match. See **The tactics pitch upright (v226)**.
- **v225: a footer along the career.** The kit's bushes and grass along the foot of the campus and every building
  page, in a band of their own (cut into the bushes at each end and a stretch of grass that repeats, so it fits any
  width). The page stops above the band; halfway into it at 380 px tall or less; where it always did at 350 px or
  less. The market's list shows 10 rows at once on an 844x390 phone (11 before). A new check in
  `tests/classic-ui.mjs`. See **A footer along the career (v225)**.
- **v224: Roboto Condensed, and the title page from the Studio.** Roboto Condensed is the one font for words and
  figures (the pixel font only for symbols), buttons semibold, its three weights loaded at the start. The title page
  as finalized in the Studio: five buttons in one centred column; the labs and SKILL MOVES off it. Player tokens'
  two lines closer, to keep the room over and under them in the new font. SKILL MOVES' clips never start before 0
  (a frame stamped before the page opened sent them to frame -1, and the ball's missing picture stopped them all).
  New checks in `tests/classic-ui.mjs`; the tests open the labs from code; `tests/manager-ledger.mjs` takes the
  week's money on one page. See **Roboto Condensed, and the title page as laid out in the Studio (v224)**.
- **v223: the logo on the title page.** Fulltime 9's logo in place of the title page's words, sized to the room above
  the menu (44 to 100 px on a phone, up to 140 on a tablet); a Pro Max's or Plus's menu in two columns so it fits. New
  check in `tests/classic-ui.mjs`. See **The Fulltime 9 logo on the title page (v223)**.
- **v222: a picture behind the title page.** The start menu shows a stadium on match day under a wash of the screen
  colour, deepest behind the title and the build number. New check in `tests/classic-ui.mjs`. See **A picture behind the
  title page (v222)**.
- **v221: one colour scheme.** Settings' COLOURS is gone: the game is in one scheme, the blue one that was the default,
  and RUBY, SILVER and MINT are gone with it; a pick saved before opens in blue. New check in `tests/classic-ui.mjs`.
  See **One colour scheme (v221)**.
- **v220: the career's home and Tactics as they were.** Fulltime 9's look (v206) and its type (v207) are taken off the
  career: the home screen is the campus with the menu down the left and the money along its foot again, the Tactics the
  pitch on its side with a face on each man, and every career screen is in the pixel kit and the pixel font, in the
  scheme Settings has. Nothing a career does has changed. New checks in `tests/classic-ui.mjs`;
  `tests/manager-career.mjs` reads the cup game off the campus's strip again. See **The career's home and Tactics as
  they were (v220)**.
- **v219: after your first touch, no spinning round.** Your own touch loose by you, you go to it first -- pushed more
  than 35° away from it, you're steered to it from the side you're pushing toward -- and turn with it once it's at your
  feet; with the ball your body never turns round in a frame. You used to spin straight round the way you pushed and
  leave a loose touch behind you (you had it back 4 times in 8; now 8 in 8). New checks in `tests/classic-touch.mjs`.
  See **After your first touch: no spinning round, and you go to it (v219)**.
- **v218: turning with the ball, round his front at his Ball control's pace.** The ball comes round the way he's turning,
  across his front, never round his back (with it off to one side and him turning the other way it used to take the
  short way, round behind him); off his front, yours can turn away from it only half as fast as it comes round, so he
  can't turn at full speed till it's in front of him. How fast it comes round is his Ball control (it was his Dribbling,
  and one just received, his Agility). New checks in `tests/classic-settle.mjs`; `classic-dribble` reads the ball round
  by Ball control. See **Turning with the ball: round his front, at his Ball control's pace (v218)**.
- **v217: Ball control places a directional touch.** How near the way you flicked it a directional first touch goes, and
  how near the weight you meant, is the man's Ball control: typically 1° off and just the weight he meant at 10, 5° off
  and a seventh heavy or light at 5.5, 12° off and a third at 1 (it was 2°, 5° and 9°, the touch for the moment alone).
  New dials for it; the old aim error is gone. New checks in `tests/classic-traplab.mjs`. See **Ball control places a
  directional touch (v217)**.
- **v216: a directional touch without the jump.** A flick on SKILL sends the ball on from where it meets his foot, and
  he turns to go after it at his own pace; one sent on behind him curls round him, never through him. It used to be put
  round on the side it was going, and him turned that way, the moment he touched it. New checks in
  `tests/classic-traplab.mjs`; `classic-touch` reads a curled touch's way once it's round. See **A directional touch
  without the jump (v216)**.
- **v215: three changes taken out, and a directional touch that pops up.** From the list of changes since v207, as
  chosen: a cut at pace no longer pushes the ball out from his feet and nothing on the run gets away from him (v208);
  out of a skill move the ball's at his feet at once (v208); the stick held after a flick is yours again (v212). The
  directional first touch pops up off his foot, about 8 px. Their three dials are gone, and the skill moves' clips are
  recorded again. `tests/classic-dribble.mjs` and `tests/classic-traplab.mjs` check the new ways. See **Three of the
  changes since v207 taken out, and a directional touch that pops up (v215)**.
- **v214: the first touch only as good as the man, and a directional touch into space.** Even with nobody near, a
  first touch is only as good as the man's Ball control and the ball's pace (a Ball control 5.5 man takes a 20 m/s
  ball about a third PERFECT, where nearly every one was), and under pressure much as before. A directional first
  touch is pushed into space and is his again only once he's caught it up and it's at his feet (about 2 m from him,
  half a second; it was his again a fifth of a second on). A CLEAN touch, taken back, counts as received from the touch.
  In a match, goals about as many, fewer shots. The magnet works in the Trap Lab. New checks in
  `tests/classic-traplab.mjs`; `classic-touch`, `classic-cutout` read v214's touch. See **The first touch only as
  good as the man, and a directional touch into space (v214)**.
- **v213: copies of a shape.** The formations as set on the Signature Players sheet: five copies -- 3-3-2 (2),
  3-2-3 (2), 3-2-1-2 (2), 4-3-1 (2) and 4-1-2-1 (2), each a shape's lines with its spots set another way, on the menus
  after the one it's a copy of -- and 3-1-2-2's DM and 3-2-2-1's two CMs. A copy plays by its spots: three central men
  in a line stand in off the touchlines and play in the middle, two wingers on their own up front out wide; a squad
  made for it is drawn for its spots; it defends as the one it's a copy of. A side kept for an exhibition club in
  3-1-2-2 or 3-2-2-1 is dealt afresh. The shape menus are four across. New test: `tests/classic-copies.mjs`. See
  **Copies of a shape (v213)**.
- **v212: the Trap Lab, back; and the directional first touch, with the stick held.** TRAP LAB is on the start menu
  again, taking the ball as a match does (no timed press): a flick on SKILL sends your first touch a way, and the lab
  reads out each touch, its grade, the way it went against the way you flicked, and how soon you're on it again. And
  the fix it was brought back for: flick, then hold the stick the way you flicked, and you still meet the ball -- it
  used to take you off its line, and 8 balls in 14 ran past you; now none. New test: `tests/classic-traplab.mjs`. See
  **The Trap Lab, back; and the directional first touch, with the stick held (v212)** and **Trap Lab**.
- **v211: Off IQ on a run.** How a man reads a run off the ball is his Off IQ: how soon he sees one's on (and how
  narrow a gap, from how far off), when he goes -- with the man on the ball about ready to play it, so as to be over
  their line a beat after it's played, not before -- how far onside he waits, how well he keeps his lane as their line
  shifts, and how soon he calls a run off when the man on the ball's closed down or the way through is shut, or gets
  back onside when he's gone too soon. At Off IQ 5.5 he sees runs as before and waits as far onside; at 10 he's onside
  every time the man on the ball's ready, and flat out; at 1 he's often offside, and slow off the mark. The same for
  your side's men and the computer's. New dials, and a new test: `tests/classic-runiq.mjs`. See **Off IQ on a run
  (v211)**.
- **v210: receive, settle, then go; and a pass got ready.** A ball a man has just received beside or behind him, the
  way he wants to go: he has to get round it first, as fast as his Agility turns him, his pace and acceleration cut
  till it's in front of him (never frozen; on the run, no quicker than he's going; in front of him already, nothing
  changes) -- behind him, away in 0.97 s at Agility 1, 0.53 s at 5.5, 0.38 s at 10, against 0.07 s with it in front.
  Agility is also how well he gets going again the other way. Off IQ is how soon a pass is ready, not how good it is
  once it is: the moment he has the ball, or has just got round it or turned, a pass goes less true, ready in 0.3 s at
  Off IQ 10, 0.5 s at 5.5, 0.8 s at 1 (a flat share off the turn penalty before). The same for you and the computer.
  New dials, and a new test: `tests/classic-settle.mjs`. See **Receive, settle, then go; and a pass got ready (v210)**.
- **v209: pressure, and composure by the action.** Pressure is one number for how hemmed in a man on the ball is, read
  by every touch, pass, cross, dribble and shot: every man of theirs near him counts, the nearer the more (full at
  1.6 m, none from about 7 m), as if nearer still when he's running at him (never more than 1.6 m nearer), and more of
  them more pressure, less and less for each one more, never past full. It was the nearest man alone. Composure goes by
  what he does, not where he is: Composure in traffic for his first touch, a pass and his touches running with it,
  anywhere; Final third composure for the final ball into a scoring position (into their box, or central and worth 0.05
  xG) and every shot (v370: one Composure for all of it). A cross feels pressure now, half as much as a pass. Composure no longer makes the computer keener
  to shoot. Over 90 minutes of computer against computer the matches play as they did (0.80 shots a minute both, 37
  goals and 40). New dials, and a new test: `tests/classic-pressure.mjs`. See **Pressure and composure
  (v209, v370)**.
- **v208: Dribbling and Ball control, each with its own job.** Ball control is the cone in front of a man that he takes
  a ball in, round the way he faces (not the way he's moving): 120° in all at 1, 180° at 5, 210° at 10, a smooth curve
  between, the touch harder a bit at a time toward its edge and less sure there, and past his Back to it angle (80°,
  110°, 125°) he can't take it at all. It tells under pressure too, where before facing counted for nothing once he was
  pressed. Dribbling is the ball at his feet once he has it: each stride's knock out to 28 px from his middle at 5.5 (as
  everyone's went before), 35 at 1, 21 at 10, a poor dribbler's further flat out; every cut at pace takes it round with
  him, more the worse he dribbles, and back as quick as he dribbles, so a quick man who can't dribble turns away from it;
  a touch that would take it 28 px out gets away from him, loose and anyone's, till he's caught it up (cutting at a
  sprint at Dribbling 1, never running straight from 3 up, never at 5.5); out of a skill move the ball's off his feet a
  moment by his Dribbling; the ball comes round with him quicker the better he dribbles (0.1 s a quarter turn at 10,
  0.25 s at 1). His own touch got back, and a perfect first touch, are taken where they are and brought in, not jumped to
  his feet. The same for you and the computer. Agility still turns his body, Strength still shields, the reach is still
  18 to 32, and the skill moves keep their timing, stars and the way they sell a man. Over 45 minutes of computer against
  computer at 60 frames a second, before and after: 28.1 and 28.0 passes a minute, 2.5 and 2.8 tackles, 6.6 and 6.7
  turnovers, 0.91 shots and headers both, 14 and 12 goals. New dials for both, and new tests:
  `tests/classic-dribble.mjs`. See **Ball control's cone, and Dribbling at his feet (v208)**. The skill moves' clips are
  recorded again.
- **v207: the career in Roboto Condensed.** The career's screens are in Roboto Condensed, carried in the page so every
  phone shows the same: Bold for page titles, section headers and buttons, SemiBold for the menu, the tabs and labels,
  Regular for small stats and descriptions. It was the phone's own rounded font. Settings credits it beside DotGothic16.
  Taken off again in v220.
- **v206: Fulltime 9's look for the career.** The career's screens in cream, forest green, yellow and navy, after the
  Fulltime 9 pictures: a bar along the top of every one (your club, the day and the week, the season, your phone, the
  week's button, the menu), the buildings down the left with Squad and Tactics among them, the home screen the campus
  with Next Game, News & Papers, Fixtures and Club Overview round it, and the training pitch's Tactics upright -- their
  goal at the top, each man all of him in your kit, the menus down the left with a step either way, his card and the
  bench down the right. The transfer market is the phone in the top bar. Nothing a career does has changed, and a saved
  one opens as it was. Taken off again in v220: see **The career's home and Tactics as they were (v220)**.
- **v205: the sheet's clubs and weights.** What was set on the Signature Players sheet goes in: each playstyle's
  rating weights as set on its Ratings page, 0 to 5 a stat (the stars move three points at most; see **By his
  playstyle**); twenty-two clubs' styles and shapes as set on its Teams page (Manchester City a 3-4-1, Bohemia Munich
  a 4-1-3, Paris Eiffel a 3-2-3, Bergamont Juvenile a 3-2-2-1; see the tables under **Every club has its own shape** and **Every club has its own way of playing**), their
  stars in the spots set for them, Paris Eiffel's 3-3-2 without the ball, their forwards conserving, and Paris and
  Bohemia Munich wide; and Paul Jolla to Bergamont Juvenile. A club can have a shape without the ball, a width and
  team instructions of its own now; one without plays its style's, in an exhibition as in a career (an exhibition
  side used to be BALANCED in width whatever its style, and defend in whatever block the last match had left). A
  saved career has its clubs set so, Paul Jolla moved and every man rated again when it's loaded.
- **v204: one COUNTER-ATTACK.** FLUID COUNTER and DIRECT COUNTER are one style, COUNTER-ATTACK: a compact block a
  little deep (the back line at 24 m, the midfield on the line of engagement at 42 m: between the two), one forward up,
  and when it's won it goes in behind when the run's on, else forward on the carry and in short, quick passes; mixed
  from the back. Aston Villa, Crystal Palace, Nottingham Forest, Sunderland, Paris Eiffel and Madrid Athletics play it.
  A side, a club or a career kept as either counter is a COUNTER-ATTACK; a career's club that played either keeps the
  shape it had. Six styles to pick from now.
- **v203: pace by playstyle.** In a man's rating, speed and acceleration count as much as his playstyle is about pace,
  like everything else in it -- a speedster's 5 and 4, a pacey winger's 5 and 5, a stopper's 3 and 2, a target man's 2
  and 3 -- where they were 6 and 5 for everyone, more than any other stat. Each playstyle's usual man still rates what
  he did, so the leagues stay where they are; a quick man of a slow playstyle rates a little lower and a slow one a
  little higher. The stars move a point at most (Bobby Lebowski and Anders Nesta up one; Paul Madreen, Lorry Maddsen,
  Zacary Zayn, Igor Hollinger and Alan Haggerd down one). A saved career is rated again when it's loaded. See **By his
  playstyle**.
- **v202: ratings by playstyle, and the clubs as set.** A man's rating is worked out from what his playstyle is good
  at: its best stats on the master sheet count 5, its worst 1, the rest between, and pace still counts most (speed 6,
  acceleration 5) -- where it used to be his line's weights, a wing-back rated like a centre-back. Each playstyle's
  usual man rates what he did, so the leagues stay where they were and nobody's stats change; what's moved is the
  rating of a man who's better or worse than usual at what his playstyle does (Mancala 74 to 80, Kyle da Bastion 89
  to 92, Paolo Zeevata 86 to 79). Saved careers are rated again when loaded. Each club's shape, way of playing and
  where its stars play can be set on the Signature Players sheet's new Clubs page, for an exhibition and for its club
  in a career (which now plays the same way); a side kept with a club starts again once the club's set another way.
  A star with one name -- Mancala, Needemeyer, Yemen -- isn't given a first name in his window in a match. A new man's
  wage is set on the rating his stats make him. See **By his playstyle** and **The clubs, as set**.
- **v201: thirty-three stars.** The Signature Players sheet's every star is in: eighteen new -- Bobby Lebowski, Torrent
  Hendrinks, Ryan Kane, Mo Celeste, Alan Haggerd, Soo-min Hyuk, Peter Sole, Paul Worra, Greasy Man, Paolo Zeevata, Yanet
  Audi, Paul Jolla, Tomas Lamb, Ruby Ganga, Lorry Maddsen, Lorena Parlor, Zacary Zayn and Hernan Javier -- and the
  fifteen as the sheet has them now: Mancala a wing-back of his own, Igor Viking Igor Hollinger, and skill move levels
  set (Needemeyer, Yemen and Mancala five; Igor Hollinger and Nagala Kone one). A club's stars are placed together, as
  many in their own positions as can be (28 of the 33; the other 5 in a second position of theirs, none out of
  position), and Manchester United line up 4-2-2 for Ryan Kane and Peter Sole. In a career a star comes in for the weakest
  man in his position at his club, else for one the club can spare -- not, as before, the weakest of his line, which
  could leave a club with two stars in midfield without a man for one of its midfield spots. A saved career gets the
  new ones when it's loaded and has the changed ones as they are now -- one from before v200 too, its stars taken as
  v200 had them.
  Names as on the sheet, the first and last words capitalised. See **The stars**.
- **v200: the stars' skill stars, and the sheet's changes everywhere.** Each star's skill stars (the skill moves he
  can do) are his own, set on the Signature Players sheet; each keeps what the game had drawn for him till they're
  changed there (Messiah Petita, Michaelangelo Donnatello, Le CutInside, Anders Nesta and Needemeyer four; Christian
  Star, Luka Magic, Yemen, Igor Viking, Jobe Bowling and Nagala Kone three; Mancala and Kyle da Bastion two; Paul
  Madreen and Van Veers one). In a career they're his at any age. A star changed on the sheet now reaches a saved
  career when it's loaded -- his name, numbers, age, position, playstyle, skill stars, and his club unless you've
  signed him -- as well as exhibitions and new careers. Each star knows his own entry on the sheet. See **The stars**.
- **v199: Nagala Kone, and Van Veers.** Nagala Kone, a holding midfielder off the Signature Players sheet, plays
  for Chelsea (Chaelsae in a career), in for the man in his position; a saved career gets him when it's loaded. Van
  Vander is Van Veers, as the sheet has him: a saved career renames him, and a side kept in an exhibition gets each of
  its stars as the list has him now. Mancala stays at Madrid Royale, with Nagala Kone's numbers till his own are made
  on the sheet (in v198 the two were one man). Luka Magic keeps his name. See **The stars**.
- **v198: the stars, and the Champions Cup in an exhibition.** The fourteen men made on the Signature Players sheet
  are in the game, each at his club with his numbers exactly as made and his playstyle shown as UNIQUE (he plays like
  the style he was made on): Messiah Petita, Yemen and Anders Nesta at Catalunya Garnet; Christian Star, Luka Magic
  and Mancala at Madrid Royale; Michaelangelo Donnatello and Needemeyer at Paris Eiffel; Le CutInside at Bohemia
  Munich; Paul Madreen at Milan Red; Jobe Bowling at Dortmund Yellow; Van Vander at Liverpool (Livermoore in a career);
  Igor Viking and Kyle da Bastion at Manchester City (Mancunian City). An exhibition can pick the Continental Champions
  Cup's twelve clubs (a tab of their own in the full list), each in its colours, shape and way of playing, its men
  named from its own country's names. A career gets the stars once, a saved one when it's loaded, and the clubs from
  abroad keep theirs through their new squads each season. See **Exhibition** and **The stars**.
- **v197: Seville FC.** A twelfth club from abroad, from Spain: **Seville FC** (SEV), in white with red, a point
  under the Premier Division's mid-table side, like Lisbon FC. Twelve from abroad and the Premier Division's top four
  make the sixteen, so the extra place v196 gave the holders (or the fifth) is gone: the top four go in, and nobody
  else of ours. A computer club in the Premier Division has something to play for while the top four are in reach
  (fifth in v196). A saved career keeps its eleven as they are and gets Seville FC; one from before v196 gets its ten
  renamed and the other two. See **The cups**.
- **v196: the Continental Champions Cup.** The career's top competition is the **Continental Champions Cup** (CCC
  on the fixtures; it was the Champions League) and the leagues are **Division 2**, **Division 1**, the **National
  Division** and the **Premier Division** (League 2, League 1, the Championship and the Premium League before; on a
  man's record D2, D1, ND and PD). The clubs from abroad are eleven: Madrid Royale, Catalunya Garnet, Madrid
  Athletics, Paris Eiffel, Milan Centrale, Milan Red, Bergamont Juvenile, Bohemia Munich, Dortmund Yellow, Lisbon FC
  and Istanbul FC, each in its own colours and letters, Madrid Royale the best side in the game. With them go the
  Premier Division's top four and one more of ours, the holders if they aren't in already, else the fifth: sixteen,
  in four groups of four as before. A season's review says TOP FOUR for third and fourth (TOP SIX before), and a
  computer club in the Premier Division has something to play for while fifth is in reach (sixth before). A saved
  career has its ten old clubs from abroad renamed in place (ids, squads and all) and the eleventh added; one saved at
  a season's end sends the top four and the fifth, as the holders aren't on its record. See **The cups**.
- **v195: every rating shows.** The stretched rating a card shows is worked out from a man's exact rating, the
  fraction his stats put on the whole number included, so every number from 60 to 99 can come up: stretched from the
  whole numbers alone, 63, 69, 75, 81, 87 and 93 never did. Nobody's shown rating moves by more than a point. A side's
  rating in the fixtures is the average of what its men's cards show. See **The rating shown**.
- **v194: the best rated higher.** The rating a card shows is stretched over 60, each point over it a point and a
  fifth (99 at most): 70 shows 72, 80 shows 84, 86 shows 91, and 60 and under are as they were. Stats, and everything
  worked out from a rating -- wages, prices, a side's strength, simulated results -- are as they were. On the
  exhibition screen Arsenal show 81 (77 before) and Manchester City 80, their best man 91; Hull City still 62. See
  **The rating shown**.
- **v193: a playstyle's strengths surer than its weaknesses.** How widely a new man's stats scatter round his
  playstyle's goes by how good it is at each: half a point a standard deviation on its best stats (the sheet's 1), 0.7
  on its worst (the sheet's 1.4), and the rest on a straight line between by where they sit on the sheet -- a Stopper's
  strength 1, his speed 1.2, his crossing 1.4. (v192 had 1 on every stat.) Exhibition sides scatter as they did. See
  **The master sheet's numbers**.
- **v192: the playstyles brought down, and spread wider.** Every outfield playstyle's numbers are the Stats by
  Playstyle sheet's as you brought them down across the board: 585 of 682 changed, about a point and a quarter on its
  1 to 20, a little more off each one's weaker stats. A new man's stats scatter half a point a standard deviation round
  his playstyle's (the sheet's 1; it was 0.4, the sheet's 0.8). In a career his rating still says how good he is: a man
  of a given rating is about as good as before, his lesser stats a little lower and his main ones a touch higher.
  Exhibition sides aren't made to a rating, so they come down about six points: their starters average 68 (74 before),
  Arsenal's 77 and Hull City's 62. See **The master sheet's numbers**.
- **v191: the players back as they were, and no heights.** The redrawn players of v187 to v189 are gone: every man
  is the original sheet's again -- its bodies, its run and slide, the seven hairstyles mop, crop, bald, afro, long,
  mohawk and bun -- and the keepers have their one drawn head back. Short, medium and tall (v184 and v185) are gone
  with them: no height on anybody's card, a throw-in held where it always was, and each man a touch bigger or smaller
  as before v184. The supporters in the stands (v187), the crowd as the gate brings it (v186) and the smooth ring on
  the grass (v190) stay. See **Every player looks like himself**.
- **v190: the ring on the grass drawn smooth.** The dotted ring round the man you control is round dots spaced evenly
  the whole way round, drawn smooth, not in the pitch's 2 px whole pixels -- where its dots bunched and ran together
  down its sides. The other rings on the grass go smooth with it: the amber one on the man your cross is for, your
  corner's reticle, and where your keeper's punt will come down. See **On the pitch**.
- **v189: the slide as it was.** The slide and getting up off the turf are the ones the game had from the start again
  -- tucked under him, legs out the way he's going, a puff of dust behind, then up on one knee -- their pixels as they
  were, with his own head on them, in place of v187's and v188's stretched out flat. See **Every body frame by hand**.
- **v188: every body frame drawn by hand.** The players' bodies were posed by a small rig; now every frame is drawn
  pixel by pixel in the five views -- standing, running, the shot, the pass, the slide and getting up -- and the
  keeper's set, the ball in his gloves, the dive and going down big. The run steps the way the reference sheets walk,
  no hand swings up by his head, and half turned his legs stay side by side under him. The heads keep their
  hairstyles with the reference sheets' eyes (lid and iris over white and pupil) and the cheeks outlined in the skin's
  own line. See **Every body frame by hand**.
- **v187: the players and the stands redrawn.** Every part of the players is drawn again by hand from the reference
  sprites: seven hairstyles (spikes and a side parting in for the long hair and the bun), beards and headbands, the
  slide, and the keepers -- set, side-stepping, running, the ball in their gloves, the kick, the dives and going down
  big -- who wear their own hair now. Short men keep their knees. The supporters in all five stands are drawn the
  same way, from the chest up and smaller, and a crowd takes exactly its share of the seats. See **Every player looks
  like himself** and **The supporters**.
- **v186: nobody tells you the crowd.** No projected crowd or gate when you set ticket prices: the stadium's screens
  show the last home game's instead (blank before the first). The far stand in a match is as full as its seats sold,
  and at full time THE GATE says who came, stand by stand, and what they paid, before THE MONEY. The books and NET/WK
  count the gate as the last games took it. See **Nobody tells you the crowd**.
- **v185: keepers all one height.** Every keeper is medium, as drawn: in v184 60 in 100 were tall and 5 short. The
  outfield heights are as v184 had them. See **Every player looks like himself**.
- **v184: players are short, medium or tall.** Every man is one of three heights, 2 px apart on his 32 px sprite: a
  tall man two rows taller, one at the knee and one in his boots, a short man two rows shorter, his head, shirt and
  feet as drawn and his feet on his spot. It's seeded like his look, from his name (a career man's from himself), and
  weighted by his line: 60 keepers in 100 are tall, 40 defenders, 25 forwards and 15 midfielders (35 midfielders in
  100 are short). His card says it. The old 0.95 to 1.06 scale on each look is gone. For now it's only how he looks.
  See **Every player looks like himself**.
- **v183: the sheet's pace, stamina and strength tuned again.** 79 numbers from the Stats by Playstyle sheet, all
  speed, acceleration, agility, stamina and strength (the Wide midfielder's stamina 15, the Box-to-box's 17, the
  Wing-back quicker at 17, the Stopper 13), so the game and both sheets have the same numbers. What each archetype's
  numbers rate now runs 65 (the Anchor) to 76. See **Playing styles**.
- **v182: the master sheet's numbers in the game.** Every archetype's usual make is the master sheet's now -- the
  outfield ones as tuned stat by stat on the Stats by Playstyle sheet, the keepers' from the master sheet as saved: 518 of
  its 766 numbers changed. A man is still made to a rating, now from his archetype's own level (what its numbers rate, 65
  to 77), all of his game moved together, so the shape holds at any rating: made at the rating its numbers rate, a type's
  men average the sheet's numbers within a tenth of a point on its 1 to 20, every one exactly his rating. His stats
  scatter on a bell curve, the sheet's 0.8 a standard deviation (an even spread as wide before). His development leans
  toward what his archetype has over his line's by how much it has. The men already in a career keep their stats; new
  ones, an exhibition side's and a career saved before players had stats of their own get the sheet's. See **The master
  sheet's numbers (v182)**.
- **v181: the slowest flat out at 5.5 m/s.** A Speed 1 man's top speed is 5.5 m/s again (v179's twentieth off took
  him to 5.1; it was 5.4 before that), the quickest still 8.7, everyone between on the line from one to the other --
  Speed 5.5 7.1 m/s (6.9 in v180). A metre flat out still costs the same whoever runs it, so a slow man's second
  flat out now costs a bit more: a Speed 2 man's about a fifth less than a Speed 6 man's, where it was a quarter
  less. See **Pace, with the ball and without**.
- **v180: the hurt stay on till you take them off; your corner aimed; crosses into the heart of the box; no hopeless
  shots.** A man of yours hurt in a match stays on, slowed, a red cross over his head (theirs too), till you take him
  off: he tops the quick subs -- your planned man for him, else the bench's best at his spot -- the chip lit, and
  tapped he goes at the next break in play (v116-v179 he came off by himself). At your corner the stick moves a
  reticle round their box -- 8.5 m out in the middle to start, anywhere in the box but the goal line -- and your
  cross goes there, as does the one crossed for you when your time's up. The corner's men in midfield stand between
  the edge of the box and halfway, 24 to 36 m out (on the edge of the box before). A cross goes into the heart of the
  box -- no further out than 12 m, no wider than 9 m off the middle: a man on the edge of the box isn't crossed to
  while one of ours is in it, and on his own the cross goes in front of him; yours and the computer's. A cross bends
  by Curve in tenths, 10% of the most at Curve 1 up to all of it at 10 (it had the through ball's table, none at 1).
  A pass off your first touch is never a through ball, nor the computer's first-time ball. The computer doesn't take
  a shot that goes in less than one time in 25: twelve computer matches with every man at Long shots 3, shots from
  25 m and further 30 → 1, goals level. A sprint at a dead ball costs nothing, the bar filling as if he stood still,
  and the men going to their places sprint however tired. A man under Acceleration 5.5 builds speed a touch slower
  again (a tenth at 1). See **Your corner's reticle**, **Into the heart of the box**, **A cross bends by Curve a tenth
  at a time**, **No through ball off a first touch**, **Not a hopeless one**, **Nothing at a dead ball** and **In a
  match you play**.
- **v179: subs at a break in play, tired men flagged sooner, volleys less true, a twentieth off top speed.** A sub
  asked for with the ball in play -- a quick sub's line, or TACTICS -- waits for the next break in play (a throw-in, a
  corner, a goal kick, a goal, offside, the whistle) and comes on then, his line ringed till then; tap it again and he
  stays on; with the ball dead, there and then. The quick subs' chip lights up for a man whose stamina can only come
  back to 70% (it was 60%), and the list takes a man under 90% (it was 85%). A ball struck first time keeps less of
  his accuracy the higher and quicker it comes -- a quick volley at the waist 0.72 of it -- yours, the sliding finish
  and the computer's first-time finish: from 12 m out, your volleys at the waist 76% inside the posts → 70%, the
  computer's 82% → 71%. Every man's top speed is a twentieth down (5.1 to 8.7 m/s flat out, it was 5.4 to
  9.1), a second flat out costing what it did. See **A sub comes on at a break in play**, **A volley** and **Pace**.
- **v177: state, not sentences, everywhere.** The handoff's J1 audit: no building's screen shows a sentence longer than
  a label by default -- the fixtures' form as dots, NO CUPS, the squad pitch's shape, the Selection tab's HOW IT WORKS,
  and an empty list a chip, their words a tap away. See **State, not sentences (v177)**.
- **v176: the papers, numbers first.** Every factual Monday paper leads with its facts, a chip each under its
  headline (the handoff's J4), and its words after them no longer say a number the headline or the strip shows: the
  dressing room's change, a bid's worth and terms, a sponsor's fee, a new deal's ask, who's out and how long, who's
  coming on, the next game, the week's money. See **The Monday papers**.
- **v175: the ground from above.** The Stadium rebuilt to the handoff's J4: the Stands tab a plan of the ground, each
  stand with its name, the level as pips, its price and how full it is, beside SEATS, FANS, FULL and BOARDS and the
  ground's five levels as a path with BUILD IT; the Sponsors tab with its money as tiles, the sizes of firm calling
  and your standing against the next, and each place's firm size as squares; the Money tab's figures as four tiles,
  their sentences a tap away. See **The ground** and **Sponsors**.
- **v174: the coaches' posts as tiles.** The Staff tab (and the academy's Coach tab) rebuilt to the handoff's J4: the
  posts as tiles across the top, each with its coach (or VACANT), his rating as pips and NEW in the week new men come;
  the men to hire a dense row each under them, the list scrolling, the posts filled, the men to hire and the next
  lot's week counted over it. See **Five coaches, a post for each from the start**.
- **v173: a building's screen.** The training pitch, the physio, the scouts' house and the academy, and a building not
  yet up, on one screen each (the handoff's J4): its level as pips, what it does as the numbers it changes with the
  next level's beside them, its levels as a path with a lock on one its clubhouse isn't up to, your money against the
  next and the button (or against the clubhouse it waits for, and the way there). The scouts' Assignments a grid. See
  **A building's screen (v173)**.
- **v172: the Clubhouse on one screen.** The Club tab rebuilt (the handoff's J2): who you are, the money, the fans,
  the week's net and the dressing room as tiles; the form as dots and the next game; the six buildings as tiles with
  their levels as pips (a tap goes there; those the next clubhouse brings ringed); the clubhouse's path as nodes, your
  money against the next and MOVE IN; your career in three numbers and a chip a season; the seven records a card each.
  No pages and no sentences: each is a tap away. See **The Clubhouse on one screen (v172)**.
- **v171: lists of players you swipe.** The squad, the market's lists, the scouts' reports and the academy are one
  list each, swiped with a finger, never pages (the coaches to hire too): a man a line (a coloured position chip, his
  name and ▲ or ▼, his age, his rating, five mood dots and a fitness bar for your own, his wage or price), an edge
  for your nine, the subs, a loan or the transfer list, and words only for what needs doing (DEAL ENDS, NEW DEAL,
  UNSETTLED, BUYBACK, WANTED, OUT 3W). The count, the filters and the column heads stay put over it, 6 MORE at its
  foot till the end, and it keeps its place when you tap a man or drop one on the pitch. 12 rows of the squad on a
  phone at once (it was 4 to a page), 11 of the market's. The sentences over the lists are a tap on their count, the
  window a badge; potential a POT column where a list has it; in the squad, up or down scrolls and across carries a
  man to the pitch. See **A list of players you swipe (v171)**.
- **v170: the handoff's tuning and morale.** The money: the Player of the Month's prize $25,000 to $1M by the league
  (it was $2,500 to $40,000, never rescaled), shirts $3.30 to $5.40 a fan a week (22 to 36 cents), the league's prize
  money never under a tenth of the champions' and on a line of its own in the week's money (14th in League 2 had
  $7,300), and the computer clubs' dearest deals within reach (a man asking $250M could never move between them).
  Morale, harder at the bottom: below settled, half a point off every attribute a man has for each point under 6.5,
  2.75 at most (a man at 4 rates 13 under himself; it was a point); a dressing room in the gutter costs each man 1.3
  points on the day (half a point); a defeat counts at least 0.35 of a result before his leaders soften it (losing to
  a better side was nearly free); and under 4 a man comes back half as quick of his own accord. Happiness pays as it
  did. See **Morale**, **The Player of the Month**, **Money**, **Shirt sales** and **The computer clubs**.
- **v169: Curve by level and length; the hook by its spin; no backspin; the keeper's punt as far as it's held;
  first-time shots in the box; a quick flick for the first touch.** Curve by level: of the most a ball can be bent,
  none at Curve 1, a quarter at 5, half at 7, 65% at 8, 80% at 9 and all of it at 10 (5% at 2, 10% at 3, 15% at 4, 35%
  at 6), and the most a twentieth less -- a man of 7 or 8 bent it nearly as a 9 or 10 did. A pass or a through ball
  bends best over a middling distance: all of it from 17 m to 27 m, none at 8 m or less, half at 12 m and from 42 m.
  A hooked through ball bends from the moment it's struck and the more as it slows, as the spin on it has it, where
  it ran straight and dipped at the end. No backspin on long passes. The keeper's CLEAR or LONG from his hands is a
  punt, as far as you hold it -- a tap 20 m, the whole charge 60 m -- to a man only if it comes down about where he
  is, the spot ringed as it charges (a tap went 60 m, and it came down a twentieth long, over his head). In their box
  the computer hits a chance first time when it's as good as his Off IQ asks (0.15 at 1, 0.06 at 10), rather than
  taking a touch and having it taken off him. And a quick flick on SKILL, which a phone often gives as only its two
  ends, is read now: a flicked first touch like that went unread and he took the ball dead. See **Curve by level, by
  length and by the spin on it (v169)**, **No lofted passes (v167); no backspin (v169)**, **Your keeper with it in his
  hands (v114)**, **In their box, first time (v169)** and **Directional first touch**.
- **v168: through balls, as much bend as they need.** From the second coaching round: by the spot a through ball has
  turned 6° at Curve 1 and 45° at 10 (it was 9° and 72°), times as much as the pass needs -- all of it with one of
  theirs in its way, little through a clear lane -- and it's met four-fifths of the way along its curve, still turning.
  Its belly away from a man in its way, else the nearest short of the spot. Out wide, the computer's ball in behind
  down the line is hooked in late too, now the safer. The drawn spots, across toward the passer's side, were tried
  and not taken: more of your through balls were lost. See **Through balls, as much bend as they need (v168)**.
- **v167: through balls bent as they were drawn; no lofted passes; backspin.** A through ball sets off a little wide
  and hooks in late onto the spot, as the ones drawn on the coaching page did -- 9° of turn at Curve 1, 72° at 10 (it
  was 29°) -- its belly away from the nearest of theirs short of the spot, or straight through a gap between two of
  them: with one of theirs off the runner, 89 in 100 of your through balls end up yours at Curve 10 and 82 at 1 (82 and
  81). It's played as far ahead as ever (played as far ahead as drawn, a quarter further, more were lost). No lofted
  pass any more: no double-tap of PASS (a tap goes at once), no overarm throw for your keeper, no lofted switch or chip
  for the computer. Instead a long pass from a man with the Long passing for it checks up where it lands, as the
  lofted ball did, a touch less at Long passing 10 (60% of its pace kept through the bounce, against 50%). See
  **Through balls, bent as they were drawn (v167)** and **No lofted passes (v167); no backspin (v169)**.
- **v166: on a computer, an iPhone held sideways.** Opened on a computer, the page puts up a phone held sideways (an
  iPhone 15 or 16's screen, 852 x 393) as big as the window takes, and runs the game in it as on the phone: laid out
  for it, the screen's buttons on it, the mouse a finger (a touch where it's pressed; the click after a touch the game
  takes for itself goes nowhere, as on a phone). A phone or a tablet, as it is. See **On a computer, an iPhone held
  sideways (v166)**.
- **v165: Curve in through balls.** Your man, run onto your through ball, reads its bend: he ran to where it would
  come down if it went straight, a long way wrong for a bent one, so Curve cost you through balls (68 in 100 ended up
  yours at Curve 1, 63 at 10); now about the same at either. A through ball bends up to 29° at Curve 10 (16°), the
  computer's round their line up to 43° (34°); it bends away from a man of theirs closing on where it's going, not
  round a man it's flying over; and a curling one is harder for them to deal with, as a curling cross is. See
  **Curve in through balls (v165)**.
- **v164: he's yours.** After a signing or a new deal -- from the market, his card or the papers -- an overview of the
  man: his figure, number, position, archetype, age, rating and potential, where he came from and what he cost (or
  his old wage and his new), his wage and contract, where he is in your squad, his six; SEE HIM IN THE SQUAD or DONE.
  And a signing leaves your lineup be: he goes to the end of the bench (it picked your whole nine again, and listed
  him twice). See **He's yours (v164)** and **A signing leaves your lineup be (v164)**.
- **v163: passing and composure in two.** Passing is Short passing and Long passing: a pass goes by Short passing up
  to 12 m, by Long passing from 32 m, a blend that moves between (half and half at 22 m). Composure is Composure in
  traffic and Final third composure: the one a man plays with goes from the first to the second as he goes into the
  final third. Every man has all four, by his role and archetype; a career from before gets the new two once, from
  each man's own; an exhibition side's men keep every stat they had. (v370: one Composure again.) See
  **Passing in two (v163), one composure (v370)**.
- **v162: no YOUR NINE on a transfer.** A man to buy or sign no longer shows what he'd do for your nine (its average
  now and with him in it): it told you which men were better without a rating to go on. Scout a man to know him. See
  **What he'd do for your nine (v156; gone in v162)**.
- **v161: the tactics board's men move, instructions without the ball only, popularity across the whole game.** Tap
  WITH BALL or WITHOUT and each man's card slides to his spot in that phase, on the training pitch and in a match --
  the small box with the other phase's man under each spot is gone. The instructions are for without the ball only:
  with it each man plays to his own style and the side to its (WITH BALL's INSTRUCTIONS says so), and DEFENDERS,
  MIDFIELD, FORWARDS and WIDE MEN are gone. Popularity is on one scale for the whole game, 99 the best-known men in
  it: it comes first of how good a man is, and what he does counts by the stage -- a quarter as much in League 2 as
  in the Premium League, more again in the Champions League. League 2's best are 17 to 19 now (70 and more before),
  the Premium League's and the best abroad in the 90s. The gate and the shirts go by your stars against your
  league's usual, so they're as they were. See **The other phase's spots (v161)**, **With the ball: nothing to set
  (v161)** and **Popularity**.
- **v160: the week's money can be left.** On a phone held sideways THE WEEK'S MONEY (NET/WK on the campus) ran past
  the foot of the screen, BACK with it, and a tap outside it did nothing: the card couldn't be closed. Its lines now
  page between the title and BACK (◀ 1 / 3 ▶), BACK always on the screen, and a tap anywhere outside the card closes it
  -- as it does HOW TO PLAY and SKILL MOVES (not the card before your first match, whose button is KICK OFF). Checked
  on the smallest iPhone held sideways, the new career, the story, the press conference, the papers and a career to
  take with you have all their buttons on the screen. See **The week's money (v151)**.
- **v159: an iPhone's controls, whatever it's opened on.** Every word the game says on how to play is about the
  screen's buttons and a finger, on a computer too: HOW TO PLAY (with your corner's − and + and where the skill moves
  are), the tips, each lab's first line and tally, the TUNE drawer's notes, the skill moves page, a drill's "tap the
  pitch to play again". No key hints on the labs' chips or your corner's panel. The keys still play it, for the tests.
  See **An iPhone's controls, whatever it's opened on (v159)**.
- **v158: touch first.** Everything a drag does, a tap does too: on Training's Selection your keeper or a man not
  taken, tapped, then anyone -- they swap; on Training's pitch and in a match's ALL SUBS, a man tapped, SWAP on his
  card, then the other man (in a match, off the bench that's a sub). A career's whole round -- a new career, your
  nine, a bid, a match, a sub -- by taps on a phone held sideways, measured. A ✕ takes a tap from round it, and a
  bid's quick figures are a size up. TEXT SIZE in Settings: LARGE puts a building's screens a size up, their buttons
  with them. See **Touch first (v158)**.
- **v157: a new career's first week, empty screens and the match's buttons.** The menu says NEW CAREER (it said NEW
  GAME). A new career's campus has YOUR FIRST WEEK: pick your nine, meet the squad, answer the phone, play your first
  match -- ticked as each is done, a tap to where it's done, ✕ to put it away, gone by itself when all four are. An
  empty screen says why (the club's records "after your first game", a man with "no games yet", a season's form "none
  yet"), never a bare dash. In a match the score and the clock say what they are when tapped, the menu and the
  controls by their titles, and the menu's top has the match at a glance: "ARS 0–0 MCI · 0:08 · 3 subs left". See
  **Your first week (v157)**.
- **v156: a signing's worth and a sale's.** A man to buy or sign shows what he'd do for your nine, its average now and
  with him in it ("48.3 → 49.0", or "no change"); a man from your academy sold, his agent takes a tenth; an ambitious
  man turned down for a club a league up minds, and says so; a star at a small club draws a bid in 12% of window weeks
  (it was 8%) and, when none comes, a club seen watching him: interest in about nine windows in ten (a bid alone was
  about half). See **What he'd do for your nine (v156)**, **His agent's cut (v156)** and **Interest you can see
  (v156)**.
- **v155: honest numbers.** A man's potential range topped from 23 at what his age actually reaches (it ran up to
  twelve over his potential: on average 7.9 over his rating, now 3.1); a simulated game the same for everyone (your
  physio's hidden +0.4 a level is gone: its help is in the fitness and injuries); a veteran's wage asked once for his
  age (the extra 0.85 from 31 gone); the dressing room's mood half a point of each man's rating at its ends, on match
  day, played or simulated, said on the matchday's paper; a man settling in at a new club coming on as well as he
  settles (adaptability, the one hidden value nothing read); every word of his character saying, tapped, what it
  does. An exported career's file saves in the published page, through the viewer (as a .txt). See **An honest
  potential (v155)**, **The dressing room on the pitch (v155)** and **His character, explained (v155)**.
- **v154: a career kept.** A career saved before the season ran in weeks is brought up to date on opening LOAD
  GAME, not cleared -- tried on a copy, kept if it goes, cleared only if it won't, and LOAD GAME says which. ⇩ by a
  saved career exports it, a line of text (gzipped: about a quarter of the save) to copy or a file to keep; IMPORT A
  CAREER takes one back, pasted or from the file, into the slot you pick. See **Old careers, brought up to date
  (v154)** and **A career to take with you (v154)**.
- **v153: the campus says what's waiting and what's next.** A building not open yet says what it waits for
  ("needs clubhouse 2", not a lock and "2"), the clubhouse what the next one costs, with a bar of your money against
  it; a building or a level waiting for its clubhouse has THE WAY TO IT, each clubhouse on the way in order, ticked as
  done, the next lit with your money against its price; the clubhouse says what each one UNLOCKS. What's waiting on
  you counted on its building (deals ending and men asking, your nine's keeper, hurt and tired, sponsors' offers, bids
  and answers), and what has a deadline inside two weeks said over the campus with when -- four at most, the rest a
  tap away. A deal running out is in the season's first Monday's papers too. See **A path, not a loop (v153)** and
  **What's waiting on you (v153)**.
- **v152: every number explained.** Which way a man's going: a green ▲ by his rating when it's rising, a red ▼
  when it's falling, read from his rating to the hundredth every third week -- of the men who come on over a season,
  three in four show ▲ three weeks in (every one who comes on two points or more), and one in a hundred with ▲ then
  ends lower. TALK TO HIM from any of your men's cards, once a week, with his mood, why, and what he said. One figure
  for one thing: the papers' head and the dressing room's page give the same morale, and a club's rating in the
  fixtures is the same all week. A man's number named when it isn't his rating ("52 → 50 · second position", "today
  47 · tired"); a tap on his stars, arrow, potential ("not scouted", not "?"), popularity, fitness or the match's top
  right says what it is; the ▽ over your keeper when he's yours. And on a narrow phone the figure field shares the
  bid buttons' row: a market card whose head ran to four lines went 7 px over (since v151). See **Which way he's
  going (v152)**, **A word with him**, **A tap says what it is (v152)** and **Positions**.
- **v151: the market and the week's money.** A bid in a tap -- HALF, 3/4, THEIR PRICE, +10% -- or any figure typed
  ("2.5m"), and a list price the same way; once scouted, what a man's worth beside what they ask. What an unscouted
  man would want a week is read from what he's paid: within 15% nineteen times in twenty (it was one in five).
  Releasing a man never costs more than twice his worth. NET/WK says it's projected (in pre-season, the shirts), and
  tapped it's THE WEEK'S MONEY: every dollar of the week by what it was, from Monday's bank to now, to the dollar. See
  **A bid in a tap (v151)** and **The week's money (v151)**.
- **v150: the board's limit, loans, deals and moods.** What the board lets the club owe (about two weeks' income: $150,000
  in League 2) is read at last: over it, no signings, loans or building and a word on the hub, and still over it at the
  season's end the board sells your most valuable man (never the hometown hero); a short squad is topped up to thirteen
  with men to make up the numbers. A loan costs an eighth of a man's worth up front. An ambitious man turned down twice
  for a new deal asks to leave. A man's mood counts at every point either side of 6.5, with no dead zone. A word with a
  man once a week. See **The board's limit (v150)**, **Loans** and **Morale**.
- **v149: the real game's money.** A man's worth as the real market has it: $150,000 for a midfielder of 55 in his
  prime, $19M for a striker of 79, $169M for one of 90, and never over the most the real game has paid for his position
  ($200M a striker, $70M a keeper); a wage $2,000 a week at 55, $69,000 at 79, $627,000 at 94. The TV, the partners, the
  gate, the prizes, the cups, the computer clubs' budgets and what everything costs rescaled round it, so a mid-table
  club's season nets about what the change list reckons in every league ($1.4M in League 2 to $141M in the Premium
  League). A league game's TV money is the week's broadcast and no more. The hometown hero is never sold. A career from
  before is put into the new money once. See **The real game's money (v149)**.
- **v148: a matchday in order, how to play, half-time.** After a game you played, what comes up over the club comes
  one at a time, in order -- THE RESULT, YOUR PLAYERS, the press conference, THE MONEY, the papers -- each saying
  where it is in the run (2 OF 4). Before, the club drew itself as the game ended, before the report was up, so the
  press conference opened under the report (three times out of three, measured), out of sight, its buttons dead. HOW
  TO PLAY, the controls on a card, comes before your first career match and again from ? over the pitch and CONTROLS in
  the pause menu; and the first time each thing comes up, a word on it over the pitch. Half-time stops on a card: the
  score, the numbers so far, SUBS, TACTICS, SECOND HALF. See **After the game, one at a time (v148)**, **How to play,
  in the game (v148)** and **Half-time (v148)**.
- **v147: a match's numbers and its ratings.** Every ball your keeper plays out is a pass of his in the report, tried
  and (when one of ours takes it) found: before, only the ones you played from his hands counted, as found and never
  tried, so he read 10/0, 15/0 -- and every one had reached one of ours (30 of 30, measured). The report's columns are
  one thing each -- PASSES tried, %, SHOTS, ON TGT -- with both sides' totals under them; shots were always counted,
  but on target/all read as none taken. A keeper's saves count less each and every goal past him counts, to six: beaten
  0-4 with eight saves he's 5.6 (7.6 before), under a centre-back who played well (6.8). See **Match ratings and form**.
- **v146: cut-outs and back passes less perfect.** A defender cutting out their pass -- a ball over the top for a
  forward's run, cut out -- now takes it PERFECT about one time in nine (it was one in four) and loose two in five,
  the less composed the worse. A long pass of ours is harder to take the further it's come, and a back pass a touch
  harder again; knocked about at the back, short, it's as clean as ever. See **Cutting one out, and a ball played
  back (v146)**.
- **v145: the Pressing forward gone.** As the One-on-one keeper went in v144: a man who was one -- yours, the other
  clubs', a free agent, a youth, an exhibition side kept -- is re-labelled as the striker his stats fit best, his stats
  and rating as they were (most come out Complete forwards, then Speedsters), and his habits are gone with him: pressing
  up whatever the forwards are told, and going in a step tighter.
- **v144: pace the dearest; the types again.** Speed weighs the most in every outfielder's rating (6) and acceleration 5,
  so a quick man pays for it in the rest of his game at the same rating -- at 70, the quickest quarter have up to 0.9 of
  a point less of the rest than the slowest -- and one who's quick and good at the rest rates among the best. A
  holding midfielder is a Ball-winner, a Deep creator or an Anchor; a central one the new Complete midfielder, a
  Box-to-box, a Cover midfielder or a Mezzala; an attacking one a Playmaker, a Trequartista or a Shadow striker. The
  new Pacey winger joins the wingers; the One-on-one keeper's gone and no Pressing forward is made. A career is rated
  again once. See **Pace, the dearest of all** and **The types in each position, again (v144)**.
- **v143: three types in each middle; the Inside forward gone.** A holding midfielder is an Anchor, a Deep creator or
  the new Cover midfielder (the quicker holder, who reads it); a central one a Box-to-box, a Ball-winner or the new
  Mezzala (a dribbler who arrives to finish); an attacking one a Playmaker (a central midfielder's type before), a
  Shadow striker or a Trequartista. The Inside forward's gone from the wingers, his share to the rest; a man who was one
  is the winger his stats fit best, his rating as it was, and a career's playmakers are attacking midfielders. The new
  two play as the anchor and the box-to-box for now, till their own play is gone through. See **The types in each
  position (v143)**.
- **v142: your cross puts you on the man it's for; your corner's set-up.** As your cross is struck -- or your corner,
  crossed by you or for you -- you're on the man of ours who'll get to it first (it was the crosser you stayed on).
  He sprints to it; SHOOT any time and he goes up for it and heads it as the computer's man would, a duel for their
  man at it; no SHOOT, no header. At a corner of yours a panel picks how many go in the box (`Q` `E`) and how many
  stay back for the break (`Z` `C`), the rest in midfield -- back, defenders first, then midfielders -- kept for your
  corners after; you've 8 s to set it up (5 before). A header's away off the man's head: yours were chested down
  again as they left it.
- **v141: the throw-in, held in front of his face.** The man taking a throw-in holds the ball in front of his face, a hand
  either side of it, his arms the length they always are -- in v140 they reached up over his head to it, twice the length
  of his body. Winding up it rises 2 px; thrown, his hands come down to his chest.
- **v140: the ball runs off; the throw-in drawn; SHOOT a slide in your own half.** A ball that goes out runs on off the
  pitch, and a new one fades in where the restart's taken as the old one fades out -- it jumped there. A goal kick's
  keeper walks to the ball. The man taking a throw-in holds it up over his head in both hands, takes it back to throw it
  and his arms come down after (it hung over his head and went). And in your own half SHOOT is a slide again at any ball
  not in your man's reach: a shot asked for is in their half only.
- **v139: SHOOT shoots at a ball that's nobody's.** With the ball loose -- a pass on its way to your striker, one
  bouncing about in the box -- SHOOT is a shot: struck first time the moment it's in his reach (or headed), and asked
  for till then, your man going to meet it. If he can't get there on his feet in time, he slides in and strikes it: a
  sliding finish, as far as his Shot accuracy takes it (about 1.4 m at 1, 3 m at 10), not his Slide tackle, and never a
  tackle. On a phone SHOOT was a slide tackle at any loose ball not already in reach; only a ball of theirs is now. Your
  striker 12 m out, SHOOT tapped 0.1 to 0.6 s before the ball got to him, 12 times each:

  | the ball | v138 | v139 |
  | --- | --- | --- |
  | a pass along the grass | 12 slide tackles | 12 first-time shots |
  | a pass in the air | 3 slide tackles, 7 nothing, 2 headers | 6 first-time shots, 6 headers |
  | rolling across him, 2.6 m out | 12 slide tackles | 12 first-time shots |

  See **A shot at a ball that's nobody's**.
- **v138: the ball goes out.** Over a touchline it's a throw-in, thrown by hand from the line, over his head; over an end
  line a goal kick, or a corner off one of the side whose goal it is, with both sides set up in the box first; off a post
  or the bar it still comes back. Nobody's offside from any of them. Yours you take: PASS throws a throw-in the way you
  aim it, CROSS crosses a corner in, your keeper's goal kick as before. The men take their places while the ball's dead
  (it used to freeze them). Before, walls round the pitch sent the ball back off every line; the labs, the drills and
  free play keep them. Computer v computer, 40 exhibition matches each (STAR, 4-minute halves):

  | | goals | shots | throw-ins | corners | goal kicks | ball dead for restarts |
  | --- | --- | --- | --- | --- | --- | --- |
  | v137 (walls) | 1.77 | 9.8 | 0 | 0 | 0 | 0% |
  | v138 | 1.60 | 10.1 | 3.2 | 1.4 | 1.7 | 4% |

  Goals are within the noise (give or take 0.25 a match). See **The ball goes out**.
- **v137: the kick-off taker faces his own side.** At every kick-off -- the start, after a goal, the second half -- the man
  on the ball stood behind it facing the other side, and then rolled it back past himself to a team-mate. Now he stands
  over the spot facing the man he'll roll it back to, the ball at his feet between them, so it goes the way he faces.
  (He's a metre over halfway to do it: the Laws let the taker be in the other half.) Yours, a tap on PASS with the stick
  left alone plays it back to him too.
- **v136: four minutes a half.** A match is two 4-minute halves unless you pick 3 or 5 in Settings (it was 3; settings
  kept from before kept the old 3 with everything else, picked or not, so a kept 3 is the new 4 -- pick 3 again and it
  stays). And the legs go over a match as they did at 3 minutes: the ceiling under a man's stamina wears by the match,
  not the minute -- three quarters as fast a second at 4 minutes, three fifths at 5. Computer v computer, 16
  exhibition matches each (STAR), each man's ceiling through a match:

  | | at half-time | at full time |
  | --- | --- | --- |
  | 3-minute halves (v135) | DEF 0.86, MID 0.71, ATT 0.70 | DEF 0.80, MID 0.60, ATT 0.61 |
  | 4-minute halves, the ceiling as it wore (v135) | 0.82, 0.63, 0.63 | 0.76, 0.51, 0.51 |
  | 4-minute halves (v136) | 0.86, 0.71, 0.72 | 0.80, 0.60, 0.60 |

  The men sprint as much of the time at either length (midfielders about a quarter, forwards a fifth). (Tests:
  classic-teamins could find a side pressing that wasn't -- its freeze left the press's memory of the ball, as
  classic-shape's reset did till v131; put right.)
- **v135: a header on goal is a shot.** It was never counted as one: a header at goal went into the stats only if it
  was saved or went in (on target), so a man could have more on target than shots, and the shots a match came up short.
  Computer v computer (120 exhibition matches, STAR, three-minute halves) there are about one and a half headers on goal
  a match, so with them about 7 shots a match rather than 5.7. Nothing about how the game plays has changed. (Looked at
  for more chances in open play, and not kept, as none of them made more: the wide men and the inside midfielder higher
  in their half, the men going into the box sprinting to it, a knock-on easier to keep, passes harder to cut out, and the
  computer's odds for its crosses and through balls put right -- possessions getting within 20 m of goal stayed at about
  4 a match. With the ball in their half there are about 3 of the attacking side ahead of it against about 5 of theirs
  goal-side, and that's where the chances are set.)
- **v134: your pass goes to the man you meant.** Who a pass was for was the way you aimed it and how free a man was,
  from 72° either side of your aim, and how long you held PASS no part of it -- its range was worked out and never
  used: a free man well off your line got it ahead of the one you aimed at, the near one of two the same way got it
  however long you held it, and your keeper was in it like anyone (a tap back toward him from up the pitch went to
  him from 40 m and more, and past him). Now it's the way you aim (within 55°, the nearer your line the better),
  then the range you held it for (a tap about 12 m, all of it 40 m and more), then how free he is; the keeper only
  when it's plainly him (aimed within 15° of him, 35 m off at most, nobody of yours within 25° of the way you aimed
  it); and a kick to nobody dies about where you held it for (it went 31 m whatever you did: now 11 m off a tap, 40
  m held). From real match moments (computer v computer, 6 exhibition matches, every 0.5 s a man on the ball, each
  team-mate 5 to 45 m from him in turn the man you mean, aimed at and held for his range, give or take a tenth):

  | | v133 | v134 |
  | --- | --- | --- |
  | the man you meant gets it: on keys (the nearest of eight directions) | 60% | 84% |
  | ...on a stick (8° out either way) | 68% | 94% |
  | the keeper instead, when you meant an outfielder | 0.3 to 0.6% | 0% |
  | a forward in their half tapping it straight back: to the keeper | 4.5% | 0% |
  | always a tap, on keys: the man you meant, under 25 m off | 72% | 84% |
  | ...25 m and more off | 45% | 27% |

  The last line is the price: a tap is a short ball now, so a long one needs PASS held.
- **v133: the computer's man turns with the ball.** On the move, the ball went round him to wherever he meant to go
  next, at 9.5 radians a second, while he ran on straight: each time he took his own knock-on, or a pass, beside him
  or behind him it swung round to his front. Now it's in front of him on the move -- no more than 35° off his run,
  going round him with his body as he turns and at most 2.5 radians a second more on top of that -- and one well off
  his run is touched straight across to the front of him rather than swung round him. Stood still he turns with it
  as before (he's drawn the way it goes), and yours goes the way you push, as it always has. (v116 stopped his
  shield spinning it round him; this is the rest of it.) Computer v computer, 6 exhibition matches each (STAR,
  three-minute halves), the computer's men with it at their feet:

  | | v132 | v133 |
  | --- | --- | --- |
  | the ball more than 67.5° off the way he's drawn (beside him or behind him), of the time he has it | 9.7% | 4.4% |
  | the ball 90° round him or more in 0.3 s, at his feet's distance, his run turning less than 30°, a match | 3.8 | 2.7 |

  (Some of the second are now a touch across him, which turns the ball's angle as fast without going round him.)
- **v132: the midfield off the back line.** With the ball, building up and on through midfield, the central
  midfielders sat on top of the back line: about 10 m off it, and within 8 m of one of it a quarter of the time.
  Their spots were higher than that; they jogged to them and the play left them behind, and the men offering
  themselves to a centre-back on the ball came across level with him, or behind him. Now the pivot stands
  further off the back line (14 m settled, 18 m building from the back: it was 11 and 13) and a second holding
  man beside him; a midfielder a long way short of his spot building up (10 m or more, our man with it at his
  feet) gets there at a sprint, even with his legs going while he has 45% left; and a central midfielder
  offering himself in the build-up does it at least 6 m ahead of the ball, the back line and the keeper the
  ways across and back. Computer v computer, 16 exhibition matches each (STAR, three-minute halves), the
  central midfielders with the ball:

  | | v130 | v132 |
  | --- | --- | --- |
  | the build-up (the ball in our third): off the back line | 9.6 m | 12.0 m |
  | ...within 8 m of one of it | 24% | 18% |
  | ...the pivot | 10.4 m | 12.6 m |
  | ...a man offering himself to the man on it | 7.0 m | 11.0 m |
  | the middle third: off the back line | 12.8 m | 15.0 m |
  | ...within 8 m of one of it | 13% | 10% |
  | the ball lost in its own third, a side a match | 2.3 (2.3 to 3.3 over three runs) | 3.0 |
  | the midfielders' stamina at the end (its ceiling) | 0.60 (0.62) | 0.54 (0.56) |

  The wide midfielders are where they were (12.9 → 14.0 m in the build-up). The cost is the running: a midfielder
  ends a match about a tenth more tired.
- **v131: the computer's back line as straight as its Def IQ.** It held one as straight at Def IQ 1 as at 10. Now each
  of its men wanders off the line's height, slowly and his own way, mostly deeper (at Def IQ 1 up to 9 m deeper, or
  3.6 m higher), and steps up with it late: half a second after the ball's played back out, a line at Def IQ 1 has
  come up 4 m of the 19 a line at 10 has (5.5: 10 m). Each point under 10 is a ninth of it; at 10 nothing's changed,
  and your own line is as it was. It's his place holding the line: who he picks up going in behind, and where he goes
  with him, are as they were. Computer v computer, 8 exhibition matches at each Def IQ (STAR, three-minute
  halves), its back line with your side on the ball:

  | its men's Def IQ | front to back (median) | its deepest man behind the rest (median) | over 2 m behind |
  | --- | --- | --- | --- |
  | 1 | 4.1 m → 6.8 | 1.4 m → 3.1 | 41% → 67% |
  | 5.5 | 4.6 m → 5.4 | 1.6 m → 2.3 | 44% → 55% |
  | 10 | 4.4 m (as it was) | 1.5 m | 44% |

  (Tests: classic-midfield started the wrong clubs now and then, its pick set just before a reload, and classic-shape
  could find a side pressing that wasn't, its reset leaving the press's memory of the ball; both put right.)
- **v130: nothing locked, and sponsors worth having.** The training pitch's levels locked shapes and styles (at 1 three
  shapes and two styles, the rest a level at a time). It was no fun, so every shape and every style is yours from the
  first day, as the width and the team instructions were; a level of the pitch trains your men better, no more. And
  the sponsors were weak against the wages: a League 2 side's ad board and shirt came to about a twentieth of its
  wage bill. A local business pays three times what it did, a town firm 2.2 times, a regional company 1.3, a
  national company or a global brand 1.15 (each size's fee for each place, the middle of its range, a week):

  | | the league | v129 | v130 | its clubs' wages (median) |
  | --- | --- | --- | --- | --- |
  | a board, a local business | League 2 | $28 | $83 | $1,760 |
  | the shirt, a local business | League 2 | $110 | $330 | $1,760 |
  | the shirt, a town firm | League 1 | $350 | $775 | $4,780 |
  | the shirt, a regional company | Championship | $1,250 | $1,640 | $13,710 |
  | the shirt, a national company | Premium League | $4,500 | $5,150 | $49,500 |

  A whole set of deals is about a quarter of a League 2 or League 1 side's wages, a third of a Championship side's,
  half a Premium League side's. Deals already signed keep their fees.
- **v129: after the break, each man where the tactics screen shows him.** A change on the tactics screen in the second
  half -- a shape, the width, two men swapped -- dealt that side's spots out for the first half's ends, so once the ends
  had changed a left-back went to right-back, a left winger to the right wing, and each man's spot was in the other
  half. Spots dealt out after the break are mirrored with the ends now, as the ones the men already had were. (In a
  test, two men swapped and the width changed after the break: all eight in their spots; before, all eight on the
  wrong flank and in the wrong half.)
- **v128: the computer picks up your runners later.** It was too good at it: a man of yours going in behind was
  picked up a tenth of a second after he went, the defender reading where he was going and getting goal-side of him.
  Now the computer's men, at every level, hold their line 0.7 s before they go with a runner off the ball (a cover CB
  too, who used to go at once), read his run 0.4 as far as they would, and keep 0.4 as far goal-side of him. Your own
  men pick up the computer's runners as before. Computer v computer, 32 exhibition matches each (STAR, three-minute
  halves), your side's runs in behind against the computer's back line:

  | | v127 | v128 |
  | --- | --- | --- |
  | Your runs picked up by one of theirs within 1 s | 64% | 58% |
  | ...the man on him goal-side of him | 45% | 35% |
  | Your runner past every one of theirs 1 s in | 17% | 21% |
  | Passes into your runners that reach him, a match | 6.0 | 6.6 |

  The computer's runs against your back line, alongside: the man on him goal-side 43% and 41%, its runner past
  everyone 20% and 21% -- no change. (Half a second and half the read was tried first: goal-side 38%, past everyone
  19%, passes reaching him 6.25.)
- **v127: eleven shapes, and a holding and an attacking midfielder again.**
  - **The shapes** are 3-3-2, 3-2-3, 3-4-1, 3-1-3-1, 3-2-1-2, 3-1-2-2, 3-2-2-1, 4-2-2, 4-3-1, 4-1-3 and 4-1-2-1. Five
    are in four lines: 3-1-3-1 (a DM, two wide midfielders either side of an AM, a striker), 3-2-1-2 (two central
    midfielders, an AM, two strikers), 3-1-2-2 (a central midfielder, two wide midfielders, two strikers), 3-2-2-1 (two
    DMs, two wide midfielders, a striker) and 4-1-2-1 (a DM, two wide midfielders, a striker). 4-1-3's one in the middle
    stays a central midfielder. 2-4-2 and 2-3-3, two at the back and for attacking only, are gone, so every shape is for
    either phase; a side or career kept in one plays 3-4-1 or 3-2-3, each man in the spot nearest his old one. The
    training pitch: 3-1-2-2 at level 2, 4-1-2-1 and 3-2-1-2 at 3, 3-1-3-1 and 3-2-2-1 at 4.
  - **DM and AM** are positions of their own again (from v118 to v126 both were CMs), and the seven central archetypes
    are sorted among the three: the anchor and the deep creator are DMs; the box-to-box, the playmaker and the
    ball-winner CMs; the shadow striker and the trequartista AMs. Each covers the next one along as a second position --
    an anchor CM (and CB), a deep creator CM, a ball-winner DM, a playmaker AM, a box-to-box DM and AM (and WM), a
    shadow striker CM (and ST), a trequartista CM (and W, ST) -- and none the far end. A ball-playing CB and an inverted
    full-back cover DM now, a libero plays DM (covering CM), and a false nine covers AM. The market's and the
    wonderkid's POSITION have DM and AM.
  - **Two to one to one.** A holding and an attacking midfielder are each half as common as a central one. A man drawn
    on his own is a wide midfielder a quarter of the time and otherwise two CMs to each DM and each AM; a computer club's
    middle three are dealt first for the DM, AM and CM spots its shapes have, then drawn so the world comes out the
    same. Six new careers' worlds: 0.52 DMs and 0.51 AMs to each CM, every club with a man of his own for each such spot
    of its shapes. Your own squad is dealt for the 3-3-2 you start in. A career saved before: an anchor or a deep
    creator is a DM, a shadow striker or a trequartista an AM (labels only).
  - **A back three's outside men** can be centre-backs or full-backs alike: a full-back there is in his own position,
    nothing off his rating or his reading of the game (a full-back rated 70: 70 there, 64 in its middle).
  - **Four lines on the pitch.** With the ball the DM is the pivot (a second DM holds beside him), the AM plays in the
    hole between their lines with the central midfielders a step behind him, and two wide midfielders on their own in a
    line hold the touchlines; without it the deeper midfield line screens halfway between the back line and the
    midfield, and a lone AM stands halfway between the midfield and the forwards. In computer matches: 3-1-3-1's DM
    about 41 m from his own goal with the ball, its AM 60; 3-2-1-2's central midfielders 47, its AM 51.5, its strikers
    64. An AM supporting the man on the ball offers himself level with it or ahead, seldom behind. Both tactics pitches
    draw a four-line shape in four lines.
  - **The clubs.** Tottenham play 3-1-3-1 (2-3-3 before), Brighton 3-2-1-2 and Chelsea 3-2-2-1 (both 3-4-1 before), Hull
    3-1-2-2 (2-4-2) and Sunderland 4-1-2-1 (4-3-1), their squads made for their spots. The career's computer clubs have
    the four-line shapes too: a passing side an AM, a wing side two wide midfielders either side of one, a direct side
    two up front ahead of a CM, a fluid counter two DMs, a direct counter a DM in front of a back four. Of the men a
    computer club picks, 83% are in their own position, 15% in a second and 2% out of it (85%, 12% and 3% before: a DM
    or an AM in a CM's spot is in a second position).
  - Computer v computer, 220 exhibition matches each (STAR, three-minute halves):

    | | v126 | v127 |
    | --- | --- | --- |
    | Goals a match | 1.16 | 1.34 |
    | Shots a match | 5.5 | 5.8 |
    | Shots scored | 21% | 23% |
    | Shots from 20 m or more | 49% | 47% |
    | Men within 10 m of the man on the ball | 2.67 | 2.63 |
    | A man's nearest neighbour | 6.5 m | 6.6 m |

    Scoring's a little up -- 1.34 a match against 1.16, about one and a half standard errors apart, so likely but not
    sure -- and not from the four-line shapes: the 110 matches with one of them in it scored 1.29 a match, the 110
    without 1.38.
- **v126: the old length back, and no five at the back.** v125's full length is taken back: the pitch is 99.75 m
  long again, keeping v125's width (71.4 m). The two shapes with five at the back (5-2-1 and 5-1-2, for defending only)
  are gone: a side sitting deep defends in a back four instead (3-2-3, 4-2-2 and 2-3-3 as 4-3-1, 2-4-2 as 4-2-2), so
  there are eight shapes, none for defending only. A side or career saved defending in one reads it as 4-3-1 or 4-2-2
  (a career's men's defending spots shared out again, each to the nearest), and one from eight a side that defended
  with four at the back (4-2-1, 4-1-2) gets its eighth man in midfield (4-3-1, 4-2-2). The training pitch's levels: 2
  adds the 3-4-1 and 4-3-1, 3 the 4-1-3 and 2-4-2. Scoring isn't back -- computer v computer, 220 exhibition matches
  each (STAR, three-minute halves):

  | | v124 (99.75 by 68) | v125 (105 by 71.4) | v126 (99.75 by 71.4, no five at the back) |
  | --- | --- | --- | --- |
  | Goals a match | 1.17 | 1.10 | 1.16 |
  | Shots a match | 5.5 | 4.4 | 5.5 |
  | Shots scored | 21% | 25% | 21% |
  | Men within 10 m of the man on the ball | 2.76 | 2.57 | 2.67 |
  | A man's nearest neighbour | 6.4 m | 6.7 m | 6.5 m |

  It's nine a side itself: eight a side scored 1.71 a match, from 7.0 shots. A back three's outside centre-backs going
  up with the ball like full-backs was tried too: 1.23 goals a match (120 matches), no clear change, not kept.
- **v125: a bigger pitch for nine a side.** It was a little cramped. The pitch is full length again, 105 m (it was
  99.75, so a twentieth longer), and a twentieth wider than a usual one, 71.4 m (it was 68), which gives nine a side
  the room eight a side had. The camera's as it was: the men as big as ever, the near touchline about nineteen-twentieths
  of the way down the screen (nine-tenths before). Back to the first pitch's width (75.6 m, 1700 px) was tried and
  not kept: 0.98 goals and 3.7 shots a match (60 matches). Computer v computer, 220 exhibition matches each (STAR,
  three-minute halves; the spacing from 40 to 160 of them):

  | | v123 (eight a side, 99.75 by 68) | v124 (nine a side, 99.75 by 68) | v125 (nine a side, 105 by 71.4) |
  | --- | --- | --- | --- |
  | Men within 10 m of the man on the ball | 2.55 | 2.76 | 2.57 |
  | A man's nearest neighbour | 6.6 m | 6.4 m | 6.7 m |
  | Goals a match | 1.71 | 1.17 | 1.10 |
  | Shots a match | 7.0 | 5.5 | 4.4 |
  | Shots scored | 24% | 21% | 25% |
  | Passes a match | 140 | 153 | 152 |
- **v124: nine a side.** Eight outfielders and a keeper a side (it was seven and a keeper). Every shape is one of the
  old ones with a man more at the back -- 3-3-2 (it was 2-3-2), 4-2-2, 3-2-3, 3-4-1, 4-3-1 and 4-1-3, two for attacking
  only (2-3-3 and 2-4-2: two at the back) and two for defending only (5-2-1 and 5-1-2: five) -- and a shape saved before
  is read as its new one. A back three is three centre-backs; a back four or five has a full-back at each end, who goes
  up his flank with the ball as the side's instructions say. Building from the back a back four's centre-backs split as
  a back three's outside men do and its full-backs go higher and wider still; on the keeper's ball the centre-backs are
  at the corners of the box and the full-backs up toward the touchlines (with seven outfielders a back four only ever
  defended). Every exhibition club keeps its eight men and gets a ninth, a centre-back of its own in the middle of its
  back line; the outside centre-backs of a back three that's a back four now are full-backs (City's, Palace's,
  Ipswich's, United's and Sunderland's two). A career squad is fifteen to start (a fifth defender), twenty-two at most (v317)
  and thirteen at least, and BEST 9 picks the side. A career, a club's side or the quick match's squads kept from before
  get their eighth outfielder off the bench (the first fit defender there) in the middle of the back line, everyone else
  in his spot. On a phone a five across the back fits the tactics pitch (on the shortest, right to its edges).
  Computer v computer, 120 exhibition matches each (STAR, three-minute halves):

  | | v123 (eight a side) | v124 (nine a side) |
  | --- | --- | --- |
  | Goals a match | 1.70 | 1.19 |
  | Shots a match | 7.0 | 5.8 |
  | Shots scored | 24% | 20% |
  | Goalless matches | 19% | 29% |
  | Passes a match | 139 | 152 |
  | Stamina's ceiling at half-time / full time (20 matches) | 0.74 / 0.65 | 0.76 / 0.67 |

  A new career's wages are up with its fifteenth man: $948 a week to $1,069 for yours, $1,620 to $1,800 for a League 2
  club's (the median; twelve new careers each). Figures from before v124 elsewhere in this README were measured with
  seven outfielders.
- **v123: players tire again -- halfway.** v121 left the sides almost as fresh at half-time as at the kick-off (the
  ceiling under the bar 0.85 on average, 0.82 at full time). A metre flat out now costs a fifth more -- still the same
  whoever runs it, so a Speed 6 man pays what anyone did before v121, the quickest a fifth more, a slow man about a
  quarter less -- and the ceiling wears at 0.0075 a second at that pace (it was 0.0045). League 2 on the computer:
  0.75 at half-time, 0.67 at full time, the bar about 0.78 through a match; v120's were 0.67, 0.47 and 0.65. Half-time
  still gives back half. See **Stamina**.
- **v122: every stat counts in a rating.** The rating's weights go out of 5, and every outfield stat counts at least 1
  for every outfield line (they were 1 to 3, and crossing, curve, a defender's shooting, an attacker's defending and
  more counted for nothing): what his line's game is made of 5, then 4 and 2, the rest 1; a keeper's keeping, and a
  little his feet. The scale stays where it was -- a usual man of each line rates as before at every level, so prices,
  wages and the leagues' levels hold -- and a man moves by how his lesser stats compare: a defender who can shoot a
  little up. Saves are rated again once (most men the same or a point either way). See **Ratings**.
- **v121: stamina.** A side was winded by half-time -- the ceiling under the bar about 0.67 on average, fast
  forwards 0.45 -- and 30% slower by full time. Now a sprint costs by the ground it covers: the quickest man pays
  what he did, a slower one less a second (Speed 2 about a third less than Speed 10), so pace has a price; the
  ceiling wears more slowly, and half-time gives back half of what the half took (it was a quarter; more with a
  physio, up to 85%). The computer paces itself: once a man's ceiling dips under 0.9 he makes only the sprints that
  matter, so it sprints about as much as before rather than spending the legs it's saved. A half on the computer now
  leaves the ceiling about 0.85, the lowest about 0.7. And no slide tackle on an empty bar: one last-ditch slide off
  a sprint, on what's left, then none till a quarter of the bar is back (the computer's men too). See **Stamina**.
- **v120: a crowd is a share of the fans, and wages are up.** The fans are the most a game can bring: a league
  game at the going rate brings about seven in ten of them (more high in the table, fewer low; more for a cup tie, a
  playoff or a better side; every one for a derby), and cheap tickets fill a stand only up to its share of them.
  Before, every fan came to every game, and a popular side or cheap seats brought more people than the club had
  fans. Wages climb faster with a man's rating: about a fifth more for League 2's men, half again for League 1's,
  twice for the Championship's, two and a half times for the Premium League's; saves get the new wages. A first
  season in League 2, doing nothing in the market, ends with $83,000 to $107,000 in the bank (v119: $125,000 to
  $169,000). Also: in contract talks, a man's halfway figure no longer rounds up to his full ask when the least he'd
  take is one step under it (he comes back at the least he'd take). See **The turnout** and **Wages**.
- **v119: attackers are dearer.** A striker asks 80% more than a midfielder of his rating and age (it was 30%), a
  winger 60% more, a defender a quarter less (a fifth), a keeper half (a third under). v116's premium was about one
  rating point's worth, lost among the rest of what goes into a price -- a club's temperament, whether he's one of its
  first eight, what its scouts see in him -- so strikers looked cheap.
- **v118: archetypes say where a man plays, and there are more of them.** 31 archetypes, keepers' too (none before):
  five centre-backs (Stopper, Cover CB, Ball-playing CB, and new: Wide CB, Libero), four full-backs (Full-back,
  Wing-back, and new: Defensive full-back, Inverted full-back), seven central midfielders (Box-to-box, Anchor,
  Playmaker, Deep creator, and new: Ball-winner, Shadow striker, Trequartista -- the Creator's now a Trequartista),
  three wide midfielders (Wide midfielder, Wide runner, and new: Wide playmaker), four wingers (Winger -- the crosser
  now -- Inside forward, and new: Trickster, Inverted winger), six strikers (Poacher, Speedster, Complete forward,
  Target man, and new: Pressing forward, False nine) and four keepers (Shot-stopper, All-rounder, Sweeper keeper,
  One-on-one keeper). Each has the spots it plays and the ones it covers (PLAYS, ALSO on his card) -- the archetype
  says where he can play, not his position -- how common it is in its position, and its habits on the pitch (see
  [Playing styles](#playing-styles)). A holding and an attacking midfielder are one position now, CM (three of a
  squad's four midfielders: more CMs than any other position); the market's POSITION has no DM or AM. A computer
  club's positions are dealt to fit its shapes, as archetypes are choosier than positions were. A trickster has the
  most skill stars of anyone. The exhibition clubs' squads have the new archetypes too. A save from before: a DM or
  AM is a CM, a Creator a Trequartista, and a keeper gets the archetype his keeping leans toward -- labels only, his
  stats as they were.
- **v117: sort by age either way, and the free agents too.** The Search's SORT has AGE ▲ (youngest first) and AGE ▼
  (oldest first); the Free agents tab has the Search's POSITION, TYPE and SORT, its price the wage he'd ask.
- **v116: a career batch, and two fixes.**
  - **Hurt men come off.** One of your eight hurt between games is out of the side there and then, the best fit off
    the bench in his place (the news says who); hurt in a live match, he comes off at once for your planned quick sub
    for him, else the bench's best at his spot (once he's played the ball, if he has it) -- with no subs left he plays
    on, slowed. They used to stay on, slowed, until you subbed them.
  - **Quick subs on the Selection tab** (the Subs tab is gone): its fourth column, tap a man on the pitch and one on
    the bench. INSTRUCTIONS is up in the tactics' top row, left of BEST 8, not on a man's card.
  - **No BUILD-UP instruction**: how a side plays out from the back comes with its style (CONTROL POSSESSION short,
    DIRECT and DIRECT COUNTER long, the rest mixed).
  - **The market**: prices by position (attackers 30% over midfielders, defenders a fifth under, keepers a third);
    haggling over a club's figure (COUNTER: they come down part of the way, three times at most); the Search tab
    filtered and sorted by position, type, rating, potential, price and age, and IN BUDGET.
  - **The player card**: the spots a man plays (PLAYS, ALSO) on every card, and a fourth side, his personality; its
    sides a tab each along its foot (RATINGS, DEAL, CAREER, PERSONALITY), in place of the small DEAL ▶ button under his
    rating. A new DM archetype, the Deep creator. The Stadium's concessions are gone.
  - **The computer's shield no longer spins the ball round him.** A computer man shielding it turned his body -- and
    so the ball, which follows his facing -- straight to wherever he wanted every frame, so the ball swung round him
    with no turn at all; a take-on's cut set the ball's angle outright too. Now his shield turns at the rate yours does
    (by his Off IQ: 2.5 to 8 radians a second) and the cut turns the ball as any turn does. In two computer matches,
    shielding: 85 frames turning faster than a man can, 17 of them outright jumps, before; 5 and none after. The cut:
    none of either after.
  - **A header is the header's goal.** A header or a first-time volley didn't count as a touch of the man who struck
    it, so a goal headed in from a cross could go down as the crosser's (and the cross never as an assist). Every
    deliberate strike now counts as the striker's touch: in a Star-level test nine headed goals of nine went to the
    header, each with the crosser's assist (the build before: seven of seven credited, but no assists; on Normal two
    of four).
- **The keeper's punt (v115; v169).** His CLEAR isn't a defender's clearance: it's his punt, up in the air and down,
  the way you're aiming and as far as you hold it (v169: a tap 20 m, the whole charge 60 m), to a man of ours only if
  he'll be about where it comes down -- where it'll land is ringed as it charges. (v115 to v168: a long pass, pinged at
  once to the man the stick picked, the further on the better, out to 60 m.) On a touch screen the button reads LONG
  when you're on him with it.
- **Your keeper with it in his hands (v114).** You're on him the moment he has it -- not left on an outfielder with
  PASS playing it out for you. The stick walks him round his box and aims; PASS throws it to the man you're aiming at
  (`J` `J`: overarm), and you go with it; CLEAR or SHOOT boots it downfield (a long pass to the man you aim at since
  v115) -- and his CLEAR at his feet does too. A
  goal kick the same, kicked. See **Your keeper with it in his hands**.
- **The keeper and the rules (v113).** He used to handle everything. Now his hands are only for his own penalty
  area, and never for a ball a team-mate kicked to him on purpose (a header back is fine); anything else is at his
  feet, and he plays it like anyone -- yours with you on him (the stick, PASS, CLEAR, SHOOT; one of theirs can take
  it off him), the computer's settling it and passing it short, or kicking it long when he's pressed. You can pass
  it back to him. A goal kick is on the ground and kicked, never thrown. See **The keeper and the rules**.
- **Team instructions (v112).** Every man's -- every spot's -- instructions are gone; the side has one set, by its
  lines. Without the ball: the defensive line and the line of engagement, dragged on a little pitch of their own (never
  closer than 14 m), which line stands on the line of engagement (the forwards or the midfield), what the back line does
  (HOLD THE LINE, OFFSIDE TRAP, FOLLOW RUNNERS, PRESS UP), how the back line and the midfield go into a tackle (STAY IN
  FRONT, BALANCED, TACKLE), and what the forwards do (CONSERVE, DEFEND THE LINE, PRESS UP). With it: the BUILD-UP
  (SHORT, MIXED, LONG -- your keeper's ball as well, in place of his PASS), how far the defenders, the midfield and the
  forwards go forward, and what the wide men look for (TO FEET, IN BEHIND). A style picked sets its own; the computer's
  clubs play their style's. Beyond the line of engagement nobody goes and gets it -- unless a man sits on it (3 s
  within 5 m) -- and the ball coming over it springs the block. See **Team instructions**.
- **The computer goes forward (v111).** It kept giving the ball back: forward a little, then back, and back again
  whenever it was pressed. A ball back now costs more than the ground it gives up -- more in the other half, more with
  a man on him there, more straight after a ball forward -- and ground counts for more. Its balls back are down from
  about half its passes to a third (in the other half, from seven in ten to under half); it has about twice the shots
  and more of the goals. See **Going forward** under the computer's man on the ball.
- **Contract talks, deals running out, the Golden Boot and Glove, $5 tickets, more youngsters (v110).** Offer a man
  less than he asks, or a longer deal for less: he signs, comes back with a figure (MEET IT), or walks out -- the young
  give the most, a man after a fine season the least, a longer deal is worth most to the older man (see **Contract
  talks**). A Monday paper of the deals that end with the season, at the winter break and in its last weeks: RENEW,
  LET GO, TALK TERMS. The Golden Boot (the league's top scorer, the old top scorer's award) and the Golden Glove (its
  keeper with the most clean sheets), with a prize when they're yours. League 2's going rate for a seat is $5: a first
  season ends with $106,000 to $146,000 in the bank, against $143,000 to $189,000 at v108's $7 and $84,000 to $87,000
  before (three simulated seasons each). And a new world is about three in ten youngsters of 17 to 22, against one in
  ten.
- **Contracts by age and season (v109).** The hometown hero who came home cheap never asks for a new deal (and a new
  one keeps him on what he's on), and he's never a keeper. Everyone else asks by his age and his season: the young modestly -- not in their
  first season with you, later, and for less than they could get -- a man in his prime sooner and for a bit more, and
  one coming off a fine season (goals, clean sheets or an award, against what's usual for his position) soonest and
  for most. See **Who asks, when, and for what**.
- **Tickets, bids and the clubhouse (v108).** Tickets start at $7 in League 2 (the going rate, $10 to $20 up the
  leagues), and as the ground grows each stand has its own price and there are seats to sell at a premium -- VIP seats,
  executive boxes, the members' club. Your budget is on every transfers tab, and the new Bids tab keeps every bid
  you've placed and how it went. Every clubhouse is for the money alone (no promotion needed), and the cabin opens the
  shirt to sponsors. See **Tickets**, **Your bids, and your budget** and **The clubhouse**.
- **Crosses, clearances and keepers (v107).** A poor crosser comes up short: he hasn't the power to whip one in, so his
  miss on a cross's weight is mostly short (three times in four at Crossing 1), where it used to go as far as a good
  one's and, missing its man, carry on to the far side. Your clearance charges: with the ball at your feet in your own
  half, hold CLEAR and the blue meter fills -- a tap a short way and low, full the whole way and high (headers stay one
  press). And keepers come for fewer crosses: a little on every count -- it has to come down more, he reads it longer,
  he's slower off his line, he gets a hand to it less far, and only a ball dropping in his six-yard box is his -- so
  more crosses are headed, at both ends. See **A poor crosser comes up short**, **Your clearance, charged** and **He
  comes for the ones that are his**.
- **Full time, and the goals (v106).** Your goals celebrated as big as they are (an early one, an equaliser or a lead
  in the second half, the winner at the death), theirs a plain GOAL; SIM THE REST in the pause menu; the match report
  in two screens (the result, then your players' numbers) and THE MONEY back at the club; the press conference in a
  press room drawn for your league; the Monday papers waiting off to the side (PAPERS, an orange count); every player
  instruction open from the start (they're the team's now: v112); and back from v91, after a standing tackle your man shields it from the man he
  took it from (see **After a tackle**). See **The match report**, **The goal, celebrated** and **Sim the rest** in
  the match section, and **The press conference** and **The money** under the manager career.
- **Deadline day and the fans (v105).** Every man has a popularity, on his card; your most popular bring more
  through the gate and sell the shirts, which come in each Monday now, not with a matchday's money. The morning of
  each of your games, the table (the matchday paper); each Monday, the dressing room man by man. The winter break's
  Monday is deadline day (desperate clubs, cheaper sellers, every bid answered there and then, a bigger club's late
  bid), and a bigger club may offer you a youngster on a buyback clause. See **Popularity**, **The matchday
  paper**, **Deadline day** and **A youngster on a buyback clause** under the manager career.
- **The press conference and the week's events (v104).** After each of your games, a press conference of its own:
  two questions, three answers each, moving the dressing room, a man or the fans. And in the Monday papers:
  windfalls, the community's asks, the derby against your rival (counting more, a fuller gate), the cups' draws, loans
  both ways, and the Player of the Month and of the Year (yours: a prize for the club, more fans). See **The press
  conference** and **The week's events** under the manager career.
- **The Monday papers, and sponsors who come to you (v103).** The check-ins are gone: each Monday the week's papers
  are on your desk instead -- the dressing room's mood and how it's moved, every decision the week has brought (bids
  for your men, answers to your bids, sponsors' offers, new deals, men who want out or want a word) and the reports
  (the physio's, the coaches', the scouts', the next game, the week's money): see **The Monday papers** under the
  manager career. And a new club starts with one bare board and nobody calling: the businesses round the corner
  call first, bigger firms as the club grows, and the shirt, the stands' names and the ground's open up as it does
  (see **Sponsors** under The ground).
- **Back to v89 (v102).** Everything from v90 to v101 was taken back out, and the game is v89's again: v90's
  dribbling (each touch going on ahead and waiting for him) and v94-v95's touch lengths by Dribbling; v91 and v93's
  guard after a standing tackle; v92's Dribble Lab controls (the DRIBBLING, RUN TOUCH and SPRINT TOUCH chips and the
  result box at the top left); and v96-v100's dribbling, already reverted in v101. The tests that came with them
  (classic-dribble, classic-dribblelab, classic-shieldwin) went too. One test fix stays: classic-crossing's low-cross
  check takes up to four crosses (the keeper claims about one in four).
- **Difficulty (v89).** Five levels -- RELAXED, NORMAL, PRO, STAR and CHAMPION -- a row in SETTINGS, and a tap on the
  chip under the title on the exhibition screen (it goes on to the next, CHAMPION round to RELAXED). A fresh browser
  starts at NORMAL; it's kept. STAR is the computer at full strength, as it always played; CHAMPION a notch past it. It
  turns the computer's side only, never your own men, and not the labs or drills. What it turns, for the computer's men
  (RELAXED / NORMAL / PRO / STAR / CHAMPION):
  - how far along your man's run they read him (their Def IQ's read × 0.45 / 0.65 / 0.85 / 1 / 1.12), and how loosely
    they track the man on the ball and how long they take to come to after a touch (× 1.7 / 1.35 / 1.12 / 1 / 0.88);
  - how often they take a chance to press together (40% / 65% / 85% / always / always, and for longer);
  - how keen they are to go to ground, and how surely a tackle at the ball wins it (× 0.5 / 0.7 / 0.87 / 1 / 1.12);
  - how wide their passes and crosses go (× 1.7 / 1.35 / 1.12 / 1 / 0.88) and how true their shots fly (accuracy ×
    0.72 / 0.84 / 0.93 / 1 / 1.06);
  - how noisy their choices on the ball are (× 4 / 2.5 / 1.5 / 1 / 0.7) and how long they look before playing it
    (× 1.5 / 1.25 / 1.1 / 1 / 0.9);
  - how far they stretch to cut out your pass (× 0.8 / 0.88 / 0.95 / 1 / 1.05);
  - and, at every level (v128), a runner of yours off the ball: their back line holds its line 0.7 s before it goes
    with him (your own men a tenth), reads his run 0.4 as far as it would, and keeps 0.4 as far goal-side of him.

  On RELAXED and NORMAL there's a hand on their crosses too: your man heads one clear himself if you don't (as the
  computer's marker would, when he's under it and their man doesn't beat him to it), and with the stick left alone he
  goes to meet it. (Their crosses were where the computer was hardest to play against: its markers head them clear
  by themselves, yours only if you time it.)
- **After a tackle (v91; back in v106).** When your man wins the ball off one of theirs with a standing tackle -- not
  with a slide -- then as soon as he has it he gets his back to the man he took it from, the ball tight at his feet on
  his far side, for a split second. That man can't just get up and take it straight back off him: he can only nick it
  from where the ball shows. How quickly your man turns, how long he keeps at it and how little of the ball he shows
  are his Def IQ: 7 to 14 radians a second (a half-turn in 0.45 s at 1, 0.22 s at 10), 0.3 s to 0.6 s (v93), and from
  within 60 degrees of the ball down to 30 (as a top dribbler shields it) -- so a poor one, slow round, can still have
  it nicked off him by a man quick round him to the ball. The stick still moves him -- only not back into that man,
  across him instead; left alone, he stands and turns. v102 took it out with v90's dribbling; v106 puts it back on
  the dribbling as it is (v89's). Measured on it (classic-shieldwin): at Def IQ 10 he's round in 0.17 s and the man he
  took it from got it straight back (within 1.5 s) 0 times in 12, against 12 in 12 with no guard; at Def IQ 1, 5 times
  in 6 after a tackle.
- **The magnet (v88).** The ball loose a stride or two from your man (within 2.6 m) -- your own knock-on or a heavy
  touch, one that's come off him, one knocked loose -- and he's drawn to it until it's at his feet. Whichever way you're
  pushing, he bends toward it: a quarter of the way at the edge of the pull, up to 60% right by it, half that if you're
  pushing away from it. With the stick left alone he goes to it. It doesn't pull him toward a shot or a cross, our pass
  on its way to someone else, a ball going away from him quicker than he can run, or one of theirs knocked on in their
  own stride. It only steers him: the ball's never his until it's at his feet. (You'd run on thinking you had it, and
  one of theirs would pick it up.)
- **The keeper's way to a cross (v87).** Deciding whether to come for a cross, the keeper now looks at his way to where
  he'd take it. He can't go through one of theirs: one in his way he has to go round (it costs him time, about a quarter
  of a second); two or more and it's shut, and he won't go. Nor will he go for one dropping among two or more of theirs
  (within 2 m of where he'd take it, as they'll be by then): too many people there. Once he's coming, a man of theirs
  stepping into his way stops him and he gets back to his line. Running into one of theirs he's held up (he takes most of
  the bump); one of ours he shoulders aside, off the line of his run to the side the man's on (not on ahead of him), a
  touch before he's on him -- he's calling for it.
- **Auto defend (v86).** Hold SWITCH -- J, or the PASS/SWITCH button -- while they have it, and your man defends by
  himself (the button says DEFEND). He jockeys the man on the ball: goal-side of him and a few metres off -- about 4.4 m
  at Def IQ 1 down to 3 m at 10, never tight -- square to him, shuffling with him rather than diving in, and going round
  him rather than through him to get there. Out wide in our end, where a cross is on, he's across into its way instead,
  nearer him (about 2.5 m), between the ball and the box. How well is his Def IQ: how soon and how truly he reads the man
  (the computer's own reads), how near the right spot he holds (up to 1.8 m off it at 1, on it at 10), and how quickly he
  turns to face him. He never tackles by himself -- that's still yours (SLIDE, or step in) -- and a man jockeyed can still
  go past him. Let go and he's yours again. A quick tap is still a switch (now on release, as on the touch button).
  - **Crosses can be blocked.** A cross struck into a man stood in its way, while it's still on its way up and below his
    shoulders, comes off him as a blocked shot does (his block reach, Def IQ): a few metres off the crosser he gets
    something on it; further off, it's over him. (The computer's crossers already thought twice with a man right in
    front of them.)
- **Clearances and crosses (v85).**
  - **A header is a forehead, not a boot.** How far a defensive header goes is the man's Heading now (it was a dial
    alone). From 8 m out in front of his own goal, the computer's stops some 13 m away at Heading 3, 17 m at 5.5 and
    22 m at 9 (it was 18 / 23 / 32 m). Yours (J) goes a little further, off a cross with pace on it: 15 / 19 / 24 m (it
    was 33 / 36 / 39 m -- a quarter of the cross's pace went into it, now a twelfth). A header looks for a team-mate
    nearer than a kick does.
  - **A clearance by foot carries to about halfway.** From 8 m out it stops 34 m away rated 3 in Shot power and Def
    IQ, 41 m at 5.5 (halfway is 42 m on) and 51 m at 9 (it was 29 / 35 / 43 m).
  - **A keeper coming for a cross gets it.** He used to read where a cross would come down only ahead of him, and only
    after a moment's read. Going in under one coming across him, that read ran out just before he got there (it would
    never come down within his reach after another moment), so he turned back for his line as it reached his hands, and
    one of theirs headed it into the goal he'd left. Now, once he's coming, he's reading it all the way, and a ball at
    his hands is his: caught when he's comfortable, punched at a stretch or with one of theirs up with him. His own men
    leave it to him once he's nearly there, and make way for him (they were nodding it off his fingertips, and blocking
    his run). And on his way back to his line he's still a keeper: a shot on him he saves if he can (he was a
    spectator), and he isn't jerked back to his line in a frame -- he gets back himself.
  - **He comes for the ones that are his.** Deciding to come he takes a moment to read it -- his Reflexes: 0.4 s at 1,
    0.33 s at 5.5, 0.26 s at 10 (v107; it was 0.32 / 0.26 / 0.2, and 0.12 s for everyone before v85; since v178 he
    stands that moment out before he goes -- see **He reads it first**) -- and comes only
    for a ball dropping in his six-yard box or half a metre past it (v107: it was a metre past, and 2.7 m wider) while
    it's still over their heads. Since v107 he also waits for it to come down a little more (3.1 m up, it was 3.3 --
    still over any man's head), comes off his line a touch slower (1.2 times his Speed, it was 1.25) and gets a hand to
    it a touch less far (0.92 of his reach): more crosses are headed, by the attackers and away by the defenders, and
    fewer are his. In the Crossing Lab, 40 crosses in each of eight set-ups, he had 18 of 320 against 47 on v106; your
    cross to your nearest man in the box, two of ours and two of theirs, 11 of 40 against 26 (the defenders headed 149
    away against 124, the attackers 153 against 148). Of three settings tried between, this one still leaves him the
    balls that are his; taken further he hardly came at all (1 of 320). A ball dropping in his six-yard box he still
    comes for and has (6 of 6). A good cross whipped in to a man is the man's; one that hangs, or drifts in on him, is
    the keeper's. (v85, in the Crossing Lab: a Crossing 8 man's crosses from the byline to his two forwards all headed,
    16 of 16; a Crossing 1 man's, the keeper 5 of 16.) And while a cross of theirs is still up at their heads he doesn't
    go after it as a loose ball (he'd run out under it, neither having it nor there for the header): he came for it, or
    he's set on his line.
  - **Measured:** their crosses into our box from the byline and from 18 m out on the wing, toward 7, 9, 11 and 13 m
    out, one of theirs attacking each and one of ours marking him, 16 of each (128 in all). Goals 41 → 10. He came for
    35 → 18 of them; of those he let in 23 → 0, and had (caught or punched) 5 → 14 -- the rest we cleared.
- **The kick-off (v84)** -- at the start, after a goal (the side that conceded) and to start the second half (Red):
  everyone is in his own half, a metre short of halfway at least, and the side not kicking off is outside the
  centre circle. The kicking side's most advanced man in the middle stands over the ball on the spot, facing his own
  side -- the man he'll roll it back to, the ball at his feet between them (v137: he faced the other side, then knocked
  it back past himself; the taker's the one man the Laws let stand in the other half). Play holds
  0.8 s (nobody moves, and the clock doesn't run), then he rolls it back to a team-mate -- the one nearest a spot ten
  metres behind the ball, in the middle -- and it's on. Yours, you're put on the man it's going to. (Before, the
  forwards stood where their shape without the ball put them, up to 6 m into the other half and inside the circle,
  and the man on the ball -- a centre-back at times -- could set off with it at once.)
- **The advantage at the end of each half (v82).** When the clock runs out, the referee doesn't blow while there's an
  attack on: at half time as at full time, play goes on (HALF TIME +ADV, FULL TIME +ADV on the clock) until it's dead.
  The attack is the side's that had the ball as the clock ran out, and it's over once:
  - **they've won it** and kept it a second (in our attacking third: a second to win it straight back), or won it
    anywhere else. Won in their own attacking third, it's their attack now, to finish.
  - **their keeper has it**, or it's gone out and it's theirs (or ours, back in our own half).
  - **we've gone back**: into our own third, into our own half 30 m and more short of where we'd got, or been in our
    own half 5 s.
  - **it's been cleared**: knocked loose by them and out of our attacking half.
  - **20 s have gone**, whatever's on.

  A shot plays out, past the 20 s too, and so does whatever comes of it: a save that isn't held, a block, the
  rebound. With no attack on as the clock runs out, the whistle goes at once.
  - **Before**, there was no advantage at half time at all, and at full time it ended at the first step back in
    midfield, the first ball played back, or the moment a shot was saved: 1.3 s after the clock ran out, on average.
    Measured on computer-v-computer matches, starting an end of half every 3 s of ordinary play (40 matches, 4,700
    of them) and judging each by both rules: v81's let 3.2 goals in 100 be scored, and cut off 2.8 in 100 attacks
    that went on to score within 12 s, nearly as many. Now 6.2 in 100 are scored (+2.9; 95%: +2.1 to +3.9), and 0.7
    cut off. With two ends of half a match where there was one, that's about 0.09 more goals a match. In 24 matches
    played through, 36 of the 48 ends of half had an attack to play on; it went on from 0.1 s to the full 20 s,
    5.5 s in the middle, and 3 goals came in them.
  - **A goal in the last play counts once**, and then it's half time or full time. The ball's left in the net, and at
    full time it used to count again every time the celebration ran out: on the full-time screen the score kept
    climbing, and a career match, its result read a moment later, gave the scorers a goal or two they never scored.
- **Per-player stats** — 20 outfield attributes plus 5 goalkeeper attributes. Everything
  the simulation does (pass range, spray, sprint speed, trap window, tackle reach, dive
  range, shot odds) reads from a stat, not a constant. Each outfielder's stats are built around a
  playing style; see [Playing styles](#playing-styles).
- **Pace, with the ball and without** — Speed sets how fast a man runs: 3.8 m/s at a jog and 5.5 m/s
  flat out at 1, up to 6.6 and 8.7 m/s at 10 (v181: the slowest back up to 5.5 flat out, the quickest left where v179
  put them; v179 had taken a twentieth off everyone's flat out -- 5.4 to 5.1 at 1, 9.1 to 8.7 at 10 -- a second flat
  out tiring him as it did). With the ball at his feet he's slower, by a fifth at
  Dribbling 1 and a twentieth at 10. Sprinting with it tires him a little more than sprinting without
  it, and running with it at a jog tires him a little (well under half what it once did); without the
  ball, a jog gets his breath back. So a man through on goal with a defender of his own pace 4 m behind
  him, sprinting after him, gets his shot off before he's caught, from the edge of the box or closer.
  A slow starter (v180): under Acceleration 5.5 a man builds his speed a touch slower again -- a tenth slower at 1,
  a twentieth at 3.25 -- so half a second flat out from a standstill takes a Speed 6.5 man 3.49 m at Acceleration 1
  (3.56 without it), 3.63 at 3.25 (3.66), and 3.73 at 5.5 and 3.83 at 10 as ever (v181's numbers: v180's were a
  touch less, his top speed then a little lower).
- **Stamina (v121)** — two things: the bar, which a sprint drains and a jog or a stand fills again, and the
  ceiling under it, which every sprint wears down for the rest of the half. A tired man is slower: at 70% of both,
  about a seventh.
  - **Nothing at a dead ball (v180).** With the ball out -- a throw-in, a corner, a goal kick, till it's taken -- a
    goal till the kick-off, offside's free kick, half-time: a sprint costs nothing, the bar fills as if he stood still
    and the ceiling isn't touched, and the men going to their places sprint however tired (till v180 a man with under 0.3
    of the bar walked there, the taker under 0.15). Two seconds flat out with half the bar left and a ceiling of 0.9: at a dead
    ball, the bar up to 0.9 and the ceiling 0.9; in play, the bar down to 0.29 and the ceiling to 0.889. A throw-in of
    ours with every man at a tenth of the bar: the taker goes to it flat out, his bar up to 0.58 on the way.
  - **The ceiling goes by the match, not the minute** (v136). It wears as a 3-minute half wears it, whatever the
    half's length: a second of it three quarters as fast at 4 minutes, three fifths at 5, so the legs go over a match
    as they did at 3 minutes. The bar, back within a few seconds of a sprint, goes by the second as it always has.
  - **A sprint costs by the ground it covers, not the seconds.** A metre flat out costs the same whoever runs it, so
    pace has a price: a Speed 6 or 7 man pays a second what a second flat out cost anyone before v121, the quickest
    (Speed 10) a fifth more, a Speed 2 man about a fifth less (v181; a quarter less while the slowest were slower). His
    Stamina sets what a metre costs, as before. The
    ceiling wears the same way: 0.0075 a second at a Speed 6 man's pace in a 3-minute half (before v121 0.007 a second
    at any speed; v136: less a second in a longer half, see above).
    (v123: v121 had the quickest man pay what he always had and the ceiling wear at 0.0045, and the sides came to
    half-time almost as fresh as they started; a metre went a fifth dearer and the ceiling a good deal faster.)
  - **Half-time gives back half** of what the half took from the ceiling (a quarter before), more with a physio.
  - **The computer paces itself.** A man whose ceiling has begun to go (under 0.9) saves his sprints for what
    matters (see **When the computer sprints**): none of the opportunistic ones -- up in support, on a counter,
    driving on with it -- though the critical ones still.
  - In League 2 matches played on the computer (v123): after a half, the ceiling about 0.75 on average, the lowest
    about 0.6; at full time about 0.67, the lowest about 0.45; the bar about 0.78 through a match -- halfway between
    v120, when a side was winded by half-time (0.67 and 0.43 at the break, 0.47 at full time, the bar 0.65), and
    v121, when it hardly tired at all (0.85, 0.82, the bar 0.87). The men sprint about a fifth of the time, as
    before. The quick forwards who sprint most tire most -- in a top club's side down to 0.45 or so by half-time --
    so they're the ones you'll want to take off on the hour.
  - **No slide on an empty bar.** With a little left -- the end of a sprint -- you can make one last-ditch slide:
    it takes the last of the bar, and then there's none till a quarter of it is back (TOO TIRED TO SLIDE). The
    same once the bar runs dry sprinting. The computer's men are held to it too. A slide costs 0.16 of the bar.
- **The computer's man on the ball** — he weighs everything he could do and picks whatever scores
  best, rather than going down a list of rules where the first that fits wins: a pass to each
  team-mate (to his feet, or into the path of a man making a run, weighted to arrive with him), a carry
  in a dozen directions, taking his man on, a shot, a cross, shielding it, and, with a man on him in his
  own third and nothing on, a clearance. Everything is scored in one currency: roughly, how likely it
  is to lead to a goal for his side, less how likely it is to give one away.
  - A pass's odds come from a race between the ball and every opponent who could get to it on the way
    (a ball in the air can't be cut out until it comes down), the passer's accuracy over that distance,
    and how tight they'll be on the receiver when it arrives. Its worth is where the receiver has it
    and how much room he has there; a runner through on goal is worth a good part of a shot.
  - Over a man in the way, a long ball is chipped just high enough to be over his head where he is
    (about 2.5 m) and comes down a little short of the receiver, skipping on to him. A ball still
    bouncing up off his first touch, he lets drop before he plays it unless there's a man on him.
  - With it at his feet on the move he turns with the ball (v133): it's in front of him, no more than 35° off his
    run, going round him with his body as he turns and at most 2.5 radians a second more on top of that; one
    he takes back beside him or behind him (his own knock-on, a pass) is touched straight across to the front of
    him. It used to go round him at 9.5 radians a second to wherever he meant to go next while he ran on
    straight. Stood still he turns with it on the spot, drawn the way it goes; yours goes the way you push.
  - A carry is worth where he gets to before anyone can reach him. With room in front of him (nobody
    within about 6 m in the 120° ahead), a run forward is worth more than the ground it gains: it draws a
    man out to meet him and opens a ball for someone else. So he attacks the space rather than turning
    back with it, and he lets the ball go as a man comes in to meet him, not once he's on him.
  - Toward goal a carry is also worth the best he could do further on, flat out, before anyone could
    get to him: the shot from closer in (his own finishing, anyone in the way, hurried if a man's about
    to arrive) or the cross from nearer the byline, a little less the longer it takes to get there. So
    through on goal he takes it on and shoots from 10–14 m rather than squaring it; with time to get
    closer he gets closer rather than shooting from 20 m; and only once a man can get to him does he
    settle for what's on where he is. Through on goal with a man after him from behind, he stays flat
    out: easing off would only let him catch up.
  - A shot's chance comes from a table measured in this game: shots struck the way the computer
    strikes them, run onto from all over their half. About half go in from 10–14 m out and fairly
    central, a third from 16 m, one in twelve from 18 m and next to none from further out, from a tight
    angle, or from right in front, where the keeper's out at your feet. Anyone in the way of the corner
    he'd aim for cuts it down.
  - A cross is worth what's at the end of it: whether one of his will be at the near post, the
    penalty spot or the far post as it comes down, and whether one of theirs will be there first to
    head it away; and how well he crosses. It's worth more from by the byline than from 25 m. So out
    wide, with the way inside shut and men of his in the box, he takes it down the line and puts it in
    rather than playing it back.
  - With his side of the pitch crowded (three or more of theirs more than of his own within 18 m of
    the ball) and one of his free out on the far side, he can switch it: a ball lofted up over
    everyone, not much over 7 m high, and down at the man's feet, as your double-tapped lofted pass is.
    An average passer can hit one 45 m, a good one 55. He rates it a little below the same ball to a
    man with others round him, so he switches it when his side is shut, not every time he could: about
    one time in six his side's crowded like that, three or so times a side a match.
  - He gets the ball under control and looks up first (the decision-time dials say for how long, less
    with a man on him), and plays it first time only when he's pressed or a ball's clearly on (a good chance, to a
    high Off IQ: see **Off IQ meets the ball**). Then he
    sticks with a choice for a moment rather than changing his mind every frame.
  - A side that's had the ball a while without getting forward starts to force it (sooner for a direct
    side, later for tiki-taka).
  - **Going forward (v111).** He used to give the ball back nearly half the time: seven passes in ten
    in the other half, six in ten with a man on him, six in ten straight after a ball forward -- a ball
    back was all but safe and the ground it gave up cost next to nothing. Now ground counts for more (the
    urge to get forward is never below 0.4 of its full pull, and every metre gained or given up counts
    2.4 times what it did), and a ball back costs more than the ground it gives up: 0.85 of its worth in
    his own half, 0.72 in theirs, 0.61 there with a man within 4 m of him, and 0.85 again within 3 s of
    his side's last ball forward. A cutback into their box isn't a ball back. Measured over computer v
    computer matches (ten minutes each, four a style pairing):

    | Styles | Balls back | in the other half | with a man on him | after a ball forward | Shots a side | Goals a match |
    |---|---|---|---|---|---|---|
    | Control v control | 46% → 35% | 68% → 45% | 61% → 45% | 60% → 47% | 3.0 → 5.1 | 1.4 → 2.0 |
    | Balanced v balanced | 51% → 34% | 70% → 50% | 67% → 43% | 65% → 43% | 3.1 → 6.4 | 1.0 → 2.3 |
    | Direct v wing | 46% → 32% | 70% → 46% | 61% → 40% | 62% → 34% | 2.6 → 5.5 | 1.8 → 2.3 |
    | Gegenpress v counter | 43% → 25% | 68% → 38% | 60% → 33% | 57% → 24% | 4.9 → 7.0 | 3.0 → 4.8 |

    Its passes find a man a little less often (about 85% against 87%), and each style keeps its own
    character against the others.
  - A lower Off IQ misjudges the options more, and the side's way of playing and the man's own style
    tilt them (see [Playing styles](#playing-styles)).
  - Press ` (backquote) for the debug overlay: it shows the man on the ball's five best options, as he
    scored them, and the one he picked.
- **Team style levers** (press / neutral / low block · neutral / wing / counter) and per-player
  defensive personalities. Defenders close down quickly, then come in under control for the last
  few strides, and a beaten one chases back up alongside rather than through the man.
- **When the computer sprints** — most of the time it saves its legs, but it goes flat out when it
  matters: a defender or midfielder who's been beaten; every defender and midfielder within 30 m when
  one of yours is through on goal; closing down the man on the ball; covering a break; staying with a
  runner who's sprinting in behind; going for a cross or a through ball; a run in behind; getting back
  when caught upfield. Forwards jog back: a sprint all the way back would leave them nothing for the
  next attack. A man whose ceiling has begun to go (under 0.9) keeps his sprints for these alone (v121: see
  **Stamina**). By full time a side has used a good part of its legs (the ceiling on its stamina is around 0.67,
  the hardest runners' 0.45 or so), not all of them.
- **Whose ball it is** — both sides read possession the way a player would. A man running with the ball
  knocks it a stride ahead every few steps, and a pass takes a moment to arrive; through both it's still
  his side's ball: his teammates keep their runs and their shape, and the other side keeps defending as a
  block. Only the man it's for goes after it. It's nobody's ball only after a tackle or a deflection, a
  clearance, or a pass that's gone astray. Each side's shape shifts off where it sees the ball, a beat
  behind it, so a quick one-two doesn't drag everyone back and forth.
- **Defending as a block** — out of possession a team defends in lines, not man for man. The back line holds
  one height, goal-side of the ball by a gap that shrinks as the ball comes closer and never higher than the
  tactic allows; it doesn't drop for a forward standing on it (he'd be offside), only the defender with a
  runner in his zone drops with him -- off where the run's taking him by the time he's there, as his Def IQ
  reads it (see the man pressing, below): into the space the runner's going into at 10, off where he is at
  1. When he picks the runner up holding his place in the line, he holds it a beat, a tenth of a second,
  before he turns and goes with him (about a twentieth of a run in behind: half a stride on him for the
  runner); one already pressing, shadowing or tracking a man goes with him at once, and so does one going
  to a man in front of him he's been told to STEP UP to. The computer's men are slower to it (v128): they hold
  it 0.7 s -- a cover CB too, who'd go at once -- read the run 0.4 as far, and keep less far goal-side of him. And the
  computer's back line is only as straight as its men's Def IQ (v131): each man wanders off the line's height, slowly
  and his own way, mostly deeper -- at Def IQ 1 up to 9 m deeper, the man who plays your runners on, or 3.6 m higher --
  and steps up with it late (a time constant of 1.5 s at 1) and drops with it a beat behind (0.4 s); each point of Def
  IQ under 10 a ninth of that, none at 10 -- his place holding the line, not where he goes with a runner. Your own line
  is as it was. (In v62 the beat caught a man already shadowing
  the runner too, stopping him mid-run: about a metre and a half more than meant. v63 put that right.) A pressing side's man on his man in their build-up
  reads him the same way, without the beat. The midfield sits a gap in
  front and the forwards in front of that, every line sliding across toward the ball. The midfield stays a
  line: a man of theirs sitting between our lines, the midfielder nearest him drops a couple of yards at most
  and stands in the pass from the ball into him, rather than dropping in front of him (that used to leave the
  midfield in steps). Its wide men only go as wide as there's something to cover -- never wider than the
  widest of theirs between our back line and the ball (a stride inside him), and in off the line with nobody
  out there -- and the far one, the ball on the other flank, slides over with it but stays within about 10 m
  of a man of theirs left free out there (one our other lines aren't on), so a switch doesn't find him alone;
  the men between them are spaced evenly. When the ball's lost,
  a defender or midfielder caught a long way upfield sprints back goal-side of it; the rest jog back into
  shape, the forwards always (they save their legs for the next attack). One man presses the ball, and keeps
  him until a teammate is clearly better placed. He goes for where the man on the ball will be by the time
  he gets there, not where he is: on along his run, as far as it would take him to get there flat out (up to
  a second and a half), as far as his Def IQ reads it -- 95% of it at 10, so a man running across him or
  past him finds him in the space in front of him, goal-side; none of it at 1, where he goes for where the
  man was (he sees him a beat late) and is left behind. The same goes for him going in for the ball, the man
  stepping across to screen, one getting back after he's been beaten and one dropping in front of a man
  through on goal. The next man sits about 5 m behind him at an angle, on the inside, to cover if he's
  beaten (of a pair of centre-backs one goes and the other covers). When the man on the ball is in trouble —
  a pass played back to him, a heavy touch, his back to our goal with one of ours close, the touchline at
  his shoulder — the side presses together for a second and a half: the man on him goes in, the nearest
  other man cuts out his easiest pass, and the lines step up behind them (not in their third unless it's a
  pressing side; a low block only in its own half). When they pass, a man who can get onto the ball's path
  before their receiver goes to cut it out; otherwise the nearest closes the receiver down as the ball
  travels, to be on him for his first touch. The block reads the ball a beat late (about a third of a
  second), and a run a beat late too, so quick passing and well-timed runs can still open it up.
  - **A tired man reads it worse** (v77). The read falls off twice as fast as his legs: a man a tenth off his top
    speed (stamina low, or worn down over the match) reads a fifth less of the run, never less than 40% of what he
    would fresh. A runner off the ball he reads 90% of the way at Def IQ 10, the man on it 95% (it was all of both).
  - **What reading the run did** (80 club pairings, each played before and after, every man on the computer,
    6-minute matches): goals 3.09 a match → 1.85, shots 8.7 → 5.3, goalless draws 13% → 18%, pairing by
    pairing -1.24 goals a match (95%: -1.65 to -0.82): a man running with it no longer gets past a defender
    by running past where he's aiming. Reading a runner off the ball the same way, after it, left it as it was
    (1.89 a match; -0.04 to +0.42 either way, pairing by pairing).
  - **What the coaching did** (v61; 80 club pairings, each played on v60 and on v61, every man on the computer,
    6-minute matches): goals 1.64 a match → 1.15, shots 5.6 → 4.6, goalless draws 21% → 35%, pairing by pairing
    -0.49 goals a match (95%: -0.84 to -0.14). The attacking changes on their own left it where it was (1.66 a
    match). The block -- the midfield kept a line, its wide men covering who's actually out there -- took it to
    1.30 and about a shot a match off the side on the ball, most of it headers (2.0 a match → 1.1) and shots
    from under 11 m (1.8 → 1.1); the keeper's wait took it the rest of the way.
  - **The through ball round their line, and the back line's beat** (v62; the same 80 club pairings, each played
    on v61 and on v62): the computer's through balls 4.4 a match → 4.7, getting to the runner 57% → 64% (cut out
    37% → 31%). 14% of them are bent round their line, 24° of turn on average, and 74% of those get to him. A shot
    within 4 s of one getting to him, 1.19 a match → 1.51; a goal within 6 s, 0.33 → 0.45. Goals a match 1.21 →
    1.30, pairing by pairing +0.09 (95%: -0.19 to +0.40), shots 4.5 → 4.8: up a little, not by enough to tell from
    chance in 80 matches. The beat is in those numbers too; on its own it's too small to measure in 80. (v61 scored
    1.21 here and 1.15 in its own measurement: the matches' randomness isn't seeded, so two runs of the same
    version differ by about that much.) v62's beat caught too many defenders (see above); measured again on v63,
    with it as meant, against the same v61 matches: through balls 4.4 a match, getting to the runner 63% (cut out
    30%), 14% of them round their line and 71% of those getting there; a shot within 4 s of one getting to him
    1.26 a match, a goal within 6 s 0.41; goals 1.26 a match, +0.05 on v61 pairing by pairing (95%: -0.21 to
    +0.39). So it's the ball that gets there more often; some of v62's extra shots were probably the beat.
- **Positional play (the neutral style)** — with the ball, a side on the neutral style plays off one plan
  for the whole team, and every man has a job in it. The centre-backs are the rest defence: level with
  the ball in our third, further behind it in theirs (more of a gap the more men they've left up), and
  always goal-side of their highest man. Building from the back they split: a pair 17 m either side of the
  middle, the outside men of a three 20 m (it was 13 and 15), leaning only a little toward the ball, and
  closing up to the settled width as the ball goes past halfway. The holding midfielder is the pivot in
  front of them, 14 m off them once we're settled and 18 m while we build up (v132: it was 11 and 13; with
  the ball out wide in their third, he arrives late for the pull-back); a second holding man beside him a
  touch nearer him. Building up -- the ball in our third, or with one of the back line short of their third --
  a central midfielder offering himself to the man on it does it well ahead of him: never less than 6 m
  ahead, and less than 11 m only when there's nothing better (v132: he came across level with the back
  line, or behind it, and crowded it; the back line and the keeper are the ways across and back). And a
  midfielder 10 m or more short of his spot while we build up (the ball at our man's feet, or in our
  keeper's hands) gets up there at a sprint, his legs going or not while he's more than 45% left, and jogs
  the rest (v132: he jogged all of it, and the play left him behind). The wide men hold the touchlines, about level with the ball -- but while
  we build up they don't come down to it: a winger holds on halfway (46 m out) and a wide midfielder just
  short of it (38 m), and neither comes back into our third to offer himself (a man told to COME SHORT
  excepted), so the build-up has depth and the forward isn't on his own up there. The other central
  midfielders stand off our third too, between their lines. The far wide man comes in to the back post once
  the ball's out wide near their box. With the man on the ball out wide on a wide man's flank in their third,
  and the wide man level with him or behind, he goes past him -- 8 m outside him if there's 9 m between him
  and the line, else 9 m inside him -- rather than straight at him, and the man on the ball leaves him that
  lane (he cuts in, or holds it, rather than carrying it into the run; pushed out to the line anyway, the
  runner goes round the back of him to the inside). Out there with fewer than two men going into the box,
  the furthest-up central midfielder (on BALANCED crosses) gets in it too, through the gap between their
  centre-backs -- one of them, not both. A back four (4-2-2, 4-3-1, 4-1-3) sends its
  full-backs up the flanks as the side's instructions tell them (SUPPORT once the ball's in their third,
  ATTACKING from the build-up), the centre-backs and the holder staying back. Building from the back, a
  back four's centre-backs split as a back three's outside men do and its full-backs go higher and wider
  still; on the keeper's ball the centre-backs are at the corners of the box and the full-backs up toward
  the touchlines (v124). One forward pins their last
  line, in a gap in it, and the other drops between their lines (whoever is pinning stays on it unless the
  other gets clearly higher: one comes short, the other goes); out wide in their third they go to the
  near and far posts. Around the man on the ball, two team-mates take up spots at clearly different
  angles (a triangle) where a pass reaches them before any opponent can get there: further forward
  where it can be, best of all between their lines, about 14 m away and never nearer than 9 m (a man that
  close brings his marker into the space), plus a way back when he's pressed, properly behind him (5 m or
  more).
  The men who can get there soonest go, without leaving a more important job. A spot that stops working
  is first put right with a step or two, and a set only changes when the ball goes to another man or
  a clearly better one turns up. Runs in behind are triggered: when the man on the ball is facing up,
  unpressed, with room behind their line, the man best placed (the forward on their line first) arcs
  along it and goes; two at most, down different lanes. Nobody stands within about 7 m of a team-mate,
  and only runs, and getting up the pitch after winning it back, are at a sprint.
- **Runs in behind, as coached (v79)** -- from the runs drawn on the coaching page:
  - **Anticipation.** The runs go as a pass is played forward to a team-mate, not once he has it: the runner
    gets to their line in his lane and waits there, onside, while the ball's on its way, and goes as it
    arrives. Not for a ball played back. The next run follows him a moment later (a third of a second for a
    balanced side), not a second later.
  - **A run carries on** when the ball's moved on to another team-mate who can still find him: he and the
    spot he's running to are within that man's passing range, give or take half as much again. Before, a
    pass to anyone else called it off.
  - **His own channel.** A wide man runs into the gap in their line he's in (a stride in from the man at its
    edge), or the nearest one, never more than a quarter of the pitch across. Before, the biggest gap won,
    often one on the far side, and that ruled him out of running at all. A forward bends in a little, and
    four tenths of the way towards the man of theirs who's stepped out of their line to the ball: into the
    space behind him.
  - **In towards goal.** A wide man's run that would land within 22 m of their goal goes in towards it,
    into the box: no further across than 12 m from the middle landing 8 m out, 20 m landing 20 m out. It
    no longer goes on down his touchline. An overlap, or a man told to stay wide, still goes down the line.
  - **He goes again.** The man who's just played it forward is the first to run: a forward, a wide man, or
    a midfielder told to run in behind.
  - **The third man.** A forward's run across their line (more than 5 m across) empties his lane. A
    midfielder told to RUN IN BEHIND goes into it, up to their line, for the pass into the space it's left.
    One told to stay back, or balanced, gives the man on the ball the pass level with him or behind him
    instead.
  - **In at the back post.** With the ball, or a ball through (where it's going), within 26 m of their goal
    and no wider than the box, the wide man away from it goes in at the back post, behind his man, instead
    of out on his touchline. With the ball in the middle, both wide men do. This is read off the ball
    itself, not the slow read of the play, and he isn't pulled back out of the box to offer a pass.
  - **Replayed from the page's moments** (each put back as captured, four times over): the computer's man
    now runs within 16 degrees of five of the ten drawn runs, against two before. The striker
    behind the centre-back stepping out: 11 degrees off, 16 m along it in 2 s (28, 12 m). The wide man in
    behind the wide midfielder: 4 degrees, 8 m (he didn't go). The far winger with the ball through to the
    box: 27 degrees, 9 m (he went backwards). The wide man in behind the full-back: 14 degrees, 14 m (26,
    8 m). The wide man at the open space beside their centre-back: 16 degrees, 10 m (34, 8 m). The passer
    on the counter goes again: 67 degrees, 5 m (110 degrees, none).
  - **What it did to the score** (the same 84 club pairings, every man on the computer, 6-minute matches,
    against v78): goals 2.17 a match → 2.46, give or take about 0.2 each. Shots 7.1 → 7.7 a match, and
    those from 12-16 m out 1.8 → 2.5 a match, going in as often (39%). Offsides 0.18 → 0.20 a match: the
    waiting on the line keeps them onside. The keepers went down big 0.8 → 1.5 times a match.
- **Taking up a position** — a computer player heading for a position eases off over the last few metres
  instead of charging past it, and moves with a position that's on the move (following the ball,
  tracking a runner) at its pace. Only the man going for the ball, the presser and a runner go flat out.
- **Attacking movement (the wing and counter styles)** — in possession the wide men hold the touchlines (on a break they go up their
  own touchline; coming short to support is the central men's job) and one central
  midfielder holds: a gap in front of the back line, the pass out from the back (he doesn't drop in
  between the centre-backs), and once the ball's further up, behind it as a screen against the
  counter. Past halfway the full-back on the
  ball's side goes up his own flank while the other holds; the ball has to get clearly across the
  middle before they swap. Everyone else looks for space
  around his place in the shape: a pocket away from their men, with a clear lane from the ball,
  ahead of it where it can be, not on top of a teammate. Forwards work their own channel. Runs are
  triggered, not random: when the man on the ball can play it forward, a forward or a wide man near
  their line goes beyond it (a speedster or winger from further out, a target man only off the
  line), and the ball is slipped in behind as he arrives at it. On any style, in the final third the man on the
  ball shoots when he has a sight of goal (the Long Shots stat sets from how far), sets up a teammate
  with a better one, or crosses into the space between their line and the keeper when one of ours
  can get there first. A good dribbler facing a lone defender with nobody covering takes him on: he
  runs at him to make him commit, then cuts sharply past him (see *Beating a tight press*).
- **The keeper's area** — he works his whole penalty area: he comes for a loose ball or a cross anywhere
  in it, uses his hands anywhere in it (never to a team-mate's ball kicked to him: v113), closes down a man
  on the ball in it, and sweeps outside it for a free ball he'll win -- at his feet (v113). Guarding his goal,
  he stays between the posts.
- **The keeper's angles** — facing a man on the ball he stands about halfway between the line that
  splits the angle between his posts and his near post: not hugging the post (that leaves the far
  corner to anyone wide of him), and closer in, he comes off his line toward the man. From a tight
  angle by the byline he doesn't step out level with him: he stays near his line on his near post, where
  stepping out would leave the far post. Shots from by the byline, or from the corner of the box, now
  rarely go in.
- **Crosses and headers** — the computer's cross comes down through head height where it's aimed, so
  the man attacking it can meet it (it used to sail on over everyone). Its defenders go up for a cross
  into their box: the man nearest where it'll drop gets goal-side of it and heads it away, and if one
  of the other side goes up with him it's a heading duel (Heading against Heading). Your cross comes
  down through head height too, where the man it's for is going: tap it and it's driven in low and
  quick (no quicker than 26 m/s), hold it and it's floated. It used to go up like a lofted pass, for
  a man to jump for, and come down beyond him. A header on goal follows the same rules for the
  computer's men as for yours: toward the side away from the keeper, but not right into the corner
  (you can't place a header like a shot), as true and as hard as the Heading stat makes it.
- **The keeper's ball out** — on a goal kick the back line splits to the corners of the box (21 m
  either side of the middle, just inside its edge) and the holding midfielder stands 31 m out in
  front of them; the other midfielders are up at 40 m, the wide men on halfway and the forward on their
  line, so there's someone at every depth (it used to be the whole side inside 35 m but the forward).
  The keeper plays it short only to a man who'll reach
  it before any of theirs can close him down, struck to arrive at him, and tells him it's his; he
  waits a moment for his team to set if he has to. The computer's keeper gives his side up to 2.4 s
  held to get there (while more than one of them is still on his way to his spot), unless one of
  theirs is coming at him: it used to go out after a second or so, the side still bunched in front
  of him. Nothing safe short, he goes long to a man who'll
  win or contest it, or into the open side of the pitch.
- **Beating a tight press** — a sharp cut on the ball (55° or more, at pace) wrong-foots a defender
  who's right up against the man on it, or diving in at him: he stumbles and can't tackle for a
  moment (0.45 s on the *Beat a tight press* dial, longer against a good dribbler, shorter for an
  agile defender). When you're defending, only diving in gets you caught; standing close is fine.
- **Career mode** — every club in the league world has a shape that goes with how it plays (a passing
  side keeps men in midfield, a wing side has wingers, a direct side two up front, a counter-attacking
  side a back three); an opponent picks its starters to fit it, and the office shows your next
  opponent's shape. Create-a-pro with stat trees, a 4-tier league world with simulated
  fixtures and tables, promotion/relegation, finance (gate receipts, sponsors, broadcast,
  wages), stadium upgrades, loyalty, and week-by-week progression.
- **Timing-only trapping** — a trap is a bounce off a round body. Square on, the ball pops
  slightly up and back the way it came; stand off its line and it glances away from the side
  you're on. Timing sets how much pace the bounce keeps (never more than it arrived with). A
  late touch catches the ball as it's already going by, so it glances on past you rather than
  back, and an untrapped ball runs past you. A ball you take running its way (it's catching you
  up, or you're catching it) is judged against your run, so it stays with you rather than being
  knocked back behind you. Two radii: your **reach** (from Ball control) is where you can first meet
  the ball, when the timing is judged, and where you take it back afterwards (a dead ball too); the
  **gather radius** is the same for everyone — the touch comes off you there — so a big reach never
  sends a touch further away. You can't take it back for a moment after the touch (longer after a
  worse one): a good touch is at your feet at once, a heavy one has got away. Computer players trap with a human-like
  spread of error, so their first touch varies too (mostly clean, some loose, the odd heavy one),
  and like you they take a moment (0.15 s by default, a little less for agile players) to react to
  where their touch went, easing off what they were doing meanwhile rather than running on, so a
  heavy one can still get away from them. Every number in the trap is a dial; see
  [Trap Lab](#trap-lab).
- **Your pro** — the House tracks your own goals, assists, shots, passing, tackling and
  interceptions from live play, rates each match, and pays out skill points you spend back
  into the same creation trees. Kit trim, boots and hair carry onto the pitch.
- **Pixel-art players** — a 32×32, 8-direction sprite sheet in the Gen-4 handheld RPG style
  (idle, run, shoot, pass, slide tackle). Team kits, and your pro's trim, boots and hair, are
  exact palette swaps of one embedded sheet. The two kits differ in brightness as well as
  colour, so teams read apart at a glance (colour blindness included). See [Sprites](#sprites).
- **Feel dials** — live-tunable simulation parameters with arcade / balanced / sim
  presets, persisted to `localStorage`.
- **Practice drills** — dribbling, heading, slide and standing tackles, interceptions,
  passing, first touch, shooting, keeper reflexes, keeper distribution.
- **Three labs** — Trap, Pass and Shooting: every rep called and tallied, with the relevant dials
  live in a drawer. See [Trap Lab](#trap-lab), [Pass Lab](#pass-lab), [Shooting Lab](#shooting-lab).

## Playing styles

Every player has an archetype within his position -- keepers too, since v118 -- and his stats are built around it:
the position's averages shifted by the archetype. Pace most of all: centre-backs and holding midfielders are among the
slowest men on the pitch (v182: bar the Stopper, nearly as quick in a straight line as a full-back, if slow to get
going), wingers and speedsters the quickest, and a forward's pace goes with his build. Ratings come out about the same
across archetypes; what changes is the kind of player.

**The master sheet's numbers (v182).** Every archetype's usual make -- what a man of it has in each stat -- is the
master sheet's, set by hand stat by stat on 1 to 20 (the game's 1 to 10 in half points) and tuned across the
archetypes one stat at a time; the keepers' from the master sheet as it was saved. (v192: the outfield numbers brought
down across the board on the Stats by Playstyle sheet, about a point and a quarter on its scale, a little more off each
archetype's weaker stats.) A man is still made to a rating, from his archetype's own level -- what its numbers rate:
the False nine's and the Inverted winger's 68, the Playmaker's 66, the Anchor's 58 (v192; 76, 73 and 65 for the last
three before) -- all of his game moved together to his rating, what his line's game is made of the whole way and the
rest about half as far, so the shape the sheet gives his archetype holds at any rating: at the rating its numbers rate
he has them, within a tenth of a point on average on the sheet's scale. So in a career the sheet says what kind of
player he is and his rating how good: bringing the sheet down left a man of a given rating about as good as he was,
his lesser stats about a fifth of a point lower on the cards and what his line's game is made of a touch higher. His
stats scatter round that on a bell curve as wide as his archetype is good at each (v193): half a point a standard
deviation on its best stats -- the sheet's 1 -- up to 0.7 on its worst (the sheet's 1.4), the rest on a straight line
between by where they sit between its best and its worst on the sheet, so a man is surer to have his archetype's
strengths than its weaknesses: a Stopper's strength scatters 1 on the sheet's scale, his speed 1.2 and his crossing
1.4. (v192: half a point on every stat; v182: 0.4; before v182 an even spread.) The odd half point is nudged to make
his rating exact, never his pace.
(Till v182 a man was made from his line's usual level, his archetype's handful of offsets put on after and the rest of
his game moved by however far they took him off his rating.) An exhibition side's men come from the same numbers plus
their club's strength, scattered wider than a career's as they always were, and aren't made to a rating: bringing the
sheet down took about six points off every exhibition side (Arsenal's starters average 77, Hull City's 62). "Good at"
below is what each archetype is for; the sheet's numbers say how much.

Since v118 the archetype, not the position, says **where a man can play**: PLAYS, the spots that are his own, and
ALSO, the ones he can cover (a second position: a little off his reading of the game -- see **Positions** in the
tactics). Anywhere else he's out of position. It also gives him **habits on the pitch**, on top of what his side's
told (the team instructions). "How common" is its share of the men in its position. (v127: the central midfielders
are three positions again -- holding, central and attacking -- and their seven archetypes are sorted among them, each
covering the next one along as a second position. A holding and an attacking midfielder are each half as common as a
central one: see **Positions, two to one to one** in the career.) (v143: nine of them, three to each position -- the
Playmaker an attacking midfielder now, the Cover midfielder and the Mezzala new -- and the Inside forward gone from the
wingers: a man who was one is re-labelled as the winger his stats fit best, his stats and rating as they were -- most
are Inverted wingers. See **The types in each position (v143)** below.) (v356: a wide midfielder on the wing, or a
winger at wide midfield, is only a point off his rating, whatever ALSO says: a second position is two.)

| Position | Archetype | Plays | Also | How common | Pace | Good at | On the pitch |
|---|---|---|---|---|---|---|---|
| Centre-back | Stopper | CB | -- | 30% | 6 *(v182; 4)* | strength, heading, tackling | attacks the ball: tighter on a man, and out to one in front of him where the line holds; clears it rather than plays it |
| | Cover CB | CB | FB | 30% | 5.5 | reading the game, interceptions | sweeps behind: a few yards deeper with the ball, picks up a runner where the line holds, reads it rather than wins it |
| | Ball-playing CB | CB | DM *(v127; CM before)* | 20% | 5.5 *(v182; 4)* | passing, composure, control | plays it out from the back, the longer pass forward |
| | Wide CB *(v118)* | CB | FB | 13% | 6 *(v182; 5.5)* | stamina, tackling, crossing | the outside man of a back three: splits wider, up behind the play on the ball's side, carries it forward |
| | Libero *(v118)* | CB, DM *(v127; CB, CM before)* | CM | 7% | 6 *(v182; 5)* | passing, dribbling, reading the game | up close to the play with the ball, and carries it out of defence into midfield |
| Full-back | Full-back | FB | WM | 40% | 6.5 | pace, stamina, crossing | overlaps when the side's told to, then gets back |
| | Wing-back | FB, WM | W | 25% | 8.5 *(v182; 7)* | pace, crossing, dribbling, engine | a step further up than the full-backs are told to go; down the line, and the cross |
| | Defensive full-back *(v118)* | FB | CB | 25% | 5.5 *(v182; 5)* | tackling, strength, heading | a step further back: overlaps rarely, tucks in as a third centre-back, keeps it simple |
| | Inverted full-back *(v118)* | FB | DM, CM, WM *(v144; DM, WM in v127--v143)* | 10% | 6.5 *(v182; 5.5)* | passing, composure, control | with the ball (out of our first quarter) steps in off his flank, into midfield beside the pivot; passes, doesn't cross |
| Defensive midfield *(v127; holding midfield till v357)* | Ball-winner *(v118; a DM since v144)* | DM | CM | 22% *(v356; 30%, 40% before v355)* | 6.5 *(v182; 6)* | tackling, stamina, slide tackles | goes into the man on it tighter, and out to him higher up the pitch; won, he keeps it simple |
| | Deep creator *(v116)* | DM | CM | 18% *(v356; 25%, 35% before v355)* | 5.5 *(v182; 4.5)* | long passing, composure, reading the game | holds with the pivot and runs the game from deep: the long ball forward, never the dribble |
| | Anchor | DM | CB, CM | 15% *(v356; 20%, 25% before v355)* | 6 *(v182; 4.5)* | tackling, interceptions, strength | the holder first; a step back: screens the back line, keeps it simple |
| | Half-back *(v355)* | DM | CB, CM | 10% *(v356; 13%)* | 4.5 | tackling, interceptions, reading the game, strength | a defender in midfield: with the ball in our half he drops in close to the centre-backs to take it off them, and starts the play from there; keeps it simple |
| | Regista *(v355)* | DM | CM | 10% *(v356; 12%)* | 4.3 | long passing, vision, bend, composure | runs the game from deep but won't stay there: the long ball and the switch, carries it on, shoots from range |
| | Complete DM *(v356)* | DM | CM | 13% | 4.3 | a bit of everything, no weak spot | does it all from the base of midfield: wins it, keeps it, carries it out and passes it forward; plays as his line's told |
| | Double pivot *(v356)* | DM | CM | 12% | 4.4 | passing, reading the game, interceptions, stamina | one of two at the base of midfield: holds with the pivot, level beside him, not a step behind; holding himself, the central midfielder beside him sits too |
| Central midfield | Complete midfielder *(v144)* | CM | DM, AM | 24% *(v356; 28%, 40% before v355)* | 5.5 | a bit of everything, no weak spot | for now he plays as his line's told, with nothing of his own -- till his own habits come |
| | Box-to-box | CM | DM, AM, WM | 15% *(v356; 18%, 25% before v355)* | 6.5 *(v182; 5.5)* | stamina, strength, tackling, shooting | a step further forward: arrives late in their box, gets back to ours -- his engine above all (v144: stamina 2.5 over the line's, it was 1.5) |
| | Cover midfielder *(v143; a central midfielder since v144)* | CM | DM | 12% *(v356; 14%, 20% before v355)* | 6.5 *(v182; 5.5)* | reading the game, interceptions, stamina | reads it from the middle; for now he plays as the anchor does -- holds with the pivot, reads it rather than wins it, keeps it simple -- till his own habits come: covering the space the others leave |
| | Mezzala *(v143)* | CM | AM, WM | 10% *(v355; 15%)* | 5.5 *(v182; 6)* | dribbling, runs, finishing | for now he plays as the box-to-box does -- a step further forward, into the box for a cross -- runs with it and takes his man on, till his own habits come: out of the middle into the half-space, and the channel beyond the wide man |
| | Metronome *(v355)* | CM | DM | 10% *(v356; 11%)* | 4.4 | short passing, composure, control, vision | short and simple, over and over: always shows for it, hardly ever gives it away, sets the tempo |
| | Box crasher *(v355)* | CM | AM | 9% *(v356; 10%)* | 5.4 | stamina, finishing, runs | bursts from the middle into their box: further forward than his line's told, and in for the cross |
| | Ball carrier *(v355)* | CM | AM, WM | 9% | 5 | dribbling, control, strength, acceleration | picks it up in the middle and drives at them: carries it and takes men on more than any midfielder bar a trequartista |
| | Holding midfielder *(v356)* | CM | DM | 11% | 5.1 | tackling, strength, reading the game | stays home: holds with the pivot, and a step tighter on the man on the ball than his line's told (he wins it, where the cover midfielder reads it); gives it simply |
| Attacking midfield *(v127)* | Playmaker *(v143: a central midfielder before, 33% of them)* | AM | CM | 50% *(v144; 40% in v143)* | 6 *(v182; 4.5)* | passing, vision, bend | plays it through, keeps the ball |
| | Trequartista *(v118: was the Creator)* | AM | CM, W, ST | 35% *(v144; 25% in v143, 40% before)* | 6.5 | dribbling, flair, control | a free role between their lines, drifting over to where the ball is; takes men on, the killer ball |
| | Shadow striker *(v118)* | AM | CM, ST | 15% *(v144; 35% in v143, 60% before)* | 7 *(v182; 5.5)* | finishing, composure, runs | runs beyond the striker into the box, always: a second forward from midfield |
| Wide midfield | Wide midfielder | WM | CM, FB | 40% *(v355; 45%)* | 7.5 *(v182; 6.5)* | stamina, crossing, tackling | up and down the flank all game; crosses, tracks back |
| | Wide playmaker *(v118)* | WM | W, AM *(v144; W before)* | 22% *(v355; 25%)* | 6.5 *(v182; 5.5)* | passing, vision, control | inside off the flank, to the ball, to make the play |
| | Defensive winger *(v355)* | WM | FB, W | 20% | 5.9 | stamina, tackling, reading the game | works the flank for his full-back: a step back, tracks his man all the way, gets forward when it's on |
| | Crosser *(v355)* | WM | W, FB | 18% | 4.9 | crossing, bend, passing | gets it out wide and whips it in early: the best delivery on the pitch, not much of a dribbler |
| Winger | Winger | W | WM | 32% *(v355; 40%)* | 7.5 *(v182; 8)* | pace, crossing, dribbling | takes it down the line to the byline and crosses |
| | Pacey winger *(v144)* | W | WM, ST | 18% *(v355; 20%)* | 9 | pace, acceleration | on their last man out wide and in behind them, past his man on the run; for now: in behind whatever the wide men are told, the keenest runner of the wingers |
| | Inverted winger *(v118)* | W | WM | 15% *(v144; 26% in v143, 22% before)* | 7 *(v182; 7.5)* | dribbling, bend, passing | narrower; cuts inside to curl it in or slide the pass through |
| | Wide forward *(v355)* | W | ST | 15% | 6 | pace, dribbling, finishing | a striker out wide: goes past his man toward goal to shoot, not to the byline; a keen runner in behind |
| | Raumdeuter *(v355)* | W | AM, ST | 10% | 5.8 | movement, finishing, composure | the space finder: drifts in off the flank into the gaps in the box and finishes; hardly dribbles |
| | Wide target man *(v355)* | W | ST, WM | 10% | 4.7 | strength, heading, holding it up | big and strong on the flank: wins the long ball out wide, holds it up, attacks the far post |
| Striker | Complete forward | ST | W | 20% *(v355; 25%)* | 6.5 | link play, passing, shooting | drops in to link, then gets in the box |
| | Poacher | ST | -- | 20% *(v355; 25%)* | 6 *(v182; 6.5)* | finishing, composure, movement | on the last man's shoulder: pins their line |
| | Advanced forward *(v355)* | ST | W | 16% | 6.8 | pace, acceleration, finishing | on the last man's shoulder and in behind all day: the keenest runner of anyone, and a good finisher |
| | Target man | ST | -- | 15% *(v355; 20%)* | 5 *(v182; 4.5)* | strength, heading, holding it up | back to goal, up and central: holds it up; hardly ever runs |
| | False nine *(v118)* | ST | AM *(v127; CM before)* | 9% *(v355; 10%)* | 7 *(v182; 6.5)* | passing, dribbling, vision | drops into midfield to make the play, always |
| | Power forward *(v355)* | ST | -- | 12% | 5.1 | strength, shot power, finishing | strong and quick together: bullies centre-backs, drives through them and hits it hard |
| | Second striker *(v355)* | ST | AM | 8% | 5 | link play, long shots, vision | plays off the front man, a step deeper: links the play, finds the pass, shoots from the edge of the box |
| Keeper *(v118)* | All-rounder | GK | -- | 40% *(v144; 30%)* | 6 *(v182; 6.5)* | a bit of everything | as every keeper was before v118 |
| | Shot-stopper | GK | -- | 35% | 4.5 *(v182; 5)* | reflexes, diving, handling | stays home: less far off his line at a man, sweeps less, comes for fewer crosses |
| | Sweeper keeper | GK | -- | 25% *(v144; 20%)* | 7.5 *(v182; 7)* | speed off his line, kicking, composure | stands higher (up to 4 m off his line with the ball far up the pitch), sweeps further out and sooner |

(Pace: the middle of a new career's men's speed stat, 1--10 -- a keeper's, his keeper speed. v182: measured again over three new careers, the men made from the master sheet's numbers (v183's) -- most a little under them, made to ratings in the 60s. v144: measured again, as men are made now -- see **Pace, the dearest of all**. The One-on-one keeper's gone: a keeper who was one is re-labelled as the keeper his keeping fits best, most of them sweeper keepers. v145: the Pressing forward too -- the striker his stats fit best, most of them complete forwards. v355: thirteen new styles, and the
Wide runner, the Trickster and the Speedster gone -- a man who was one is the style of his position his stats fit best, rated
by it, and a trickster keeps five skill stars as his ceiling. The new styles' pace is measured as men are made now, over three
new careers, where the rest of the column is older and higher: now a Pacey winger is 7.1, a Winger 5.8, a Poacher 5.1.)

**The habits.** Most lean the setting his line has a step one way or the other: a wing-back goes a step further up
than the full-backs are told (SUPPORT is PUSH UP to him), a defensive full-back a step back, a libero a step closer
to the play, a cover CB a step deeper, a box-to-box midfielder a step further forward (and into the box for a cross),
an anchor and a deep creator a step back (they hold with the pivot), a poacher and a speedster a step nearer their
line. Some have a setting of their own: a target man always
holds it up, a false nine always drops in, a shadow striker always goes in behind; an inverted winger and a wide
playmaker narrower, and a wide playmaker comes short for it. (A winger and a
wide runner play wide as their line's told, and go in at the back post with the ball near their box like anyone.) Without the ball: a stopper and a ball-winner go in
tighter (a step toward TACKLE), a cover CB and a deep creator a step off; where the line holds, a cover
CB picks up a runner (FOLLOW RUNNERS) and a stopper steps out to a man in front of him (PRESS UP); a ball-winner goes and gets it further up than the line of engagement. On
the ball his choices tilt: a winger, a wide runner and a wing-back fancy going down the line, an inverted winger
and a wide playmaker cutting in off it; a trickster takes his man on most of all, and does a skill
move keenest; a trequartista takes men on and plays the killer ball, a playmaker and a deep creator the ball
through (the deep creator long, from deep), a libero and a wide CB run with it, an inverted full-back passes and
doesn't cross, a poacher and a shadow striker shoot, a false nine makes it rather than finishes it; a stopper, an
anchor, a ball-winner and a defensive full-back keep it simple. Runs in behind come keenest from a speedster, a
pacey winger (v144) and a shadow striker, then a winger, a wide runner and a wing-back, and a poacher;
a wide playmaker less, a false nine and a target man hardly ever. The holder is an anchor or a deep
creator if there's one, a ball-winner next, never a shadow striker or a trequartista if anyone else will do.

**The types in each position (v143).** Three in each of the three middles: a holding midfielder the Anchor (40 of a
hundred, 55 before), the Deep creator (35, 45 before) and the new Cover midfielder (25); a central one the Box-to-box
(45, 40 before), the Ball-winner (30, 27 before) and the new Mezzala (25); an attacking one the Playmaker (40 -- he was a
central midfielder, 33 of them), the Shadow striker (35, 60 before) and the Trequartista (25, 40 before). The wingers
lose the Inside forward: the Trickster and the Winger are 37 each (30 before), the Inverted winger 26 (22). A career, a
kept exhibition side and the match squads re-label an Inside forward as the winger his stats fit best -- labelled, not
changed, so his rating doesn't move; over 300 made as v142 made them, 213 come out Inverted wingers, 81 Tricksters and
6 Wingers -- and a career's playmakers are attacking midfielders (at a central midfielder's spot, in a second
position). The exhibition clubs' men come from the same lists: a ball-winner or a box-to-box first in the middle, the
playmaker an attacking midfielder's, the cover midfielder and the mezzala among them, no Inside forward. The two new
types have their stats -- the cover midfielder the quicker holder (5.5 against the anchor's and the deep creator's 4.5)
who reads it, the mezzala a dribbler who arrives to finish -- and, for now, the habits of the type nearest them: the
cover midfielder the anchor's, the mezzala the box-to-box's. Their own (the gap he drops into; the half-space and the
channel) come when each type's play is gone through, one by one.

**The types in each position, again (v144).** A holding midfielder is a Ball-winner (40 -- a central midfielder's type
in v143), a Deep creator (35) or an Anchor (25); a central one the new Complete midfielder (40: a bit of everything,
no weak spot), a Box-to-box (25, his engine above all), a Cover midfielder (20 -- a holding midfielder's type in v143)
or a Mezzala (15); an attacking one a Playmaker (50), a Trequartista (35) or a Shadow striker (15). An inverted
full-back can go to central midfield now, and a wide playmaker to attacking midfield. The wingers are the Winger (40),
the Trickster (25), the new Pacey winger (20: all pace -- the quickest of them at 9, paid for in the rest) and the
Inverted winger (15). The strikers: the Complete forward 25, the Poacher 25, the Speedster 20, the Target man 20, the
False nine 10; no Pressing forward is made now (v145: and he's gone -- one who was is the striker his stats fit best: of 300 made as v144 made them, 174 come out complete forwards, 120 speedsters, 4 poachers and 2 false nines, his rating as it was; his habits went with him: pressing up whatever the forwards were told, going in a step tighter). The keepers: the All-rounder 40,
the Shot-stopper 35, the Sweeper keeper 25 -- the One-on-one keeper's gone, a keeper who was one re-labelled as the
keeper his keeping fits best (of 300 made as v143 made them, 251 come out sweeper keepers, 45 shot-stoppers, 4
all-rounders), his rating as it was. A career's ball-winners are holding midfielders now and its cover midfielders
central ones. The new types play, for now, as the nearest type does -- the pacey winger in behind whatever the wide
men are told, the complete midfielder as his line's told -- till each type's play is gone through.

**Keepers.** A keeper's archetype has his stats (a shot-stopper's reflexes, diving and handling; a sweeper keeper's
speed off his line, kicking and composure; v144: the one-on-one keeper, quick and a diver, is gone) and his habits in goal, measured
in a computer match: a sweeper keeper stood about 5 m off his line with the ball far up the pitch, the others about a
metre. An exhibition club's keepers have none: they keep as an All-rounder.

**Where they come from.** In a career a man's archetype is drawn for his position by how common each is. A squad's
positions are dealt so it can always field a side -- two or three centre-backs and a full-back or two, three in the
middle of midfield and a wide one, two or three strikers and a winger or two -- and so a computer club's shapes (with
the ball and without it) have the men they need: archetypes are choosier than positions were, and a squad drawn man by
man could be a position short and play a man out of it every week. A club topping its squad up signs the position
it's shortest of, and one buying a man buys one who can play where the man he's replacing did. The exhibition clubs'
squads have the new archetypes too, dealt by the spot each man plays in their shape.

**Positions, two to one to one (v127).** The middle of midfield is three positions again: a holding midfielder (DM), a
central one (CM) and an attacking one (AM) -- from v118 to v126 they were one, CM. A holding and an attacking
midfielder are each half as common as a central one. A man drawn on his own (a youngster, a free agent) is a wide
midfielder a quarter of the time and in the middle the rest, two CMs to each DM and each AM. A squad's middle three
are first a man for each DM, AM and CM spot its shapes have, then drawn so that across the world it comes out the same
-- most shapes have a CM's spot or two and few a DM's or an AM's, so what's left to draw is mostly DMs and AMs. In six
new careers' worlds the computer clubs had 0.52 DMs and 0.51 AMs to each CM, and every one of them had a man of his
own for each DM, AM and CM spot of its shapes. Your own squad is dealt for the 3-3-2 you start in. A career saved
before: a central midfielder's position is his archetype's -- an anchor or a deep creator is a DM, a shadow striker or
a trequartista an AM, the rest CMs (labels only: his stats are as they were). Skill stars: a trickster's ceiling is drawn from odds of its own, the best of anyone's (at the top level
one in seven has five), and a trequartista's and a shadow striker's from an attacking midfielder's; the other
wingers' are a little lower than before, so the world has about as many five-star men. A save from before v118: a
DM or AM is a CM, a Creator a Trequartista, and a keeper gets the archetype his keeping leans toward (about as often
as they come now) -- labels only: his stats are as they were. Players signed before styles existed are labelled with
the style their stats already fit, and keep their stats. A winger (WNG) is a forward and a wide midfielder (WM) a
midfielder: no midfielder is a winger.

## Layout

Everything lives in `index.html`:

| Lines | Contents |
| --- | --- |
| 13 | Embedded `Baskic8` pixel font (base64) |
| 14–601 | Styles |
| 603–870 | Markup — canvas, menus, exhibition setup, the labs, career hub, tuning panel |
| 871–10564 | Engine — sim, AI, clubs, the labs, rendering, career, UI |

Career saves and squads persist to `localStorage`; the feel dials persist through
`window.storage` when the host provides it.

## Sprites

`sprite-sheets/` has every sheet Football Classic draws, as `classic.html` carries them (the players, their heads and
the keepers, the stands and their supporters, the campus, the ball), the original First Touch sheets, and the references
the player sent (character sheets, the eight-direction angles, the Fulltime 9 and DS screens); its README says what each
is and how it's laid out.

`assets/sprites/player_sheet.png` is the player sheet: 32×32 cells, 4 columns (frames) by 40
rows (5 animations × 8 directions). Rows run animation-major, and directions follow the
engine's `snap8` order — `atan2` on screen in 45° steps from East, clockwise:

| Rows | Animation | Frames | In game |
| --- | --- | --- | --- |
| 0–7 | idle | 1 | stand |
| 8–15 | run | 4 | contact, passing, contact, passing — picked from stride phase; airborne players use passing |
| 16–23 | shoot | 2 | build-up while you hold `K`, then the shot after the strike |
| 24–31 | pass | 2 | backswing while you hold `J` / `L`, then the strike after any pass or cross |
| 32–39 | slide | 2 | the slide, then getting up |

Within each block the rows are E, SE, S, SW, W, NW, N, NE, and every cell's ground anchor
(between the feet) is at (16, 29). `player_sheet.json` has the same layout in machine-readable
form, with each frame's name and the palette ramps to swap for recolouring.
`player_sheet_green.png` / `player_sheet_red.png` are the in-game team kits, and
`player_sheet_preview.png` / `.gif` show every frame.

The sheet is generated, not hand-edited. `tools/sprites/make_player_sheet.py` poses a small 3D
skeleton per frame, cel-shades and outlines it, and tops it with hand-drawn pixel heads. To
change the art, edit the script and re-run it with `--embed` so `index.html` picks it up:

```sh
pip install numpy pillow                              # dev only
python3 tools/sprites/make_player_sheet.py --embed
python3 tools/sprites/make_keeper_sheet.py --embed    # the keepers' sheet (below)
```

`assets/sprites/keeper_sheet.png` is the keepers' sheet, made the same way by
`tools/sprites/make_keeper_sheet.py` (which reuses the player renderer): long sleeves and gloves,
and his top, socks, shorts and trim recoloured in the game — the top to the team's keeper colour
(one unlike either side's shirts), the shorts and trim dark. Same 32×32 cells and ground anchor:

| Rows | Animation | Frames | In game |
| --- | --- | --- | --- |
| 0–7 | ready | 1 | set, watching the ball |
| 8–15 | shuffle | 2 | side-stepping along his line, still facing the ball |
| 16–23 | run | 4 | going for a ball or a man |
| 24–31 | hold | 1 | the ball gathered into his chest (the ball itself isn't drawn meanwhile) |
| 32–39 | kick | 1 | just after he's sent it out, toward where it went |
| 40–43 | dive | 2 | the stretch, then down on the turf: up the screen and down it, facing E, then facing W |
| 44–45 | spread | 2 | going down big at a man (v78): going down, then spread -- one knee down, the other leg out, arms wide; the right knee down for the keeper facing E, mirrored for the one facing W |

A dive along the goal line runs toward or away from this camera, so the stretch goes forward as
well, climbing toward the top corner or dropping toward the bottom one, and reads at full length.
The head is bigger than the arms can reach past, so the gloves are painted in front of the face, as
a pixel artist would. The spread is drawn facing us whichever way he faces: side on, a man down on one knee
with his arms out reads as a man standing. `keeper_sheet.json` has the layout and `keeper_sheet_preview.png` every frame.

Football Classic (`classic.html`) takes the same art split into parts (a body sheet, every hairstyle's head, and
where the head sits in each cell) so each player can be put together and recoloured. Write them in with these (the
stands are two steps, the strips and then the supporters in them):

```sh
python3 tools/sprites/make_player_sheet.py --embed-classic
python3 tools/sprites/make_pitch_art.py --embed-classic     # the far side of the pitch, a strip a ground level (assets/sprites/pitch_far_1..5.png)
python3 tools/clips/make_stand_layers.py                     # ...and its supporters, at twice the strip's pixels
python3 tools/sprites/make_ball.py --embed-classic           # the ball: six 9x9 frames (assets/sprites/ball_preview.png)
```

`index.html` keeps the sheets it was last embedded with until it is re-embedded with `--embed`.

Two more steps put the artist's drawings (`assets/sprites/artist/`) in Football Classic, on top of those:

```sh
python3 tools/sprites/add_artist_moves.py --embed-classic   # the field men's run, walk, standing and five heads (v334, v380, v398)
python3 tools/sprites/make_keeper_moves.py --embed-classic  # the keepers (v394): KEEPER_ART and KEEPER_AT
```

`make_keeper_moves.py` draws the keepers from the artist's men: 156 drawings a head in `assets/sprites/keeper_moves_one.png`
to `_five.png`, where each is in `keeper_moves.json`, and all of the first head's in `keeper_moves_preview.png`. The run and
the walk are the artist's own cells with a glove put on each hand (`HANDS` says where, frame by frame), and the tool stops if any other
dot differs. The rest are put together a dot at a time, and it stops if an arm or a leg comes out longer than the artist's (`ARM`,
`LEG`). The old keepers' sheet above is `index.html`'s now.

### The campus

The career's campus (`assets/campus/`) is composed from tilesets the player supplied: the houses, offices, garden,
harbour, station and tree sets by **TerribleJared**, with **VeonTrainer** and **Ekat99**, and the shop set with
**HimuraKenshin2010**'s items. Thanks to them; they're credited in the game's Settings too. Nothing Pokémon-branded
from the sets is used: the hall's sign and ball and the clinic's balls are painted over (the hall's sign carries your
three letters and its ball becomes a plaque for your crest; the clinic's cross is red), the clubhouse's "PC" sign is
painted over with its own clapboard, the stone house's shop board reads SCOUTS and the log cabin's "Witch Hut" board is
cleared for your crest; no Poké Balls, Ball-Mart signs, creatures or creature planters appear. The stadium isn't in the
sets: it's drawn in their palette.

The campus comes in pieces, so the game can draw the one a club has:

- `campus_lawn.png`, a 64 by 64 tile of lawn, all over the 768 by 448 campus.
- `campus_inside.png`, the stadium's inside as far as it shows over its walls: the apron and the near half of the
  pitch.
- `campus_stadium_1.png` to `_5.png`, the stadium at each level from outside, the whole of it (768 by 232, its foot 222
  rows down): the campus shows the bottom of it along its top, the day's end all of it against the sky.
  `campus_lights_1.png` to `_5.png` are what's lit on each at night (floodlights, windows, the doors' lamps).
- `campus_sprites.png`, everything else: the four clubhouses (the garden set's shed, let go; the log cabin; the
  clapboard clubhouse; the hall), the four training pitches, the physio's clinic, the scouts' house, the academy, the
  plots, and the thirty decorations.

`CAMPUS_META` says where each goes, what a decoration mustn't be put down on (each piece's footprint), and where the
game writes on them: the ground's name, the club's crest and its three letters. `campus_start.png` is a new career's
campus, `campus_full.png` one with everything built and a few decorations out, and `campus_levels.png` the five
stadiums and the four clubhouses. The tilesets aren't in the repo, so rebuilding needs them:

```sh
python3 -I tools/campus/make_campus.py <tilesets dir> --embed-classic   # CAMPUS_ART and CAMPUS_META in classic.html
```

## Tests

`tests/` holds optional end-to-end tests that drive the real UI in headless Chromium —
creation through to the House, a played career match, a five-match season, the exhibition setup,
the labs, and Football Classic's manager career (a season a day at a time, promotion, the playoffs,
a played match), tactics, the shape with and without the ball, runs in behind, passing, the computer's through ball round their line, quick subs, an exhibition's sides and its tactics before kick-off, the first touch, the players' sprites,
the pitch, the kick-off and the advantage at the end of each half. They need
Playwright; the game itself stays dependency-free. See [tests/README.md](tests/README.md).
