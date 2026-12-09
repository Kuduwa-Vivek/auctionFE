import { useEffect, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { remainingMs } from '../utils/auctionRules';

export default function Countdown({ deadline, serverTime, receivedAt, large = false }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, []);

  const ms = remainingMs(deadline, serverTime, receivedAt || Date.now(), now);
  const seconds = Math.ceil(ms / 1000);
  const urgent = seconds > 0 && seconds <= 3;
  const label = deadline ? `${seconds}s` : '—';

  return (
    <Box sx={{ textAlign: 'center' }}>
      <Typography variant="overline" color="text.secondary">Countdown</Typography>
      <Typography
        sx={{
          fontSize: large ? 92 : 48,
          lineHeight: 0.9,
          fontWeight: 760,
          color: urgent ? '#FF5C6C' : seconds === 0 ? '#9AABA2' : '#F4F7F5'
        }}
      >
        {label}
      </Typography>
    </Box>
  );
}
