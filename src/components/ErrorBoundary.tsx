import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f5faf6] px-4">
          <div className="max-w-lg w-full bg-white border border-[#d6e8dc] rounded-2xl p-8 text-center shadow-sm">
            <h1 className="text-xl font-bold text-[#155d2c] mb-2">
              काही तांत्रिक अडचण आली आहे / Something went wrong
            </h1>
            <p className="text-sm text-slate-600 mb-6 break-words">
              {this.state.errorMessage.includes('Quota exceeded')
                ? 'Firebase daily free-tier quota was reached. Please try again tomorrow or contact the administrator.'
                : 'कृपया पृष्ठ पुन्हा लोड करा किंवा आम्हाला 9370589002 वर संपर्क साधा.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-[#196e35] text-white text-sm font-semibold hover:bg-[#13572a] transition-colors cursor-pointer"
            >
              पुन्हा लोड करा / Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
