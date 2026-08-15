'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThinkingOrb, OrbState } from 'thinking-orbs';
import { useTarotStore } from '@/lib/store/useTarotStore';

interface ThinkingOrbWrapperProps {
  isConnecting?: boolean;
  state?: OrbState;
  size?: 64 | 20;
  scale?: number;
  className?: string;
  showGlow?: boolean;
}

export default function ThinkingOrbWrapper({
  isConnecting = false,
  state,
  size = 64,
  scale = 1.3,
  className = '',
  showGlow = true,
}: ThinkingOrbWrapperProps) {
  const theme = useTarotStore((s) => s.theme);
  const orbTheme = theme === 'dark' ? 'dark' : 'light';

  // Determine current active state: 'connecting' when loading/thinking, 'working' when idle
  const activeState: OrbState = state || (isConnecting ? 'connecting' : 'working');

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      {/* Soft Ambient Mystic Lavender Glow */}
      {showGlow && (
        <motion.div
          animate={
            isConnecting
              ? { scale: [1, 1.25, 1], opacity: [0.35, 0.65, 0.35] }
              : { scale: [1, 1.08, 1], opacity: [0.2, 0.35, 0.2] }
          }
          transition={{
            duration: isConnecting ? 2.0 : 3.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full w-20 h-20 bg-[var(--accent)] blur-xl pointer-events-none"
        />
      )}

      {/* Smooth Crossfading Orb Canvas */}
      <div 
        style={{ width: size * scale, height: size * scale }}
        className="relative z-10 flex items-center justify-center overflow-visible"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeState}
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: scale }}
            exit={{ opacity: 0, scale: 0.88 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="absolute flex items-center justify-center"
          >
            <ThinkingOrb
              state={activeState}
              size={size}
              theme={orbTheme}
              speed={isConnecting ? 3.0 : 1.0}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
