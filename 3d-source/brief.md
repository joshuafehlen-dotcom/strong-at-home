# Exercise form research brief

We are building a home-workout app for a woman. Each exercise is demonstrated by an animated, realistic 3D woman that loops between a START position and an END position (sometimes a MIDDLE position too). The animation must show correct, safe form exactly as a qualified trainer would teach it. Your job is to establish the correct form for each exercise in your list, confirmed by reputable sources, so the poses can be set joint by joint.

## How to research
- Use the WebSearch tool (mode "standard"; use "extended" only if standard results are thin or conflicting). Direct page fetches are blocked in this environment, so rely on search results.
- Confirm each exercise with at least two reputable sources, for example: ACE Fitness exercise library, NASM, ACSM, Mayo Clinic, Cleveland Clinic, Healthline/Verywell Fit (trainer-reviewed), ExRx.net, Nike Training Club, Sweat, MOVES app, Peloton, Women's Health / Self (trainer-quoted).
- If sources disagree, give the most common, beginner-safe version and note the disagreement.
- The app's own cue (given after "app cue:") shows the intended variation. Keep that variation (e.g. "Banded squat" = band above knees). If the app cue itself is wrong or unsafe, say so.

## What to write for each exercise
Write a block like this (plain text, one block per exercise, in the same order as your list):

```
### <id> | <name>
Equipment & placement: <where each dumbbell/band/step is; grip (overhand/neutral/underhand), e.g. "one dumbbell held vertically at chest by the top head, both hands cupped">
Best camera view: <side | front | three-quarter> and why
Body orientation: <standing | lying on back | face-down plank | all fours | seated | kneeling | side-lying | on step ...>
START: <full description of every body part: feet width and direction, knees, hips, trunk angle from vertical, head/gaze, shoulders, elbows, wrists, where hands/weights are>
MIDDLE (only if the movement needs it to look right, e.g. burpee, inchworm, thruster): <...>
END: <same detail as START>
Key joint angles (approximate degrees, at START -> END): trunk lean from vertical, hip flexion, knee flexion, ankle, shoulder flexion/abduction, elbow flexion. Give numbers.
Moving vs still: <which parts move, which stay planted/still (e.g. "feet stay planted", "upper arms stay pinned to sides")>
Alternating/one side: <does it alternate sides each rep, or one side for a set? Which side should be shown>
Tempo: <e.g. 2 s down, 1 s up; holds>
Common mistakes to AVOID showing: <list>
Sources: <2+ URLs from the search results>
```

Be concrete and numeric: these descriptions will be turned directly into joint angles. Do not invent sources; only cite URLs that appeared in your search results.

## Output
Write all blocks to the output file named in your task using the Write tool, then reply with just: the file path, how many exercises are covered, and any exercises where the app's cue or variation looks wrong or unsafe.
