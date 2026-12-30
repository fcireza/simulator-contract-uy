import { Component, type ErrorInfo, type ReactNode } from 'react';
import type { Locale } from '../../seo/routes';

const TEXT = {
  es: {
    title: 'Algo salió mal',
    body: 'Se produjo un error inesperado. Recargá la página o intentá de nuevo.',
    reload: 'Recargar página',
  },
  en: {
    title: 'Something went wrong',
    body: 'An unexpected error happened. Reload the page or try again.',
    reload: 'Reload page',
  },
};

interface ErrorBoundaryProps {
  children: ReactNode;
  locale: Locale;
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
      const text = TEXT[this.props.locale];
      return (
        <div className="dark min-h-screen bg-canvas text-ink flex items-center justify-center p-8">
          <div className="max-w-md text-center space-y-4">
            <h1 className="font-round text-4xl font-bold text-down">{text.title}</h1>
            <p className="text-muted">{text.body}</p>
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
              {text.reload}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
