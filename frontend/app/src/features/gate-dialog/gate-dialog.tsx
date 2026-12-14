"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";

type Intent = "publish" | "update" | "unpublish";

export function GateDialog(props: {
  open: boolean;
  intent: Intent;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const title =
    props.intent === "publish"
      ? "确认发布到公网？"
      : props.intent === "update"
        ? "确认更新公网版本？"
        : "确认取消公开？";

  return (
    <Dialog.Root
      open={props.open}
      onOpenChange={(o) => {
        if (!o) props.onCancel();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-stone-900/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(92vw,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-stone-200 bg-white p-5 shadow-lg">
          <Dialog.Title className="font-display text-xl">{title}</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-stone-600">
            未确认或关闭对话框不会改动公网。超时未批视为放弃。
          </Dialog.Description>
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={props.onCancel}>
              取消
            </Button>
            <Button
              type="button"
              disabled={props.busy}
              onClick={props.onConfirm}
            >
              {props.busy ? "提交中…" : "确认"}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
