import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#9E7A42', // Rushdi's amber
      dark: '#7A5E30',
      light: '#C9A96E',
      contrastText: '#fff',
    },
    secondary: {
      main: '#24201A', // warm dark
      dark: '#1A1614',
      light: '#3C342C',
      contrastText: '#EAE4DB',
    },
    error: {
      main: '#EF4444',
    },
    warning: {
      main: '#F59E0B',
    },
    success: {
      main: '#10B981',
    },
    background: {
      default: '#F8F9FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#111827',
      secondary: '#6B7280',
    },
    divider: '#E8EBF0',
  },
  typography: {
    fontFamily: "'Open Sans', sans-serif",
    h1: { fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 },
    h2: { fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 },
    h3: { fontFamily: "'Cormorant Garamond', serif", fontWeight: 300 },
    h4: { fontWeight: 300, color: '#111827' },
    h5: { fontWeight: 500, color: '#111827' },
    h6: { fontWeight: 500, color: '#111827' },
    body1: { fontSize: '14px', lineHeight: 1.7 },
    body2: { fontSize: '13px', lineHeight: 1.6 },
    caption: { fontSize: '11px' },
    overline: {
      fontSize: '10px',
      letterSpacing: '0.12em',
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '13px',
          borderRadius: 8,
        },
        contained: {
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          boxShadow: 'none',
          border: '1px solid #E8EBF0',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 10 },
        elevation1: {
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontSize: '11px' },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontSize: '11px',
          fontWeight: 600,
          letterSpacing: '0.05em',
          color: '#6B7280',
          textTransform: 'uppercase',
          background: '#F9FAFB',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        standardInfo: { backgroundColor: '#EFF6FF' },
      },
    },
  },
});

export default theme;
