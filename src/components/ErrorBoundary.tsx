import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let displayMessage = 'Something went wrong while rendering this view.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string' && parsed.error.length > 0) {
        displayMessage = parsed.error;
      }
    } catch {
      if (error.message) {
        displayMessage = error.message;
      }
    }
    return { hasError: true, message: displayMessage };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--t-canvas)] px-5 text-[var(--t-ink)]">
          <div className="max-w-md rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] p-6 text-center space-y-4">
            <h1 className="font-editorial text-2xl font-medium text-[var(--t-ink-strong)]">
              Unable to load view
            </h1>
            <p className="text-sm text-[var(--t-ink-soft)] break-words">{this.state.message}</p>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleReset}
                className="rounded-sm bg-[var(--t-btn-bg)] px-4 py-2 text-xs font-medium text-[var(--t-btn-ink)] hover:bg-[var(--t-btn-hover)] cursor-pointer"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-sm border border-[var(--t-line)] px-4 py-2 text-xs font-medium text-[var(--t-ink)] hover:border-[var(--t-accent)] cursor-pointer"
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
