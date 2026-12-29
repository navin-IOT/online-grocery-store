import React from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  declare props: Readonly<ErrorBoundaryProps>;
  state: ErrorBoundaryState = { hasError: false, message: '' };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application render error:', error, info.componentStack);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleResetAndReload = (): void => {
    window.location.reload();
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-[100dvh] bg-[#fcf9f8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#e5e2e1] shadow-sm p-6 sm:p-8 text-center space-y-5">
          <div className="space-y-2">
            <h1 className="text-lg font-extrabold text-[#1c1b1b]">
              Something went wrong loading FrutGo
            </h1>
            <p className="text-xs text-[#6f7a70] leading-relaxed">
              {this.state.message}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-[#006a3b] hover:bg-[#005530] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Page</span>
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl border border-[#e5e2e1] hover:bg-[#f6f3f2] text-[#1c1b1b] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Session</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
