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
      className="w-full max-w-2xl mx-auto px-4 py-4"
    >
      {/* Editorial Header */}
      <div className="text-center mb-8 space-y-2">
        <span className="text-[11px] font-sans font-medium tracking-wide uppercase px-3 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--accent)] border border-[var(--border-main)]">
          Tự tay chọn bài
        </span>

        <h2 className="font-serif text-3xl md:text-4xl font-normal text-[var(--text-main)] tracking-wide pt-1">
          Lật bài, mở bài.
        </h2>

        <p className="text-xs md:text-sm text-[var(--text-muted)] font-light max-w-md mx-auto leading-relaxed [text-wrap:balance]">
          Lắng nghe tiếng nói nội tâm và nhận góc nhìn sâu sắc cho những băn khoăn trên hành trình của bạn.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-[var(--bg-card)] p-6 md:p-7 rounded-xl border border-[var(--border-main)] shadow-sm">
        {/* 01. Expanded Topic Selection */}
        <div>
          <label className="block text-[11px] font-sans uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
            01. Lĩnh vực quan tâm
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {TOPICS.map((t) => {
              const isSelected = topic === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTopic(t.id)}
                  className={`flex items-center justify-center px-3 py-2 rounded-lg text-xs font-sans transition-all border ${
                    isSelected
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)] font-medium shadow-sm'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-main)] text-[var(--text-muted)] hover:text-[var(--text-main)]'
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
          <label className="block text-[11px] font-sans uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
            02. Số lá trải bài
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(Object.keys(SPREADS) as SpreadType[]).map((st) => {
              const config = SPREADS[st];
              const isSelected = spreadType === st;
              return (
                <div
                  key={st}
                  onClick={() => setSpreadType(st)}
                  className={`cursor-pointer p-3.5 rounded-lg border transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[var(--bg-subtle)] border-[var(--accent)] text-[var(--text-main)] font-medium'
                      : 'bg-[var(--bg-card)] border-[var(--border-main)] text-[var(--text-muted)] hover:border-[var(--border-hover)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-serif text-xs text-[var(--text-main)] font-medium">
                        {config.nameVi}
                      </span>
                      <span className="text-[10px] font-sans text-[var(--text-subtle)]">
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

        {/* 03. Dynamic Participants List with Precise Days-in-Month Logic */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-[11px] font-sans uppercase tracking-wider text-[var(--text-muted)]">
              03. Thông tin người đọc bài và Nhân vật liên quan
            </label>

            <button
              type="button"
              onClick={addParticipant}
              className="text-[11px] font-sans text-[var(--accent)] hover:underline cursor-pointer"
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
                  className="p-3.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-main)] space-y-2.5 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-sans font-medium uppercase tracking-wider text-[var(--accent)]">
                      {idx === 0 ? 'Người 1 (Mặc định: Người hỏi)' : `Người ${idx + 1}`}
                    </span>

                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => removeParticipant(p.id)}
                        className="text-[var(--text-subtle)] hover:text-red-500 transition-colors text-[11px]"
                        title="Xóa người này"
                      >
                        Xóa
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {/* Name */}
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) => updateParticipant(p.id, { name: e.target.value })}
                      placeholder="Tên"
                      className="px-3 py-1.5 rounded-md bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] placeholder-[var(--text-subtle)] focus:outline-none focus:border-[var(--accent)] text-xs font-sans sm:col-span-1"
                    />

                    {/* Day Select (Dynamically restricted by month & year) */}
                    <select
                      value={p.dobDay || ''}
                      onChange={(e) => updateParticipant(p.id, { dobDay: e.target.value })}
                      className="px-2 py-1.5 rounded-md bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)] text-xs font-sans"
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
                      className="px-2 py-1.5 rounded-md bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)] text-xs font-sans"
                    >
                      <option value="">Tháng</option>
                      {[...Array(12)].map((_, mIdx) => (
                        <option key={mIdx + 1} value={String(mIdx + 1)}>
                          Tháng {mIdx + 1}
                        </option>
                      ))}
                    </select>

                    {/* Year Select */}
                    <select
                      value={p.dobYear || ''}
                      onChange={(e) => handleYearChange(p.id, e.target.value, p.dobMonth, p.dobDay)}
                      className="px-2 py-1.5 rounded-md bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)] text-xs font-sans"
                    >
                      <option value="">Năm</option>
                      {YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>

                    {/* Role */}
                    <input
                      type="text"
                      value={p.role}
                      disabled={idx === 0}
                      onChange={(e) => updateParticipant(p.id, { role: e.target.value })}
                      placeholder="Vai trò"
                      className={`px-3 py-1.5 rounded-md border text-xs font-sans sm:col-span-1 ${
                        idx === 0
                          ? 'bg-[var(--bg-subtle)] border-[var(--border-main)] text-[var(--text-muted)] cursor-not-allowed'
                          : 'bg-[var(--bg-card)] border-[var(--border-main)] text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 04. Question Text Area (Custom Web App UI Validation) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-sans uppercase tracking-wider text-[var(--text-muted)]">
              04. Câu hỏi Tarot <span className="text-red-500">*</span>
            </label>
          </div>

          {hasError && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-sans font-medium flex items-center justify-between"
            >
              <span>Vui lòng nhập câu hỏi trước khi bắt đầu xào bài.</span>
            </motion.div>
          )}

          <textarea
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value);
              if (e.target.value.trim()) setHasError(false);
            }}
            placeholder="Hãy nhập câu hỏi bạn đang băn khoăn (bắt buộc)..."
            rows={3}
            className={`w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-subtle)] border text-[var(--text-main)] placeholder-[var(--text-subtle)] focus:outline-none text-xs font-sans transition-all resize-none leading-relaxed ${
              hasError
                ? 'border-red-500/70 focus:border-red-500 ring-1 ring-red-500/30'
                : 'border-[var(--border-main)] focus:border-[var(--accent)]'
            }`}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-3.5 rounded-lg bg-[var(--accent)] text-white font-medium text-xs tracking-wider uppercase hover:opacity-90 transition-all flex items-center justify-center cursor-pointer shadow-sm"
        >
          <span>Bắt đầu xào bài</span>
        </button>
      </form>
    </motion.div>
  );
}
