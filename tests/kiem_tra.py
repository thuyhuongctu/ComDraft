# -*- coding: utf-8 -*-
"""Bộ kiểm tra tự động cho ComDraft.

Chạy:
    python3 tests/kiem_tra.py

Tự dựng một máy chủ tĩnh trên cổng 8899, mở trang bằng Chromium rồi kiểm
từng tính chất một. Có phép nào hỏng thì thoát với mã khác 0, nhờ vậy
GitHub Actions chặn được bản đẩy làm vỡ ứng dụng.

Những phép này trước đây nằm rải rác ở máy làm việc và mất theo mỗi phiên;
đưa vào repo thì lần sau sửa gì cũng chạy lại được.

© Đỗ Thùy Hương, 2026.
"""
import json
import os
import re
import subprocess
import sys
import time

GOC_REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONG = 8899
DIA_CHI = "http://127.0.0.1:%d/" % CONG
# Máy chủ của học phần (Edge Function ec1103) — nơi DUY NHẤT ứng dụng được gửi dữ liệu ra ngoài.
MAY_CHU = "https://zkjgtvmwgrejmwapirwe.supabase.co/functions/v1/ec1103"

ket_qua = []


def ghi(ten, dat, chu_thich=""):
    ket_qua.append((ten, dat, chu_thich))
    print("  %s  %-52s %s" % ("✓" if dat else "✗", ten, chu_thich))


# ------------------------------------------------------- kiểm tra không cần trình duyệt
def kiem_song_ngu():
    """Hai bảng từ vựng phải có đúng cùng một bộ khoá."""
    s = open(os.path.join(GOC_REPO, "assets/js/i18n.js"), encoding="utf-8").read()
    tach = s.split("    en: {")
    lay = lambda x: set(re.findall(r"'([a-z]+\.[a-zA-Z0-9._-]+)':", x))
    vi, en = lay(tach[0]), lay(tach[1])
    ghi("Từ vựng Việt và Anh khớp khoá", vi == en,
        "%d khoá" % len(vi) if vi == en else "lệch: %s" % sorted(vi ^ en)[:5])


def kiem_phu_de():
    """Chữ trong phụ đề (cả tiếng Việt và bản dịch tiếng Anh) phải đúng nguyên
    văn kịch bản thuyết minh."""
    kb = json.load(open(os.path.join(GOC_REPO, "videos/kich_ban_video.json"), encoding="utf-8"))
    lech = []
    for ten, muc in kb.items():
        for duoi, khoa in ((".vi.vtt", "loi_doc"), (".en.vtt", "loi_doc_en")):
            p = os.path.join(GOC_REPO, "videos", ten + duoi)
            if not os.path.exists(p):
                lech.append(ten + duoi + " (thiếu tệp)")
                continue
            khung = re.findall(r"\n\d{2}:\d{2}:[\d.]+ --> \d{2}:\d{2}:[\d.]+\n(.+)",
                               open(p, encoding="utf-8").read())
            goc = " ".join(" ".join(m[khoa].split()) for m in muc)
            if goc != " ".join(khung):
                lech.append(ten + duoi)
    ghi("Phụ đề khớp nguyên văn kịch bản", not lech,
        "%d video × 2 ngôn ngữ" % len(kb) if not lech else "lệch: %s" % lech)


def kiem_so_slide():
    """Số ảnh slide thật phải đúng bằng con số ghi trong data/slides.js
    (cả bản tiếng Việt registerSlides và bản tiếng Anh registerSlidesEn),
    trong data/slides-gt.js — bộ "Giới thiệu chung học phần" — và trong
    data/slides-ch.js — năm bộ Chương 1-5; cả hai đều ghi tay, không qua
    xuat_slide.py, nhưng vẫn phải khớp ảnh thật như ba bài thực hành."""
    khai, khai_en = {}, {}
    for tep in ("data/slides.js", "data/slides-gt.js", "data/slides-ch.js"):
        s = open(os.path.join(GOC_REPO, tep), encoding="utf-8").read()
        khai.update(json.loads(re.search(r"registerSlides\((\{.*?\})\)", s, re.S).group(1)))
        m_en = re.search(r"registerSlidesEn\((\{.*?\})\)", s, re.S)
        if m_en:
            khai_en.update(json.loads(m_en.group(1)))
    lech = []
    tong = 0
    for bo, n in khai.items():
        tm = os.path.join(GOC_REPO, "assets/slides", bo)
        that = len([f for f in os.listdir(tm) if f.endswith(".jpg")]) if os.path.isdir(tm) else 0
        if that != n:
            lech.append("%s khai %d có %d" % (bo, n, that))
        tong += n
    for bo, n in khai_en.items():
        tm = os.path.join(GOC_REPO, "assets/slides", bo + "-en")
        that = len([f for f in os.listdir(tm) if f.endswith(".jpg")]) if os.path.isdir(tm) else 0
        if that != n:
            lech.append("%s-en khai %d có %d" % (bo, n, that))
        tong += n
    ghi("Số ảnh slide đúng như khai báo", not lech,
        "%d trang" % tong if not lech else str(lech))


# ------------------------------------------------------- kiểm tra trên trình duyệt
# Tên các cơ sở đào tạo. Giấy do trình duyệt sinh ra với cái tên người học tự
# gõ thì không xác thực được gì, nên không được mang tên trường nào.
TEN_TRUONG = ["Vĩnh Long", "Cần Thơ", "Sư phạm Kỹ thuật", "Công nghệ Kỹ thuật",
              "VLUTE", "Trường Đại học", "University", "Khoa "]
# Những chữ chỉ được xuất hiện trong câu phủ nhận, không được ở chỗ nào khác.
CHU_VAN_BANG = ["chứng chỉ", "văn bằng", "certificate", "diploma"]


def kiem_chan_trang(p):
    """Chân trang phải còn tên tác giả và DOI — điều khoản 3b của LICENSE
    dựa vào đó, và đây là dấu duy nhất đi theo học liệu khi bị sao chép."""
    chu = p.locator("footer .chu-thich").inner_text()
    thieu = [s for s in ("Đỗ Thùy Hương", "0000-0002-7711-2487",
                         "10.5281/zenodo") if s not in chu]
    ghi("Chân trang còn tên tác giả, ORCID và DOI", not thieu,
        "" if not thieu else "thiếu: %s" % thieu)
    kho = [a.get_attribute("href") for a in p.locator("footer .chu-thich a").all()]
    thieu = [s for s in ("play.google.com/store/apps/details?id=io.github.thuyhuongctu.comdraft",
                         "apps.microsoft.com/detail/9PMVF1TWN4G9") if not any(s in h for h in kho)]
    ghi("Chân trang có nút tải Google Play và Microsoft Store", not thieu,
        "" if not thieu else "thiếu: %s" % thieu)


def kiem_giay(p):
    """Giấy ghi nhận không được tự nhận là chứng chỉ, không mang tên trường."""
    cac_chu = p.evaluate("() => window.__chu_giay || []")
    gop = " ".join(cac_chu)
    luu_y = p.evaluate("() => window.I18n.t('giay.luuy')")

    # Câu phủ nhận bị ngắt dòng theo bề ngang nên phải ghép lại rồi mới so.
    co_luu_y = " ".join(luu_y.split()) in " ".join(gop.split())
    # Bỏ câu phủ nhận ra rồi mới soi: chính nó có chữ "chứng chỉ", "văn bằng".
    con_lai = " ".join(gop.split()).replace(" ".join(luu_y.split()), " ")
    tu_nhan = [s for s in CHU_VAN_BANG if s.lower() in con_lai.lower()]
    ten_truong = [s for s in TEN_TRUONG if s.lower() in gop.lower()]

    dat = co_luu_y and not tu_nhan and not ten_truong
    vi_sao = []
    if not co_luu_y:
        vi_sao.append("thiếu câu phủ nhận")
    if tu_nhan:
        vi_sao.append("tự nhận là %s" % tu_nhan)
    if ten_truong:
        vi_sao.append("có tên trường %s" % ten_truong)
    ghi("Giấy ghi nhận không tự nhận là chứng chỉ", dat,
        "%d dòng chữ" % len(cac_chu) if dat else "; ".join(vi_sao))


def kiem_tren_trinh_duyet(pw):
    from playwright.sync_api import Error as LoiPW  # noqa: F401

    # Máy làm việc có sẵn Chromium ở đường dẫn riêng; trên GitHub Actions thì
    # để trống để Playwright dùng bản nó vừa cài.
    chrome = os.environ.get("CHROME_PATH", "/opt/pw-browsers/chromium-1194/chrome-linux/chrome")
    b = pw.chromium.launch(executable_path=chrome if chrome and os.path.exists(chrome) else None)
    loi_js, ra_ngoai, tai_ve = [], [], []

    c = b.new_context(viewport={"width": 1300, "height": 1000}, accept_downloads=True)
    p = c.new_page()
    p.on("pageerror", lambda e: loi_js.append(str(e)))
    p.on("console", lambda m: loi_js.append(m.text) if m.type == "error" else None)
    p.on("request", lambda r: ra_ngoai.append(r.url)
         if "127.0.0.1" not in r.url and not r.url.startswith(MAY_CHU) else None)
    # Máy chủ của học phần được GIẢ LẬP trong lúc kiểm: không phép thử nào được ghi
    # vào cơ sở dữ liệu thật (nhật ký, lượt làm bài của một «sinh viên» không có thật).
    gui_len = []
    trang_thai_gia = {"mo": False, "luot": None}

    def may_chu_gia(route):
        rq = route.request
        if rq.method == "OPTIONS":
            route.fulfill(status=200, headers={"Access-Control-Allow-Origin": "*",
                                               "Access-Control-Allow-Headers": "content-type"}, body="ok")
            return
        b_ = json.loads(rq.post_data or "{}")
        gui_len.append(b_)
        chung = {"bay_gio": time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime()),
                 "dang_mo": trang_thai_gia["mo"], "so_cau": 40, "phut": 30,
                 "chuong": ["ch1", "ch2", "ch3"], "tieu_de": "KT1", "da_lam": 0, "toi_da": 1}
        v_ = b_.get("viec")
        if v_ == "tai_lieu":
            tra_ = {"ok": True}
        elif b_.get("mssv") != "23001234":
            tra_ = {"ok": False, "ly_do": "khong_co_trong_lop"}
        elif v_ == "trang_thai":
            tra_ = dict(chung, ok=True, dang_lam=None, ket_qua=trang_thai_gia["luot"], het_gio_chua_nop=False)
        elif v_ == "bat_dau" and b_.get("ma_phong", "").lower() != "sen-12":
            tra_ = dict(chung, ok=False, ly_do="sai_ma_phong")
        elif v_ == "bat_dau":
            han = time.strftime("%Y-%m-%dT%H:%M:%S.000Z", time.gmtime(time.time() + 1800))
            tra_ = dict(chung, ok=True, token="t-1", seed=12345, han=han, tiep_tuc=False)
        elif v_ == "nop":
            trang_thai_gia["luot"] = {"diem": b_["diem"], "tong": b_["tong"], "nop_luc": chung["bay_gio"]}
            tra_ = {"ok": True, "diem": b_["diem"], "tong": b_["tong"], "nop_tre": False}
        else:
            tra_ = {"ok": False, "ly_do": "tu_choi"}
        route.fulfill(status=200, content_type="application/json",
                      headers={"Access-Control-Allow-Origin": "*"}, body=json.dumps(tra_))
    c.route(MAY_CHU + "**", may_chu_gia)
    p.on("download", lambda d: tai_ve.append(d.suggested_filename))

    p.goto(DIA_CHI, wait_until="networkidle")
    p.wait_for_timeout(700)

    ghi("Trang chủ dựng đủ 5 chương", p.locator(".chuong").count() == 5)
    ghi("Ngân hàng nạp đủ 200 câu",
        p.eval_on_selector_all(".o-so b", "n => n.map(x => x.textContent)")[1] == "200")
    kiem_chan_trang(p)

    # hero: bóng thoại không đè chữ, không che mặt, bản đồ nằm trong khối
    r = p.evaluate("""() => {
      const cham = (a, c) => !(a.right<=c.left||c.right<=a.left||a.bottom<=c.top||c.bottom<=a.top);
      const g = document.querySelector('.hero-nv .bong');
      const h = document.querySelector('.hero').getBoundingClientRect();
      const m = document.querySelector('.hero-ban-do').getBoundingClientRect();
      const trong_khoi = m.top>=h.top-1 && m.bottom<=h.bottom+1 && m.right<=h.right+1;
      if (!g || getComputedStyle(g).display === 'none') return {trong_khoi, de:0, che:false};
      const gb = g.getBoundingClientRect();
      const anh = document.querySelector('.hero-nv img').getBoundingClientRect();
      const de = [...document.querySelectorAll('.hero-chu h1,.hero-chu p,.hero-nut')]
        .filter(n => cham(gb, n.getBoundingClientRect())).length;
      return {trong_khoi, de, che: gb.bottom > anh.top + 4};
    }""")
    ghi("Bản đồ nằm trọn trong khối hero", r["trong_khoi"])
    ghi("Bóng thoại không đè chữ, không che mặt", r["de"] == 0 and not r["che"])

    # đồng hồ chạy
    t1 = p.eval_on_selector_all(".mui b", "n => n.map(x => x.textContent)")
    p.wait_for_timeout(1500)
    t2 = p.eval_on_selector_all(".mui b", "n => n.map(x => x.textContent)")
    ghi("Đồng hồ hai múi giờ chạy", len(t1) == 2 and t1 != t2, " → ".join(t2))

    # học liệu: nút mở trình xem, không có đường dẫn tải thẳng
    p.locator('.menu button[data-trang="bai"]').click(); p.wait_for_timeout(300)
    p.locator(".chuong").nth(4).click(); p.wait_for_timeout(300)
    so_muc = p.locator(".tai-nguyen button").count()
    # 1 slide (video Chương 5 đang ẩn tạm, xem data/lectures.js) + 3 bài thực
    # hành (slide và video) + 1 bài tập thể thức
    ghi("Chương 5 có đủ 8 mục học liệu", so_muc == 8, "%d mục" % so_muc)
    ghi("Không mục nào là đường dẫn tải thẳng", p.locator(".tai-nguyen a").count() == 0)

    # Slide của Chương 5 (mục #0) không còn taiVe — nội dung dựng tay từ tài
    # liệu ngoài, không có .pptx gốc để tải (xem data/slides-ch.js). Phép thử
    # cổng tải/ghi danh dùng slide Bài 1 (mục #1 — video Chương 5 đang ẩn tạm
    # nên không còn chiếm mục #1 như trước) vì đó vẫn còn taiVe thật.
    # Giao diện mặc định tiếng Anh (I18n.lang), và Bài 1 giờ có bản tiếng Anh
    # riêng (th1-en, 5 trang — xem data/slides-ch.js) nên trình xem mở ra
    # đúng bản đó, không còn rơi về 11 trang tiếng Việt như trước khi có
    # bản tiếng Anh.
    # Từ 03/12/2026 phải ghi danh mới mở được slide, video, và mỗi lượt mở được
    # ghi nhận về máy chủ (xem CLAUDE.md mục 1). Trước đó khách xem tự do, chỉ nút
    # tải mới bị khoá.
    p.locator(".tai-nguyen button").nth(1).click(); p.wait_for_timeout(500)
    ghi("Khách chưa ghi danh thì chưa mở được slide",
        p.locator(".lop-ghi-danh").count() == 1 and p.locator(".xem .dem").count() == 0
        and not gui_len)
    p.locator(".lop-ghi-danh input[type='text']").fill("Sinh Viên Test")
    p.locator(".lop-ghi-danh input[type='email']").fill("test@gmail.com")
    p.locator(".lop-ghi-danh .dong-y input").check()
    p.locator(".lop-ghi-danh button[type='submit']").click(); p.wait_for_timeout(200)
    ghi("Ghi danh từ chối email không phải email trường",
        p.locator(".lop-ghi-danh").count() == 1 and p.locator(".xem a.tai").count() == 0)
    p.locator(".lop-ghi-danh input[type='email']").fill("test@truong.edu.vn")
    p.locator(".lop-ghi-danh button[type='submit']").click(); p.wait_for_timeout(600)
    ghi("Ghi danh bằng email trường thì mở slide, có nút tải",
        p.locator(".lop-ghi-danh").count() == 0 and p.locator(".xem a.tai").count() == 1)
    ghi("Trình xem slide mở và đếm đúng trang",
        p.locator(".xem .dem").inner_text().endswith("/5"),
        p.locator(".xem .dem").inner_text())
    p.keyboard.press("ArrowRight"); p.wait_for_timeout(400)
    ghi("Lật trang bằng phím mũi tên", "2/5" in p.locator(".xem .dem").inner_text())
    p.keyboard.press("Escape"); p.wait_for_timeout(250)
    ghi("Lượt mở slide được ghi nhận đúng một lần, đúng nội dung",
        len(gui_len) == 1 and gui_len[0].get("viec") == "tai_lieu"
        and gui_len[0].get("email") == "test@truong.edu.vn"
        and gui_len[0].get("tai_lieu") == "slide:th1-en"
        and set(gui_len[0]) == {"viec", "email", "ten", "tai_lieu", "client_ts"},
        str(gui_len[:1]))

    # bài kiểm tra có điểm: sai mã số thì từ chối; chưa mở thì không vào được; mở rồi
    # thì đủ 40 câu, tải lại trang vẫn đúng đề cũ và còn nguyên câu đã chọn; nộp ra điểm.
    p.locator('.menu button[data-trang="on"]').click(); p.wait_for_timeout(300)
    p.locator(".the-thi button").click(); p.wait_for_timeout(300)
    p.locator(".phieu input[type='email']").fill("test@truong.edu.vn")
    p.locator(".phieu input[type='text']").fill("00000000")
    p.locator(".phieu button[type='submit']").click(); p.wait_for_timeout(400)
    ghi("Bài kiểm tra từ chối người không có trong danh sách lớp",
        p.locator(".bang-cau").count() == 0 and p.locator(".phieu .loi-gd").inner_text() != "")
    p.locator(".phieu input[type='text']").fill("23001234")
    p.locator(".phieu button[type='submit']").click(); p.wait_for_timeout(400)
    ghi("Bài chưa mở thì không có nút bắt đầu", p.locator("#khung .nut.chinh").count() == 0)
    trang_thai_gia["mo"] = True
    p.locator('.menu button[data-trang="on"]').click(); p.wait_for_timeout(200)
    p.locator(".the-thi button").click(); p.wait_for_timeout(300)
    p.locator(".phieu button[type='submit']").click(); p.wait_for_timeout(400)
    p.locator(".o-phong input").fill("sai-ma")
    p.locator("#khung .nut.chinh").click(); p.wait_for_timeout(500)
    ghi("Sai mã phòng thi thì không vào được bài",
        p.locator(".bang-cau").count() == 0 and p.locator("#khung .loi-gd").inner_text() != "")
    p.locator(".o-phong input").fill("SEN-12")
    p.locator("#khung .nut.chinh").click(); p.wait_for_timeout(500)
    ghi("Bài kiểm tra ra đủ 40 câu và có đồng hồ đếm lùi",
        p.locator(".bang-cau button").count() == 40
        and re.match(r"^(29|30):\d\d$", p.locator(".dong-ho-thi").inner_text()) is not None,
        p.locator(".dong-ho-thi").inner_text())
    cau_1 = p.locator("#khung .cau").inner_text()
    p.locator(".dap-an button").nth(2).click(); p.wait_for_timeout(200)
    p.reload(wait_until="networkidle"); p.wait_for_timeout(500)
    p.locator('.menu button[data-trang="on"]').click(); p.wait_for_timeout(300)
    p.locator(".the-thi button").click(); p.wait_for_timeout(400)
    ghi("Tải lại trang giữa bài: đúng đề cũ, còn nguyên câu đã chọn",
        p.locator("#khung .cau").inner_text() == cau_1
        and p.locator('.dap-an button[data-tt="chon"]').count() == 1
        and p.locator('.bang-cau button[data-tt="xong"]').count() == 1)
    p.once("dialog", lambda d: d.accept())
    p.get_by_role("button", name=re.compile("^(Nộp bài|Submit)$")).click(); p.wait_for_timeout(600)
    nop = [x for x in gui_len if x.get("viec") == "nop"]
    ghi("Nộp bài gửi điểm, bài làm và số lần rời màn hình",
        len(nop) == 1 and nop[0]["tong"] == 40 and len(nop[0]["dap_an"]) == 40
        and nop[0]["diem"] in (0, 1) and "roi_man_hinh" in nop[0] and nop[0]["token"] == "t-1"
        and "/40" in p.locator(".diem-vong").inner_text(),
        p.locator(".diem-vong").inner_text() if p.locator(".diem-vong").count() else "không có điểm")
    p.locator('.menu button[data-trang="bai"]').click(); p.wait_for_timeout(300)
    p.locator(".chuong").nth(4).click(); p.wait_for_timeout(300)

    # bài tập thể thức: chấm đúng
    p.get_by_role("button", name=re.compile("thành phần thể thức|formality components")).click(); p.wait_for_timeout(400)
    # Chọn khối theo data-ma (không dò chữ hiển thị): khối và ô đều không phụ
    # thuộc tiếng Việt hay tiếng Anh đang bật.
    for ma in range(1, 10):
        p.locator('.day-khoi .khoi[data-ma="%d"]' % ma).click()
        p.locator('.to-a4 .o[data-o="o%d"]' % ma).click()
        p.wait_for_timeout(50)
    p.locator(".the-thuc .nut.chinh").click(); p.wait_for_timeout(350)
    ghi("Bài tập thể thức chấm đúng 9/9",
        p.locator(".to-a4 .o.dung").count() == 9 and p.locator(".to-a4 .o.sai").count() == 0)
    p.keyboard.press("Escape"); p.wait_for_timeout(250)

    # hồ sơ: huy hiệu và giấy ghi nhận
    p.evaluate("""() => {
      const d = JSON.parse(localStorage.getItem('comdraft.v1')) || {};
      ['ch1','ch2','ch3','ch4','ch5'].forEach((k,i) => d[k] = {ty: 92 - i*3});
      const ns = [];
      for (let i = 7; i >= 0; i--) {
        const t = new Date(Date.now() - i*86400000);
        ns.push(t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'));
      }
      d.ngay = ns; d.tong_lam = 137; d.thethuc = 9; d.ten = 'Nguyễn Thị Lan';
      localStorage.setItem('comdraft.v1', JSON.stringify(d));
    }""")
    p.reload(wait_until="networkidle")
    p.locator('.menu button[data-trang="hs"]').click(); p.wait_for_timeout(500)
    ghi("Bảy huy hiệu mở hết khi đủ điều kiện",
        p.locator(".huy-hieu .hh:not(.khoa)").count() == 7)
    ghi("Năm chương đạt chuẩn có giấy ghi nhận",
        p.locator(".tai-nguyen button").count() == 5)
    # Chữ trên giấy nằm trong canvas nên không đọc được bằng bộ chọn; ghi lại
    # mọi lần gọi fillText để biết đúng những gì người học nhìn thấy.
    p.evaluate("""() => {
      window.__chu_giay = [];
      const goc = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (s) {
        window.__chu_giay.push(String(s));
        return goc.apply(this, arguments);
      };
    }""")
    p.locator(".tai-nguyen button").first.click(); p.wait_for_timeout(500)
    kiem_giay(p)
    with p.expect_download() as sk:
        p.get_by_role("button", name=re.compile("Tải ảnh|Download as image")).click()
    ghi("Giấy ghi nhận tải về được ảnh PNG",
        sk.value.suggested_filename.endswith(".png"), sk.value.suggested_filename)
    p.keyboard.press("Escape")

    # tour — không dò chữ "1/" vì bản tiếng Anh viết "Step 1 of n", không có
    # dấu gạch chéo; kiểm tra có số 1 và vùng sáng là đủ, không phụ thuộc
    # ngôn ngữ đang hiện.
    p.locator('.menu button[data-trang="nha"]').click(); p.wait_for_timeout(400)
    p.locator("#tour-goi").click(); p.wait_for_timeout(800)
    ghi("Tour Hương AI chạy và làm sáng đúng vùng",
        p.locator(".tour-sang").count() == 1 and "1" in p.locator("#tour-buoc").inner_text(),
        p.locator("#tour-buoc").inner_text())
    p.keyboard.press("Escape"); p.wait_for_timeout(250)

    # màn điện thoại
    q = b.new_context(viewport={"width": 390, "height": 800}).new_page()
    q.on("pageerror", lambda e: loi_js.append("(điện thoại) " + str(e)))
    q.goto(DIA_CHI, wait_until="networkidle"); q.wait_for_timeout(500)
    ghi("Màn 390 px không tràn ngang",
        not q.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
    ghi("Màn hẹp hiện thanh điều hướng dưới",
        q.evaluate("getComputedStyle(document.querySelector('.thanh-duoi')).display") == "grid")

    # Màn «Video»: video bài giảng là một nội dung riêng, xếp theo chương; chương chưa có video
    # thì nói rõ. Trong trang chương chỉ còn một dòng dẫn sang đây.
    q.locator('.thanh-duoi button[data-trang="vd"]').click(); q.wait_for_timeout(400)
    so_the = q.locator(".the-video").count()
    co_bia = q.evaluate("[...document.querySelectorAll('.the-video img')].every(i => i.getAttribute('src'))")
    ghi("Màn Video có đủ 12 thẻ video bài giảng, thẻ nào cũng có ảnh bìa và thời lượng",
        so_the == 12 and co_bia and q.locator(".the-video .dai").count() == 12, "%d thẻ" % so_the)
    ghi("Chương chưa có video thì ghi rõ là chưa có", q.locator(".vd-chua").count() == 3)
    ghi("Màn Video ở 390 px không tràn ngang",
        not q.evaluate("document.documentElement.scrollWidth > window.innerWidth"))
    q.locator('.thanh-duoi button[data-trang="bai"]').click(); q.wait_for_timeout(300)
    q.locator(".chuong").nth(0).click(); q.wait_for_timeout(300)
    ghi("Trang Chương 1 chỉ còn một dòng dẫn sang màn Video",
        q.locator(".tai-nguyen button").count() == 2)
    q.locator(".tai-nguyen button").nth(1).click(); q.wait_for_timeout(400)
    ghi("Dòng ấy mở đúng màn Video",
        q.locator('.thanh-duoi button[data-trang="vd"][aria-current="page"]').count() == 1
        and q.locator("#vd-ch1 .the-video").count() == 6)
    # Email quản trị của học phần là ngoại lệ duy nhất của cổng email trường (xem
    # EMAIL_QUAN_TRI trong app.js): giảng viên dùng địa chỉ cá nhân vẫn mở được học liệu.
    cq = b.new_context(viewport={"width": 1300, "height": 1000})
    cq.route(MAY_CHU + "**", may_chu_gia)
    r = cq.new_page()
    r.on("pageerror", lambda e: loi_js.append("(quản trị) " + str(e)))
    r.goto(DIA_CHI, wait_until="networkidle"); r.wait_for_timeout(300)
    r.locator('.menu button[data-trang="bai"]').click(); r.wait_for_timeout(300)
    r.locator(".chuong").nth(4).click(); r.wait_for_timeout(300)
    r.locator(".tai-nguyen button").nth(1).click(); r.wait_for_timeout(500)
    r.locator(".lop-ghi-danh input[type='text']").fill("Giảng viên")
    r.locator(".lop-ghi-danh input[type='email']").fill("ThuyHuongCTU@gmail.com")
    r.locator(".lop-ghi-danh .dong-y input").check()
    r.locator(".lop-ghi-danh button[type='submit']").click(); r.wait_for_timeout(600)
    ghi("Email quản trị ghi danh được dù không có đuôi trường",
        r.locator(".lop-ghi-danh").count() == 0 and r.locator(".xem .dem").count() == 1)
    # Video bài giảng mở ra với phụ đề TẮT sẵn (slide trong hình đã có chữ), nhưng rãnh phụ đề
    # vẫn còn để người xem tự bật. Giữ yêu cầu tải video treo lại, kẻo trình duyệt thử không
    # giải mã được H.264 sẽ thay khung video bằng thông báo lỗi trước khi kịp đo.
    cq.route("**/*.mp4", lambda route: None)
    r.keyboard.press("Escape"); r.wait_for_timeout(200)
    r.locator('.menu button[data-trang="vd"]').click(); r.wait_for_timeout(300)
    r.locator(".the-video").first.click(); r.wait_for_timeout(400)
    pd = r.evaluate("(() => { const v = document.querySelector('.xem video');"
                    " return v ? [...v.textTracks].map(x => x.mode) : null; })()")
    ghi("Video bài giảng tắt sẵn phụ đề, vẫn còn rãnh để tự bật", pd == ["disabled"], str(pd))

    ghi("Chỉ gửi ra ngoài tới máy chủ của học phần", not ra_ngoai, str(ra_ngoai[:2]))
    ghi("Chỉ gửi đúng hai loại dữ liệu: mở học liệu và bài kiểm tra",
        all(x.get("viec") in ("tai_lieu", "trang_thai", "bat_dau", "nop") for x in gui_len),
        str(sorted({str(x.get("viec")) for x in gui_len})))
    ghi("Không lỗi JavaScript", not loi_js, str(loi_js[:2]))
    b.close()


def main():
    print("Kiểm tra ComDraft\n")
    print("Không cần trình duyệt:")
    kiem_song_ngu()
    kiem_phu_de()
    kiem_so_slide()

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("\n(bỏ qua phần trình duyệt: chưa cài playwright)")
    else:
        may_chu = subprocess.Popen(
            [sys.executable, "-m", "http.server", str(CONG), "--bind", "127.0.0.1"],
            cwd=GOC_REPO, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(2)
        print("\nTrên trình duyệt:")
        try:
            with sync_playwright() as pw:
                kiem_tren_trinh_duyet(pw)
        finally:
            may_chu.terminate()

    hong = [k for k in ket_qua if not k[1]]
    print("\n%d phép, %d đạt, %d hỏng" % (len(ket_qua), len(ket_qua) - len(hong), len(hong)))
    sys.exit(1 if hong else 0)


if __name__ == "__main__":
    main()
