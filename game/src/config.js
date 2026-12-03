// Game tuning constants for Word Sprout.
export const CONFIG = {
  startTime: 90, // seconds on the clock at the start
  timeBonus: 5, // seconds added per valid grow
  maxTime: 120, // clock never goes above this
  rackSize: 7, // tiles in the rack
  lives: 3, // wrong words cost one life
  hintCost: 15, // points a hint costs
  harvestBonusPerWord: 15, // bonus per word in the chain when harvesting
  // Bonus points for planting a rarer letter (on top of length * 10).
  letterBonus: {
    Q: 30, Z: 30, J: 25, X: 25, K: 15,
    F: 10, H: 10, V: 10, W: 10, Y: 10,
    B: 5, C: 5, D: 5, G: 5, M: 5, P: 5,
  },
};
