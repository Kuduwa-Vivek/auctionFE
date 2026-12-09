import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';

const links = [
  ['/admin', 'Dashboard'],
  ['/admin/teams', 'Teams'],
  ['/admin/players', 'Players'],
  ['/admin/auction', 'Auction'],
  ['/admin/live', 'Live auction'],
  ['/admin/reports', 'Reports']
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '240px 1fr' }, minHeight: '100vh' }}>
      <Box sx={{ p: 2.5, borderRight: { md: '1px solid rgba(255,255,255,0.08)' }, background: 'rgba(8,12,10,0.9)' }}>
        <Box sx={{ display: 'flex', gap: 1.2, alignItems: 'center', mb: 3 }}>
          <Logo size={32} />
          <Typography sx={{ fontWeight: 760 }}>APL Auction</Typography>
        </Box>
        <Box sx={{ display: 'grid', gap: 0.5 }}>
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/admin'} style={({ isActive }) => ({
              textDecoration: 'none',
              color: isActive ? '#04210F' : '#D7E4DC',
              background: isActive ? 'linear-gradient(180deg, #62EAA0, #1FAE5A)' : 'transparent',
              borderRadius: 12,
              padding: '10px 12px',
              fontWeight: 680
            })}>
              {label}
            </NavLink>
          ))}
        </Box>
        <Box sx={{ mt: 4 }}>
          <Typography variant="body2" color="text.secondary">{user?.fullName}</Typography>
          <Button size="small" sx={{ mt: 1 }} onClick={async () => { await logout(); navigate('/login'); }}>Sign out</Button>
        </Box>
      </Box>
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <Outlet />
      </Box>
    </Box>
  );
}
