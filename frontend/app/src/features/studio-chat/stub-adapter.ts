import type { ChatModelAdapter } from "@assistant-ui/react";

/** Local stub until Nest AI SDK stream is wired (C1). */
export const stubChatModelAdapter: ChatModelAdapter = {
  async *run() {
    const text =
      "（脚手架）assistant-ui 已接入。下一步用 Vercel AI SDK 流式接到 Worker / Deep Agents。";
    for (let i = 0; i < text.length; i += 8) {
      yield {
        content: [{ type: "text" as const, text: text.slice(0, i + 8) }],
      };
      await new Promise((r) => setTimeout(r, 16));
    }
  },
};
