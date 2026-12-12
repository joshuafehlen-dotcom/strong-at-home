# Independent check of 3D exercise demos

A 3D woman demonstrates exercises in a home-workout app. Each exercise loops between key poses. Your job is an INDEPENDENT, skeptical check that every exercise in your group shows correct, trainer-approved form. Assume nothing is right until you have looked. You are checking someone else's work; do not trust their notes.

Working folder: 3d-source

## Inputs
- `formN.md`: research notes from fitness sources (ACE, NASM, Mayo Clinic, etc.): correct form, joint angles, mistakes to avoid. Ground truth.
- `movesN.txt`: exercise list (id | name | equipment | app cue). The demo must match the app cue's variation too.
- `src/moves-N.js`: the poses (read-only for you). `src/engine.js` header explains the angle conventions (read-only).
- Your own web search (WebSearch tool, mode "standard"), to confirm anything the research notes leave unclear, e.g. how popular workout apps and sites (ACE exercise library, Nike Training Club, Sweat, Peloton, Healthline, Verywell Fit) demonstrate the move.

## How to look
1. Start a server on YOUR port from the folder: `cd 3d-source && (python3 -m http.server PORT >/dev/null 2>&1 &)`
2. Render: `PORT=PORT node sheet.js vN/a.png "id1,id2" "0,.125,.25,.375,.5" 2 1400 ./src/moves-N.js` (time fractions of one loop; ping-pong moves: 0 = start, .5 = end key; `alt` moves: 0..0.5 first side, .5..1 mirrored side; `loop:'cycle'` with n keys: key i at i/n (doubled list for alt+cycle)). Use 2 exercises per sheet and Read the PNG. Write images only into `vN/`. One render at a time (each takes 20-60 s).
3. For each exercise check: correct start and end positions; joint angles vs the notes; planted parts really touching (feet, hands flat, knees, back) and not floating or sinking; spine neutral where it should be; knees track over toes; head/gaze natural; equipment held correctly (dumbbell grip, band path, step) and matching the app's equipment; the in-between frames move naturally (no limb passing through the body, no sudden jumps or sliding feet/hands); alternating moves actually alternate; the camera angle makes the teaching point visible; the tempo (`T` seconds per loop) feels right for the move.
4. Be specific. "Elbow too bent" is not enough; say which frame, which joint, by about how much, and what the correct pose is per the sources.

## Output
Write `vN/report.md` with one line per exercise: `id: PASS` or `id: FAIL - <specific problems and the correct form, with source>`. Use FAIL for anything a personal trainer would correct or a user would find wrong or odd-looking. Minor cosmetic notes can be `PASS (note: ...)`. Kill your server at the end (`pkill -f "http.server PORT"`). Reply with the report contents.
