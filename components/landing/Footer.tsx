// components/landing/Footer.tsx
export function Footer() {
  return (
    <footer
      className="small muted flex justify-between"
      style={{
        borderTop: "1px solid var(--line-2)",
        padding: "20px 48px",
      }}
    >
      <span>© 2026 고나무</span>
      <span className="mono">v0.1</span>
    </footer>
  );
}
