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

  // State bánh xe xoay 78 lá bài (Rotary Arc Wheel Scroll)
  const totalCardsCount = shuffledDeck.length;
  const [scrollOffset, setScrollOffset] = useState<number>((totalCardsCount - 1) / 2);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const startScrollOffsetRef = useRef(0);
  const dragDistanceRef = useRef(0);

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

  // Đặt lại tâm bánh xe khi xào bài mới
  useEffect(() => {
    if (shuffledDeck.length > 0) {
      setScrollOffset((shuffledDeck.length - 1) / 2);
    }
  }, [shuffledDeck]);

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

  // Xử lý vuốt / kéo ngón tay & di chuột xoay bánh xe 78 lá bài
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isShuffling || isAllChosen) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    startScrollOffsetRef.current = scrollOffset;
    dragDistanceRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current || isShuffling || isAllChosen) return;
    const clientX = e.clientX;

    if (animFrameRef.current !== null) return;

    animFrameRef.current = requestAnimationFrame(() => {
      if (isDraggingRef.current) {
        const deltaX = clientX - dragStartXRef.current;
        dragDistanceRef.current = Math.abs(deltaX);

        // Nhạy cảm tương ứng kích thước màn hình
        const sensitivity = containerWidth < 640 ? 0.055 : 0.035;
        const newOffset = startScrollOffsetRef.current - deltaX * sensitivity;
        const clampedOffset = Math.max(0, Math.min(totalCardsCount - 1, newOffset));
        setScrollOffset(clampedOffset);
      }

      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setPointerX(clientX - rect.left);
      }
      animFrameRef.current = null;
    });
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handlePointerLeave = () => {
    isDraggingRef.current = false;
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    setPointerX(null);
  };

  // Hỗ trợ xoay bánh xe bằng con lăn chuột (Mouse Wheel / Touchpad scroll)
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (isShuffling || isAllChosen) return;
    const scrollDelta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
    if (Math.abs(scrollDelta) > 5) {
      const step = (scrollDelta > 0 ? 1 : -1) * 0.8;
      setScrollOffset((prev) => Math.max(0, Math.min(totalCardsCount - 1, prev + step)));
    }
  };

  const rotateWheelLeft = () => {
    setScrollOffset((prev) => Math.max(0, prev - 4));
  };

  const rotateWheelRight = () => {
    setScrollOffset((prev) => Math.min(totalCardsCount - 1, prev + 4));
  };

  const totalCards = shuffledDeck.length;
  const isMobile = containerWidth < 640;
  const isTablet = containerWidth >= 640 && containerWidth < 1024;

  // Sizing slot bài linh hoạt theo quẻ bài & kích thước màn hình (Đã phóng to tỉ lệ)
  let slotCardWidth = 185;
  let slotCardHeight = 305;

  if (spreadType === 'celtic') {
    if (isMobile) {
      slotCardWidth = 125;
      slotCardHeight = 205;
    } else if (isTablet) {
      slotCardWidth = 145;
      slotCardHeight = 240;
    } else {
      slotCardWidth = 170;
      slotCardHeight = 280;
    }
  } else if (spreadType === 'three') {
    if (isMobile) {
      slotCardWidth = 195;
      slotCardHeight = 320;
    } else {
      slotCardWidth = 185;
      slotCardHeight = 305;
    }
  } else {
    // Single card
    if (isMobile) {
      slotCardWidth = 215;
      slotCardHeight = 355;
    } else {
      slotCardWidth = 210;
      slotCardHeight = 345;
    }
  }

  const fanCardWidth = isMobile ? 95 : 135;
  const fanCardHeight = isMobile ? 155 : 220;
  const deckContainerHeight = isMobile ? 340 : 480;

  return (
    <div className="w-full flex flex-col items-center justify-center py-2 px-2 max-w-5xl mx-auto select-none gap-y-5 sm:gap-y-6">
      {/* Header Info */}
      <div className="text-center max-w-lg space-y-2 px-2">
        <span className="text-[10px] sm:text-[11px] font-sans font-bold tracking-wider uppercase px-3.5 py-1 rounded bg-[var(--accent)] text-[#121110] border-1.5 border-[var(--border-main)] shadow-[2px_2px_0px_var(--border-main)] inline-block">
          {isAllChosen ? '01 // BÀN BÀI CỦA BẠN' : '01 // KHU VỰC XÀO & CHỌN BÀI'}
        </span>

        <h3 className="font-serif text-2xl sm:text-4xl font-bold text-[var(--text-main)] tracking-wide pt-1">
          {isAllChosen ? 'Mở từng lá bài' : 'Rút bài chiêm nghiệm'}
        </h3>

        <p className="text-xs sm:text-sm text-[var(--text-muted)] font-sans font-medium leading-relaxed">
          {!isAllChosen ? (
            <span>
              Hãy chọn thêm <strong className="text-[var(--accent)] font-bold">{targetCount - currentCount}</strong> lá bài từ dải 78 lá bài bên dưới.
            </span>
          ) : (
            <span>Bấm vào từng lá bài để lật ngửa trước khi xem thông điệp.</span>
          )}
        </p>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-1">
          {!isAllChosen && (
            <>
              <button
                onClick={shuffleDeck}
                disabled={isShuffling || currentCount > 0}
                className="px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-lg bg-[var(--accent)] text-[#121110] font-sans font-bold border-1.5 border-[var(--border-main)] shadow-[2.5px_2.5px_0px_var(--border-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3.5px_3.5px_0px_var(--border-main)] active:translate-x-0.5 active:translate-y-0.5 transition-all text-xs uppercase tracking-wider disabled:opacity-40 cursor-pointer"
              >
                <span>{isShuffling ? 'Đang xào bài...' : 'Bắt đầu xào bài'}</span>
              </button>

              <span className="text-xs font-sans font-bold uppercase tracking-wider text-[var(--text-main)] border-1.5 border-[var(--border-main)] shadow-[2.5px_2.5px_0px_var(--border-main)] px-3 py-2 sm:px-3.5 sm:py-2 rounded-lg bg-[var(--bg-card)]">
                Đã chọn {currentCount} / {targetCount} lá
              </span>
            </>
          )}

          {isAllChosen && !showAIView && (
            <div className="flex items-center gap-2.5 pt-0.5">
              {!allFlipped && (
                <button
                  onClick={flipAllCards}
                  className="px-4 py-2.5 rounded-lg bg-[var(--bg-subtle)] border-1.5 border-[var(--border-main)] shadow-[2.5px_2.5px_0px_var(--border-main)] text-[var(--text-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3.5px_3.5px_0px_var(--border-main)] transition-all text-xs font-sans font-bold uppercase tracking-wider cursor-pointer"
                >
                  <span>Lật tất cả</span>
                </button>
              )}

              {allFlipped && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={fetchAIInterpretation}
                  className="px-6 py-3 rounded-xl bg-[var(--accent)] text-[#121110] font-sans font-bold border-2 border-[var(--border-main)] shadow-[3px_3px_0px_var(--border-main)] hover:bg-[var(--accent-hover)] transition-all text-xs tracking-wider uppercase cursor-pointer"
                >
                  <span>Xem thông điệp</span>
                </motion.button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Target Slots Container */}
      <motion.div
        animate={isAllChosen ? { scale: [1, 1.03, 1], y: [0, -4, 0] } : { scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1], delay: 0.45 }}
        className={`w-full grid justify-items-center transition-all duration-500 ${
          spreadType === 'single'
            ? 'grid-cols-1 max-w-xs gap-y-5'
            : spreadType === 'three'
            ? 'grid-cols-1 max-w-sm sm:grid-cols-3 sm:max-w-3xl gap-6 sm:gap-6'
            : 'grid-cols-2 sm:grid-cols-5 max-w-5xl gap-x-3 sm:gap-x-5 gap-y-5 sm:gap-y-6'
        }`}
      >
        {spreadConfig.positions.map((pos, slotIdx) => {
          const selectedSlot = selectedCards[slotIdx];

          return (
            <div
              key={pos.id || pos.nameVi + slotIdx}
              className="flex flex-col items-center w-full justify-start"
            >
              {/* Position Badge */}
              <span className="mb-2 text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[var(--accent)] text-[#121110] border-1.5 border-[var(--border-main)] shadow-[1.5px_1.5px_0px_var(--border-main)] whitespace-nowrap text-center max-w-[130px] truncate">
                {pos.nameVi}
              </span>

              {/* Dynamic Slot Frame Matching slotCardWidth & slotCardHeight 100% */}
              <div
                style={{ width: `${slotCardWidth}px`, height: `${slotCardHeight}px` }}
                className={`relative rounded-xl flex items-center justify-center transition-all ${
                  selectedSlot
                    ? 'border-0 bg-transparent shadow-none'
                    : 'border-2 border-dashed border-[var(--border-main)] bg-[var(--bg-subtle)]/50 hover:border-[var(--accent)] hover:bg-[var(--accent-subtle)]/30 shadow-[2px_2px_0px_var(--border-main)]'
                }`}
              >
                {!selectedSlot && (
                  <span className="text-[11px] font-sans font-bold text-[var(--text-subtle)] select-none opacity-60">
                    #{slotIdx + 1}
                  </span>
                )}

                {selectedSlot && (
                  <motion.div
                    key={selectedSlot.card.id}
                    initial={{ scale: 0.7, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Card3D
                      card={selectedSlot.card}
                      isFlipped={selectedSlot.isFlipped}
                      isReversed={selectedSlot.isReversed}
                      onClick={() => toggleCardFlip(slotIdx)}
                      width={slotCardWidth}
                      height={slotCardHeight}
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
                  className="text-xs md:text-sm font-serif font-bold text-[var(--text-main)] mt-2 text-center max-w-[140px] leading-tight"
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
            initial={{ opacity: 1, height: deckContainerHeight, y: 0, scale: 1 }}
            animate={{ opacity: 1, height: deckContainerHeight, y: 0, scale: 1 }}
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
            {/* Main Arc Fan Container (Mobile: Swipeable Rotary Wheel | Desktop: Static Arc Fan) */}
            <div
              ref={containerRef}
              onPointerDown={isMobile ? handlePointerDown : undefined}
              onPointerMove={handlePointerMove}
              onPointerUp={isMobile ? handlePointerUp : undefined}
              onPointerLeave={handlePointerLeave}
              onWheel={isMobile ? handleWheel : undefined}
              className={`relative w-full flex items-center justify-center overflow-visible ${
                isMobile ? 'h-[360px] cursor-grab active:cursor-grabbing touch-pan-y' : 'h-[480px] cursor-pointer'
              }`}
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
                      x = isLeft ? (isMobile ? -50 : -90) + i * 1.5 : (isMobile ? 50 : 90) - i * 1.5;
                      rotateY = isLeft ? -18 : 18;
                      y = -i * 0.8;
                    } else if (shufflePhase === 'riffle') {
                      x = isLeft ? -20 + (i % 5) * 5 : 20 - (i % 5) * 5;
                      y = (i - 12) * 3;
                      rotate = (i % 2 === 0 ? 1 : -1) * (i * 1.5);
                    } else if (shufflePhase === 'bridge') {
                      x = (i - 12) * (isMobile ? 5.5 : 8.5);
                      y = -Math.sin((i / 24) * Math.PI) * (isMobile ? 35 : 52);
                      rotate = (i - 12) * 1.8;
                      scale = 0.96;
                    } else if (shufflePhase === 'burst') {
                      const angleRad = ((i / 24) * 360 * Math.PI) / 180;
                      x = Math.cos(angleRad) * (isMobile ? 85 : 135);
                      y = Math.sin(angleRad) * (isMobile ? 55 : 85);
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
                        <Card3D width={fanCardWidth} height={fanCardHeight} isFlipped={false} disabled />
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                /* 78-Card Arc Fan Deck (Mobile: Swipeable Rotary Wheel | Desktop: Full Arc Fan) */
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

                    let baseX = 0;
                    let baseY = 0;
                    let rotation = 0;
                    let opacity = 1;
                    let zIndex = index + 1;
                    let waveLift = 0;

                    if (isMobile) {
                      // MOBILE: Interactive Swipeable Rotary Arc Wheel
                      const offsetFromCenter = index - scrollOffset;
                      const visibleSpan = 7.5;

                      if (!isFanFolded && Math.abs(offsetFromCenter) > visibleSpan + 1.8) {
                        return null;
                      }

                      const normalized = isFanFolded ? 0 : offsetFromCenter / visibleSpan;
                      const fanWidth = Math.min(0.92 * containerWidth, 380);

                      baseX = isFanFolded ? 0 : normalized * (fanWidth / 2);
                      baseY = isFanFolded ? 0 : 50 * Math.pow(Math.abs(normalized), 1.6);
                      rotation = isFanFolded ? 0 : 24 * normalized;
                      opacity = isFanFolded ? 1 : Math.max(0, 1 - Math.pow(Math.abs(normalized), 3.2));
                      zIndex = Math.round(100 - Math.abs(offsetFromCenter) * 2);

                      if (pointerX !== null && !isFanFolded && !isDraggingRef.current) {
                        const centerX = containerWidth / 2 + baseX;
                        const dist = Math.abs(pointerX - centerX);
                        const radius = 75;
                        if (dist < radius) {
                          const normDist = 1 - dist / radius;
                          waveLift = -22 * Math.pow(normDist, 2.3);
                        }
                      }
                    } else {
                      // DESKTOP: Static 78-Card Arc Fan Deck (Giữ nguyên như cũ)
                      const visualScale = 0.65;
                      const normalized = totalCards <= 1 ? 0 : (index / (totalCards - 1)) * 2 - 1;
                      const fanWidth = Math.min(0.84 * containerWidth, 1050);
                      const cardWidth = 210 * visualScale;
                      const centerX = containerWidth / 2 + normalized * (fanWidth / 2 - cardWidth / 2);

                      baseX = isFanFolded ? 0 : centerX - containerWidth / 2;
                      baseY = isFanFolded ? 0 : 75 * Math.pow(Math.abs(normalized), 1.6) - 5;
                      rotation = isFanFolded ? 0 : 25 * normalized;
                      opacity = 1;
                      zIndex = index + 1;

                      if (pointerX !== null && !isFanFolded) {
                        const dist = Math.abs(pointerX - centerX);
                        const radius = 120;
                        if (dist < radius) {
                          const normDist = 1 - dist / radius;
                          waveLift = -38 * Math.pow(normDist, 2.3);
                        }
                      }
                    }

                    return (
                      <motion.div
                        key={card.id}
                        layoutId={`card-slot-${card.id}`}
                        className={`absolute cursor-pointer transform-gpuWillChange ${
                          isMobile ? 'top-6' : 'top-14'
                        }`}
                        style={{ zIndex }}
                        animate={{
                          x: baseX,
                          y: baseY + waveLift,
                          rotate: rotation,
                          opacity,
                        }}
                        transition={
                          isFanFolded
                            ? { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
                            : { duration: 0.12, ease: 'easeOut' }
                        }
                        onClick={() => {
                          if (!isFanFolded) {
                            if (isMobile && dragDistanceRef.current >= 6) return;
                            selectCardFromDeck(card);
                          }
                        }}
                      >
                        <Card3D
                          card={card}
                          width={fanCardWidth}
                          height={fanCardHeight}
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
