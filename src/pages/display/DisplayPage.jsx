import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import { AuctionProvider, useAuction } from '../../context/AuctionContext';
import { photoSrc } from '../../components/PlayerCard';
import Countdown from '../../components/Countdown';
import { formatInr } from '../../utils/money';
import api from '../../services/api';

export default function DisplayPage() {
  const { auctionId } = useParams();
  const navigate = useNavigate();
  const [resolved, setResolved] = useState(auctionId || '');

  useEffect(() => {
    if (auctionId) {
      setResolved(auctionId);
      return;
    }
    api.get('/public/auctions/active').then((response) => navigate(`/display/${response.data.data}`, { replace: true })).catch(() => setResolved(''));
  }, [auctionId, navigate]);

  if (!resolved) {
    return <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><Typography>Waiting for an auction.</Typography></Box>;
  }
  return (
    <AuctionProvider auctionId={resolved}>
      <Screen />
    </AuctionProvider>
  );
}

function Screen() {
  const { snapshot, connection, lastEvent } = useAuction();
  const [stamp, setStamp] = useState('');

  useEffect(() => {
    if (!lastEvent) return;
    if (lastEvent.event === 'PLAYER_SOLD' || lastEvent.event === 'PLAYER_UNSOLD') {
      setStamp(lastEvent.event === 'PLAYER_SOLD' ? 'SOLD' : 'UNSOLD');
      const timer = setTimeout(() => setStamp(''), 3200);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [lastEvent]);

  if (!snapshot) {
    return <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><Typography>Connecting the display…</Typography></Box>;
  }
  const player = snapshot.livePlayer;
  return (
    <Box sx={{ minHeight: '100vh', p: { xs: 2, md: 4 }, display: 'grid', gridTemplateRows: 'auto 1fr auto', gap: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">{snapshot.auction.auctionName}</Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Typography color={connection === 'connected' ? 'primary.main' : 'error.main'}>{connection}</Typography>
          <Button variant="outlined" onClick={() => document.documentElement.requestFullscreen?.()}>Fullscreen</Button>
        </Box>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '0.9fr 1.1fr' }, gap: 3, alignItems: 'center', position: 'relative' }}>
        <Box component="img" alt={player?.playerName || 'Player'} src={photoSrc(player?.photoUrl)} sx={{ width: '100%', height: { xs: 280, lg: 560 }, objectFit: 'cover', borderRadius: 6, bgcolor: '#102018', display: player?.photoUrl ? 'block' : 'none' }} />
        {!player?.photoUrl && (
          <Box sx={{ height: { xs: 280, lg: 560 }, borderRadius: 6, display: 'grid', placeItems: 'center', bgcolor: '#102018', fontSize: 120, color: '#B6F5D0' }}>
            {player?.playerName?.slice(0, 1) || '•'}
          </Box>
        )}
        <Box>
          <Typography variant="overline" color="text.secondary">{player ? `${player.role?.replaceAll('_', ' ')} · ${player.country}` : snapshot.auction.status}</Typography>
          <Typography sx={{ fontSize: { xs: 48, lg: 84 }, fontWeight: 760, lineHeight: 0.95 }}>{player?.playerName || 'Waiting for the next player'}</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>{player ? `Base ${formatInr(player.basePrice)} · ${player.age} yrs` : 'The auctioneer will call a player.'}</Typography>
          <Typography className="pulse-gold" sx={{ mt: 3, fontSize: { xs: 56, lg: 108 }, fontWeight: 760, color: '#F0C14A', lineHeight: 0.9 }}>{formatInr(player?.currentBid ?? player?.basePrice)}</Typography>
          <Typography variant="h5" sx={{ mt: 1 }}>{player?.highestBidTeam || 'Opening bid'}</Typography>
          <Box sx={{ mt: 2 }}><Countdown large deadline={player?.biddingDeadlineAt} serverTime={snapshot.serverTime} receivedAt={snapshot.receivedAt} /></Box>
        </Box>
        {stamp && (
          <Box className="sold-stamp" sx={{ position: 'absolute', right: 24, top: 24, px: 3, py: 1, border: '6px solid', borderColor: stamp === 'SOLD' ? '#F0C14A' : '#FF5C6C', color: stamp === 'SOLD' ? '#F0C14A' : '#FF5C6C', fontSize: 64, fontWeight: 760, borderRadius: 3, transform: 'rotate(-8deg)', bgcolor: 'rgba(0,0,0,0.35)' }}>
            {stamp}
          </Box>
        )}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 1 }}>
        {snapshot.teams.map((team) => (
          <Box key={team.teamId} sx={{ p: 1.4, borderRadius: 3, border: '1px solid', borderColor: player?.highestBidTeamId === team.teamId ? '#F0C14A' : 'rgba(255,255,255,0.08)' }}>
            <Typography sx={{ fontWeight: 700 }}>{team.shortName}</Typography>
            <Typography sx={{ color: '#3DDC84' }}>{formatInr(team.remainingAmount)}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
