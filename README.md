# Tinh Vân Tarot

> "Không bốc phét, chỉ bốc bài."

Tinh Vân Tarot là ứng dụng bói bài Tarot tương tác cao cấp, kết hợp phong cách thiết kế Editorial Minimalist UI & Neo-Brutalism cùng trợ lý AI Tinh Vân Tiên Sinh (Google Gemini 2.5 Flash).

## Tổng Quan & Đặc Điểm

- **Bộ Bài 78 Lá Rider-Waite**: Dữ liệu chuẩn 78 lá bài Rider-Waite (Major & Minor Arcana).
- **Tương Tác 3D & Vật Lý**: Dải bài xòe vòng cung 78 lá tối ưu GPU, hiệu ứng lật bài 3D preserve-3d, hiệu ứng thu bài chìm xuống mặt bàn (Sink-Down) và hiệu ứng bật nảy slot bài (Tactile Spring Micro-Pop).
- **Phong Cách Thiết Kế**: Phong cách Editorial Neo-Brutalism với tông màu Trắng Ngà (`#F4F0E8`), Đen Tuyền (`#121110`) và Tím Lavender (`#B388EB`), kết hợp viền đen 2px và bóng đè cứng.
- **AI Persona Tinh Vân Tiên Sinh**: Văn phong Chiêm Tinh & Triết Học Đông - Tây xưng "Ta" - gọi "Ngươi", dí dỏm, chơi chữ thông minh và có khả năng phân loại phạm vi câu hỏi theo từng lĩnh vực.
- **Hội Thoại Nối Tiếp**: Cho phép người dùng trò chuyện trực tiếp với Tinh Vân Tiên Sinh để đào sâu chi tiết quẻ bài.

## Công Nghệ

- Next.js 16 (App Router & Turbopack)
- React 19
- Tailwind CSS v4
- Framer Motion 12
- Zustand 5
- @google/genai (Gemini 2.5 Flash)

## Khởi Chạy Cục Bộ

### 1. Cài Đặt

```bash
git clone https://github.com/Neit272/tinh-van-tarot.git
cd tinh-van-tarot
npm install
```

### 2. Cấu Hình Môi Trường (.env.local)

Tạo file `.env.local` tại thư mục gốc của dự án:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Chạy Server

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.