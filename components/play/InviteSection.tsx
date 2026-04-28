"use client";

import { useState } from "react";

interface InviteSectionProps {
  code: string;
}

export function InviteSection({ code }: InviteSectionProps) {
  const [copied, setCopied] = useState(false);

  const inviteUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/play/janggi/room/${code}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteUrl);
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
          value={inviteUrl}
          style={{ flex: 1, fontSize: 13 }}
        />
        <button type="button" className="btn sm" onClick={handleCopy}>
          {copied ? "복사됨" : "복사"}
        </button>
      </div>
      <div className="muted small" style={{ marginTop: 6 }}>
        이 링크를 친구에게 공유하세요
      </div>
    </div>
  );
}
