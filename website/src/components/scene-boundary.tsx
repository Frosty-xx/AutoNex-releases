"use client";

import { Component, type ReactNode } from "react";

/** A 3D scene that fails to load gives way to its still picture instead of breaking the page. */
export default class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error("3D scene unavailable", error); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
