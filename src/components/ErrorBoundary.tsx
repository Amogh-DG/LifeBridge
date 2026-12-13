import { Component, type ReactNode } from 'react';
import { en } from '../i18n/en';
import { hi } from '../i18n/hi';

// If anything fails to draw, keep 112 on screen. Outside the language provider, so both languages show.
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <a
        href="tel:112"
        className="m-4 block rounded-full bg-critical px-6 py-3 text-center text-sm font-bold text-on-critical"
      >
        {en.call112} · <span lang="hi">{hi.call112}</span>
      </a>
    );
  }
}
