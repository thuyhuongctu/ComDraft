/* Lịch dạy và cách tính điểm hai lớp học phần EC1103, lớp 261b, học kỳ 1b
   năm học 2026-2027 — TỰ TAY GHI từ đề cương chi tiết (bản chỉnh sửa lần 2)
   và lịch trình giảng dạy cô Hương cung cấp, không qua trình sinh nào.

   KHÔNG đưa tên sinh viên thật vào tệp này — đây là chỗ công khai trên
   GitHub, bỏ tên vào đây là công bố danh tính sinh viên cho cả internet
   xem được, trái hẳn cam kết "không thu thập dữ liệu sinh viên" ở đầu
   CLAUDE.md. Sĩ số và số thứ tự (TT) lấy từ phiếu điểm chính thức
   (BM-ĐT-26-00) của từng lớp, chỉ giữ lại con số.

   Sơ đồ chỗ ngồi (choNgoi): cô Hương cho biết phòng thật có 3 dãy bàn, mỗi
   dãy tối đa 10 bàn (soDay: 3, banMoiDay: 10), mỗi bàn 2 chỗ (moiBan: 2) —
   vẫn chỉ là khung chung của phòng, không phải ai ngồi đúng bàn nào, nên
   vẫn xếp tuần tự theo TT: đầy dãy 1 rồi mới sang dãy 2, dãy 3. Lớp đông
   hơn 3×10×2 = 60 chỗ thì phải tăng banMoiDay hoặc soDay. Muốn xếp khác
   (một buổi đổi chỗ) thì điền tuyChinh cho buổi đó (mảng TT theo đúng thứ
   tự muốn xếp vào từng bàn, xem xem_lop_ao() trong app.js). Sinh viên chỉ
   tự chọn "tôi là TT số mấy" trong Hồ sơ để làm nổi bật đúng ô của mình —
   lựa chọn ấy chỉ nằm trên máy của chính họ, không gửi đi đâu nên không
   thể dùng để GV biết ai chọn số nào trên các máy khác; muốn xếp đúng
   người đúng chỗ thì GV vẫn phải tự quan sát trên lớp rồi sửa tuyChinh ở
   đây, giống cách data/lectures.js vẫn làm.

   kiemTra: { so, hinhThucVi, hinhThucEn, thuocLop } đánh dấu buổi có một
   trong ba bài kiểm tra quá trình CỦA LỚP LÝ THUYẾT (đề cương chi tiết, mục
   A2 — 40% chung cho cả ba bài; ngày/buổi theo gợi ý ở tài liệu lịch trình
   giảng dạy): so 1 = trắc nghiệm (buổi 7), so 2 = tự luận (buổi 10), so 3 =
   thực hành (buổi TH5). Bài thứ tư — thi cuối kỳ, kết thúc học phần, mục
   A3, 50%, hình thức Thực hành — KHÔNG có ngày cụ thể trong tài liệu nguồn
   nên không gắn vào buổi nào; hiện thành một thẻ riêng trong khối lớp lý
   thuyết (xem khoi_tkb() trong app.js).

   Cả bốn bài trên (1–4) đều TÍNH ĐIỂM CHO LỚP LÝ THUYẾT, dù bài so 3 làm
   vào buổi TH5 — một buổi của LỚP THỰC HÀNH — theo đúng gợi ý tài liệu lịch
   trình (thực hành đi trước lý thuyết Chương 5 nên mượn buổi thực hành để
   tổ chức bài thi hình thức thực hành). Vì buổi mang bài ấy không phải lớp
   sở hữu điểm, buổi TH5 phải ghi thêm thuocLop: 'ly_thuyet' để app chú rõ
   "(tính điểm lớp lý thuyết)" trên nhãn — không thì sinh viên lớp thực hành
   dễ hiểu lầm đây là bài thứ 3 trong 4 bài CỦA LỚP MÌNH. Lớp thực hành thật
   ra chỉ có MỘT bài thi riêng (mục kthp 50% ở diem bên dưới, "một bài thi
   thực hành", không đánh số 1-4 vì không liên quan tới ba bài quá trình
   của lớp lý thuyết) — cũng không có ngày cụ thể, hiện thành thẻ riêng
   trong khối lớp thực hành (t('tkb.kthpth.nhan'), không dùng nhãn x/4).

   trangDau: { chN: trang } — trang slide bắt đầu của từng chương trong buổi
   ấy (lấy từ cột "Học liệu ComDraft" trong tài liệu lịch trình giảng dạy và
   trang slide ghi trong kịch bản thu âm từng mục), để app mở đúng slide
   ngay từ đầu nội dung buổi thay vì luôn mở trang 1. Buổi 1 còn có
   gioiThieu: true để mở thêm slide "Giới thiệu chung học phần" (bo 'gt'). */
registerLop({
  ly_thuyet: {
    ma: '261b_EC1103_2_tructiep',
    // Mã ngắn để sinh viên nhận ra đúng lớp của mình nhanh hơn mã chính thức
    // (dài, nhiều dấu gạch dưới) - giảng viên đọc mã này tại lớp, giống cách
    // EnQuiz dùng một mã lớp ngắn. Không gửi đi đâu, chỉ hiển thị trong app.
    maNgan: 'LT-261B',
    phong: 'C0105',
    gioVi: 'Thứ 7 và Chủ nhật, tiết 1–3 (07g00–09g20)',
    gioEn: 'Saturday and Sunday, periods 1–3 (07:00–09:20)',
    siSo: 30,
    choNgoi: {
      moiBan: 2, soDay: 3, banMoiDay: 10,
      // Vị trí từng dãy so với bàn GV, cô cho biết trực tiếp — không phải suy luận.
      tenDay: [
        { vi: 'Đối diện bàn GV', en: "Facing the lecturer's desk" },
        { vi: 'Giữa lớp', en: 'Middle of the room' },
        { vi: 'Gần cửa vào', en: 'Near the door' }
      ]
    },
    diem: [
      { ma: 'cc', vi: 'Chuyên cần', en: 'Attendance', tyLe: 10 },
      { ma: 'qt', vi: 'Quá trình - trắc nghiệm, tự luận, thực hành (3 bài)', en: 'Process - MCQ, essay, practical (3 tests)', tyLe: 40 },
      { ma: 'kthp', vi: 'Kết thúc học phần - hình thức thực hành', en: 'Final exam - practical format', tyLe: 50 }
    ],
    buoi: [
      { so: 1, ngay: '2026-12-05', chuong: ['ch1'], gioiThieu: true, trangDau: { ch1: 1 },
        viNoiDung: 'Giới thiệu học phần; Chương 1: khái niệm, phương tiện và hình thức giao tiếp (1.1–1.3)',
        enNoiDung: 'Course introduction; Chapter 1: concepts, channels and forms of communication (1.1–1.3)' },
      { so: 2, ngay: '2026-12-06', chuong: ['ch1', 'ch2'], trangDau: { ch1: 4, ch2: 1 },
        viNoiDung: 'Chương 1 (tt): yếu tố ảnh hưởng, nguyên tắc giao tiếp (1.4–1.5); Chương 2: ấn tượng ban đầu và xã giao (2.1)',
        enNoiDung: 'Chapter 1 (cont.): influencing factors, communication principles (1.4–1.5); Chapter 2: first impressions and etiquette (2.1)' },
      { so: 3, ngay: '2026-12-12', chuong: ['ch2'], trangDau: { ch2: 5 },
        viNoiDung: 'Chương 2 (tt): kỹ năng thuyết trình (2.2), các nhóm thuyết trình 3 phút',
        enNoiDung: 'Chapter 2 (cont.): presentation skills (2.2), 3-minute group presentations' },
      { so: 4, ngay: '2026-12-13', chuong: ['ch2'], trangDau: { ch2: 8 },
        viNoiDung: 'Chương 2 (tt): thuyết trình (các nhóm còn lại); lắng nghe và đặt câu hỏi (2.3)',
        enNoiDung: 'Chapter 2 (cont.): remaining presentations; listening and questioning (2.3)' },
      { so: 5, ngay: '2026-12-19', chuong: ['ch2', 'ch3'], trangDau: { ch2: 10, ch3: 1 },
        viNoiDung: 'Chương 2 (tt): giao tiếp qua điện thoại (2.4); Chương 3: giao tiếp nội bộ tổ chức (3.1)',
        enNoiDung: 'Chapter 2 (cont.): telephone skills (2.4); Chapter 3: internal communication (3.1)' },
      { so: 6, ngay: '2026-12-20', chuong: ['ch3'], trangDau: { ch3: 5 },
        viNoiDung: 'Chương 3 (tt): khách hàng, đối tác, cơ quan nhà nước và truyền thông (3.2); bàn tiệc (3.3)',
        enNoiDung: 'Chapter 3 (cont.): customers, partners, state agencies and press (3.2); banquet etiquette (3.3)' },
      { so: 7, ngay: '2026-12-26', chuong: ['ch3'], trangDau: { ch3: 10 },
        kiemTra: { so: 1, hinhThucVi: 'Trắc nghiệm', hinhThucEn: 'MCQ' },
        viNoiDung: 'Chương 3 (tt): môi trường đa văn hóa (3.4); tình huống tổng hợp. Kiểm tra quá trình 1 - trắc nghiệm',
        enNoiDung: 'Chapter 3 (cont.): cross-cultural environments (3.4); case review. Process test 1 - MCQ' },
      { so: 8, ngay: '2026-12-27', chuong: ['ch4'], trangDau: { ch4: 1 },
        viNoiDung: 'Chương 4: khái niệm, đặc điểm, các kiểu đàm phán (4.1); tiến trình đàm phán (4.2)',
        enNoiDung: 'Chapter 4: concepts, traits, negotiation styles (4.1); negotiation process (4.2)' },
      { so: 9, ngay: '2027-01-02', chuong: ['ch4', 'ch5'], trangDau: { ch4: 7, ch5: 1 },
        viNoiDung: 'Chương 4 (tt): kỹ năng đàm phán (4.3), đàm phán thương vụ 20 máy tính; Chương 5: phân loại văn bản (5.1)',
        enNoiDung: 'Chapter 4 (cont.): negotiation skills (4.3), the 20-computer deal; Chapter 5: document classification (5.1)' },
      { so: 10, ngay: '2027-01-03', chuong: ['ch5'], trangDau: { ch5: 5 },
        kiemTra: { so: 2, hinhThucVi: 'Tự luận', hinhThucEn: 'Essay' },
        viNoiDung: 'Chương 5 (tt): nội dung và thể thức văn bản (5.2); văn bản hành chính (5.3); văn bản thương mại (5.4). Ôn tập. Kiểm tra quá trình 2 - tự luận',
        enNoiDung: 'Chapter 5 (cont.): content and formality (5.2); administrative documents (5.3); commercial documents (5.4). Review. Process test 2 - essay' }
    ]
  },
  thuc_hanh: {
    ma: '261b_EC1103_(BT)_5_tructiep',
    maNgan: 'TH-261B',
    phong: 'A0105 - Mô phỏng Kinh tế',
    gioVi: 'Thứ 7, ca 3–4 (12g30–17g30)',
    gioEn: 'Saturday, sessions 3–4 (12:30–17:30)',
    siSo: 34,
    choNgoi: {
      moiBan: 2, soDay: 3, banMoiDay: 10,
      tenDay: [
        { vi: 'Đối diện bàn GV', en: "Facing the lecturer's desk" },
        { vi: 'Giữa lớp', en: 'Middle of the room' },
        { vi: 'Gần cửa vào', en: 'Near the door' }
      ]
    },
    diem: [
      { ma: 'kthp', vi: 'Kết thúc học phần - một bài thi thực hành', en: 'Final exam - one practical test', tyLe: 50 }
    ],
    buoi: [
      { so: 'TH1', ngay: '2026-12-26', chuong: ['ch5'], bai: 'th1',
        viNoiDung: 'Bài 1 - Thể thức văn bản: các yếu tố thể thức, thực hành trình bày',
        enNoiDung: 'Lab 1 - Document formality: formality elements, hands-on layout' },
      { so: 'TH2', ngay: '2027-01-02', chuong: ['ch5'], bai: 'th2',
        viNoiDung: 'Bài 2 - Văn bản hành chính: soạn thảo Quyết định, Tờ trình',
        enNoiDung: 'Lab 2 - Administrative documents: drafting a Decision and a Proposal' },
      { so: 'TH3', ngay: '2027-01-09', chuong: ['ch5'], bai: 'th2',
        viNoiDung: 'Bài 2 (tt) - Văn bản hành chính: soạn thảo công văn, biên bản',
        enNoiDung: 'Lab 2 (cont.) - Administrative documents: drafting an official letter and minutes' },
      { so: 'TH4', ngay: '2027-01-16', chuong: ['ch5'], bai: 'th3',
        viNoiDung: 'Bài 2 (tt) - Báo cáo; Bài 3 - Văn bản thương mại: thư tín thương mại',
        enNoiDung: 'Lab 2 (cont.) - Report; Lab 3 - Commercial documents: business correspondence' },
      { so: 'TH5', ngay: '2027-01-23', chuong: ['ch5'], bai: 'th3',
        // thuocLop: bài này tính điểm cho lớp LÝ THUYẾT (3/4 bài quá trình),
        // không phải bài thi riêng của lớp thực hành — xem ghi chú đầu tệp.
        kiemTra: { so: 3, hinhThucVi: 'Thực hành', hinhThucEn: 'Practical', thuocLop: 'ly_thuyet' },
        viNoiDung: 'Bài 3 (tt) - Báo giá; hợp đồng, biên bản nghiệm thu và thanh lý',
        enNoiDung: 'Lab 3 (cont.) - Quotation; contract, acceptance and liquidation minutes' }
    ]
  }
});
