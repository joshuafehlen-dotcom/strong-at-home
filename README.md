# strong-at-home
## Checks
- `node checks/amounts.js` checks the amount shown for every move in every workout (both lengths, all 8 weeks, every swap option, warm-up and cool-down). Run it after changing workouts, moves or swaps. It fails if a plank shows reps instead of seconds, a one-sided move is missing "/ side", or an amount doesn't make sense.
- Raise `APPV` in `index.html` with every change that ships. Phones load the new version by themselves when that number goes up.
