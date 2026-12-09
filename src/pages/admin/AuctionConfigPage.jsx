import { useEffect, useState } from 'react';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import api, { errorMessage } from '../../services/api';
import { selectAuction, selectedAuctionId } from './adminState';

export default function AuctionConfigPage() {
  const [auction, setAuction] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const createForm = useForm({ defaultValues: { auctionName: 'Apptware Premier League', budgetPerTeam: 10000000, bidIncrement: 100000, countdownSeconds: 10 } });
  const editForm = useForm();

  useEffect(() => {
    const id = selectedAuctionId();
    if (!id) return;
    api.get(`/auctions/${id}`).then((response) => {
      setAuction(response.data.data);
      editForm.reset(response.data.data);
    }).catch((err) => setError(errorMessage(err)));
  }, []);

  async function createAuction(values) {
    setError('');
    try {
      const response = await api.post('/auctions', {
        auctionName: values.auctionName,
        budgetPerTeam: Number(values.budgetPerTeam),
        bidIncrement: Number(values.bidIncrement),
        countdownSeconds: Number(values.countdownSeconds)
      });
      selectAuction(response.data.data.id);
      setAuction(response.data.data);
      setMessage('Auction created. Add teams and players, then start it.');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function save(values) {
    try {
      const response = await api.put(`/auctions/${auction.id}`, {
        auctionName: values.auctionName,
        budgetPerTeam: Number(values.budgetPerTeam),
        bidIncrement: Number(values.bidIncrement),
        countdownSeconds: Number(values.countdownSeconds)
      });
      setAuction(response.data.data);
      setMessage('Configuration saved.');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function start() {
    try {
      const response = await api.post(`/auctions/${auction.id}/start`);
      setAuction(response.data.data);
      setMessage('Auction is live. Call the first player from the live desk.');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Box>
      <Typography variant="h3">Auction configuration</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>Currency is INR. Budget, increment, and countdown are stored with the auction.</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
      {!auction && (
        <Paper sx={{ p: 2, maxWidth: 520 }}>
          <form onSubmit={createForm.handleSubmit(createAuction)}>
            <TextField fullWidth label="Auction name" margin="dense" {...createForm.register('auctionName', { required: true })} />
            <TextField fullWidth label="Budget per team (INR)" type="number" margin="dense" {...createForm.register('budgetPerTeam', { required: true })} />
            <TextField fullWidth label="Bid increment (INR)" type="number" margin="dense" {...createForm.register('bidIncrement', { required: true })} />
            <TextField fullWidth label="Countdown seconds" type="number" margin="dense" {...createForm.register('countdownSeconds', { required: true })} />
            <Button type="submit" variant="contained" sx={{ mt: 2 }}>Create auction</Button>
          </form>
        </Paper>
      )}
      {auction && (
        <Paper sx={{ p: 2, maxWidth: 560 }}>
          <Typography sx={{ mb: 1 }}>Status: {auction.status}</Typography>
          <form onSubmit={editForm.handleSubmit(save)}>
            <TextField fullWidth label="Auction name" margin="dense" {...editForm.register('auctionName')} />
            <TextField fullWidth label="Budget per team" type="number" margin="dense" {...editForm.register('budgetPerTeam')} />
            <TextField fullWidth label="Bid increment" type="number" margin="dense" {...editForm.register('bidIncrement')} />
            <TextField fullWidth label="Countdown seconds" type="number" margin="dense" {...editForm.register('countdownSeconds')} />
            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              <Button type="submit" variant="outlined">Save</Button>
              <Button variant="contained" onClick={start} disabled={auction.status === 'LIVE' || auction.status === 'COMPLETED'}>Start auction</Button>
            </Box>
          </form>
        </Paper>
      )}
    </Box>
  );
}
