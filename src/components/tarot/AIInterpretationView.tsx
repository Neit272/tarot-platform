'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTarotStore } from '@/lib/store/useTarotStore';
import TarotChatSection from './TarotChatSection';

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
    question,
    resetReading,
  } = useTarotStore();

  const containerRef = useRef<HTMLDivElement>(null);

  // Tự động cuộn nhẹ xuống khu vực luận giải khi có kết quả hoặc đang tải
  useEffect(() => {
    if (isInterpreting || interpretation) {
      containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [isInterpreting, interpretation]);

  if (isInterpreting) {
    return (
      <div 
        ref={containerRef}
        className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center p-8 text-center space-y-4 pt-12 border-t border-[var(--border-main)] mt-8 scroll-mt-6"
      >
        {/* Subtle Pulsing Ring */}
        <div className="relative w-14 h-14 flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.25, 1], opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-full border border-[var(--accent)]"
          />
          <div className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" />
        </div>

        <div className="space-y-1.5 pt-1">
          <h4 className="font-serif text-lg md:text-xl font-normal text-[var(--text-main)] tracking-wide">
            Khai mở các tầng ý nghĩa...
          </h4>
          <p className="text-xs text-[var(--text-muted)] font-light max-w-sm leading-relaxed mx-auto">
            Tinh Vân Tiên Sinh đang thì thầm cùng các vì sao để tổng hợp thông điệp cho bạn.
          </p>
        </div>
      </div>
    );
  }

  if (interpretationError) {
    return (
      <div 
        ref={containerRef}
        className="w-full max-w-lg mx-auto p-6 text-center bg-[var(--bg-card)] rounded-xl border border-[var(--border-main)] mt-8 scroll-mt-6"
      >
        <p className="text-xs text-[var(--text-muted)] mb-4">{interpretationError}</p>
        <button
          onClick={resetReading}
          className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs uppercase font-medium cursor-pointer"
        >
          Tạo bàn bài mới
        </button>
      </div>
    );
  }

  if (!interpretation) return null;

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-3xl mx-auto px-2 pt-10 pb-12 space-y-10 border-t-2 border-[var(--border-main)] mt-8 scroll-mt-6"
    >
      {/* Editorial Header Banner */}
      <div className="text-center space-y-3 pb-6 border-b-2 border-[var(--border-main)]">
        <div className="inline-flex items-center px-3.5 py-1 rounded bg-[var(--accent)] text-[#121110] border-1.5 border-[var(--border-main)] text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider shadow-[2.5px_2.5px_0px_var(--border-main)]">
          <span>02 // LỜI TIÊN TRI TINH VÂN</span>
        </div>

        <h2 className="font-serif text-3xl md:text-5xl font-bold text-[var(--text-main)] tracking-wide">
          Hành Trình Khai Mở Tâm Thức
        </h2>

        {question && (
          <div className="max-w-md mx-auto pt-2">
            <p className="text-xs md:text-sm text-[var(--text-main)] font-serif italic bg-[var(--bg-subtle)] px-5 py-2.5 rounded-lg border-1.5 border-[var(--border-main)] shadow-[3px_3px_0px_var(--border-main)] inline-block [text-wrap:balance]">
              &quot;{preventOrphans(question)}&quot;
            </p>
          </div>
        )}
      </div>

      {/* I. Overview Section */}
      <section className="space-y-4">
        <div className="border-b-2 border-[var(--border-main)] pb-2.5">
          <h3 className="font-serif text-lg md:text-xl text-[var(--text-main)] font-bold tracking-wide">
            I. Bức Tranh Năng Lượng Tổng Thể
          </h3>
        </div>
        <div className="bg-[var(--bg-card)] p-6 md:p-7 rounded-xl border-2 border-[var(--border-main)] shadow-[4px_4px_0px_var(--border-main)]">
          <p className="text-sm md:text-base text-[var(--text-main)] leading-relaxed font-normal [text-wrap:pretty]">
            {interpretation.overview}
          </p>
        </div>
      </section>

      {/* II. Detailed Position Breakdown */}
      <section className="space-y-4">
        <div className="border-b-2 border-[var(--border-main)] pb-2.5">
          <h3 className="font-serif text-lg md:text-xl text-[var(--text-main)] font-bold tracking-wide">
            II. Diễn Giải Chi Tiết Vị Trí Lá Bài
          </h3>
        </div>

        <div className="space-y-4">
          {interpretation.cardsBreakdown.map((item, idx) => (
            <div
              key={idx}
              className="bg-[var(--bg-card)] p-6 rounded-xl border-2 border-[var(--border-main)] shadow-[4px_4px_0px_var(--border-main)] space-y-2.5"
            >
              <div className="flex items-center justify-between border-b-1.5 border-[var(--border-main)] pb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider px-3 py-0.5 rounded bg-[var(--accent)] text-[#121110] border-1.5 border-[var(--border-main)] shadow-[1.5px_1.5px_0px_var(--border-main)]">
                    {item.positionName}
                  </span>
                  <span className="font-serif text-sm sm:text-base font-bold text-[var(--text-main)]">
                    {item.cardName}
                  </span>
                </div>
              </div>
              <p className="text-xs md:text-sm text-[var(--text-main)] font-normal leading-relaxed pt-1 [text-wrap:pretty]">
                {item.meaningInContext}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* III. Core Advice */}
      <section className="space-y-4">
        <div className="border-b-2 border-[var(--border-main)] pb-2.5">
          <h3 className="font-serif text-lg md:text-xl text-[var(--text-main)] font-bold tracking-wide">
            III. Lời Khuyên Cốt Lõi
          </h3>
        </div>
        <div className="bg-[var(--bg-card)] p-6 md:p-7 rounded-xl border-2 border-[var(--border-main)] shadow-[4px_4px_0px_var(--border-main)]">
          <p className="text-sm md:text-base text-[var(--text-main)] leading-relaxed font-normal [text-wrap:pretty]">
            {interpretation.holisticAdvice}
          </p>
        </div>
      </section>

      {/* IV. Recommended Action Steps */}
      <section className="space-y-4">
        <div className="border-b-2 border-[var(--border-main)] pb-2.5">
          <h3 className="font-serif text-lg md:text-xl text-[var(--text-main)] font-bold tracking-wide">
            IV. Hành Động Đề Xuất
          </h3>
        </div>
        <div className="bg-[var(--bg-card)] p-6 md:p-7 rounded-xl border-2 border-[var(--border-main)] shadow-[4px_4px_0px_var(--border-main)]">
          <ul className="space-y-2.5">
            {interpretation.actionSteps?.map((step, sIdx) => (
              <li key={sIdx} className="flex items-start gap-3 text-sm md:text-base text-[var(--text-main)] font-normal leading-relaxed">
                <span className="text-[var(--accent)] font-serif font-bold text-base select-none mt-0.5">•</span>
                <span className="[text-wrap:pretty]">{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cosmic Mantra Quote */}
      <div className="text-center p-6 md:p-8 rounded-xl bg-[var(--bg-subtle)] border-2 border-[var(--border-main)] shadow-[4px_4px_0px_var(--border-main)] space-y-2">
        <p className="font-serif italic text-sm md:text-base text-[var(--text-main)] font-semibold leading-relaxed max-w-xl mx-auto [text-wrap:balance] [text-wrap:pretty]">
          &quot;{preventOrphans(interpretation.cosmicQuote)}&quot;
        </p>
      </div>

      {/* Interactive AI Tarot Master Chat Section */}
      <TarotChatSection />

      {/* Bottom Footer Actions */}
      <div className="flex items-center justify-center pt-4">
        <button
          onClick={resetReading}
          className="px-6 py-3.5 rounded-xl bg-[var(--accent)] text-[#121110] font-sans font-bold text-xs uppercase tracking-wider border-2 border-[var(--border-main)] shadow-[4px_4px_0px_var(--border-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_var(--border-main)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_var(--border-main)] transition-all cursor-pointer"
        >
          <span>Tạo bàn bài mới</span>
        </button>
      </div>
    </motion.div>
  );
}
