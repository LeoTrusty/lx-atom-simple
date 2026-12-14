"use client";

import { AccountMenu } from "@/features/auth/account-menu";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const CASE_HREF = "https://typeui.sh/design-skills";

export function MarketingHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-20 border-b backdrop-blur transition-[background-color,border-color,box-shadow] duration-300",
        scrolled
          ? "border-stone-300/90 bg-[#f6f3ee]/95 shadow-[0_1px_0_rgba(28,25,23,0.06)]"
          : "border-stone-200/70 bg-[#f6f3ee]/85 shadow-none",
      )}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 md:px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-stone-900 transition-opacity hover:opacity-80"
        >
          Atoms
        </Link>
        <nav className="flex items-center gap-1 text-sm text-stone-600 sm:gap-2">
          <NavText href="/about">关于</NavText>
          <NavText href={CASE_HREF} external>
            全部案例
          </NavText>
          <NavText href="/p">工作台</NavText>
          <Link
            href="/#create"
            className="ml-1 rounded-md bg-stone-900 px-3 py-1.5 text-stone-50 transition-[transform,background-color] duration-200 hover:bg-stone-800 active:scale-[0.98]"
          >
            开始创作
          </Link>
          <AccountMenu loggedOut="login" />
        </nav>
      </div>
    </header>
  );
}

function NavText({
  href,
  children,
  external,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  const className =
    "relative px-2 py-1.5 transition-colors duration-200 hover:text-stone-900 after:absolute after:inset-x-2 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-stone-800 after:transition-transform after:duration-200 hover:after:scale-x-100";

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
