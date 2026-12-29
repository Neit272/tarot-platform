# Arcanum Tarot (Tinh Van Tarot)

Interactive 3D Tarot reading web application built with Next.js 16, React 19, Three.js, Framer Motion, and Google Gemini AI.

**Live Demo:** https://tinh-van-tarot.vercel.app/

## Architecture

```mermaid
flowchart LR
    UI["Next.js 16 App Router (React 19 + Three.js + Framer Motion)"] --> Store["Zustand Reading State"]
    UI --> Interpret["POST /api/tarot/interpret"]
    UI --> Chat["POST /api/tarot/chat"]
    Interpret --> Guard["Rate Limiter + Payload Validator"]
    Chat --> Guard
    Guard --> Cascade["Gemini Multi-Model Fallback Cascade"]
    Cascade -->|"Key missing or upstream error"| Fallback["Deterministic Editorial Fallback"]
```

## Key Engineering Highlights

- **Hardened AI Route Handlers**:
  - Server-only `GEMINI_API_KEY` (removed `NEXT_PUBLIC_GEMINI_API_KEY` fallback).
  - Runtime payload validation (`src/lib/ai/validation.ts`) enforcing topic/spread allowlists, card count bounds (`1..10`), text length limits (`<= 1000` chars), and conversation history caps (`<= 30` messages).
  - Sliding-window IP rate limiter (`src/lib/ai/rate-limit.ts`) returning `429` with `Retry-After` headers.
- **Resilient LLM Fallback Cascade**: Cycles through configurable Gemini models (`GEMINI_MODEL` primary) and falls back cleanly to a deterministic structured reading when API credentials are unavailable.
- **Interactive 3D Experience**: Full 78-card deck (`TAROT_CARDS`) with Three.js cosmic backdrop, 3D card flip physics, and Single / Three-Card / Celtic Cross spreads.

## Local Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
2. Add your server-only `GEMINI_API_KEY` (optional for local development; deterministic fallback runs when unset).
3. Install dependencies and verify:
   ```bash
   npm ci
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

## Automated Tests

Vitest (`tests/tarot.test.ts`) validates:

- Complete 78-card deck integrity and spread position consistency.
- Prompt builder context injection (question, topic, orientation).
- Payload validator acceptance, trimming, and rejection of malformed/oversized inputs.
- Sliding-window rate limiter enforcement and expiry.
- API route fallback response (`200`) and invalid chat rejection (`400`).

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS v4, Three.js, Framer Motion, Zustand
- **AI Backend**: Next.js Route Handlers, Google GenAI SDK (`@google/genai`), custom validation & rate-limiting
- **Testing & CI**: Vitest, ESLint, GitHub Actions (`.github/workflows/ci.yml`)
