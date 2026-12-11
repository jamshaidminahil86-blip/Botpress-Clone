export interface MobiusHandle {
  setPreset?: (preset: string) => void;
  set?: (opts: Record<string, unknown>) => void;
  get?: () => Record<string, unknown>;
  destroy?: () => void;
}

export const MobiusHero: {
  mount: (el: HTMLElement, opts?: Record<string, unknown>) => MobiusHandle;
  mountNow?: (el: HTMLElement, opts?: Record<string, unknown>) => MobiusHandle;
  centerVwFor: (opts: Record<string, unknown>, w: number, h: number) => number;
} | null;
