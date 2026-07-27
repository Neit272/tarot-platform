'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTarotStore } from '@/lib/store/useTarotStore';
import { SPREADS } from '@/lib/spreads';
import Card3D from './Card3D';

export default function TarotDeck() {
  const {
    shuffledDeck,
    selectedCards,
    spreadType,
    isShuffling,
    shufflePhase,
    shuffleDeck,
    selectCardFromDeck,
  } = useTarotStore();

  const spreadConfig = SPREADS[spreadType];
  const targetCount = spreadConfig.cardCount;
  const currentCount = selectedCards.length;

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1050);
  const [pointerX, setPointerX] = useState<number | null>(null);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current || isShuffling) return;
    const rect = containerRef.current.getBoundingClientRect();
    setPointerX(e.clientX - rect.left);
  };

  const handlePointerLeave = () => {
    setPointerX(null);
  };

  const totalCards = shuffledDeck.length;

  return (
    <div className="w-full flex flex-col items-center justify-center py-2 px-2 max-w-6xl mx-auto select-none">
      {/* Header Info */}
      <div className="text-center max-w-lg mb-3 space-y-1.5">
        <span className="text-[11px] font-sans font-medium tracking-wide uppercase px-3 py-0.5 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--border-main)]">
          Khu vực xào bộ bài Tarot
        </span>

        <h3 className="font-serif text-2xl font-normal text-[var(--text-main)] tracking-wide pt-0.5">
          Rút bài chiêm nghiệm
        </h3>

        <p className="text-xs text-[var(--text-muted)] font-light">
          {currentCount < targetCount ? (
            <span>
              Hãy chọn thêm <strong className="text-[var(--accent)] font-medium">{targetCount - currentCount}</strong> lá bài từ dải 78 lá bài.
            </span>
          ) : (
            <span className="text-purple-600 dark:text-purple-400 font-medium">
              Đã chọn đủ {targetCount} lá bài
            </span>
          )}
        </p>

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-3 pt-0.5">
          <button
            onClick={shuffleDeck}
            disabled={isShuffling || currentCount > 0}
            className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white hover:opacity-90 transition-all text-xs font-medium uppercase tracking-wider disabled:opacity-40 cursor-pointer shadow-sm"
          >
            <span>{isShuffling ? 'Đang xào bài...' : 'Bắt đầu xào bài'}</span>
          </button>

          <span className="text-xs font-mono text-[var(--text-muted)] border border-[var(--border-main)] px-3 py-1.5 rounded-lg bg-[var(--bg-card)]">
            Đã chọn {currentCount} / {targetCount} lá
          </span>
        </div>
      </div>

      {/* Main Dense 78-Card Arc Deck Container */}
      <div 
        ref={containerRef}
        className="relative w-full h-[370px] flex items-center justify-center overflow-x-hidden overflow-y-hidden my-1 cursor-pointer"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <AnimatePresence mode="wait">
          {isShuffling ? (
            /* Single Automated 3D Multi-Phase Shuffle Run */
            <motion.div
              key="shuffling-container"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full h-full flex items-center justify-center perspective-1000"
            >
              {[...Array(24)].map((_, i) => {
                const isLeft = i % 2 === 0;

                let x = 0;
                let y = 0;
                let rotate = 0;
                let scale = 1;
                let rotateY = 0;

                if (shufflePhase === 'split') {
                  x = isLeft ? -80 + i * 1.5 : 80 - i * 1.5;
                  rotateY = isLeft ? -18 : 18;
                  y = -i * 0.8;
                } else if (shufflePhase === 'riffle') {
                  x = isLeft ? -25 + (i % 5) * 6 : 25 - (i % 5) * 6;
                  y = (i - 12) * 4;
                  rotate = (i % 2 === 0 ? 1 : -1) * (i * 1.5);
                } else if (shufflePhase === 'bridge') {
                  x = (i - 12) * 7.5;
                  y = -Math.sin((i / 24) * Math.PI) * 48;
                  rotate = (i - 12) * 1.8;
                  scale = 0.96;
                } else if (shufflePhase === 'burst') {
                  const angleRad = ((i / 24) * 360 * Math.PI) / 180;
                  x = Math.cos(angleRad) * 115;
                  y = Math.sin(angleRad) * 75;
                  rotate = (i / 24) * 360;
                  scale = 0.9;
                } else if (shufflePhase === 'converge') {
                  x = (i - 12) * 0.4;
                  y = (i - 12) * 0.2;
                  scale = 1;
                }

                return (
                  <motion.div
                    key={i}
                    className="absolute"
                    style={{ zIndex: i }}
                    animate={{
                      x,
                      y,
                      rotate,
                      rotateY,
                      scale,
                    }}
                    transition={{
                      duration: 0.45,
                      ease: [0.22, 1, 0.36, 1],
                      delay: (i % 4) * 0.015,
                    }}
                  >
                    <Card3D width={115} height={190} isFlipped={false} disabled />
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            /* Full 78-Card Arc Fan Deck with Sharp Crisp Hover Lift */
            <motion.div
              key="fandeck-container"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="relative w-full h-full flex items-center justify-center"
            >
              {shuffledDeck.map((card, index) => {
                const isSelected = selectedCards.some((sc) => sc.card.id === card.id);
                if (isSelected) return null;

                // Fan Arc Layout Math (Fits 78 cards cleanly across container):
                const visualScale = 0.52;
                const normalized = totalCards <= 1 ? 0 : (index / (totalCards - 1)) * 2 - 1;
                const fanWidth = Math.min(0.86 * containerWidth, 1100);
                const cardWidth = 210 * visualScale;
                const cardHeight = 350 * visualScale;

                const centerX = containerWidth / 2 + normalized * (fanWidth / 2 - cardWidth / 2);
                const baseX = centerX - containerWidth / 2;
                const baseY = 70 * Math.pow(Math.abs(normalized), 1.6) - 15;
                const rotation = 25 * normalized;

                let waveLift = 0;
                if (pointerX !== null) {
                  const dist = Math.abs(pointerX - centerX);
                  const normDist = Math.max(0, Math.min(1, 1 - dist / 110));
                  waveLift = -26 * normDist * normDist;
                }

                return (
                  <motion.div
                    key={card.id}
                    className="absolute top-10 cursor-pointer transform-gpu"
                    style={{ zIndex: index + 1 }}
                    animate={{
                      x: baseX,
                      y: baseY + waveLift,
                      rotate: rotation,
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 28,
                      mass: 0.4,
                    }}
                    onClick={() => selectCardFromDeck(card)}
                  >
                    <Card3D
                      card={card}
                      width={115}
                      height={190}
                      isFlipped={false}
                      showLabel={false}
                      disabled={true}
                    />
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
