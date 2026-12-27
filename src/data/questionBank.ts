export type QuizMode =
  | 'all'
  | 'tf_only'
  | 'topic1'
  | 'topic2'
  | 'topic3'
  | 'type_mcq'
  | 'type_tf'
  | 'type_fill'
  | 'type_match'
  | 'type_short';

export interface OptionItem {
  text: string;
  isCorrect: boolean;
}

export interface FillBlankPart {
  answer: string;
  placeholder?: string;
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface ClassifyItem {
  text: string;
  category: 'Thuận lợi' | 'Khó khăn';
}

export interface BaseBankQuestion {
  id: string;
  topic: 1 | 2 | 3;
  topicLabel: string;
  question: string;
  explanation?: string;
}

export interface McqBankQuestion extends BaseBankQuestion {
  type: 'mcq' | 'checkbox';
  options: OptionItem[];
}

export interface TfBankQuestion extends BaseBankQuestion {
  type: 'tf';
  answer: 'Đ' | 'S';
}

export interface FillTypingBankQuestion extends BaseBankQuestion {
  type: 'fill_typing';
  parts: (string | FillBlankPart)[];
}

export interface FillBankQuestionItem extends BaseBankQuestion {
  type: 'fill_bank';
  bank: string[];
  parts: (string | FillBlankPart)[];
}

export interface MatchBankQuestion extends BaseBankQuestion {
  type: 'match';
  pairs: MatchPair[];
  rightItems?: { pairId: string; text: string }[];
}

export interface ClassifyBankQuestion extends BaseBankQuestion {
  type: 'classify';
  items: ClassifyItem[];
}

export interface ShortBankQuestion extends BaseBankQuestion {
  type: 'short';
  keywords: string[];
  sample: string;
}

export type BankQuestion =
  | McqBankQuestion
  | TfBankQuestion
  | FillTypingBankQuestion
  | FillBankQuestionItem
  | MatchBankQuestion
  | ClassifyBankQuestion
  | ShortBankQuestion;

export type BankAnswer =
  | number
  | number[]
  | 'Đ'
  | 'S'
  | string
  | string[]
  | Record<string, string>
  | Record<number, string>
  | null;

export const ORIGINAL_PDF_URL =
  '/assets/aistudio/BO___SUNG__E___CU_O_NG_LS_L_K4_CK1_06d076e6.pdf';

export const MODE_NAMES: Record<QuizMode, string> = {
  all: 'Tất cả (Đề cương + Đúng/Sai)',
  tf_only: 'Chỉ dạng Đúng / Sai (28 câu)',
  topic1: 'Phần 1: Thăng Long – Hà Nội',
  topic2: 'Phần 2: Bài 5 – Trung du & miền núi phía Bắc',
  topic3: 'Phần 3: Bài 8 – Đồng bằng Bắc Bộ',
  type_mcq: 'Dạng Trắc nghiệm',
  type_tf: 'Dạng Đúng / Sai',
  type_fill: 'Dạng Điền từ',
  type_match: 'Dạng Nối & Phân loại',
  type_short: 'Dạng Tự luận ngắn',
};

export const TYPE_NAMES: Record<BankQuestion['type'], string> = {
  mcq: 'Trắc nghiệm',
  checkbox: 'Chọn nhiều đáp án',
  tf: 'Đúng / Sai',
  fill_typing: 'Điền từ',
  fill_bank: 'Điền từ (Ngân hàng từ)',
  match: 'Nối thông tin',
  classify: 'Phân loại',
  short: 'Tự luận ngắn',
};

export const QUESTION_BANK: BankQuestion[] = [
  // ==================== PHẦN 1: THĂNG LONG – HÀ NỘI, VĂN MIẾU & ĐỀN HÙNG ====================
  {
    id: 'p1_q1',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'checkbox',
    question: 'Chọn những sự kiện lịch sử gắn với Thăng Long – Hà Nội:',
    options: [
      {
        text: 'Năm 1010, Lý Thái Tổ dời đô từ Hoa Lư về thành Đại La và đổi tên là Thăng Long.',
        isCorrect: true,
      },
      { text: 'Lễ giỗ Tổ Hùng Vương hàng năm.', isCorrect: false },
      { text: 'Chiến thắng Bạch Đằng năm 938 do Ngô Quyền lãnh đạo.', isCorrect: false },
      {
        text: 'Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập tại Quảng trường Ba Đình.',
        isCorrect: true,
      },
      { text: 'Chiến thắng Điện Biên Phủ năm 1954.', isCorrect: false },
      {
        text: 'Chiến thắng lịch sử “Điện Biên Phủ trên không” năm 1972.',
        isCorrect: true,
      },
      {
        text: 'Tổng đốc Hoàng Diệu đã chỉ huy quân dân bảo vệ thành trước cuộc tấn công của Pháp năm 1882.',
        isCorrect: true,
      },
    ],
    explanation:
      'Có 4 sự kiện gắn với Thăng Long – Hà Nội: dời đô 1010, Tuyên ngôn Độc lập tại Ba Đình, Điện Biên Phủ trên không 1972 và Tổng đốc Hoàng Diệu năm 1882.',
  },
  {
    id: 'p1_q2',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'fill_typing',
    question: 'Điền từ thích hợp vào chỗ trống:',
    parts: [
      'Hằng năm, Lễ giỗ Tổ Hùng Vương được tổ chức vào ngày ',
      { answer: '10', placeholder: 'ngày' },
      ' tháng ',
      { answer: '3', placeholder: 'tháng' },
      ' Âm lịch để tưởng nhớ công lao dựng nước của các Vua Hùng.',
    ],
    explanation: 'Lễ giỗ Tổ Hùng Vương được tổ chức vào ngày 10 tháng 3 Âm lịch.',
  },
  {
    id: 'p1_q3',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'mcq',
    question:
      'Năm 1010, vua Lý Công Uẩn quyết định dời đô từ Hoa Lư về thành Đại La và đổi tên thành là gì?',
    options: [
      { text: 'Thăng Long.', isCorrect: true },
      { text: 'Phú Xuân.', isCorrect: false },
      { text: 'Đông Đô.', isCorrect: false },
      { text: 'Đông Kinh.', isCorrect: false },
    ],
    explanation:
      'Năm 1010, vua Lý Công Uẩn dời đô về Đại La và đổi tên là Thăng Long.',
  },
  {
    id: 'p1_q4',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'match',
    question: 'Nối thông tin ở cột A với thông tin phù hợp ở cột B:',
    pairs: [
      { id: '1', left: 'Văn Miếu', right: 'Nơi thờ Khổng Tử và các bậc hiền tài' },
      { id: '2', left: 'Quốc Tử Giám', right: 'Trường đại học đầu tiên của nước ta' },
      { id: '3', left: 'Đền Hùng', right: 'Nơi thờ các Vua Hùng' },
      {
        id: '4',
        left: 'Nhà bia Tiến sĩ',
        right: 'Nơi khắc tên những người đã đỗ Tiến sĩ thời Hậu Lê và thời Mạc',
      },
    ],
    explanation: '1–c, 2–b, 3–d, 4–a theo đúng chức năng từng di tích.',
  },
  {
    id: 'p1_q5',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'mcq',
    question:
      'Văn Miếu – Quốc Tử Giám có ý nghĩa gì đối với lịch sử và văn hóa dân tộc?',
    options: [
      {
        text: 'Là nơi ghi dấu truyền thống hiếu học, tôn sư trọng đạo và coi trọng nhân tài của dân tộc.',
        isCorrect: true,
      },
      {
        text: 'Là nơi tổ chức các hoạt động buôn bán lớn nhất nước ta.',
        isCorrect: false,
      },
      { text: 'Là nơi ở và làm việc của các vị vua thời Lý.', isCorrect: false },
      {
        text: 'Là nơi tổ chức lễ hội tưởng nhớ các Vua Hùng.',
        isCorrect: false,
      },
    ],
    explanation:
      'Văn Miếu – Quốc Tử Giám biểu trưng cho truyền thống hiếu học, tôn sư trọng đạo và coi trọng nhân tài.',
  },
  {
    id: 'p1_q6',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'short',
    question:
      'Nêu 4 việc em có thể làm để giữ gìn các giá trị truyền thống và xây dựng Thủ đô Hà Nội ngày một phát triển hơn.',
    keywords: [
      'lịch sử',
      'cư xử',
      'thân thiện',
      'văn minh',
      'thanh lịch',
      'học tập',
      'giới thiệu',
      'tuyên truyền',
      'văn hóa',
      'du lịch',
    ],
    sample:
      'Tìm hiểu lịch sử Hà Nội; Cư xử thân thiện, văn minh, thanh lịch; Cố gắng học tập; Giới thiệu văn hóa, điểm du lịch Hà Nội.',
  },
  // 8 câu Đúng / Sai Phần 1
  {
    id: 'p1_tf1',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'tf',
    question:
      'Năm 1010, vua Lý Thái Tổ (Lý Công Uẩn) quyết định dời đô từ Hoa Lư về thành Đại La và đổi tên là Thăng Long.',
    answer: 'Đ',
    explanation: 'Chính xác! Đây là sự kiện lịch sử quan trọng năm 1010.',
  },
  {
    id: 'p1_tf2',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'tf',
    question:
      'Lễ giỗ Tổ Hùng Vương hằng năm được tổ chức vào ngày 10 tháng 3 Âm lịch để tưởng nhớ công lao dựng nước của các Vua Hùng.',
    answer: 'Đ',
    explanation: 'Chính xác! Ngày 10/3 Âm lịch là Quốc giỗ.',
  },
  {
    id: 'p1_tf3',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'tf',
    question:
      'Chiến thắng Điện Biên Phủ năm 1954 là sự kiện lịch sử gắn liền với Thăng Long – Hà Nội.',
    answer: 'S',
    explanation:
      'Gắn với Điện Biên; sự kiện tại Hà Nội là “Điện Biên Phủ trên không” năm 1972.',
  },
  {
    id: 'p1_tf4',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'tf',
    question:
      'Năm 1882, Tổng đốc Hoàng Diệu đã chỉ huy quân dân bảo vệ thành Hà Nội trước cuộc tấn công của thực dân Pháp.',
    answer: 'Đ',
    explanation:
      'Chính xác! Tổng đốc Hoàng Diệu đã anh dũng bảo vệ thành Hà Nội năm 1882.',
  },
  {
    id: 'p1_tf5',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'tf',
    question:
      'Văn Miếu là trường đại học đầu tiên của nước ta, còn Quốc Tử Giám là nơi thờ Khổng Tử và các bậc hiền tài.',
    answer: 'S',
    explanation:
      'Văn Miếu thờ Khổng Tử và các bậc hiền tài; Quốc Tử Giám là trường đại học đầu tiên.',
  },
  {
    id: 'p1_tf6',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'tf',
    question:
      'Nhà bia Tiến sĩ là nơi khắc tên những người đã đỗ Tiến sĩ thời Hậu Lê và thời Mạc.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p1_tf7',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'tf',
    question:
      'Văn Miếu – Quốc Tử Giám là nơi ghi dấu truyền thống hiếu học, tôn sư trọng đạo và coi trọng nhân tài của dân tộc.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p1_tf8',
    topic: 1,
    topicLabel: 'Phần 1: Thăng Long – HN',
    type: 'tf',
    question:
      'Đền Hùng là nơi tổ chức các hoạt động buôn bán lớn nhất nước ta.',
    answer: 'S',
    explanation: 'Đền Hùng là nơi thờ các Vua Hùng.',
  },

  // ==================== PHẦN 2: BÀI 5 – TRUNG DU & MIỀN NÚI PHÍA BẮC ====================
  {
    id: 'p2_q1',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question:
      'Phân bố dân cư ở vùng Trung du và miền núi phía Bắc có đặc điểm nào?',
    options: [
      { text: 'Không đồng đều giữa các tỉnh, các khu vực.', isCorrect: true },
      { text: 'Đồng đều giữa các tỉnh, các khu vực.', isCorrect: false },
      { text: 'Mật độ dân số ở mức rất cao.', isCorrect: false },
      {
        text: 'Khu vực miền núi có mật độ dân số cao hơn khu vực trung du.',
        isCorrect: false,
      },
    ],
    explanation:
      'Dân cư phân bố không đồng đều giữa các tỉnh và giữa khu vực trung du với miền núi.',
  },
  {
    id: 'p2_q2',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question:
      'Các dân tộc chủ yếu sinh sống ở vùng Trung du và miền núi phía Bắc là:',
    options: [
      { text: 'Mường, Thái, Dao, Mông, Tày, Nùng, Kinh,...', isCorrect: true },
      { text: 'Kinh, Hà Nhì, Dao, Mông, Chăm,...', isCorrect: false },
      { text: 'Hoa, Kinh, Mường, Thái, Khơ-me,...', isCorrect: false },
      { text: 'Gia Rai, Xơ đăng, Mạ, Ê-đê, Ba Na,...', isCorrect: false },
    ],
    explanation:
      'Vùng có nhiều dân tộc anh em cùng sinh sống như Mường, Thái, Dao, Mông, Tày, Nùng, Kinh,...',
  },
  {
    id: 'p2_q3',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question: 'Ruộng bậc thang thường được làm ở đâu?',
    options: [
      { text: 'Sườn núi.', isCorrect: true },
      { text: 'Đỉnh núi.', isCorrect: false },
      { text: 'Chân núi.', isCorrect: false },
      { text: 'Trong thung lũng.', isCorrect: false },
    ],
    explanation: 'Ruộng bậc thang được làm dọc theo sườn núi.',
  },
  {
    id: 'p2_q4',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question: 'Ruộng bậc thang KHÔNG có vai trò nào sau đây?',
    options: [
      { text: 'Giúp giao thông thuận tiện hơn.', isCorrect: true },
      { text: 'Hạn chế tình trạng phá rừng làm nương rẫy.', isCorrect: false },
      { text: 'Đảm bảo lương thực cho người dân.', isCorrect: false },
      { text: 'Thúc đẩy hoạt động du lịch của vùng.', isCorrect: false },
    ],
    explanation:
      'Ruộng bậc thang không có vai trò giúp giao thông thuận tiện hơn.',
  },
  {
    id: 'p2_q5',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question: 'Ruộng bậc thang nổi tiếng ở tỉnh Yên Bái là:',
    options: [
      { text: 'Mù Cang Chải.', isCorrect: true },
      { text: 'Hoàng Su Phì.', isCorrect: false },
      { text: 'Sa Pa.', isCorrect: false },
      { text: 'Y Tý.', isCorrect: false },
    ],
    explanation: 'Mù Cang Chải là ruộng bậc thang nổi tiếng ở tỉnh Yên Bái.',
  },
  {
    id: 'p2_q6',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question:
      'Vùng Trung du và miền núi phía Bắc nổi tiếng với loại khoáng sản nào?',
    options: [
      { text: 'Than đá, quặng sắt, a-pa-tít.', isCorrect: true },
      { text: 'Than đá, bô-xít.', isCorrect: false },
      { text: 'Dầu mỏ, khí đốt.', isCorrect: false },
      { text: 'Đá vôi, cao lanh.', isCorrect: false },
    ],
    explanation: 'Khoáng sản nổi tiếng là than đá, quặng sắt, a-pa-tít.',
  },
  {
    id: 'p2_q7',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question: 'Tỉnh nào có mỏ than lớn nhất Việt Nam?',
    options: [
      { text: 'Quảng Ninh.', isCorrect: true },
      { text: 'Yên Bái.', isCorrect: false },
      { text: 'Thái Nguyên.', isCorrect: false },
      { text: 'Hòa Bình.', isCorrect: false },
    ],
    explanation: 'Quảng Ninh có mỏ than lớn nhất Việt Nam.',
  },
  {
    id: 'p2_q8',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question:
      'Loại khoáng sản được khai thác nhiều nhất để xuất khẩu và sử dụng trong nước?',
    options: [
      { text: 'Than đá.', isCorrect: true },
      { text: 'Quặng thiếc.', isCorrect: false },
      { text: 'Đá vôi.', isCorrect: false },
      { text: 'Vàng.', isCorrect: false },
    ],
    explanation: 'Than đá được khai thác nhiều nhất.',
  },
  {
    id: 'p2_q9',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question: 'Lợi ích của việc khai thác khoáng sản là gì?',
    options: [
      { text: 'Phát triển kinh tế địa phương.', isCorrect: false },
      { text: 'Tạo công ăn việc làm.', isCorrect: false },
      { text: 'Tăng nguồn thu ngân sách nhà nước.', isCorrect: false },
      { text: 'Tất cả các ý trên.', isCorrect: true },
    ],
    explanation: 'Khai thác khoáng sản mang lại cả 3 lợi ích trên.',
  },
  {
    id: 'p2_q10',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question: 'Hậu quả của việc khai thác khoáng sản không hợp lí là gì?',
    options: [
      { text: 'Gây ô nhiễm môi trường.', isCorrect: false },
      { text: 'Làm cạn kiệt tài nguyên.', isCorrect: false },
      { text: 'Làm mất cân bằng hệ sinh thái.', isCorrect: false },
      { text: 'Tất cả các ý trên.', isCorrect: true },
    ],
    explanation: 'Khai thác không hợp lí gây ra cả 3 hậu quả trên.',
  },
  {
    id: 'p2_q11',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question:
      'Điều kiện thuận lợi xây dựng nhà máy thủy điện ở vùng Trung du và miền núi phía Bắc là:',
    options: [
      {
        text: 'Nhiều sông suối có độ dốc lớn, nguồn nước dồi dào.',
        isCorrect: true,
      },
      { text: 'Địa hình bằng phẳng.', isCorrect: false },
      { text: 'Có nhiều khoáng sản.', isCorrect: false },
      { text: 'Đất phù sa màu mỡ.', isCorrect: false },
    ],
    explanation:
      'Sông suối nhiều, độ dốc lớn và nước dồi dào rất thuận lợi xây thủy điện.',
  },
  {
    id: 'p2_q12',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question: 'Công trình thủy điện lớn nhất ở miền núi phía Bắc là:',
    options: [
      { text: 'Nhà máy thủy điện Sơn La.', isCorrect: true },
      { text: 'Nhà máy thủy điện Hòa Bình.', isCorrect: false },
      { text: 'Nhà máy thủy điện Lai Châu.', isCorrect: false },
      { text: 'Nhà máy thủy điện Thác Bà.', isCorrect: false },
    ],
    explanation:
      'Nhà máy thủy điện Sơn La là công trình lớn nhất ở miền núi phía Bắc.',
  },
  {
    id: 'p2_q13',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question: 'Lợi ích của việc xây dựng nhà máy thủy điện là gì?',
    options: [
      { text: 'Cung cấp điện cho sản xuất và sinh hoạt.', isCorrect: false },
      { text: 'Cải thiện giao thông đường thủy.', isCorrect: false },
      { text: 'Điều tiết lũ, cung cấp nước tưới tiêu.', isCorrect: false },
      { text: 'Tất cả các ý trên.', isCorrect: true },
    ],
    explanation: 'Thủy điện đem lại cả 3 lợi ích trên.',
  },
  {
    id: 'p2_q14',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'mcq',
    question: 'Nhà máy Thủy điện Hòa Bình nằm trên sông nào?',
    options: [
      { text: 'Sông Đà.', isCorrect: true },
      { text: 'Sông Hồng.', isCorrect: false },
      { text: 'Sông Cầu.', isCorrect: false },
      { text: 'Sông Lô.', isCorrect: false },
    ],
    explanation: 'Nhà máy Thủy điện Hòa Bình nằm trên sông Đà.',
  },
  {
    id: 'p2_fill1',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'fill_bank',
    question: 'Chọn từ trong ngân hàng từ để điền vào chỗ trống:',
    bank: [
      'tập quán sinh hoạt',
      'đa dạng',
      'rộng',
      'thưa thớt',
      'không đồng đều',
      'trung du',
      'miền núi',
    ],
    parts: [
      'Vùng Trung du và miền núi phía Bắc là nơi sinh sống của nhiều dân tộc. Mỗi dân tộc có tiếng nói, ',
      { answer: 'tập quán sinh hoạt' },
      ' và trang phục truyền thống riêng, tạo nên sự ',
      { answer: 'đa dạng' },
      ' về văn hoá của vùng. Vùng có diện tích ',
      { answer: 'rộng' },
      ' nhưng ít dân nên là vùng dân cư ',
      { answer: 'thưa thớt' },
      '. Dân cư phân bố ',
      { answer: 'không đồng đều' },
      ' giữa các tỉnh, giữa khu vực ',
      { answer: 'trung du' },
      ' và khu vực ',
      { answer: 'miền núi' },
      '.',
    ],
    explanation:
      'Thứ tự: tập quán sinh hoạt, đa dạng, rộng, thưa thớt, không đồng đều, trung du, miền núi.',
  },
  {
    id: 'p2_s1',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'short',
    question:
      'Nêu một số biện pháp khai thác khoáng sản không gây hại đến môi trường.',
    keywords: [
      'hợp lí',
      'tiết kiệm',
      'xử lí chất thải',
      'chất thải',
      'trồng cây',
      'phục hồi rừng',
      'cảnh quan',
    ],
    sample:
      'Khai thác hợp lí, không bừa bãi; sử dụng tiết kiệm; xử lí chất thải đúng quy định; trồng cây, phục hồi rừng và cảnh quan sau khai thác.',
  },
  {
    id: 'p2_s2',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'short',
    question: 'Em sẽ làm gì để bảo vệ các con sông ở miền núi phía Bắc?',
    keywords: [
      'không vứt rác',
      'vứt rác',
      'dọn vệ sinh',
      'trồng cây',
      'tuyên truyền',
      'không xả nước thải',
      'nước thải',
      'xói mòn',
    ],
    sample:
      'Không vứt rác xuống sông suối; dọn vệ sinh bờ sông; trồng cây xanh ven sông chống xói mòn; tuyên truyền bảo vệ nguồn nước; không xả nước thải độc hại.',
  },
  // 10 câu Đúng / Sai Phần 2
  {
    id: 'p2_tf1',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question:
      'Dân cư ở vùng Trung du và miền núi phía Bắc phân bố đồng đều giữa các tỉnh và các khu vực.',
    answer: 'S',
    explanation: 'Dân cư phân bố KHÔNG đồng đều giữa các tỉnh và khu vực.',
  },
  {
    id: 'p2_tf2',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question:
      'Vùng Trung du và miền núi phía Bắc có diện tích rộng nhưng ít dân nên đây là vùng dân cư thưa thớt.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p2_tf3',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question:
      'Ruộng bậc thang thường được làm ở sườn núi và giúp hạn chế tình trạng phá rừng làm nương rẫy.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p2_tf4',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question:
      'Ruộng bậc thang giúp giao thông ở vùng núi trở nên thuận tiện hơn.',
    answer: 'S',
    explanation:
      'Ruộng bậc thang không có vai trò giúp giao thông thuận tiện hơn.',
  },
  {
    id: 'p2_tf5',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question:
      'Mù Cang Chải là khu vực có ruộng bậc thang nổi tiếng thuộc tỉnh Yên Bái.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p2_tf6',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question:
      'Vùng Trung du và miền núi phía Bắc nổi tiếng với các loại khoáng sản như than đá, quặng sắt, a-pa-tít.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p2_tf7',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question: 'Tỉnh Quảng Ninh là nơi có mỏ than lớn nhất Việt Nam.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p2_tf8',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question:
      'Khai thác khoáng sản không hợp lí có thể gây ô nhiễm môi trường, cạn kiệt tài nguyên và mất cân bằng hệ sinh thái.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p2_tf9',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question:
      'Nhà máy thủy điện lớn nhất ở miền núi phía Bắc là Nhà máy thủy điện Hòa Bình.',
    answer: 'S',
    explanation: 'Nhà máy thủy điện lớn nhất là Sơn La.',
  },
  {
    id: 'p2_tf10',
    topic: 2,
    topicLabel: 'Phần 2: Bài 5',
    type: 'tf',
    question: 'Nhà máy thủy điện Hòa Bình được xây dựng trên sông Đà.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },

  // ==================== PHẦN 3: BÀI 8 – THIÊN NHIÊN VÙNG ĐỒNG BẰNG BẮC BỘ ====================
  {
    id: 'p3_q1',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'mcq',
    question: 'Đồng bằng Bắc Bộ giáp với những vùng nào?',
    options: [
      {
        text: 'Trung du và miền núi phía Bắc, Duyên hải miền Trung và vịnh Bắc Bộ.',
        isCorrect: true,
      },
      {
        text: 'Duyên hải miền Trung, vùng Trung du và miền núi phía Bắc.',
        isCorrect: false,
      },
      { text: 'Duyên hải miền Trung và Tây Nguyên.', isCorrect: false },
      { text: 'Vịnh Bắc Bộ và Nam Bộ.', isCorrect: false },
    ],
    explanation:
      'Giáp Trung du và miền núi phía Bắc, Duyên hải miền Trung và vịnh Bắc Bộ.',
  },
  {
    id: 'p3_q2',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'mcq',
    question: 'Độ cao của Đồng bằng Bắc Bộ là:',
    options: [
      { text: 'Dưới 200m.', isCorrect: true },
      { text: 'Từ 200m đến 300m.', isCorrect: false },
      { text: 'Từ 300m đến 500m.', isCorrect: false },
      { text: 'Trên 500m.', isCorrect: false },
    ],
    explanation: 'Đồng bằng Bắc Bộ có độ cao dưới 200m.',
  },
  {
    id: 'p3_q3',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'mcq',
    question: 'Ý nào KHÔNG đúng về đặc điểm địa hình của Đồng bằng Bắc Bộ?',
    options: [
      { text: 'Có vùng đồi thấp, với dạng hình như bát úp.', isCorrect: true },
      { text: 'Tương đối bằng phẳng.', isCorrect: false },
      { text: 'Có dạng hình tam giác.', isCorrect: false },
      { text: 'Hiện nay vẫn tiếp tục mở rộng về phía biển.', isCorrect: false },
    ],
    explanation: 'Vùng đồi thấp hình bát úp là đặc điểm của Trung du phía Bắc.',
  },
  {
    id: 'p3_q4',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'mcq',
    question: 'Phù sa của những con sông nào bồi đắp nên Đồng bằng Bắc Bộ?',
    options: [
      { text: 'Sông Hồng và sông Thái Bình.', isCorrect: true },
      { text: 'Sông Hồng và sông Lô.', isCorrect: false },
      { text: 'Sông Đuống và sông Hồng.', isCorrect: false },
      { text: 'Sông Thái Bình và sông Đuống.', isCorrect: false },
    ],
    explanation: 'Được bồi đắp bởi sông Hồng và sông Thái Bình.',
  },
  {
    id: 'p3_q5',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'mcq',
    question: 'Đặc điểm sông ngòi ở vùng Đồng bằng Bắc Bộ là:',
    options: [
      {
        text: 'Hệ thống sông có nhiều nhánh, cung cấp cho vùng lượng nước và phù sa lớn.',
        isCorrect: true,
      },
      {
        text: 'Ít sông, sông có nhiều thác ghềnh và nước chảy mạnh.',
        isCorrect: false,
      },
      {
        text: 'Ít sông, sông có nhiều phù sa và nước chảy chậm.',
        isCorrect: false,
      },
      { text: 'Sông ít nước và thường khô cạn.', isCorrect: false },
    ],
    explanation:
      'Sông ngòi ở ĐBBB có nhiều nhánh, cung cấp nhiều nước và phù sa.',
  },
  {
    id: 'p3_q6',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'mcq',
    question: 'Đồng bằng Bắc Bộ thường ngập lụt vào thời gian nào?',
    options: [
      { text: 'Mùa hạ.', isCorrect: true },
      { text: 'Mùa xuân.', isCorrect: false },
      { text: 'Mùa thu.', isCorrect: false },
      { text: 'Mùa đông.', isCorrect: false },
    ],
    explanation: 'Thường ngập lụt vào mùa hạ do mưa nhiều.',
  },
  {
    id: 'p3_q7',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'mcq',
    question: 'Người dân đắp đê dọc hai bên bờ sông chủ yếu để làm gì?',
    options: [
      { text: 'Ngăn lũ lụt.', isCorrect: true },
      { text: 'Tưới tiêu.', isCorrect: false },
      { text: 'Làm đường giao thông.', isCorrect: false },
      { text: 'Tạo chỗ vui chơi.', isCorrect: false },
    ],
    explanation: 'Đắp đê ven sông giúp ngăn lũ lụt.',
  },
  {
    id: 'p3_q8',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'mcq',
    question: 'Đặc điểm khí hậu ở vùng Đồng bằng Bắc Bộ là:',
    options: [
      { text: 'Có khí hậu nhiệt đới gió mùa.', isCorrect: true },
      { text: 'Mùa hạ nóng và ít mưa.', isCorrect: false },
      { text: 'Mùa đông lạnh và mưa nhiều.', isCorrect: false },
      { text: 'Có hai mùa mưa và mùa khô rõ rệt.', isCorrect: false },
    ],
    explanation: 'ĐBBB có khí hậu nhiệt đới gió mùa.',
  },
  {
    id: 'p3_q9',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'mcq',
    question: 'Hoạt động sản xuất nào KHÔNG phát triển ở Đồng bằng Bắc Bộ?',
    options: [
      { text: 'Khai thác dầu mỏ, khí tự nhiên.', isCorrect: true },
      { text: 'Trồng lúa nước, rau màu, cây ăn quả...', isCorrect: false },
      { text: 'Chăn nuôi gia súc: trâu, bò, dê,...', isCorrect: false },
      { text: 'Nuôi trồng thủy sản.', isCorrect: false },
    ],
    explanation: 'Khai thác dầu mỏ, khí tự nhiên không phát triển ở ĐBBB.',
  },
  {
    id: 'p3_fill1',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'fill_bank',
    question: 'Chọn từ trong ngân hàng từ để điền vào chỗ trống:',
    bank: [
      'nguồn nước',
      'tài nguyên thiên nhiên',
      'biến đổi khí hậu',
      'đô thị hóa',
    ],
    parts: [
      'Thiên nhiên ở vùng Đồng bằng Bắc Bộ đang có một số vấn đề cần quan tâm là: ô nhiễm môi trường đất, nước và không khí; ',
      { answer: 'nguồn nước' },
      ' bị ô nhiễm; ',
      { answer: 'tài nguyên thiên nhiên' },
      ' bị suy giảm; một số loài sinh vật có nguy cơ suy giảm số lượng. Hiện nay, thiên nhiên của vùng còn bị gia tăng tác động tiêu cực do ',
      { answer: 'biến đổi khí hậu' },
      ', hoạt động sản xuất, sinh hoạt của con người, quá trình ',
      { answer: 'đô thị hóa' },
      ' và việc khai thác tài nguyên chưa hợp lí.',
    ],
    explanation:
      'Thứ tự: nguồn nước, tài nguyên thiên nhiên, biến đổi khí hậu, đô thị hóa.',
  },
  {
    id: 'p3_cls1',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'classify',
    question:
      'Phân loại 6 ý sau vào đúng cột "Thuận lợi" hoặc "Khó khăn" của Đồng bằng Bắc Bộ:',
    items: [
      {
        text: 'Vị trí địa lí thuận lợi giao lưu, trao đổi hàng hóa',
        category: 'Thuận lợi',
      },
      {
        text: 'Mùa đông nhiệt độ hạ thấp ảnh hưởng sức khỏe, cây trồng, vật nuôi',
        category: 'Khó khăn',
      },
      {
        text: 'Địa hình bằng phẳng thuận lợi giao thông, xây dựng, nông nghiệp',
        category: 'Thuận lợi',
      },
      { text: 'Mùa hạ mưa nhiều, gây ngập lụt', category: 'Khó khăn' },
      {
        text: 'Hệ thống sông ngòi dày đặc cung cấp nước và phù sa',
        category: 'Thuận lợi',
      },
      {
        text: 'Sông có thể gây lũ lụt, ngập úng vào mùa mưa',
        category: 'Khó khăn',
      },
    ],
    explanation:
      '3 thuận lợi về vị trí, địa hình, sông ngòi; 3 khó khăn về mùa đông lạnh và mùa hạ ngập lụt.',
  },
  {
    id: 'p3_s1',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'short',
    question: 'Nêu một số biện pháp bảo vệ thiên nhiên ở vùng Đồng bằng Bắc Bộ.',
    keywords: [
      'không vứt rác',
      'phân loại rác',
      'xử lí nước thải',
      'trồng cây',
      'tiết kiệm tài nguyên',
      'bảo vệ động vật',
      'tuyên truyền',
    ],
    sample:
      'Không vứt rác bừa bãi; thu gom, phân loại rác; xử lí nước thải; trồng và bảo vệ cây xanh; tiết kiệm tài nguyên; bảo vệ động thực vật; tuyên truyền bảo vệ môi trường.',
  },
  // 10 câu Đúng / Sai Phần 3
  {
    id: 'p3_tf1',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question:
      'Đồng bằng Bắc Bộ là đồng bằng có diện tích lớn nhất nước ta.',
    answer: 'S',
    explanation: 'Đồng bằng lớn nhất nước ta là Đồng bằng sông Cửu Long.',
  },
  {
    id: 'p3_tf2',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question:
      'Sông ở Đồng bằng Bắc Bộ thường chảy xiết, có vai trò để làm thủy điện.',
    answer: 'S',
    explanation: 'Sông ở ĐBBB chảy chậm, nhiều phù sa, không chảy xiết.',
  },
  {
    id: 'p3_tf3',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question: 'Đồng bằng Bắc Bộ có ít sông ngòi.',
    answer: 'S',
    explanation: 'ĐBBB có mạng lưới sông ngòi dày đặc.',
  },
  {
    id: 'p3_tf4',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question:
      'Đắp đê là biện pháp hiệu quả để ngăn lũ lụt ở Đồng bằng Bắc Bộ.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p3_tf5',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question: 'Sinh vật tự nhiên của vùng Đồng bằng Bắc Bộ rất hiếm.',
    answer: 'S',
    explanation: 'Không đúng (chịu tác động lớn của con người).',
  },
  {
    id: 'p3_tf6',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question:
      'Sinh vật tự nhiên của vùng Đồng bằng Bắc Bộ chịu tác động lớn của con người.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p3_tf7',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question:
      'Vùng Đồng bằng Bắc Bộ có độ cao dưới 200 m và tiếp tục mở rộng về phía biển.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p3_tf8',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question:
      'Đồng bằng Bắc Bộ được bồi đắp bởi phù sa của sông Hồng và sông Thái Bình.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
  {
    id: 'p3_tf9',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question:
      'Đồng bằng Bắc Bộ thường bị ngập lụt vào mùa đông do mưa nhiều.',
    answer: 'S',
    explanation: 'Thường ngập lụt vào mùa hạ.',
  },
  {
    id: 'p3_tf10',
    topic: 3,
    topicLabel: 'Phần 3: Bài 8',
    type: 'tf',
    question:
      'Khai thác dầu mỏ, khí tự nhiên là hoạt động sản xuất không phát triển ở vùng Đồng bằng Bắc Bộ.',
    answer: 'Đ',
    explanation: 'Chính xác!',
  },
];

// =========================================================================
// FISHER-YATES SHUFFLE & EVALUATION HELPERS
// =========================================================================

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isPinnedOption(text: string): boolean {
  const t = text.toLowerCase();
  return (
    t.includes('tất cả các ý trên') ||
    t.includes('cả a và b') ||
    t.includes('cả a, b, c')
  );
}

function shuffleOptionsKeepPinned(options: OptionItem[]): OptionItem[] {
  const normal = options.filter((o) => !isPinnedOption(o.text));
  const pinned = options.filter((o) => isPinnedOption(o.text));
  return [...shuffleArray(normal), ...pinned];
}

export function filterQuestionsByMode(mode: QuizMode): BankQuestion[] {
  if (mode === 'all') return [...QUESTION_BANK];
  if (mode === 'tf_only' || mode === 'type_tf') {
    return QUESTION_BANK.filter((q) => q.type === 'tf');
  }
  if (mode === 'topic1') return QUESTION_BANK.filter((q) => q.topic === 1);
  if (mode === 'topic2') return QUESTION_BANK.filter((q) => q.topic === 2);
  if (mode === 'topic3') return QUESTION_BANK.filter((q) => q.topic === 3);
  if (mode === 'type_mcq') {
    return QUESTION_BANK.filter((q) => q.type === 'mcq' || q.type === 'checkbox');
  }
  if (mode === 'type_fill') {
    return QUESTION_BANK.filter(
      (q) => q.type === 'fill_typing' || q.type === 'fill_bank'
    );
  }
  if (mode === 'type_match') {
    return QUESTION_BANK.filter((q) => q.type === 'match' || q.type === 'classify');
  }
  if (mode === 'type_short') return QUESTION_BANK.filter((q) => q.type === 'short');
  return [...QUESTION_BANK];
}

export function buildShuffledSession(mode: QuizMode): {
  questions: BankQuestion[];
  initialAnswers: Record<string, BankAnswer>;
} {
  const pool = filterQuestionsByMode(mode);
  const questions: BankQuestion[] = shuffleArray(pool).map((q) => {
    const cloned = JSON.parse(JSON.stringify(q)) as BankQuestion;
    if (cloned.type === 'mcq' || cloned.type === 'checkbox') {
      cloned.options = shuffleOptionsKeepPinned(cloned.options);
    } else if (cloned.type === 'fill_bank') {
      cloned.bank = shuffleArray(cloned.bank);
    } else if (cloned.type === 'match') {
      cloned.rightItems = shuffleArray(
        cloned.pairs.map((p) => ({ pairId: p.id, text: p.right }))
      );
    } else if (cloned.type === 'classify') {
      cloned.items = shuffleArray(cloned.items);
    }
    return cloned;
  });

  const initialAnswers: Record<string, BankAnswer> = {};
  questions.forEach((q) => {
    if (q.type === 'checkbox') initialAnswers[q.id] = [];
    else if (q.type === 'mcq' || q.type === 'tf') initialAnswers[q.id] = null;
    else if (q.type === 'fill_typing' || q.type === 'fill_bank') {
      const blankCount = q.parts.filter((p) => typeof p === 'object').length;
      initialAnswers[q.id] = Array<string>(blankCount).fill('');
    } else if (q.type === 'match' || q.type === 'classify') {
      initialAnswers[q.id] = {};
    } else if (q.type === 'short') {
      initialAnswers[q.id] = '';
    }
  });

  return { questions, initialAnswers };
}

export function evaluateBankQuestion(
  q: BankQuestion,
  ans: BankAnswer | undefined
): boolean {
  if (ans === undefined || ans === null) return false;

  if (q.type === 'mcq') {
    return typeof ans === 'number' && Boolean(q.options[ans]?.isCorrect);
  }
  if (q.type === 'tf') {
    return ans === q.answer;
  }
  if (q.type === 'checkbox') {
    if (!Array.isArray(ans) || ans.length === 0) return false;
    const nums = ans as number[];
    const okIdxs = q.options
      .map((o, i) => (o.isCorrect ? i : -1))
      .filter((i) => i !== -1);
    return nums.length === okIdxs.length && okIdxs.every((i) => nums.includes(i));
  }
  if (q.type === 'fill_typing') {
    const arr = Array.isArray(ans) ? (ans as string[]) : [];
    const expected = q.parts
      .filter((p): p is FillBlankPart => typeof p === 'object')
      .map((p) => p.answer.trim().toLowerCase());
    return expected.every((exp, i) => {
      const userVal = (arr[i] || '').trim().toLowerCase();
      if (userVal === exp) return true;
      if (exp === '10' && (userVal === 'mùng 10' || userVal === 'mồng 10')) return true;
      if (exp === '3' && userVal === 'ba') return true;
      return false;
    });
  }
  if (q.type === 'fill_bank') {
    const arr = Array.isArray(ans) ? (ans as string[]) : [];
    const expected = q.parts
      .filter((p): p is FillBlankPart => typeof p === 'object')
      .map((p) => p.answer);
    return expected.every((exp, i) => arr[i] === exp);
  }
  if (q.type === 'match') {
    const map = ans as Record<string, string>;
    return q.pairs.every((p) => map[p.id] === p.id);
  }
  if (q.type === 'classify') {
    const map = ans as Record<number, string>;
    return q.items.every((it, i) => map[i] === it.category);
  }
  if (q.type === 'short') {
    const text = typeof ans === 'string' ? ans.toLowerCase() : '';
    return q.keywords.filter((k) => text.includes(k.toLowerCase())).length >= 2;
  }
  return false;
}

export function isBankQuestionAnswered(
  q: BankQuestion,
  ans: BankAnswer | undefined
): boolean {
  if (ans === undefined || ans === null) return false;
  if (q.type === 'mcq' || q.type === 'tf') return ans !== null;
  if (q.type === 'checkbox') return Array.isArray(ans) && ans.length > 0;
  if (q.type === 'fill_typing' || q.type === 'fill_bank') {
    return (
      Array.isArray(ans) &&
      (ans as string[]).every((v) => typeof v === 'string' && v.trim() !== '')
    );
  }
  if (q.type === 'match') {
    return Object.keys(ans as Record<string, string>).length === q.pairs.length;
  }
  if (q.type === 'classify') {
    return Object.keys(ans as Record<number, string>).length === q.items.length;
  }
  if (q.type === 'short') {
    return typeof ans === 'string' && ans.trim().length >= 5;
  }
  return false;
}

export function formatClock(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}
