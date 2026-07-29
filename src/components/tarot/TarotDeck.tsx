'use client';

import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTarotStore } from '@/lib/store/useTarotStore';
import { SPREADS } from '@/lib/spreads';
import Card3D from './Card3D';
import AIInterpretationView from './AIInterpretationView';

export default function TarotDeck() {
  const {
    shuffledDeck,
    selectedCards,
    spreadType,
    isShuffling,
    shufflePhase,
    shuffleDeck,
    selectCardFromDeck,
    toggleCardFlip,
    flipAllCards,
    fetchAIInterpretation,
    isInterpreting,
    interpretation,
    interpretationError,
  } = useTarotStore();

  const spreadConfig = SPREADS[spreadType];
  const targetCount = spreadConfig.cardCount;
  const currentCount = selectedCards.length;
  const isAllChosen = currentCount === targetCount;
  const allFlipped = isAllChosen && selectedCards.every((sc) => sc.isFlipped);
  const showAIView = isInterpreting || interpretation !== null || interpretationError !== null;

  // State cho chuyển động xếp gọn & biến mất mượt mà khi chọn đủ lá bài
  const [isFanFolded, setIsFanFolded] = useState(false);
  const [isFanHidden, setIsFanHidden] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(1050);
  const [pointerX, setPointerX] = useState<number | null>(null);
  const animFrameRef = useRef<number | null>(null);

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

  // Chuyển động 2 bước mượt mà: Gom bài (0.45s) -> Thu gọn chiều cao & mờ dần (0.45s)
  useEffect(() => {
    if (isAllChosen) {
      setIsFanFolded(true);

      const hideTimer = setTimeout(() => {
        setIsFanHidden(true);
      }, 450);

      return () => clearTimeout(hideTimer);
    } else {
      setIsFanFolded(false);
      setIsFanHidden(false);
    }
  }, [isAllChosen]);

  // Đồng bộ tần số quét màn hình (144Hz / 120Hz / 60Hz) triệt tiêu hoàn toàn giật lag khi di chuột nhanh
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current || isShuffling || isAllChosen) return;
    const clientX = e.clientX;

    if (animFrameRef.current !== null) return;

    animFrameRef.current = requestAnimationFrame(() => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setPointerX(clientX - rect.left);
      }
      animFrameRef.current = null;
    });
  };

  const handlePointerLeave = () => {
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setPointerX(null);
  };

  const totalCards = shuffledDeck.length;

  return (
    <div className="w-full flex flex-col items-center justify-center py-2 px-2 max-w-5xl mx-auto select-none gap-y-6">
      {/* Header Info */}
      <div className="text-center max-w-lg space-y-1.5">
        <span className="text-[11px] font-sans font-medium tracking-wide uppercase px-3 py-0.5 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--border-main)]">
          {isAllChosen ? 'Bàn bài của bạn' : 'Khu vực xào & chọn bài'}
        </span>

        <h3 className="font-serif text-2xl font-normal text-[var(--text-main)] tracking-wide pt-0.5">
          {isAllChosen ? 'Mở từng lá bài' : 'Rút bài chiêm nghiệm'}
        </h3>

        <p className="text-xs text-[var(--text-muted)] font-light">
          {!isAllChosen ? (
            <span>
              Hãy chọn thêm <strong className="text-[var(--accent)] font-medium">{targetCount - currentCount}</strong> lá bài từ dải 78 lá bài bên dưới.
            </span>
          ) : (
            <span>Bấm vào từng lá bài để lật ngửa trước khi xem thông điệp.</span>
          )}
        </p>

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-3 pt-1">
          {!isAllChosen && (
            <>
              <button
                onClick={shuffleDeck}
                disabled={isShuffling || currentCount > 0}
                className="px-4 py-2.5 rounded-lg bg-[var(--accent)] text-[#121110] font-mono font-bold border-1.5 border-[var(--border-main)] shadow-[2.5px_2.5px_0px_var(--border-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3.5px_3.5px_0px_var(--border-main)] active:translate-x-0.5 active:translate-y-0.5 transition-all text-xs uppercase tracking-wider disabled:opacity-40 cursor-pointer"
              >
                <span>{isShuffling ? 'Đang xào bài...' : 'Bắt đầu xào bài'}</span>
              </button>

              <span className="text-xs font-mono font-bold text-[var(--text-main)] border-1.5 border-[var(--border-main)] shadow-[2.5px_2.5px_0px_var(--border-main)] px-3.5 py-2 rounded-lg bg-[var(--bg-card)]">
                Đã chọn {currentCount} / {targetCount} lá
              </span>
            </>
          )}

          {isAllChosen && !showAIView && (
            <div className="flex items-center gap-2.5 pt-0.5">
              {!allFlipped && (
                <button
                  onClick={flipAllCards}
                  className="px-4 py-2.5 rounded-lg bg-[var(--bg-subtle)] border-1.5 border-[var(--border-main)] shadow-[2.5px_2.5px_0px_var(--border-main)] text-[var(--text-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3.5px_3.5px_0px_var(--border-main)] transition-all text-xs font-mono font-bold cursor-pointer"
                >
                  <span>Lật tất cả</span>
                </button>
              )}

              {allFlipped && (
                <motion.button
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={fetchAIInterpretation}
                  className="px-5 py-3 rounded-lg bg-[var(--accent)] text-[#121110] font-mono font-bold border-2 border-[var(--border-main)] shadow-[3.5px_3.5px_0px_var(--border-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4.5px_4.5px_0px_var(--border-main)] active:translate-x-0.5 active:translate-y-0.5 transition-all text-xs tracking-wider uppercase cursor-pointer"
                >
                  <span>Xem thông điệp</span>
                </motion.button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Target Slots Container with Tactile Micro-Pop Effect */}
      <motion.div
        animate={isAllChosen ? { scale: [1, 1.035, 1], y: [0, -5, 0] } : { scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1], delay: 0.45 }}
        className={`w-full grid gap-4 md:gap-8 justify-items-center transition-all duration-500 ${
          spreadType === 'single'
            ? 'grid-cols-1 max-w-xs'
            : spreadType === 'three'
            ? 'grid-cols-1 sm:grid-cols-3 max-w-3xl'
            : 'grid-cols-2 md:grid-cols-5 max-w-5xl'
        }`}
      >
        {spreadConfig.positions.map((pos, slotIdx) => {
          const selectedSlot = selectedCards[slotIdx];

          return (
            <div
              key={pos.id || pos.nameVi + slotIdx}
              className="flex flex-col items-center w-full min-h-[250px] md:min-h-[320px] justify-start"
            >
              {/* Position Badge */}
              <span className="mb-2 text-[11px] font-sans font-medium uppercase tracking-wider px-3 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--accent)] border border-[var(--border-main)] whitespace-nowrap">
                {pos.nameVi}
              </span>

              {/* Slot Frame */}
              <div className="relative w-[145px] h-[240px] sm:w-[165px] sm:h-[275px] md:w-[185px] md:h-[305px] rounded-lg border-2 border-dashed border-[var(--border-main)] bg-[var(--bg-subtle)]/40 flex items-center justify-center transition-all">
                {selectedSlot && (
                  <motion.div
                    layoutId={`card-slot-${selectedSlot.card.id}`}
                    initial={{ scale: 0.8, opacity: 0, y: 30 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Card3D
                      card={selectedSlot.card}
                      isFlipped={selectedSlot.isFlipped}
                      isReversed={selectedSlot.isReversed}
                      onClick={() => toggleCardFlip(slotIdx)}
                      width={185}
                      height={305}
                      showLabel={false}
                      noShadow={true}
                    />
                  </motion.div>
                )}
              </div>

              {/* Card Title when revealed */}
              {selectedSlot && selectedSlot.isFlipped && (
                <motion.p
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs md:text-sm font-serif font-bold text-[var(--text-main)] mt-2.5 text-center max-w-[160px] leading-tight"
                >
                  {selectedSlot.card.nameVi} {selectedSlot.isReversed ? '(Ngược)' : ''}
                </motion.p>
              )}
            </div>
          );
        })}
      </motion.div>

      {/* Main 78-Card Arc Deck Container with Sink-Down Transition */}
      <AnimatePresence>
        {!isFanHidden && (
          <motion.div
            initial={{ opacity: 1, height: 480, y: 0, scale: 1 }}
            animate={{ opacity: 1, height: 480, y: 0, scale: 1 }}
            exit={{ 
              opacity: 0, 
              height: 0, 
              y: 75, 
              scale: 0.88, 
              paddingTop: 0, 
              paddingBottom: 0, 
              marginTop: 0, 
              marginBottom: 0 
            }}
            transition={{ duration: 0.55, ease: [0.32, 0, 0.67, 0] }}
            className={`w-full flex flex-col items-center justify-center transform-gpu ${
              isFanFolded ? 'overflow-hidden' : 'overflow-visible'
            }`}
          >
            <div
              ref={containerRef}
              className="relative w-full h-[480px] flex items-center justify-center overflow-visible cursor-pointer"
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
            >
              {isShuffling ? (
                /* Automated 3D Multi-Phase Shuffle */
                <motion.div
                  key="shuffling-container"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative w-full h-full flex items-center justify-center perspective-1000"
                >
                  {[...Array(24)].map((_, i) => {
                    const isLeft = i % 2 === 0;
                    let x = 0, y = 0, rotate = 0, scale = 1, rotateY = 0;

                    if (shufflePhase === 'split') {
                      x = isLeft ? -90 + i * 1.8 : 90 - i * 1.8;
                      rotateY = isLeft ? -18 : 18;
                      y = -i * 0.8;
                    } else if (shufflePhase === 'riffle') {
                      x = isLeft ? -30 + (i % 5) * 7 : 30 - (i % 5) * 7;
                      y = (i - 12) * 4;
                      rotate = (i % 2 === 0 ? 1 : -1) * (i * 1.5);
                    } else if (shufflePhase === 'bridge') {
                      x = (i - 12) * 8.5;
                      y = -Math.sin((i / 24) * Math.PI) * 52;
                      rotate = (i - 12) * 1.8;
                      scale = 0.96;
                    } else if (shufflePhase === 'burst') {
                      const angleRad = ((i / 24) * 360 * Math.PI) / 180;
                      x = Math.cos(angleRad) * 135;
                      y = Math.sin(angleRad) * 85;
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
                        className="absolute transform-gpu"
                        style={{ zIndex: i }}
                        animate={{ x, y, rotate, rotateY, scale }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: (i % 4) * 0.015 }}
                      >
                        <Card3D width={135} height={220} isFlipped={false} disabled />
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                /* Full 78-Card Arc Fan Deck (Phóng to kích thước bài & dải xòe fit với bàn bài) */
                <motion.div
                  key="fandeck-container"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="relative w-full h-full flex items-center justify-center transform-gpu"
                >
                  {shuffledDeck.map((card, index) => {
                    const isSelected = selectedCards.some((sc) => sc.card.id === card.id);
                    if (isSelected) return null;

                    const visualScale = 0.65;
                    const normalized = totalCards <= 1 ? 0 : (index / (totalCards - 1)) * 2 - 1;
                    const fanWidth = Math.min(0.84 * containerWidth, 1050);
                    const cardWidth = 210 * visualScale;
                    const centerX = containerWidth / 2 + normalized * (fanWidth / 2 - cardWidth / 2);

                    const baseX = isFanFolded ? 0 : centerX - containerWidth / 2;
                    const baseY = isFanFolded ? 0 : 75 * Math.pow(Math.abs(normalized), 1.6) - 5;
                    const rotation = isFanFolded ? 0 : 25 * normalized;

                    let waveLift = 0;
                    if (pointerX !== null && !isFanFolded) {
                      const dist = Math.abs(pointerX - centerX);
                      const radius = 120;
                      if (dist < radius) {
                        const normDist = 1 - dist / radius;
                        waveLift = -38 * Math.pow(normDist, 2.3);
                      }
                    }

                    return (
                      <motion.div
                        key={card.id}
                        layoutId={`card-slot-${card.id}`}
                        className="absolute top-14 cursor-pointer transform-gpuWillChange"
                        style={{ zIndex: index + 1 }}
                        animate={{
                          x: baseX,
                          y: baseY + waveLift,
                          rotate: rotation,
                        }}
                        transition={
                          isFanFolded
                            ? { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
                            : { duration: 0.14, ease: 'easeOut' }
                        }
                        onClick={() => !isFanFolded && selectCardFromDeck(card)}
                      >
                        <Card3D
                          card={card}
                          width={135}
                          height={220}
                          isFlipped={false}
                          showLabel={false}
                          disabled={true}
                        />
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Interpretation Section */}
      {showAIView && <AIInterpretationView />}
    </div>
  );
}
