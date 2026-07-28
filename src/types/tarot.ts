export type SpreadType = 'single' | 'three' | 'celtic';

export type ReadingTopic = 
  | 'general' 
  | 'love' 
  | 'career' 
  | 'spirit' 
  | 'finance' 
  | 'health' 
  | 'family' 
  | 'study' 
  | 'self' 
  | 'decision';

export type ReadingStep = 'QUESTION' | 'DRAWING' | 'REVEALING' | 'AI_READING';

export interface TarotCard {
  id: string;
  name: string;
  nameVi: string;
  arcana: 'major' | 'minor';
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  element?: string;
  astrology?: string;
  number: number;
  imageUrl: string;
  keywords: string[];
  descriptionVi?: string;
  meaningUpright: string;
  meaningReversed: string;
}

export interface SpreadPosition {
  id: number;
  nameVi: string;
  descriptionVi: string;
}

export interface SpreadConfig {
  id: SpreadType;
  nameVi: string;
  cardCount: number;
  descriptionVi: string;
  positions: SpreadPosition[];
}

export interface SelectedCard {
  card: TarotCard;
  isReversed: boolean;
  position: SpreadPosition;
  isFlipped: boolean;
}

export interface Participant {
  id: string;
  name: string;
  dobDay?: string; // Ngày (1-31)
  dobMonth?: string; // Tháng (1-12)
  dobYear?: string; // Năm (VD: 1998)
  role: string; // Mặc định người 1: "Người hỏi". Các người tiếp theo: tự điền bất kỳ
}

export interface CardBreakdownItem {
  cardId: string;
  cardName: string;
  positionName: string;
  meaningInContext: string;
}

export interface AIInterpretation {
  overview: string;
  holisticAdvice: string;
  cosmicQuote: string;
  cardsBreakdown: CardBreakdownItem[];
  actionSteps: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
