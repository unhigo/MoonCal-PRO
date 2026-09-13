import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

type CursorVariant = 'default' | 'hover' | 'text' | 'drag' | 'moon' | 'hidden';

export const CustomCursor: React.FC = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [isClicking, setIsClicking] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(true);

  // Position motion values
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  // Smooth springs for trailing ring
  const springConfig = { damping: 28, stiffness: 350, mass: 0.5 };
  const ringX = useSpring(mouseX, springConfig);
  const ringY = useSpring(mouseY, springConfig);

  useEffect(() => {
    // Check if device has fine pointer (mouse/trackpad, not purely touch)
    const mediaQuery = window.matchMedia('(pointer: fine)');
    const checkPointer = () => {
      const isFine = mediaQuery.matches;
      setIsTouchDevice(!isFine);
      setIsEnabled(isFine);
    };

    checkPointer();
    mediaQuery.addEventListener('change', checkPointer);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      // Detect cursor targets
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const isInteractive = target.closest(
        'button, a, input, select, textarea, [role="button"], [data-cursor="pointer"], [data-cursor="hover"]'
      );
      const isTextInput = target.closest('input[type="text"], input[type="search"], textarea');
      const isDragArea = target.closest('[data-cursor="drag"], .canvas-container, canvas, .draggable-item');
      const isMoonIcon = target.closest('[data-cursor="moon"], .lunar-phase-cell, .moon-preview-card');

      if (isMoonIcon) {
        setVariant('moon');
      } else if (isDragArea) {
        setVariant('drag');
      } else if (isTextInput) {
        setVariant('text');
      } else if (isInteractive) {
        setVariant('hover');
      } else {
        setVariant('default');
      }
    };

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);
    const handleMouseLeave = () => setVariant('hidden');
    const handleMouseEnter = () => setVariant('default');

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    document.documentElement.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      mediaQuery.removeEventListener('change', checkPointer);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      document.documentElement.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [mouseX, mouseY]);

  if (isTouchDevice || !isEnabled || variant === 'hidden') {
    return null;
  }

  // Ring dimension & style based on variant
  let ringSize = 34;
  let ringBorderColor = 'rgba(255, 255, 255, 0.45)';
  let ringBg = 'rgba(255, 255, 255, 0.03)';
  let dotSize = 5;
  let dotColor = '#ffffff';

  if (variant === 'hover') {
    ringSize = 48;
    ringBorderColor = 'rgba(255, 0, 51, 0.8)';
    ringBg = 'rgba(255, 0, 51, 0.08)';
    dotSize = 6;
    dotColor = '#ff0033';
  } else if (variant === 'moon') {
    ringSize = 54;
    ringBorderColor = 'rgba(255, 255, 255, 0.85)';
    ringBg = 'rgba(255, 255, 255, 0.12)';
    dotSize = 8;
    dotColor = '#ffffff';
  } else if (variant === 'drag') {
    ringSize = 44;
    ringBorderColor = 'rgba(255, 200, 0, 0.7)';
    ringBg = 'rgba(255, 200, 0, 0.08)';
    dotSize = 4;
  } else if (variant === 'text') {
    ringSize = 24;
    ringBorderColor = 'rgba(255, 255, 255, 0.6)';
    ringBg = 'transparent';
    dotSize = 3;
  }

  if (isClicking) {
    ringSize = Math.max(18, ringSize * 0.75);
    ringBg = 'rgba(255, 0, 51, 0.25)';
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[99999] overflow-hidden">
      {/* Outer Smooth Lagging Ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: ringSize,
          height: ringSize,
          borderColor: ringBorderColor,
          backgroundColor: ringBg,
        }}
        transition={{
          type: 'spring',
          damping: 25,
          stiffness: 400,
        }}
        className="fixed rounded-full border border-solid shadow-[0_0_15px_rgba(255,255,255,0.1)] backdrop-blur-[0.5px]"
      >
        {variant === 'moon' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] opacity-75">✨</span>
          </div>
        )}
      </motion.div>

      {/* Center Precise Dot */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: dotSize,
          height: dotSize,
          backgroundColor: dotColor,
          scale: isClicking ? 0.7 : 1,
        }}
        transition={{
          duration: 0.1,
        }}
        className="fixed rounded-full shadow-[0_0_8px_#ffffff]"
      />
    </div>
  );
};
