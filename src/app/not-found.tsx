'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import ThinkingOrbWrapper from '@/components/canvas/ThinkingOrbWrapper';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 text-center select-none relative z-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg p-6 sm:p-8 rounded-2xl bg-[var(--bg-card)] border-2 border-[var(--border-main)] shadow-[5px_5px_0px_var(--border-main)] flex flex-col items-center space-y-6"
      >
        {/* Top Tag */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded bg-[var(--accent)] text-[#121110] border-1.5 border-[var(--border-main)] text-[11px] font-sans font-bold uppercase tracking-wider shadow-[2.5px_2.5px_0px_var(--border-main)]">
          <Compass className="w-3.5 h-3.5" />
          <span>404 // LẠC LỐI VŨ TRỤ</span>
        </div>

        {/* Animated Thinking Orb in Searching state */}
        <ThinkingOrbWrapper state="searching" scale={1.5} className="my-2" />

        {/* Title & Message */}
        <div className="space-y-3">
          <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[var(--text-main)] tracking-wide leading-tight">
            Ngươi đã truy cập quá sâu vào vũ trụ rồi, quay lại đi!
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light max-w-md mx-auto leading-relaxed">
            Cung đường này chưa từng được các vì sao định danh trong bản đồ thiên hà. Hãy để Tinh Vân Tiên Sinh dẫn lối ngươi về lại bàn bốc quẻ.
          </p>
        </div>

        {/* Back Button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-[#121110] border-2 border-[var(--border-main)] text-xs sm:text-sm font-sans font-bold uppercase tracking-wider shadow-[3.5px_3.5px_0px_var(--border-main)] hover:translate-x-[-1.5px] hover:translate-y-[-1.5px] hover:shadow-[5px_5px_0px_var(--border-main)] active:translate-x-[1.5px] active:translate-y-[1.5px] active:shadow-[1.5px_1.5px_0px_var(--border-main)] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay Lại Bàn Bài</span>
        </Link>
      </motion.div>
    </main>
  );
}
