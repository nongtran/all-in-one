import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React from 'react';
import { Box, Button, Typography } from '@mui/material';
export class ErrorBoundary extends React.Component {
    constructor() {
        super(...arguments);
        this.state = { hasError: false };
    }
    static getDerivedStateFromError(error) { return { hasError: true, error }; }
    render() {
        if (!this.state.hasError)
            return this.props.children;
        if (this.props.fallback)
            return this.props.fallback;
        return (_jsxs(Box, { sx: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 200, gap: 2, p: 4 }, children: [_jsx(Typography, { variant: "h6", color: "error", children: "Something went wrong" }), _jsx(Typography, { variant: "body2", sx: { color: 'text.secondary', maxWidth: 400, textAlign: 'center' }, children: this.state.error?.message }), _jsx(Button, { variant: "outlined", onClick: () => this.setState({ hasError: false }), children: "Retry" })] }));
    }
}
//# sourceMappingURL=ErrorBoundary.js.map