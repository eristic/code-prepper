import { CARDS_PER_LEVEL, type Card, type FlashLevel } from './types';

/** Picks `count` different cards; cards missed before are more likely to come up. */
function pick(pool: Card[], count: number, misses: Record<string, number>): Card[] {
  const left = pool.map((card) => ({ card, weight: 1 + 2 * Math.min(misses[card.id] ?? 0, 3) }));
  const out: Card[] = [];
  while (out.length < count && left.length > 0) {
    let r = Math.random() * left.reduce((sum, x) => sum + x.weight, 0);
    let i = 0;
    while (i < left.length - 1 && r >= left[i].weight) {
      r -= left[i].weight;
      i += 1;
    }
    out.push(left.splice(i, 1)[0].card);
  }
  return out;
}

/**
 * The five cards for one attempt at a level: after the first level, one review
 * card from an earlier level, then four from the level's own pool. A pool is
 * written from simpler to harder and the cards keep that order, so each attempt
 * warms up before it gets harder.
 */
export function drawCards(levels: FlashLevel[], order: number, misses: Record<string, number>): Card[] {
  const level = levels.find((l) => l.order === order);
  if (!level) return [];
  const earlier = levels.filter((l) => l.order < order).flatMap((l) => l.cards);
  const review = pick(earlier, 1, misses);
  const own = pick(level.cards, CARDS_PER_LEVEL - review.length, misses);
  own.sort((a, b) => level.cards.indexOf(a) - level.cards.indexOf(b));
  return [...review, ...own];
}
