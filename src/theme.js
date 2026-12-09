import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#3DDC84', contrastText: '#04210F' },
    secondary: { main: '#F0C14A', contrastText: '#1B1400' },
    error: { main: '#FF5C6C' },
    success: { main: '#3DDC84' },
    warning: { main: '#F0C14A' },
    background: { default: '#050605', paper: '#101512' },
    text: { primary: '#F4F7F5', secondary: '#9AABA2' },
    divider: 'rgba(255,255,255,0.08)'
  },
  typography: {
    fontFamily: '"Outfit", "Segoe UI", sans-serif',
    h1: { fontWeight: 760, letterSpacing: '-0.045em' },
    h2: { fontWeight: 700, letterSpacing: '-0.04em' },
    h3: { fontWeight: 680, letterSpacing: '-0.03em' },
    h4: { fontWeight: 650, letterSpacing: '-0.03em' },
    button: { textTransform: 'none', fontWeight: 680 }
  },
  shape: { borderRadius: 16 },
  components: {
    MuiCssBaseline: {
      styleOverrides: { body: { backgroundColor: '#050605' } }
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 14, paddingInline: 18 },
        containedPrimary: {
          background: 'linear-gradient(180deg, #62EAA0 0%, #1FAE5A 100%)',
          boxShadow: '0 12px 30px rgba(61, 220, 132, 0.22)'
        },
        containedSecondary: {
          background: 'linear-gradient(180deg, #FFD978 0%, #E0A820 100%)',
          color: '#241A00'
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none', border: '1px solid rgba(255,255,255,0.08)' }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 14, background: 'rgba(255,255,255,0.03)' }
      }
    }
  }
});

export default theme;
