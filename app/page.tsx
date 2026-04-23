import { AdSlot } from "@/components/ui/AdSlot";
import { Button } from "@/components/ui/Button";
import { Chip, Dot } from "@/components/ui/Chip";
import { TopBar } from "@/components/ui/TopBar";

export default function Home() {
  return (
    <>
      <TopBar
        right={
          <>
            <Button size="sm" variant="ghost">규칙</Button>
            <Button size="sm" variant="ghost">소개</Button>
            <Button size="sm" variant="primary">시작하기 →</Button>
          </>
        }
      >
        <Button size="xs" variant="ghost" style={{ color: "var(--ink)" }}>홈</Button>
        <Button size="xs" variant="ghost">게임</Button>
        <Button size="xs" variant="ghost">관전</Button>
      </TopBar>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
        <Chip variant="live">
          <Dot pulse /> 셋업 완료
        </Chip>
        <h1 className="serif text-4xl font-semibold tracking-tight sm:text-5xl">
          반상<span className="text-ink-3">(盤上)</span>에서 —
          <br />
          <span className="text-accent">천천히, 한 수.</span>
        </h1>
        <p className="muted max-w-md text-balance">
          장기 · 오목 · 체스를 친구와 함께. <br />
          가입 없이 바로 두기, AI 대국, 온라인 초대까지.
        </p>
        <div className="flex gap-2">
          <Button variant="primary" size="lg">바로 두기</Button>
          <Button size="lg">룸 만들고 초대</Button>
        </div>
        <div className="w-full max-w-4xl">
          <AdSlot label="Leaderboard" w={970} h={90} />
        </div>
        <p className="caps muted mono">gonamu-game · §2 design system extracted</p>
      </main>
    </>
  );
}
