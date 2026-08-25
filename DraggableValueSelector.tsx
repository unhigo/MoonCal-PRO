import React, { useRef, useState, useEffect, useCallback } from 'react';
import { BsSolidIcon } from './BootstrapIcons';

export interface DraggableOption<T = any> {
  value: T;
  label: string;
  sublabel?: string;
}

export interface DraggableValueSelectorProps<T = number | string> {
  id?: string;
  value: T;
  onChange: (value: T) => void;
  options?: DraggableOption<T>[] | T[];
  min?: number;
  max?: number;
  step?: number;
  formatLabel?: (val: T) => string;
  formatSublabel?: (val: T) => string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showChevrons?: boolean;
  className?: string;
  label?: string;
  itemWidth?: number;
}

export function DraggableValueSelector<T extends number | string = number>({
  id,
  value,
  onChange,
  options: rawOptions,
  min = 2026,
  max = 2050,
  step = 1,
  formatLabel,
  formatSublabel,
  size = 'md',
  showChevrons = true,
  className = '',
  label,
  itemWidth: customItemWidth,
}: DraggableValueSelectorProps<T>) {
  // Normalize options array
  const options: DraggableOption<T>[] = React.useMemo(() => {
    if (rawOptions && rawOptions.length > 0) {
      return rawOptions.map((opt) => {
        if (typeof opt === 'object' && opt !== null && 'value' in opt) {
          return opt as DraggableOption<T>;
        }
        return {
          value: opt as T,
          label: formatLabel ? formatLabel(opt as T) : String(opt),
          sublabel: formatSublabel ? formatSublabel(opt as T) : undefined,
        };
      });
    }
    // Generate range if min and max are provided
    const list: DraggableOption<T>[] = [];
    for (let i = min; i <= max; i += step) {
      const val = i as unknown as T;
      list.push({
        value: val,
        label: formatLabel ? formatLabel(val) : String(val),
        sublabel: formatSublabel ? formatSublabel(val) : undefined,
      });
    }
    return list;
  }, [rawOptions, min, max, step, formatLabel, formatSublabel]);

  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const currentTranslateRef = useRef(0);
  const lastIndexRef = useRef(0);

  // Find index of current value
  const currentIndex = options.findIndex((opt) => opt.value === value);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;

  // Sizing configurations
  const itemWidth = customItemWidth || (size === 'xs' ? 44 : size === 'sm' ? 56 : size === 'md' ? 68 : 82);
  const heightClass = size === 'xs' ? 'h-9' : size === 'sm' ? 'h-11' : size === 'md' ? 'h-14' : 'h-16';
  const textClass = size === 'xs' ? 'text-xs' : size === 'sm' ? 'text-sm' : size === 'md' ? 'text-base font-bold' : 'text-lg font-extrabold';

  const [dragOffset, setDragOffset] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);

  // Trigger light haptic feedback if supported
  const triggerHaptic = useCallback(() => {
    try {
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(5);
      }
    } catch {
      // Ignore vibration errors
    }
  }, []);

  const selectIndex = useCallback(
    (idx: number, animate = true) => {
      const clamped = Math.max(0, Math.min(options.length - 1, idx));
      if (clamped !== safeIndex) {
        triggerHaptic();
        onChange(options[clamped].value);
      }
      setDragOffset(0);
    },
    [options, safeIndex, onChange, triggerHaptic]
  );

  // Pointer event handlers for silky smooth drag
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    currentTranslateRef.current = 0;
    lastIndexRef.current = safeIndex;
    setIsInteracting(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - startXRef.current;
    currentTranslateRef.current = deltaX;
    setDragOffset(deltaX);

    // Calculate nearest virtual index during drag
    const indexDelta = -Math.round(deltaX / itemWidth);
    const targetIndex = Math.max(0, Math.min(options.length - 1, lastIndexRef.current + indexDelta));

    if (targetIndex !== safeIndex) {
      triggerHaptic();
      onChange(options[targetIndex].value);
      lastIndexRef.current = targetIndex;
      startXRef.current = e.clientX;
      setDragOffset(0);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsInteracting(false);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release capture errors
    }

    setDragOffset(0);
  };

  // Wheel scrolling support
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      if (e.deltaX > 15 && safeIndex < options.length - 1) {
        selectIndex(safeIndex + 1);
      } else if (e.deltaX < -15 && safeIndex > 0) {
        selectIndex(safeIndex - 1);
      }
    } else {
      if (e.deltaY > 15 && safeIndex < options.length - 1) {
        selectIndex(safeIndex + 1);
      } else if (e.deltaY < -15 && safeIndex > 0) {
        selectIndex(safeIndex - 1);
      }
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (safeIndex < options.length - 1) selectIndex(safeIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (safeIndex > 0) selectIndex(safeIndex - 1);
    }
  };

  return (
    <div className={`relative flex flex-col select-none ${className}`} id={id}>
      {label && (
        <div className="flex items-center justify-between mb-1.5 px-1">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[#888888] font-medium">
            {label}
          </span>
          <span className="text-xs font-mono font-bold text-white bg-[#141414] px-2 py-0.5 rounded">
            {options[safeIndex]?.label}
          </span>
        </div>
      )}

      {/* Main Draggable Chassis */}
      <div className="relative flex items-center w-full">
        {/* Previous Chevron Button */}
        {showChevrons && (
          <button
            type="button"
            onClick={() => safeIndex > 0 && selectIndex(safeIndex - 1)}
            disabled={safeIndex <= 0}
            className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-lg bg-[#111111] text-[#888888] hover:text-white active:scale-95 disabled:opacity-20 transition z-20 mr-1.5"
            title="Anterior"
          >
            <BsSolidIcon name="bi-chevron-left" size={12} color="#ffffff" />
          </button>
        )}

        {/* Draggable Viewport */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          onKeyDown={handleKeyDown}
          tabIndex={0}
          className={`relative flex-1 ${heightClass} overflow-hidden rounded-xl bg-[#0a0a0a] cursor-grab active:cursor-grabbing focus:outline-none touch-none`}
        >
          {/* Vignette Edge Fades (Smooth Linear Masks) */}
          <div className="absolute inset-y-0 left-0 w-10 sm:w-14 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent pointer-events-none z-10" />
          <div className="absolute inset-y-0 right-0 w-10 sm:w-14 bg-gradient-to-l from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent pointer-events-none z-10" />

          {/* Draggable Value Track */}
          <div
            ref={trackRef}
            className="absolute inset-y-0 flex items-center transition-transform"
            style={{
              left: '50%',
              transform: `translateX(calc(-${safeIndex * itemWidth + itemWidth / 2}px + ${dragOffset}px))`,
              transitionDuration: isInteracting ? '0ms' : '220ms',
              transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {options.map((opt, idx) => {
              const distance = Math.abs(idx - safeIndex);
              const isSelected = distance === 0;

              // Calculate non-linear scale and opacity falloff
              const opacity = isSelected ? 1 : Math.max(0.18, 0.65 - distance * 0.22);
              const scale = isSelected ? 1.08 : Math.max(0.78, 1 - distance * 0.08);

              return (
                <div
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectIndex(idx);
                  }}
                  className="flex-shrink-0 flex flex-col items-center justify-center h-full cursor-pointer transition-all"
                  style={{
                    width: `${itemWidth}px`,
                    opacity,
                    transform: `scale(${scale})`,
                  }}
                >
                  <span
                    className={`font-['Montserrat',_'Geist',_sans-serif] tracking-tight transition-colors ${
                      isSelected
                        ? 'text-white font-extrabold'
                        : 'text-[#666666] font-medium hover:text-[#aaaaaa]'
                    } ${textClass}`}
                  >
                    {opt.label}
                  </span>

                  {opt.sublabel && (
                    <span className="text-[9px] font-mono text-[#555555] uppercase tracking-wider mt-0.5">
                      {opt.sublabel}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Next Chevron Button */}
        {showChevrons && (
          <button
            type="button"
            onClick={() => safeIndex < options.length - 1 && selectIndex(safeIndex + 1)}
            disabled={safeIndex >= options.length - 1}
            className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-lg bg-[#111111] text-[#888888] hover:text-white active:scale-95 disabled:opacity-20 transition z-20 ml-1.5"
            title="Siguiente"
          >
            <BsSolidIcon name="bi-chevron-right" size={12} color="#ffffff" />
          </button>
        )}
      </div>
    </div>
  );
}
