import React, { type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
    children: ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
    errorInfo: React.ErrorInfo | null;
}

/**
 * Error Boundary component to catch and display React errors gracefully
 */
export class ErrorBoundary extends React.Component<
    ErrorBoundaryProps,
    ErrorBoundaryState
> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        };
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    static getDerivedStateFromError(_error: Error): Partial<ErrorBoundaryState> {
        return { hasError: true };
    }

    componentDidCatch(_error: Error, errorInfo: React.ErrorInfo) {
        const error = _error;
        console.error('Error caught by boundary:', error, errorInfo);
        this.setState({
            error,
            errorInfo
        });
    }

    resetError = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null
        });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen w-full text-[var(--ink-black)] flex items-center justify-center p-4">
                    <div className="card-cartoon max-w-md w-full p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <AlertTriangle size={32} className="text-red-500" />
                            <h1 className="text-2xl font-black">Oops! Something went wrong</h1>
                        </div>

                        <p className="text-gray-700 dark:text-slate-300 font-medium mb-4">
                            We encountered an unexpected error. The game state may be corrupted.
                        </p>

                        {this.state.error && this.state.errorInfo && (
                            <details className="mb-4 bg-red-50 dark:bg-red-950/50 p-3 rounded-xl border-2 border-red-300 dark:border-red-700">
                                <summary className="cursor-pointer font-mono text-sm font-bold text-red-700 dark:text-red-300 hover:text-red-900">
                                    Error Details
                                </summary>
                                <pre className="mt-2 text-xs text-red-800 dark:text-red-200 overflow-auto max-h-48 whitespace-pre-wrap break-words">
                                    {this.state.error.toString()}
                                    {'\n\n'}
                                    {this.state.errorInfo?.componentStack}
                                </pre>
                            </details>
                        )}

                        <div className="flex gap-3">
                            <button
                                onClick={this.resetError}
                                className="flex-1 btn-primary py-2.5 px-4 flex items-center justify-center gap-2"
                            >
                                <RotateCcw size={18} />
                                Try Again
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="flex-1 btn-secondary py-2.5 px-4"
                            >
                                Reload
                            </button>
                        </div>

                        <p className="text-xs text-gray-500 dark:text-slate-400 font-medium mt-4 text-center">
                            If this keeps happening, try clearing your browser cache or joining a different room.
                        </p>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
