import { useEffect, useState } from 'react';
import { Alert, Box, Button, MenuItem, Paper, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import api, { errorMessage } from '../../services/api';
import { photoSrc } from '../../components/PlayerCard';
import { selectedAuctionId } from './adminState';

const roles = ['BATTER', 'BOWLER', 'ALL_ROUNDER', 'WICKET_KEEPER'];

export default function PlayersPage() {
  const auctionId = selectedAuctionId();
  const [players, setPlayers] = useState([]);
  const [roster, setRoster] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [basePrice, setBasePrice] = useState(500000);
  const { register, handleSubmit, reset } = useForm({ defaultValues: { role: 'BATTER', age: 24, country: 'India' } });

  function load() {
    api.get('/players', { params: { size: 100 } }).then((response) => setPlayers(response.data.data.items)).catch((err) => setError(errorMessage(err)));
    if (auctionId) {
      api.get(`/auctions/${auctionId}/roster`).then((response) => setRoster(response.data.data)).catch(() => setRoster([]));
    }
  }

  useEffect(load, [auctionId]);

  async function createPlayer(values) {
    setError('');
    try {
      const created = await api.post('/players', {
        playerName: values.playerName,
        age: Number(values.age),
        country: values.country,
        role: values.role,
        battingStyle: values.battingStyle,
        bowlingStyle: values.bowlingStyle
      });
      if (values.photo?.[0]) {
        const body = new FormData();
        body.append('file', values.photo[0]);
        await api.post(`/players/${created.data.data.id}/photo`, body);
      }
      setMessage('Player saved.');
      reset();
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function addToAuction(playerId) {
    setError('');
    try {
      await api.post(`/auctions/${auctionId}/players`, { players: [{ playerId, basePrice: Number(basePrice) }] });
      setMessage('Player added to the auction pool.');
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function importCsv(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.append('file', file);
    try {
      await api.post('/players/import', body);
      setMessage('CSV imported into the player pool.');
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const rosterIds = new Set(roster.map((player) => player.playerId));

  return (
    <Box>
      <Typography variant="h3">Players</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>Add players before the auction starts, then place them in the pool with a base price.</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '360px 1fr' }, gap: 2 }}>
        <Paper sx={{ p: 2 }}>
          <form onSubmit={handleSubmit(createPlayer)}>
            <TextField fullWidth label="Name" margin="dense" {...register('playerName', { required: true })} />
            <TextField fullWidth label="Age" type="number" margin="dense" {...register('age', { required: true })} />
            <TextField fullWidth label="Country" margin="dense" {...register('country', { required: true })} />
            <TextField select fullWidth label="Role" margin="dense" defaultValue="BATTER" {...register('role', { required: true })}>
              {roles.map((role) => <MenuItem key={role} value={role}>{role.replaceAll('_', ' ')}</MenuItem>)}
            </TextField>
            <TextField fullWidth label="Batting style" margin="dense" {...register('battingStyle')} />
            <TextField fullWidth label="Bowling style" margin="dense" {...register('bowlingStyle')} />
            <Button component="label" sx={{ mt: 1 }}>Photograph<input hidden type="file" accept="image/png,image/jpeg,image/webp" {...register('photo')} /></Button>
            <Button type="submit" variant="contained" sx={{ mt: 2, display: 'block' }}>Save player</Button>
          </form>
          <Button component="label" sx={{ mt: 2 }}>Import CSV<input hidden type="file" accept=".csv" onChange={importCsv} /></Button>
          <Button href="/sample-players.csv" sx={{ display: 'block' }}>Download sample CSV</Button>
        </Paper>
        <Box>
          <TextField label="Base price for auction" type="number" value={basePrice} onChange={(event) => setBasePrice(event.target.value)} sx={{ mb: 2 }} />
          <Box sx={{ display: 'grid', gap: 1 }}>
            {players.map((player) => (
              <Paper key={player.id} sx={{ p: 1.5, display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center' }}>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                  <Box component="img" alt="" src={photoSrc(player.photoUrl)} sx={{ width: 52, height: 52, borderRadius: 2, objectFit: 'cover', bgcolor: '#163024', display: player.photoUrl ? 'block' : 'none' }} />
                  <Box>
                    <Typography sx={{ fontWeight: 700 }}>{player.playerName}</Typography>
                    <Typography variant="body2" color="text.secondary">{player.role} · {player.country} · {player.age}</Typography>
                  </Box>
                </Box>
                <Button disabled={!auctionId || rosterIds.has(player.id)} variant="outlined" onClick={() => addToAuction(player.id)}>
                  {rosterIds.has(player.id) ? 'In auction' : 'Add to auction'}
                </Button>
              </Paper>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
