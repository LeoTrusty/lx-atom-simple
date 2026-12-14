import { AppShell } from "@/components/app-shell";

export default function WorkbenchLoading() {
  return (
    <AppShell>
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
        <span
          className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-stone-800"
          aria-hidden
        />
        <p className="font-display text-2xl text-stone-900">工作台</p>
        <p className="text-sm text-stone-600" role="status">
          加载中…
        </p>
      </div>
    </AppShell>
  );
}
