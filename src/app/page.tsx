'use client';

import React from 'react';
import { useTarotStore } from '@/lib/store/useTarotStore';
import QuestionForm from '@/components/tarot/QuestionForm';
import TarotDeck from '@/components/tarot/TarotDeck';
import SpreadLayout from '@/components/tarot/SpreadLayout';
import AIInterpretationView from '@/components/tarot/AIInterpretationView';

export default function Home() {
  const { step, resetReading, theme, toggleTheme } = useTarotStore();

  return (
    <div className="flex-1 flex flex-col justify-between max-w-4xl w-full mx-auto px-4 py-4">
      {/* Minimal Header */}
      <header className="flex items-center justify-between py-4 border-b border-[var(--border-main)] mb-4">
        <div 
          onClick={resetReading} 
          className="flex items-center gap-2 cursor-pointer group"
        >
          <span className="font-serif font-semibold text-base md:text-lg text-[var(--text-main)] tracking-wide">
            Arcanum Tarot
          </span>
          <span className="text-[10px] font-sans px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-main)] text-[var(--text-muted)]">
            AI Journal
          </span>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2">
          {/* Light / Dark Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle Light/Dark Theme"
            className="px-3 py-1 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-main)] text-[var(--text-main)] text-xs font-sans hover:border-[var(--border-hover)] transition-colors"
          >
            {theme === 'dark' ? 'Giao diện Tối' : 'Giao diện Sáng'}
          </button>

          {/* Reset Button */}
          {step !== 'QUESTION' && (
            <button
              onClick={resetReading}
              className="px-3 py-1.5 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-main)] text-[var(--text-main)] text-xs hover:border-[var(--border-hover)] transition-all font-sans"
            >
              Bắt đầu lại
            </button>
          )}
        </div>
      </header>

      {/* Main Experience Container */}
      <main className="flex-1 flex flex-col justify-center items-center py-2">
        {step === 'QUESTION' && <QuestionForm />}
        {step === 'DRAWING' && <TarotDeck />}
        {step === 'REVEALING' && <SpreadLayout />}
        {step === 'AI_READING' && <AIInterpretationView />}
      </main>

      {/* Minimal Clean Footer */}
      <footer className="py-4 border-t border-[var(--border-main)] text-center text-xs text-[var(--text-muted)] font-light">
        <p>Arcanum Tarot. Lật bài, mở bài.</p>
      </footer>
    </div>
  );
}
