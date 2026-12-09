import { Box, LinearProgress, Paper, Typography } from '@mui/material';
import { formatInr } from '../utils/money';

export default function BudgetCard({ team, highlight = false }) {
  const spentRatio = team.totalBudget ? Math.min(100, (team.spentAmount / team.totalBudget) * 100) : 0;
  return (
    <Paper sx={{ p: 2, borderColor: highlight ? 'rgba(240,193,74,0.7)' : undefined, background: highlight ? 'rgba(240,193,74,0.08)' : undefined }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
        <Box>
          <Typography variant="h6">{team.teamName}</Typography>
          <Typography variant="body2" color="text.secondary">{team.shortName} · {team.purchasedPlayers || 0} players</Typography>
        </Box>
        <Typography sx={{ color: '#F0C14A', fontWeight: 700 }}>{formatInr(team.remainingAmount)}</Typography>
      </Box>
      <LinearProgress variant="determinate" value={spentRatio} sx={{ mt: 1.5, height: 8, borderRadius: 99, bgcolor: 'rgba(255,255,255,0.06)', '& .MuiLinearProgress-bar': { bgcolor: '#3DDC84' } }} />
      <Typography variant="caption" color="text.secondary">Spent {formatInr(team.spentAmount)} of {formatInr(team.totalBudget)}</Typography>
    </Paper>
  );
}
