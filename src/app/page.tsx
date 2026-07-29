'use client';

import React from 'react';
import { useTarotStore } from '@/lib/store/useTarotStore';
import QuestionForm from '@/components/tarot/QuestionForm';
import TarotDeck from '@/components/tarot/TarotDeck';

export default function Home() {
  const { step, resetReading, theme, toggleTheme } = useTarotStore();

  return (
    <div className="flex-1 flex flex-col justify-between max-w-4xl w-full mx-auto px-4 py-4">
      {/* Neo-Brutalist & Editorial Header */}
      <header className="flex items-center justify-between py-4 border-b-2 border-[var(--border-main)] mb-6">
        <div 
          onClick={resetReading} 
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <span className="font-serif font-bold text-lg md:text-xl text-[var(--text-main)] tracking-wider uppercase">
            Tinh Vân Tarot
          </span>
          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--bg-subtle)] border border-[var(--border-main)] text-[var(--text-main)] font-semibold shadow-[1.5px_1.5px_0px_var(--border-main)]">
            Tinh Vân Tiên Sinh
          </span>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2.5">
          {/* Light / Dark Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle Light/Dark Theme"
            className="px-3 py-1.5 rounded-md bg-[var(--bg-card)] border-1.5 border-[var(--border-main)] text-[var(--text-main)] text-xs font-mono font-medium shadow-[2px_2px_0px_var(--border-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_var(--border-main)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_var(--border-main)] transition-all cursor-pointer"
          >
            {theme === 'dark' ? 'Giao diện Tối' : 'Giao diện Sáng'}
          </button>

          {/* Reset Button */}
          {step !== 'QUESTION' && (
            <button
              onClick={resetReading}
              className="px-3.5 py-1.5 rounded-md bg-[var(--accent)] text-[#121110] border-1.5 border-[var(--border-main)] text-xs font-mono font-bold uppercase shadow-[2px_2px_0px_var(--border-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_var(--border-main)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_var(--border-main)] transition-all cursor-pointer"
            >
              Bắt đầu lại
            </button>
          )}
        </div>
      </header>

      {/* Main Experience Container */}
      <main className="flex-1 flex flex-col justify-center items-center py-2">
        {step === 'QUESTION' ? <QuestionForm /> : <TarotDeck />}
      </main>

      {/* Editorial Neo-Brutalist Footer */}
      <footer className="py-4 border-t-2 border-[var(--border-main)] text-center text-xs text-[var(--text-muted)] font-mono uppercase tracking-widest">
        <p>Tinh Vân Tarot. Không bốc phét, chỉ bốc bài.</p>
      </footer>
    </div>
  );
}
