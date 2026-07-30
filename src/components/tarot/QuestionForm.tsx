'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTarotStore } from '@/lib/store/useTarotStore';
import { ReadingTopic, SpreadType, Participant } from '@/types/tarot';
import { SPREADS } from '@/lib/spreads';

const TOPICS: { id: ReadingTopic; label: string }[] = [
  { id: 'general', label: 'Tổng quan' },
  { id: 'love', label: 'Tình yêu' },
  { id: 'career', label: 'Công việc' },
  { id: 'finance', label: 'Tài chính' },
  { id: 'spirit', label: 'Định hướng' },
  { id: 'self', label: 'Bản thân' },
  { id: 'health', label: 'Sức khỏe' },
  { id: 'family', label: 'Gia đình' },
  { id: 'study', label: 'Học tập' },
  { id: 'decision', label: 'Quyết định' },
];

const YEARS = Array.from({ length: 80 }, (_, i) => String(2015 - i));

// Helper tính chính xác số ngày trong tháng (bao gồm năm nhuận & tháng 28/29/30/31 ngày)
function getDaysInMonth(monthStr?: string, yearStr?: string): number {
  if (!monthStr) return 31;
  const month = parseInt(monthStr, 10);
  const year = yearStr ? parseInt(yearStr, 10) : 2024; // Mặc định 2024 (năm nhuận) nếu chưa chọn năm
  return new Date(year, month, 0).getDate();
}

export default function QuestionForm() {
  const {
    question,
    topic,
    spreadType,
    participants,
    setQuestion,
    setTopic,
    setSpreadType,
    updateParticipant,
    addParticipant,
    removeParticipant,
    startReading,
  } = useTarotStore();

  const [hasError, setHasError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) {
      setHasError(true);
      return;
    }
    setHasError(false);
    startReading();
  };

  const handleMonthChange = (pId: string, monthVal: string, yearVal?: string, currentDay?: string) => {
    const newMaxDays = getDaysInMonth(monthVal, yearVal);
    const fieldsToUpdate: Partial<Participant> = { dobMonth: monthVal };
    if (currentDay && parseInt(currentDay, 10) > newMaxDays) {
      fieldsToUpdate.dobDay = String(newMaxDays);
    }
    updateParticipant(pId, fieldsToUpdate);
  };

  const handleYearChange = (pId: string, yearVal: string, monthVal?: string, currentDay?: string) => {
    const newMaxDays = getDaysInMonth(monthVal, yearVal);
    const fieldsToUpdate: Partial<Participant> = { dobYear: yearVal };
    if (currentDay && parseInt(currentDay, 10) > newMaxDays) {
      fieldsToUpdate.dobDay = String(newMaxDays);
    }
    updateParticipant(pId, fieldsToUpdate);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="w-full max-w-2xl mx-auto px-2 py-4"
    >
      {/* Editorial Header */}
      <div className="text-center mb-8 space-y-2.5">
        <span className="text-[10px] sm:text-[11px] font-sans font-bold tracking-wider uppercase px-3.5 py-1 rounded bg-[var(--accent)] text-[#121110] border-1.5 border-[var(--border-main)] shadow-[2px_2px_0px_var(--border-main)] inline-block">
          TỰ TAY CHỌN BÀI
        </span>

        <h2 className="font-serif text-3xl md:text-5xl font-bold text-[var(--text-main)] tracking-tight pt-2">
          Lật bài, mở bài.
        </h2>

        <p className="text-xs md:text-sm text-[var(--text-muted)] font-light max-w-md mx-auto leading-relaxed [text-wrap:balance]">
          Lắng nghe tiếng nói nội tâm và nhận góc nhìn sâu sắc cho những băn khoăn trên hành trình của ngươi.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-[var(--bg-card)] p-6 md:p-8 rounded-xl border-2 border-[var(--border-main)] shadow-[5px_5px_0px_var(--border-main)]">
        {/* 01. Expanded Topic Selection */}
        <div>
          <label className="block text-[11px] sm:text-xs font-sans font-bold uppercase tracking-wider text-[var(--text-main)] mb-3">
            01. Lĩnh vực quan tâm
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {TOPICS.map((t) => {
              const isSelected = topic === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTopic(t.id)}
                  className={`flex items-center justify-center px-3 py-2.5 rounded-lg text-xs font-sans font-bold transition-all border-1.5 cursor-pointer ${isSelected
                      ? 'bg-[var(--accent)] text-[#121110] border-[var(--border-main)] shadow-[3px_3px_0px_var(--border-main)] translate-x-[-1px] translate-y-[-1px]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-main)] text-[var(--text-main)] hover:shadow-[2px_2px_0px_var(--border-main)]'
                    }`}
                >
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 02. Spread Type Selection */}
        <div>
          <label className="block text-[11px] sm:text-xs font-sans font-bold uppercase tracking-wider text-[var(--text-main)] mb-3">
            02. Số lá trải bài
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(Object.keys(SPREADS) as SpreadType[]).map((st) => {
              const config = SPREADS[st];
              const isSelected = spreadType === st;
              return (
                <div
                  key={st}
                  onClick={() => setSpreadType(st)}
                  className={`cursor-pointer p-4 rounded-lg border-1.5 transition-all flex flex-col justify-between ${isSelected
                      ? 'bg-[var(--bg-subtle)] border-[var(--border-main)] shadow-[3.5px_3.5px_0px_var(--border-main)] text-[var(--text-main)]'
                      : 'bg-[var(--bg-card)] border-[var(--border-main)] text-[var(--text-muted)] hover:shadow-[2px_2px_0px_var(--border-main)]'
                    }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-serif text-sm text-[var(--text-main)] font-bold">
                        {config.nameVi}
                      </span>
                      <span className="text-[10px] font-sans font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent)] text-[#121110] border border-[var(--border-main)] shadow-[1.5px_1.5px_0px_var(--border-main)]">
                        {config.cardCount} lá
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] font-light leading-relaxed">
                      {config.descriptionVi}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 03. Dynamic Participants List */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-[11px] sm:text-xs font-sans font-bold uppercase tracking-wider text-[var(--text-main)]">
              03. Thông tin người đọc bài & Nhân vật
            </label>

            <button
              type="button"
              onClick={addParticipant}
              className="text-[11px] font-sans font-bold uppercase tracking-wider text-[var(--accent)] hover:underline cursor-pointer"
            >
              + Thêm người
            </button>
          </div>

          <div className="space-y-3">
            {participants.map((p, idx) => {
              const maxDays = getDaysInMonth(p.dobMonth, p.dobYear);

              return (
                <div
                  key={p.id}
                  className="p-4 rounded-lg bg-[var(--bg-subtle)] border-1.5 border-[var(--border-main)] shadow-[2.5px_2.5px_0px_var(--border-main)] space-y-3 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-wider text-[var(--text-main)]">
                      {idx === 0 ? 'Người 1 (Mặc định: Người hỏi)' : `Người ${idx + 1}`}
                    </span>

                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => removeParticipant(p.id)}
                        className="text-[var(--text-muted)] hover:text-red-500 transition-colors text-[11px] font-sans font-bold uppercase tracking-wider"
                        title="Xóa người này"
                      >
                        Xóa
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                    {/* Name */}
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) => updateParticipant(p.id, { name: e.target.value })}
                      placeholder="Tên"
                      className="px-3 py-2 rounded-md bg-[var(--bg-card)] border-1.5 border-[var(--border-main)] text-[var(--text-main)] placeholder-[var(--text-subtle)] focus:outline-none focus:shadow-[2px_2px_0px_var(--border-main)] text-xs font-sans sm:col-span-1"
                    />

                    {/* DOB Selects Group (3-cols on mobile, 3-cols on desktop) */}
                    <div className="grid grid-cols-3 gap-1.5 sm:col-span-3">
                      {/* Day Select */}
                      <select
                        value={p.dobDay || ''}
                        onChange={(e) => updateParticipant(p.id, { dobDay: e.target.value })}
                        className="px-1.5 py-2 rounded-md bg-[var(--bg-card)] border-1.5 border-[var(--border-main)] text-[var(--text-main)] focus:outline-none focus:shadow-[2px_2px_0px_var(--border-main)] text-[11px] sm:text-xs font-sans"
                      >
                        <option value="">Ngày</option>
                        {[...Array(maxDays)].map((_, dIdx) => (
                          <option key={dIdx + 1} value={String(dIdx + 1)}>
                            {dIdx + 1}
                          </option>
                        ))}
                      </select>

                      {/* Month Select */}
                      <select
                        value={p.dobMonth || ''}
                        onChange={(e) => handleMonthChange(p.id, e.target.value, p.dobYear, p.dobDay)}
                        className="px-1 py-2 rounded-md bg-[var(--bg-card)] border-1.5 border-[var(--border-main)] text-[var(--text-main)] focus:outline-none focus:shadow-[2px_2px_0px_var(--border-main)] text-[11px] sm:text-xs font-sans"
                      >
                        <option value="">Tháng</option>
                        {[...Array(12)].map((_, mIdx) => (
                          <option key={mIdx + 1} value={String(mIdx + 1)}>
                            T.{mIdx + 1}
                          </option>
                        ))}
                      </select>

                      {/* Year Select */}
                      <select
                        value={p.dobYear || ''}
                        onChange={(e) => handleYearChange(p.id, e.target.value, p.dobMonth, p.dobDay)}
                        className="px-1 py-2 rounded-md bg-[var(--bg-card)] border-1.5 border-[var(--border-main)] text-[var(--text-main)] focus:outline-none focus:shadow-[2px_2px_0px_var(--border-main)] text-[11px] sm:text-xs font-sans"
                      >
                        <option value="">Năm</option>
                        {YEARS.map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Role */}
                    <input
                      type="text"
                      value={p.role}
                      disabled={idx === 0}
                      onChange={(e) => updateParticipant(p.id, { role: e.target.value })}
                      placeholder="Vai trò"
                      className={`px-3 py-2 rounded-md border-1.5 text-xs font-sans sm:col-span-1 ${idx === 0
                          ? 'bg-[var(--bg-subtle)] border-[var(--border-main)] text-[var(--text-muted)] cursor-not-allowed'
                          : 'bg-[var(--bg-card)] border-[var(--border-main)] text-[var(--text-main)] focus:outline-none focus:shadow-[2px_2px_0px_var(--border-main)]'
                        }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 04. Question Text Area */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] sm:text-xs font-sans font-bold uppercase tracking-wider text-[var(--text-main)]">
              04. Câu hỏi Tarot <span className="text-red-500">*</span>
            </label>
          </div>

          {hasError && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3.5 rounded-lg bg-red-500/10 border-1.5 border-red-500 text-red-600 dark:text-red-400 text-xs font-sans font-bold flex items-center justify-between shadow-[2px_2px_0px_#ef4444]"
            >
              <span>Ngươi chưa nhập câu hỏi! Hãy điền điều thắc mắc trước khi Tinh Vân Tiên Sinh khởi tạo xào bài.</span>
            </motion.div>
          )}

          <textarea
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (e.target.value.trim()) setHasError(false);
            }}
            placeholder="Hãy nhập điều ngươi đang băn khoăn (bắt buộc)..."
            rows={3}
            className={`w-full px-4 py-3 rounded-lg bg-[var(--bg-subtle)] border-1.5 text-[var(--text-main)] placeholder-[var(--text-subtle)] focus:outline-none text-xs sm:text-sm font-sans transition-all resize-none leading-relaxed ${hasError
                ? 'border-red-500 focus:shadow-[3px_3px_0px_#ef4444]'
                : 'border-[var(--border-main)] focus:shadow-[3px_3px_0px_var(--border-main)]'
              }`}
          />
        </div>

        {/* Neo-Brutalist Submit Button */}
        <button
          type="submit"
          className="w-full py-4 rounded-xl bg-[var(--accent)] text-[#121110] font-sans font-bold text-xs sm:text-sm tracking-wider uppercase border-2 border-[var(--border-main)] shadow-[4px_4px_0px_var(--border-main)] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_var(--border-main)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_var(--border-main)] transition-all flex items-center justify-center cursor-pointer"
        >
          <span>Bắt đầu xào bài</span>
        </button>
      </form>
    </motion.div>
  );
}
