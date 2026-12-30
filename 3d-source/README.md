# 3D demo source

Source and tools for the realistic 3D demo woman. The app itself only loads three files from the repo root: `fig3d.js` (the built bundle), `woman.glb` (the model) and `look-mask.png` (the outfit and hair colour mask). Nothing in this folder is loaded by the app.

## Rebuild the bundle
```
cd 3d-source && npm install && bash build.sh
cp dist/fig3d.js ../fig3d.js
```
Then bump `fig3d.js?v=N` in `../index.html` so phones fetch the new copy (currently v=8).

## Files
- `src/engine.js`: the pose engine. The comment block at the top explains the pose angles. Per-key timing: `via` keys are passed through without a stop; motion in a via run is shared out by world-space distance, and each joint follows a monotone cubic; `w` sets a run's length; `hold` sets the pause at a key.
- `src/moves-1.js` to `moves-9.js`: the 105 moves, posed joint by joint (moves-4/5/6 added December 2026: compound moves, lower body, upper body and core; moves-7/8/9 added late December 2026: more lower body, upper body, and core and cardio). `src/moves.js` lists the files. `src/main.js` wires them up and sets the look (brown hair `#5c4232`, black top and shorts `#1c1b1f`).
- `src/look.js`: recolours hair, top and shorts in the shader using the mask (R = hair, G = top, B = shorts).
- `AUTHORING.md`: the posing guide (angles, move fields, how to check your work).
- `form1.md` to `form9.md` and `moves1-9.txt`: the trainer-sourced form research for every move. This is the ground truth for the poses. `brief.md` is the research brief.
- `sheet.js` and `sheet.html`: render contact sheets of moves. Serve this folder with `python3 -m http.server PORT`, then `PORT=PORT node sheet.js out.png "id1,id2" "0,.25,.5" 3 1500 ./src/moves-N.js`.
- `woman-hq.glb`: the model the tools load. `woman-look.glb`, which the `skin/` scripts use, is the same file as `../woman.glb`; copy it here as `woman-look.glb` before running them.
- `coll/grip.js`: checks that dumbbells sit in the hands, not through them. It reports how deep the hand sits inside the iron heads for every dumbbell move (aim for 0.5 cm or less). Run `PORT=PORT node coll/grip.js ../src/moves-N.js [ids] [--shots out.png]`; `--shots` renders close-ups at the worst frame, and `AT=0,.5` renders chosen moments instead.
- `coll/gripopt.js` searches the best `dbOff` (where the dumbbell sits relative to the hands) for two-handed holds. `coll/palmsolve.js` and `coll/handsolve.js` solve a key's arm angles so both palms meet on one dumbbell, or land on chosen spots on it.
- Two-handed holds (`db: 'chest' | 'chestlevel' | 'hang' | 'hand2'`) are placed from the palm centres; `dbOff: [along, forward]` in metres nudges them. The hip hold (`db: 'hips'`) rests on the hips, and `dbGrip: 1` instead puts it under the palms.
- Bobble-head faces: `render(canvas, id, t, { face: { img, chin } })` shrinks her neck and head away and draws a cut-out photo as a flat card that faces the camera, turned the way her head points, with its chin (a fraction of the picture's height from the bottom) on her shoulders. The app keeps the family photos encrypted in `faces.enc.json`.
- `coll/`: the self-intersection checker. It finds body parts passing through the body. Run `node coll/check.js N [ids]` with the server on port 8790, or set `PORT`. `report.md` explains the thresholds.
- `speed/`: the motion-smoothness tools. `speed.js` plus `ana2.mjs` flag one-frame speed jumps over 20%; `probe2.js` measures skin clearance (hands and feet off the floor).
- `skin/`: the outfit mask pipeline. `tri.py` labels triangles; `smooth.py` writes `mask_smooth.png`, which is copied to `../look-mask.png`. `dumpw.mjs` dumps arm skin weights.

## Status (December 2026)
- All 105 moves pass the self-intersection check. Remaining contact is normal (the hip crease in a hinge, thighs touching).
- Known small items:
  - Mild speed changes in the world's greatest stretch, the inchworm and the step-ups.
  - The upright row stops at lower-chest height so the dumbbell clears the chest.
  - The hands are open (the model has no finger bones).
  - Floor to press holds the dumbbell upright by its lower end at the chest (a limit of the `hand2` hold).
  - Lateral lunge: the straight leg's foot tips slightly onto its inner edge (no ankle roll in the model).
  - Side step-up to knee drive: a tiny vertical hitch as her weight moves onto the step.
- Every tool takes `PORT=...` to use a different server port.
