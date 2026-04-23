const FEATURES: ReadonlyArray<readonly [string, string]> = [
  ["가입 없음", "바로 시작"],
  ["4가지 모드", "로컬 · AI · 친구 · 관전"],
  ["실시간 채팅", "판 위에서 대화"],
  ["3가지 게임", "장기 · 오목 · 체스"],
];

export function FeatureStrip() {
  return (
    <div
      className="mx-12 my-6 grid grid-cols-2 md:grid-cols-4"
      style={{
        borderTop: "1px solid var(--line-2)",
        borderBottom: "1px solid var(--line-2)",
      }}
    >
      {FEATURES.map(([title, subtitle], i) => (
        <div
          key={title}
          style={{
            padding: "22px 20px",
            borderLeft: i === 0 ? "none" : "1px solid var(--line-2)",
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em" }}>
            {title}
          </div>
          <div className="muted small" style={{ marginTop: 4 }}>
            {subtitle}
          </div>
        </div>
      ))}
    </div>
  );
}
