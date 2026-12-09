import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred while rendering this page.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render error:', error, info);
  }

  private getInvitationBackUrl(): string {
    try {
      const params = new URLSearchParams(window.location.search);
      const slug = params.get('c');
      if (slug) {
        return `${window.location.pathname}?c=${encodeURIComponent(slug)}`;
      }
      return window.location.pathname || '/';
    } catch {
      return '/';
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-[#FAF8F5] px-4 py-10 text-stone-800">
          <div
            role="alert"
            className="w-full max-w-md rounded-xl border border-rose-200 bg-white p-6 shadow-sm"
          >
            <p className="text-[11px] font-semibold tracking-[0.16em] text-rose-700 uppercase">
              Page Error
            </p>
            <h1 className="mt-1 font-serif-editorial text-2xl font-medium text-stone-900">
              Could not display this view
            </h1>
            <p className="mt-2 rounded-lg border border-rose-100 bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-900">
              {this.state.errorMessage}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => window.location.assign(this.getInvitationBackUrl())}
                className="min-h-[44px] rounded-lg bg-stone-900 px-4 text-xs font-medium text-white transition-colors hover:bg-stone-800"
              >
                &larr; Back to Invitation
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] rounded-lg border border-stone-300 bg-white px-4 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
