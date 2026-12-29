import { ReadingTopic, SpreadType } from '@/types/tarot';

export const ALLOWED_TOPICS: readonly ReadingTopic[] = [
  'general',
  'love',
  'career',
  'spirit',
  'finance',
  'health',
  'family',
  'study',
  'self',
  'decision',
];

export const ALLOWED_SPREADS: readonly SpreadType[] = ['single', 'three', 'celtic'];

export const MAX_TEXT_LENGTH = 1000;
export const MAX_CARDS = 10;
export const MAX_MESSAGES = 30;
export const MAX_PARTICIPANTS = 5;

const clampText = (value: unknown, maxLen: number): string => {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
};

export interface ValidatedInterpretPayload {
  question: string;
  topic: ReadingTopic;
  spreadType: SpreadType;
  participants: Array<{
    role?: string;
    name?: string;
    dobDay?: string;
    dobMonth?: string;
    dobYear?: string;
  }>;
  selectedCards: Array<{
    cardId: string;
    cardNameVi: string;
    positionName: string;
    isReversed: boolean;
    keywords: string[];
  }>;
}

export function validateInterpretPayload(
  raw: unknown
): { ok: true; data: ValidatedInterpretPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const body = raw as Record<string, unknown>;
  if (typeof body.question === 'string' && body.question.length > MAX_TEXT_LENGTH) {
    return { ok: false, error: `Question exceeds ${MAX_TEXT_LENGTH} characters.` };
  }

  const topicRaw = typeof body.topic === 'string' ? body.topic : 'general';
  if (!ALLOWED_TOPICS.includes(topicRaw as ReadingTopic)) {
    return { ok: false, error: 'Invalid reading topic.' };
  }

  const spreadRaw = typeof body.spreadType === 'string' ? body.spreadType : 'three';
  if (!ALLOWED_SPREADS.includes(spreadRaw as SpreadType)) {
    return { ok: false, error: 'Invalid spread type.' };
  }

  if (!Array.isArray(body.selectedCards) || body.selectedCards.length === 0) {
    return { ok: false, error: 'selectedCards must be a non-empty array.' };
  }
  if (body.selectedCards.length > MAX_CARDS) {
    return { ok: false, error: `selectedCards cannot exceed ${MAX_CARDS} cards.` };
  }

  const selectedCards: ValidatedInterpretPayload['selectedCards'] = [];
  for (const item of body.selectedCards) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Each selected card must be an object.' };
    }
    const card = item as Record<string, unknown>;
    const cardNameVi = clampText(card.cardNameVi, 120);
    const positionName = clampText(card.positionName, 120);
    if (!cardNameVi || !positionName) {
      return { ok: false, error: 'Each selected card requires cardNameVi and positionName.' };
    }
    const keywords = Array.isArray(card.keywords)
      ? card.keywords
          .filter((k): k is string => typeof k === 'string')
          .map((k) => k.trim().slice(0, 40))
          .slice(0, 8)
      : [];
    selectedCards.push({
      cardId: clampText(card.cardId, 64) || 'unknown',
      cardNameVi,
      positionName,
      isReversed: Boolean(card.isReversed),
      keywords,
    });
  }

  const participants = Array.isArray(body.participants)
    ? body.participants
        .slice(0, MAX_PARTICIPANTS)
        .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .map((p) => ({
          role: clampText(p.role, 60),
          name: clampText(p.name, 80),
          dobDay: clampText(p.dobDay, 4),
          dobMonth: clampText(p.dobMonth, 4),
          dobYear: clampText(p.dobYear, 6),
        }))
    : [];

  return {
    ok: true,
    data: {
      question: clampText(body.question, MAX_TEXT_LENGTH),
      topic: topicRaw as ReadingTopic,
      spreadType: spreadRaw as SpreadType,
      participants,
      selectedCards,
    },
  };
}

export interface ValidatedChatPayload {
  question: string;
  topic: ReadingTopic;
  spreadType: SpreadType;
  participants: unknown[];
  selectedCards: unknown[];
  interpretation?: {
    overview?: string;
    holisticAdvice?: string;
    actionSteps?: string[];
  };
  messages: Array<{ role: 'user' | 'model'; content: string }>;
  newMessage: string;
}

export function validateChatPayload(
  raw: unknown
): { ok: true; data: ValidatedChatPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const body = raw as Record<string, unknown>;
  if (typeof body.newMessage !== 'string' || body.newMessage.trim().length === 0) {
    return { ok: false, error: 'newMessage must be a non-empty string.' };
  }
  if (body.newMessage.length > MAX_TEXT_LENGTH) {
    return { ok: false, error: `newMessage exceeds ${MAX_TEXT_LENGTH} characters.` };
  }

  const topicRaw = typeof body.topic === 'string' ? body.topic : 'general';
  const topic = ALLOWED_TOPICS.includes(topicRaw as ReadingTopic)
    ? (topicRaw as ReadingTopic)
    : 'general';

  const spreadRaw = typeof body.spreadType === 'string' ? body.spreadType : 'three';
  const spreadType = ALLOWED_SPREADS.includes(spreadRaw as SpreadType)
    ? (spreadRaw as SpreadType)
    : 'three';

  if (Array.isArray(body.messages) && body.messages.length > MAX_MESSAGES) {
    return { ok: false, error: `messages history cannot exceed ${MAX_MESSAGES} entries.` };
  }

  const messages: ValidatedChatPayload['messages'] = Array.isArray(body.messages)
    ? body.messages
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .map((m): { role: 'user' | 'model'; content: string } => ({
          role: m.role === 'user' ? 'user' : 'model',
          content: clampText(m.content, MAX_TEXT_LENGTH),
        }))
        .filter((m) => m.content.length > 0)
    : [];

  return {
    ok: true,
    data: {
      question: clampText(body.question, MAX_TEXT_LENGTH),
      topic,
      spreadType,
      participants: Array.isArray(body.participants) ? body.participants.slice(0, MAX_PARTICIPANTS) : [],
      selectedCards: Array.isArray(body.selectedCards) ? body.selectedCards.slice(0, MAX_CARDS) : [],
      interpretation:
        body.interpretation && typeof body.interpretation === 'object'
          ? (body.interpretation as ValidatedChatPayload['interpretation'])
          : undefined,
      messages,
      newMessage: body.newMessage.trim(),
    },
  };
}
