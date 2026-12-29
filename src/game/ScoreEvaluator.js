/**
 * Balanced 1-3 star evaluation and score breakdown.
 */
export function evaluateLevelScore({
  elapsedTime = 60,
  parTime = 60,
  shotsFired = 1,
  shotsHit = 1,
  snaps = 0,
  crystalsCollected = 0,
  totalCrystals = 3,
} = {}) {
  const accuracyRatio = shotsFired > 0 ? Math.min(1, shotsHit / shotsFired) : 1;
  const accuracy = Math.round(accuracyRatio * 300);

  const efficiency = Math.max(0, Math.round((1 - Math.max(0, shotsFired - 3) * 0.08) * 250));
  const noSnap = snaps === 0 ? 250 : 0;

  const speedRatio = parTime > 0 ? Math.max(0, Math.min(1.5, parTime / Math.max(1, elapsedTime))) : 1;
  const speed = Math.round(Math.min(400, speedRatio * 280));

  const crystals = crystalsCollected * 100;
  const totalScore = accuracy + efficiency + noSnap + speed + crystals;

  let stars = 1;
  if (totalScore >= 850 && (totalCrystals === 0 || crystalsCollected >= Math.ceil(totalCrystals * 0.5))) {
    stars = 2;
  }
  if (totalScore >= 1150 && snaps === 0 && elapsedTime <= parTime * 1.15) {
    stars = 3;
  }

  return {
    stars,
    totalScore,
    breakdown: {
      accuracy,
      efficiency,
      noSnap,
      speed,
      crystals,
    },
  };
}
