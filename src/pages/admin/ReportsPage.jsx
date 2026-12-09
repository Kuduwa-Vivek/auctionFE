import { useEffect, useState } from 'react';
import { Alert, Box, Button, Chip, Paper, Typography } from '@mui/material';
import api, { errorMessage } from '../../services/api';
import { formatInr } from '../../utils/money';
import { selectedAuctionId } from './adminState';

export default function ReportsPage() {
  const auctionId = selectedAuctionId();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auctionId) return;
    api.get(`/auctions/${auctionId}/report`).then((response) => setReport(response.data.data)).catch((err) => setError(errorMessage(err)));
  }, [auctionId]);

  async function download() {
    const response = await api.get(`/auctions/${auctionId}/report.csv`, { responseType: 'blob' });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `auction-${auctionId}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!auctionId) return <Alert severity="info">Select an auction first.</Alert>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!report) return <Typography>Loading report…</Typography>;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center' }}>
        <Typography variant="h3">Results</Typography>
        <Button variant="contained" onClick={download}>Export CSV</Button>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', my: 2 }}>
        {Object.entries(report.roleDistribution || {}).map(([role, count]) => <Chip key={role} label={`${role.replaceAll('_', ' ')} ${count}`} />)}
      </Box>
      <Box sx={{ display: 'grid', gap: 2 }}>
        {report.teams.map((team) => (
          <Paper key={team.budget.teamId} sx={{ p: 2 }}>
            <Typography variant="h5">{team.budget.teamName}</Typography>
            <Typography color="text.secondary">Spent {formatInr(team.budget.spentAmount)} · Remaining {formatInr(team.budget.remainingAmount)}</Typography>
            {team.players.length === 0 && <Typography sx={{ mt: 1 }} color="text.secondary">No players purchased.</Typography>}
            {team.players.map((player) => (
              <Box key={player.playerId} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.7 }}>
                <Typography>{player.playerName} · {player.role.replaceAll('_', ' ')}</Typography>
                <Typography sx={{ color: '#F0C14A' }}>{formatInr(player.purchasePrice)}</Typography>
              </Box>
            ))}
          </Paper>
        ))}
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6">Unsold</Typography>
          {report.unsoldPlayers.length === 0 && <Typography color="text.secondary">No unsold players.</Typography>}
          {report.unsoldPlayers.map((player) => (
            <Typography key={player.auctionPlayerId}>{player.playerName} · base {formatInr(player.basePrice)}</Typography>
          ))}
        </Paper>
      </Box>
    </Box>
  );
}
