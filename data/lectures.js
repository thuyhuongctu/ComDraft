/* Danh mục bài giảng theo chương — tên chương song ngữ và học liệu của từng chương.
   Slide đã được xuất thành ảnh (assets/slides/<bo>/NNN.jpg) và video nằm ngay
   trên trang, nên bấm vào là xem được tại chỗ, không phải tải tệp về máy.
   Trường taiVe giữ đường dẫn tệp gốc trong repo cho ai muốn lấy bản đầy đủ.
   Slide Chương 1-5 (ch1..ch5) KHÔNG có taiVe: từ khi đổi sang ảnh dựng tay
   từ tài liệu ngoài, không còn tệp .pptx gốc tương ứng để tải — đừng thêm
   lại trường này trỏ vào slides/0N-*.pptx, nội dung không còn khớp nữa.

   Chương 1-5 KHÔNG có trường video: tám video ôn tập trong videos/ vẫn dựng
   theo nội dung slide CŨ (trước đợt thay slide bằng tài liệu ngoài), nên
   hiện ra sẽ kể một câu chuyện khác hẳn slide đang xem — ẩn tạm cho tới khi
   có video mới khớp nội dung. Video hướng dẫn ba bài thực hành (thucHanh)
   vẫn giữ vì slide th1-th3 chưa đổi, không bị lệch.

   Trường baiGiang (từ 03/12/2026) là các video bài giảng theo từng mục của
   đề cương: ghép từ tệp giọng do giảng viên gửi và ảnh slide đang hiển thị
   (scripts/dung_video_bai_giang.py), nên khớp slide hiện tại. Chỉ có phụ đề
   tiếng Việt (.vi.vtt), chưa có bản dịch tiếng Anh, vì vậy đặt chiViPhuDe để
   trình xem không gắn một tệp .en.vtt không tồn tại. Hình 1280×720, đừng ghi
   «Full HD» cho nhóm này.
   © Đỗ Thùy Hương, 2026. */
var REPO = 'https://github.com/thuyhuongctu/ComDraft/raw/main/';
var VIDEO = './videos/';
/* Ảnh bìa video bài giảng: một khung hình cắt từ chính video (480×270), để màn «Video»
   có hình mà không phải tải video. giay là thời lượng đo bằng ffmpeg; dựng lại video thì
   đo lại và cắt lại ảnh, đừng ước lượng. */
var BIA_VIDEO = './assets/video-bia/';
/* Video «Giới thiệu học phần và hình thức thi»: không thuộc chương nào nên
   không nằm trong danh mục dưới; app.js đặt nó cạnh bộ slide giới thiệu. */
var VIDEO_GIOI_THIEU_HP = { tep: VIDEO + 'BAI%20GIANG%20-%20GIOI%20THIEU%20HOC%20PHAN%20VA%20HINH%20THUC%20THI.mp4', chiViPhuDe: true, giay: 105, bia: BIA_VIDEO + 'bg-gioi-thieu.jpg' };

registerLectures([
  {
    id: 'ch1', so: 1,
    vi: 'Tổng quan về giao tiếp trong kinh doanh',
    en: 'An overview of business communication',
    tomTatVi: 'Bốn trụ cột giao tiếp kinh doanh, mô hình năm bước và nhiễu, phương tiện ngôn ngữ và phi ngôn ngữ (quy tắc 7-38-55), các hình thức giao tiếp, chẩn đoán nhiễu qua tình huống thực tế.',
    tomTatEn: 'The four pillars of business communication, the five-step model and noise, verbal and non-verbal channels (the 7-38-55 rule), forms of communication, diagnosing noise through a real scenario.',
    slide: { bo: 'ch1' },
    baiGiang: [
      { vi: '1.1 Khái niệm và tầm quan trọng của giao tiếp trong kinh doanh', en: '1.1 What business communication is and why it matters',
        video: { tep: VIDEO + 'BAI%20GIANG%201.1%20-%20KHAI%20NIEM%20VA%20TAM%20QUAN%20TRONG.mp4', chiViPhuDe: true, giay: 150, bia: BIA_VIDEO + 'bg-1-1.jpg' } },
      { vi: '1.2 Các phương tiện giao tiếp', en: '1.2 Means of communication',
        video: { tep: VIDEO + 'BAI%20GIANG%201.2%20-%20PHUONG%20TIEN%20GIAO%20TIEP.mp4', chiViPhuDe: true, giay: 139, bia: BIA_VIDEO + 'bg-1-2.jpg' } },
      { vi: '1.3 Các hình thức giao tiếp', en: '1.3 Forms of communication',
        video: { tep: VIDEO + 'BAI%20GIANG%201.3%20-%20HINH%20THUC%20GIAO%20TIEP.mp4', chiViPhuDe: true, giay: 96, bia: BIA_VIDEO + 'bg-1-3.jpg' } },
      { vi: '1.4 Các yếu tố ảnh hưởng đến quá trình giao tiếp', en: '1.4 Factors that affect communication',
        video: { tep: VIDEO + 'BAI%20GIANG%201.4%20-%20YEU%20TO%20ANH%20HUONG.mp4', chiViPhuDe: true, giay: 111, bia: BIA_VIDEO + 'bg-1-4.jpg' } },
      { vi: '1.5 Các nguyên tắc giao tiếp hiệu quả', en: '1.5 Principles of effective communication',
        video: { tep: VIDEO + 'BAI%20GIANG%201.5%20-%20NGUYEN%20TAC%20GIAO%20TIEP.mp4', chiViPhuDe: true, giay: 139, bia: BIA_VIDEO + 'bg-1-5.jpg' } }
    ],
    // Năm video trên nối liền thành một (scripts/noi_video_bai_giang.py), cho ai muốn xem một mạch.
    // Mốc từng mục: 1.1 0:00 · 1.2 2:30 · 1.3 4:49 · 1.4 6:26 · 1.5 8:17.
    tronChuong: { tep: VIDEO + 'BAI%20GIANG%20CHUONG%201%20-%20TRON%20CHUONG.mp4', chiViPhuDe: true, giay: 637, bia: BIA_VIDEO + 'bg-ch1-tron.jpg' }
  },
  {
    id: 'ch2', so: 2,
    vi: 'Các kỹ năng giao tiếp chuyên nghiệp',
    en: 'Professional communication skills',
    tomTatVi: 'Ấn tượng ban đầu và quy tắc 4×20, nghi thức xã giao, thuyết trình, lắng nghe và đặt câu hỏi, giao tiếp qua điện thoại.',
    tomTatEn: 'First impressions and the 4×20 rule, business etiquette, presenting, listening and questioning, telephone skills.',
    slide: { bo: 'ch2' },
    baiGiang: [
      { vi: '2.1 Kỹ năng tạo ấn tượng ban đầu và xã giao', en: '2.1 First impressions and business etiquette',
        video: { tep: VIDEO + 'BAI%20GIANG%202.1%20-%20AN%20TUONG%20BAN%20DAU%20VA%20XA%20GIAO.mp4', chiViPhuDe: true, giay: 129, bia: BIA_VIDEO + 'bg-2-1.jpg' } },
      { vi: '2.2 Kỹ năng thuyết trình', en: '2.2 Presentation skills',
        video: { tep: VIDEO + 'BAI%20GIANG%202.2%20-%20KY%20NANG%20THUYET%20TRINH.mp4', chiViPhuDe: true, giay: 165, bia: BIA_VIDEO + 'bg-2-2.jpg' } },
      { vi: '2.3 Kỹ năng lắng nghe và đặt câu hỏi', en: '2.3 Listening and questioning skills',
        video: { tep: VIDEO + 'BAI%20GIANG%202.3%20-%20KY%20NANG%20LANG%20NGHE%20VA%20DAT%20CAU%20HOI.mp4', chiViPhuDe: true, giay: 139, bia: BIA_VIDEO + 'bg-2-3.jpg' } },
      { vi: '2.4 Kỹ năng giao tiếp qua điện thoại', en: '2.4 Telephone communication skills',
        video: { tep: VIDEO + 'BAI%20GIANG%202.4%20-%20KY%20NANG%20GIAO%20TIEP%20QUA%20DIEN%20THOAI.mp4', chiViPhuDe: true, giay: 171, bia: BIA_VIDEO + 'bg-2-4.jpg' } }
    ],
    // Bốn video trên nối liền thành một (scripts/noi_video_bai_giang.py), cho ai muốn xem một mạch.
    // Mốc từng mục: 2.1 0:00 · 2.2 2:09 · 2.3 4:54 · 2.4 7:13.
    tronChuong: { tep: VIDEO + 'BAI%20GIANG%20CHUONG%202%20-%20TRON%20CHUONG.mp4', chiViPhuDe: true, giay: 605, bia: BIA_VIDEO + 'bg-ch2-tron.jpg' }
  },
  {
    id: 'ch3', so: 3,
    vi: 'Giao tiếp trong các tình huống đặc thù',
    en: 'Communication in specific settings',
    tomTatVi: 'Giao tiếp nội bộ, với khách hàng và quy trình LAST, với đối tác, cơ quan nhà nước và báo chí, trên bàn tiệc, trong môi trường đa văn hóa.',
    tomTatEn: 'Internal communication, customers and the LAST complaint procedure, partners, state agencies and press, banquet etiquette, cross-cultural work.',
    slide: { bo: 'ch3' }
  },
  {
    id: 'ch4', so: 4,
    vi: 'Đàm phán trong kinh doanh',
    en: 'Business negotiation',
    tomTatVi: 'Bản chất và các kiểu đàm phán, tiến trình năm giai đoạn, BATNA và ZOPA, kỹ năng đàm phán, nhận diện chiêu trò thường gặp.',
    tomTatEn: 'The nature and styles of negotiation, the five-stage process, BATNA and ZOPA, negotiation skills, recognising common tactics.',
    slide: { bo: 'ch4' }
  },
  {
    id: 'ch5', so: 5,
    vi: 'Soạn thảo và trình bày văn bản',
    en: 'Drafting and formatting documents',
    tomTatVi: 'Phân loại văn bản, chín thành phần thể thức theo Nghị định 30/2020/NĐ-CP, năm văn bản hành chính thông dụng, văn bản thương mại.',
    tomTatEn: 'Document types, the nine formality components of Decree 30/2020/NĐ-CP, five administrative documents, commercial documents.',
    slide: { bo: 'ch5' },
    thucHanh: [
      {
        vi: 'Bài 1: Thể thức văn bản', en: 'Lab 1: Document formality',
        slide: { bo: 'th1', taiVe: REPO + 'practice/bai-1-the-thuc.pptx' },
        video: {
          tep: VIDEO + 'HUONG%20DAN%20THUC%20HANH%20BAI%201%20-%20THE%20THUC%20VAN%20BAN.mp4',
          taiVe: REPO + 'videos/HUONG%20DAN%20THUC%20HANH%20BAI%201%20-%20THE%20THUC%20VAN%20BAN.mp4'
        }
      },
      {
        vi: 'Bài 2: Văn bản hành chính', en: 'Lab 2: Administrative documents',
        slide: { bo: 'th2', taiVe: REPO + 'practice/bai-2-hanh-chinh.pptx' },
        video: {
          tep: VIDEO + 'HUONG%20DAN%20THUC%20HANH%20BAI%202%20-%20VAN%20BAN%20HANH%20CHINH.mp4',
          taiVe: REPO + 'videos/HUONG%20DAN%20THUC%20HANH%20BAI%202%20-%20VAN%20BAN%20HANH%20CHINH.mp4'
        }
      },
      {
        vi: 'Bài 3: Văn bản thương mại', en: 'Lab 3: Commercial documents',
        slide: { bo: 'th3', taiVe: REPO + 'practice/bai-3-thuong-mai.pptx' },
        video: {
          tep: VIDEO + 'HUONG%20DAN%20THUC%20HANH%20BAI%203%20-%20VAN%20BAN%20THUONG%20MAI.mp4',
          taiVe: REPO + 'videos/HUONG%20DAN%20THUC%20HANH%20BAI%203%20-%20VAN%20BAN%20THUONG%20MAI.mp4'
        }
      }
    ]
  }
]);
