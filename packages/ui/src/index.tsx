import { createTheme } from '@mui/material/styles';

export const healthcareTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1565c0' },
    secondary: { main: '#00897b' },
    success: { main: '#2e7d32' },
    warning: { main: '#ed6c02' },
    error: { main: '#d32f2f' },
    background: { default: '#f6f8fb' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: ['Inter', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'].join(','),
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiCard: { styleOverrides: { root: { borderRadius: 16, boxShadow: '0 8px 30px rgba(21, 101, 192, 0.08)' } } },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
});

export const darkHealthcareTheme = createTheme({
  ...healthcareTheme,
  palette: { ...healthcareTheme.palette, mode: 'dark', background: { default: '#0f172a', paper: '#111827' } },
});
