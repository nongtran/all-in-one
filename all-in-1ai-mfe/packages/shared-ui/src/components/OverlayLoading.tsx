import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

interface Props { message?: string; transparent?: boolean; }

export const OverlayLoading: React.FC<Props> = ({ message = 'Loading...', transparent }) => (
  <Box
    sx={{
      position: 'fixed', inset: 0, zIndex: 9999,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: transparent ? 'rgba(15,15,26,0.7)' : '#0F0F1A',
      backdropFilter: 'blur(4px)',
      gap: 2,
    }}
  >
    <CircularProgress size={48} sx={{ color: '#7C3AED' }} />
    <Typography variant="body2" sx={{ color: '#94A3B8', letterSpacing: '0.05em' }}>
      {message}
    </Typography>
  </Box>
);
