import { Component, Suspense } from "react";
import { Link } from "react-router-dom";
import EmptyState from "./EmptyState";

/** Waits for a page. When a page breaks it says so, instead of leaving an empty screen. The next address starts again. */
export default class PageBoundary extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidUpdate({ place }) {
    if (this.state.broken && place !== this.props.place) this.setState({ broken: false });
  }

  render() {
    if (!this.state.broken) return <Suspense fallback={this.props.fallback}>{this.props.children}</Suspense>;
    return (
      <EmptyState title="This page did not open" text="Something went wrong on our side. Reload the page. If it happens again, tell us what you did.">
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary">Reload the page</button>
        <Link to="/contribute?type=issue" className="btn btn-secondary">Tell us</Link>
      </EmptyState>
    );
  }
}
