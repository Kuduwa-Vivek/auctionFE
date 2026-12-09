import { Box, Paper, Typography } from '@mui/material';
import { formatInr } from '../utils/money';

export default function BidHistory({ bids = [], title = 'Recent bids' }) {
  return (
    <Paper sx={{ p: 2, height: '100%' }}>
      <Typography variant="h6" sx={{ mb: 1 }}>{title}</Typography>
      {bids.length === 0 && <Typography color="text.secondary">No bids yet.</Typography>}
      <Box sx={{ display: 'grid', gap: 1 }}>
        {bids.map((bid) => (
          <Box key={bid.bidId || `${bid.teamId}-${bid.bidSequence}`} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.75, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <Box>
              <Typography sx={{ fontWeight: 650 }}>{bid.teamShortName || bid.teamName}</Typography>
              <Typography variant="caption" color="text.secondary">{bid.playerName} · seq {bid.bidSequence}</Typography>
            </Box>
            <Typography sx={{ color: '#F0C14A', fontWeight: 700 }}>{formatInr(bid.bidAmount)}</Typography>
          </Box>
        ))}
      </Box>
    </Paper>
  );
}
