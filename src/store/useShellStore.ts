import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type AppPhase = 'menu' | 'selection' | 'setup' | 'game';
export type MenuOverlay = 'none' | 'about' | 'settings' | 'saves';
export type MapVersionId = 'new' | 'old';

export interface MenuSettings {
  soundOn: boolean;
  animationsOn: boolean;
  uiScale: number;
  mapVersion: MapVersionId;
}

export const DEFAULT_MENU_SETTINGS: MenuSettings = {
  soundOn: true,
  animationsOn: true,
  uiScale: 100,
  mapVersion: 'new',
};

interface ShellState {
  phase: AppPhase;
  overlay: MenuOverlay;
  selectedMapCountry: string | null;
  tutorialStage: number;
  tutorialDone: boolean;
  menuSettings: MenuSettings;
  setPhase: (phase: AppPhase) => void;
  setOverlay: (overlay: MenuOverlay) => void;
  selectMapCountry: (id: string | null) => void;
  startTutorial: () => void;
  advanceTutorial: () => void;
  skipTutorial: () => void;
  updateMenuSettings: (patch: Partial<MenuSettings>) => void;
  resetTutorialProgress: () => void;
}

export const TOTAL_TUTORIAL_STAGES = 8;

export const useShellStore = create<ShellState>()(
  persist(
    (set) => ({
      phase: 'menu',
      overlay: 'none',
      selectedMapCountry: null,
      tutorialStage: 0,
      tutorialDone: false,
      menuSettings: DEFAULT_MENU_SETTINGS,

      setPhase: (phase) => set(() => ({ phase, overlay: 'none' })),
      setOverlay: (overlay) => set(() => ({ overlay })),
      selectMapCountry: (id) => set(() => ({ selectedMapCountry: id })),

      startTutorial: () => set(() => ({ tutorialStage: 1 })),
      advanceTutorial: () =>
        set((s) => {
          if (s.tutorialStage <= 0) return {};
          if (s.tutorialStage >= TOTAL_TUTORIAL_STAGES) {
            return { tutorialStage: 0, tutorialDone: true };
          }
          return { tutorialStage: s.tutorialStage + 1 };
        }),
      skipTutorial: () => set(() => ({ tutorialStage: 0, tutorialDone: true })),
      resetTutorialProgress: () => set(() => ({ tutorialDone: false, tutorialStage: 1 })),
      updateMenuSettings: (patch) =>
        set((s) => ({ menuSettings: { ...s.menuSettings, ...patch } })),
    }),
    {
      name: 'rpdcg-shell-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        menuSettings: state.menuSettings,
        tutorialDone: state.tutorialDone,
      }) as unknown as ShellState,
    },
  ),
);
