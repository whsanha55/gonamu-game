// app/page.tsx
import Link from "next/link";
import { AdSlot } from "@/components/ui/AdSlot";
import { Button } from "@/components/ui/Button";
import { TopBar } from "@/components/ui/TopBar";
import { Hero } from "@/components/landing/Hero";
import { FeatureStrip } from "@/components/landing/FeatureStrip";
import { GameTiles } from "@/components/landing/GameTiles";
import { Footer } from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <>
      <TopBar
        right={
          <>
            <div className="hidden items-center gap-2 sm:flex">
              <Button size="sm" variant="ghost">규칙</Button>
              <Button size="sm" variant="ghost">소개</Button>
            </div>
            <Link href="/play" className="btn sm primary">시작하기 →</Link>
          </>
        }
      >
        <div className="hidden items-center gap-1 md:flex">
          <Link href="/" aria-current="page" className="btn xs ghost" style={{ color: "var(--ink)" }}>홈</Link>
          <Link href="/play" className="btn xs ghost">게임</Link>
          <Link href="/play" className="btn xs ghost">관전</Link>
        </div>
      </TopBar>

      <main className="flex-1">
        <Hero />
        <FeatureStrip />
        <div style={{ padding: "12px 48px" }}>
          <AdSlot label="Google Ads · Horizontal" w={970} h={90} />
        </div>
        <GameTiles />
        <Footer />
      </main>
    </>
  );
}
