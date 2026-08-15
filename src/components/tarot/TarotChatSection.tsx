'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTarotStore } from '@/lib/store/useTarotStore';
import ThinkingOrbWrapper from '@/components/canvas/ThinkingOrbWrapper';

export default function TarotChatSection() {
  const { chatMessages, isChatLoading, chatError, sendChatMessage } = useTarotStore();
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatMessages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isChatLoading) return;
    sendChatMessage(inputText);
    setInputText('');
  };

  return (
    <section className="w-full pt-8 border-t-2 border-[var(--border-main)] mt-10 space-y-6">
      {/* Header with Thinking Orb Avatar */}
      <div className="text-center flex flex-col items-center space-y-3">
        <div className="inline-flex items-center px-3.5 py-1 rounded bg-[var(--accent)] text-[#121110] border-1.5 border-[var(--border-main)] text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider shadow-[2.5px_2.5px_0px_var(--border-main)]">
          <span>03 // HỘI THOẠI NỐI TIẾP</span>
        </div>

        {/* Animated Thinking Orb: 'working' when idle, 'connecting' at 3x speed when Tiên Sinh is answering */}
        <ThinkingOrbWrapper isConnecting={isChatLoading} scale={1.45} className="my-1" />

        <h3 className="font-serif text-2xl md:text-4xl font-bold text-[var(--text-main)] tracking-wide">
          Trò Chuyện Cùng Tinh Vân Tiên Sinh
        </h3>

        <p className="text-xs md:text-sm text-[var(--text-muted)] font-light max-w-md mx-auto leading-relaxed">
          Bạn có thể nhắn tin hỏi thêm Tinh Vân Tiên Sinh về lá bài hay bất kỳ trăn trở nào của mình.
        </p>
      </div>

      {/* Messages List Container */}
      {chatMessages.length > 0 && (
        <div className="space-y-4 max-w-2xl mx-auto pt-2">
          {chatMessages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <span className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-main)] mb-1 px-1 font-bold">
                {msg.role === 'user' ? 'Bạn' : 'Tinh Vân Tiên Sinh'}
              </span>

              <div
                className={`p-3.5 sm:p-4 rounded-xl text-xs md:text-sm leading-relaxed max-w-[92%] sm:max-w-[85%] border-2 border-[var(--border-main)] ${
                  msg.role === 'user'
                    ? 'bg-[var(--accent)] text-[#121110] shadow-[3px_3px_0px_var(--border-main)] font-sans font-medium'
                    : 'bg-[var(--bg-card)] text-[var(--text-main)] shadow-[3px_3px_0px_var(--border-main)] font-serif'
                }`}
              >
                <p className="whitespace-pre-line [text-wrap:pretty]">{msg.content}</p>
              </div>
            </motion.div>
          ))}

          {/* Loading Indicator for AI typing with mini connecting orb */}
          {isChatLoading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-start"
            >
              <span className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-main)] mb-1 px-1 font-bold">
                Tinh Vân Tiên Sinh
              </span>
              <div className="p-3.5 sm:p-4 rounded-xl bg-[var(--bg-card)] border-2 border-[var(--border-main)] shadow-[3px_3px_0px_var(--border-main)] flex items-center gap-3">
                <ThinkingOrbWrapper isConnecting={true} size={20} scale={1.2} showGlow={false} />
                <span className="text-xs font-serif italic text-[var(--text-muted)] font-medium">
                  Tinh Vân Tiên Sinh đang suy ngẫm cùng các vì sao...
                </span>
              </div>
            </motion.div>
          )}

          <div ref={chatEndRef} />
        </div>
      )}

      {/* Error Notice */}
      {chatError && (
        <div className="max-w-md mx-auto text-center p-3.5 rounded-lg bg-red-500/10 border-1.5 border-red-500 shadow-[2.5px_2.5px_0px_#ef4444]">
          <p className="text-xs text-red-600 dark:text-red-400 font-sans font-bold">{chatError}</p>
        </div>
      )}

      {/* Single Input Form */}
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto flex items-center gap-2.5 pt-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Hỏi thêm Tinh Vân Tiên Sinh về quẻ bài..."
          disabled={isChatLoading}
          className="flex-1 px-4 py-3.5 rounded-xl bg-[var(--bg-card)] border-2 border-[var(--border-main)] text-[var(--text-main)] text-xs md:text-sm placeholder-[var(--text-subtle)] focus:outline-none focus:shadow-[3px_3px_0px_var(--border-main)] transition-all font-sans"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isChatLoading}
          className="px-6 py-3.5 rounded-xl bg-[var(--accent)] text-[#121110] text-xs font-sans font-bold uppercase tracking-wider border-2 border-[var(--border-main)] shadow-[3px_3px_0px_var(--border-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_var(--border-main)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1.5px_1.5px_0px_var(--border-main)] transition-all disabled:opacity-40 cursor-pointer whitespace-nowrap"
        >
          <span>{isChatLoading ? 'Đang gửi' : 'Hỏi'}</span>
        </button>
      </form>
    </section>
  );
}
