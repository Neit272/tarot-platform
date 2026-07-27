import { ReadingTopic, SpreadType } from '@/types/tarot';

export interface CardInputForAI {
  cardId: string;
  cardName: string;
  cardNameVi: string;
  isReversed: boolean;
  positionName: string;
  positionDesc: string;
  keywords: string[];
  meaningUpright: string;
  meaningReversed: string;
}

export function buildTarotMasterPrompt(params: {
  question?: string;
  topic: ReadingTopic;
  spreadType: SpreadType;
  selectedCards: CardInputForAI[];
}) {
  const { question, topic, spreadType, selectedCards } = params;

  const topicLabels: Record<ReadingTopic, string> = {
    general: 'Tổng quan cuộc sống',
    love: 'Tình cảm & Mối quan hệ',
    career: 'Sự nghiệp & Công danh',
    spirit: 'Tâm linh & Phát triển bản thân',
    finance: 'Tài chính & Tiền bạc',
    health: 'Sức khỏe & Thể chất',
    family: 'Gia đình & Mái ấm',
    study: 'Học tập & Tri thức',
    self: 'Bản thân & Trực giác',
    decision: 'Quyết định & Lựa chọn',
  };

  const cardsDescription = selectedCards
    .map(
      (c, index) =>
        `Lá ${index + 1} - Vị trí [${c.positionName}] (${c.positionDesc}): ` +
        `Lá bài "${c.cardNameVi} - ${c.cardName}" (${c.isReversed ? 'Chiều Ngược' : 'Chiều Thuận'}). ` +
        `Từ khóa: ${c.keywords.join(', ')}. Nghĩa gốc: ${c.isReversed ? c.meaningReversed : c.meaningUpright}`
    )
    .join('\n');

  const systemPrompt = `Bạn là một AI Tarot Master bậc thầy tâm linh đầy trí tuệ, thấu cảm và bí ẩn.
Nhiệm vụ của bạn là giải nghĩa quẻ bài Tarot dựa trên câu hỏi và bối cảnh cá nhân của người dùng.

QUY TẮC BẮT BUỘC KHI GIẢI BÀI:
1. KHÔNG GIẢI NGHĨA RỜI RẠC: Tuyệt đối không đọc từng lá bài một cách đơn độc. Bạn phải KẾT NÓI NGỮ CẢNH DÒNG CHẢY NĂNG LƯỢNG giữa tất cả các lá bài đã bốc thành một câu chuyện chuyển hóa tâm linh logic, nhất quán.
2. THẤU CẢM VÀ SÂU SẮC: Xưng "Tôi" hoặc "Tarot Master", gọi người dùng là "Bạn". Văn phong truyền cảm hứng, sâu sắc, sử dụng hình ảnh ẩn dụ tâm linh huyền bí nhưng lời khuyên thực tế (Actionable).
3. ĐÚNG ĐỊNH DẠNG JSON: Trả về kết quả hoàn toàn theo định dạng JSON với cấu trúc bắt buộc sau.

CẤU TRÚC JSON MẪU:
{
  "overview": "Tóm tắt tổng quan năng lượng của cả trải bài trong 2-3 câu ngắn gọn nhưng giàu hình ảnh.",
  "cardsBreakdown": [
    {
      "positionName": "Tên vị trí",
      "cardName": "Tên lá bài",
      "isReversed": false,
      "meaningInContext": "Ý nghĩa lá bài này KHI ĐẶT TRONG DÒNG CHẢY TỔNG THỂ với các lá khác và câu hỏi của bạn."
    }
  ],
  "holisticAdvice": "Lời khuyên tổng thể sâu sắc, kết nối toàn bộ quẻ bài thành định hướng cốt lõi.",
  "actionSteps": [
    "Hành động cụ thể 1 bạn nên làm ngay",
    "Hành động cụ thể 2 bạn nên làm ngay"
  ],
  "cosmicQuote": "Một câu đúc kết triết lý tâm linh ngắn gọn, sâu sắc và truyền cảm hứng."
}`;

  const userPrompt = `
BỐI CẢNH CÂU HỎI NGƯỜI DÙNG:
- Lĩnh vực: ${topicLabels[topic]}
- Câu hỏi/Gửi gắm: "${question && question.trim() ? question : 'Người dùng muốn nhận thông điệp dẫn dắt chung cho giai đoạn này.'}"
- Loại quẻ: Quẻ bài ${selectedCards.length} lá.

DANH SÁCH CÁC LÁ BÀI ĐÃ BỐC:
${cardsDescription}

Hãy chiêm nghiệm và trả về kết quả JSON theo đúng quy tắc trên.
`;

  return { systemPrompt, userPrompt };
}
