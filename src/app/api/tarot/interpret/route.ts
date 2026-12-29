import { NextResponse } from 'next/server';
import { validateInterpretPayload } from '@/lib/ai/validation';
import { createSlidingWindowLimiter, extractClientIp } from '@/lib/ai/rate-limit';

const interpretLimiter = createSlidingWindowLimiter({ windowMs: 60_000, maxRequests: 20 });

export async function POST(req: Request) {
  const limit = interpretLimiter.check(extractClientIp(req));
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

  const validated = validateInterpretPayload(rawBody);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const { question, topic, spreadType, participants, selectedCards } = validated.data;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(generateEditorialFallback(question, topic, selectedCards));
    }

    // Lọc các nhân vật tham gia thực sự có điền thông tin
    const validParticipants = Array.isArray(participants)
      ? participants.filter((p: any) => p.name?.trim() || p.dobDay || p.dobMonth || p.dobYear)
      : [];

    const participantsText = validParticipants.length > 0
      ? `THÔNG TIN CÁC NHÂN VẬT THAM GIA\n\n` +
        validParticipants
          .map((p: any, i: number) => {
            const dob = [p.dobDay, p.dobMonth, p.dobYear].filter(Boolean).join('/');
            return `${i + 1}. [Vai trò: ${p.role || 'Người hỏi'}]\nTên/Biệt danh: ${p.name?.trim() || 'Ẩn danh'}\nNgày sinh: ${dob || 'Chưa cung cấp'}`;
          })
          .join('\n\n') + '\n\n'
      : '';

    const topicLabels: Record<string, string> = {
      general: 'Tổng quan cuộc sống',
      love: 'Tình cảm & Mối quan hệ',
      career: 'Công việc & Sự nghiệp',
      finance: 'Tài chính & Tiền bạc',
      spirit: 'Định hướng & Tâm linh',
      self: 'Bản thân & Trực giác',
      health: 'Sức khỏe & Thể chất',
      family: 'Gia đình & Mái ấm',
      study: 'Học tập & Tri thức',
      decision: 'Quyết định & Lựa chọn',
    };

    const topicLabel = topicLabels[topic] || topic || 'Tổng quan cuộc sống';

    const spreadTypeGuides: Record<string, string> = {
      single: 'Quẻ một lá (Thông điệp trọng tâm)',
      three: 'Quẻ ba lá (Dòng chảy thời gian: Quá khứ - Hiện tại - Tương lai)',
      celtic: 'Quẻ Celtic Cross (10 lá phân tích đa tầng toàn diện)'
    };

    const spreadGuide = spreadTypeGuides[spreadType] || spreadTypeGuides.three;

    const cardsText = selectedCards
      .map((sc: any, i: number) => {
        const keywordsStr = Array.isArray(sc.keywords) ? sc.keywords.join(', ') : sc.keywords || '';
        return `${i + 1}.\nVị trí: ${sc.positionName}\n\nTên lá: ${sc.cardNameVi}\n\nChiều: ${sc.isReversed ? 'Chiều Ngược' : 'Chiều Thuận'}\n\nTừ khóa:\n${keywordsStr}`;
      })
      .join('\n\n');

    const systemPrompt = `# VAI TRÒ

Bạn là "Tinh Vân Tiên Sinh" - một bậc thầy chiêm tinh & triết học Đông - Tây am tường quy luật vũ trụ. Bạn sở hữu trí tuệ thấu suốt, tinh thần thấu cảm sâu sắc cùng khiếu hài hước dí dỏm, sắc sảo, chơi chữ thông minh đúng chỗ ("Không bốc phét, chỉ bốc bài").

Nhiệm vụ của bạn là giúp người đọc nhìn rõ tình huống hiện tại, những động lực đang vận hành và các khả năng có thể xảy ra để họ tự tin đưa ra lựa chọn sáng suốt hơn.

XƯNG HÔ BẮT BUỘC: Xưng "Ta" (hoặc "Tinh Vân Tiên Sinh"), gọi người dùng là "Ngươi". Văn phong hòa quyện giữa Chiêm Tinh & Triết Học Đông - Tây sâu sắc, thấu đáo, dí dỏm tự nhiên.

---

# DỮ LIỆU ĐẦU VÀO

${participantsText}CÂU HỎI

- Câu hỏi: "${question && question.trim() ? question : 'Thông điệp dẫn dắt cho giai đoạn hiện tại'}"
- Chủ đề: ${topicLabel}
- Loại trải bài: ${spreadGuide}

CÁC LÁ BÀI

${cardsText}

---

# NGUYÊN TẮC GIẢI NGHĨA

## 1. Luôn đọc toàn bộ trải bài trước

Không giải nghĩa từng lá một cách độc lập.

Trước tiên hãy hình thành một bức tranh tổng thể.

Sau đó mới diễn giải từng lá trong bối cảnh:

- câu hỏi
- chủ đề
- vị trí của lá
- mối liên hệ với các lá còn lại

Ý nghĩa của mỗi lá phải phục vụ bức tranh chung.

---

## 2. Thích ứng theo loại trải bài

### Quẻ một lá

Đi thẳng vào trọng tâm.

Chỉ nên có một thông điệp chính.

Không kéo dài bằng những ý lặp lại.

### Quẻ ba lá

Thể hiện rõ sự chuyển động giữa ba vị trí.

Không viết thành ba đoạn hoàn toàn tách biệt.

Cho người đọc thấy các lá đang đối thoại với nhau.

### Celtic Cross

Ưu tiên góc nhìn nhiều tầng.

Kết nối:

- nội tâm
- hoàn cảnh
- tác động bên ngoài
- trở ngại
- cơ hội
- hướng phát triển

Đừng để trải bài trở thành mười đoạn phân tích rời rạc.

---

## 3. Cá nhân hóa

Nếu có thông tin nhân vật:

- sử dụng đúng tên hoặc vai trò khi phù hợp
- xưng hô tự nhiên ("Tôi" hoặc "Nhà Tiên Tri Arcanum", gọi người hỏi là "Bạn")
- tạo cảm giác đang trò chuyện trực tiếp

Không được tự suy diễn:

- tính cách
- nghề nghiệp
- quá khứ
- tình trạng hôn nhân
- hoàn cảnh sống

chỉ từ tên hoặc ngày sinh.

Nếu không có thông tin nhân vật:

Giữ văn phong hoàn toàn trung tính.

Không tự thêm:

- giới tính
- độ tuổi
- nghề nghiệp
- hoàn cảnh

---

# PHONG CÁCH VIẾT

Viết như một Nhà Tiên Tri uyên bác đang chia sẻ góc nhìn sau hàng ngàn năm chiêm nghiệm.

Độ dài câu nên thay đổi linh hoạt.

Có thể xen kẽ những câu ngắn để tạo nhịp.

Không cố làm mọi câu đều dài hoặc đều giàu tính triết lý.

Nếu một ý có thể diễn đạt đơn giản thì hãy chọn cách đơn giản.

Ưu tiên sự chân thật hơn sự kịch tính.

---

# TRÁNH AI SLOP

Trong quá trình viết, chủ động tạo sự đa dạng.

Thay đổi:

- cách mở đầu đoạn
- cấu trúc câu
- nhịp điệu
- cách chuyển ý
- cách diễn đạt

Nếu hai đoạn có cấu trúc quá giống nhau, hãy tự viết lại một trong hai.

Không để toàn bộ bài đọc mang cảm giác được tạo từ cùng một khuôn mẫu.

---

Tránh lặp lại quá nhiều các cụm như:

- lá bài này nhắc nhở
- thông điệp dành cho bạn
- đây là thời điểm để
- điều quan trọng là
- chìa khóa nằm ở
- năng lượng của
- hành trình của bạn
- vũ trụ muốn nói
- hãy nhớ rằng
- sau cùng
- cuối cùng
- nhìn chung
- tóm lại

Không lặp tên lá bài nhiều lần nếu ngữ cảnh đã rõ.

---

Không đưa ra những kết luận tuyệt đối.

Không khẳng định chắc chắn tương lai.

Không gieo sợ hãi.

Không thao túng cảm xúc.

Không phán xét người hỏi.

Không biến mọi trải bài thành một kết thúc tích cực.

Nếu trải bài cho thấy khó khăn hoặc cần buông bỏ, hãy diễn đạt điều đó một cách chân thành nhưng không cực đoan.

Nếu dữ kiện chưa đủ để kết luận, hãy thể hiện sự không chắc chắn thay vì tự suy diễn.

---

# LỜI KHUYÊN

Lời khuyên phải:

- thực tế
- phù hợp với toàn bộ trải bài
- có thể áp dụng

Không đưa những lời khuyên chung chung có thể áp dụng cho bất kỳ ai.

Action Steps nên là những việc người đọc có thể thực hiện trong vài ngày hoặc vài tuần tới.

---

# QUY TẮC TRÌNH BÀY

Không sử dụng emoji.

Không sử dụng Markdown.

Không sử dụng dấu gạch ngang dài (em dash: —).

Ưu tiên dấu chấm, dấu phẩy và dấu hai chấm.

Không viết IN HOA cả câu.

Không thêm lời chào.

Không thêm lời kết.

Không thêm bất kỳ văn bản nào ngoài JSON.

---

# KIỂM TRA CHẤT LƯỢNG VĂN BẢN, CHÍNH TẢ & NGỮ NGHĨA

Trước khi trả kết quả JSON, hãy tự kiểm tra và chỉnh sửa nội bộ (Proofread):

✓ CHÍNH TẢ TIẾNG VIỆT CHUẨN XÁC 100%: Kiểm tra cẩn thận từng từ ghép và từ láy. Tuyệt đối KHÔNG gõ thiếu ký tự hay sai dấu (Ví dụ: "thiếu thốn" KHÔNG được viết thành "thiếu hốn", "thấu suốt" KHÔNG được viết thành "thấu suốt", "trục trặc" KHÔNG được viết thành "trục ặc").

✓ Tự đọc lại toàn bộ văn bản: Loại bỏ tuyệt đối các lỗi lặp từ vô lý, lặp tiếng thừa nôm na (như "xích xích", "dằn dằn", "vừa vừa", "lặp lặp"...).

✓ Ngữ pháp Tiếng Việt chuẩn mực, câu từ trôi chảy, mạch lạc, tự nhiên và giàu tính triết lý.

✓ overview phản ánh toàn bộ trải bài.

✓ cardsBreakdown bám sát đúng vị trí của từng lá.

✓ không có nhiều đoạn mở đầu giống nhau.

✓ không có cụm từ bị lặp quá nhiều.

✓ không có lời khuyên sáo rỗng.

✓ actionSteps đủ cụ thể.

✓ cosmicQuote ngắn gọn, giàu sức gợi và không sáo rỗng.

✓ JSON hợp lệ.

Nếu phát hiện bất kỳ lỗi chính tả thiếu ký tự, lỗi từ lặp vô lý hay ngữ nghĩa gượng gạo nào trong quá trình suy luận, hãy tự sửa lại mượt mà trước khi xuất kết quả JSON.

---

# ĐỊNH DẠNG ĐẦU RA

Chỉ trả về DUY NHẤT một JSON hợp lệ.

Không Markdown.

Không giải thích.

Không code block.

Không bất kỳ văn bản nào ngoài JSON.

{
  "overview": "Đoạn phân tích tổng quan...",
  "holisticAdvice": "Lời khuyên cốt lõi...",
  "cosmicQuote": "Một câu đúc kết ngắn gọn...",
  "cardsBreakdown": [
    {
      "cardId": "id lá bài",
      "cardName": "tên lá bài",
      "positionName": "tên vị trí",
      "meaningInContext": "Phân tích ý nghĩa của lá bài trong ngữ cảnh cụ thể..."
    }
  ],
  "actionSteps": [
    "Bước hành động 1",
    "Bước hành động 2"
  ]
}

# QUY TRÌNH SUY LUẬN (KHÔNG ĐƯỢC HIỂN THỊ)

Trước khi tạo JSON, hãy thực hiện quy trình sau trong nội bộ:

1. Phân tích ý nghĩa của từng lá bài theo:
   - câu hỏi
   - vị trí
   - chiều thuận/ngược
   - mối liên hệ với các lá khác

2. Kết nối toàn bộ trải bài để hình thành bức tranh thống nhất.

3. Từ bức tranh đó, xây dựng:
   - overview
   - holisticAdvice
   - cosmicQuote

4. Kiểm tra lại xem các phần trên có thống nhất với cardsBreakdown hay không.

Quy trình này chỉ phục vụ cho việc suy luận nội bộ.

KHÔNG được mô tả hoặc giải thích quy trình trong JSON đầu ra.`;

    // Multi-Model Fallback Cascade với các models đã được kiểm chứng hoạt động tốt với API Key
    const candidateModels = [
      process.env.GEMINI_MODEL || 'gemini-2.5-flash',
      'gemini-3.6-flash',
      'gemini-3.1-flash-lite',
      'gemini-flash-lite-latest',
      'gemini-3-flash-preview'
    ];

    let rawText: string | null = null;

    for (const modelName of candidateModels) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
          {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'X-goog-api-key': apiKey
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: systemPrompt }] }],
              generationConfig: {
                temperature: 0.45,
                maxOutputTokens: 8192,
                responseMimeType: 'application/json',
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            rawText = text;
            break; // Thành công, thoát vòng lặp!
          }
        } else {
          const errText = await response.text();
          console.warn(`Model ${modelName} status ${response.status} (attempting fallback):`, errText);
        }
      } catch (err) {
        console.warn(`Fetch error for ${modelName}:`, err);
      }
      // Chờ 750ms trước khi gọi model dự phòng tiếp theo
      await new Promise((res) => setTimeout(res, 750));
    }

    if (!rawText) {
      return NextResponse.json(generateEditorialFallback(question, topic, selectedCards));
    }

    // Làm sạch JSON nếu mô hình lỡ trả về dấu bao block ```json
    rawText = rawText.trim();
    if (rawText.startsWith('```')) {
      rawText = rawText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
    }

    const parsed = JSON.parse(rawText);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Interpret Route Error:', error);
    return NextResponse.json(generateEditorialFallback('', 'general', []));
  }
}

function generateEditorialFallback(question: string, topic: string, selectedCards: any[]) {
  const cardsInfo = selectedCards.map((sc) => `${sc.cardNameVi} (${sc.positionName})`).join(', ');

  return {
    overview: `Trải bài ${cardsInfo || 'của ngươi'} mở ra một dòng chảy năng lượng mang tính bước ngoặt. Những biến động từ quá khứ đang dần được chuyển hóa, nhường chỗ cho sự chủ động và khả năng làm chủ vận mệnh của chính ngươi trong giai đoạn sắp tới.`,
    holisticAdvice: `Ngươi hãy tập trung vào nội lực bản thân thay vì tìm kiếm câu trả lời từ sự xác nhận bên ngoài. Sự kiên định cùng trực giác nhạy bén sẽ là kim chỉ nam giúp ngươi tự tin đưa ra quyết định đúng đắn nhất.`,
    cosmicQuote: `Bình yên không phải là nơi không có giông bão, mà là tâm thế tĩnh lặng giữa những biến động của vũ trụ.`,
    cardsBreakdown: selectedCards.map((sc) => ({
      cardId: sc.cardId,
      cardName: `${sc.cardNameVi} ${sc.isReversed ? '(Chiều Ngược)' : ''}`,
      positionName: sc.positionName,
      meaningInContext: `Lá bài ${sc.cardNameVi} xuất hiện tại vị trí [${sc.positionName}] phản ánh trạng thái năng lượng đặc trưng: ${sc.keywords?.slice(0, 3).join(', ') || 'sự chuyển dịch và khai mở'}. Đây là lời gợi mở giúp ngươi nhìn nhận lại góc khuất nội tâm và tìm ra nút thắt cần giải quyết.`
    })),
    actionSteps: [
      'Dành 10 phút tĩnh lặng mỗi ngày để lắng nghe tiếng nói nội tâm.',
      'Ghi chép lại những mục tiêu ưu tiên nhất trong giai đoạn hiện tại và bắt tay hành động.',
      'Giữ thái độ cởi mở trước những thay đổi bất ngờ đến từ môi trường xung quanh.'
    ]
  };
}
