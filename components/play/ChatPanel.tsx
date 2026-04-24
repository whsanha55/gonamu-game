"use client";

import { useState } from "react";

type ChatPermission = "all" | "spectators-blocked" | "all-blocked";

export function ChatPanel() {
  // TODO: #7 채팅 시스템 이슈에서 실제 채팅 로직으로 교체
  const [permission, setPermission] = useState<ChatPermission>("all");
  const [menuOpen, setMenuOpen] = useState(false);

  const isBlocked = permission === "all-blocked";

  return (
    <div className="flex flex-col" style={{ borderTop: "1px solid var(--line-2)" }}>
      <div
        className="row"
        style={{
          padding: "10px 12px",
          borderBottom: "1px solid var(--line-2)",
          justifyContent: "space-between",
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 600 }}>CHAT</span>
        <div className="relative">
          <button
            type="button"
            className="muted small"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            ⋯
          </button>
          {menuOpen && (
            <div
              style={{
                position: "absolute",
                right: 0,
                top: "100%",
                background: "#fff",
                border: "1px solid var(--line-2)",
                borderRadius: 6,
                boxShadow: "var(--shadow)",
                zIndex: 10,
                minWidth: 140,
              }}
            >
              {(["all", "spectators-blocked", "all-blocked"] as ChatPermission[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPermission(p);
                    setMenuOpen(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "8px 12px",
                    fontSize: 12,
                    border: "none",
                    background: permission === p ? "var(--bg-2)" : "transparent",
                    cursor: "pointer",
                  }}
                >
                  {p === "all"
                    ? "모두 허용"
                    : p === "spectators-blocked"
                      ? "관전자 차단"
                      : "전체 차단"}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        style={{
          flex: 1,
          padding: "8px 12px",
          minHeight: 80,
          opacity: isBlocked ? 0.4 : 1,
        }}
      >
        {isBlocked ? (
          <div className="muted small" style={{ textAlign: "center", padding: 16 }}>
            채팅이 차단되었습니다
          </div>
        ) : (
          <div className="small muted">아직 메시지가 없습니다</div>
        )}
      </div>

      {!isBlocked && (
        <div style={{ padding: "8px 12px", borderTop: "1px solid var(--line-2)" }}>
          <input
            className="input"
            placeholder="메시지 입력..."
            style={{ fontSize: 12 }}
          />
        </div>
      )}
    </div>
  );
}
