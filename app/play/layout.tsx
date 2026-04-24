import type { ReactNode } from "react";
import Link from "next/link";
import { TopBar } from "@/components/ui/TopBar";

export default function PlayLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        right={
          <Link href="/play" className="btn sm primary">
            게임 선택
          </Link>
        }
      >
        <div className="row gap-4">
          <Link href="/" className="btn xs ghost">
            홈
          </Link>
          <Link href="/play" className="btn xs ghost" style={{ color: "var(--ink)" }}>
            게임
          </Link>
        </div>
      </TopBar>
      <main className="flex-1">{children}</main>
    </div>
  );
}
