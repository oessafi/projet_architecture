import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null, info: null }
  }

  componentDidCatch(error, info) {
    // Save to state so we can render a fallback UI
    this.setState({ error, info })
    // Also log to console for debugging
    console.error('[ErrorBoundary] caught error', error, info)
  }

  render() {
    const { error } = this.state
    if (error) {
      return (
        <div style={{ padding: 24, color: '#fff', background: '#3a3a3a', minHeight: '100vh' }}>
          <h2>Une erreur est survenue</h2>
          <p style={{ whiteSpace: 'pre-wrap' }}>{String(error && error.toString())}</p>
          <details style={{ whiteSpace: 'pre-wrap', marginTop: 12 }}>
            {this.state.info?.componentStack}
          </details>
        </div>
      )
    }
    return this.props.children
  }
}
