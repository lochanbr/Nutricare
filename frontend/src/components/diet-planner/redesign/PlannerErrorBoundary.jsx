import { Component } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export class PlannerErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected planner error',
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-3xl border border-chilli/35 bg-clinical-white p-6 text-center text-forest-night space-y-3"
        >
          <AlertTriangle className="mx-auto h-6 w-6 text-chilli" />
          <h3 className="font-display text-lg font-semibold">
            {this.props.fallbackTitle || 'Something went wrong in this planner section'}
          </h3>
          <p className="text-xs text-forest-night/75">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="nc-focus-ring inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-forest-night px-4 py-2 text-xs font-semibold text-lime cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{this.props.retryLabel || 'Try again'}</span>
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
