import { useEffect, useState } from 'react';
import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { AuctionProvider, useAuction } from '../../context/AuctionContext';
import { useAuth } from '../../context/AuthContext';
import api, { errorMessage } from '../../services/api';
import PlayerCard from '../../components/PlayerCard';
import Countdown from '../../components/Countdown';
import BidHistory from '../../components/BidHistory';
import BudgetCard from '../../components/BudgetCard';
import { formatInr } from '../../utils/money';
import { canPlaceBid, remainingMs } from '../../utils/auctionRules';

export default function CaptainPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');
  const { logout } = useAuth();

  useEffect(() => {
    api.get('/captain/dashboard').then((response) => setDashboard(response.data.data)).catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>;
  if (!dashboard) return <Typography sx={{ p: 3 }}>Loading your team…</Typography>;

  return (
    <AuctionProvider auctionId={dashboard.auction.auction.id}>
      <CaptainDesk initial={dashboard} onLogout={logout} />
    </AuctionProvider>
  );
}

function CaptainDesk({ initial, onLogout }) {
  const { snapshot, connection, bidResult, lastEvent, placeBid, setBidResult } = useAuction();
  const [squad, setSquad] = useState(initial.purchasedPlayers);
  const [now, setNow] = useState(Date.now());
  const [pending, setPending] = useState(false);
  const [localError, setLocalError] = useState('');
  const live = snapshot || { ...initial.auction, receivedAt: Date.now() };
  const team = live.teams?.find((item) => item.teamId === initial.teamId) || {
    teamId: initial.teamId,
    teamName: initial.teamName,
    shortName: initial.shortName,
    totalBudget: 0,
    spentAmount: 0,
    remainingAmount: 0,
    purchasedPlayers: initial.purchasedPlayers.length
  };
  const player = live.livePlayer;
  const decision = canPlaceBid({
    auctionStatus: live.auction.status,
    player,
    teamId: initial.teamId,
    remainingBudget: team.remainingAmount,
    nowMs: Date.now() + (live.serverTime ? new Date(live.serverTime).getTime() - (live.receivedAt || Date.now()) : 0)
  });

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (lastEvent?.event === 'PLAYER_SOLD') {
      api.get('/captain/players').then((response) => setSquad(response.data.data)).catch(() => {});
    }
  }, [lastEvent]);

  useEffect(() => {
    if (bidResult?.event === 'BID_REJECTED') {
      setLocalError(bidResult.message);
      setPending(false);
    }
    if (bidResult?.event === 'BID_ACCEPTED') {
      setLocalError('');
      setPending(false);
      setBidResult(null);
    }
  }, [bidResult, setBidResult]);

  const windowClosed = player?.biddingDeadlineAt && remainingMs(player.biddingDeadlineAt, live.serverTime, live.receivedAt, now) === 0;
  const enabled = decision.enabled && !windowClosed && !pending;

  async function bid() {
    setPending(true);
    setLocalError('');
    try {
      await placeBid(player.auctionPlayerId, player.nextBid);
    } catch (err) {
      setLocalError(errorMessage(err));
      setPending(false);
    }
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="overline" color="text.secondary">Captain desk · {connection}</Typography>
          <Typography variant="h3">{initial.teamName}</Typography>
        </Box>
        <Button onClick={onLogout}>Sign out</Button>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.3fr .7fr' }, gap: 2 }}>
        <Box>
          <BudgetCard team={{ ...team, purchasedPlayers: team.purchasedPlayers }} highlight={player?.highestBidTeamId === initial.teamId} />
          <Box sx={{ mt: 2 }}><PlayerCard player={player} /></Box>
          <Paper sx={{ p: 2.5, mt: 2, display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            <Countdown deadline={player?.biddingDeadlineAt} serverTime={live.serverTime} receivedAt={live.receivedAt} />
            <Box>
              <Button variant="contained" color="secondary" size="large" disabled={!enabled} onClick={bid} sx={{ fontSize: 22, px: 4, py: 1.6 }}>
                BID {formatInr(player?.nextBid)}
              </Button>
              <Typography color={localError ? 'error.main' : 'text.secondary'} sx={{ mt: 1 }}>{localError || decision.reason || 'Next bid is calculated by the server.'}</Typography>
            </Box>
          </Paper>
        </Box>
        <Box sx={{ display: 'grid', gap: 2 }}>
          <BidHistory bids={live.recentBids} />
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6">Squad</Typography>
            {squad.length === 0 && <Typography color="text.secondary">No purchases yet. The squad updates after a player is sold.</Typography>}
            {squad.map((item) => (
              <Box key={item.playerId} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.6 }}>
                <Typography>{item.playerName}</Typography>
                <Typography sx={{ color: '#F0C14A' }}>{formatInr(item.purchasePrice)}</Typography>
              </Box>
            ))}
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
