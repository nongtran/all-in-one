import React from 'react';
interface State {
    hasError: boolean;
    error?: Error;
}
interface Props {
    children: React.ReactNode;
    fallback?: React.ReactNode;
}
export declare class ErrorBoundary extends React.Component<Props, State> {
    state: State;
    static getDerivedStateFromError(error: Error): State;
    render(): string | number | boolean | Iterable<React.ReactNode> | React.JSX.Element | null | undefined;
}
export {};
//# sourceMappingURL=ErrorBoundary.d.ts.map