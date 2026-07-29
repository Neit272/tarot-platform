# PRODUCT.md - Arcanum Tarot Platform

## Overview

Arcanum Tarot is a high-end, personal interactive single-page web application (SPA) that combines traditional Tarot reading with AI (LLM) interpretation, interactive follow-up chat, and fluid 3D visual card animations.

## Product Intent

- **Category**: Interactive Web App / AI Persona Showcase
- **Audience**: Personal use & showcase
- **Core Value**: Mystical, immersive, and deeply insightful Tarot readings powered by structured LLM responses, clean editorial typography, and exceptional 3D card physics.
- **Brand Name**: Tinh Vân Tarot
- **Tagline**: *"Không bốc phét, chỉ bốc bài!"*

---

## Design System & Aesthetic Principles

### 1. Dual Theme System (Dark Ambient & Light Cream)

- **Dark Mode (Default)**: Deep obsidian background (`#0c0a0d`), rich violet-tinted surfaces (`#161219`), luminous lavender purple accent (`#a78bfa`).
- **Light Mode**: Warm cream background (`#f8f6f2`), subtle gold-tinted surfaces (`#f0ebd9`), muted purple accent (`#7c3aed`).

### 2. Typography

- **Headings**: `Cinzel` (`--font-cinzel`) — classic, high-end serif font for titles and Roman numeral headers.
- **Body Text**: `Plus Jakarta Sans` (`--font-jakarta`) — clean, legible sans-serif font for reading and form inputs.
- **Anti-Orphan Typography**: Applied `preventOrphans(text)` with Non-Breaking Spaces (`\u00A0`) binding the last 4 words, alongside `[text-wrap:balance]` and `[text-wrap:pretty]` CSS rules.

### 3. Anti AI Slop UI Rules

- **Pure Editorial Text**: 100% text-based UI with zero decorative emojis, zero Lucide SVG icons, and zero em dashes (`—`).
- **Consistent Section Hierarchy**: Roman Numeral section headers (I, II, III, IV) formatted identically with full-width bottom borders (`border-b border-[var(--border-main)] pb-2`).

### 4. Motion Principles

- Fluid 3D card flips powered by Framer Motion and CSS 3D perspectives (`perspective: 1000px`, `transform-style: preserve-3d`).
- Multi-phase automated 3D shuffle animation (`split`, `riffle`, `bridge`, `burst`, `converge`).
- Dense 78-card arc fan deck layout with sharp hover lift animations.

---

## Core Features & Business Logic

### 1. Topic Selection (10 Categories)

- `general` (Tổng quan), `love` (Tình yêu), `career` (Công việc), `finance` (Tài chính), `spirit` (Định hướng), `self` (Bản thân), `health` (Sức khỏe), `family` (Gia đình), `study` (Học tập), `decision` (Quyết định).

### 2. Spreads (3 Configuration Types)

- **Single Card** (`single`): 1 lá bài cho câu hỏi nhanh.
- **Three Cards** (`three`): 3 lá bài (Quá khứ - Hiện tại - Tương lai).
- **Celtic Cross** (`ten`): 10 lá bài phân tích toàn diện.

### 3. Participant Management & Calendar Logic

- Person 1 default role is fixed as `"Người hỏi"`.
- Dynamic addition/removal of subsequent participants with customizable free-text roles (e.g. "Đối phương", "Sếp").
- **Leap Year & Days-in-Month Calendar Validation**: Day dropdown dynamically restricts maximum available days based on the selected Month and Year (February 28/29 days, April/June/Sept/Nov 30 days, Jan/Mar/May/July/Aug/Oct/Dec 31 days). Auto-adjusts invalid day selections.

### 4. Form Validation & Single-Draw Flow

- **Form Requirement**: Custom web app UI error banner enforces required question input before card shuffling (no native browser popups).
- **Fixed Fate Reading**: "Chọn lại" button is removed once cards are drawn; quẻ bài remains fixed for fate integrity.
- **Full Reading Reset**: Clicking "Tạo bàn bài mới" clears all inputs, questions, and participant data completely.

### 5. AI Follow-Up Chat (Trò Chuyện Nối Tiếp Với AI Tarot Master)

- **Full Context Memory**: Passes original question, drawn cards, and initial 4-section interpretation into the system prompt.
- **Interactive Follow-Up**: Allows users to type free-form follow-up questions to delve deeper into individual cards, relationships, or advice.

---

## Architecture Map

- **Routing & Pages**: Next.js 16 App Router
  - \[src/app/page.tsx\](file:///home/tieens/Github/tarot-platform/src/app/page.tsx): Main SPA state orchestrator & header/footer layout.
  - \[src/app/layout.tsx\](file:///home/tieens/Github/tarot-platform/src/app/layout.tsx): Root layout with metadata, fonts (`Cinzel`, `Plus Jakarta Sans`), and hydration suppression.
  - \[src/app/globals.css\](file:///home/tieens/Github/tarot-platform/src/app/globals.css): OKLCH & CSS custom variables for dual theme tokens.
- **Serverless API Routes**:
  - \[src/app/api/tarot/interpret/route.ts\](file:///home/tieens/Github/tarot-platform/src/app/api/tarot/interpret/route.ts): Handles initial Tarot interpretation via Google Gemini API (`@google/genai` / `gemini-flash-latest`).
  - \[src/app/api/tarot/chat/route.ts\](file:///home/tieens/Github/tarot-platform/src/app/api/tarot/chat/route.ts): Handles follow-up Q&A conversation while maintaining 100% full reading context.
- **State Management**:
  - \[src/lib/store/useTarotStore.ts\](file:///home/tieens/Github/tarot-platform/src/lib/store/useTarotStore.ts): Zustand store for app step state, topic, spread, participants, card deck, AI interpretation, and chat messages.
- **Core Components**:
  - \[src/components/tarot/QuestionForm.tsx\](file:///home/tieens/Github/tarot-platform/src/components/tarot/QuestionForm.tsx): Form for topics, spreads, participants, and question entry.
  - \[src/components/tarot/TarotDeck.tsx\](file:///home/tieens/Github/tarot-platform/src/components/tarot/TarotDeck.tsx): 78-card interactive 3D arc fan deck & target slot flying animation.
  - \[src/components/tarot/AIInterpretationView.tsx\](file:///home/tieens/Github/tarot-platform/src/components/tarot/AIInterpretationView.tsx): Editorial journal view displaying I, II, III, IV Roman Numeral sections and cosmic quotes.
  - \[src/components/tarot/TarotChatSection.tsx\](file:///home/tieens/Github/tarot-platform/src/components/tarot/TarotChatSection.tsx): Anti AI Slop text-based chat interface for follow-up questions.
  - \[src/components/tarot/Card3D.tsx\](file:///home/tieens/Github/tarot-platform/src/components/tarot/Card3D.tsx): Interactive 3D card tilt & flip component using `/public/card-back.jpg`.