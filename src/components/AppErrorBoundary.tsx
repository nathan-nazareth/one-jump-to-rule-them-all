import {Component, type ErrorInfo, type ReactNode} from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Last-resort boundary: keeps a crashed render from becoming a blank page and
 * offers a manual reload, since the game state lives outside React.
 */
export class AppErrorBoundary extends Component<Props, State> {
  state: State = {error: null};

  static getDerivedStateFromError(error: Error): State {
    return {error};
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('App crashed:', error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <h1 className="font-display text-xl font-bold text-amber-300">
            The road has crumbled
          </h1>
          <p className="max-w-md text-sm text-stone-300">
            Something went wrong while rendering the game. Reload to return to
            Bag End.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-amber-500 text-stone-950 font-bold hover:bg-amber-400"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
