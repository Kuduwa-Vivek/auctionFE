export function remainingMs(deadline, serverTime, receivedAt, now = Date.now()) {
  if (!deadline) {
    return 0;
  }
  const offset = serverTime ? new Date(serverTime).getTime() - receivedAt : 0;
  return Math.max(0, new Date(deadline).getTime() - (now + offset));
}

export function canPlaceBid({ auctionStatus, player, teamId, remainingBudget, nowMs }) {
  if (!player) {
    return { enabled: false, reason: 'Waiting for the auctioneer to call a player.' };
  }
  if (auctionStatus !== 'LIVE') {
    return { enabled: false, reason: 'The auction is not live.' };
  }
  if (player.status !== 'LIVE' || !player.biddingOpen) {
    return { enabled: false, reason: 'Bidding is closed for this player.' };
  }
  if (player.biddingDeadlineAt && new Date(player.biddingDeadlineAt).getTime() <= nowMs) {
    return { enabled: false, reason: 'The bidding window has closed.' };
  }
  if (player.highestBidTeamId && Number(player.highestBidTeamId) === Number(teamId)) {
    return { enabled: false, reason: 'Your team already holds the highest bid.' };
  }
  if (Number(remainingBudget) < Number(player.nextBid)) {
    return { enabled: false, reason: 'The next bid is above your remaining budget.' };
  }
  return { enabled: true, reason: '' };
}
