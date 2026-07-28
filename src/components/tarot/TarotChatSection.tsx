'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTarotStore } from '@/lib/store/useTarotStore';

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
    <section className="w-full pt-8 border-t border-[var(--border-main)] mt-10 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--border-main)] text-[11px] font-sans font-medium uppercase tracking-wider">
          <span>Hội Thoại Nối Tiếp</span>
        </div>

        <h3 className="font-serif text-2xl md:text-3xl font-normal text-[var(--text-main)] tracking-wide">
          Trò Chuyện Cùng Nhà Tiên Tri Arcanum
        </h3>

        <p className="text-xs text-[var(--text-muted)] font-light max-w-md mx-auto leading-relaxed">
          Bạn có thể nhắn tin hỏi thêm Nhà Tiên Tri Arcanum về lá bài hay bất kỳ trăn trở nào của mình.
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
              <span className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-muted)] mb-1 px-1 font-medium">
                {msg.role === 'user' ? 'Bạn' : 'Nhà Tiên Tri Arcanum'}
              </span>

              <div
                className={`p-4 rounded-xl text-xs md:text-sm font-light leading-relaxed max-w-[85%] border shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-[var(--accent)] text-white border-transparent rounded-tr-none'
                    : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-main)] rounded-tl-none font-serif'
                }`}
              >
                <p className="whitespace-pre-line [text-wrap:pretty]">{msg.content}</p>
              </div>
            </motion.div>
          ))}

          {/* Loading Indicator for AI typing */}
          {isChatLoading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-start"
            >
              <span className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-muted)] mb-1 px-1 font-medium">
                Nhà Tiên Tri Arcanum
              </span>
              <div className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-main)] rounded-tl-none flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-ping" />
                <span className="text-xs font-serif italic text-[var(--text-muted)]">
                  Đang suy ngẫm cùng các vì sao...
                </span>
              </div>
            </motion.div>
          )}

          <div ref={chatEndRef} />
        </div>
      )}

      {/* Error Notice */}
      {chatError && (
        <div className="max-w-md mx-auto text-center p-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-main)]">
          <p className="text-xs text-[var(--text-muted)]">{chatError}</p>
        </div>
      )}

      {/* Single Input Form */}
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto flex items-center gap-2 pt-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Hỏi thêm Nhà Tiên Tri Arcanum về quẻ bài hoặc tình huống của bạn..."
          disabled={isChatLoading}
          className="flex-1 px-4 py-3 rounded-lg bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] text-xs md:text-sm placeholder-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)] transition-all font-sans"
        />

        <button
          type="submit"
          disabled={!inputText.trim() || isChatLoading}
          className="px-5 py-3 rounded-lg bg-[var(--accent)] text-white text-xs font-medium uppercase tracking-wider hover:opacity-90 transition-all disabled:opacity-40 cursor-pointer whitespace-nowrap shadow-sm"
        >
          <span>{isChatLoading ? 'Đang gửi' : 'Hỏi'}</span>
        </button>
      </form>
    </section>
  );
}
