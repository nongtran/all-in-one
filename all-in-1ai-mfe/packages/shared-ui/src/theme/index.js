import { createTheme } from '@mui/material/styles';
export const darkTheme = createTheme({
    palette: {
        mode: 'dark',
        primary: { main: '#7C3AED', light: '#A78BFA', dark: '#5B21B6' },
        secondary: { main: '#06B6D4', light: '#67E8F9', dark: '#0891B2' },
        background: { default: '#0F0F1A', paper: '#1A1A2E' },
        text: { primary: '#F1F5F9', secondary: '#94A3B8' },
        error: { main: '#EF4444' },
        warning: { main: '#F59E0B' },
        success: { main: '#10B981' },
        divider: 'rgba(255,255,255,0.08)',
    },
    typography: {
        fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
        h1: { fontWeight: 700, letterSpacing: '-0.025em' },
        h2: { fontWeight: 700, letterSpacing: '-0.02em' },
        h3: { fontWeight: 600, letterSpacing: '-0.015em' },
        h4: { fontWeight: 600 },
        body1: { fontSize: '0.9375rem' },
        body2: { fontSize: '0.875rem' },
    },
    shape: { borderRadius: 10 },
    components: {
        MuiButton: {
            styleOverrides: {
                root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: { backgroundImage: 'none', border: '1px solid rgba(255,255,255,0.08)' },
            },
        },
        MuiTooltip: {
            defaultProps: { arrow: true },
        },
    },
});
export const lightTheme = createTheme({
    palette: {
        mode: 'light',
        primary: { main: '#7C3AED', light: '#A78BFA', dark: '#5B21B6' },
        secondary: { main: '#06B6D4' },
        background: { default: '#F8FAFC', paper: '#FFFFFF' },
        text: { primary: '#0F172A', secondary: '#64748B' },
    },
    typography: { fontFamily: '"Inter", system-ui, -apple-system, sans-serif' },
    shape: { borderRadius: 10 },
    components: {
        MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 } } },
    },
});
//# sourceMappingURL=index.js.map