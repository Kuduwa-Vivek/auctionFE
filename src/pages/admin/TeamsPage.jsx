import { useEffect, useState } from 'react';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import api, { errorMessage } from '../../services/api';
import { selectedAuctionId } from './adminState';

export default function TeamsPage() {
  const auctionId = selectedAuctionId();
  const [teams, setTeams] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { register, handleSubmit, reset } = useForm({ defaultValues: { shortName: 'PP' } });

  function load() {
    if (!auctionId) return;
    api.get(`/auctions/${auctionId}/teams`).then((response) => setTeams(response.data.data)).catch((err) => setError(errorMessage(err)));
  }

  useEffect(load, [auctionId]);

  async function onSubmit(values) {
    setError('');
    setMessage('');
    try {
      await api.post(`/auctions/${auctionId}/teams`, {
        teamName: values.teamName,
        shortName: values.shortName,
        logoUrl: values.logoUrl || null,
        captain: { fullName: values.captainName, email: values.email, password: values.password }
      });
      setMessage('Team and captain saved.');
      reset();
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  if (!auctionId) return <Alert severity="info">Create an auction first.</Alert>;

  return (
    <Box>
      <Typography variant="h3">Teams</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>Each captain is assigned to one team. The purse is created from the auction budget.</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '360px 1fr' }, gap: 2 }}>
        <Paper sx={{ p: 2 }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField fullWidth label="Team name" margin="dense" {...register('teamName', { required: true })} />
            <TextField fullWidth label="Short name" margin="dense" {...register('shortName', { required: true })} />
            <TextField fullWidth label="Logo URL" margin="dense" {...register('logoUrl')} />
            <TextField fullWidth label="Captain name" margin="dense" {...register('captainName', { required: true })} />
            <TextField fullWidth label="Captain email" type="email" margin="dense" {...register('email', { required: true })} />
            <TextField fullWidth label="Temporary password" type="password" margin="dense" {...register('password', { required: true })} />
            <Button type="submit" variant="contained" sx={{ mt: 2 }}>Add team</Button>
          </form>
        </Paper>
        <Box sx={{ display: 'grid', gap: 1.2 }}>
          {teams.map((team) => (
            <Paper key={team.teamId} sx={{ p: 2 }}>
              <Typography variant="h6">{team.teamName} ({team.shortName})</Typography>
              <Typography color="text.secondary">{team.captainName} · {team.captainEmail}</Typography>
            </Paper>
          ))}
          {teams.length === 0 && <Typography color="text.secondary">No teams yet. Four teams is the intended setup.</Typography>}
        </Box>
      </Box>
    </Box>
  );
}
