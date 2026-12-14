import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "工作台 — Atoms",
  description: "用 brief 生成可预览的多页站",
  robots: { index: false, follow: false },
};

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
