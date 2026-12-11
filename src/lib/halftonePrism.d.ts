export type HalftonePrismPreset = 'R19 · Long jack 2' | 'R21 · Field Turn trio';

export interface HalftonePrismOptions {
  preset: HalftonePrismPreset;
  fill?: string;
  ink?: string;
  cell?: number;
  mobileCell?: number;
  mobileBelow?: number;
  rate?: number;
  frame?: 'auto' | 'still';
}

export interface HalftonePrismHandle {
  update: (opts: HalftonePrismOptions) => void;
  destroy: () => void;
}

export function mountHalftonePrism(
  canvas: HTMLCanvasElement,
  opts: HalftonePrismOptions
): HalftonePrismHandle;
