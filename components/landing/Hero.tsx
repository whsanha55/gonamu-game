// components/landing/Hero.tsx
import Link from "next/link";
import { MiniOmokPreview } from "./previews/MiniOmokPreview";

export function Hero() {
  return (
    <section className="grid grid-cols-1 items-center gap-12 px-12 pb-12 pt-[72px] lg:grid-cols-[1.1fr_1fr]">
      <div>
        <div className="caps muted" style={{ marginBottom: 18 }}>
          장기 · 오목 · 체스
        </div>
        <h1 className="hero-title">
          반상(盤上)에서
          <br />
          <span style={{ color: "var(--accent)" }}>천천히, 한 수.</span>
        </h1>
        <p
          className="muted"
          style={{
            fontSize: 17,
            lineHeight: 1.6,
            color: "var(--ink-2)",
            maxWidth: 460,
            marginTop: 22,
          }}
        >
          친구를 초대하거나, 같은 화면에서 번갈아 두거나, AI와 연습하거나,
          진행 중인 판을 구경하세요. 가입 없이 바로 시작할 수 있습니다.
        </p>
        <div className="row gap-10" style={{ marginTop: 28 }}>
          <Link href="/play" className="btn primary lg">바로 두기</Link>
          <Link href="/play" className="btn lg">룸 만들고 초대</Link>
        </div>
        <div className="row gap-20 small muted" style={{ marginTop: 20, flexWrap: "wrap" }}>
          <span className="row gap-6">
            <span className="dot pulse" style={{ color: "var(--accent)" }} />
            지금 접속 2,148
          </span>
          <span>진행중 317판</span>
          <span>관전 가능 14</span>
        </div>
      </div>

      <div
        className="relative overflow-hidden"
        style={{
          aspectRatio: "1",
          background: "var(--bg-2)",
          borderRadius: 10,
          border: "1px solid var(--line-2)",
        }}
      >
        <div className="absolute inset-8 flex items-center justify-center">
          <div style={{ width: "100%" }}>
            <MiniOmokPreview />
          </div>
        </div>
        <div
          className="mono small muted absolute flex justify-between"
          style={{ bottom: 14, left: 16, right: 16 }}
        >
          <span>OMOK · 5-IN-A-ROW</span>
          <span>TURN 8</span>
        </div>
      </div>
    </section>
  );
}
