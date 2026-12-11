import React, { useEffect, useRef } from 'react';
import {
  HalftonePrismHandle,
  HalftonePrismPreset,
  mountHalftonePrism,
} from '../lib/halftonePrism.js';

interface HalftonePrismCanvasProps {
  preset?: HalftonePrismPreset;
  fill?: string;
  ink?: string;
  dotSize?: number;
  mobileDotSize?: number;
  mobileBelow?: number;
  rate?: number;
  frame?: 'auto' | 'still';
  crop?: 'none' | 'bottom-half';
  className?: string;
}

export function HalftonePrismCanvas({
  preset = 'R19 · Long jack 2',
  fill = '#EBE7E1',
  ink = '#341106',
  dotSize = 7.4,
  mobileDotSize = 8,
  mobileBelow = 767,
  rate = 6,
  frame = 'auto',
  crop = 'none',
  className = '',
}: HalftonePrismCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<HalftonePrismHandle | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    handleRef.current = mountHalftonePrism(canvas, {
      preset,
      fill,
      ink,
      cell: dotSize,
      mobileCell: mobileDotSize,
      mobileBelow,
      rate,
      frame,
    });
    return () => {
      handleRef.current?.destroy();
      handleRef.current = null;
    };
  }, []);

  useEffect(() => {
    handleRef.current?.update({
      preset,
      fill,
      ink,
      cell: dotSize,
      mobileCell: mobileDotSize,
      mobileBelow,
      rate,
      frame,
    });
  }, [preset, fill, ink, dotSize, mobileDotSize, mobileBelow, rate, frame]);

  const aspectRatioStyle: React.CSSProperties = {
    aspectRatio:
      crop === 'bottom-half'
        ? preset === 'R21 · Field Turn trio'
          ? '16 / 7'
          : '2 / 1'
        : preset === 'R21 · Field Turn trio'
        ? '8 / 7'
        : '1 / 1',
  };

  return (
    <div
      aria-hidden="true"
      style={aspectRatioStyle}
      className={`relative w-full h-full overflow-hidden pointer-events-none select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className={`absolute left-0 top-0 block w-full ${
          crop === 'bottom-half' ? 'h-[200%]' : 'h-full'
        }`}
      />
    </div>
  );
}
