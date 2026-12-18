"""Dựng các trang slide BỔ SUNG nối vào cuối bộ Chương 1 và Chương 2 (ảnh 1280×720).

Vì sao có tệp này: slide Chương 1-5 là ảnh dựng từ tài liệu ngoài, không có .pptx gốc
(xem data/slides-ch.js), nên không sửa được trang cũ. Những nội dung còn thiếu — phiếu tình
huống mà video 1.4, 1.5 bảo sinh viên «nhận phiếu» nhưng chưa có ở đâu, bảng kiểm bốn cửa ải,
phiếu chấm thuyết trình, phễu câu hỏi, kịch bản gọi điện mẫu, hướng dẫn thực hành Chương 2 —
được vẽ thành trang mới và NỐI VÀO CUỐI bộ, không chèn giữa: chèn giữa sẽ làm lệch số trang mà
data/lop.js (trangDau) và videos/kich_ban_bai_giang.json đang trỏ tới.

Nội dung các trang khớp với docs/PHIEU-HOC-TAP-CHUONG-1.md và -2.md; sửa một bên thì sửa bên kia.
Chỉ có bản tiếng Việt: bộ tiếng Anh (ch1-en, ch2-en) dựng từ tài liệu khác, số trang khác.

Cách gọi:  python3 scripts/dung_slide_bo_sung.py
Ghi đè assets/slides/ch1/015..017.jpg và ch2/016..020.jpg. Đổi số trang thì sửa cả
registerSlides trong data/slides-ch.js và nâng PHIEN_BAN trong sw.js.
© Đỗ Thùy Hương, 2026."""
import os
from playwright.sync_api import sync_playwright

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Bảng màu lấy theo ảnh slide sẵn có: Chương 1 nền xám kem, tiêu đề nâu sẫm nét thường;
# Chương 2 nền be, tiêu đề đỏ đất nét đậm. Giữ đúng hai giọng ấy để trang bổ sung không «lạc bộ».
NEN = {'ch1': '#eeeae5', 'ch2': '#f7ebdc'}
TIEU_DE = {'ch1': 'color:#33261f;font-weight:500', 'ch2': 'color:#a5473a;font-weight:800'}

CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{width:1280px;height:720px;font-family:Inter,'DejaVu Sans',sans-serif;color:#3b2a22;
  background:var(--nen);position:relative;overflow:hidden;
  display:flex;flex-direction:column;padding-bottom:88px}
h1{font-size:44px;line-height:1.12;letter-spacing:-.5px;margin:34px 230px 0 56px}
.phu{font-size:21px;margin:8px 56px 0;color:#6b5448}
.the{position:absolute;right:30px;top:26px;font-size:13px;font-weight:600;letter-spacing:.4px;
  padding:5px 12px;border-radius:20px;background:#fff8;color:#8a6d5f}
.khoi{border-radius:24px;padding:18px 22px;font-size:20px;line-height:1.4;
  box-shadow:0 8px 16px rgba(120,70,40,.16),inset 0 3px 0 rgba(255,255,255,.55),inset 0 -5px 0 rgba(0,0,0,.07)}
.dao{background:#f6c9ad}.xanh{background:#a9cfc7}.dat{background:#d0846a;color:#fff}
.kem{background:#f3e6d6}.trang{background:#fbf7f2}.do{background:#a5473a;color:#fff}
.khoi b{display:block;font-size:22px;margin-bottom:6px}
.luoi{display:grid;gap:18px;margin:22px 56px 0;flex:1 1 auto;align-content:stretch}
.chan{position:absolute;left:56px;right:56px;bottom:26px;border-radius:30px;padding:11px 22px;
  font-size:20px;text-align:center}
table{border-collapse:separate;border-spacing:0 9px;width:100%;font-size:20px}
td,th{padding:8px 12px;text-align:left;vertical-align:top}
th{font-size:17px;color:#6b5448}
tr.h td{background:#fbf7f2}tr.h td:first-child{border-radius:14px 0 0 14px;font-weight:700}
tr.h td:last-child{border-radius:0 14px 14px 0}
.so{display:inline-block;width:34px;height:34px;border-radius:50%;text-align:center;line-height:34px;
  font-weight:800;margin-right:10px;background:#fff9;color:#a5473a}
.mail{font-family:'JetBrains Mono',monospace;font-size:18px;line-height:1.5;white-space:pre-wrap}
.gach{text-decoration:line-through;opacity:.75}
"""

def trang(bo, tieu_de, than, phu=''):
    phu_html = f'<div class="phu">{phu}</div>' if phu else ''
    return (f'<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><style>{CSS}'
            f':root{{--nen:{NEN[bo]}}}h1{{{TIEU_DE[bo]}}}</style></head><body>'
            f'<div class="the">{"CHƯƠNG 1" if bo == "ch1" else "CHƯƠNG 2"} · THỰC HÀNH</div>'
            f'<h1>{tieu_de}</h1>{phu_html}{than}</body></html>')

TRANG = []

# ---------- Chương 1 ----------
TRANG.append(('ch1', 15, trang('ch1', 'Tình huống: Email giao việc bị hiểu sai', '''
<div class="luoi" style="grid-template-columns:1.05fr 1fr">
 <div class="khoi trang"><div class="mail"><b style="font-family:Inter">Gửi lúc 22:47 tối thứ Sáu · nhóm 5 người</b>Tiêu đề: FW: FW: Re: họp
Đính kèm: so-lieu-thang-10.xlsx

Các em chuẩn bị số liệu cho buổi họp
với khách tuần sau nhé. Gửi chị sớm.
Thanks.</div>
 <div style="margin-top:12px;font-size:20px;line-height:1.45"><b style="display:inline">Chị thật sự cần:</b> bảng công nợ khách hàng
 Phú Thịnh, trước 12g thứ Hai (họp 8g thứ Ba).</div></div>
 <div style="display:grid;gap:12px;font-size:19px">
  <div class="khoi dao" style="padding:12px 20px;font-size:19px">Minh làm <b style="display:inline">doanh số quý</b>, gửi 17g thứ Hai — đang bực nên không hỏi lại.</div>
  <div class="khoi xanh" style="padding:12px 20px;font-size:19px">Thảo thấy tệp tháng 10, tưởng chỉ cần <b style="display:inline">cập nhật tệp ấy</b>.</div>
  <div class="khoi kem" style="padding:12px 20px;font-size:19px">Hùng nghỉ phép, email lẫn giữa 120 thư.</div>
  <div class="khoi dao" style="padding:12px 20px;font-size:19px">Vy hiểu, nhưng nghĩ «chắc Minh làm rồi».</div>
  <div class="khoi dat" style="padding:12px 20px;font-size:19px">Thứ Ba: chị vào họp <b style="display:inline">không có</b> bảng công nợ.</div>
 </div>
</div>
<div class="chan kem"><b>Nhiệm vụ:</b> xếp nguyên nhân vào 4 ô — Người gửi · Người nhận · Thông điệp &amp; kênh · Môi trường — rồi viết lại email.</div>
''', 'Phiếu tình huống của video 1.4 — Phiếu học tập Chương 1, Nhiệm vụ 1')))

TRANG.append(('ch1', 16, trang('ch1', 'Khắc phục nhiễu: 5 thói quen chuyên nghiệp', '''
<div class="luoi" style="grid-template-columns:repeat(5,1fr);gap:14px;margin-top:34px">
 <div class="khoi dao"><span class="so">1</span><b>Chốt mục đích</b>Trước khi nói hay viết: sau lần này, người kia cần <i>biết</i> gì, <i>làm</i> gì?</div>
 <div class="khoi xanh"><span class="so">2</span><b>Viết đủ ý</b>Việc gì · Ai làm · Hạn khi nào · Nộp dạng gì · Vì sao cần.</div>
 <div class="khoi dat"><span class="so">3</span><b>Chọn đúng kênh</b>Cần chắc → viết. Nhạy cảm → gặp riêng. Gấp → gọi rồi gửi lại bằng chữ.</div>
 <div class="khoi kem"><span class="so">4</span><b>Khép vòng phản hồi</b>Người gửi xin xác nhận; người nhận hỏi lại: «Ý chị là…, đúng không ạ?»</div>
 <div class="khoi dao"><span class="so">5</span><b>Chọn thời điểm</b>Không giao việc lúc khuya, cuối tuần; không trả lời khi đang bực.</div>
</div>
<div class="luoi" style="grid-template-columns:1fr 1fr;margin-top:26px;flex:0 0 auto">
 <div class="khoi trang"><b>Nhiễu ở khâu nào → thói quen nào</b>Mã hoá → 1, 2 · Kênh → 3 · Giải mã, phản hồi → 4 · Môi trường, cảm xúc → 5</div>
 <div class="khoi trang"><b>Câu hỏi đóng chặn cả chuỗi sự cố</b>«Dạ chị cần số liệu nào, gửi trước mấy giờ thứ Hai ạ?»</div>
</div>
<div class="chan kem">Hỏng ở yếu tố nào thì sửa đúng yếu tố ấy (slide «Nhận diện Nhiễu»).</div>
''', 'Từ «Cỗ máy giao tiếp» và «Nhận diện Nhiễu» đến việc cần làm ngay')))

TRANG.append(('ch1', 17, trang('ch1', 'Viết lại tin nhắn cộc lốc theo 5 nguyên tắc', '''
<div class="luoi" style="grid-template-columns:1fr 1.5fr;align-items:stretch">
 <div class="khoi dat" style="display:flex;flex-direction:column;justify-content:center">
   <b>Trước</b><span style="font-size:30px;font-weight:700">«Hàng chưa có. Chờ đi.»</span>
   <span style="margin-top:10px">Trả lời khách hỏi hàng trên Zalo</span></div>
 <div class="khoi xanh"><b>Sau</b>Dạ em chào anh ạ. Mẫu anh hỏi đang tạm hết, bên em dự kiến có hàng lại vào thứ Năm.
 Em giữ trước cho anh một cái và nhắn anh ngay khi hàng về nhé. Nếu anh cần gấp, em gửi ảnh
 một mẫu tương tự cùng giá để anh xem thử ạ.</div>
</div>
<table style="margin:18px 56px 0;width:auto">
<tr class="h"><td style="width:230px">Tôn trọng</td><td style="width:880px">Chào, xưng hô đúng vai vế; không ra lệnh</td></tr>
<tr class="h"><td>Thiện chí – hợp tác</td><td>Đưa giải pháp hoặc lựa chọn, không chỉ nói «không»</td></tr>
<tr class="h"><td>Lắng nghe trước</td><td>Trả lời đúng điều khách hỏi và điều khách lo (cần hàng khi nào?)</td></tr>
<tr class="h"><td>Phù hợp ngữ cảnh</td><td>Đúng kênh, đúng giờ; ngắn gọn — không quá năm câu</td></tr>
<tr class="h"><td>Giữ chữ tín</td><td>Chỉ hứa mốc mình làm được: «nhắn anh ngay khi hàng về»</td></tr>
</table>
''', 'Mẫu cho Nhiệm vụ 3 — mỗi nhóm nhận một tin nhắn khác trong Phiếu học tập Chương 1')))

# ---------- Chương 2 ----------
TRANG.append(('ch2', 16, trang('ch2', 'Tự giới thiệu 20 giây &amp; bảng kiểm 4 cửa ải', '''
<div class="luoi" style="grid-template-columns:1fr 1fr 1fr;gap:14px">
 <div class="khoi dao"><span class="so">1</span><b>Chào · Tên · Đơn vị</b>«Em chào chị Mai ạ. Em là Nam, nhân viên kinh doanh bên An Phát.»</div>
 <div class="khoi kem"><span class="so">2</span><b>Một điều về người nghe</b>«Em biết phòng Hành chính bên chị đang chuẩn bị mua sắm đầu năm…»</div>
 <div class="khoi xanh"><span class="so">3</span><b>Đề nghị nhỏ</b>«…nếu chị tiện, tuần sau em xin mười lăm phút gửi chị bảng so sánh ạ.»</div>
</div>
<table style="margin:14px 56px 0;width:auto">
<tr><th style="width:230px">Cửa ải</th><th style="width:640px">Người quan sát nhìn gì</th><th style="width:220px">Điểm 0 – 1 – 2</th></tr>
<tr class="h"><td>20 giây</td><td>Vào thẳng lời chào, không lúng túng, không xin lỗi vu vơ</td><td>☐ ☐ ☐</td></tr>
<tr class="h"><td>20 bước chân</td><td>Thẳng lưng, bước vừa phải, không cúi nhìn điện thoại</td><td>☐ ☐ ☐</td></tr>
<tr class="h"><td>20 centimet</td><td>Nhìn vào mắt, cười khi chào, nét mặt mở</td><td>☐ ☐ ☐</td></tr>
<tr class="h"><td>20 từ đầu</td><td>Xưng hô đúng, nói rõ tên và đơn vị, không ậm ừ</td><td>☐ ☐ ☐</td></tr>
<tr class="h"><td>Bắt tay · danh thiếp</td><td>Chờ người trên đưa tay; 2–3 giây · hai tay, mặt chữ về người nhận, đọc rồi cất</td><td>☐ ☐ ☐</td></tr>
</table>
''', 'Dùng cho đóng vai ở video 2.1 — Phiếu học tập Chương 2, Phần 1')))

TRANG.append(('ch2', 17, trang('ch2', 'Phiếu chấm thuyết trình 3 phút', '''
<div class="luoi" style="grid-template-columns:repeat(5,1fr);gap:14px;margin-top:30px">
 <div class="khoi do"><span class="so">1</span><b>Mở đầu</b>Giành chú ý bằng câu hỏi, con số hay chuyện ngắn; nêu lộ trình.</div>
 <div class="khoi dat"><span class="so">2</span><b>Thân bài</b>Tối đa 3 ý; mỗi ý: luận điểm → dẫn chứng → ví dụ.</div>
 <div class="khoi dao"><span class="so">3</span><b>Kết luận</b>Tóm 3 ý, một thông điệp, một lời kêu gọi hành động.</div>
 <div class="khoi kem"><span class="so">4</span><b>Cơ thể</b>Đứng vững, mở vai, mắt luân phiên, tay tự nhiên.</div>
 <div class="khoi xanh"><span class="so">5</span><b>Giọng · giờ</b>Rõ, có khoảng lặng; đúng 3 phút ± 15 giây.</div>
</div>
<div class="luoi" style="grid-template-columns:1fr 1fr 1fr;margin-top:24px;flex:0 0 auto">
 <div class="khoi trang"><b>Thang điểm</b>0 = chưa có · 1 = có nhưng chưa rõ · 2 = rõ, thuyết phục. Tổng 10.</div>
 <div class="khoi trang"><b>Góp ý 1 + 1</b>Một điều nên giữ, một điều nên sửa — nói về hành vi, không nói về con người.</div>
 <div class="khoi trang"><b>Lượt hai</b>Nhóm đã trình bày nói lại phần mở đầu theo góp ý.</div>
</div>
<div class="chan kem">Không slide: người nghe nhìn bạn, không nhìn màn hình .</div>
''', 'Hai nhóm chấm một nhóm — Phiếu học tập Chương 2, Phần 2')))

TRANG.append(('ch2', 18, trang('ch2', 'Phễu câu hỏi &amp; 4 rào cản lắng nghe', '''
<div class="luoi" style="grid-template-columns:1.25fr 1fr;align-items:start">
 <div style="display:grid;gap:12px;justify-items:center">
  <div class="khoi dao" style="width:100%"><b>MỞ — rộng: khám phá</b>«Điều gì khiến chị quan tâm nhất khi chọn máy in?»</div>
  <div class="khoi dat" style="width:82%"><b>THĂM DÒ — sâu: làm rõ</b>«Chị nói "hay kẹt giấy", cụ thể là mỗi tuần mấy lần ạ?»</div>
  <div class="khoi do" style="width:64%"><b>ĐÓNG — hẹp: chốt</b>«Vậy em gửi báo giá trước thứ Năm, đúng không chị?»</div>
 </div>
 <div style="display:grid;gap:12px">
  <div class="khoi trang"><b>1. Lo nghĩ câu trả lời</b>Đang nghe mà đã soạn câu đáp → tụt xuống nghe chọn lọc.</div>
  <div class="khoi trang"><b>2. Định kiến</b>«Khách này khó tính» → chỉ nghe điều khớp với định kiến.</div>
  <div class="khoi trang"><b>3. Cảm xúc</b>Bị phê bình là phòng thủ, bỏ lỡ ý chính.</div>
  <div class="khoi trang"><b>4. Nhiễu xung quanh</b>Điện thoại, tiếng ồn, làm việc khác khi nghe.</div>
 </div>
</div>
<div class="chan kem">Đi từ rộng đến hẹp · mỗi lần một câu · hỏi xong im lặng chờ.</div>
''', 'Nối ba loại câu hỏi thành một trình tự — Phiếu học tập Chương 2, Phần 3')))

TRANG.append(('ch2', 19, trang('ch2', 'Kịch bản mẫu: gọi hẹn gặp &amp; xử lý giao trễ', '''
<div class="luoi" style="grid-template-columns:1fr 1fr">
 <div class="khoi dao"><b>Gọi lạnh hẹn gặp</b>
  ① «Em chào anh Phong ạ. Em là Nam, bên An Phát, chuyên thiết bị văn phòng.<br>
  ② Anh có tiện nghe máy hai phút không ạ?»<br>
  ③ «Bên em đang có chương trình cho dùng thử máy in một tuần, không mất phí. Em xin 30 phút gặp anh — sáng thứ Năm
  lúc 9 giờ có tiện cho anh không ạ?» … «Em xin nhắc lại: 9 giờ sáng thứ Năm, tại văn phòng anh.»<br>
  ④ «Cảm ơn anh, em chào anh ạ.» — <i>chờ anh gác máy.</i></div>
 <div class="khoi xanh"><b>Khách gọi phàn nàn giao trễ</b>
  ① Nghe hết, không cắt ngang, không cãi.<br>
  ② «Em rất xin lỗi anh vì đơn hàng trễ hai ngày. Anh cho em xin mã đơn ạ.»<br>
  ③ Phương án cụ thể: «Em sắp xếp giao trước 10 giờ sáng mai và miễn phí vận chuyển đơn này.»<br>
  ④ Tóm lại và hẹn mốc: «Giao trước 10 giờ mai; 9 giờ em gọi báo xe đang tới. Như vậy được không ạ?»</div>
</div>
<div class="luoi" style="grid-template-columns:1fr;margin-top:16px;flex:0 0 auto">
 <div class="khoi trang" style="font-size:19px"><b>Ghi lời nhắn khi người cần gặp đi vắng</b>Gửi ai · Ai gọi, đơn vị · Số liên lạc (đọc lại từng số) · Nội dung · Thời hạn / cần làm gì · Người nhận máy, giờ nhận</div>
</div>
''', 'Hai tình huống của bài thực chiến — Phiếu học tập Chương 2, Phần 4 – 5')))

TRANG.append(('ch2', 20, trang('ch2', 'Hướng dẫn thực hành Chương 2: 4 trạm', '''
<div class="luoi" style="grid-template-columns:repeat(4,1fr);gap:16px;margin-top:30px">
 <div class="khoi kem"><span class="so">1</span><b>Xem · 5 phút</b>Xem lại «Kịch bản 4 bước», «Thực chiến» và «Kịch bản mẫu». Nhận vai: nhóm Thuyết trình hoặc nhóm Điện thoại.</div>
 <div class="khoi dao"><span class="so">2</span><b>Chuẩn bị · 25 phút</b>Thuyết trình: sửa trang A4 theo góp ý. Điện thoại: viết kịch bản 4 bước và thẻ vai khách.</div>
 <div class="khoi dat"><span class="so">3</span><b>Trình diễn · 3 phút</b>Trước lớp. Nhóm Điện thoại ngồi quay lưng, không nhìn nhau.</div>
 <div class="khoi xanh"><span class="so">4</span><b>Chấm · 5 phút</b>Hai nhóm khác chấm: «Phiếu chấm thuyết trình 3 phút» hoặc bảng kiểm 4 bước gọi điện.</div>
</div>
<div class="luoi" style="grid-template-columns:1fr 1fr;margin-top:24px;flex:0 0 auto">
 <div class="khoi trang"><b>Bảng kiểm gọi điện (0 – 1 – 2)</b>Chuẩn bị · Mở đầu xin phép thời gian · Tóm tắt lại thỏa thuận · Để khách gác máy trước · Giọng tươi, rõ · (giao trễ) xin lỗi + phương án + mốc gọi lại</div>
 <div class="khoi trang"><b>Sau trình diễn</b>Mỗi nhóm viết <b style="display:inline">3 điều sẽ làm tốt hơn</b> nếu được làm lại, nộp cùng Phiếu học tập.</div>
</div>
''', 'Tóm tắt slide «Thực chiến: Nhiệm vụ kép» — chi tiết ở Phiếu học tập Chương 2, Phần 5')))


def dung():
    with sync_playwright() as p:
        # Máy làm việc có sẵn Chromium ở /opt/pw-browsers; đặt CHROME_PATH để dùng bản khác.
        chrome = os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium')
        tr = p.chromium.launch(executable_path=chrome if os.path.exists(chrome) else None)
        trg = tr.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        for bo, so, html in TRANG:
            trg.set_content(html)
            trg.wait_for_timeout(150)
            ra = os.path.join(GOC, 'assets', 'slides', bo, f'{so:03d}.jpg')
            trg.screenshot(path=ra, type='jpeg', quality=90)
            print(ra)
        tr.close()


if __name__ == '__main__':
    dung()
