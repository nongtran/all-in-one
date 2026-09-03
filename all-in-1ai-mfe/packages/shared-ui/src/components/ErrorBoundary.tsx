import React from 'react';
import { Box, Button, Typography } from '@mui/material';

interface State { hasError: boolean; error?: Error; }
interface Props { children: React.ReactNode; fallback?: React.ReactNode; }

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };
  static getDerivedStateFromError(error: Error): State { return { hasError: true, error }; }
  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;
    return (
      <Box sx={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:200, gap:2, p:4 }}>
        <Typography variant="h6" color="error">Something went wrong</Typography>
        <Typography variant="body2" sx={{ color:'text.secondary', maxWidth:400, textAlign:'center' }}>
          {this.state.error?.message}
        </Typography>
        <Button variant="outlined" onClick={() => this.setState({ hasError: false })}>Retry</Button>
      </Box>
    );
  }
}
