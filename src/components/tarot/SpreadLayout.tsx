'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useTarotStore } from '@/lib/store/useTarotStore';
import Card3D from './Card3D';

export default function SpreadLayout() {
  const {
    selectedCards,
    spreadType,
    toggleCardFlip,
    flipAllCards,
    fetchAIInterpretation,
  } = useTarotStore();

  const allFlipped = selectedCards.length > 0 && selectedCards.every((sc) => sc.isFlipped);

  return (
    <div className="w-full flex flex-col items-center py-4 px-4 max-w-4xl mx-auto">
      {/* Header Info */}
      <div className="text-center mb-6 space-y-2">
        <span className="text-[11px] font-sans font-medium tracking-wide uppercase px-3 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--accent)] border border-[var(--border-main)]">
          Bàn bài của bạn
        </span>

        <h3 className="font-serif text-2xl font-normal text-[var(--text-main)] tracking-wide pt-1">
          Mở từng lá bài
        </h3>

        <p className="text-xs text-[var(--text-muted)] font-light max-w-xs mx-auto">
          Bấm vào từng lá bài để lật ngửa trước khi xem diễn giải.
        </p>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {!allFlipped && (
            <button
              onClick={flipAllCards}
              className="px-4 py-1.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-main)] text-[var(--text-main)] hover:border-[var(--border-hover)] transition-all text-xs font-sans cursor-pointer"
            >
              <span>Lật tất cả</span>
            </button>
          )}

          {allFlipped && (
            <motion.button
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={fetchAIInterpretation}
              className="px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white font-medium text-xs tracking-wider uppercase hover:opacity-90 transition-all shadow-sm cursor-pointer"
            >
              <span>Xem diễn giải AI</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Cards Layout Grid */}
      <div
        className={`w-full grid gap-6 md:gap-8 justify-items-center my-4 ${
          spreadType === 'single'
            ? 'grid-cols-1 max-w-xs'
            : spreadType === 'three'
            ? 'grid-cols-1 sm:grid-cols-3 max-w-2xl'
            : 'grid-cols-2 md:grid-cols-5 max-w-4xl'
        }`}
      >
        {selectedCards.map((sc, index) => (
          <motion.div
            key={sc.card.id + index}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            className="flex flex-col items-center w-full"
          >
            <Card3D
              card={sc.card}
              isFlipped={sc.isFlipped}
              isReversed={sc.isReversed}
              positionLabel={sc.position.nameVi}
              onClick={() => toggleCardFlip(index)}
              width={160}
              height={270}
            />
            <p className="text-[11px] text-[var(--text-muted)] font-light mt-2 text-center max-w-[160px] leading-relaxed">
              {sc.position.descriptionVi}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
