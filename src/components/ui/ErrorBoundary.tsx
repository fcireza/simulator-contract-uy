import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="dark min-h-screen bg-canvas text-ink flex items-center justify-center p-8">
          <div className="max-w-md text-center space-y-4">
            <h1 className="font-round text-4xl font-bold text-down">Algo salió mal</h1>
            <p className="text-muted">Se produjo un error inesperado. Recargá la página o intentá de nuevo.</p>
            {this.state.error && (
              <pre className="text-xs text-left bg-surface rounded-2xl p-4 overflow-auto max-h-32 text-down">
                {this.state.error.message}
              </pre>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-11 cursor-pointer rounded-full bg-key px-6 font-round font-semibold text-on-key"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
