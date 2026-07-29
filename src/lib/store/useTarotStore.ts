import { create } from 'zustand';
import { 
  AIInterpretation, 
  ReadingStep, 
  ReadingTopic, 
  SelectedCard, 
  SpreadType, 
  TarotCard,
  Participant,
  ChatMessage
} from '@/types/tarot';
import { SPREADS } from '@/lib/spreads';
import { getRandomCards } from '@/lib/tarot-data';

export type ShufflePhase = 
  | 'idle' 
  | 'start' 
  | 'split' 
  | 'riffle' 
  | 'bridge' 
  | 'burst' 
  | 'converge';

interface TarotStoreState {
  // Theme state
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  // Reading state
  step: ReadingStep;
  question: string;
  topic: ReadingTopic;
  spreadType: SpreadType;
  participants: Participant[];
  
  // Deck & Card Selection (Pre-randomized with 78 cards)
  shuffledDeck: TarotCard[];
  selectedCards: SelectedCard[];
  isShuffling: boolean;
  shufflePhase: ShufflePhase;
  
  // AI Interpretation
  isInterpreting: boolean;
  interpretation: AIInterpretation | null;
  interpretationError: string | null;

  // Chat Follow-Up State
  chatMessages: ChatMessage[];
  isChatLoading: boolean;
  chatError: string | null;

  // Actions
  setQuestion: (q: string) => void;
  setTopic: (t: ReadingTopic) => void;
  setSpreadType: (s: SpreadType) => void;
  setStep: (step: ReadingStep) => void;
  
  updateParticipant: (id: string, fields: Partial<Participant>) => void;
  addParticipant: () => void;
  removeParticipant: (id: string) => void;

  startReading: () => void;
  shuffleDeck: () => Promise<void>;
  selectCardFromDeck: (card: TarotCard) => void;
  toggleCardFlip: (index: number) => void;
  flipAllCards: () => void;
  
  fetchAIInterpretation: () => Promise<void>;
  sendChatMessage: (messageText: string) => Promise<void>;
  resetReading: () => void;
}

export const useTarotStore = create<TarotStoreState>((set, get) => ({
  theme: 'dark',
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

  step: 'QUESTION',
  question: '',
  topic: 'general',
  spreadType: 'three',
  participants: [
    { id: '1', name: '', dobDay: '', dobMonth: '', dobYear: '', role: 'Người hỏi' }
  ],
  
  shuffledDeck: getRandomCards(78), // Pre-randomized with 78 cards
  selectedCards: [],
  isShuffling: false,
  shufflePhase: 'idle',
  
  isInterpreting: false,
  interpretation: null,
  interpretationError: null,

  chatMessages: [],
  isChatLoading: false,
  chatError: null,

  setQuestion: (question) => set({ question }),
  setTopic: (topic) => set({ topic }),
  setSpreadType: (spreadType) => set({ spreadType }),
  setStep: (step) => set({ step }),

  updateParticipant: (id, fields) => set((state) => ({
    participants: state.participants.map((p) => (p.id === id ? { ...p, ...fields } : p))
  })),

  addParticipant: () => set((state) => ({
    participants: [
      ...state.participants,
      {
        id: String(Date.now()),
        name: '',
        dobDay: '',
        dobMonth: '',
        dobYear: '',
        role: state.participants.length === 1 ? 'Đối phương' : 'Người liên quan'
      }
    ]
  })),

  removeParticipant: (id) => set((state) => ({
    participants: state.participants.length > 1 
      ? state.participants.filter((p) => p.id !== id) 
      : state.participants
  })),

  startReading: () => {
    const deck = getRandomCards(78);
    set({
      shuffledDeck: deck,
      selectedCards: [],
      step: 'DRAWING',
      shufflePhase: 'idle',
      isShuffling: false,
      interpretation: null,
      interpretationError: null,
      chatMessages: [],
      isChatLoading: false,
      chatError: null
    });
  },

  shuffleDeck: async () => {
    if (get().isShuffling) return;

    set({ isShuffling: true });
    const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    // Automated 3D shuffle sequence through all variants
    set({ shufflePhase: 'start' });
    await delay(450);

    set({ shufflePhase: 'split' });
    await delay(500);

    set({ shufflePhase: 'riffle' });
    await delay(600);

    set({ shufflePhase: 'bridge' });
    await delay(550);

    set({ shufflePhase: 'burst' });
    await delay(600);

    set({ shufflePhase: 'converge' });
    await delay(450);

    // Fresh randomized 78 cards
    const reshuffled = getRandomCards(78);

    set({ 
      shuffledDeck: reshuffled,
      shufflePhase: 'idle',
      isShuffling: false 
    });
  },

  selectCardFromDeck: (card) => {
    const { selectedCards, spreadType } = get();
    const config = SPREADS[spreadType];
    
    if (selectedCards.length >= config.cardCount) return;
    if (selectedCards.some(sc => sc.card.id === card.id)) return;

    const position = config.positions[selectedCards.length];
    const isReversed = Math.random() < 0.25;

    const newSelected: SelectedCard = {
      card,
      isReversed,
      position,
      isFlipped: false
    };

    const nextSelected = [...selectedCards, newSelected];
    set({ selectedCards: nextSelected });
  },

  toggleCardFlip: (index) => {
    const { selectedCards } = get();
    const updated = [...selectedCards];
    if (updated[index]) {
      updated[index].isFlipped = !updated[index].isFlipped;
      set({ selectedCards: updated });
    }
  },

  flipAllCards: () => {
    const { selectedCards } = get();
    const updated = selectedCards.map(sc => ({ ...sc, isFlipped: true }));
    set({ selectedCards: updated });
  },

  fetchAIInterpretation: async () => {
    const { question, topic, spreadType, participants, selectedCards } = get();
    set({ isInterpreting: true, interpretationError: null });

    try {
      const response = await fetch('/api/tarot/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          topic,
          spreadType,
          participants,
          selectedCards: selectedCards.map(sc => ({
            cardId: sc.card.id,
            cardName: sc.card.name,
            cardNameVi: sc.card.nameVi,
            isReversed: sc.isReversed,
            positionName: sc.position.nameVi,
            positionDesc: sc.position.descriptionVi,
            keywords: sc.card.keywords,
            meaningUpright: sc.card.meaningUpright,
            meaningReversed: sc.card.meaningReversed,
          }))
        })
      });

      if (!response.ok) {
        throw new Error('Tinh Vân Tiên Sinh chưa thể kết nối năng lượng lúc này.');
      }

      const data: AIInterpretation = await response.json();
      set({ interpretation: data, isInterpreting: false });
    } catch (err: any) {
      set({ 
        interpretationError: err.message || 'Tinh Vân Tiên Sinh chưa thể bốc quẻ cho ngươi do gián đoạn năng lượng vũ trụ.', 
        isInterpreting: false 
      });
    }
  },

  sendChatMessage: async (messageText: string) => {
    const text = messageText.trim();
    if (!text) return;

    const { question, topic, spreadType, participants, selectedCards, interpretation, chatMessages, isChatLoading } = get();
    if (isChatLoading) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const nextMessages = [...chatMessages, userMsg];
    set({ chatMessages: nextMessages, isChatLoading: true, chatError: null });

    try {
      const response = await fetch('/api/tarot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          topic,
          spreadType,
          participants,
          selectedCards,
          interpretation,
          messages: chatMessages,
          newMessage: text,
        })
      });

      if (!response.ok) {
        throw new Error('Tinh Vân Tiên Sinh gián đoạn kết nối vũ trụ.');
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: data.reply || 'Ta chưa thể giải đáp câu hỏi này lúc này. Ngươi hãy thử lại sau nhé.',
        timestamp: Date.now(),
      };

      set({
        chatMessages: [...nextMessages, assistantMsg],
        isChatLoading: false
      });
    } catch (err: any) {
      set({
        chatError: err.message || 'Tinh Vân Tiên Sinh gặp gián đoạn năng lượng khi tiếp nhận lời nhắn của ngươi.',
        isChatLoading: false
      });
    }
  },

  resetReading: () => {
    set({
      step: 'QUESTION',
      question: '',
      topic: 'general',
      spreadType: 'three',
      participants: [
        { id: '1', name: '', dobDay: '', dobMonth: '', dobYear: '', role: 'Người hỏi' }
      ],
      selectedCards: [],
      shufflePhase: 'idle',
      isShuffling: false,
      interpretation: null,
      interpretationError: null,
      chatMessages: [],
      isChatLoading: false,
      chatError: null
    });
  }
}));
