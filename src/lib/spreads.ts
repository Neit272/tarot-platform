import { SpreadConfig, SpreadType } from '@/types/tarot';

export const SPREADS: Record<SpreadType, SpreadConfig> = {
  single: {
    id: 'single',
    nameVi: 'Quẻ 1 lá',
    cardCount: 1,
    descriptionVi: 'Thông điệp dẫn dắt nhanh cho câu hỏi hiện tại.',
    positions: [
      {
        id: 1,
        nameVi: 'Thông điệp',
        descriptionVi: 'Góc nhìn trực tiếp từ lá bài.'
      }
    ]
  },
  three: {
    id: 'three',
    nameVi: 'Quẻ 3 lá',
    cardCount: 3,
    descriptionVi: 'Quá khứ - Hiện tại - Tương lai.',
    positions: [
      {
        id: 1,
        nameVi: 'Quá khứ',
        descriptionVi: 'Nền tảng hoặc nguyên nhân đã qua.'
      },
      {
        id: 2,
        nameVi: 'Hiện tại',
        descriptionVi: 'Trạng thái và thử thách thực tế.'
      },
      {
        id: 3,
        nameVi: 'Tương lai',
        descriptionVi: 'Hướng phát triển tiềm năng.'
      }
    ]
  },
  celtic: {
    id: 'celtic',
    nameVi: 'Celtic Cross',
    cardCount: 10,
    descriptionVi: 'Phân tích toàn diện 10 vị trí chuyên sâu.',
    positions: [
      { id: 1, nameVi: 'Thực trạng', descriptionVi: 'Bản chất câu hỏi.' },
      { id: 2, nameVi: 'Thử thách', descriptionVi: 'Trở ngại trực tiếp.' },
      { id: 3, nameVi: 'Tiềm thức', descriptionVi: 'Mong muốn sâu xa.' },
      { id: 4, nameVi: 'Nền tảng', descriptionVi: 'Cơ sở quá khứ.' },
      { id: 5, nameVi: 'Quá khứ gần', descriptionVi: 'Sự kiện vừa qua.' },
      { id: 6, nameVi: 'Tương lai gần', descriptionVi: 'Thời gian ngắn tới.' },
      { id: 7, nameVi: 'Nội tâm', descriptionVi: 'Tâm thế cá nhân.' },
      { id: 8, nameVi: 'Ngoại cảnh', descriptionVi: 'Tác động môi trường.' },
      { id: 9, nameVi: 'Hy vọng & Nỗi sợ', descriptionVi: 'Kỳ vọng & nỗi lo.' },
      { id: 10, nameVi: 'Kết quả', descriptionVi: 'Kết luận tổng thể.' }
    ]
  }
};
