import { Component, Suspense, type ComponentType, type ReactNode } from "react";

class RemoteBoundary extends Component<{ name: string; children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 16, border: "1px dashed #ef4444", borderRadius: 12, color: "#b91c1c" }}>
          <strong>{this.props.name}</strong> 을(를) 불러오지 못했습니다.
          <div style={{ fontSize: 12, marginTop: 6, color: "#7f1d1d" }}>
            remote 개발 서버가 떠 있는지 확인하세요. ({this.state.error.message})
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Wraps a lazily-loaded remote with its own error boundary + suspense fallback,
// so one product failing to load never takes down the whole shell.
export function RemoteSlot({ name, component: Remote }: { name: string; component: ComponentType }) {
  return (
    <RemoteBoundary name={name}>
      <Suspense fallback={<div style={{ padding: 16, color: "#64748b" }}>{name} 로딩 중…</div>}>
        <Remote />
      </Suspense>
    </RemoteBoundary>
  );
}
