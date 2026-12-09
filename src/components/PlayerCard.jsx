import { Avatar, Box, Chip, Paper, Typography } from '@mui/material';
import { formatInr } from '../utils/money';

export function photoSrc(url) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  const api = import.meta.env.VITE_API_URL || '';
  return api ? `${api.replace(/\/api\/v1$/, '')}${url}` : url;
}

export default function PlayerCard({ player, compact = false }) {
  if (!player) {
    return (
      <Paper sx={{ p: 4, minHeight: compact ? 180 : 360, display: 'grid', placeItems: 'center' }}>
        <Typography color="text.secondary">No player is on the block.</Typography>
      </Paper>
    );
  }
  return (
    <Paper sx={{ p: compact ? 2 : 3, overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', gap: 2.5, alignItems: compact ? 'center' : 'stretch', flexDirection: compact ? 'row' : { xs: 'column', md: 'row' } }}>
        <Avatar src={photoSrc(player.photoUrl)} alt={player.playerName} variant="rounded" sx={{ width: compact ? 84 : 220, height: compact ? 84 : 260, fontSize: 42, bgcolor: '#163024', color: '#B6F5D0', borderRadius: 4 }}>
          {player.playerName.slice(0, 1)}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
            <Chip size="small" label={player.role?.replaceAll('_', ' ')} color="primary" />
            <Chip size="small" label={player.country} variant="outlined" />
            <Chip size="small" label={player.status} variant="outlined" />
          </Box>
          <Typography variant={compact ? 'h5' : 'h3'}>{player.playerName}</Typography>
          <Typography color="text.secondary">{player.age} yrs · {player.battingStyle || 'Batting n/a'} · {player.bowlingStyle || 'Bowling n/a'}</Typography>
          <Box sx={{ display: 'flex', gap: 3, mt: 2, flexWrap: 'wrap' }}>
            <Stat label="Base" value={formatInr(player.basePrice)} />
            <Stat label="Current bid" value={formatInr(player.currentBid)} gold />
            <Stat label="Highest bid" value={player.highestBidTeam || 'No bid yet'} />
          </Box>
        </Box>
      </Box>
    </Paper>
  );
}

function Stat({ label, value, gold = false }) {
  return (
    <Box>
      <Typography variant="overline" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontWeight: 700, color: gold ? '#F0C14A' : 'inherit' }}>{value}</Typography>
    </Box>
  );
}
