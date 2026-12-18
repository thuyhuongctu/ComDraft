# Luật của dự án ComDraft

Học liệu học phần *Kỹ năng giao tiếp và soạn thảo văn bản*, do GV. Đỗ Thùy Hương
biên soạn. Ai — người hay trợ lý — sửa gì trong repo này thì đọc trang này trước.

---

## 1. Ràng buộc không được vi phạm

**Chỉ gửi về máy chủ đúng hai loại dữ liệu, không thêm loại thứ ba.** Trước 03/12/2026
luật này là «không thu thập dữ liệu sinh viên, ứng dụng không có máy chủ». Tác giả đã
quyết định đổi (03/12/2026) để tổ chức bài kiểm tra có điểm và theo dõi việc xem học
liệu, theo cơ chế của EnQuiz. Từ đó ứng dụng gửi về Edge Function `ec1103` (dự án
Supabase «EnQuiz», bảng tiền tố `ec1103_`, mã ở `supabase/`):

1. **Nhật ký mở slide/video**: email và họ tên ghi danh, tên học liệu, giờ mở
   (`ghi_mo()` trong `assets/js/app.js`). Phải ghi danh mới mở được slide, video.
2. **Bài kiểm tra có điểm** (KT1: 40 câu Chương 1–3, 30 phút, một lượt): email trường,
   mã số sinh viên, điểm, bài làm, số lần rời màn hình (`vao_thi()` … `nop_thi()`).

Điểm ôn tập, câu đã đánh dấu, tên ở mục Hồ sơ và giấy ghi nhận **vẫn chỉ nằm trong
`localStorage`**. Phép kiểm *"Chỉ gửi ra ngoài tới máy chủ của học phần"* trong
`tests/kiem_tra.py` bắt mọi yêu cầu mạng và báo đỏ nếu có cái nào đi tới máy khác; trong
lúc kiểm, máy chủ được giả lập, không gọi máy chủ thật.

Thêm bất kỳ dữ liệu gửi đi nào thì sửa cùng lúc: `chinh-sach.html` (bảng mục 2a, cả hai
thứ tiếng), các khoá `gd.rieng`, `hs.rieng`, `thi.rieng` trong `i18n.js`, README, và
nhắc tác giả cập nhật mục Data safety trên Google Play. Vẫn không thêm công cụ đo lượt
truy cập, không nhúng phông chữ hay thư viện từ máy chủ ngoài.

Ba giới hạn phải nói thật, đừng viết quá lên:

- **Điểm do máy sinh viên tự chấm rồi gửi lên**, và ngân hàng câu hỏi kèm đáp án nằm
  công khai trong `data/ch*.js`. Bài kiểm tra chỉ đáng tin khi làm tại lớp có người coi.
  Máy chủ giữ bài làm (`answers`) để đối chiếu, không tự chấm lại.
- **Đăng nhập sinh viên là email trường + mã số sinh viên** đối chiếu danh sách lớp, không
  gửi mã qua email. Email sinh viên của trường có dạng `<mã số>@st.vlute.edu.vn`, nên mã số
  không phải yếu tố thứ hai thật. Vì thế có thêm **mã phòng thi** (03/12/2026): giảng viên đặt
  lúc mở bài và đọc tại lớp, máy chủ không bao giờ gửi mã xuống máy sinh viên. Mã chỉ chặn
  được người ngoài phòng; bạn ngồi trong phòng vẫn đăng nhập thay nhau được.
- **Quản trị cần email trong `ec1103_admins` VÀ mã quản trị** (biến bí mật
  `EC1103_ADMIN_CODE` do tác giả tự đặt trong Supabase; chưa đặt thì mọi việc quản trị bị
  từ chối). EnQuiz chỉ hỏi email quản trị; ở đây không làm thế vì email của tác giả nằm
  công khai trong lịch sử commit. Không ghi mã ấy vào kho, commit hay trò chuyện.

Danh sách lớp chỉ nằm trên Supabase (nhập qua bảng quản trị trong ứng dụng), **không đưa
vào kho này**: kho công khai. Sửa `supabase/functions/ec1103/index.ts` thì phải triển khai
lại hàm trên Supabase, và không triển khai trong giờ có lớp đang làm bài.

**Chỉ đưa lên học liệu do cô Hương biên soạn.** Không lấy tài liệu của đồng
nghiệp vào repo này. Đây không phải chuyện hình thức: học liệu của nhóm từng bị
lấy đăng lại dưới tên đơn vị khác.

**Giữ dấu tác giả.** Tên tác giả, ORCID `0000-0002-7711-2487` và DOI
`10.5281/zenodo.22003676` phải còn ở chân mọi trang và trong `LICENSE`. Điều
khoản 3b của `LICENSE` cấm dùng học liệu dưới tên người khác hay tên đơn vị khác
— đừng nới lỏng nó.

**Giấy ghi nhận không phải chứng chỉ.** Tờ giấy ứng dụng tự sinh khi người học
đạt từ 80% chỉ ghi nhận kết quả tự ôn tập. Không được gọi là chứng chỉ hay văn
bằng, không mang tên cơ sở đào tạo, không có con dấu xác thực, và phải giữ câu
phủ nhận ở khoá `giay.luuy` trong `assets/js/i18n.js`. Một tờ giấy do trình
duyệt sinh ra với tên do người dùng tự gõ thì không xác thực được gì — mà lại
rất dễ bị hiểu là giấy của nhà trường.

**Nói đúng ứng dụng làm được gì.** Hai chỗ đã từng viết quá lên, đừng viết lại:

- Giọng trong tám video là giọng máy (Piper, xem `scripts/build_videos.py`),
  không phải giọng cô. Chỉ được nói "có phụ đề tiếng Việt và tiếng Anh"
  (bản tiếng Anh là bản dịch, sinh bởi `scripts/lam_phu_de.py`, khung thời
  gian chia đều theo tỉ lệ ký tự chứ không bám giọng đọc như bản tiếng Việt),
  không được nói "giọng đọc của giảng viên" cho tới khi cô thu lại thật.
- Tour "Hương AI" (`assets/js/tour.js`) từng bị đúng lỗi này: tệp
  `assets/audio/<vi|en>/*.mp3` là do một công cụ tạo giọng sinh ra, nhưng
  commit thêm chúng vào lại ghi là "bản thu giọng thật" và bật cờ
  `CO_THU_AM = true` — khiến app phát giọng không phải giọng cô mà tưởng là
  thật. Đã tắt `CO_THU_AM` (về `false`) để tour quay lại dùng giọng trình
  duyệt, không giả vờ là giọng người, cho tới khi có bản ghi thật của cô.
  Bật `CO_THU_AM` lại thì phải chắc chắn tệp mp3 đúng là giọng cô, không
  phải giọng công cụ nào khác.
- Bài hát "Le ciel que tu n'as jamais" (`assets/audio/le-ciel-que-tu-nas-jamais.mp3`)
  được cô làm bằng Suno (công cụ tạo nhạc AI, gói Pro), không phải bản cô tự
  sáng tác. Trước 26/10/2026 giao diện ghi "nhạc do cô sáng tác" / "composed
  by", đã sửa. Đừng viết lại "sáng tác", "composed by" hay "nhạc của cô"; theo
  điều khoản Suno, người dùng gói trả phí có quyền dùng thương mại nhưng nói
  chung không được coi là chủ sở hữu bài hát. Ngày 03/12/2026 tác giả quyết định bỏ dòng
  «làm bằng công cụ tạo nhạc AI (Suno)» khỏi khối nhạc ở Trang chủ: khối chỉ còn tên bài và
  nút phát, không ghi gì về người làm. Quyết định ấy không đổi hai điều trên: không viết
  «sáng tác», và ai hỏi thì nói đúng là bài làm bằng Suno.
- Cổng ghi danh chỉ khoá cái nút tải, và từ khi thêm điều kiện email đuôi
  `.edu`/`.ac` (`email_hop_le` trong `assets/js/app.js`) cũng chỉ xét ĐÚNG
  DẠNG chữ, không xác minh ai đó có thật là sinh viên hay không — ai gõ một
  địa chỉ `...@gì-đó.edu.vn` giả vẫn qua được. Ngoại lệ duy nhất là hai email quản
  trị (`EMAIL_QUAN_TRI`, trùng bảng `ec1103_admins`), để giảng viên dùng địa chỉ cá nhân
  vẫn mở được học liệu; đổi quản trị viên thì sửa cả hai nơi. Repo đang công khai nên tệp
  trong `assets/slides/` và `videos/` ai biết đường dẫn vẫn lấy được. Đây là
  phép lịch sự, không phải hàng rào. Muốn khoá thật thì phải để repo riêng tư
  hoặc đưa tệp sang chỗ có xác thực — nói rõ điều đó, đừng để cô yên tâm nhầm.
- Nhắc/cản trở việc chụp màn hình (chặn chuột phải, ẩn nút tải trong thanh
  điều khiển video, khoá kéo-thả ảnh — xem `khung_xem()` trong `app.js` và
  khoá `xem.baove` trong `i18n.js`) không phải là chặn chụp màn hình thật.
  Trình duyệt không có API nào ngăn được Print Screen hay chụp bằng máy khác.
  Đừng bao giờ gọi đây là "khoá" hay "chặn" trong nội dung hiển thị — chỉ
  được gọi là "hạn chế"/"nhắc nhở".

---

## 2. Trước khi báo là xong

**Chạy bộ kiểm tra.** `python3 tests/kiem_tra.py` — phải đạt hết. Bộ này cũng
chạy tự động trên GitHub mỗi lần đẩy mã.

**Sửa giao diện thì phải nhìn.** Chụp màn hình xem lại ở **cả nền sáng lẫn nền
tối**, và ở **màn hẹp 390 px** — phần lớn sinh viên học bằng điện thoại. Nhiều
lỗi trong dự án này chỉ lộ ra khi nhìn: bản đồ tràn khỏi khối che mất cột trái,
bóng thoại đè lên đoạn mô tả, bóng thoại trùm xuống mặt nhân vật. Không lỗi nào
trong số đó làm chương trình báo sai.

**Sửa bản tiếng Việt thì dựng lại bản tiếng Anh — có HAI bản tiếng Anh khác
nhau, đừng lẫn:**

- `scripts/dich_slide_en.py` dịch ngay trên `slides/0N-*.pptx` (Chương 1–5),
  ra `.en.pptx` cạnh tệp gốc, để `xuat_slide.py` xuất tiếp thành ảnh ở
  `assets/slides/ch*-en/` cho trình xem trong ứng dụng dùng trực tiếp
  (`slide_bo_dung()` trong `app.js` tự chọn thư mục theo ngôn ngữ đang bật).
  Từ điển nằm ngay trong tệp (`CHUNG`), ghi chú giảng bài không dịch.
  **Đường này đã ngừng dùng cho trình xem trong ứng dụng**: từ khi slide
  Chương 1-5 hiển thị trong ứng dụng đổi sang ảnh dựng tay từ tài liệu ngoài
  (xem `data/slides-ch.js` bên dưới), `slides/0N-*.pptx` không còn là nguồn
  cho `assets/slides/ch*` hay `ch*-en` nữa. `dich_slide_en.py` vẫn chạy được
  (dịch đúng nội dung `slides/0N-*.pptx`) nhưng kết quả của nó không còn nơi
  nào dùng tới; đừng chạy lại `xuat_slide.py` với `ch1`..`ch5` để "khôi
  phục" bản tiếng Anh — xem cảnh báo ngay trong tệp đó.

  **Cả năm chương giờ đã có bản tiếng Anh, nhưng KHÔNG phải bản dịch của
  slide tiếng Việt** — `assets/slides/ch1-en`..`ch5-en` dựng từ tài liệu
  tiếng Anh riêng (chủ đề trùng nhưng nội dung/cấu trúc khác), khai ở
  `registerSlidesEn` trong `data/slides-ch.js`. Sửa slide tiếng Việt một
  chương KHÔNG tự động cập nhật bản tiếng Anh của chương đó và ngược lại —
  mỗi bộ ảnh độc lập hoàn toàn, phải sửa tay từng bên nếu cần khớp lại.

  `ch4-en` (15 trang) dựng từ một tài liệu duy nhất ("The Art of Business
  Negotiation") — không dính lỗi EC6000TX hay lỗi tạo sinh nào khi rà lại,
  khác với các tài liệu Chương 5 bên dưới.

  `ch5-en` dựng chủ yếu từ MỘT tài liệu ("The Blueprint for Professional
  Documentation", 14 trang, chia sẵn 3 trụ cột Thể thức / Văn bản hành
  chính / Văn bản thương mại) — 13 trang đầu giữ nguyên thứ tự, chèn thêm
  1 trang tình huống "20 máy tính" lấy từ một tài liệu tiếng Anh Chương 5
  thứ hai (tài liệu thứ hai còn lại bị bỏ vì trùng gần hết nội dung tài
  liệu thứ nhất, riêng trang "vòng đời giao dịch" của nó còn lỗi tạo sinh:
  một ô "Panetane (Nghiệm thu)" lặp lại nguyên văn ô "Hợp đồng" phía trước
  với nhãn vô nghĩa — không dùng trang đó), rồi mới tới trang chốt (đã vá
  lỗi ở khối "Resources": tài liệu bịa ra một mã học phần "EC6000TX" và gắn
  vào tên cô — mẫu lỗi lặp lại nhiều lần ở các tài liệu AI tạo cho dự án
  này, bất kỳ tài liệu nguồn mới nào cũng nên rà lại trước khi dựng ảnh).

  Ba bài thực hành cũng có bản tiếng Anh (`th1-en`, `th2-en`, `th3-en`),
  khai chung trong `data/slides-ch.js` chứ không phải `data/slides.js` (xem
  ghi chú ngay trong tệp) — lấy TỪ CHÍNH tài liệu dựng `ch5-en` (không phải
  bản dịch của slide tiếng Việt th1-th3), vì tài liệu đó vốn đã chia sẵn 3
  trụ cột khớp thẳng 3 bài: th1 lấy các trang Thể thức, th2 lấy các trang
  Văn bản hành chính, th3 lấy các trang Văn bản thương mại (kể cả trang
  chốt đã vá lỗi, vì trang đó nằm trong nhóm Thương mại). Do đó `ch5-en` và
  `th3-en` dùng chung một vài trang giống hệt nhau — không phải trùng lặp
  ngoài ý muốn, mà vì cùng một trụ cột vừa là một phần bài giảng vừa là
  toàn bộ nội dung một bài thực hành.
- `scripts/dich_deck_en.py` dịch trọn tám bộ (Chương 1–5 và ba bài thực hành)
  ra hẳn một bộ deck tiếng Anh riêng ở `slides-en/` và `practice-en/`, để phát
  hoặc mở bằng PowerPoint — không phải cho trình xem trong ứng dụng. Từ điển
  để riêng ở `scripts/tu_dien_en.py`; sửa chữ trên slide Việt xong thì chạy
  `python3 scripts/dich_deck_en.py` — nó kể ra chuỗi nào chưa có trong từ điển
  và từ chối ghi đè khi còn thiếu. Sửa chữ trong hình thì thêm cặp vào
  `DICH_HINH` của `make_figs.py` rồi chạy `--en`.

  Ghi chú giảng bài của bản này nằm ở từ điển riêng,
  `scripts/tu_dien_ghi_chu_en.py`, khóa là **trọn khối ghi chú của một slide**
  chứ không phải từng dòng. Sửa một dòng ghi chú tiếng Việt là khóa cũ trượt,
  `dich_deck_en.py` sẽ báo khối ấy chưa dịch — lúc đó chép khóa mới THẲNG TỪ
  tệp `.pptx`, đừng gõ lại: sai một dấu cách là trượt khóa mà không ai thấy.

Hai phép soát ấy là lưới, không phải chứng minh. Chúng đã để lọt "CENTIMET"
(chữ Việt không dấu), và có lần nhánh ghi bỏ qua hẳn việc tráo hình mà vẫn báo
đủ. **Vẫn phải dựng ra ảnh và nhìn.**

**Mã QR trên slide phải quét được thật.** Trang 15 bộ slide giới thiệu từng mang một mã QR
do công cụ tạo ảnh vẽ ra, nhìn giống mã QR nhưng quét không ra gì. Đã thay bằng mã thật trỏ
tới `https://comdraft.jemappellehuong.com/` (sinh bằng `segno`, mỗi ô đúng 4 điểm ảnh để không
bị nội suy làm nhoè). Thêm hay sửa mã QR thì giải mã thử bằng `cv2.QRCodeDetector` ở cỡ
1280 và 960 trước khi đưa lên; ảnh do công cụ tạo ra có hình mã QR thì coi như mã giả cho tới
khi quét được.

**Đổi tệp trong `assets/` thì nâng `PHIEN_BAN` trong `sw.js`.** Quên là máy sinh
viên vẫn dùng bản cũ trong bộ nhớ đệm, sửa xong cũng như không.

**Thêm khoá từ vựng thì thêm cả hai bảng.** `assets/js/i18n.js` có bảng `vi` và
bảng `en`; thiếu một bên là bộ kiểm tra báo đỏ.

**Chỗ nào không kiểm được thì nói là không kiểm được.** Chromium trong môi
trường làm việc không giải mã được H.264, nên tám video trong `videos/` chỉ chạy
thử được ở máy có trình duyệt thường. Báo "đã chạy thử" cho phần ấy là báo sai.

---

## 3. Đường đi trong repo

| Chỗ | Việc |
|---|---|
| `assets/js/app.js` | Toàn bộ ứng dụng, một tệp: điều hướng, trình xem, trắc nghiệm, hồ sơ, ghi danh |
| `assets/js/i18n.js` | Hai bảng từ vựng Việt – Anh |
| `assets/js/tour.js` | Tour "Hương AI"; bật cờ `CO_THU_AM` khi đã có bản thu |
| `assets/css/style.css` | Giao diện đất sét, biến màu, chế độ sáng tối |
| `data/lectures.js` | Danh mục học liệu từng chương |
| `data/lop.js` | Lịch dạy (TKB) và cách tính điểm hai lớp 261b, cùng sĩ số dùng để dựng lưới chỗ ngồi "Lớp học ảo" — **tự tay ghi** từ đề cương và lịch trình giảng dạy cô Hương cung cấp, không qua trình sinh. KHÔNG chứa tên sinh viên thật (chỉ số thứ tự) vì repo công khai trên GitHub — xem ghi chú đầu tệp. TKB tự ẩn khỏi ứng dụng sau buổi cuối cùng (23/01/2027) |
| `data/ch1..5.js` | Ngân hàng 200 câu trắc nghiệm |
| `data/slides.js` | Số trang mỗi bộ slide — **do máy sinh**, chỉ ba bài thực hành (`th1`-`th3`) |
| `data/slides-gt.js` | Số trang bộ slide "Giới thiệu chung học phần" — **tự tay ghi**, không qua `xuat_slide.py` vì không có nguồn `.pptx` (dựng từ ảnh PDF ngoài); gọi `registerSlides`/`registerSlidesEn` gộp thêm vào, không phải bộ nào trong ba bài trên |
| `data/slides-ch.js` | Số trang năm bộ slide Chương 1-5 (`ch1`-`ch5`), cả bản tiếng Anh của cả năm chương và ba bài thực hành (`registerSlidesEn`: `ch1`-`ch5`, `th1`-`th3`) — **tự tay ghi**, cùng lý do như `slides-gt.js`: ảnh dựng từ tài liệu ngoài do cô Hương chọn, không phải từ `slides/0N-*.pptx` hay `practice/*.pptx`. Các bản tiếng Anh này dựng từ tài liệu tiếng Anh riêng, không phải bản dịch — xem mục "Sửa bản tiếng Việt thì dựng lại bản tiếng Anh" |
| `tests/kiem_tra.py` | Bộ kiểm tra |
| `supabase/` | Mã máy chủ của bài kiểm tra có điểm và nhật ký mở học liệu: `migrations/` (năm bảng `ec1103_*`, bật RLS, không chính sách nào) và `functions/ec1103/index.ts`. Đây là bản lưu để đọc và triển khai lại; GitHub Pages không phục vụ thư mục này |

**Trong `scripts/` là các trình sinh. Sửa ở trình sinh rồi chạy lại, đừng sửa
tay tệp kết quả** — sửa tay thì lần chạy sau đè mất:

| Trình sinh | Sinh ra |
|---|---|
| `ve_ban_do.py` | `assets/img/viet-nam.svg` và bản nền tối |
| `xuat_slide.py` | `assets/slides/th1..th3` và `data/slides.js` — **không còn đụng đến `ch1`..`ch5`**, xem CLAUDE.md và ghi chú ngay trong tệp |
| `lam_phu_de.py` | `videos/*.vi.vtt` và `videos/*.en.vtt` |
| `lam_icon_ung_dung.py` | Bộ icon trong `assets/icons/` |
| `build_videos.py` | Tám video trong `videos/` |
| `remotion/src/scenes.ts` | Sơ đồ hoạt hình — mỗi video đúng một cảnh, do `build_videos.py` gọi |
| `dich_slide_en.py` | `.en.pptx` cạnh `slides/0N-*.pptx` — **không còn nơi nào dùng kết quả này**: trình xem trong ứng dụng đã đổi sang `data/slides-ch.js` (xem trên); bản tiếng Anh Chương 1-3 giờ dựng tay từ tài liệu tiếng Anh riêng, không qua tệp này nữa |
| `dich_deck_en.py` | Tám bộ slide tiếng Anh trọn vẹn trong `slides-en/` và `practice-en/`, để phát/mở bằng PowerPoint |
| `make_figs.py --en` | Bản tiếng Anh của hình minh họa |
| `build_decks.js` + `build_ch5_practice.js` | Nội dung gốc của tám deck |
| `apply_upgrade.py` (dùng `upgrade_decks.py`, `notes_data.py`) | Ghi chú giảng bài, slide phân cách, slide số liệu |
| `add_images.py` | Hình minh họa và ảnh nhân vật |
| `dung_video_bai_giang.py` | Video bài giảng theo từng mục đề cương (`videos/BAI GIANG *.mp4` và `.vi.vtt`): ghép các đoạn giọng do giảng viên gửi với ảnh slide; lời và trang slide của từng đoạn ghi ở `videos/kich_ban_bai_giang.json`. Các tệp giọng gốc không nằm trong repo. Chỉ có phụ đề tiếng Việt, hình 1280×720 |
| `noi_video_bai_giang.py` | Video trọn chương (`videos/BAI GIANG CHUONG N - TRON CHUONG.mp4`): nối thẳng các video từng mục, không mã hoá lại, gộp luôn phụ đề; in ra mốc bắt đầu của từng mục. Dựng lại một video mục thì phải nối lại video trọn chương |
| `dung_slide_bo_sung.py` | Trang bổ sung nối cuối bộ slide trong ứng dụng: `assets/slides/ch1/015..017.jpg`, `ch2/016..020.jpg` (phiếu tình huống, bảng kiểm, kịch bản mẫu mà video bài giảng nhắc tới). Chỉ bản tiếng Việt. Nối vào cuối, không chèn giữa, để `trangDau` trong `data/lop.js` và số trang trong `videos/kich_ban_bai_giang.json` không lệch; đổi số trang thì sửa `data/slides-ch.js` |
| `xuat_phieu_hoc_tap.py` | `docs/phieu-hoc-tap/*.docx` (bản sinh viên) từ `docs/PHIEU-HOC-TAP-CHUONG-*.md`. **Đáp án phiếu không đưa vào kho** (kho công khai): giảng viên giữ riêng, `--gv <thư mục ngoài kho>` xuất bản GV vào chính thư mục đó. Phiếu nhắc số trang slide bổ sung, sửa trang thì sửa cả phiếu |
| `dung_slide.py` | Tám bộ slide `.pptx` — chạy cả `build_decks.js`/`build_ch5_practice.js`, `apply_upgrade.py` rồi `add_images.py` theo đúng thứ tự |

Dựng lại slide thì gọi một lệnh:

```
python3 scripts/dung_slide.py         # dựng ra thư mục tạm rồi đối chiếu, không ghi đè
python3 scripts/dung_slide.py --ghi   # xem đối chiếu ưng rồi mới ghi đè
```

Luật này từng chỉ nằm trên giấy: `build_decks.js` chết ngay slide đầu vì thiếu
gói `pptxgenjs` và vì `design.js` trỏ vào `assets/logo_tron.png` không tồn tại,
`add_images.py` đọc thư mục `figs` trong khi repo tên là `figures`, và không có
bước nào đưa kết quả về tên trong `slides/` với `practice/`. Suốt thời gian ấy
tám bộ slide sửa được nhưng không dựng lại được. Đừng để hỏng lại: sửa trình
sinh xong thì chạy `dung_slide.py` không cờ, phải ra "khớp hoàn toàn".

Một lần đã trả giá cho luật này: `extend_ch4.py` lấy đầu vào chính là tệp nó ghi
đè, chạy lần thứ hai ra deck 53 slide thay vì 43.

`add_images.py` có một danh sách `KHONG_ANH_NHAN_VAT` — ba bài thực hành không
còn dùng ảnh nhân vật cô Hương (áo dài) ở slide bìa và slide "Hoạt động nhóm"
nữa, theo yêu cầu của cô (ảnh này do AI dựng người, không phải ảnh thật, dễ gây
hiểu lầm). Năm bộ Chương 1-5 không đụng tới, vẫn giữ ảnh nhân vật như cũ.

Có lần môi trường làm việc bị hỏng đúng lúc cần dựng lại sau khi sửa
`add_images.py`: LibreOffice (`soffice`) không chuyển được **bất kỳ** tệp nào
sang PDF (kể cả một `.pptx` trống mới tạo hay một tệp `.txt` thường), luôn báo
"source file could not be loaded" nhưng mã thoát vẫn là 0 — `dung_slide.py`
không phát hiện ra vì nó chỉ so khớp số slide/chữ/ghi chú, không so ảnh (đúng
như cảnh báo ở trên: **soát chữ không phải soát ảnh**). Khi đó `practice/*.pptx`
đã ghi đè đúng (không cần soffice), nhưng `assets/slides/th1..th3/001.jpg` và
`009.jpg` (hai trang có ảnh nhân vật) phải vá tay bằng cách lấp vùng ảnh cũ
bằng đúng màu nền của slide — làm trái luật "đừng sửa tay tệp kết quả" một lần,
có ghi lại ở đây để ai đó sau này thấy ảnh khớp mà `.pptx` cũng khớp thì đừng
ngạc nhiên. Hễ máy nào chạy được `soffice --convert-to pdf` thật thì nên chạy
lại `xuat_slide.py` một lần cho chắc — kết quả phải giống hệt bản đã vá tay,
nếu khác thì bản vá tay sai chỗ nào đó.

**Dựng lại 8 video có kèm sơ đồ hoạt hình:** chạy `cd remotion && npm install`
một lần (cài `remotion`/`@remotion/cli` — cần mạng, hoặc chép `node_modules` từ
máy đã cài); rồi `python3 scripts/build_videos.py` như cũ. `build_videos.py` cần
tệp giọng Piper ở `../video1/vi_VN-vais1000-medium.onnx` (ngoài repo, không kèm
theo) và tự gọi `npx remotion render` cho từng cảnh. Máy không có mạng ra ngoài
để Remotion tự tải trình duyệt riêng thì đặt biến môi trường
`REMOTION_BROWSER_EXECUTABLE` trỏ tới một bản Chromium/Chrome sẵn có. Đổi sơ đồ
thì sửa `remotion/src/scenes.ts` (dữ liệu) hoặc `remotion/src/Scene.tsx` (cách
vẽ) rồi chạy lại `build_videos.py` — đừng sửa tay video kết quả.

---

## 4. Cách viết mã trong dự án này

Tên hàm, tên biến và chú thích viết bằng **tiếng Việt** — đây là học liệu của
một giảng viên người Việt, người đọc mã sau này cũng vậy.

Chú thích trả lời **vì sao**, không kể lại việc mã đang làm. So sánh:

```js
// Không: kể lại điều đọc mã cũng thấy
// đặt chiều cao ảnh là 252px

// Có: nói lý do, để người sau không sửa hỏng
// Ảnh nhân vật cao gấp ba lần bề ngang, nên phải khống chế theo CHIỀU CAO;
// đặt theo chiều rộng sẽ kéo cả khối chào cao vống lên.
```

Chỗ nào từng sai thì ghi lại cái sai ấy ngay tại chỗ, đừng để người sau vấp lại.

## Màn «Video» (video bài giảng là một nội dung riêng)

Từ 03/12/2026 video bài giảng có mục điều hướng riêng (`data-trang="vd"`, `ve_video_bg()` trong
`assets/js/app.js`); trang từng chương chỉ còn một dòng dẫn sang. Thêm video mới thì:

- khai trong `data/lectures.js` kèm `giay` (thời lượng đo bằng `ffmpeg -i`, không ước lượng) và
  `bia` (một khung hình 480×270 cắt từ chính video, đặt ở `assets/video-bia/`);
- chương chưa có video thì màn này tự ghi «chưa có», đừng thêm thẻ giữ chỗ;
- dấu «đã xem» và chỗ đang xem dở (`luu.video_xem`, `luu.video_cho`) chỉ nằm trong máy người
  học. Lượt MỞ video thì vẫn gửi về máy chủ như cũ (mục 1); đừng gửi thêm tiến độ xem khi chưa
  sửa chính sách quyền riêng tư.
