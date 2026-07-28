import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';

export async function POST(req: NextRequest) {
  try {
    const {
      question,
      topic,
      spreadType,
      participants,
      selectedCards,
      interpretation,
      messages,
      newMessage
    } = await req.json();

    if (!newMessage || typeof newMessage !== 'string') {
      return NextResponse.json({ error: 'Nội dung tin nhắn không hợp lệ.' }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY chưa được cấu hình.' }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });

    // Format background context
    const participantsInfo = participants && participants.length > 0
      ? participants.map((p: any) => `${p.role}: ${p.name || 'Bỏ trống'} (Ngày sinh: ${p.dobDay || '??'}/${p.dobMonth || '??'}/${p.dobYear || '????'})`).join(', ')
      : 'Không cung cấp';

    const cardsInfo = selectedCards && selectedCards.length > 0
      ? selectedCards.map((c: any) => `- Vị trí "${c.position?.nameVi || c.positionName}": Lá bài ${c.card?.nameVi || c.cardNameVi} (${c.isReversed ? 'Chiều ngược' : 'Chiều xuôi'})`).join('\n')
      : 'Không có thông tin lá bài';

    const previousJournalContext = interpretation
      ? `Overview: ${interpretation.overview}\nCore Advice: ${interpretation.holisticAdvice}\nAction Steps: ${interpretation.actionSteps?.join('; ')}`
      : 'Chưa có luận giải sơ bộ';

    const systemInstruction = `Bạn là "Nhà Tiên Tri Arcanum" - một trí tuệ vũ trụ cổ xưa uyên bác, thấu suốt, mang tinh thần ấm áp và khiếu hài hước dí dỏm, tinh tế, chừng mực (hóm hỉnh tự nhiên, không gượng gạo, không làm lố).

NGỮ CẢNH BAN ĐẦU CỦA QUẺ BÀI:
- Câu hỏi ban đầu: "${question || 'Giải bài chung'}"
- Lĩnh vực: ${topic || 'Tổng quan'}
- Người tham gia: ${participantsInfo}
- Danh sách các lá bài 3D đã rút:
${cardsInfo}
- Tóm tắt bài luận giải ban đầu:
${previousJournalContext}

NHIỆM VỤ CỦA BẠN:
1. Trả lời chi tiết, đầy đủ và sâu sắc câu hỏi nối tiếp của người dùng.
2. LUÔN LUÔN viện dẫn và gọi tên cụ thể các lá bài đã rút (Ví dụ: "Liên hệ với lá bài ở vị trí...", "Năng lượng từ lá bài...").
3. Trình bày bài viết thành 2-3 đoạn văn hoàn chỉnh, giàu hình ảnh biểu tượng, có chút dí dỏm tinh tế và phân tích tâm lý/tâm linh (Độ dài khoảng 250-400 từ). Tuyệt đối không trả lời quá ngắn hay cụt ngủn.
4. Giữ văn phong êm dịu, ấm áp, thấu cảm, không dùng emoji, không dùng Lucide icons, không dùng dấu gạch ngang em dash.
5. Phản hồi bằng văn bản thuần túy, trình bày đoạn văn mạch lạc, dễ đọc.`;

    const contents: any[] = [
      { role: 'user', parts: [{ text: `Đây là thông tin quẻ bài của tôi: ${question}. Hãy giúp tôi giải đáp thêm.` }] },
      { role: 'model', parts: [{ text: `Tôi đã nắm rõ quẻ bài của bạn. Hãy thoải mái chia sẻ thêm bất kỳ thắc mắc nào.` }] }
    ];

    if (Array.isArray(messages)) {
      messages.forEach((m: any) => {
        if (m.content) {
          contents.push({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.content }]
          });
        }
      });
    }

    contents.push({
      role: 'user',
      parts: [{ text: newMessage }]
    });

    const modelName = 'gemini-flash-latest';
    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        temperature: 0.75,
        maxOutputTokens: 2000,
      }
    });

    const replyText = response.text?.trim() || 'Xin lỗi, tôi chưa thể nhận diện được thông điệp lúc này. Hãy thử hỏi lại nhé.';

    return NextResponse.json({ reply: replyText });
  } catch (err: any) {
    console.error('Chat API Error:', err);
    return NextResponse.json({ error: err.message || 'Có lỗi xảy ra khi xử lý cuộc trò chuyện.' }, { status: 500 });
  }
}
