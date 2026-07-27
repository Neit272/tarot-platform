'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useTarotStore } from '@/lib/store/useTarotStore';
import Card3D from './Card3D';

// Helper chống rơi từ đơn lẻ (Orphan words) ở cuối câu bằng cách gắn Non-Breaking Space (\u00A0) cho 4 từ cuối
function preventOrphans(text: string): string {
  if (!text) return '';
  const words = text.trim().split(/\s+/);
  if (words.length <= 4) return text;
  const leading = words.slice(0, -4).join(' ');
  const ending = words.slice(-4).join('\u00A0');
  return `${leading} ${ending}`;
}

export default function AIInterpretationView() {
  const {
    isInterpreting,
    interpretation,
    interpretationError,
    selectedCards,
    question,
    resetReading,
  } = useTarotStore();

  if (isInterpreting) {
    return (
      <div className="w-full min-h-[420px] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-[var(--border-main)] border-t-[var(--accent)] animate-spin" />
        </div>
        <div className="space-y-1">
          <h3 className="font-serif text-xl font-normal text-[var(--text-main)]">
            Đang kết nối năng lượng các lá bài...
          </h3>
          <p className="text-xs text-[var(--text-muted)] font-light max-w-xs leading-relaxed">
            AI Tarot Master đang phân tích mối liên hệ sâu sắc giữa các lá bài của bạn.
          </p>
        </div>
      </div>
    );
  }

  if (interpretationError) {
    return (
      <div className="w-full max-w-lg mx-auto p-6 text-center bg-[var(--bg-card)] rounded-xl border border-[var(--border-main)]">
        <p className="text-xs text-[var(--text-muted)] mb-4">{interpretationError}</p>
        <button
          onClick={resetReading}
          className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs uppercase font-medium"
        >
          Tạo bàn mới
        </button>
      </div>
    );
  }

  if (!interpretation) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-3xl mx-auto px-4 py-6 space-y-8"
    >
      {/* Editorial Header Banner */}
      <div className="text-center space-y-3 pb-2 border-b border-[var(--border-main)]">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--border-main)] text-[11px] font-sans font-medium uppercase tracking-wider">
          <span>Nhật Ký Giải Bài Tarot</span>
        </div>

        <h2 className="font-serif text-3xl md:text-4xl font-normal text-[var(--text-main)] tracking-wide">
          Hành Trình Khai Mở Tâm Thức
        </h2>

        {question && (
          <div className="max-w-md mx-auto pt-1">
            <p className="text-xs md:text-sm text-[var(--text-muted)] font-serif italic bg-[var(--bg-subtle)] px-4 py-2 rounded-lg border border-[var(--border-main)] inline-block [text-wrap:balance]">
              &quot;{preventOrphans(question)}&quot;
            </p>
          </div>
        )}
      </div>

      {/* Drawn Cards Strip */}
      <div className="bg-[var(--bg-card)] p-4 md:p-6 rounded-xl border border-[var(--border-main)] shadow-sm">
        <span className="block text-[11px] font-sans uppercase tracking-wider text-[var(--text-muted)] text-center mb-4 font-medium">
          Các Lá Bài Đã Rút
        </span>
        <div className="flex flex-wrap justify-center gap-4 md:gap-6">
          {selectedCards.map((sc, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className="text-[10px] font-sans uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-main)] text-[var(--accent)] mb-2 font-medium">
                {sc.position.nameVi}
              </span>
              <Card3D
                card={sc.card}
                isFlipped={true}
                isReversed={sc.isReversed}
                width={100}
                height={165}
                showLabel={false}
              />
              <span className="text-xs font-serif text-[var(--text-main)] mt-2 font-normal text-center">
                {sc.card.nameVi} {sc.isReversed ? '(Ngược)' : ''}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* I. Overview Section */}
      <section className="space-y-3">
        <div className="border-b border-[var(--border-main)] pb-2">
          <h3 className="font-serif text-lg text-[var(--text-main)] font-normal tracking-wide">
            I. Bức Tranh Năng Lượng Tổng Thể
          </h3>
        </div>
        <p className="text-sm md:text-base text-[var(--text-main)] leading-relaxed font-light pl-1 pt-1 [text-wrap:pretty]">
          {interpretation.overview}
        </p>
      </section>

      {/* II. Detailed Position Breakdown */}
      <section className="space-y-4">
        <div className="border-b border-[var(--border-main)] pb-2">
          <h3 className="font-serif text-lg text-[var(--text-main)] font-normal tracking-wide">
            II. Diễn Giải Chi Tiết Vị Trí Lá Bài
          </h3>
        </div>

        <div className="space-y-4">
          {interpretation.cardsBreakdown.map((item, idx) => (
            <div
              key={idx}
              className="bg-[var(--bg-card)] p-5 rounded-xl border border-[var(--border-main)] shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-main)] pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-sans font-medium uppercase tracking-wider px-2.5 py-0.5 rounded bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--border-main)]">
                    {item.positionName}
                  </span>
                  <span className="font-serif text-sm font-medium text-[var(--text-main)]">
                    {item.cardName}
                  </span>
                </div>
              </div>
              <p className="text-xs md:text-sm text-[var(--text-muted)] font-light leading-relaxed pt-1 [text-wrap:pretty]">
                {item.meaningInContext}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* III. Core Advice */}
      <section className="space-y-3">
        <div className="border-b border-[var(--border-main)] pb-2">
          <h3 className="font-serif text-lg text-[var(--text-main)] font-normal tracking-wide">
            III. Lời Khuyên Cốt Lõi
          </h3>
        </div>
        <p className="text-sm md:text-base text-[var(--text-main)] leading-relaxed font-light pl-1 pt-1 [text-wrap:pretty]">
          {interpretation.holisticAdvice}
        </p>
      </section>

      {/* IV. Recommended Action Steps */}
      <section className="space-y-3">
        <div className="border-b border-[var(--border-main)] pb-2">
          <h3 className="font-serif text-lg text-[var(--text-main)] font-normal tracking-wide">
            IV. Hành Động Đề Xuất
          </h3>
        </div>
        <ul className="space-y-2 pt-1 pl-1">
          {interpretation.actionSteps?.map((step, sIdx) => (
            <li key={sIdx} className="flex items-start gap-2.5 text-sm md:text-base text-[var(--text-main)] font-light leading-relaxed">
              <span className="text-[var(--accent)] font-serif font-bold text-sm select-none mt-0.5">•</span>
              <span className="[text-wrap:pretty]">{step}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Cosmic Mantra Quote */}
      <div className="text-center p-6 md:p-8 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-main)] space-y-2 shadow-sm">
        <p className="font-serif italic text-sm md:text-base text-[var(--text-main)] font-light leading-relaxed max-w-xl mx-auto [text-wrap:balance] [text-wrap:pretty]">
          &quot;{preventOrphans(interpretation.cosmicQuote)}&quot;
        </p>
      </div>

      {/* Bottom Footer Actions */}
      <div className="flex items-center justify-center pt-4">
        <button
          onClick={resetReading}
          className="px-6 py-3 rounded-lg bg-[var(--accent)] text-white font-medium text-xs uppercase tracking-wider hover:opacity-90 transition-all shadow-sm cursor-pointer"
        >
          <span>Tạo bàn bài mới</span>
        </button>
      </div>
    </motion.div>
  );
}
