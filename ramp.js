// After the campaign, play an early favorite, then five new rounds between
// replays. Only a new round advances the record. Difficulty is visit-local.
export function tour(levels, starters, random = Math.random) {
  let next, rounds, rank;
  return {
    open(best = 0) {
      next = best + 1;
      rounds = 0;
      rank = best < levels.length ? 12 : 2;
      return best < levels.length ? next : starters[Math.floor(random() * starters.length)];
    },
    won(level) {
      next = Math.max(next, level + 1);
      if (next <= levels.length) return next;
      rank = Math.min(12, rank + 3);
      if (++rounds % 6 === 0) return 1 + Math.floor(random() * levels.length);
      return next;
    },
    retry() { rank = Math.max(2, rank - 3); },
    get rank() { return rank; },
  };
}
