import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('EDGE UI ERROR:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const title = this.props.title || 'Something went wrong.';
      const description = this.props.description || 'Module failed to load.';

      return (
        <div className="p-10 min-h-[320px] flex flex-col items-center justify-center text-center">
          <h1 className="text-xl font-bold text-[var(--shell-text)]">{title}</h1>
          <p className="text-sm text-[var(--shell-text-muted)] mt-2 max-w-md">{description}</p>
          {this.props.onReset && (
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, error: null });
                this.props.onReset?.();
              }}
              className="mt-6 px-4 py-2 text-sm font-semibold rounded-lg bg-[#FF8A00] text-white cursor-pointer"
            >
              Try again
            </button>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
