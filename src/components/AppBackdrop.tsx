export function AppBackdrop() {
  return (
    <div aria-hidden="true" className="app-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="app-backdrop-base" />
      <div className="app-backdrop-grain" />
      <div className="app-backdrop-drafting" />
    </div>
  );
}
