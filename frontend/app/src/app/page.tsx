import { MarketingLayout } from "@/features/marketing/marketing-layout";
import { MarketingHome } from "@/features/marketing/marketing-home";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Atoms — 说话生成可预览站点",
  description: "用一句话说明受众与动作，进入工作台预览并发布。",
};

export default function MarketingHomePage() {
  return (
    <MarketingLayout>
      <MarketingHome />
    </MarketingLayout>
  );
}
