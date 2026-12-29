import { describe, expect, it } from 'vitest';
import { TAROT_CARDS } from '@/lib/tarot-data';
import { SPREADS } from '@/lib/spreads';
import { buildTarotMasterPrompt } from '@/lib/ai/prompt-builder';
import { validateInterpretPayload, validateChatPayload } from '@/lib/ai/validation';
import { createSlidingWindowLimiter } from '@/lib/ai/rate-limit';
import { POST as interpretPost } from '@/app/api/tarot/interpret/route';
import { POST as chatPost } from '@/app/api/tarot/chat/route';
import { NextRequest } from 'next/server';

describe('tarot deck and spread integrity', () => {
  it('contains a complete 78-card deck with unique IDs and required fields', () => {
    expect(TAROT_CARDS).toHaveLength(78);
    const ids = new Set(TAROT_CARDS.map((c) => c.id));
    expect(ids.size).toBe(78);
    for (const card of TAROT_CARDS) {
      expect(card.name.trim().length).toBeGreaterThan(0);
      expect(card.nameVi.trim().length).toBeGreaterThan(0);
      expect(card.keywords.length).toBeGreaterThan(0);
    }
  });

  it('defines single, three, and celtic spreads with matching position counts', () => {
    expect(SPREADS.single.cardCount).toBe(SPREADS.single.positions.length);
    expect(SPREADS.three.cardCount).toBe(SPREADS.three.positions.length);
    expect(SPREADS.celtic.cardCount).toBe(SPREADS.celtic.positions.length);
  });
});

describe('prompt builder', () => {
  it('includes question, topic label, card names, and orientation', () => {
    const { systemPrompt, userPrompt } = buildTarotMasterPrompt({
      question: 'Should I switch roles?',
      topic: 'career',
      spreadType: 'single',
      selectedCards: [
        {
          cardId: 'major-0',
          cardName: 'The Fool',
          cardNameVi: 'Kẻ Khờ',
          isReversed: true,
          positionName: 'Thông điệp',
          positionDesc: 'Core guidance',
          keywords: ['new start'],
          meaningUpright: 'Leap',
          meaningReversed: 'Pause',
        },
      ],
    });
    expect(systemPrompt).toContain('JSON');
    expect(userPrompt).toContain('Should I switch roles?');
    expect(userPrompt).toContain('The Fool');
    expect(userPrompt).toContain('Chiều Ngược');
  });
});

describe('AI payload validation', () => {
  it('accepts valid interpret payload and trims fields', () => {
    const result = validateInterpretPayload({
      question: '  Career outlook  ',
      topic: 'career',
      spreadType: 'single',
      selectedCards: [
        { cardId: 'm0', cardNameVi: 'Kẻ Khờ', positionName: 'Thông điệp', isReversed: false, keywords: ['bắt đầu'] },
      ],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.question).toBe('Career outlook');
      expect(result.data.selectedCards).toHaveLength(1);
    }
  });

  it('rejects empty cards, invalid topics, oversized text, and malformed chat bodies', () => {
    expect(validateInterpretPayload({ selectedCards: [] }).ok).toBe(false);
    expect(validateInterpretPayload({ topic: 'hacking', selectedCards: [{ cardNameVi: 'A', positionName: 'B' }] }).ok).toBe(false);
    expect(validateInterpretPayload({ question: 'x'.repeat(1001), selectedCards: [{ cardNameVi: 'A', positionName: 'B' }] }).ok).toBe(false);
    expect(validateChatPayload({ newMessage: '   ' }).ok).toBe(false);
    expect(validateChatPayload({ newMessage: 'a'.repeat(1001) }).ok).toBe(false);
    expect(validateChatPayload({ newMessage: 'hi', messages: new Array(31).fill({ role: 'user', content: 'x' }) }).ok).toBe(false);
  });
});

describe('sliding window rate limiter', () => {
  it('enforces max requests and resets after window expires', () => {
    const limiter = createSlidingWindowLimiter({ windowMs: 1000, maxRequests: 2 });
    expect(limiter.check('1.2.3.4', 100).allowed).toBe(true);
    expect(limiter.check('1.2.3.4', 200).allowed).toBe(true);
    const blocked = limiter.check('1.2.3.4', 300);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(limiter.check('1.2.3.4', 1200).allowed).toBe(true);
  });
});

describe('API route handlers', () => {
  it('returns editorial fallback from /api/tarot/interpret when GEMINI_API_KEY is unset', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const req = new Request('http://localhost/api/tarot/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.1' },
        body: JSON.stringify({
          question: 'Test reading',
          topic: 'general',
          spreadType: 'single',
          selectedCards: [{ cardId: 'm0', cardNameVi: 'Kẻ Khờ', positionName: 'Thông điệp', keywords: ['mới'] }],
        }),
      });
      const res = await interpretPost(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(typeof data.overview).toBe('string');
      expect(data.cardsBreakdown).toHaveLength(1);
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it('returns 400 on invalid chat payload', async () => {
    const req = new NextRequest('http://localhost/api/tarot/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '198.51.100.2' },
      body: JSON.stringify({ newMessage: '' }),
    });
    const res = await chatPost(req);
    expect(res.status).toBe(400);
  });
});
