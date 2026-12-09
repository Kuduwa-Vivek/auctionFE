import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Chip, Paper, Typography } from '@mui/material';
import api, { errorMessage } from '../../services/api';
import BudgetCard from '../../components/BudgetCard';
import { selectAuction, selectedAuctionId } from './adminState';

export default function AdminDashboard() {
  const [auctions, setAuctions] = useState([]);
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState('');
  const auctionId = selectedAuctionId();

  useEffect(() => {
    api.get('/auctions').then((response) => {
      const list = response.data.data;
      setAuctions(list);
      if (!selectedAuctionId() && list[0]) {
        selectAuction(list[0].id);
      }
    }).catch((err) => setError(errorMessage(err)));
  }, []);

  useEffect(() => {
    if (!auctionId) return;
    api.get(`/auctions/${auctionId}/state`).then((response) => setSnapshot(response.data.data)).catch((err) => setError(errorMessage(err)));
  }, [auctionId]);

  const counts = snapshot?.counts;
  return (
    <Box>
      <Typography variant="h3">Auction desk</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>Choose an auction, then set teams, players, and go live.</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
        {auctions.map((auction) => (
          <Chip key={auction.id} label={`${auction.auctionName} · ${auction.status}`} color={String(auction.id) === String(auctionId) ? 'primary' : 'default'} onClick={() => { selectAuction(auction.id); window.location.reload(); }} />
        ))}
        {auctions.length === 0 && <Typography color="text.secondary">No auction yet. Create one in Auction configuration.</Typography>}
      </Box>
      {snapshot && (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 1.5, mb: 3 }}>
            <Stat label="Status" value={snapshot.auction.status} />
            <Stat label="Teams" value={snapshot.teams.length} />
            <Stat label="Players" value={counts.totalPlayers} />
            <Stat label="Sold" value={counts.sold} />
            <Stat label="Unsold" value={counts.unsold} />
            <Stat label="Remaining" value={counts.upcoming} />
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 1.5 }}>
            {snapshot.teams.map((team) => <BudgetCard key={team.teamId} team={team} highlight={snapshot.livePlayer?.highestBidTeamId === team.teamId} />)}
          </Box>
          <Button component={RouterLink} to={`/display/${auctionId}`} sx={{ mt: 3 }} variant="outlined">Open TV display</Button>
        </>
      )}
      {!snapshot && (
        <Paper sx={{ p: 3 }}>
          <Button component={RouterLink} to="/admin/auction" variant="contained">Configure auction</Button>
        </Paper>
      )}
    </Box>
  );
}

function Stat({ label, value }) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="overline" color="text.secondary">{label}</Typography>
      <Typography variant="h5">{value}</Typography>
    </Paper>
  );
}
