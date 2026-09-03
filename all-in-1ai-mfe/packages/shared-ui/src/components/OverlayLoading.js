import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, CircularProgress, Typography } from '@mui/material';
export const OverlayLoading = ({ message = 'Loading...', transparent }) => (_jsxs(Box, { sx: {
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: transparent ? 'rgba(15,15,26,0.7)' : '#0F0F1A',
        backdropFilter: 'blur(4px)',
        gap: 2,
    }, children: [_jsx(CircularProgress, { size: 48, sx: { color: '#7C3AED' } }), _jsx(Typography, { variant: "body2", sx: { color: '#94A3B8', letterSpacing: '0.05em' }, children: message })] }));
//# sourceMappingURL=OverlayLoading.js.map