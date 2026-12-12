# Self-intersection check of the 68 exercise demos

**Re-run (one command per move file, server on port 8790 from the 3d folder):**
```
cd 3d-source && (python3 -m http.server 8790 >/dev/null 2>&1 &)
export NODE_PATH=/opt/node22/lib/node_modules
node coll/check.js 1            # all moves in src/moves-1.js   (also 2, 3)
node coll/check.js 3 gs,cr      # only some ids
node coll/check.js 2 --reuse    # re-summarise the last raw run (e.g. after changing thresholds), no browser
```
A run takes about 1-3 minutes per file. It prints a per-move summary (FLAG or clean, each offending pair with max depth, loop fraction, nearest key, and the flagged frame ranges). Raw per-frame data goes to `coll/raw-moves-N.json` and the summary to `coll/sum-moves-N.json`.
Close-up renders: `node coll/shot.js out.png "id@frac@yaw@el@dist@x,y,z@1;..." 4 1600 ../src/moves-N.js` (free camera aimed at the hit point; `@1` draws a green marker at it, visible through the body). `coll/vplan.py N ids` prints shot cells for the flagged hits.

## Method
- `coll/check.html` loads the real engine and woman-hq.glb (56,579 vertices). It does not edit any move or engine file. Each vertex goes into a region by its dominant skin bone: head (+neck), chest/abdomen (Spine02/Spine01/Spine/shoulders), pelvis/glutes (Hips), L/R upper arm, forearm, hand, thigh, shin, foot (+toe).
- Sampling: at least 160 frames per loop, or one frame per 0.02 s for long loops, whichever is more. It also samples every key time (+2 ms), including via-key crossings. The loop length is T for ping-pong and cycle moves and 2T for alt ping-pong moves. alt+cycle moves are T (keys then mirrored keys).
- Each frame, all vertices are skinned on the CPU (positions and normals) and put into a 2.5 cm grid.
- Pairs checked: every non-adjacent region pair. Adjacent pairs are skipped: head-chest, chest-pelvis, chest-upper arm, pelvis-thigh, upper arm-forearm, forearm-hand, thigh-shin, shin-foot. So calf-on-thigh at deep knee flexion and the hip crease are never counted.
- Depth test: for each vertex of region A inside region B's bounding box, the checker takes the 4 nearest B surface vertices (search up to 12.5 cm). Inside depth = mean of (v - p)·n_v, capped at the distance to the nearest vertex. Positive means p lies behind B's skin.
- Thresholds (in `check.js`, easy to change):
  - Flag when depth is more than **2.5 cm** for soft-on-soft pairs (chest, pelvis, upper arms, thighs, shins), or more than **2.0 cm** when a hand, forearm, foot or head is involved, AND at least 3 sampled vertices sit more than 1 cm deep.
  - Dumbbells are analytic cylinders with the engine's dimensions. Flag any body vertex more than **1.5 cm** inside one, ignoring the hand(s) that hold it (for db:'both'/'l'/'r', the nearest hand; for chest/hang/hand2/chestlevel, both hands).
- Calibration (`coll/calib.js`):
  - These poses come out clean: hand on hip, goblet hold, knees tucked to chest (1.5 cm max), and chin to chest.
  - Thighs squeezed together reach 2.2-2.4 cm, below the soft threshold.
  - **The engine's zero pose itself clips:** arms hanging straight (ls 0) puts both hands about 6 cm into the back/side of the thighs (`coll/c_rest2.png`, fingers stick out of the thigh). This is why so many standing moves show "hand into thigh".
- Every flagged move was then rendered at its worst frame (images below) and judged by eye. Hits that look like normal contact are listed separately and are not counted as offenders.

Key naming: "key i" is the index in the move's `keys` array. "mirror(key i)" is the mirrored copy in alt moves. "via" marks a pass-through key. "at key" means the key pose (or its hold). "between A and B (x%)" is the transition.

## Offenders (visually confirmed)
Depths are the checker's maximum over the loop. Fractions are of the full loop.

### Hands/forearms buried in the thighs or hips (arms hanging at or near 0)
| move | file | parts | worst frac / nearest key | flagged range | max | image |
|---|---|---|---|---|---|---|
| bs | moves-1 | both hands into the back of the thighs (+ forearms 3.4) | 0.15, key 0 to key 1 (5%), i.e. the top/start of the descent | 0-0.19, 0.90-1 (whole standing phase) | 7.0 cm | coll/v1a.png, coll/v_thigh1.png |
| bsq | moves-1 | same as bs (same arm pose) | 0.15, key 0 to key 1 (5%) | 0-0.19, 0.90-1 | 7.0 cm | coll/v1g.png |
| hk | moves-1 | L hand into L hip/thigh (R mirrored) | 0.806, mirror(key 1) to key 0 (9%); R at 0.313 | 0.68-0.83, 0.16-0.34 | 6.6 cm | coll/v1a.png, coll/v1g.png |
| sk | moves-1 | L hand into the top of the raised L thigh | 0.456, key 11 via to key 12 (57%) | 0.40-0.63 | 6.5 cm | coll/v1e.png |
| jj | moves-1 | L/R fists sunk into the outer thighs | 0.0, key 0 | 0-0.04, 0.98-1 | 4.3 cm | coll/v1d.png |
| sj | moves-1 | same start pose as jj | 0.0 / 0.5, key 0 and mirror(key 0) | 0-0.02, 0.49-0.52 | 4.3 cm | (same pose as jj, coll/v1d.png) |
| mh | moves-1 | R fingers into the R hip crease as the knee rises (L mirrored) | 0.25, at key 1; L at 0.75 mirror(key 1) | 0.22-0.31, 0.73-0.80 | 4.4 cm | coll/v1d.png |
| sld | moves-1 | L forearm through the L hip/glute; R forearm into R thigh (start); L hand+fingers into the knee/shin at the bottom | 0.976 at key 0; hand 0.418-0.618 at key 1 | 0-0.22, 0.87-1; 0.35-0.74 | 5.8 cm | coll/v1e.png, coll/v1b.png |
| rd | moves-1 | fingers into the front of the knees at the bottom; forearms into the hip at the top. **The two dumbbells pass through each other and through the opposite hand** (dumbbell 0 into R hand 3.1 cm, dumbbell 1 into L hand 3.2 cm, the whole loop) | 0.394, key 0 to key 1 (84%); top at key 0 | 0.32-0.78; 0-0.21, 0.88-1 | 5.5 cm | coll/v1c.png, coll/v1f.png, coll/v_thigh1.png |
| hgb | moves-1 | hands (on the hip dumbbell) and forearms buried in the hips/thighs. Dumbbell 3.2 cm into both thighs at the bottom | 0.788 at key 3 via; R 0.264 key 1 via to key 2 | whole loop | 7.5 cm | coll/v1g.png, coll/v1c.png |
| ham | moves-3 | hands buried in the thighs (only the dumbbell shows). Dumbbells 3.3 cm into the thighs | 0.169, key 0 to key 1 (9%); 0.956 at key 0 | 0-0.21, 0.88-1 | 7.0 cm | coll/v3b.png |
| cfr | moves-3 | hands buried in the thighs. Dumbbells 3.0-3.2 cm into the thighs | 0.288, key 0 to key 1 (47%) | whole loop | 6.9 cm | coll/v3b.png |
| bss | moves-3 | R hand into R thigh; dumbbell handle and inner head through the side of the thigh (3.2 cm) | 0.362, key 0 to key 1 (75%) | whole loop | 7.3 cm | coll/v3a.png |
| qs | moves-3 | hands into the thighs at the start (6.6); hand gripping the foot sinks 4 cm into the foot/ankle | 0.2 at key 0; foot at 0.475, key 1 | 0-0.33, 0.85-1; 0.44-0.74 | 6.6 cm | coll/v3b.png |
| lw | moves-2 | hands on the hips: fingers sunk into the pelvis and thighs (much deeper than the calibrated hand-on-hip pose) | 0.492 at key 8; 0.122 at key 2 | whole loop | 6.9 cm | coll/v2a.png |
| ht | moves-3 | hands holding the hip dumbbell sink into the pelvis and both thighs (forearms 4.9) | 0.45, key 0 to key 1 (96%), i.e. the top; 0.325 mid-rise | whole loop | 7.0 cm | coll/v3a.png |
| ur | moves-3 | L fingers into the abdomen at the top (R 3.1); hands into the hips on the way. Dumbbells 3.2 cm into the thighs at the bottom | 0.5 at key 2 (top); 0.276, key 1 via to key 2 | 0.37-0.65 | 5.7 cm | coll/v3b.png |
| spl | moves-1 | R hand + dumbbell inner head into the R/L thigh side | 0.202 at key 2 via; dumbbell 0.08, key 0 to key 1 via | whole loop | 3.7 cm (db 2.5) | coll/v1e.png |
| su | moves-1 | L hand and dumbbell inner head into the side of the thigh | 0.0 at key 0; dumbbell 0.414 at key 11 via | whole loop | 3.9 cm (db 2.2) | coll/v1e.png |
| rl | moves-1 | hand + dumbbell inner head against/into the side of the thigh | 0.649, mirror(key 4) to mirror(key 5 via) (88%); dumbbell 0.067, key 3 via to key 4 | most of the loop | 4.4 cm (db 2.5) | coll/v1d.png |

### Arms through the torso or head
| move | file | parts | worst frac / nearest key | range | max | image |
|---|---|---|---|---|---|---|
| gs | moves-1 | both forearms/elbows through the sides of the rib cage (they come out of the torso); dumbbell 3.2 cm into the chest | 0.137 at key 0; L 0.169 | whole loop | 7.1 cm | coll/v1a.png, coll/v1f.png |
| cr | moves-3 | same goblet-hold arms: forearms through the rib cage; dumbbell 1.8 cm into the chest | 0.0 at key 0 | whole loop | 5.1 cm | coll/v3a.png |
| st | moves-3 | the tapping R hand and forearm go through the chest/breast and the L upper arm instead of landing on top of the shoulder (L mirrored) | 0.25-0.318 at key 1; L 0.714-0.75 mirror(key 1) | 0.19-0.36, 0.68-0.86 | 6.8 cm | coll/v3c.png |
| rt | moves-3 | the twisting hand/forearm passes through the opposite knee/thigh (L and R hands 6.3), and the forearm through the abdomen (4.5). Dumbbell 3.3 cm into the thighs and 3.2 cm into the forearms | 0.40, key 1 to key 0 (52%); 0.903 mirrored; abdomen 0.75 at mirror(key 1), 0.316 at key 1 | 0.13-0.41, 0.63-0.92 | 6.3 cm | coll/v3a.png |
| ok | moves-2 | **dumbbell through the back of the head/bun on the way down** (3.3 cm); forearms into the back/sides of the head at the top (4.8) | dumbbell 0.875, key 1 to key 0 (79%) and 0.19-0.26; forearm 0.0 at key 0 | 0-0.26, 0.83-1 | 4.8 cm | coll/v2b.png, coll/v2a.png |
| cru | moves-3 | hands behind the head: fingers buried in the skull behind the ears | 0.237, key 0 to key 1 (29%) | whole loop | 7.4 cm | coll/v3b.png |
| bcy | moves-3 | same hands-behind-head clip | 0.621, key 0 to mirror(key 1) (30%) | whole loop | 7.6 cm | coll/v3b.png |

### Legs through the torso
| move | file | parts | worst frac / nearest key | range | max | image |
|---|---|---|---|---|---|---|
| ws | moves-1 | **the front knee/thigh goes through the chest/breast** in the lunge and rotation; the chest passes into the R shin; the upper arm goes through the thigh (4.4); the shin through the upper arm (3.3) | 0.556, mirror(key 4 via) to mirror(key 5 via); 0.056, key 4 via to key 5 via; 0.295, key 10 via to key 11 (74%); 0.396 at key 13 via | 0.04-0.46, 0.54-0.96 | 6.1 cm | coll/v_thigh1.png |
| iw | moves-1 | forward fold: chest/bra sinks into the front of the thighs (also hands into the thighs 6.6 at the standing start, key 0) | 0.094, key 4 to key 5 via (7%) | 0.07-0.29, 0.71-0.93 | 5.6 cm | coll/v_thigh1.png, coll/v1c.png |
| bp | moves-3 | squat before the jump-back: chest into the thighs (4.8). Hands into the thighs while standing (7.0, key 0) | 0.314 at key 1; 0.086 at key 0 | 0.25-0.38, 0.68-0.81 | 7.0 cm | coll/v3a.png |

## Flagged by the checker but judged acceptable on the image (not offenders)
- sus: R forearm 4.2 cm into the thigh/abdomen at key 0, and the hanging dumbbell 2.2 cm into the thighs. The forearms rest across the belly and look like normal contact (coll/v1c.png, coll/v_thigh1.png).
- sar: L thigh 5.2 cm into the abdomen at key 0 (hip crease fold) and the L hand on the knee (5.7). The hand reads as resting on the knee (coll/v2a.png).
- br, tkb, bd: thigh 2.6-2.9 cm into the abdomen (hip crease in a hinge). tkb hand/thigh 2.2 cm. bc dumbbell 2.5 cm against the thigh at the bottom (coll/v2a.png).
- cp (child's pose, key 1, 4.4 cm) and hs (key 1, 4.8 cm): thighs into the abdomen. The chest rests on the thighs, as expected for the pose (coll/v3b.png).
- spk: L hand/forearm resting on the hip while side-lying (5.6), feet stacked (2.1). It looks like a hand on the hip (coll/v3c.png).
- skt (forearm across the torso 3.5, thigh/abdomen 3.0, thighs 2.8), sqj (hands at the thighs 3.9, hip crease 2.7), cr thighs crossing in the curtsy (3.1): close contact, no visible pass-through (coll/v3a.png).

## Clean moves (nothing above threshold)
- moves-1: ac, stt, gb, bgb, dk, bdk
- moves-2: fp, pu, kp, ipu, bro, sp, ap, lr, blr, fr, bbc, bpa, dbg, pl, mc, th (plus br, sar, bc, tkb, bd above: acceptable)
- moves-3: lgr, fl, rr, blp, pr (plus cp, hs, spk, skt, sqj above: acceptable)

## Notes for fixing
- Most hand-into-thigh offenders share one cause: with ls ≈ 0 the hands sit about 6 cm inside the thighs (the engine's zero pose does this). About 6-10° of shoulder abduction (and/or a little flexion) at the standing keys should clear them. Re-run `node coll/check.js N ids` after a fix. For the dumbbell moves (ham, cfr, bss, spl, su, rl, ur), the dumbbell's inner head also needs about 3 cm more clearance from the thigh.
- rd: the dumbbells touch each other in front of the knees. Widen the grip, or rotate the dumbbells.
- The checker does not test dumbbell-vs-dumbbell, the band, or the floor/step.
