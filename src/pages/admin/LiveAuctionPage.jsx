import { useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import { AuctionProvider, useAuction } from '../../context/AuctionContext';
import PlayerCard from '../../components/PlayerCard';
import Countdown from '../../components/Countdown';
import BidHistory from '../../components/BidHistory';
import BudgetCard from '../../components/BudgetCard';
import ConfirmDialog from '../../components/ConfirmDialog';
import api, { errorMessage } from '../../services/api';
import { selectedAuctionId } from './adminState';

export default function LiveAuctionPage() {
  const auctionId = selectedAuctionId();
  if (!auctionId) return <Alert severity="info">Select or create an auction first.</Alert>;
  return (
    <AuctionProvider auctionId={auctionId}>
      <LiveDesk />
    </AuctionProvider>
  );
}

function LiveDesk() {
  const { auctionId, snapshot, connection, loadError } = useAuction();
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);

  async function run(path) {
    setError('');
    try {
      await api.post(`/auctions/${auctionId}/${path}`);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (!snapshot) {
    return <Alert severity={loadError ? 'error' : 'info'}>{loadError || 'Loading the live auction…'}</Alert>;
  }
  const player = snapshot.livePlayer;
  const status = snapshot.auction.status;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'end', mb: 2 }}>
        <Box>
          <Typography variant="h3">{snapshot.auction.auctionName}</Typography>
          <Typography color="text.secondary">{status} · socket {connection}</Typography>
        </Box>
        <Countdown deadline={player?.biddingDeadlineAt} serverTime={snapshot.serverTime} receivedAt={snapshot.receivedAt} />
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.4fr .8fr' }, gap: 2 }}>
        <Box>
          <PlayerCard player={player} />
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
            <Button variant="contained" disabled={status !== 'LIVE' || player} onClick={() => run('next-player')}>Call next player</Button>
            <Button variant="outlined" disabled={status !== 'LIVE'} onClick={() => run('pause')}>Pause</Button>
            <Button variant="outlined" disabled={status !== 'PAUSED'} onClick={() => run('resume')}>Resume</Button>
            <Button variant="contained" color="secondary" disabled={!player} onClick={() => setConfirm('sell')}>Mark sold</Button>
            <Button color="error" variant="outlined" disabled={!player} onClick={() => setConfirm('unsold')}>Mark unsold</Button>
            <Button variant="outlined" disabled={status === 'COMPLETED' || player} onClick={() => setConfirm('complete')}>Complete auction</Button>
          </Box>
        </Box>
        <BidHistory bids={snapshot.recentBids} />
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 1.5, mt: 2 }}>
        {snapshot.teams.map((team) => <BudgetCard key={team.teamId} team={team} highlight={player?.highestBidTeamId === team.teamId} />)}
      </Box>
      <ConfirmDialog
        open={confirm === 'sell'}
        title="Sell this player?"
        body="The winning bid will be deducted from the highest bidder's purse."
        confirmLabel="Sell"
        onClose={() => setConfirm(null)}
        onConfirm={() => { setConfirm(null); run('sell'); }}
      />
      <ConfirmDialog
        open={confirm === 'unsold'}
        title="Mark unsold?"
        body="No budget will be deducted, even if bids were placed."
        confirmLabel="Mark unsold"
        danger
        onClose={() => setConfirm(null)}
        onConfirm={() => { setConfirm(null); run('unsold'); }}
      />
      <ConfirmDialog
        open={confirm === 'complete'}
        title="Complete the auction?"
        body="No further players can be called after this."
        confirmLabel="Complete"
        danger
        onClose={() => setConfirm(null)}
        onConfirm={() => { setConfirm(null); run('complete'); }}
      />
    </Box>
  );
}
