"use client";

import { use, useState } from "react";
import Link from "next/link";
import { isValidGame, GAMES } from "@/lib/games";
import { ModeCard, type GameMode } from "@/components/play/ModeCard";
import { InviteSection } from "@/components/play/InviteSection";
import { DifficultyChips, type Difficulty } from "@/components/play/DifficultyChips";
import { ModePreview } from "@/components/play/ModePreview";

const MODES: { id: GameMode; label: string; desc: string }[] = [
  { id: "local", label: "로컬 대국", desc: "같은 화면에서 번갈아 두기" },
  { id: "ai", label: "AI 대국", desc: "컴퓨터와 연습" },
  { id: "friend", label: "친구 초대", desc: "링크로 친구 초대" },
  { id: "spectate", label: "관전", desc: "진행 중인 판 구경" },
];

export default function ModePage({
  params,
}: {
  params: Promise<{ game: string }>;
}) {
  const { game } = use(params);
  const [mode, setMode] = useState<GameMode>("local");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");

  if (!isValidGame(game)) {
    return (
      <div className="flex flex-1 items-center justify-center" style={{ padding: 40 }}>
        <div className="text-center">
          <div style={{ fontSize: 18, fontWeight: 600 }}>게임을 찾을 수 없습니다</div>
          <Link href="/play" className="btn sm" style={{ marginTop: 16 }}>
            게임 선택으로 돌아가기
          </Link>
        </div>
      </div>
    );
  }

  const config = GAMES[game];

  return (
    <div className="flex" style={{ minHeight: "calc(100vh - 60px)" }}>
      <div className="flex flex-1 flex-col" style={{ padding: "32px 40px" }}>
        <nav className="row gap-6 muted small" style={{ marginBottom: 24 }}>
          <Link href="/play" className="muted" style={{ textDecoration: "none" }}>
            게임 선택
          </Link>
          <span>›</span>
          <span style={{ color: "var(--ink)" }}>{config.name} · 모드 선택</span>
        </nav>

        <div
          className="grid"
          style={{
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            maxWidth: 480,
          }}
        >
          {MODES.map((m) => (
            <ModeCard
              key={m.id}
              mode={m.id}
              label={m.label}
              desc={m.desc}
              selected={mode === m.id}
              onClick={() => setMode(m.id)}
            />
          ))}
        </div>

        {mode === "friend" && <InviteSection />}
        {mode === "ai" && (
          <DifficultyChips value={difficulty} onChange={setDifficulty} />
        )}

        <div style={{ marginTop: 32, maxWidth: 480 }}>
          <Link
            href={`/play/${game}/room/DUMMY-CODE`}
            className="btn primary lg block"
            style={{ textAlign: "center" }}
          >
            대국 시작 →
          </Link>
        </div>
      </div>

      <ModePreview game={game} mode={mode} difficulty={difficulty} />
    </div>
  );
}
