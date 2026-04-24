"use client";

import { AdSlot } from "@/components/ui/AdSlot";
import { Chip } from "@/components/ui/Chip";
import { Dot } from "@/components/ui/Chip";
import { DUMMY_LIVE_SPECTATORS } from "@/lib/dummy-data";

export function LivePanel() {
  return (
    <aside
      className="flex flex-col"
      style={{
        width: 260,
        flexShrink: 0,
        padding: "20px 16px",
        borderLeft: "1px solid var(--line-2)",
      }}
    >
      <div className="row gap-6" style={{ marginBottom: 16 }}>
        <Chip variant="live">
          <Dot pulse style={{ color: "var(--accent)" }} />
          LIVE
        </Chip>
        <span className="muted small">관전 가능</span>
      </div>

      <div className="flex flex-col gap-8">
        {DUMMY_LIVE_SPECTATORS.map((match, i) => (
          <div
            key={i}
            style={{
              padding: "8px 10px",
              borderRadius: 6,
              border: "1px solid var(--line-2)",
              background: "#fff",
            }}
          >
            <div className="row gap-6" style={{ marginBottom: 4 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{match.player1}</span>
              <span className="muted small">vs</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{match.player2}</span>
            </div>
            <div className="row gap-6 small muted">
              <span>{match.game}</span>
              <span>·</span>
              <span>{match.viewers}명 관전</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "auto" }}>
        <AdSlot label="Ad" w={240} h={200} />
      </div>
    </aside>
  );
}
