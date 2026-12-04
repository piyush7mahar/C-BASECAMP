import React from 'react';
import { Link } from 'react-router-dom';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('CKB render error:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="page runtime-error" role="alert">
        <p className="eyebrow">APPLICATION ERROR</p>
        <h1>This page could not render.</h1>
        <p>The rest of the site is still available. Return home and try the action again.</p>
        <pre>{String(this.state.error?.message || this.state.error)}</pre>
        <Link className="btn-outline" to="/" onClick={() => this.setState({ error: null })}>Return home</Link>
      </div>
    );
  }
}
