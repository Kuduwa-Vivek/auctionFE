import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Paper, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../services/api';

export default function LoginPage() {
  const { user, ready, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();

  if (!ready) {
    return null;
  }
  if (user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/captain'} replace />;
  }

  async function onSubmit(values) {
    setError('');
    try {
      const account = await login(values.email, values.password);
      navigate(account.role === 'ADMIN' ? '/admin' : '/captain');
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', px: 2 }}>
      <Paper sx={{ width: 'min(460px, 100%)', p: 4, background: 'rgba(16,21,18,0.92)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
          <Logo />
          <Box>
            <Typography variant="h5">Apptware Auction</Typography>
            <Typography color="text.secondary">Live cricket player bidding</Typography>
          </Box>
        </Box>
        <form onSubmit={handleSubmit(onSubmit)}>
          <TextField fullWidth label="Email" type="email" margin="normal" {...register('email', { required: true })} />
          <TextField fullWidth label="Password" type="password" margin="normal" {...register('password', { required: true })} />
          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          <Button fullWidth type="submit" variant="contained" size="large" sx={{ mt: 3 }} disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </Paper>
    </Box>
  );
}
