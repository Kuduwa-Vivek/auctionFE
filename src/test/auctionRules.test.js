import { describe, expect, it } from 'vitest';
import { canPlaceBid, remainingMs } from '../utils/auctionRules';
import { formatInr } from '../utils/money';

const player = {
  status: 'LIVE',
  biddingOpen: true,
  biddingDeadlineAt: '2026-12-10T12:00:10.000Z',
  highestBidTeamId: 2,
  nextBid: 600000
};

describe('auction rules', () => {
  it('formats whole rupees', () => {
    expect(formatInr(10000000)).toContain('1,00,00,000');
  });

  it('counts down from the server deadline', () => {
    const receivedAt = new Date('2026-12-10T12:00:00.000Z').getTime();
    const ms = remainingMs(player.biddingDeadlineAt, '2026-12-10T12:00:00.000Z', receivedAt, receivedAt);
    expect(ms).toBe(10000);
  });

  it('disables bidding for the highest bidder, a closed auction, and a short budget', () => {
    expect(canPlaceBid({ auctionStatus: 'LIVE', player, teamId: 2, remainingBudget: 1000000, nowMs: 0 }).reason)
      .toMatch(/highest bid/i);
    expect(canPlaceBid({ auctionStatus: 'PAUSED', player, teamId: 4, remainingBudget: 1000000, nowMs: 0 }).enabled).toBe(false);
    expect(canPlaceBid({ auctionStatus: 'LIVE', player, teamId: 4, remainingBudget: 100000, nowMs: 0 }).reason)
      .toMatch(/budget/i);
    expect(canPlaceBid({
      auctionStatus: 'LIVE',
      player: { ...player, highestBidTeamId: 9 },
      teamId: 4,
      remainingBudget: 1000000,
      nowMs: new Date('2026-12-10T12:00:00.000Z').getTime()
    }).enabled).toBe(true);
  });
});
