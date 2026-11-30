/*
 * Stickers reward learning progress: finishing something new, getting better, exploring.
 * There are no streaks, no timers, no daily-login rewards and nothing is ever taken away.
 * The app shows the sticker art and names (mobile l10n); the API only knows the keys.
 */
export const REWARDS = [
  { key: 'first-quiz', rule: (s) => s.quizzesCompleted >= 1 },
  { key: 'quiz-explorer', rule: (s) => s.quizzesCompleted >= 5 },
  { key: 'first-game', rule: (s) => s.gamesCompleted >= 1 },
  { key: 'game-explorer', rule: (s) => s.gameTypesCompleted >= 3 },
  { key: 'colorist', rule: (s) => s.gameTypes.has('COLORING') },
  { key: 'good-listener', rule: (s) => s.gameTypes.has('LISTENING') },
  { key: 'three-stars', rule: (s) => s.lastStars === 3 },
  { key: 'getting-better', rule: (s) => s.improved },
  { key: 'word-explorer', rule: (s) => s.wordsExplored >= 5 },
  { key: 'word-collector', rule: (s) => s.wordsExplored >= 15 },
];
export const REWARD_KEYS = REWARDS.map((r) => r.key);

/**
 * Records a finished activity (best result per activity) and awards any newly earned stickers.
 * Returns { result, improved, newRewards }.
 */
export async function recordResult(tx, { childId, kind, activityId, stars, score = null, maxScore = null, completed = true }) {
  const now = new Date();
  const before = await tx.learningActivityResult.findUnique({ where: { childId_kind_activityId: { childId, kind, activityId } } });
  const improved = !!before && before.completions > 0 && stars > before.bestStars;
  const result = await tx.learningActivityResult.upsert({
    where: { childId_kind_activityId: { childId, kind, activityId } },
    create: { childId, kind, activityId, bestStars: stars, bestScore: score, maxScore, completions: completed ? 1 : 0, firstCompletedAt: completed ? now : null, lastPlayedAt: now },
    update: {
      lastPlayedAt: now,
      ...(completed ? { completions: { increment: 1 }, ...(before?.firstCompletedAt ? {} : { firstCompletedAt: now }) } : {}),
      ...(stars > (before?.bestStars ?? 0) ? { bestStars: stars } : {}),
      ...(score !== null && score > (before?.bestScore ?? -1) ? { bestScore: score, maxScore } : {}),
    },
  });
  const newRewards = completed ? await awardRewards(tx, childId, { kind, activityId, lastStars: stars, improved }) : [];
  return { result, improved, newRewards };
}

async function awardRewards(tx, childId, { kind, activityId, lastStars, improved }) {
  const [results, owned] = await Promise.all([
    tx.learningActivityResult.findMany({ where: { childId, completions: { gt: 0 } }, select: { kind: true, activityId: true } }),
    tx.childReward.findMany({ where: { childId }, select: { rewardKey: true } }),
  ]);
  const gameIds = results.filter((r) => r.kind === 'GAME').map((r) => r.activityId);
  const games = gameIds.length ? await tx.game.findMany({ where: { id: { in: gameIds } }, select: { type: true } }) : [];
  const gameTypes = new Set(games.map((g) => g.type));
  const stats = {
    quizzesCompleted: results.filter((r) => r.kind === 'QUIZ').length,
    gamesCompleted: gameIds.length,
    gameTypesCompleted: gameTypes.size,
    gameTypes,
    wordsExplored: results.filter((r) => r.kind === 'VOCABULARY').length,
    // Stars and improvement only count for quizzes and games (exploring a word has no score).
    lastStars: kind === 'VOCABULARY' ? 0 : lastStars,
    improved,
  };
  const have = new Set(owned.map((o) => o.rewardKey));
  const earned = REWARDS.filter((r) => !have.has(r.key) && r.rule(stats)).map((r) => r.key);
  if (earned.length) {
    await tx.childReward.createMany({ data: earned.map((rewardKey) => ({ childId, rewardKey, kind, activityId })), skipDuplicates: true });
  }
  return earned;
}
