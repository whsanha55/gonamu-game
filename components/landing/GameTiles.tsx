import Link from "next/link";
import { MiniJanggiPreview } from "./previews/MiniJanggiPreview";
import { MiniOmokPreview } from "./previews/MiniOmokPreview";
import { MiniChessPreview } from "./previews/MiniChessPreview";

type GameId = "janggi" | "omok" | "chess";

const GAMES: ReadonlyArray<{
  id: GameId;
  ko: string;
  en: string;
  desc: string;
}> = [
  { id: "janggi", ko: "장기", en: "Janggi", desc: "한국 전통 전략" },
  { id: "omok", ko: "오목", en: "Omok", desc: "가장 빠르게 배우는 수읽기" },
  { id: "chess", ko: "체스", en: "Chess", desc: "64칸 위의 고전" },
];

function Preview({ id }: { id: GameId }) {
  if (id === "janggi") return <MiniJanggiPreview />;
  if (id === "omok") return <MiniOmokPreview showLast={false} />;
  return <MiniChessPreview />;
}

export function GameTiles() {
  return (
    <section className="px-12 pb-16 pt-8">
      <div
        className="row"
        style={{ justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}
      >
        <h2 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>
          어떤 판을 펼칠까요
        </h2>
        <Link href="/play" className="btn sm ghost">모두 보기 →</Link>
      </div>
      <div className="grid grid-cols-1 gap-[18px] md:grid-cols-3">
        {GAMES.map((g) => (
          <Link
            key={g.id}
            href={`/play?game=${g.id}`}
            aria-label={`${g.ko} 바로 두기`}
            className="group block overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)]"
            style={{
              background: "#fff",
              borderRadius: 10,
              border: "1px solid var(--line-2)",
            }}
          >
            <div
              className="flex items-center justify-center"
              style={{
                aspectRatio: "4/3",
                padding: 22,
                background: "var(--bg-2)",
              }}
            >
              <div style={{ width: "88%" }}>
                <Preview id={g.id} />
              </div>
            </div>
            <div
              className="flex items-center justify-between"
              style={{
                padding: "14px 18px",
                borderTop: "1px solid var(--line-2)",
              }}
            >
              <div>
                <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em" }}>
                  {g.ko}
                </div>
                <div className="muted small" style={{ marginTop: 2 }}>
                  {g.desc}
                </div>
              </div>
              <div className="caps muted">{g.en}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
