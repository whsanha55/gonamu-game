"use client";

import { useState } from "react";

export function InviteSection() {
  // TODO: #6 친구 모드 이슈에서 실제 초대 로직으로 교체
  const [copied, setCopied] = useState(false);
  const dummyCode = "ABCD-1234";

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://gonamu.game/play/janggi/room/${dummyCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>초대 링크</div>
      <div className="row gap-8">
        <input
          className="input mono"
          readOnly
          value={`gonamu.game/r/${dummyCode}`}
          style={{ flex: 1, fontSize: 13 }}
        />
        <button type="button" className="btn sm" onClick={handleCopy}>
          {copied ? "복사됨 ✓" : "복사"}
        </button>
      </div>
      <div className="muted small" style={{ marginTop: 6 }}>
        이 링크를 친구에게 공유하세요
      </div>
    </div>
  );
}
