import type { ReactNode } from "react";
import { Logo } from "./Logo";

export interface TopBarProps {
  children?: ReactNode;
  right?: ReactNode;
}

export function TopBar({ children, right }: TopBarProps) {
  return (
    <header className="flex h-[60px] flex-shrink-0 items-center justify-between border-b border-line-2 bg-white px-7">
      <div className="row gap-20">
        <Logo />
        <div className="row gap-4">{children}</div>
      </div>
      <div className="row gap-8">{right}</div>
    </header>
  );
}
