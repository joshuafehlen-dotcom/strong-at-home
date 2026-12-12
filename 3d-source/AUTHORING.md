# Posing guide: realistic 3D exercise demos

You are setting the poses for a 3D woman (a realistic rigged model) who demonstrates exercises in a workout app. Each exercise loops smoothly between key poses. The goal is 100% correct, trainer-approved form that matches the research notes exactly. Take your time and check every exercise visually.

Working folder: 3d-source (all paths below are relative to it).

## Files
- `src/engine.js`: the pose engine. Read the comment block at the top of it. DO NOT EDIT IT. If you need an engine feature you don't have, finish what you can and list the request in your final reply.
- `formN.md`: the research notes for your exercises (correct form, joint angles, best camera view, mistakes to avoid). This is your ground truth.
- `movesN.txt`: your exercise list (id | name | equipment | app cue).
- Your output: `src/moves-N.js` (N = your group number). Only write this file and files inside `out-N/`.

## Output file format (`src/moves-N.js`)
```js
export const NAMES = { gs: 'Goblet squat', ... };          // every id in your list
export const ORDER = Object.keys(NAMES);
export const SPEC = {};
export default function (E) {
  const d = (id, s) => { SPEC[id] = s; E.define(id, s); };
  d('gs', { view: -70, db: 'chest', keys: [ {...poseA}, {...poseB} ] });
  ...
}
```

## Pose angles (degrees; everything 0 = standing tall, arms hanging by the sides, palms facing the thighs)
- `b:[pitch,yaw,roll]` whole body. pitch + tips the whole body forward (90 = face down horizontal, e.g. plank; -90 = lying on her back). yaw turns her. roll tips her sideways (for side plank / side-lying: roll ±90).
- `s:[flex,side,twist]` spine, spread over 3 vertebra bones. flex + = rounds/bends forward (crunch), - = arches back. side + = bends toward HER left. twist + = turns chest toward HER left.
- `n:[flex,turn]` neck+head. flex + = chin down. Use it to keep the gaze natural (e.g. neutral spine in a plank = n about 0 to -10, she looks at the floor).
- `lh`/`rh:[flex,abd,rot]` hips. flex + = thigh forward/up (90 = thigh horizontal when standing), - = thigh behind (extension). abd + = out to the side. rot + = knee/toes turn OUT.
- `lk`/`rk` knee flexion (0 straight, 90 = right angle). Always positive.
- `lf`/`rf` ankle. + = point the toes (plantar flex), - = pull toes up toward shin (dorsiflex). NOTE: in a squat the shin leans forward; that is expressed by hip/knee/body angles plus a negative ankle (e.g. -20 to -30) so the foot stays flat.
- `ls`/`rs:[flex,abd,rot]` shoulders, relative to the CHEST. flex + = arm forward/up (90 = horizontal forward, 180 = overhead), - = arm behind. abd + = out to the side (90 = T). rot - = external rotation (goalpost / shoulder-press start = abd 85, rot -90, elbow 90).
- `le`/`re` elbow flexion (forearm bends toward the front of the upper arm).
- `lw`/`rw` forearm twist: + turns the palm forward/up (supinated: biceps curl lw:90), - pronates. 0 = neutral (palms facing in, hammer grip).
- `y` extra height above the floor in metres (only for jumps, or to stand ON the step: set y to the step height for poses where her support is on the step).
All angles are relative to the parent: legs/hips relative to the pelvis (`b`), arms relative to the chest (`b` + `s`), head relative to the chest. So for a bent-over row: b pitch 45 tips her forward, then hips flex ~45-50 to bring the thighs back to near vertical relative to the floor, etc. Think: world angle of a thigh = body pitch - hip flex (for standing poses). Example verified squat bottom: `{b:[35,0,0], lh:[95,15,15], rh:[95,15,15], lk:100, rk:100, lf:-20, rf:-20}`.
Her LEFT is +x. `mirror` handles the other side automatically for alternating moves.

## Move spec fields
- `keys:[A,B,...]` key poses. Default `loop` ping-pongs A->B->A. `loop:'cycle'` plays A->B->C->...->A (use for burpee, inchworm, thruster, step-ups etc.).
- `alt:true` alternating sides: plays A->B->A->mirror(B) (or with cycle: keys then mirrored keys). Use when the exercise alternates (reverse lunge, dead bug, bicycle, mountain climbers...). Author key B for one side.
- `T` seconds for A->B->A (default 2.6). Fast cardio ~1.0-1.4, slow strength 2.8-3.4. `hold` fraction of each segment held still (default .18).
- `view` camera yaw in degrees: 0 = camera in front of her, 90 = camera on her LEFT side (she faces screen left), -90 = on her RIGHT side (she faces screen right). Prefer slight three-quarter angles that look natural and 3D but still show the key teaching point, e.g. -70 / -110 for "side" moves, ±25 for "front" moves. Use the research's "Best camera view". `el` camera elevation degrees (default 6; floor moves often look better at 12-20). `zoom` <1 zooms in, >1 out.
- `anchor` what stays planted: 'feet' (default, midpoint of feet), 'lf', 'rf', 'hands', 'hips', 'knees', 'head'. The engine keeps that point fixed horizontally between frames and drops the whole body so the lowest point touches the floor. Pick the true planted point (e.g. 'hands' for push-ups would let feet slide; better 'feet' if toes are planted... choose what's planted in BOTH keys; for a push-up both are planted: choose 'feet' and make sure hands line up).
- `mat:1` shows a yoga mat (use for all floor exercises). `matYaw` degrees to rotate the mat (mat is long along the z axis by default; if she lies along x, use 90).
- `db`: 'both' (a dumbbell in each hand), 'l' / 'r' (one hand), 'chest' (one dumbbell held vertically between both hands at the chest: goblet squat, also usable for russian twist), 'hips' (dumbbell lying across the hips: hip thrust, weighted bridge), 'hand2' (one dumbbell held overhead by both hands: overhead triceps, pullover).
- `band`: 'knees' (mini loop above the knees), 'hands' (band between the hands: pull-apart), 'feet' (band from each hand down to the foot on the same side: stand on band; also seated row).
- `step:[fwd,w,h,d,side]` an aerobic step box (metres): centre `fwd` in front of the anchor point (negative = behind), width w (left-right), height h (use 0.2), depth d (front-back), `side` sideways offset. Use with `y` on poses where she stands on it.
- `thumb` which key index is shown on still thumbnails (default 1).

## How to check your work (do this for EVERY exercise, more than once)
1. Start your own web server on YOUR port (given in your task) from this folder in the background: `cd 3d-source && (python3 -m http.server PORT >/dev/null 2>&1 &)`.
2. Render a contact sheet: `PORT=PORT node sheet.js out-N/sheet-a.png "id1,id2,id3" "0,.25,.5" 3 1500 ./src/moves-N.js`
   - argument 3 is time fractions: for ping-pong moves 0 = key A, .5 = key B, .25 = halfway. For `alt` moves the loop is twice as long (0=A, .25=B, .5=A, .75=mirrored B). For `cycle` moves with n keys, key i is at i/n.
   - Keep sheets to about 3-6 exercises so the image is readable. Use `Read` on the PNG to look at it. Use larger width / fewer columns to inspect details.
3. Compare each frame against the research notes: joint angles, which parts are planted, spine neutral, knees over toes, head position, grip/dumbbell placement, nothing floating or sinking through the floor/mat, hands actually on the floor/step/knee when they should be, feet flat when they should be, she is on the mat for floor moves, camera shows the teaching point, the mid frame (.25) moves naturally (no limb passing through the body).
4. Fix and re-render until every frame is right. Then render a final sheet of all your exercises (in batches) and inspect again.
5. Kill your server at the end: `pkill -f "http.server PORT"`.

Rendering a sheet takes ~20-60 s (software WebGL). Run one render at a time.

## Final reply
Reply with: the output file path; for each exercise one line (id: OK, or what is still imperfect); any engine feature requests; any exercise whose app cue should change (short suggested wording).

## Per-key timing (new)
Any key may carry these extra fields (they are ignored by the pose itself):
- `via: 1` — the motion passes through this key without stopping. One smooth ease runs across the whole stretch from the previous stop key to the next stop key. Use it for solved in-between keys (a mid squat, a mid bridge, roll-down steps) so the motion doesn't stall at them.
- `hold: 0.5` — pause fraction at this key (overrides the move's `hold` for the stretch leaving this key). For a top squeeze-hold, put `hold` on the top key.
- `w: 2` — relative length of the segment leaving this key (default 1). Lets one segment take longer than another (e.g. slow lowering) without filler keys.
Moves with no `via`/`w`/per-key `hold` play exactly as before.

## Via runs (engine update)
Inside a run of via keys (stop key, then via keys, then stop key), motion is shared out by how far the body actually travels in world space between keys. Each joint follows a monotone cubic through the via keys, so speed doesn't kink at them. A `w` on a via key only adds to the run's total time. The run's total `w` and its first key's `hold` set its timing.
