import { create } from "zustand";

/** Client-only UI state. Do NOT mirror server entities here. */
type GatePhase =
  | "idle"
  | "confirming"
  | "submitting"
  | "reconciling";

type Viewport = "desktop" | "narrow";

interface StudioUiState {
  composerDraft: string;
  briefDraft: string;
  previewViewport: Viewport;
  gatePhase: GatePhase;
  chatStickyBottom: boolean;
  /** Studio left session rail collapsed (desktop). */
  sessionRailCollapsed: boolean;
  setComposerDraft: (v: string) => void;
  setBriefDraft: (v: string) => void;
  setPreviewViewport: (v: Viewport) => void;
  setGatePhase: (v: GatePhase) => void;
  setChatStickyBottom: (v: boolean) => void;
  setSessionRailCollapsed: (v: boolean) => void;
}

export const useStudioUiStore = create<StudioUiState>((set) => ({
  composerDraft: "",
  briefDraft: "",
  previewViewport: "desktop",
  gatePhase: "idle",
  chatStickyBottom: true,
  sessionRailCollapsed: false,
  setComposerDraft: (composerDraft) => set({ composerDraft }),
  setBriefDraft: (briefDraft) => set({ briefDraft }),
  setPreviewViewport: (previewViewport) => set({ previewViewport }),
  setGatePhase: (gatePhase) => set({ gatePhase }),
  setChatStickyBottom: (chatStickyBottom) => set({ chatStickyBottom }),
  setSessionRailCollapsed: (sessionRailCollapsed) =>
    set({ sessionRailCollapsed }),
}));
