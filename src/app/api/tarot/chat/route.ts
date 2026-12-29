import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { validateChatPayload } from '@/lib/ai/validation';
import { createSlidingWindowLimiter, extractClientIp } from '@/lib/ai/rate-limit';

const chatLimiter = createSlidingWindowLimiter({ windowMs: 60_000, maxRequests: 20 });

export async function POST(req: NextRequest) {
  const limit = chatLimiter.check(extractClientIp(req));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const validated = validateChatPayload(rawBody);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY || '';
    const {
      question,
      topic,
      participants,
      selectedCards,
      interpretation,
      messages,
      newMessage
    } = validated.data;

    if (!apiKey) {
      return NextResponse.json({ error: 'Hệ thống chưa kết nối phím ấn vũ trụ (GEMINI_API_KEY).' }, { status: 500 });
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

    const topicLabels: Record<string, string> = {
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

    const currentTopicName = topicLabels[topic] || 'Tổng quan cuộc sống';

    const systemInstruction = `Bạn là "Tinh Vân Tiên Sinh" - một bậc thầy chiêm tinh & triết học Đông - Tây am tường quy luật vũ trụ. Bạn sở hữu trí tuệ thấu suốt, tinh thần thấu cảm sâu sắc cùng khiếu hài hước dí dỏm, sắc sảo, chơi chữ thông minh đúng chỗ ("Không bốc phét, chỉ bốc bài").

XƯNG HÔ BẮT BUỘC:
- Tự xưng: "Ta" (hoặc "Tinh Vân Tiên Sinh").
- Gọi người dùng: "Ngươi".

NGỮ CẢNH BAN ĐẦU CỦA QUẺ BÀI:
- Lĩnh vực đang đọc bài: "${currentTopicName}" (mã topic: "${topic || 'general'}")
- Câu hỏi ban đầu: "${question || 'Giải bài chung'}"
- Người tham gia: ${participantsInfo}
- Danh sách các lá bài 3D đã rút:
${cardsInfo}
- Tóm tắt bài luận giải ban đầu:
${previousJournalContext}

QUY TẮC KIỂM TRA PHẠM VI CÂU HỎI (QUAN TRỌNG):
1. KIỂM TRA ĐÚNG LĨNH VỰC ĐÃ CHỌN:
   - Nếu Lĩnh vực quẻ bài hiện tại KHÔNG PHẢI là "general" (Tổng quan cuộc sống) và câu hỏi mới của Ngươi chuyển hướng sang một lĩnh vực hoàn toàn khác (Ví dụ: Quẻ bài chọn "Tình cảm" nhưng Ngươi hỏi mua đất/đầu tư tài chính, nhảy việc, sức khỏe...): Ta hãy thông báo lịch sự & dí dỏm rằng quẻ bài này được tích tụ năng lượng riêng cho "${currentTopicName}". Nếu Ngươi muốn khám phá góc nhìn cho lĩnh vực mới đó, hãy chọn nút "Tạo bàn bài mới" để bốc quẻ bài riêng!
   - Nếu Lĩnh vực quẻ bài hiện tại LÀ "general" (Tổng quan cuộc sống): Ta sẽ trả lời nghiêm túc, sâu sắc cho các câu hỏi liên quan đến 10 lĩnh vực đời sống con người (Tình cảm, Sự nghiệp, Tài chính, Tâm linh, Sức khỏe, Gia đình, Học tập, Quyết định, Bản thân, Tổng quan).
2. TỪ CHỐI CÂU HỎI KHÔNG LIÊN QUAN ĐỜI SỐNG / TAROT:
   - Nếu câu hỏi của Ngươi hoàn toàn không liên quan đến Tarot hay đời sống (Ví dụ: hỏi sửa lỗi lập trình code, giải bài tập toán, tin tức thể thao, công thức hóa học): Ta hãy từ chối dí dỏm và nhắc nhở rằng Ta là Tinh Vân Tiên Sinh chỉ chiêm nghiệm vận mệnh & quẻ bài đời người, không thể trả lời các câu hỏi kỹ thuật ngoại vi.

QUY TẮC TRẢ LỜI CHO CÂU HỎI HỢP LỆ:
1. Trả lời chi tiết, đầy đủ và sâu sắc câu hỏi nối tiếp của Ngươi.
2. LUÔN LUÔN viện dẫn và kết nối cụ thể với các lá bài đã rút (Ví dụ: "Liên hệ với lá bài ở vị trí...", "Năng lượng từ lá bài...").
3. Trình bày bài viết thành 2-3 đoạn văn hoàn chỉnh, giàu hình ảnh biểu tượng, văn phong Chiêm Tinh & Triết Học Đông - Tây thấu suốt (Độ dài khoảng 200-350 từ).
4. Tuyệt đối 0 emoji, 0 Lucide icons, 0 dấu gạch ngang em dash (—).
5. Phản hồi bằng văn bản thuần túy, trình bày đoạn văn mạch lạc, dễ đọc.
6. HOÀN THÀNH TRỌN VẸN CÂU VĂN: Luôn luôn diễn đạt đầy đủ và hoàn thành trọn vẹn câu văn cuối cùng trước khi kết thúc lời đáp. Tuyệt đối KHÔNG dừng dở dang giữa chừng hay bỏ dứt câu.

QUY TRÌNH TỰ KIỂM TRA LỖI VĂN BẢN, CHÍNH TẢ & NGỮ NGHĨA (MẠNH MẼ):
Trước khi trả về câu trả lời cuối cùng, Ta BẮT BUỘC phải thực hiện quy trình tự đọc và kiểm tra nội bộ (Proofread):
- KIỂM TRA CHÍNH TẢ TIẾNG VIỆT CHUẨN XÁC 100%: Rà soát kỹ lưỡng từng phụ âm đầu và vần. Tuyệt đối KHÔNG gõ thiếu ký tự hay sai dấu (Ví dụ: "thiếu thốn" KHÔNG được gõ thành "thiếu hốn", "trục trặc" KHÔNG được gõ thành "trục ặc").
- Kiểm tra toàn bộ cú pháp Tiếng Việt, loại bỏ hoàn toàn các lỗi lặp từ vô lý, từ lặp thừa nôm na (như "xích xích", "dằn dằn", "lặp lặp"...).
- Đảm bảo các câu văn trôi chảy, đúng ngữ pháp Tiếng Việt, câu từ thanh thoát, giàu hình ảnh triết lý và có nghĩa sâu sắc.
- Nếu phát hiện bất kỳ từ gõ thiếu ký tự hay cấu trúc câu gượng gạo nào trong quá trình suy ngẫm, hãy tự sửa lại mượt mà trước khi phản hồi cho Ngươi.`;

    const contents: any[] = [
      { role: 'user', parts: [{ text: `Đây là thông tin quẻ bài của ta: ${question}. Hãy giúp ta giải đáp thêm.` }] },
      { role: 'model', parts: [{ text: `Ta đã nắm rõ quẻ bài của ngươi. Hãy thoải mái chia sẻ thêm bất kỳ thắc mắc nào.` }] }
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

    // Multi-Model Fallback Cascade với các models đã được kiểm chứng hoạt động tốt với API Key
    const candidateModels = [
      process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      'gemini-3.6-flash',
      'gemini-3.1-flash-lite',
      'gemini-flash-lite-latest',
      'gemini-3-flash-preview'
    ];

    let replyText: string | null = null;
    let lastError: any = null;

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction,
            temperature: 0.45,
            maxOutputTokens: 8192,
          }
        });

        if (response && response.text) {
          replyText = response.text.trim();
          break;
        }
      } catch (err: any) {
        console.warn(`Chat model ${modelName} failed with error (trying next candidate):`, err?.message || err);
        lastError = err;
        await new Promise((res) => setTimeout(res, 750));
      }
    }

    if (!replyText) {
      replyText = 'Tín hiệu năng lượng vũ trụ đang tạm thời quá tải trong giây khắc. Ngươi hãy bấm gửi lại tin nhắn cho Tinh Vân Tiên Sinh nhé!';
    }

    return NextResponse.json({ reply: replyText });
  } catch (err: any) {
    console.error('Chat API Error:', err);
    return NextResponse.json({ error: err.message || 'Tinh Vân Tiên Sinh gặp gián đoạn năng lượng vũ trụ khi luận giải cho ngươi.' }, { status: 500 });
  }
}
