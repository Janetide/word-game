// Game tuning constants for Word Sprout.
export const CONFIG = {
  startTime: 90, // seconds on the clock at the start
  timeBonus: 5, // seconds added per valid grow
  maxTime: 120, // clock never goes above this
  rackSize: 7, // tiles in the rack
  lives: 3, // wrong words cost one life
  hintCost: 15, // points a hint costs
  harvestBonusPerWord: 15, // bonus per word in the chain when harvesting
  // Combo: every comboStep grows in a row without a mistake raises the
  // points multiplier by one, up to maxMultiplier (×2 at 3 in a row, ×3 at 6).
  comboStep: 3,
  maxMultiplier: 3,
  // Bloom bonus: the first time a sprout's word reaches this length, bank
  // extra points (once per sprout).
  milestones: { 6: 25, 8: 50, 10: 100 },
  milestoneLabel: { 6: 'Blooming', 8: 'Full bloom', 10: 'Towering bloom' },
  // Bonus points for planting a rarer letter (on top of length * 10).
  letterBonus: {
    Q: 30, Z: 30, J: 25, X: 25, K: 15,
    F: 10, H: 10, V: 10, W: 10, Y: 10,
    B: 5, C: 5, D: 5, G: 5, M: 5, P: 5,
  },
};
