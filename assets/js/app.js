/* ComDraft — ứng dụng học tập học phần EC1103.
   Toàn bộ chạy trong trình duyệt, không gửi dữ liệu đi đâu. Tiến độ lưu ngay
   trên máy người học bằng localStorage.
   © Đỗ Thùy Hương, 2026. */
(function () {
  'use strict';

  var KHO = [];        // ngân hàng câu hỏi theo chương
  var BAI = [];        // danh mục bài giảng
  var LOP = null;      // lịch dạy và cách tính điểm hai lớp 261b (data/lop.js)
  var SO_SLIDE = {};   // số trang của mỗi bộ slide đã xuất thành ảnh
  var SO_SLIDE_EN = {}; // bộ nào đã có bản tiếng Anh (xem scripts/dich_slide_en.py)
  window.registerBank = function (b) { KHO.push(b); };
  window.registerLectures = function (ds) { BAI = ds; };
  window.registerLop = function (d) { LOP = d; };
  // Gộp thay vì ghi đè: data/slides.js (do xuat_slide.py sinh, tám bộ theo
  // chương) và data/slides-gt.js (tự tay đăng ký bộ giới thiệu học phần) đều
  // gọi hàm này — ghi đè sẽ làm bộ gọi sau xoá mất bộ gọi trước.
  window.registerSlides = function (d) { for (var k in d) SO_SLIDE[k] = d[k]; };
  window.registerSlidesEn = function (d) { for (var k in d) SO_SLIDE_EN[k] = d[k]; };

  // Bộ nào chưa dịch (đa số th1-th3 và các chương còn lại) thì rơi về bản
  // tiếng Việt, giống cơ chế cau_q/cau_a cho ngân hàng câu hỏi.
  function slide_bo_dung(bo) {
    var dung_en = ngu() === 'en' && SO_SLIDE_EN[bo];
    return { bo: dung_en ? bo + '-en' : bo, so: dung_en ? SO_SLIDE_EN[bo] : (SO_SLIDE[bo] || 0) };
  }

  var MUC = { nhan_biet: 'muc.nhanbiet', thong_hieu: 'muc.thonghieu', van_dung: 'muc.vandung' };
  var KY = ['A', 'B', 'C', 'D'];
  var LUU = 'comdraft.v1';

  var luu = doc_luu();
  var cai = { chuong: null, che_do: 'on_tap', so_cau: 20, muc: [], tron: true };
  var phien = null;
  var trang = 'nha';

  function doc_luu() {
    try { return JSON.parse(localStorage.getItem(LUU)) || {}; } catch (e) { return {}; }
  }
  function ghi_luu() {
    try { localStorage.setItem(LUU, JSON.stringify(luu)); } catch (e) {}
  }

  // ---------------------------------------------------------------- nhật ký học
  // Mọi thứ dưới đây nằm trong localStorage của máy người học, không gửi đi
  // đâu cả. Tên người học là tuỳ chọn, chỉ dùng để in lên giấy ghi nhận.
  function hom_nay() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) +
           '-' + ('0' + d.getDate()).slice(-2);
  }
  function ghi_ngay_hoc() {
    luu.ngay = luu.ngay || [];
    var n = hom_nay();
    if (luu.ngay[luu.ngay.length - 1] !== n) {
      luu.ngay.push(n);
      if (luu.ngay.length > 400) luu.ngay = luu.ngay.slice(-400);
    }
    ghi_luu();
  }
  function chuoi_ngay() {
    var ds = luu.ngay || [];
    if (!ds.length) return 0;
    var mot = 86400000, d = 0;
    var cuoi = new Date(ds[ds.length - 1] + 'T00:00:00');
    var nay = new Date(hom_nay() + 'T00:00:00');
    var cach = Math.round((nay - cuoi) / mot);
    if (cach > 1) return 0;            // đã đứt chuỗi
    d = 1;
    for (var i = ds.length - 1; i > 0; i--) {
      var a = new Date(ds[i] + 'T00:00:00'), b = new Date(ds[i - 1] + 'T00:00:00');
      if (Math.round((a - b) / mot) === 1) d++; else break;
    }
    return d;
  }

  function t(k, x) { return window.I18n.t(k, x); }
  function ngu() { return window.I18n.lang; }

  function $(s, g) { return (g || document).querySelector(s); }
  function el(tag, lop, chu) {
    var n = document.createElement(tag);
    if (lop) n.className = lop;
    if (chu != null) n.textContent = chu;
    return n;
  }
  /* Lấy một biểu tượng trong bộ nét chung khai ở đầu index.html.
     Phải dùng createElementNS: SVG nằm ở không gian tên khác, tạo bằng
     createElement thì trình duyệt dựng ra thẻ HTML rỗng, không vẽ gì cả. */
  function bieu_tuong(ma, lop) {
    var NS = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    if (lop) s.setAttribute('class', lop);
    var u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#' + ma);
    s.appendChild(u);
    return s;
  }
  function tron_mang(a) {
    var m = a.slice();
    for (var i = m.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = m[i]; m[i] = m[j]; m[j] = x;
    }
    return m;
  }
  function mmss(s) { var p = Math.floor(s / 60), g = s % 60; return p + ':' + (g < 10 ? '0' : '') + g; }
  function thoat(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function ten_chuong(id) {
    var b = BAI.filter(function (x) { return x.id === id; })[0];
    if (b) return ngu() === 'en' ? b.en : b.vi;
    var k = KHO.filter(function (x) { return x.id === id; })[0];
    return k ? k.title.replace(/^Chương \d+\s*[–-]\s*/, '') : id;
  }
  function bank(id) { return KHO.filter(function (x) { return x.id === id; })[0]; }
  // Câu hỏi nào chưa có bản dịch (qEn/aEn/explainEn) thì vẫn hiện tiếng Việt —
  // dịch dần từng chương, không phải xong hết một lúc mới dùng được.
  function cau_q(q) { return (ngu() === 'en' && q.qEn) ? q.qEn : q.q; }
  function cau_a(q, i) { return (ngu() === 'en' && q.aEn) ? q.aEn[i] : q.a[i]; }
  function cau_explain(q) { return (ngu() === 'en' && q.explainEn) ? q.explainEn : q.explain; }
  function tong_cau() { return KHO.reduce(function (s, b) { return s + b.questions.length; }, 0); }
  function dem_sao() { return Object.keys(luu.danh_dau || {}).length; }

  // ---------------------------------------------------------------- điều hướng
  function di(t_) {
    trang = t_;
    phien = null;
    dang_thi = false;
    document.querySelectorAll('.menu button, .thanh-duoi button').forEach(function (b) {
      if (b.dataset.trang === t_) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    // Các bước của tour chỉ trỏ vào nội dung trang chủ (xem BUOC trong tour.js),
    // nên nút gọi tour ở trang khác vừa vô dụng vừa che mất nút "Bắt đầu"/"Tiếp"
    // của bài làm (dieu-huong nằm ngay góc dưới-phải, trùng chỗ nút tour nổi).
    var tg = $('#tour-goi');
    if (tg) tg.classList.toggle('an', t_ !== 'nha');
    ve();
  }

  // Ba con số ở thanh trên, cập nhật mỗi lần vẽ lại trang.
  function cap_nhat_dong_ho() {
    var s = so_lieu();
    var d = { 'hud-luot': String(s.lam), 'hud-chuong': s.da + '/' + KHO.length,
              'hud-diem': s.tb == null ? '–' : s.tb + '%' };
    Object.keys(d).forEach(function (k) {
      var n = document.getElementById(k);
      if (n) n.textContent = d[k];
    });
  }

  function ve() {
    if (phien) return;
    // đổi ngôn ngữ giữa bài kiểm tra thì vẽ lại đúng câu đang làm, không văng ra ngoài
    if (dang_thi) { ve_thi_lam(); return; }
    cap_nhat_dong_ho();
    if (trang === 'nha') ve_nha();
    else if (trang === 'bai') ve_bai();
    else if (trang === 'vd') ve_video_bg();
    else if (trang === 'hs') ve_ho_so();
    else ve_on();
  }

  function mu(tieu_de, mo, anh) {
    var h = el('div', 'mu');
    var c = el('div', 'chu-de');
    c.appendChild(el('h1', null, tieu_de));
    if (mo) c.appendChild(el('p', null, mo));
    h.appendChild(c);
    if (anh !== false) {
      var i = el('img');
      if (anh && anh.khung) {
        // ảnh có nền lấp lánh: đóng khung bo góc
        i.src = anh.khung;
        i.className = 'canh-anh';
      } else if (typeof anh === 'string') {
        // ảnh nhân vật đã tách nền, cả người, để cao hơn ảnh đại diện tròn
        i.src = anh;
        i.style.cssText = 'width:auto;height:118px;border-radius:0;box-shadow:none';
      } else {
        i.src = './assets/icons/persona.png';
      }
      i.alt = '';
      h.appendChild(i);
    }
    return h;
  }

  // ---------------------------------------------------------------- trang chủ
  // Khối chào ở trang chủ: cô Hương đứng bên phải, bóng thoại bên trái.
  function khoi_chao() {
    var c = el('div', 'hero');
    // Nền là hai lớp: dải màu chảy mềm, và bản đồ Việt Nam chìm phía sau chữ.
    c.appendChild(el('div', 'hero-nen')).setAttribute('aria-hidden', 'true');
    c.appendChild(el('div', 'hero-ban-do')).setAttribute('aria-hidden', 'true');
    c.appendChild(el('div', 'hero-man')).setAttribute('aria-hidden', 'true');

    var l = el('div', 'hero-chu');
    l.appendChild(el('h1', null, t('nha.chao')));
    l.appendChild(el('p', null, t('nha.mo')));

    var nut = el('div', 'hero-nut');
    var b1 = el('button', 'nut chinh', t('hero.batdau')); b1.type = 'button';
    b1.addEventListener('click', function () { di('on'); });
    var b2 = el('button', 'nut', t('hero.xembai')); b2.type = 'button';
    b2.addEventListener('click', function () { di('bai'); });
    nut.appendChild(b1); nut.appendChild(b2);
    l.appendChild(nut);
    c.appendChild(l);

    var nv = el('div', 'hero-nv');
    // lời chào trong hero để ngắn: bóng thoại dài sẽ trùm xuống mặt cô,
    // và hai nút bên dưới đã nói rõ việc cần làm rồi
    nv.appendChild(el('div', 'bong', t('hero.chao')));
    var i = el('img');
    i.src = './assets/icons/co-huong-dung.png';
    i.alt = 'Cô Đỗ Thùy Hương';
    nv.appendChild(i);
    c.appendChild(nv);
    return c;
  }

  // ------------------------------------------------- đồng hồ và nhạc
  // Hai múi giờ vì tác giả làm việc giữa Việt Nam và Pháp, giống bên EnQuiz.
  var nhip_gio = null;
  var MUI = [
    { ma: 'gio.vn', tz: 'Asia/Ho_Chi_Minh' },
    { ma: 'gio.fr', tz: 'Europe/Paris' }
  ];

  function dong_ho_nhac() {
    var v = el('div', 'gio-nhac');

    // --- đồng hồ
    var g = el('div', 'khoi-gio');
    g.appendChild(el('h3', null, t('gio.tieude')));
    var hang = el('div', 'cac-mui');
    var o_gio = [];
    MUI.forEach(function (m) {
      var d = el('div', 'mui');
      d.appendChild(el('span', 'ten', t(m.ma)));
      var b = el('b'); d.appendChild(b);
      var n = el('small'); d.appendChild(n);
      o_gio.push({ tz: m.tz, b: b, n: n });
      hang.appendChild(d);
    });
    g.appendChild(hang);
    var lech = el('p', 'lech');
    g.appendChild(lech);
    v.appendChild(g);

    function chay() {
      var nay = new Date();
      var dia = ngu() === 'en' ? 'en-GB' : 'vi-VN';
      var so = [];
      o_gio.forEach(function (x) {
        x.b.textContent = nay.toLocaleTimeString(dia, {
          hour: '2-digit', minute: '2-digit', second: '2-digit',
          timeZone: x.tz, hour12: false });
        x.n.textContent = nay.toLocaleDateString(dia, {
          weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric',
          timeZone: x.tz });
        so.push(+nay.toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: x.tz }));
      });
      lech.textContent = t('gio.lech', { n: (so[0] - so[1] + 24) % 24 });
    }
    chay();
    if (nhip_gio) clearInterval(nhip_gio);
    nhip_gio = setInterval(function () {
      if (!v.isConnected) { clearInterval(nhip_gio); nhip_gio = null; return; }
      chay();
    }, 1000);

    // --- nhạc: bài hát giảng viên làm bằng Suno (công cụ tạo nhạc AI), không phải bản tự sáng tác.
    // Từ 03/12/2026 tác giả quyết định không hiện dòng mô tả công cụ ở đây; khối chỉ còn tên
    // bài và nút phát. Đừng thay bằng «sáng tác», «composed by» (xem CLAUDE.md).
    var n = el('div', 'khoi-nhac');
    n.appendChild(el('h3', null, t('nhac.tieude')));

    var au = document.createElement('audio');
    au.preload = 'none';
    au.loop = true;
    au.src = './assets/audio/le-ciel-que-tu-nas-jamais.mp3';

    var nut_phat = el('button', 'nut chinh phat'); nut_phat.type = 'button';
    nut_phat.appendChild(bieu_tuong('i-phat'));
    nut_phat.setAttribute('aria-label', t('nhac.phat'));
    var ten_bai = el('span', 'ten-bai', "Le ciel que tu n'as jamais");
    var gio_bai = el('span', 'gio-bai', '0:00');

    nut_phat.addEventListener('click', function () {
      if (au.paused) au.play().catch(function () {}); else au.pause();
    });
    function dong_bo() {
      nut_phat.replaceChildren(bieu_tuong(au.paused ? 'i-phat' : 'i-dung'));
      nut_phat.classList.toggle('dang-phat', !au.paused);
      gio_bai.textContent = mmss(Math.floor(au.currentTime || 0));
    }
    ['play', 'pause', 'timeupdate', 'ended'].forEach(function (e) {
      au.addEventListener(e, dong_bo);
    });

    var dieu = el('div', 'dieu-nhac');
    dieu.appendChild(nut_phat);
    var chu = el('span', 'chu-nhac');
    chu.appendChild(ten_bai);
    chu.appendChild(gio_bai);
    dieu.appendChild(chu);
    n.appendChild(dieu);
    n.appendChild(au);
    dong_bo();

    v.appendChild(n);
    return v;
  }

  // ------------------------------------------------- ghi danh để tải tệp gốc
  // Xem học liệu ngay trong ứng dụng thì ai cũng được; tải tệp gốc thì phải
  // ghi danh bằng email. Ứng dụng không có máy chủ nên thông tin ghi danh chỉ
  // nằm trong trình duyệt của người học, không gửi đi đâu.
  function da_ghi_danh() {
    return !!(luu.ghi_danh && luu.ghi_danh.email);
  }
  // Chỉ xét ĐÚNG DẠNG email trường (đuôi .edu hoặc .ac, có thể kèm mã quốc
  // gia như .edu.vn) — không hardcode một trường cụ thể để dùng chung được
  // cho mọi nơi dạy học phần này. Đây vẫn là cổng lịch sự: ai cố tình gõ một
  // địa chỉ có đuôi .edu giả vẫn qua được, không có cách nào xác minh thật.
  // Ngoại lệ duy nhất: email quản trị của học phần (trùng bảng ec1103_admins trên máy chủ, đã
  // có trong supabase/migrations). Giảng viên dùng địa chỉ cá nhân nên không có đuôi trường;
  // thiếu ngoại lệ này thì chính giảng viên không mở được slide, video để thử trước buổi dạy.
  var EMAIL_QUAN_TRI = ['thuyhuongctu@gmail.com', 'huongdt@vlute.edu.vn'];
  function email_hop_le(e) {
    var m = /^[^\s@]+@([^\s@]+\.[^\s@]{2,})$/.exec(e);
    if (!m) return false;
    if (EMAIL_QUAN_TRI.indexOf(String(e).trim().toLowerCase()) >= 0) return true;
    return /\.(edu|ac)(\.[a-z]{2,3})?$/i.test(m[1]);
  }
  // Nút tải dùng chung: khoá cho tới khi ghi danh xong thì tự thay bằng
  // liên kết tải thật — dùng lại ở khung xem, lúc video lỗi không phát được
  // và ở học liệu không có trình xem theo trang.
  function nut_tai(tai_ve) {
    if (da_ghi_danh()) {
      var a = el('a', 'tai', t('xem.tai'));
      a.href = tai_ve; a.rel = 'noopener';
      return a;
    }
    var kh = el('button', 'tai khoa', t('xem.tai.khoa')); kh.type = 'button';
    kh.addEventListener('click', function () {
      mo_ghi_danh(function () { kh.replaceWith(nut_tai(tai_ve)); });
    });
    return kh;
  }

  function mo_ghi_danh(xong) {
    var lop = el('div', 'xem lop-ghi-danh');
    lop.setAttribute('role', 'dialog');
    lop.setAttribute('aria-modal', 'true');
    var hop = el('div', 'hop');

    var dinh = el('div', 'dinh');
    dinh.appendChild(el('b', null, t('gd.tieude')));
    var x = el('button', 'dong', '✕'); x.type = 'button';
    x.setAttribute('aria-label', t('xem.dong'));
    function tat() { lop.remove(); document.body.style.overflow = ''; }
    x.addEventListener('click', tat);
    dinh.appendChild(x);
    hop.appendChild(dinh);

    var than = el('div', 'than than-rong');
    var form = document.createElement('form');
    form.className = 'phieu';
    // tự kiểm lấy để lời báo lỗi hiện bằng đúng ngôn ngữ đang chọn, chứ
    // không để trình duyệt chặn submit rồi bung chú thích tiếng máy
    form.noValidate = true;
    form.appendChild(el('p', 'mo', t('gd.mo')));

    function o_nhap(nhan, kieu, goi_y, gia_tri) {
      var b = el('label', 'o');
      b.appendChild(el('span', null, nhan));
      var i = document.createElement('input');
      i.type = kieu; i.placeholder = goi_y;
      i.value = gia_tri || ''; i.maxLength = 80;
      b.appendChild(i);
      form.appendChild(b);
      return i;
    }
    var cu = luu.ghi_danh || {};
    var o_ten = o_nhap(t('gd.ten'), 'text', t('gd.ten.goiy'), cu.ten || luu.ten);
    var o_mail = o_nhap(t('gd.email'), 'email', t('gd.email.goiy'), cu.email);

    var dong_y = el('label', 'dong-y');
    var tick = document.createElement('input'); tick.type = 'checkbox';
    dong_y.appendChild(tick);
    dong_y.appendChild(el('span', null, t('gd.camket')));
    form.appendChild(dong_y);
    form.appendChild(el('p', 'rieng', t('gd.rieng')));

    var loi = el('p', 'loi-gd');
    form.appendChild(loi);

    var hang = el('div', 'nut-hang');
    var gui = el('button', 'nut chinh', t('gd.gui')); gui.type = 'submit';
    hang.appendChild(gui);
    form.appendChild(hang);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ten = o_ten.value.trim(), mail = o_mail.value.trim();
      if (!ten) { loi.textContent = t('gd.loi.ten'); return; }
      if (!email_hop_le(mail)) { loi.textContent = t('gd.loi.email'); return; }
      if (!tick.checked) { loi.textContent = t('gd.loi.camket'); return; }
      luu.ghi_danh = { ten: ten, email: mail, ngay: hom_nay() };
      if (!luu.ten) luu.ten = ten;
      ghi_luu();
      tat();
      if (xong) xong();
    });

    than.appendChild(form);
    hop.appendChild(than);
    lop.appendChild(hop);
    lop.addEventListener('click', function (e) { if (e.target === lop) tat(); });
    document.body.appendChild(lop);
    document.body.style.overflow = 'hidden';
    o_ten.focus();
  }

  // ------------------------------------------------- video giới thiệu ứng dụng
  // Đứng ở chỗ trước đây là khung phim giới thiệu Chương 1: video này giới
  // thiệu cả học phần nên hợp vai trò "thứ xem ngay khi mới vào" hơn. Cùng
  // cách EnQuiz làm với video giới thiệu của ứng dụng đó — ảnh bìa và chữ nằm
  // đè lên khung, video không gắn địa chỉ tệp cho tới khi bấm nút phát, nên
  // mở trang chủ không tải video này — nhưng phát ngay tại khung thay vì mở
  // khung xem toàn màn hình, vì video ngắn, không cần phụ đề hay điều khiển
  // trang/tua như video bài giảng.
  // Có hai bản dựng sẵn — quay dọc 9:16, khác khổ 16:9 của video bài giảng —
  // chọn theo ngôn ngữ đang bật giống slide_bo_dung(); video có lời thuyết
  // minh nên phát có tiếng ngay khi bấm, không tắt tiếng như trước.
  function khoi_video_gioi_thieu() {
    var s = el('section', 'video-gt');
    var khung = el('div', 'video-gt-khung');
    var tep = ngu() === 'en' ? 'gioi-thieu-en' : 'gioi-thieu';

    var anh = el('img', 'video-gt-anh');
    anh.src = './assets/img/video-' + tep + '.jpg';
    anh.alt = ''; anh.loading = 'lazy';
    khung.appendChild(anh);

    var v = document.createElement('video');
    v.className = 'video-gt-video';
    v.preload = 'none';
    v.setAttribute('playsinline', '');
    khung.appendChild(v);

    var man = el('div', 'video-gt-man');
    var nut = el('button', 'video-gt-phat'); nut.type = 'button';
    nut.setAttribute('aria-label', t('videogt.phat'));
    nut.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.4v13.2L19 12z"/></svg>';
    man.appendChild(nut);
    var chu = el('div', 'video-gt-chu');
    chu.appendChild(el('p', 'video-gt-nho', t('videogt.xem')));
    chu.appendChild(el('h2', 'video-gt-de', t('videogt.tieude')));
    man.appendChild(chu);
    khung.appendChild(man);
    s.appendChild(khung);
    s.appendChild(el('small', 'video-gt-ghi', t('videogt.ghichu')));

    var da_nap = false;
    nut.addEventListener('click', function () {
      if (!da_nap) {
        da_nap = true;
        v.src = './assets/video/' + tep + '.mp4';
        v.controls = true;
        v.load();
      }
      khung.classList.add('dang-phat');
      v.play().catch(function () {});
    });
    v.addEventListener('ended', function () { khung.classList.remove('dang-phat'); });

    return s;
  }

  function ve_nha() {
    var v = $('#khung'); v.innerHTML = '';
    v.appendChild(khoi_chao());

    var da = KHO.filter(function (b) { return (luu[b.id] || {}).ty != null; });
    var tb = da.length
      ? Math.round(da.reduce(function (s, b) { return s + luu[b.id].ty; }, 0) / da.length)
      : null;

    var o = el('div', 'o-so');
    [[da.length + '/' + KHO.length, 'nha.dalam'],
     [String(tong_cau()), 'nha.cauhoi'],
     [String(dem_sao()), 'nha.danhdau'],
     [tb == null ? '–' : tb + '%', 'nha.trungbinh']].forEach(function (x) {
      var d = el('div');
      d.appendChild(el('b', null, x[0]));
      d.appendChild(el('span', null, t(x[1])));
      o.appendChild(d);
    });
    var the = el('div', 'the');
    the.appendChild(o);
    v.appendChild(the);

    v.appendChild(dong_ho_nhac());
    v.appendChild(khoi_video_gioi_thieu());
    v.appendChild(el('h2', 'muc', t('bai.tieude')));
    var luoi = el('div', 'luoi cuon');
    BAI.forEach(function (b) { luoi.appendChild(the_chuong(b, function () { ve_chi_tiet(b); })); });
    v.appendChild(luoi);
    var cham = el('div', 'cham');
    BAI.forEach(function () { cham.appendChild(el('i')); });
    v.appendChild(cham);
    lam_tieu_diem_khi_cuon(luoi, cham);

    them_chan(v);
  }

  // Thẻ chương nào cuộn vào giữa khung thì phóng to làm tiêu điểm, chấm bên
  // dưới sáng theo — dùng IntersectionObserver vì nó tự chạy lại mỗi lần
  // cuộn, không cần tự tính toán vị trí bằng tay.
  function lam_tieu_diem_khi_cuon(luoi, cham) {
    var the = luoi.querySelectorAll('.chuong');
    var dau = cham.children;
    if (!the.length) return;
    if (!('IntersectionObserver' in window)) { the[0].classList.add('tam'); return; }
    var qs = new IntersectionObserver(function (ds) {
      ds.forEach(function (d) {
        var i = Array.prototype.indexOf.call(the, d.target);
        d.target.classList.toggle('tam', d.isIntersecting);
        if (dau[i]) dau[i].classList.toggle('tam', d.isIntersecting);
      });
    }, { root: luoi, threshold: 0.6 });
    for (var i = 0; i < the.length; i++) qs.observe(the[i]);
  }

  function the_chuong(b, khi_bam) {
    var kq = luu[b.id] || {};
    var q = bank(b.id);
    var n = el('button', 'chuong'); n.type = 'button';
    n.appendChild(el('span', 'so', String(b.so)));
    var g = el('span');
    g.appendChild(el('span', 'ten', ngu() === 'en' ? b.en : b.vi));
    g.appendChild(el('span', 'phu', (q ? q.questions.length : 0) + ' ' + t('on.cau')));
    var th = el('span', 'thanh'); var i = el('i');
    i.style.width = (kq.ty || 0) + '%';
    th.appendChild(i); g.appendChild(th);
    n.appendChild(g);
    var d = el('span', 'diem');
    d.innerHTML = kq.ty != null
      ? thoat(t('on.caonhat')) + '<br>' + kq.ty + '%'
      : '<span style="color:var(--chu-mo);font-weight:400">' + thoat(t('on.chualam')) + '</span>';
    n.appendChild(d);
    n.addEventListener('click', khi_bam);
    return n;
  }

  // Slide tổng quan học phần — không phải một chương nên không nằm trong BAI,
  // không gắn ngân hàng câu hỏi hay điểm số. Dùng thẳng xem_slide() với bộ
  // 'gt', tự chọn ảnh tiếng Việt/Anh giống mọi bộ slide khác qua slide_bo_dung().
  function khoi_gioi_thieu_hp() {
    var d = el('div', 'the gt-hp');
    var ds = el('div', 'tai-nguyen');
    var a = el('button'); a.type = 'button';
    a.appendChild(bieu_tuong('i-slide', 'bt'));
    var x = el('span');
    x.appendChild(el('b', null, t('gt.tieude')));
    var n = slide_bo_dung('gt').so;
    x.appendChild(el('small', null, t('gt.mota') + (n ? ' · ' + n + ' ' + t('xem.trangs') : '')));
    a.appendChild(x);
    a.addEventListener('click', function () { xem_slide(t('gt.tieude'), 'gt', null); });
    ds.appendChild(a);
    // Video giới thiệu học phần và hình thức thi (data/lectures.js). Kiểm biến
    // có tồn tại vì tệp dữ liệu nạp riêng, thiếu nó thì khối này vẫn phải vẽ được.
    if (typeof VIDEO_GIOI_THIEU_HP !== 'undefined') {
      var bv = el('button'); bv.type = 'button';
      bv.appendChild(bieu_tuong('i-phat', 'bt'));
      var xv = el('span');
      xv.appendChild(el('b', null, t('gt.video')));
      xv.appendChild(el('small', null, t('bai.baigiang.phu')));
      bv.appendChild(xv);
      bv.addEventListener('click', function () {
        xem_video(t('gt.video'), VIDEO_GIOI_THIEU_HP.tep, null, VIDEO_GIOI_THIEU_HP.chiViPhuDe);
      });
      ds.appendChild(bv);
    }
    d.appendChild(ds);
    return d;
  }

  // ------------------------------------------------------------ video bài giảng
  // Màn riêng cho video bài giảng: xếp theo chương và mục của đề cương, mỗi video một thẻ có
  // ảnh bìa, thời lượng và dấu đã xem. Chương chưa có video thì nói rõ là chưa có, không để
  // trống. Trạng thái đã xem chỉ nằm trong máy người học.
  function khoa_video(tep) { return decodeURIComponent(tep.split('/').pop()).replace(/\.mp4$/, ''); }
  function ds_video_bg() {
    var ds = [];
    if (typeof VIDEO_GIOI_THIEU_HP !== 'undefined') ds.push({ ten: t('gt.video'), v: VIDEO_GIOI_THIEU_HP });
    BAI.forEach(function (b) {
      (b.baiGiang || []).forEach(function (x) { ds.push({ ten: ngu() === 'en' ? x.en : x.vi, v: x.video, chuong: b }); });
    });
    return ds;
  }
  function cuon_toi_chuong(id) {
    var n = document.getElementById('vd-' + id);
    if (n) n.scrollIntoView({ block: 'start' });
  }
  function the_video(ten, v, nhan) {
    var da = !!(luu.video_xem || {})[khoa_video(v.tep)];
    var a = el('button', 'the-video' + (da ? ' da-xem' : '')); a.type = 'button';
    var h = el('span', 'bia-video');
    if (v.bia) {
      var i = document.createElement('img');
      i.src = v.bia; i.alt = ''; i.loading = 'lazy'; i.width = 480; i.height = 270;
      h.appendChild(i);
    }
    h.appendChild(bieu_tuong('i-phat', 'phat'));
    if (v.giay) h.appendChild(el('span', 'dai', mmss(v.giay)));
    a.appendChild(h);
    var x = el('span', 'chu-video');
    if (nhan) x.appendChild(el('small', 'nhan', nhan));
    x.appendChild(el('b', null, ten));
    var cho = (luu.video_cho || {})[khoa_video(v.tep)];
    x.appendChild(el('small', null, da ? '✓ ' + t('vd.daxem')
      : (cho ? t('vd.dangxem') + ' ' + mmss(cho) : t('bai.baigiang.phu'))));
    a.appendChild(x);
    a.addEventListener('click', function () { xem_video(ten, v.tep, v.taiVe, v.chiViPhuDe); });
    return a;
  }
  function ve_video_bg(giu_cho) {
    var v = $('#khung'), cuon = window.scrollY;
    v.innerHTML = '';
    v.appendChild(mu(t('vd.tieude'), t('vd.mo'), { khung: './assets/icons/lop-hoc.jpg' }));
    var ds = ds_video_bg();
    var xem = ds.filter(function (x) { return (luu.video_xem || {})[khoa_video(x.v.tep)]; }).length;
    var tong = ds.reduce(function (s, x) { return s + (x.v.giay || 0); }, 0);

    var td = el('div', 'the vd-tien-do');
    var dong = el('div', 'vd-dong');
    dong.appendChild(el('b', null, t('vd.daxem') + ' ' + xem + '/' + ds.length + ' ' + t('vd.video')));
    dong.appendChild(el('small', null, t('vd.tong') + ' ' + Math.round(tong / 60) + ' ' + t('vd.phut')));
    td.appendChild(dong);
    var th = el('div', 'thanh'); var ruot = el('i');
    ruot.style.width = (ds.length ? Math.round(xem / ds.length * 100) : 0) + '%';
    th.appendChild(ruot); td.appendChild(th);
    var ke = ds.filter(function (x) { return !(luu.video_xem || {})[khoa_video(x.v.tep)]; })[0];
    if (ke) {
      var nut = el('button', 'nut chinh', (xem ? t('vd.tiep') : t('vd.batdau')) + ': ' + ke.ten); nut.type = 'button';
      nut.addEventListener('click', function () { xem_video(ke.ten, ke.v.tep, ke.v.taiVe, ke.v.chiViPhuDe); });
      td.appendChild(nut);
    } else if (ds.length) td.appendChild(el('p', 'vd-het', t('vd.het')));
    v.appendChild(td);

    if (typeof VIDEO_GIOI_THIEU_HP !== 'undefined') {
      var mo = el('section', 'vd-nhom');
      mo.appendChild(el('h2', null, t('vd.modau')));
      var l0 = el('div', 'luoi-video');
      l0.appendChild(the_video(t('gt.video'), VIDEO_GIOI_THIEU_HP));
      mo.appendChild(l0); v.appendChild(mo);
    }
    BAI.forEach(function (b) {
      var nh = el('section', 'vd-nhom'); nh.id = 'vd-' + b.id;
      nh.appendChild(el('h2', null, (ngu() === 'en' ? 'Chapter ' : 'Chương ') + b.so + ': ' + (ngu() === 'en' ? b.en : b.vi)));
      var co = b.baiGiang || [];
      if (!co.length) { nh.appendChild(el('p', 'vd-chua', t('vd.chua'))); v.appendChild(nh); return; }
      var l = el('div', 'luoi-video');
      co.forEach(function (x) { l.appendChild(the_video(ngu() === 'en' ? x.en : x.vi, x.video)); });
      if (b.tronChuong) l.appendChild(the_video(t('bai.baigiang.tron'), b.tronChuong, t('vd.motmach')));
      nh.appendChild(l);
      var sl = el('button', 'nut', t('vd.slide')); sl.type = 'button';
      sl.addEventListener('click', function () { di('bai'); ve_chi_tiet(b); });
      nh.appendChild(sl);
      v.appendChild(nh);
    });
    them_chan(v);
    if (giu_cho) window.scrollTo(0, cuon);
  }

  // ---------------------------------------------------------------- lớp 261b
  // Lịch dạy thật của hai lớp 261b (data/lop.js) — chỉ hiện trong đúng thời
  // gian dạy đợt này, tự ẩn sau buổi cuối cùng để không làm phiền các khoá
  // sau. "Buổi cuối cùng" tính trên CẢ HAI lớp vì hai lớp lệch lịch nhau.
  function lop_con_hieu() {
    if (!LOP) return false;
    var cuoi = 0;
    ['ly_thuyet', 'thuc_hanh'].forEach(function (k) {
      var l = LOP[k];
      if (!l) return;
      l.buoi.forEach(function (b) {
        var gio = new Date(b.ngay + 'T23:59:59').getTime();
        if (gio > cuoi) cuoi = gio;
      });
    });
    return !!cuoi && Date.now() <= cuoi;
  }

  function dinh_dang_ngay(iso) {
    var d = new Date(iso + 'T00:00:00');
    var thu_vi = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][d.getDay()];
    var thu_en = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];
    var dd = ('0' + d.getDate()).slice(-2), mm = ('0' + (d.getMonth() + 1)).slice(-2);
    return (ngu() === 'en' ? thu_en : thu_vi) + ', ' + dd + '/' + mm + '/' + d.getFullYear();
  }

  function ten_lop(ma) { return t(ma === 'ly_thuyet' ? 'tkb.lop.lythuyet' : 'tkb.lop.thuchanh'); }

  // Nhãn "Bài kiểm tra x/4" của một buổi — kt.thuocLop cho biết bài này THẬT
  // RA tính điểm cho lớp nào (vd. bài 3/4 làm ở buổi TH5 nhưng tính điểm lớp
  // lý thuyết). Khi lớp đang liệt kê buổi (lop_dang_xem) khác lớp sở hữu
  // điểm, phải ghi rõ "(tính điểm lớp ...)" ngay trên nhãn — không thì sinh
  // viên lớp đang xem dễ hiểu lầm đây là bài kiểm tra của chính lớp mình.
  function nhan_kiem_tra(kt, lop_dang_xem) {
    var hinh = ngu() === 'en' ? kt.hinhThucEn : kt.hinhThucVi;
    if (kt.thuocLop && kt.thuocLop !== lop_dang_xem) {
      return t('tkb.kiemtra.nhan.lop', { so: kt.so, hinh: hinh, lop: ten_lop(kt.thuocLop) });
    }
    return t('tkb.kiemtra.nhan', { so: kt.so, hinh: hinh });
  }

  // Buổi nào (của lớp nào) có dạy chương này — dùng ở trang chi tiết chương.
  function tkb_cho_chuong(id) {
    var ra = [];
    if (!LOP) return ra;
    ['ly_thuyet', 'thuc_hanh'].forEach(function (k) {
      var l = LOP[k];
      if (!l) return;
      l.buoi.forEach(function (b) { if ((b.chuong || []).indexOf(id) >= 0) ra.push({ lop: k, b: b }); });
    });
    return ra;
  }

  // Liên kết thẳng tới slide/video của một buổi — dựa vào chuong/trangDau/
  // gioiThieu/bai trong data/lop.js, để sinh viên bấm từ TKB là mở đúng chỗ
  // thay vì phải tự dò trong danh mục bài giảng theo chương.
  function hoc_lieu_buoi(b) {
    var ds = [];
    if (b.gioiThieu) ds.push({ loai: 'slide', bo: 'gt', trang: 1, nhan: t('tkb.hoclieu.gioithieu') });
    (b.chuong || []).forEach(function (cid) {
      var trang = (b.trangDau && b.trangDau[cid]) || 1;
      var ten_chuong = (ngu() === 'en' ? 'Chapter ' : 'Chương ') + cid.replace('ch', '');
      ds.push({ loai: 'slide', bo: cid, trang: trang, nhan: t('tkb.hoclieu.slide') + ' ' + ten_chuong });
    });
    if (b.bai) {
      var ch5 = BAI.filter(function (x) { return x.id === 'ch5'; })[0];
      var th = ch5 && ch5.thucHanh && ch5.thucHanh[{ th1: 0, th2: 1, th3: 2 }[b.bai]];
      if (th) {
        var ten_bai = ngu() === 'en' ? th.en : th.vi;
        ds.push({ loai: 'slide', bo: b.bai, trang: 1, taiVe: th.slide && th.slide.taiVe, nhan: t('tkb.hoclieu.slide') + ' ' + ten_bai });
        if (th.video) ds.push({ loai: 'video', tep: th.video.tep, taiVe: th.video.taiVe, nhan: t('tkb.hoclieu.video') + ' ' + ten_bai });
      }
    }
    return ds;
  }

  // Vẽ hàng nút học liệu (slide/video) của một buổi — dùng chung cho khối
  // "Lịch dạy" và khối tóm tắt ở trang chi tiết chương.
  function ve_hoc_lieu_buoi(b) {
    var ds = hoc_lieu_buoi(b);
    if (!ds.length) return null;
    var hang = el('div', 'tkb-hoclieu');
    ds.forEach(function (x) {
      var nut = el('button', 'nut-hoclieu', x.nhan); nut.type = 'button';
      nut.addEventListener('click', function () {
        if (x.loai === 'slide') xem_slide(x.nhan, x.bo, x.taiVe || null, x.trang);
        else xem_video(x.nhan, x.tep, x.taiVe || null);
      });
      hang.appendChild(nut);
    });
    return hang;
  }

  // Khối lịch dạy + cách tính điểm, hiện trên trang "Bài giảng" khi còn
  // trong thời gian dạy đợt 261b này (xem lop_con_hieu).
  function khoi_tkb() {
    if (!lop_con_hieu()) return null;
    var d = el('div', 'the tkb');
    d.appendChild(el('h3', null, t('tkb.tieude')));
    d.appendChild(el('p', 'rieng', t('tkb.mo')));
    ['ly_thuyet', 'thuc_hanh'].forEach(function (k) {
      var l = LOP[k];
      if (!l) return;
      var khoi = el('div', 'tkb-lop');
      khoi.appendChild(el('b', null, ten_lop(k) + ' · ' + t('tkb.malop') + ' ' + l.maNgan));
      khoi.appendChild(el('small', null, l.ma + ' · ' + l.phong + ' · ' + (ngu() === 'en' ? l.gioEn : l.gioVi)));
      var ds = el('div', 'tkb-ds');
      l.buoi.forEach(function (b) {
        var m = el('div', b.kiemTra ? 'tkb-buoi co-kt' : 'tkb-buoi');
        var tieu = el('b', null, t('tkb.buoi') + ' ' + b.so + ' - ' + dinh_dang_ngay(b.ngay));
        if (b.kiemTra) tieu.appendChild(el('span', 'nhan-kt', nhan_kiem_tra(b.kiemTra, k)));
        m.appendChild(tieu);
        m.appendChild(el('p', null, ngu() === 'en' ? b.enNoiDung : b.viNoiDung));
        var lk = ve_hoc_lieu_buoi(b);
        if (lk) m.appendChild(lk);
        ds.appendChild(m);
      });
      khoi.appendChild(ds);
      // Bài kết thúc học phần CỦA RIÊNG LỚP NÀY — đề cương không cho ngày cụ
      // thể nên hiện thành thẻ riêng, không rơi vào buổi nào liệt kê ở trên.
      // Lớp lý thuyết có đủ 4 bài kiểm tra (3 bài quá trình ở trên + bài này
      // = 4/4, mục A2–A3 đề cương) nên vẫn đánh số 4/4; lớp thực hành CHỈ có
      // một bài thi riêng (mục kthp bên dưới, không liên quan ba bài quá
      // trình của lớp lý thuyết — kể cả bài 3/4 làm ở buổi TH5 của chính lớp
      // này) nên KHÔNG đánh số x/4, tránh hiểu lầm lớp thực hành cũng có bốn
      // bài — xem ghi chú đầu data/lop.js.
      var theKet = el('div', 'tkb-buoi co-kt');
      var tieuKet = el('b', null, t('tkb.kthp.tieu'));
      tieuKet.appendChild(el('span', 'nhan-kt', k === 'ly_thuyet'
        ? t('tkb.kiemtra.nhan', { so: 4, hinh: ngu() === 'en' ? 'Final exam' : 'Thi cuối kỳ' })
        : t('tkb.kthpth.nhan')));
      theKet.appendChild(tieuKet);
      theKet.appendChild(el('p', null, t('tkb.kthp.luuy')));
      khoi.appendChild(theKet);
      var diem = el('div', 'tkb-diem');
      diem.appendChild(el('b', null, t('tkb.diem')));
      l.diem.forEach(function (x) {
        var p = el('p', null);
        p.appendChild(document.createTextNode((ngu() === 'en' ? x.en : x.vi) + ' - ' + x.tyLe + '%'));
        diem.appendChild(p);
      });
      khoi.appendChild(diem);
      d.appendChild(khoi);
    });
    var mo = el('button', 'nut chinh', '🪑 ' + t('lop.ao.mo')); mo.type = 'button';
    mo.style.marginTop = '14px';
    mo.addEventListener('click', xem_lop_ao);
    d.appendChild(mo);
    return d;
  }

  // Lớp học ảo: lưới chỗ ngồi theo đúng sơ đồ cô nhập (mặc định xếp tuần tự
  // theo TT nếu một buổi chưa có tuyChinh). Sinh viên tự chọn TT của mình ở
  // Hồ sơ để làm nổi bật đúng ô — chỉ trên máy của chính họ, xem data/lop.js.
  function xem_lop_ao() {
    if (!LOP) return;
    var k = khung_xem(t('lop.ao.mo'), null);
    // Nội dung là chữ/lưới ngắn, không phải ảnh hay video cần canh giữa cả
    // khung — đổi sang .than-rong để cuộn bình thường, không thì màn hẹp sẽ
    // thấy một khoảng trắng rất to phía trên do .than canh giữa theo chiều
    // cao cả khung (bằng chiều cao màn hình trên điện thoại).
    k.than.className = 'than than-rong';
    var b = el('div', 'lop-ao');
    b.appendChild(el('p', 'rieng', t('lop.ao.mo.phu')));

    var tab = el('div', 'chon');
    var noi = el('div');
    var hien = 'ly_thuyet';

    function ve() {
      Array.prototype.forEach.call(tab.children, function (x) {
        x.setAttribute('aria-pressed', x.dataset.lop === hien ? 'true' : 'false');
      });
      noi.innerHTML = '';
      var l = LOP[hien];
      if (!l) return;
      var cua_toi = luu.stt && luu.stt[hien];
      var moi_ban = (l.choNgoi && l.choNgoi.moiBan) || 2;
      // soDay/banMoiDay là khung phòng thật (3 dãy, tối đa 10 bàn/dãy) cô
      // Hương cho — đầy dãy 1 mới sang dãy 2, không phải ai ngồi đúng bàn nào.
      var so_day = (l.choNgoi && l.choNgoi.soDay) || 1;
      var ban_moi_day = (l.choNgoi && l.choNgoi.banMoiDay) || Math.ceil(l.siSo / moi_ban);
      // Luôn vẽ đủ soDay dãy, mỗi dãy đủ banMoiDay bàn — đúng khung phòng thật,
      // kể cả khi lớp chưa đông tới mức lấp hết (chỗ thừa vẽ trống, không ẩn
      // bớt dãy/bàn đi).
      var khung = el('div', 'lop-ao-day');
      var stt = 1;
      var ten_day = (l.choNgoi && l.choNgoi.tenDay) || [];
      for (var d = 0; d < so_day; d++) {
        var cot = el('div', 'lop-ao-cot');
        var nhan_day = t('lop.ao.day') + ' ' + (d + 1);
        if (ten_day[d]) nhan_day += ' - ' + (ngu() === 'en' ? ten_day[d].en : ten_day[d].vi);
        cot.appendChild(el('b', 'day-nhan', nhan_day));
        for (var ban = 0; ban < ban_moi_day; ban++) {
          var o_ban = el('div', 'ban');
          o_ban.appendChild(el('span', 'ban-nhan', t('lop.ao.ban') + ' ' + (d * ban_moi_day + ban + 1)));
          var hang = el('div', 'cho-day');
          for (var c = 0; c < moi_ban; c++) {
            var con_cho = stt <= l.siSo;
            var o = el('span', con_cho ? 'cho' : 'cho trong', con_cho ? String(stt) : '');
            if (con_cho && cua_toi === stt) { o.classList.add('toi'); o.title = t('lop.ao.toi'); }
            hang.appendChild(o);
            stt++;
          }
          o_ban.appendChild(hang);
          cot.appendChild(o_ban);
        }
        khung.appendChild(cot);
      }
      noi.appendChild(khung);
      // Chưa có sơ đồ thật của cô cho TỪNG buổi (xem ghi chú choNgoi trong
      // data/lop.js) nên luôn xếp tuần tự theo TT trong khung 3 dãy — nhắc rõ
      // để sinh viên không tưởng đây là đúng bàn mình ngồi trên lớp.
      noi.appendChild(el('p', 'rieng', t('lop.ao.chuaxep')));
    }
    ['ly_thuyet', 'thuc_hanh'].forEach(function (k2) {
      if (!LOP[k2]) return;
      var btn = el('button', null, ten_lop(k2) + ' · ' + LOP[k2].maNgan); btn.type = 'button';
      btn.dataset.lop = k2;
      btn.addEventListener('click', function () { hien = k2; ve(); });
      tab.appendChild(btn);
    });
    b.appendChild(tab);
    b.appendChild(noi);
    ve();
    k.than.appendChild(b);
  }

  // ---------------------------------------------------------------- bài giảng
  function ve_bai() {
    var v = $('#khung'); v.innerHTML = '';
    v.appendChild(mu(t('bai.tieude'), t('bai.mo'), { khung: './assets/icons/lop-hoc.jpg' }));
    v.appendChild(khoi_gioi_thieu_hp());
    var k_tkb = khoi_tkb();
    if (k_tkb) v.appendChild(k_tkb);
    var luoi = el('div', 'luoi');
    BAI.forEach(function (b) { luoi.appendChild(the_chuong(b, function () { ve_chi_tiet(b); })); });
    v.appendChild(luoi);
    them_chan(v);
  }

  // Ảnh bìa riêng cho bản tiếng Anh của ba chương đã có tư liệu minh hoạ phù
  // hợp (Chương 1, 2 chưa có nên vẫn dùng ảnh chung của cô).
  var BIA_CHUONG_EN = { ch3: './assets/icons/bia-ch3-en.jpg',
                         ch4: './assets/icons/bia-ch4-en.jpg',
                         ch5: './assets/icons/bia-ch5-en.jpg' };

  // Ảnh bìa tiếng Việt: tấm áp phích tóm tắt cả chương do cô Hương chọn,
  // dùng cho cả năm chương — khác BIA_CHUONG_EN (chỉ ba chương, ảnh minh
  // hoạ rời, không có chữ) vì chữ trên áp phích này là tiếng Việt, đưa sang
  // giao diện tiếng Anh sẽ lẫn ngôn ngữ nên không dùng chung.
  var BIA_CHUONG_VI = { ch1: './assets/icons/bia-ch1.jpg',
                         ch2: './assets/icons/bia-ch2.jpg',
                         ch3: './assets/icons/bia-ch3.jpg',
                         ch4: './assets/icons/bia-ch4.jpg',
                         ch5: './assets/icons/bia-ch5.jpg' };

  function ve_chi_tiet(b) {
    var v = $('#khung'); v.innerHTML = '';
    var bia = (ngu() === 'en' && BIA_CHUONG_EN[b.id]) ||
              (ngu() === 'vi' && BIA_CHUONG_VI[b.id]) ||
              './assets/icons/co-huong-chi.jpg';
    v.appendChild(mu((ngu() === 'en' ? 'Chapter ' : 'Chương ') + b.so + ': ' + (ngu() === 'en' ? b.en : b.vi),
                     ngu() === 'en' ? b.tomTatEn : b.tomTatVi,
                     { khung: bia }));

    if (lop_con_hieu()) {
      var ds_tkb = tkb_cho_chuong(b.id);
      if (ds_tkb.length) {
        var k_tkb = el('div', 'the tkb-chuong');
        k_tkb.appendChild(el('b', null, t('tkb.tieude')));
        ds_tkb.forEach(function (x) {
          var hop = el('div');
          var m = el('p', null);
          m.appendChild(document.createTextNode(ten_lop(x.lop) + ' · ' + t('tkb.buoi') + ' ' +
                        x.b.so + ' - ' + dinh_dang_ngay(x.b.ngay)));
          if (x.b.kiemTra) m.appendChild(el('span', 'nhan-kt', nhan_kiem_tra(x.b.kiemTra, x.lop)));
          hop.appendChild(m);
          var lk2 = ve_hoc_lieu_buoi(x.b);
          if (lk2) hop.appendChild(lk2);
          k_tkb.appendChild(hop);
        });
        v.appendChild(k_tkb);
      }
    }

    var the = el('div', 'the');
    var ds = el('div', 'tai-nguyen');

    // Mỗi mục là một nút mở trình xem ngay trong ứng dụng, không phải
    // đường dẫn tải tệp về máy.
    function muc_tn(bt, ten, phu, mo) {
      var a = el('button'); a.type = 'button';
      a.appendChild(bieu_tuong(bt, 'bt'));
      var x = el('span');
      x.appendChild(el('b', null, ten));
      x.appendChild(el('small', null, phu));
      a.appendChild(x);
      a.addEventListener('click', mo);
      return a;
    }
    function muc_slide(ten, s) {
      var n = slide_bo_dung(s.bo).so;
      return muc_tn('i-slide', ten, t('bai.slide.phu') + (n ? ' · ' + n + ' ' + t('xem.trangs') : ''),
                    function () { xem_slide(ten, s.bo, s.taiVe); });
    }
    function muc_video(ten, v) {
      return muc_tn('i-phat', ten, t('bai.video.phu'),
                    function () { xem_video(ten, v.tep, v.taiVe); });
    }

    if (b.slide) ds.appendChild(muc_slide(t('bai.slide'), b.slide));
    // Video bài giảng theo từng mục của đề cương, đặt ngay dưới slide vì người
    // học xem video rồi mới làm nhiệm vụ. Nhãn phụ riêng: nhóm này 720p và chỉ
    // có phụ đề tiếng Việt, không dùng chung câu «Full HD, hai phụ đề».
    // Từ 03/12/2026 video bài giảng có màn riêng («Video»): ở đây chỉ còn một dòng dẫn sang
    // đúng chương ấy, để danh sách học liệu của chương không dài thêm mỗi lần có video mới.
    if ((b.baiGiang || []).length) {
      ds.appendChild(muc_tn('i-phat', t('bai.baigiang'),
        b.baiGiang.length + ' ' + t('vd.video') + ' · ' + t('vd.sang'),
        function () { di('vd'); cuon_toi_chuong(b.id); }));
    }
    if (b.video) ds.appendChild(muc_video(t('bai.video'), b.video));
    (b.thucHanh || []).forEach(function (x) {
      var ten = ngu() === 'en' ? x.en : x.vi;
      if (x.slide) ds.appendChild(muc_slide(ten, x.slide));
      if (x.video) ds.appendChild(muc_video(ten + ': ' + t('bai.huongdan'), x.video));
    });
    if (b.id === 'ch5') {
      ds.appendChild(muc_tn('🧩', t('tt.ten'), t('tt.phu'),
                            function () { xem_the_thuc(t('tt.ten')); }));
    }
    the.appendChild(ds);

    var dh = el('div', 'dieu-huong');
    var ve_n = el('button', 'nut', t('kq.ve')); ve_n.type = 'button';
    ve_n.addEventListener('click', function () { di('bai'); });
    dh.appendChild(ve_n);
    var p = el('div', 'phai');
    var lam = el('button', 'nut chinh', t('bai.lambai')); lam.type = 'button';
    lam.addEventListener('click', function () { ve_thiet_lap(b.id); });
    p.appendChild(lam); dh.appendChild(p);
    the.appendChild(dh);

    v.appendChild(the);
    them_chan(v);
  }

  // ---------------------------------------------------------------- trình xem
  // Bấm vào học liệu là xem ngay trong ứng dụng: slide lật từng trang bằng ảnh,
  // video phát thẳng tại chỗ. Tệp gốc vẫn tải được qua đường dẫn nhỏ ở dưới.
  var dang_xem = null;

  function dong_xem() {
    if (!dang_xem) return;
    var v = dang_xem.querySelector('video');
    if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    dang_xem.remove();
    dang_xem = null;
    document.body.style.overflow = '';
  }

  function khung_xem(ten, tai_ve) {
    dong_xem();
    var n = el('div', 'xem');
    n.setAttribute('role', 'dialog');
    n.setAttribute('aria-modal', 'true');
    n.setAttribute('aria-label', ten);

    var hop = el('div', 'hop');
    var dinh = el('div', 'dinh');
    dinh.appendChild(el('b', null, ten));
    var x = el('button', 'dong', '✕'); x.type = 'button';
    x.setAttribute('aria-label', t('xem.dong'));
    x.title = t('xem.dong');
    x.addEventListener('click', dong_xem);
    dinh.appendChild(x);
    hop.appendChild(dinh);

    var than = el('div', 'than');
    // Không chặn được chụp màn hình thật (trình duyệt không có cách nào làm
    // vậy) — chỉ chặn menu chuột phải để đỡ tiện tay "Lưu ảnh/video" ngay
    // trong khung xem. Nói rõ điều này ở dòng .baove bên dưới, đừng để tưởng
    // đây là khoá thật.
    than.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    hop.appendChild(than);

    var day = el('div', 'day');
    hop.appendChild(day);

    // Tệp gốc chỉ dành cho người đã ghi danh; khách ghé ngang vẫn xem được
    // trọn vẹn ngay trong ứng dụng.
    if (tai_ve) day.appendChild(nut_tai(tai_ve));

    hop.appendChild(el('small', 'baove', t('xem.baove')));

    n.appendChild(hop);
    n.addEventListener('click', function (e) { if (e.target === n) dong_xem(); });
    document.body.appendChild(n);
    document.body.style.overflow = 'hidden';
    dang_xem = n;
    x.focus();
    return { hop: hop, than: than, day: day };
  }

  function xem_slide(ten, bo, tai_ve, trang_dau) {
    qua_cong('slide:' + slide_bo_dung(bo).bo, function () { mo_slide(ten, bo, tai_ve, trang_dau); });
  }
  function mo_slide(ten, bo, tai_ve, trang_dau) {
    var dung = slide_bo_dung(bo);
    bo = dung.bo;
    var so = dung.so;
    if (!so) {
      // Không có ảnh từng trang để mở khung xem — mở thẳng tệp gốc, nhưng
      // vẫn qua đúng cổng ghi danh như khi tải trong khung xem, không lách.
      window.open(tai_ve, '_blank', 'noopener');
      return;
    }
    var k = khung_xem(ten, tai_ve);
    // Mở đúng trang bắt đầu nội dung buổi (TKB) thay vì luôn trang 1 — xem
    // trangDau trong data/lop.js; vẫn kẹp trong khoảng hợp lệ phòng khi số
    // trang slide thay đổi mà quên cập nhật trangDau.
    var i = Math.min(so, Math.max(1, trang_dau || 1));

    var anh = el('img', 'trang');
    anh.alt = ''; anh.draggable = false;
    k.than.appendChild(anh);

    var dk = el('div', 'dieu-khien');
    var tr = el('button', 'nut nho', '‹'); tr.type = 'button';
    tr.setAttribute('aria-label', t('xem.truoc'));
    var sa = el('button', 'nut nho', '›'); sa.type = 'button';
    sa.setAttribute('aria-label', t('xem.sau'));
    var dem = el('span', 'dem');
    var thanh = el('input');
    thanh.type = 'range'; thanh.min = 1; thanh.max = so; thanh.step = 1;
    thanh.setAttribute('aria-label', t('xem.trang'));

    function hien() {
      anh.src = './assets/slides/' + bo + '/' + ('00' + i).slice(-3) + '.jpg';
      dem.textContent = t('xem.trang') + ' ' + i + '/' + so;
      thanh.value = i;
      tr.disabled = i === 1;
      sa.disabled = i === so;
      // nạp sẵn trang kế để lật không phải chờ
      if (i < so) new Image().src = './assets/slides/' + bo + '/' + ('00' + (i + 1)).slice(-3) + '.jpg';
    }
    function di_toi(n) { i = Math.min(so, Math.max(1, n)); hien(); }

    tr.addEventListener('click', function () { di_toi(i - 1); });
    sa.addEventListener('click', function () { di_toi(i + 1); });
    thanh.addEventListener('input', function () { di_toi(+thanh.value); });
    anh.addEventListener('click', function () { di_toi(i + 1); });

    dk.appendChild(tr); dk.appendChild(dem); dk.appendChild(sa); dk.appendChild(thanh);
    k.day.insertBefore(dk, k.day.firstChild);
    k.than._lat = di_toi;
    k.than._vi_tri = function () { return i; };
    hien();
  }

  // chi_vi: video chỉ có phụ đề tiếng Việt (video bài giảng) — không gắn rãnh
  // .en.vtt, kẻo trình duyệt đi tải một tệp không có và hiện nút phụ đề rỗng.
  function xem_video(ten, tep, tai_ve, chi_vi) {
    qua_cong('video:' + decodeURIComponent(tep.split('/').pop()).replace(/\.mp4$/, ''),
             function () { mo_video(ten, tep, tai_ve, chi_vi); });
  }
  function mo_video(ten, tep, tai_ve, chi_vi) {
    var k = khung_xem(ten, tai_ve);
    var v = document.createElement('video');
    // Nhớ chỗ đang xem và đánh dấu đã xem, chỉ trong máy người học (không gửi đi): xem được
    // 90% thì tính là đã xem, để khỏi phải ngồi hết đoạn nhạc kết. Mở lại thì phát tiếp.
    var khoa = khoa_video(tep), nho_luc = 0;
    v.addEventListener('loadedmetadata', function () {
      var cu = (luu.video_cho || {})[khoa];
      if (cu && cu > 5 && cu < v.duration - 5) v.currentTime = cu;
    });
    v.addEventListener('timeupdate', function () {
      if (!v.duration) return;
      if (v.currentTime / v.duration >= 0.9 && !(luu.video_xem || {})[khoa]) {
        luu.video_xem = luu.video_xem || {}; luu.video_xem[khoa] = hom_nay();
        if (luu.video_cho) delete luu.video_cho[khoa];
        ghi_luu();
        if (trang === 'vd') ve_video_bg(true);
      } else if (Math.abs(v.currentTime - nho_luc) >= 5 && !(luu.video_xem || {})[khoa]) {
        nho_luc = v.currentTime;
        luu.video_cho = luu.video_cho || {}; luu.video_cho[khoa] = Math.floor(nho_luc);
        ghi_luu();
      }
    });
    v.controls = true;
    v.preload = 'metadata';
    v.setAttribute('playsinline', '');
    // Bớt đường tải tắt qua chính thanh điều khiển của video — không chặn
    // được ai cố tình chụp màn hình hay quay lại bằng máy khác.
    v.setAttribute('controlsList', 'nodownload noremoteplayback');
    v.disablePictureInPicture = true;
    v.src = tep;
    // Phụ đề đặt cạnh video, cùng tên, đuôi .vi.vtt / .en.vtt. Bật sẵn để ai
    // xem ở chỗ đông người hoặc nghe không rõ vẫn theo được bài. Giọng đọc
    // trong video luôn là tiếng Việt; bản .en.vtt chỉ là phụ đề dịch, không
    // phải phụ đề bám sát tiếng nói như bản tiếng Việt.
    var pd_vi = document.createElement('track');
    pd_vi.kind = 'subtitles'; pd_vi.srclang = 'vi'; pd_vi.label = 'Tiếng Việt';
    pd_vi.src = tep.replace(/\.mp4$/, '.vi.vtt');
    var pd_en = document.createElement('track');
    pd_en.kind = 'subtitles'; pd_en.srclang = 'en'; pd_en.label = 'English';
    pd_en.src = tep.replace(/\.mp4$/, '.en.vtt');
    v.appendChild(pd_vi);
    if (!chi_vi) v.appendChild(pd_en);
    // Bật đúng phụ đề theo ngôn ngữ giao diện đang chọn lúc mở video. Nút
    // VI/EN nằm ở cột trái, bị khung xem (z-index 40, phủ kín màn hình) che
    // mất nên không đổi được trong lúc đang xem — không cần nghe sự kiện
    // đổi ngôn ngữ ở đây.
    // Video bài giảng: slide trong hình đã có chữ, phụ đề bật sẵn đè lên chữ ấy (giảng viên
    // xem trên điện thoại và yêu cầu bỏ, 03/12/2026). Tắt sẵn, nhưng vẫn giữ rãnh phụ đề để
    // ai nghe không rõ tự bật trong trình phát.
    if (chi_vi) pd_vi.track.mode = 'disabled';
    else {
      (ngu() === 'en' ? pd_en : pd_vi).track.mode = 'showing';
      (ngu() === 'en' ? pd_vi : pd_en).track.mode = 'hidden';
    }
    // Máy nào không phát được (thiếu bộ giải mã, mạng đứt) thì nói rõ và
    // đưa đường dẫn tải về, chứ không để khung đen im lặng.
    v.addEventListener('error', function () {
      var b = el('div', 'loi-xem');
      b.appendChild(el('b', null, t('xem.loi')));
      b.appendChild(el('p', null, t('xem.loi.phu')));
      // Vẫn qua đúng cổng ghi danh như nút tải bình thường, không lách qua
      // đường lỗi phát để có sẵn liên kết tải thẳng.
      var nut = nut_tai(tai_ve || tep);
      nut.classList.add('nut');
      b.appendChild(nut);
      k.than.innerHTML = '';
      k.than.appendChild(b);
    });
    k.than.appendChild(v);
    v.play().catch(function () {});   // trình duyệt chặn tự phát thì thôi
  }

  // ------------------------------------------------- bài tập thể thức văn bản
  // Chín thành phần và vị trí lấy đúng theo slide 5.2 của bài giảng Chương 5
  // (Nghị định 30/2020/NĐ-CP). Cách chơi là chạm chọn rồi chạm đặt — kéo thả
  // chuột không dùng được trên điện thoại, mà phần lớn sinh viên học bằng điện
  // thoại.
  var THE_THUC = [
    { ma: 1, o: 'o1', vi: 'Quốc hiệu và Tiêu ngữ', en: 'National title and motto',
      mau: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM · Độc lập – Tự do – Hạnh phúc' },
    { ma: 2, o: 'o2', vi: 'Tên cơ quan, tổ chức ban hành', en: 'Issuing body',
      mau: 'TÊN CƠ QUAN CHỦ QUẢN · TÊN CƠ QUAN BAN HÀNH' },
    { ma: 3, o: 'o3', vi: 'Số, ký hiệu của văn bản', en: 'Reference number',
      mau: 'Số: 15/QĐ-CTAP' },
    { ma: 4, o: 'o4', vi: 'Địa danh và thời gian ban hành', en: 'Place and date',
      mau: 'Vĩnh Long, ngày 05 tháng 12 năm 2026' },
    { ma: 5, o: 'o5', vi: 'Tên loại và trích yếu nội dung', en: 'Document type and subject',
      mau: 'QUYẾT ĐỊNH · Về việc mua sắm thiết bị văn phòng' },
    { ma: 6, o: 'o6', vi: 'Nội dung văn bản', en: 'Body of the document',
      mau: 'Căn cứ… · Điều 1… · Điều 2…' },
    { ma: 7, o: 'o7', vi: 'Chức vụ, họ tên, chữ ký người có thẩm quyền', en: 'Position, name and signature',
      mau: 'GIÁM ĐỐC · Nguyễn Văn A' },
    { ma: 8, o: 'o8', vi: 'Dấu, chữ ký số của cơ quan', en: 'Seal or digital signature',
      mau: '(chữ ký, dấu)' },
    { ma: 9, o: 'o9', vi: 'Nơi nhận', en: 'Recipients',
      mau: 'Nơi nhận: – Như Điều 3; – Lưu: VT.' }
  ];

  function xem_the_thuc(ten) {
    var k = khung_xem(ten, null);
    var dat = {};        // ô -> mã thành phần đang đặt
    var chon = null;     // mã thành phần đang cầm trên tay
    var da_cham = false;

    var b = el('div', 'the-thuc');

    var loi = el('div', 'loi-nhac');
    var ah = el('img');
    ah.src = './assets/icons/hoc-nhom.jpg'; ah.alt = '';
    loi.appendChild(ah);
    var lt = el('div');
    lt.appendChild(el('b', null, t('tt.nhac')));
    lt.appendChild(el('p', null, t('tt.nhac.phu')));
    loi.appendChild(lt);
    b.appendChild(loi);

    var san = el('div', 'san');

    // tờ A4 với chín ô đúng vị trí của sơ đồ trong bài giảng
    var to = el('div', 'to-a4');
    var o_dom = {};
    function them_o(ma_o, lop, nhan) {
      var d = el('div', 'o ' + lop);
      d.dataset.o = ma_o;
      d.appendChild(el('span', 'goi-y', nhan));
      d.addEventListener('click', function () { bam_o(ma_o); });
      o_dom[ma_o] = d;
      to.appendChild(d);
    }
    them_o('o2', 'tren-trai', t('tt.o.tren-trai'));
    them_o('o1', 'tren-phai', t('tt.o.tren-phai'));
    them_o('o3', 'duoi-trai', t('tt.o.duoi-trai'));
    them_o('o4', 'duoi-phai', t('tt.o.duoi-phai'));
    them_o('o5', 'giua', t('tt.o.giua'));
    them_o('o6', 'than-bai', t('tt.o.than'));
    them_o('o9', 'cuoi-trai', t('tt.o.cuoi-trai'));
    them_o('o7', 'cuoi-phai', t('tt.o.cuoi-phai'));
    them_o('o8', 'con-dau', t('tt.o.dau'));
    san.appendChild(to);

    // hộp chín khối thành phần
    var hop = el('div', 'hop-khoi');
    hop.appendChild(el('h4', null, t('tt.khoi')));
    var day = el('div', 'day-khoi');
    var khoi_dom = {};
    THE_THUC.forEach(function (x) {
      var n = el('button', 'khoi'); n.type = 'button';
      n.setAttribute('data-ma', x.ma); // để bộ kiểm tra chọn đúng khối bất kể đang hiện tiếng Việt hay tiếng Anh
      n.appendChild(el('b', null, ngu() === 'en' ? x.en : x.vi));
      n.appendChild(el('small', null, x.mau));
      n.addEventListener('click', function () { bam_khoi(x.ma); });
      khoi_dom[x.ma] = n;
      day.appendChild(n);
    });
    hop.appendChild(day);
    san.appendChild(hop);
    b.appendChild(san);

    function tim(ma) {
      for (var i = 0; i < THE_THUC.length; i++) if (THE_THUC[i].ma === ma) return THE_THUC[i];
      return null;
    }
    function da_dat(ma) {
      for (var o in dat) if (dat[o] === ma) return o;
      return null;
    }

    function bam_khoi(ma) {
      if (da_dat(ma)) return;
      chon = chon === ma ? null : ma;
      ve_lai();
    }
    function bam_o(ma_o) {
      if (dat[ma_o]) {            // bấm vào ô đã có thì nhấc khối ra
        chon = null;
        delete dat[ma_o];
      } else if (chon) {
        dat[ma_o] = chon;
        chon = null;
      }
      da_cham = false;
      ve_lai();
    }

    function ve_lai() {
      THE_THUC.forEach(function (x) {
        var n = khoi_dom[x.ma];
        n.classList.toggle('dang-cam', chon === x.ma);
        n.classList.toggle('da-dung', !!da_dat(x.ma));
        n.disabled = !!da_dat(x.ma);
      });
      Object.keys(o_dom).forEach(function (ma_o) {
        var d = o_dom[ma_o], ma = dat[ma_o];
        d.className = 'o ' + d.className.split(' ')[1];
        d.innerHTML = '';
        if (ma) {
          var x = tim(ma);
          var dung_o = x.o === ma_o;
          d.appendChild(el('span', 'ten-khoi', ngu() === 'en' ? x.en : x.vi));
          if (da_cham) {
            d.classList.add(dung_o ? 'dung' : 'sai');
            if (!dung_o) {
              // chỉ luôn thành phần lẽ ra thuộc ô này, để sinh viên sửa được
              var d_ok = null;
              THE_THUC.forEach(function (y) { if (y.o === ma_o) d_ok = y; });
              if (d_ok) d.appendChild(el('span', 'dap-dung',
                '→ ' + (ngu() === 'en' ? d_ok.en : d_ok.vi)));
            }
          }
        } else {
          d.appendChild(el('span', 'goi-y', o_dom[ma_o]._nhan));
          if (chon) d.classList.add('cho-tha');
        }
      });
      nut_cham.disabled = Object.keys(dat).length < THE_THUC.length;
    }

    var dh = el('div', 'dieu-huong');
    var lam_lai = el('button', 'nut', t('tt.lamlai')); lam_lai.type = 'button';
    lam_lai.addEventListener('click', function () {
      dat = {}; chon = null; da_cham = false; bao.textContent = ''; bao.className = 'bao';
      ve_lai();
    });
    dh.appendChild(lam_lai);
    var phai = el('div', 'phai');
    var nut_cham = el('button', 'nut chinh', t('tt.cham')); nut_cham.type = 'button';
    nut_cham.addEventListener('click', function () {
      da_cham = true;
      var dung = 0;
      THE_THUC.forEach(function (x) { if (dat[x.o] === x.ma) dung++; });
      if (dung > (luu.thethuc || 0)) { luu.thethuc = dung; ghi_luu(); }
      ghi_ngay_hoc();
      bao.textContent = t('tt.ketqua', { d: dung, n: THE_THUC.length }) +
        (dung === THE_THUC.length ? ' ' + t('tt.tron') : ' ' + t('tt.conlai'));
      bao.className = 'bao ' + (dung === THE_THUC.length ? 'tot' : 'chua');
      ve_lai();
    });
    phai.appendChild(nut_cham); dh.appendChild(phai);

    var bao = el('div', 'bao');
    b.appendChild(bao);
    b.appendChild(dh);

    // nhớ nhãn gợi ý của từng ô để vẽ lại sau khi nhấc khối ra
    Object.keys(o_dom).forEach(function (ma_o) {
      o_dom[ma_o]._nhan = o_dom[ma_o].querySelector('.goi-y').textContent;
    });

    k.than.className = 'than than-rong';
    k.than.appendChild(b);
    ve_lai();
  }

  // ---------------------------------------------------------------- ôn tập
  function ve_on() {
    var v = $('#khung'); v.innerHTML = '';
    v.appendChild(mu(t('on.tieude'), t('on.mo'), { khung: './assets/icons/co-huong-nghi.jpg' }));

    var kt = el('div', 'the the-thi');
    var kt_c = el('div');
    kt_c.appendChild(el('b', null, t('thi.the.tieude')));
    kt_c.appendChild(el('p', null, t(luu.thi && luu.thi.token ? 'thi.the.dang' : 'thi.the.mo')));
    kt.appendChild(kt_c);
    var kt_n = el('button', 'nut chinh', t(luu.thi && luu.thi.token ? 'thi.tieptuc' : 'thi.the.vao')); kt_n.type = 'button';
    kt_n.addEventListener('click', vao_thi);
    kt.appendChild(kt_n);
    v.appendChild(kt);

    var luoi = el('div', 'luoi');
    BAI.forEach(function (b) { luoi.appendChild(the_chuong(b, function () { ve_thiet_lap(b.id); })); });

    var tc = el('button', 'chuong'); tc.type = 'button';
    var so = el('span', 'so', '∑'); so.style.background = 'var(--coral-dam)';
    tc.appendChild(so);
    var g = el('span');
    g.appendChild(el('span', 'ten', t('on.tatca')));
    g.appendChild(el('span', 'phu', tong_cau() + ' ' + t('on.cau') + ' · ' + t('on.tatca.phu')));
    tc.appendChild(g);
    tc.addEventListener('click', function () { ve_thiet_lap('all'); });
    luoi.appendChild(tc);
    v.appendChild(luoi);

    if (dem_sao() > 0) {
      var box = el('div', 'the');
      box.style.marginTop = '14px';
      var b2 = el('button', 'nut chinh', '★  ' + t('on.dadanhdau') + '  (' + dem_sao() + ')');
      b2.type = 'button';
      b2.addEventListener('click', bat_dau_sao);
      box.appendChild(b2);
      v.appendChild(box);
    }
    them_chan(v);
  }

  function ve_thiet_lap(id) {
    cai.chuong = id;
    var v = $('#khung'); v.innerHTML = '';
    var toi_da = id === 'all' ? tong_cau() : bank(id).questions.length;
    v.appendChild(mu(id === 'all' ? t('on.tatca') : ten_chuong(id), null, false));

    var the = el('div', 'the');
    the.appendChild(bo_chon(t('tl.chedo'), [['on_tap', t('tl.ontap')], ['kiem_tra', t('tl.kiemtra')]],
      function () { return cai.che_do; }, function (g) { cai.che_do = g; }));

    var ms = [10, 20, 40].filter(function (n) { return n < toi_da; });
    ms.push(toi_da);
    if (cai.so_cau > toi_da) cai.so_cau = toi_da;
    the.appendChild(bo_chon(t('tl.socau'), ms.map(function (n) {
      return [n, n === toi_da ? t('tl.tatca') + ' ' + n : String(n)];
    }), function () { return cai.so_cau; }, function (g) { cai.so_cau = g; }));

    the.appendChild(bo_chon(t('tl.mucdo'), Object.keys(MUC).map(function (k) { return [k, t(MUC[k])]; }),
      function () { return cai.muc; }, function (g) {
        var i = cai.muc.indexOf(g);
        if (i < 0) cai.muc.push(g); else cai.muc.splice(i, 1);
      }, true));

    the.appendChild(bo_chon(t('tl.tron'), [[true, t('tl.trondap')], [false, t('tl.giunguyen')]],
      function () { return cai.tron; }, function (g) { cai.tron = g; }));

    var dh = el('div', 'dieu-huong');
    var q = el('button', 'nut', t('kq.ve')); q.type = 'button';
    q.addEventListener('click', function () { di(trang); });
    dh.appendChild(q);
    var p = el('div', 'phai');
    var bd = el('button', 'nut chinh', t('tl.batdau')); bd.type = 'button';
    bd.addEventListener('click', bat_dau);
    p.appendChild(bd); dh.appendChild(p);
    the.appendChild(dh);
    v.appendChild(the);
  }

  function bo_chon(ten, cac, lay, dat, nhieu) {
    var n = el('div', 'nhom');
    n.appendChild(el('b', null, ten));
    var d = el('div', 'chon');
    cac.forEach(function (c) {
      var b = el('button', null, c[1]); b.type = 'button';
      b._cn = function () {
        var h = lay();
        b.setAttribute('aria-pressed', (nhieu ? h.indexOf(c[0]) >= 0 : h === c[0]) ? 'true' : 'false');
      };
      b.addEventListener('click', function () {
        dat(c[0]);
        Array.prototype.forEach.call(d.children, function (x) { if (x._cn) x._cn(); });
      });
      b._cn();
      d.appendChild(b);
    });
    n.appendChild(d);
    return n;
  }

  // ---------------------------------------------------------------- phiên làm bài
  function gom() {
    var ds = [];
    KHO.forEach(function (b) {
      if (cai.chuong !== 'all' && b.id !== cai.chuong) return;
      b.questions.forEach(function (q, i) { ds.push({ q: q, chuong: b.id, chi_so: i }); });
    });
    if (cai.muc.length) ds = ds.filter(function (x) { return cai.muc.indexOf(x.q.level) >= 0; });
    if (cai.tron) ds = tron_mang(ds);
    return ds.slice(0, Math.min(cai.so_cau, ds.length));
  }

  function bat_dau() {
    var ds = gom();
    if (!ds.length) { alert(t('loi.khongloc')); return; }
    tao(ds, false);
  }

  function bat_dau_sao() {
    var dd = luu.danh_dau || {}, ds = [];
    KHO.forEach(function (b) {
      b.questions.forEach(function (q, i) {
        if (dd[b.id + ':' + i]) ds.push({ q: q, chuong: b.id, chi_so: i });
      });
    });
    if (!ds.length) return;
    cai.chuong = 'sao'; cai.che_do = 'on_tap';
    tao(tron_mang(ds), true);
  }

  function tao(ds, la_sao) {
    phien = {
      ds: ds.map(function (x) {
        return { goc: x, thu_tu: cai.tron ? tron_mang([0, 1, 2, 3]) : [0, 1, 2, 3], chon: null };
      }),
      vi_tri: 0, bat_dau: Date.now(), chi_sao: !!la_sao
    };
    ve_lam();
  }

  var bo_dem = null;
  function chay_dong_ho(o) {
    if (bo_dem) clearInterval(bo_dem);
    bo_dem = setInterval(function () {
      if (!o.isConnected || !phien) { clearInterval(bo_dem); bo_dem = null; return; }
      o.textContent = mmss(Math.floor((Date.now() - phien.bat_dau) / 1000));
    }, 1000);
  }

  function ve_lam() {
    var v = $('#khung'); v.innerHTML = '';
    var m = phien.ds[phien.vi_tri], q = m.goc.q;

    var td = el('div', 'tien-do');
    td.appendChild(el('span', null, t('lb.cau') + ' ' + (phien.vi_tri + 1) + '/' + phien.ds.length));
    var th = el('span', 'thanh'); var i = el('i');
    i.style.width = (phien.vi_tri / phien.ds.length * 100) + '%';
    th.appendChild(i); td.appendChild(th);
    var dh_o = el('span', null, mmss(Math.floor((Date.now() - phien.bat_dau) / 1000)));
    td.appendChild(dh_o);
    v.appendChild(td);
    chay_dong_ho(dh_o);

    var the = el('div', 'the');
    var hang = el('div');
    hang.style.cssText = 'display:flex;align-items:flex-start;gap:10px';
    var trai = el('div'); trai.style.flex = '1';
    trai.appendChild(el('span', 'muc-do', t(MUC[q.level] || q.level)));
    if (cai.chuong === 'all' || phien.chi_sao) {
      var c = el('span', 'muc-do', ten_chuong(m.goc.chuong));
      c.style.cssText += ';margin-left:7px;background:var(--mat-2)';
      trai.appendChild(c);
    }
    trai.appendChild(el('div', 'cau', cau_q(q)));
    hang.appendChild(trai);

    var khoa = m.goc.chuong + ':' + m.goc.chi_so;
    var sao = el('button', 'danh-dau', '★'); sao.type = 'button';
    sao.title = t('lb.danhdau');
    sao.setAttribute('aria-label', t('lb.danhdau'));
    sao.setAttribute('aria-pressed', (luu.danh_dau || {})[khoa] ? 'true' : 'false');
    sao.addEventListener('click', function () {
      luu.danh_dau = luu.danh_dau || {};
      if (luu.danh_dau[khoa]) delete luu.danh_dau[khoa]; else luu.danh_dau[khoa] = 1;
      ghi_luu();
      sao.setAttribute('aria-pressed', luu.danh_dau[khoa] ? 'true' : 'false');
    });
    hang.appendChild(sao);
    the.appendChild(hang);

    var day = el('div', 'dap-an');
    m.thu_tu.forEach(function (goc_i, hien_i) {
      var b = el('button'); b.type = 'button';
      b.appendChild(el('span', 'ky', KY[hien_i]));
      b.appendChild(el('span', null, cau_a(q, goc_i)));
      if (m.chon !== null) {
        b.disabled = true;
        if (cai.che_do === 'on_tap') {
          if (goc_i === q.correct) b.dataset.tt = 'dung';
          else if (hien_i === m.chon) b.dataset.tt = 'sai';
        } else if (hien_i === m.chon) b.dataset.tt = 'chon';
      }
      b.addEventListener('click', function () {
        if (m.chon !== null && cai.che_do === 'on_tap') return;
        m.chon = hien_i; ve_lam();
      });
      day.appendChild(b);
    });
    the.appendChild(day);

    if (m.chon !== null && cai.che_do === 'on_tap' && cau_explain(q)) {
      var g = el('div', 'giai-thich');
      var dung = m.thu_tu[m.chon] === q.correct;
      g.innerHTML = '<b>' + thoat(t(dung ? 'lb.chinhxac' : 'lb.chuadung')) + '</b>' + thoat(cau_explain(q));
      the.appendChild(g);
    }

    var dh = el('div', 'dieu-huong');
    var tr = el('button', 'nut', t('lb.truoc')); tr.type = 'button';
    tr.disabled = phien.vi_tri === 0;
    tr.addEventListener('click', function () { phien.vi_tri--; ve_lam(); });
    dh.appendChild(tr);
    var p = el('div', 'phai');
    var th_n = el('button', 'nut nho', t('lb.thoat')); th_n.type = 'button';
    th_n.addEventListener('click', function () { if (confirm(t('loi.thoat'))) di(trang); });
    p.appendChild(th_n);
    var cuoi = phien.vi_tri === phien.ds.length - 1;
    var ti = el('button', 'nut chinh', cuoi ? t('lb.ketqua') : t('lb.sau')); ti.type = 'button';
    ti.disabled = cai.che_do === 'on_tap' && m.chon === null;
    ti.addEventListener('click', function () {
      if (cuoi) ve_ket_qua(); else { phien.vi_tri++; ve_lam(); }
    });
    p.appendChild(ti); dh.appendChild(p);
    the.appendChild(dh);
    v.appendChild(the);
  }

  // ---------------------------------------------------------------- kết quả
  function ve_ket_qua() {
    var giay = Math.floor((Date.now() - phien.bat_dau) / 1000);
    var dung = 0, theo = {}, sai = [];
    phien.ds.forEach(function (m) {
      var q = m.goc.q, d = m.chon !== null && m.thu_tu[m.chon] === q.correct;
      theo[q.level] = theo[q.level] || { d: 0, t: 0 };
      theo[q.level].t++;
      if (d) { dung++; theo[q.level].d++; } else sai.push(m);
    });
    var ty = Math.round(dung / phien.ds.length * 100);
    luu.tong_lam = (luu.tong_lam || 0) + phien.ds.length;
    ghi_ngay_hoc();
    if (cai.chuong !== 'all' && cai.chuong !== 'sao') {
      var cu = luu[cai.chuong] || {};
      if (ty > (cu.ty || -1)) { luu[cai.chuong] = { ty: ty, ngay: Date.now() }; ghi_luu(); }
    }

    var v = $('#khung'); v.innerHTML = '';
    var the = el('div', 'the');
    the.style.textAlign = 'center';
    var vong = el('div', 'diem-vong');
    vong.appendChild(el('span', null, ty + '%'));
    the.appendChild(vong);
    var mo = el('p', null, t('kq.dung') + ' ' + dung + '/' + phien.ds.length +
      ' · ' + t('kq.thoigian') + ' ' + mmss(giay));
    mo.style.cssText = 'color:var(--chu-mo)';
    the.appendChild(mo);

    var o = el('div', 'o-so');
    Object.keys(MUC).forEach(function (k) {
      if (!theo[k]) return;
      var d = el('div');
      d.appendChild(el('b', null, theo[k].d + '/' + theo[k].t));
      d.appendChild(el('span', null, t(MUC[k])));
      o.appendChild(d);
    });
    the.appendChild(o);

    var kn = el('div', 'ket-nv');
    kn.appendChild(el('div', 'bong', t(ty >= 80 ? 'nv.gioi' : (ty >= 50 ? 'nv.kha' : 'nv.canco'))));
    var ai = el('img');
    // đạt từ 80% thì cô Hương giơ cúp chúc mừng
    if (ty >= 80) { ai.src = './assets/icons/co-huong-cup.jpg'; ai.className = 'canh-anh'; }
    else ai.src = './assets/icons/co-huong-di.png';
    ai.alt = '';
    kn.appendChild(ai);
    the.appendChild(kn);

    v.appendChild(the);

    if (sai.length) {
      v.appendChild(el('h2', 'muc', t('kq.xemlai', { n: sai.length })));
      var ds = el('div', 'xem-lai');
      sai.forEach(function (m) {
        var q = m.goc.q, d = el('details');
        d.appendChild(el('summary', null, cau_q(q)));
        var g = el('div', 'ghi');
        if (m.chon !== null) {
          var p1 = el('p');
          p1.innerHTML = thoat(t('kq.banchon')) + ': <span class="s">' + thoat(cau_a(q, m.thu_tu[m.chon])) + '</span>';
          g.appendChild(p1);
        } else g.appendChild(el('p', null, t('kq.chuatraloi')));
        var p2 = el('p');
        p2.innerHTML = thoat(t('kq.dapandung')) + ': <span class="d">' + thoat(cau_a(q, q.correct)) + '</span>';
        g.appendChild(p2);
        if (cau_explain(q)) {
          var p3 = el('p');
          p3.innerHTML = '<b style="color:var(--chinh)">' + thoat(t('kq.visao')) + '</b>' + thoat(cau_explain(q));
          g.appendChild(p3);
        }
        d.appendChild(g); ds.appendChild(d);
      });
      v.appendChild(ds);
    }

    var dh = el('div', 'dieu-huong');
    var ve_n = el('button', 'nut', t('kq.ve')); ve_n.type = 'button';
    ve_n.addEventListener('click', function () { di('nha'); });
    dh.appendChild(ve_n);
    var p = el('div', 'phai');
    if (sai.length) {
      var ls = el('button', 'nut', t('kq.lamlaisai')); ls.type = 'button';
      var chi_sao = phien.chi_sao;
      var lai_ds = sai.map(function (m) { return m.goc; });
      ls.addEventListener('click', function () { cai.che_do = 'on_tap'; tao(lai_ds, chi_sao); });
      p.appendChild(ls);
    }
    var lm = el('button', 'nut chinh', t('kq.lammoi')); lm.type = 'button';
    var sao_ = phien.chi_sao;
    lm.addEventListener('click', function () { if (sao_) bat_dau_sao(); else bat_dau(); });
    p.appendChild(lm); dh.appendChild(p);
    v.appendChild(dh);
  }

  // ---------------------------------------------------------------- hồ sơ
  // Bảng phác thảo có xếp hạng lớp và bảng vàng — những thứ đó bắt buộc phải
  // có máy chủ và tài khoản sinh viên. Ở đây mọi con số đều tính từ dữ liệu
  // nằm sẵn trên máy người học, nên không thu thập gì của ai.
  var HUY_HIEU = [
    { ma: 'khoihanh', bt: '🌱', dat: function (s) { return s.da > 0; } },
    { ma: 'chamchi', bt: '🔥', dat: function (s) { return s.chuoi >= 3; } },
    { ma: 'benbi', bt: '⛰️', dat: function (s) { return s.chuoi >= 7; } },
    { ma: 'motsach', bt: '📚', dat: function (s) { return s.da >= 5; } },
    { ma: 'xuatsac', bt: '⭐', dat: function (s) { return s.cao >= 90; } },
    { ma: 'thethuc', bt: '🧩', dat: function (s) { return s.tt === 9; } },
    { ma: 'tronven', bt: '🏆', dat: function (s) { return s.dat80 >= 5; } }
  ];

  function so_lieu() {
    var da = KHO.filter(function (b) { return (luu[b.id] || {}).ty != null; });
    return {
      da: da.length,
      cao: da.reduce(function (m, b) { return Math.max(m, luu[b.id].ty); }, 0),
      dat80: da.filter(function (b) { return luu[b.id].ty >= 80; }).length,
      tb: da.length ? Math.round(da.reduce(function (s, b) { return s + luu[b.id].ty; }, 0) / da.length) : null,
      chuoi: chuoi_ngay(),
      buoi: (luu.ngay || []).length,
      lam: luu.tong_lam || 0,
      tt: luu.thethuc || 0
    };
  }

  // ================================================================ máy chủ
  // Từ tháng 12/2026 ứng dụng CÓ gửi dữ liệu về máy chủ, ở đúng hai việc và chỉ
  // hai việc ấy: (1) nhật ký mở slide/video — email, tên, tên học liệu, giờ mở;
  // (2) bài kiểm tra có điểm — email, mã số sinh viên, điểm, bài làm, số lần rời
  // màn hình. Điểm ôn tập, câu đánh dấu, giấy ghi nhận vẫn chỉ nằm trên máy.
  // Thêm việc gửi thứ ba thì phải sửa chinh-sach.html, README, CLAUDE.md và mục
  // Data safety trên Google Play cùng lúc. Mã máy chủ: supabase/functions/ec1103.
  var MAY_CHU = 'https://zkjgtvmwgrejmwapirwe.supabase.co/functions/v1/ec1103';
  function goi(than) {
    return fetch(MAY_CHU, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(than)
    }).then(function (r) { return r.json(); });
  }

  // --- nhật ký mở tài liệu: gửi được thì gửi, không thì xếp hàng gửi sau.
  // Không bao giờ chặn việc xem vì mất mạng — ứng dụng vẫn phải chạy ngoại tuyến.
  var dang_gui = false;
  function gui_hang_cho() {
    var h = luu.cho_gui || [];
    if (dang_gui || !h.length) return;
    dang_gui = true;
    goi(h[0]).then(function (r) {
      dang_gui = false;
      // máy chủ từ chối (dữ liệu hỏng) thì cũng bỏ, kẻo một dòng hỏng chặn cả hàng
      luu.cho_gui = (luu.cho_gui || []).slice(1); ghi_luu();
      gui_hang_cho();
    }, function () { dang_gui = false; });
  }
  function ghi_mo(tai_lieu) {
    if (!da_ghi_danh()) return;
    luu.cho_gui = (luu.cho_gui || []).concat([{
      viec: 'tai_lieu', email: luu.ghi_danh.email, ten: luu.ghi_danh.ten,
      tai_lieu: tai_lieu, client_ts: new Date().toISOString()
    }]).slice(-60);
    ghi_luu();
    gui_hang_cho();
  }
  // Cổng trước khi mở slide/video: ghi danh xong mới mở, và mỗi lần mở đều ghi nhận.
  function qua_cong(tai_lieu, mo) {
    if (da_ghi_danh()) { ghi_mo(tai_lieu); mo(); }
    else mo_ghi_danh(function () { ghi_mo(tai_lieu); mo(); });
  }

  // ================================================================ bài kiểm tra có điểm
  // Khác phần ôn tập: đề do máy chủ cấp hạt giống, giờ tính theo hạn của máy chủ,
  // mỗi sinh viên một lượt, điểm gửi về giảng viên.
  // Giới hạn phải nói thật: ngân hàng câu hỏi kèm đáp án nằm công khai trong ứng
  // dụng và điểm do máy người làm tự chấm rồi gửi lên, nên bài này chỉ đáng tin
  // khi làm tại lớp có người coi. Máy chủ giữ lại bài làm để đối chiếu khi cần.
  var dang_thi = false, dem_thi = null;
  var MA_BAI = 'kt1';

  // Bộ sinh số có hạt giống: tải lại trang vẫn ra đúng đề và đúng thứ tự đáp án cũ.
  function ngau(hat) {
    var a = hat >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function tron_hat(a, r) {
    var m = a.slice();
    for (var i = m.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1)), x = m[i]; m[i] = m[j]; m[j] = x;
    }
    return m;
  }
  function de_thi(th) {
    var r = ngau(th.seed), kho = [];
    KHO.forEach(function (b) {
      if (th.chuong.indexOf(b.id) < 0) return;
      b.questions.forEach(function (q, i) { kho.push({ q: q, chuong: b.id, chi_so: i }); });
    });
    return tron_hat(kho, r).slice(0, th.so_cau).map(function (x) {
      return { goc: x, thu_tu: tron_hat([0, 1, 2, 3], r) };
    });
  }
  function con_lai(th) { return Math.floor((Date.parse(th.han) - (Date.now() + (th.lech || 0))) / 1000); }
  function loi_thi(r) {
    var k = 'thi.loi.' + ((r && r.ly_do) || 'mang');
    var s = t(k);
    return s === k ? t('thi.loi.may_chu') : s;
  }

  document.addEventListener('visibilitychange', function () {
    if (!dang_thi || !document.hidden || !luu.thi || !luu.thi.token) return;
    luu.thi.roi = (luu.thi.roi || 0) + 1; ghi_luu();
  });

  function vao_thi() {
    phien = null; dang_thi = false;
    var th = luu.thi;
    if (th && th.token) {
      if (th.cho_nop || con_lai(th) <= 0) nop_thi(); else ve_thi_lam();
      return;
    }
    ve_thi_vao();
  }

  function ve_thi_vao(bao) {
    var v = $('#khung'); v.innerHTML = '';
    v.appendChild(mu(t('thi.tieude'), t('thi.mo'), { khung: './assets/icons/co-huong-nghi.jpg' }));
    var the = el('div', 'the');
    var form = document.createElement('form'); form.className = 'phieu'; form.noValidate = true;
    function o_nhap(nhan, kieu, goi_y, gia_tri) {
      var b = el('label', 'o'); b.appendChild(el('span', null, nhan));
      var i = document.createElement('input');
      i.type = kieu; i.placeholder = goi_y; i.value = gia_tri || ''; i.maxLength = 80;
      b.appendChild(i); form.appendChild(b); return i;
    }
    var cu = luu.thi || {};
    var o_mail = o_nhap(t('gd.email'), 'email', t('gd.email.goiy'), cu.email || (luu.ghi_danh || {}).email);
    var o_ms = o_nhap(t('thi.mssv'), 'text', t('thi.mssv.goiy'), cu.mssv);
    o_ms.autocomplete = 'off';
    form.appendChild(el('p', 'rieng', t('thi.rieng')));
    var loi = el('p', 'loi-gd', bao || ''); form.appendChild(loi);
    var hang = el('div', 'nut-hang');
    var gui = el('button', 'nut chinh', t('thi.kiemtra')); gui.type = 'submit';
    var ve_n = el('button', 'nut', t('lb.thoat')); ve_n.type = 'button';
    ve_n.addEventListener('click', function () { di('on'); });
    hang.appendChild(gui); hang.appendChild(ve_n); form.appendChild(hang);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var mail = o_mail.value.trim().toLowerCase(), ms = o_ms.value.trim();
      if (!mail || !ms) { loi.textContent = t('thi.loi.thieu'); return; }
      gui.disabled = true; loi.textContent = t('thi.dangtai');
      goi({ viec: 'trang_thai', email: mail, mssv: ms, quiz_id: MA_BAI }).then(function (r) {
        gui.disabled = false;
        if (!r.ok) { loi.textContent = loi_thi(r); return; }
        luu.thi = { email: mail, mssv: ms }; ghi_luu();
        ve_thi_tt(r);
      }, function () { gui.disabled = false; loi.textContent = loi_thi(null); });
    });
    the.appendChild(form); v.appendChild(the);
    them_chan(v);
  }

  function the_diem(diem, tong) {
    var the = el('div', 'the'); the.style.textAlign = 'center';
    var vong = el('div', 'diem-vong');
    vong.appendChild(el('span', null, diem + '/' + tong));
    the.appendChild(vong);
    var p = el('p', null, t('thi.kq.thang10') + ' ' + (Math.round(diem / tong * 100) / 10).toFixed(1));
    p.style.cssText = 'color:var(--chu-mo)';
    the.appendChild(p);
    the.appendChild(el('p', 'rieng', t('thi.kq.dagui')));
    return the;
  }

  function ve_thi_tt(r) {
    var v = $('#khung'); v.innerHTML = '';
    v.appendChild(mu(t('thi.tieude'), luu.thi.email, { khung: './assets/icons/co-huong-nghi.jpg' }));
    var ve_n = el('button', 'nut', t('lb.thoat')); ve_n.type = 'button';
    ve_n.addEventListener('click', function () { di('on'); });
    if (r.ket_qua) {
      var td = the_diem(r.ket_qua.diem, r.ket_qua.tong);
      td.appendChild(ve_n); v.appendChild(td); them_chan(v); return;
    }
    var the = el('div', 'the');
    var loi = el('p', 'loi-gd');
    // Mã phòng thi do giảng viên đọc tại lớp; không lưu xuống máy, mỗi lần bắt đầu gõ lại.
    var o_phong = document.createElement('input');
    o_phong.type = 'text'; o_phong.maxLength = 40; o_phong.autocomplete = 'off';
    o_phong.setAttribute('autocapitalize', 'characters');
    function o_ma_phong() {
      var nh = el('label', 'o o-phong'); nh.appendChild(el('span', null, t('thi.maphong')));
      o_phong.placeholder = t('thi.maphong.goiy');
      nh.appendChild(o_phong); return nh;
    }
    function nut_bat_dau(nhan) {
      var b = el('button', 'nut chinh', nhan); b.type = 'button';
      b.addEventListener('click', function () {
        if (!o_phong.value.trim()) { loi.textContent = t('thi.loi.thieu_ma_phong'); o_phong.focus(); return; }
        b.disabled = true;
        goi({ viec: 'bat_dau', email: luu.thi.email, mssv: luu.thi.mssv, quiz_id: MA_BAI,
              ma_phong: o_phong.value.trim() }).then(function (x) {
          if (!x.ok) { b.disabled = false; loi.textContent = loi_thi(x); return; }
          luu.thi = {
            email: luu.thi.email, mssv: luu.thi.mssv, token: x.token, seed: x.seed, han: x.han,
            // đồng hồ máy sinh viên có thể lệch: mọi phép tính giờ đều quy về giờ máy chủ
            lech: Date.parse(x.bay_gio) - Date.now(),
            so_cau: x.so_cau, chuong: x.chuong, chon: [], roi: 0, vi_tri: 0
          };
          ghi_luu(); ve_thi_lam();
        }, function () { b.disabled = false; loi.textContent = loi_thi(null); });
      });
      return b;
    }
    var hang = el('div', 'nut-hang'); hang.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:14px';
    if (r.dang_lam) {
      the.appendChild(el('p', null, t('thi.tt.danglam')));
      var ph1 = el('div', 'phieu'); ph1.appendChild(o_ma_phong()); the.appendChild(ph1);
      hang.appendChild(nut_bat_dau(t('thi.tieptuc')));
    } else if (r.het_gio_chua_nop || r.da_lam >= r.toi_da) {
      the.appendChild(el('p', null, t('thi.tt.hetgio')));
    } else if (!r.dang_mo) {
      the.appendChild(el('p', null, t('thi.tt.chuamo')));
    } else {
      the.appendChild(el('h2', null, r.tieu_de));
      var ul = el('ul', 'luat-thi');
      [t('thi.luat.1').replace('{n}', r.so_cau).replace('{p}', r.phut), t('thi.luat.2'),
       t('thi.luat.3'), t('thi.luat.4')].forEach(function (s) { ul.appendChild(el('li', null, s)); });
      the.appendChild(ul);
      var ph2 = el('div', 'phieu'); ph2.appendChild(o_ma_phong()); the.appendChild(ph2);
      hang.appendChild(nut_bat_dau(t('thi.batdau')));
    }
    hang.appendChild(ve_n);
    the.appendChild(loi); the.appendChild(hang);
    v.appendChild(the); them_chan(v);
  }

  function ve_thi_lam() {
    var th = luu.thi;
    if (!th || !th.token) { ve_thi_vao(); return; }
    dang_thi = true;
    var ds = de_thi(th);
    if (th.vi_tri >= ds.length) th.vi_tri = 0;
    var m = ds[th.vi_tri], q = m.goc.q;
    var v = $('#khung'); v.innerHTML = '';

    var td = el('div', 'tien-do');
    td.appendChild(el('span', null, t('lb.cau') + ' ' + (th.vi_tri + 1) + '/' + ds.length));
    var da = th.chon.filter(function (x) { return x != null; }).length;
    var tha = el('span', 'thanh'); var i = el('i');
    i.style.width = (da / ds.length * 100) + '%'; tha.appendChild(i); td.appendChild(tha);
    var dh_o = el('b', 'dong-ho-thi', mmss(Math.max(0, con_lai(th))));
    td.appendChild(dh_o); v.appendChild(td);
    if (dem_thi) clearInterval(dem_thi);
    dem_thi = setInterval(function () {
      if (!dang_thi || !luu.thi || !luu.thi.token) { clearInterval(dem_thi); dem_thi = null; return; }
      var c = con_lai(luu.thi);
      if (dh_o.isConnected) { dh_o.textContent = mmss(Math.max(0, c)); dh_o.classList.toggle('gap', c <= 120); }
      if (c <= 0) { clearInterval(dem_thi); dem_thi = null; nop_thi(); }
    }, 1000);

    var the = el('div', 'the');
    the.appendChild(el('div', 'cau', cau_q(q)));
    var day = el('div', 'dap-an');
    m.thu_tu.forEach(function (goc_i, hien_i) {
      var b = el('button'); b.type = 'button';
      b.appendChild(el('span', 'ky', KY[hien_i]));
      b.appendChild(el('span', null, cau_a(q, goc_i)));
      if (th.chon[th.vi_tri] === hien_i) b.dataset.tt = 'chon';
      b.addEventListener('click', function () { th.chon[th.vi_tri] = hien_i; ghi_luu(); ve_thi_lam(); });
      day.appendChild(b);
    });
    the.appendChild(day);

    var dhg = el('div', 'dieu-huong');
    var tr = el('button', 'nut', t('lb.truoc')); tr.type = 'button';
    tr.disabled = th.vi_tri === 0;
    tr.addEventListener('click', function () { th.vi_tri--; ghi_luu(); ve_thi_lam(); });
    dhg.appendChild(tr);
    var p = el('div', 'phai');
    var nop = el('button', 'nut nho', t('thi.nop')); nop.type = 'button';
    nop.addEventListener('click', function () {
      var thieu = ds.length - da;
      if (confirm(thieu ? t('thi.nop.hoi.thieu').replace('{n}', thieu) : t('thi.nop.hoi'))) nop_thi();
    });
    p.appendChild(nop);
    if (th.vi_tri < ds.length - 1) {
      var ti = el('button', 'nut chinh', t('lb.sau')); ti.type = 'button';
      ti.addEventListener('click', function () { th.vi_tri++; ghi_luu(); ve_thi_lam(); });
      p.appendChild(ti);
    }
    dhg.appendChild(p); the.appendChild(dhg);
    v.appendChild(the);

    // bảng số câu: thấy ngay câu nào chưa làm, bấm để nhảy tới
    var bs = el('div', 'the bang-cau');
    ds.forEach(function (_, k) {
      var b = el('button', null, String(k + 1)); b.type = 'button';
      if (th.chon[k] != null) b.dataset.tt = 'xong';
      if (k === th.vi_tri) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () { th.vi_tri = k; ghi_luu(); ve_thi_lam(); });
      bs.appendChild(b);
    });
    v.appendChild(bs);
    if (th.roi) v.appendChild(el('p', 'rieng', t('thi.roi').replace('{n}', th.roi)));
  }

  function nop_thi() {
    var th = luu.thi;
    if (!th || !th.token) return;
    dang_thi = false;
    if (dem_thi) { clearInterval(dem_thi); dem_thi = null; }
    th.cho_nop = true; ghi_luu();
    var ds = de_thi(th), diem = 0;
    var dap = ds.map(function (m, k) {
      var c = th.chon[k], goc_i = c == null ? -1 : m.thu_tu[c];
      if (goc_i === m.goc.q.correct) diem++;
      return [m.goc.chuong, m.goc.chi_so, goc_i];
    });
    var v = $('#khung'); v.innerHTML = '';
    var the = el('div', 'the');
    var bao = el('p', null, t('thi.dangnop')); the.appendChild(bao);
    v.appendChild(the);
    function xong(d, tg) {
      luu.thi = { email: th.email, mssv: th.mssv }; ghi_luu();
      v.innerHTML = '';
      var td = the_diem(d, tg);
      var ve_n = el('button', 'nut', t('lb.thoat')); ve_n.type = 'button';
      ve_n.addEventListener('click', function () { di('on'); });
      td.appendChild(ve_n); v.appendChild(td); them_chan(v);
    }
    function hong(r) {
      // Giữ nguyên bài làm trên máy: mất mạng lúc nộp thì bấm nộp lại, không làm lại từ đầu.
      bao.textContent = loi_thi(r) + ' ' + t('thi.nop.giu');
      var lai = el('button', 'nut chinh', t('thi.nop.lai')); lai.type = 'button';
      lai.addEventListener('click', nop_thi);
      the.appendChild(lai);
    }
    goi({
      viec: 'nop', email: th.email, mssv: th.mssv, quiz_id: MA_BAI, token: th.token,
      diem: diem, tong: ds.length, roi_man_hinh: th.roi || 0, dap_an: dap
    }).then(function (r) {
      if (r.ok) { xong(r.diem, r.tong); return; }
      if (r.ly_do === 'khong_co_luot') {
        // máy chủ đã có bài nộp của lượt này (nộp hai lần, hoặc giảng viên đã cho làm lại)
        luu.thi = { email: th.email, mssv: th.mssv }; ghi_luu();
        ve_thi_vao(t('thi.loi.khong_co_luot')); return;
      }
      hong(r);
    }, function () { hong(null); });
  }

  // ================================================================ quản trị
  // Email và mã quản trị chỉ giữ trong bộ nhớ lúc trang đang mở, không ghi xuống máy.
  var qt = null;
  function tai_csv(ten, hang) {
    var s = '﻿' + hang.map(function (h) {
      return h.map(function (o) { return '"' + String(o == null ? '' : o).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv;charset=utf-8' }));
    a.download = ten; document.body.appendChild(a); a.click(); a.remove();
  }
  function gio_vn(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' +
           ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function goi_qt(viec, them) {
    var than = { viec: viec, email: qt.email, ma: qt.ma, quiz_id: MA_BAI };
    Object.keys(them || {}).forEach(function (k) { than[k] = them[k]; });
    return goi(than);
  }

  // Tài liệu giảng dạy (kế hoạch dạy, giáo án, kịch bản thu âm) — chỉ đọc,
  // lấy thẳng từ docs/ trong kho (một nguồn duy nhất, không chép lại nội
  // dung vào tệp JS nào để khỏi lệch nhau khi sửa). Chỉ tiếng Việt. Chỉ
  // hiện sau khi đăng nhập quản trị ở ve_quan_tri(), không phải màn riêng.
  var TAI_LIEU_GV = [
    { tep: 'GIAO-AN-THEO-TIET-261b.md', ten: 'Giáo án theo tiết — mười buổi lý thuyết' },
    { tep: 'KE-HOACH-DAY-THEO-VIDEO-261b.md', ten: 'Kế hoạch dạy theo video' },
    { tep: 'LICH-TRINH-261b-EC1103-2.md', ten: 'Lịch trình giảng dạy 261b' },
    { tep: 'KICH-BAN-THU-AM-BUOI-1-2.md', ten: 'Kịch bản thu âm — buổi 1, 2' },
    { tep: 'KICH-BAN-THU-AM-CHUONG-2-5.md', ten: 'Kịch bản thu âm — Chương 2 đến 5' },
    { tep: 'HUONG-DAN-ZENODO.md', ten: 'Hướng dẫn đưa ComDraft lên Zenodo' }
  ];

  // Bộ chuyển Markdown sang HTML rất gọn — chỉ đủ cho đúng cú pháp các tệp
  // trong docs/ (tiêu đề #/##/###, bảng, gạch ngang ---, danh sách -, đậm
  // **, nghiêng *, mã `, liên kết [,]()); không phải trình dịch Markdown
  // đầy đủ. Nội dung lấy từ tệp trong kho (đáng tin), không phải SV gõ vào,
  // nên dùng innerHTML ở nơi gọi là an toàn.
  function md_sang_html(md) {
    function thoat(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function inline(s) {
      s = thoat(s);
      s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
      s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
      s = s.replace(/\*([^*]+)\*/g, '<i>$1</i>');
      s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
      return s;
    }
    var dong = md.replace(/\r\n/g, '\n').split('\n');
    var ra = [], i = 0;
    while (i < dong.length) {
      var d = dong[i];
      var mDe = d.match(/^(#{1,3})\s+(.*)$/);
      if (mDe) { var c = mDe[1].length + 1; ra.push('<h' + c + '>' + inline(mDe[2]) + '</h' + c + '>'); i++; continue; }
      if (/^-{3,}\s*$/.test(d)) { ra.push('<hr>'); i++; continue; }
      if (/^\s*\|/.test(d)) {
        var hb = [];
        while (i < dong.length && /^\s*\|/.test(dong[i])) { hb.push(dong[i]); i++; }
        var ob = '<table class="md-bang"><tbody>';
        hb.forEach(function (h, idx) {
          if (idx === 1 && /^[\s|:-]+$/.test(h)) return;
          var o = h.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map(function (x) { return x.trim(); });
          var the_ = idx === 0 ? 'th' : 'td';
          ob += '<tr>' + o.map(function (x) { return '<' + the_ + '>' + inline(x) + '</' + the_ + '>'; }).join('') + '</tr>';
        });
        ra.push(ob + '</tbody></table>');
        continue;
      }
      if (/^[-*]\s/.test(d)) {
        var muc = [];
        while (i < dong.length && /^[-*]\s/.test(dong[i])) { muc.push('<li>' + inline(dong[i].replace(/^[-*]\s+/, '')) + '</li>'); i++; }
        ra.push('<ul>' + muc.join('') + '</ul>');
        continue;
      }
      if (d.trim() === '') { i++; continue; }
      var doan = [d]; i++;
      while (i < dong.length && dong[i].trim() !== '' && !/^(#{1,3})\s/.test(dong[i]) &&
             !/^\s*\|/.test(dong[i]) && !/^[-*]\s/.test(dong[i]) && !/^-{3,}\s*$/.test(dong[i])) {
        doan.push(dong[i]); i++;
      }
      ra.push('<p>' + inline(doan.join(' ')) + '</p>');
    }
    return ra.join('');
  }

  // Mở một tệp trong docs/ ngay trong khung xem — lấy nội dung bằng fetch vì
  // app không gói sẵn nội dung các tệp này (một nguồn duy nhất là docs/).
  function xem_tai_lieu_gv(tep, ten) {
    var k = khung_xem(ten, null);
    k.than.className = 'than than-rong';
    var o = el('div', 'md-doc');
    o.appendChild(el('p', 'rieng', t('qt.tailieu.dangtai')));
    k.than.appendChild(o);
    fetch('./docs/' + tep).then(function (res) {
      if (!res.ok) throw new Error('http ' + res.status);
      return res.text();
    }).then(function (vb) {
      o.innerHTML = md_sang_html(vb);
    }).catch(function () {
      o.innerHTML = ''; o.appendChild(el('p', 'rieng', t('qt.tailieu.loi')));
    });
  }

  function ve_quan_tri(r, bao) {
    phien = null; dang_thi = false;
    var v = $('#khung'); v.innerHTML = '';
    v.appendChild(mu(t('qt.tieude'), t('qt.mo'), false));
    var loi = el('p', 'loi-gd', bao || '');
    if (!qt || !r) {
      var the = el('div', 'the');
      var form = document.createElement('form'); form.className = 'phieu'; form.noValidate = true;
      var b1 = el('label', 'o'); b1.appendChild(el('span', null, t('qt.email')));
      var o_mail = document.createElement('input'); o_mail.type = 'email'; o_mail.autocomplete = 'off';
      b1.appendChild(o_mail); form.appendChild(b1);
      var b2 = el('label', 'o'); b2.appendChild(el('span', null, t('qt.ma')));
      var o_ma = document.createElement('input'); o_ma.type = 'password'; o_ma.autocomplete = 'off';
      b2.appendChild(o_ma); form.appendChild(b2);
      form.appendChild(loi);
      var gui = el('button', 'nut chinh', t('qt.vao')); gui.type = 'submit';
      form.appendChild(gui);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        qt = { email: o_mail.value.trim().toLowerCase(), ma: o_ma.value };
        goi_qt('qt_xem').then(function (x) {
          if (!x.ok) { qt = null; loi.textContent = t('qt.loi.' + (x.ly_do === 'chua_cau_hinh' ? 'chua_cau_hinh' : 'tu_choi')); return; }
          ve_quan_tri(x);
        }, function () { qt = null; loi.textContent = loi_thi(null); });
      });
      the.appendChild(form); v.appendChild(the); them_chan(v);
      return;
    }
    function lam(viec, them) {
      goi_qt(viec, them).then(function (x) {
        if (x.ok) ve_quan_tri(x); else ve_quan_tri(r, loi_thi(x));
      }, function () { ve_quan_tri(r, loi_thi(null)); });
    }
    var theo = {};
    r.luot.forEach(function (l) { theo[l.email] = l; });
    var da_nop = r.luot.filter(function (l) { return l.submitted_at; }).length;

    var the1 = el('div', 'the');
    the1.appendChild(el('h2', null, r.quiz.title));
    the1.appendChild(el('p', null, (r.dang_mo ? t('qt.dangmo') + ' ' + gio_vn(r.quiz.mo_den) : t('qt.dangdong')) +
      ' · ' + t('qt.danop') + ' ' + da_nop + '/' + r.sinh_vien.length +
      ' · ' + t('qt.luotmo') + ' ' + r.so_luot_mo_tai_lieu +
      (r.dang_mo && r.quiz.ma_phong ? ' · ' + t('qt.maphong') + ': ' + r.quiz.ma_phong : '')));
    var h1 = el('div', 'nut-hang'); h1.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;align-items:center';
    var o_phut = document.createElement('input'); o_phut.type = 'number'; o_phut.min = 5; o_phut.max = 1440; o_phut.value = 60;
    o_phut.className = 'o-phut'; o_phut.setAttribute('aria-label', t('qt.phutmo'));
    var o_mp = document.createElement('input'); o_mp.type = 'text'; o_mp.maxLength = 40; o_mp.autocomplete = 'off';
    o_mp.className = 'o-phut o-mp'; o_mp.placeholder = t('qt.maphong'); o_mp.setAttribute('aria-label', t('qt.maphong'));
    var mo_b = el('button', 'nut chinh nho', t('qt.mobai')); mo_b.type = 'button';
    mo_b.addEventListener('click', function () {
      if (o_mp.value.trim().length < 4) { loi.textContent = t('qt.loi.maphong'); o_mp.focus(); return; }
      lam('qt_mo', { phut_mo: +o_phut.value || 60, ma_phong: o_mp.value.trim() });
    });
    var dong_b = el('button', 'nut nho', t('qt.dongbai')); dong_b.type = 'button';
    dong_b.addEventListener('click', function () { lam('qt_dong'); });
    var tai_b = el('button', 'nut nho', t('qt.tailai')); tai_b.type = 'button';
    tai_b.addEventListener('click', function () { lam('qt_xem'); });
    h1.appendChild(mo_b); h1.appendChild(o_phut); h1.appendChild(el('span', null, t('qt.phut')));
    h1.appendChild(o_mp);
    h1.appendChild(dong_b); h1.appendChild(tai_b);
    the1.appendChild(h1); the1.appendChild(loi);
    v.appendChild(the1);

    var the2 = el('div', 'the'); the2.style.marginTop = '14px';
    var cuon = el('div', 'bang-cuon');
    var bg = el('table', 'bang-qt');
    var dau = el('tr');
    ['qt.c.mssv', 'qt.c.ten', 'qt.c.diem', 'qt.c.nop', 'qt.c.roi', ''].forEach(function (k) {
      var th_ = el('th', null, k ? t(k) : ''); th_.scope = 'col'; dau.appendChild(th_);
    });
    bg.appendChild(dau);
    r.sinh_vien.forEach(function (s) {
      var l = theo[s.email], h = el('tr');
      h.appendChild(el('td', null, s.student_no));
      var o_ten = el('td', null, s.full_name || ''); o_ten.appendChild(el('small', null, s.email)); h.appendChild(o_ten);
      h.appendChild(el('td', null, l && l.submitted_at ? l.score + '/' + l.total : (l ? t('qt.danglam') : '–')));
      h.appendChild(el('td', null, l && l.submitted_at ? gio_vn(l.submitted_at) + (l.nop_tre ? ' ⚠' : '') : ''));
      h.appendChild(el('td', null, l ? String(l.integrity_violations) : ''));
      var o_n = el('td');
      if (l) {
        var b = el('button', 'nut nho', t('qt.lamlai')); b.type = 'button';
        b.addEventListener('click', function () {
          if (confirm(t('qt.lamlai.hoi').replace('{ten}', s.full_name || s.email))) lam('qt_lam_lai', { sinh_vien: s.email });
        });
        o_n.appendChild(b);
      }
      h.appendChild(o_n); bg.appendChild(h);
    });
    cuon.appendChild(bg); the2.appendChild(cuon);
    if (!r.sinh_vien.length) the2.appendChild(el('p', 'rieng', t('qt.chualop')));
    var h2 = el('div', 'nut-hang'); h2.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:12px';
    var csv1 = el('button', 'nut nho', t('qt.csv.diem')); csv1.type = 'button';
    csv1.addEventListener('click', function () {
      // Cột và cách ghi theo đúng tệp kết quả của EnQuiz (Bài, Họ tên, MSSV, Điểm, Tổng câu,
      // % đúng, Thời điểm nộp, Rời màn hình) để hai học phần mở ra cùng một dạng bảng; thêm
      // các cột EnQuiz không có ở phía sau. Khác EnQuiz một chỗ có chủ ý: xếp theo mã số sinh
      // viên như phiếu điểm của trường và giữ cả bạn chưa làm, để chép điểm không lệch dòng.
      function gio_day(iso) { return iso ? new Date(iso).toLocaleString('vi-VN') : ''; }
      var hang = [['Bài', 'Họ tên', 'MSSV', 'Điểm', 'Tổng câu', '% đúng', 'Thời điểm nộp', 'Rời màn hình',
                   'Thang 10', 'Email', 'Lớp', 'Bắt đầu', 'Nộp trễ', 'Tình trạng']];
      r.sinh_vien.forEach(function (s) {
        var l = theo[s.email] || {}, co = !!l.submitted_at;
        hang.push([r.quiz.title, s.full_name || s.email, s.student_no, co ? l.score : '', co ? l.total : '',
          co && l.total ? Math.round(l.score / l.total * 100) + '%' : '', gio_day(l.submitted_at),
          l.started_at ? l.integrity_violations : '',
          co && l.total ? (Math.round(l.score / l.total * 100) / 10).toFixed(1) : '',
          s.email, s.class_code, gio_day(l.started_at), co ? (l.nop_tre ? 'có' : 'không') : '',
          co ? 'đã nộp' : (l.started_at ? 'đang làm hoặc hết giờ chưa nộp' : 'chưa làm')]);
      });
      tai_csv('ec1103-' + MA_BAI + '-diem.csv', hang);
    });
    var csv2 = el('button', 'nut nho', t('qt.csv.tailieu')); csv2.type = 'button';
    csv2.addEventListener('click', function () {
      goi_qt('qt_tai_lieu').then(function (x) {
        if (!x.ok) { loi.textContent = loi_thi(x); return; }
        tai_csv('ec1103-nhat-ky-tai-lieu.csv', [['email', 'ho_ten', 'tai_lieu', 'luc']].concat(
          x.tai_lieu.map(function (d) { return [d.email, d.ten, d.tai_lieu, d.created_at]; })));
      }, function () { loi.textContent = loi_thi(null); });
    });
    h2.appendChild(csv1); h2.appendChild(csv2); the2.appendChild(h2);
    v.appendChild(the2);

    // Danh sách sinh viên ghi danh: dùng lại đúng dữ liệu của nút tải CSV ở trên
    // (qt_tai_lieu, bảng ec1103_doc_opens) nhưng xem ngay trong app thay vì phải
    // tải tệp về mở. Gộp theo email vì một người mở nhiều slide/video ra nhiều
    // dòng nhật ký — xem trực tiếp thì cần danh sách NGƯỜI, không phải danh sách
    // LƯỢT MỞ. Tải riêng khi bấm nút (không tải cùng lúc với qt_xem) vì có thể
    // tới 5000 dòng, nặng hơn hẳn phần còn lại của màn quản trị.
    var the_gd = el('div', 'the'); the_gd.style.marginTop = '14px';
    the_gd.appendChild(el('h2', null, t('qt.ghidanh.tieude')));
    the_gd.appendChild(el('p', 'rieng', t('qt.ghidanh.mo')));
    var khung_gd = el('div');
    var xem_gd = el('button', 'nut nho', t('qt.ghidanh.xem')); xem_gd.type = 'button';
    xem_gd.addEventListener('click', function () {
      xem_gd.disabled = true; xem_gd.textContent = t('qt.tailieu.dangtai');
      goi_qt('qt_tai_lieu').then(function (x) {
        xem_gd.remove();
        if (!x.ok) { khung_gd.appendChild(el('p', 'loi-gd', loi_thi(x))); return; }
        var theo = {};
        x.tai_lieu.forEach(function (d) {
          var g = theo[d.email];
          if (!g) g = theo[d.email] = { ten: d.ten, email: d.email, so: 0, dau: d.created_at, cuoi: d.created_at };
          g.so++;
          // Nhật ký máy chủ trả về mới nhất trước (created_at giảm dần) nên dòng đầu
          // gặp mỗi email đã là lần mở GẦN NHẤT — lấy luôn tên ở đó cho đúng hiện tại,
          // phòng khi người học đổi tên tự khai giữa các lần ghi danh.
          if (d.created_at > g.cuoi) g.cuoi = d.created_at;
          if (d.created_at < g.dau) { g.dau = d.created_at; }
        });
        var ds = Object.keys(theo).map(function (k) { return theo[k]; })
          .sort(function (a, b) { return a.cuoi < b.cuoi ? 1 : -1; });
        if (!ds.length) { khung_gd.appendChild(el('p', 'rieng', t('qt.ghidanh.trong'))); return; }
        var cuon = el('div', 'bang-cuon');
        var bg = el('table', 'bang-qt');
        var dau_hang = el('tr');
        ['qt.c.ten', 'qt.ghidanh.solan', 'qt.ghidanh.daumo', 'qt.ghidanh.cuoimo'].forEach(function (k) {
          var th_ = el('th', null, t(k)); th_.scope = 'col'; dau_hang.appendChild(th_);
        });
        bg.appendChild(dau_hang);
        ds.forEach(function (g) {
          var h = el('tr');
          var o_ten = el('td', null, g.ten || ''); o_ten.appendChild(el('small', null, g.email)); h.appendChild(o_ten);
          h.appendChild(el('td', null, String(g.so)));
          h.appendChild(el('td', null, gio_vn(g.dau)));
          h.appendChild(el('td', null, gio_vn(g.cuoi)));
          bg.appendChild(h);
        });
        cuon.appendChild(bg); khung_gd.appendChild(cuon);
      }, function () { xem_gd.remove(); khung_gd.appendChild(el('p', 'loi-gd', loi_thi(null))); });
    });
    khung_gd.appendChild(xem_gd);
    the_gd.appendChild(khung_gd);
    v.appendChild(the_gd);

    var the3 = el('div', 'the o-ten'); the3.style.marginTop = '14px';
    the3.appendChild(el('label', null, t('qt.nhap')));
    the3.appendChild(el('p', 'rieng', t('qt.nhap.mo')));
    var o_lop = document.createElement('input'); o_lop.type = 'text'; o_lop.placeholder = '261b_EC1103_2'; o_lop.maxLength = 60;
    o_lop.setAttribute('aria-label', t('qt.nhap.lop'));
    var o_ds = document.createElement('textarea'); o_ds.rows = 6; o_ds.className = 'o-ds';
    o_ds.setAttribute('aria-label', t('qt.nhap'));
    o_ds.placeholder = 'sv01@vlute.edu.vn, 23001234, Nguyễn Thị Lan';
    var nhap_b = el('button', 'nut chinh nho', t('qt.nhap.gui')); nhap_b.type = 'button';
    nhap_b.addEventListener('click', function () {
      // nhận cả dấu phẩy, chấm phẩy lẫn tab — dán thẳng từ Excel là cột cách nhau bằng tab
      var ds = o_ds.value.split(/\r?\n/).map(function (d) {
        var c = d.split(/\t|;|,/).map(function (x) { return x.trim(); });
        return { email: c[0], mssv: c[1], ten: c.slice(2).join(' ') };
      }).filter(function (x) { return x.email && x.mssv; });
      if (!ds.length) { loi.textContent = t('qt.nhap.loi'); return; }
      lam('qt_nhap_lop', { danh_sach: ds, lop: o_lop.value.trim() });
    });
    the3.appendChild(o_lop); the3.appendChild(o_ds);
    var h3 = el('div', 'nut-hang'); h3.appendChild(nhap_b); the3.appendChild(h3);
    v.appendChild(the3);

    var the4 = el('div', 'the'); the4.style.marginTop = '14px';
    the4.appendChild(el('h2', null, t('qt.tailieu.tieude')));
    the4.appendChild(el('p', 'rieng', t('qt.tailieu.mo')));
    var ds4 = el('div', 'ds-tailieu');
    TAI_LIEU_GV.forEach(function (x) {
      var b = el('button', 'nut nho', x.ten); b.type = 'button';
      b.addEventListener('click', function () { xem_tai_lieu_gv(x.tep, x.ten); });
      ds4.appendChild(b);
    });
    the4.appendChild(ds4);
    v.appendChild(the4);

    them_chan(v);
  }

  function ve_ho_so() {
    var v = $('#khung'); v.innerHTML = '';
    var s = so_lieu();
    v.appendChild(mu(t('hs.tieude'), t('hs.mo'), { khung: './assets/icons/co-huong-cup.jpg' }));

    // tên người học — tuỳ chọn, chỉ nằm trên máy này
    var the_ten = el('div', 'the o-ten');
    var nhan = el('label', null, t('hs.ten'));
    nhan.setAttribute('for', 'o-ten');
    the_ten.appendChild(nhan);
    var o = el('input'); o.id = 'o-ten'; o.type = 'text'; o.maxLength = 60;
    o.placeholder = t('hs.ten.goiy');
    o.value = luu.ten || '';
    o.addEventListener('change', function () {
      luu.ten = o.value.trim(); ghi_luu();
    });
    the_ten.appendChild(o);
    the_ten.appendChild(el('p', 'rieng', t('hs.rieng')));
    v.appendChild(the_ten);

    // TT (số thứ tự) của riêng người học trong từng lớp 261b, chỉ để làm nổi
    // bật đúng ô của mình khi mở Lớp học ảo — xem ghi chú ở data/lop.js.
    if (LOP) {
      var the_stt = el('div', 'the o-ten');
      the_stt.appendChild(el('label', null, t('hs.stt.nhan')));
      luu.stt = luu.stt || {};
      ['ly_thuyet', 'thuc_hanh'].forEach(function (k) {
        var l = LOP[k];
        if (!l) return;
        var hang = el('div', 'stt-hang');
        hang.appendChild(el('span', null, ten_lop(k) + ' · ' + l.maNgan));
        var sel = el('select');
        var trong = el('option', null, t('hs.stt.chuachon')); trong.value = '';
        sel.appendChild(trong);
        for (var i = 1; i <= l.siSo; i++) {
          var op = el('option', null, String(i)); op.value = String(i);
          sel.appendChild(op);
        }
        sel.value = luu.stt[k] || '';
        sel.addEventListener('change', function (k2, sel2) { return function () {
          if (sel2.value) luu.stt[k2] = +sel2.value; else delete luu.stt[k2];
          ghi_luu();
        }; }(k, sel));
        hang.appendChild(sel);
        the_stt.appendChild(hang);
      });
      the_stt.appendChild(el('p', 'rieng', t('hs.stt.rieng')));
      v.appendChild(the_stt);
    }

    // --- ghi danh
    var the_gd = el('div', 'the o-ten');
    the_gd.appendChild(el('label', null, t('gd.muc')));
    if (da_ghi_danh()) {
      var p = el('p', 'da-gd');
      p.appendChild(el('b', null, luu.ghi_danh.ten));
      p.appendChild(document.createTextNode(' · ' + luu.ghi_danh.email));
      the_gd.appendChild(p);
      var hg = el('div', 'nut-hang');
      var sua = el('button', 'nut nho', t('gd.sua')); sua.type = 'button';
      sua.addEventListener('click', function () { mo_ghi_danh(ve_ho_so); });
      var huy = el('button', 'nut nho', t('gd.huy')); huy.type = 'button';
      huy.addEventListener('click', function () {
        if (!confirm(t('gd.huy.hoi'))) return;
        delete luu.ghi_danh; ghi_luu(); ve_ho_so();
      });
      hg.appendChild(sua); hg.appendChild(huy);
      the_gd.appendChild(hg);
    } else {
      the_gd.appendChild(el('p', 'rieng', t('gd.chua')));
      var mo_n = el('button', 'nut chinh', t('gd.gui')); mo_n.type = 'button';
      mo_n.addEventListener('click', function () { mo_ghi_danh(ve_ho_so); });
      the_gd.appendChild(mo_n);
    }
    v.appendChild(the_gd);
    var qt_n = el('button', 'nut nho loi-qt', t('qt.vao.nut')); qt_n.type = 'button';
    qt_n.addEventListener('click', function () { ve_quan_tri(); });
    the_gd.appendChild(qt_n);

    var os = el('div', 'o-so');
    [[s.da + '/' + KHO.length, 'nha.dalam'],
     [s.tb == null ? '–' : s.tb + '%', 'nha.trungbinh'],
     [String(s.lam), 'hs.dalam'],
     [String(s.chuoi), 'hs.chuoi'],
     [String(s.buoi), 'hs.buoi'],
     [String(dem_sao()), 'nha.danhdau']].forEach(function (x) {
      var d = el('div');
      d.appendChild(el('b', null, x[0]));
      d.appendChild(el('span', null, t(x[1])));
      os.appendChild(d);
    });
    var the_so = el('div', 'the'); the_so.appendChild(os);
    v.appendChild(the_so);

    v.appendChild(el('h2', 'muc', t('hs.huyhieu')));
    var luoi_hh = el('div', 'huy-hieu');
    HUY_HIEU.forEach(function (h) {
      var co = h.dat(s);
      var d = el('div', 'hh' + (co ? '' : ' khoa'));
      d.appendChild(el('span', 'bt', co ? h.bt : '🔒'));
      d.appendChild(el('b', null, t('hh.' + h.ma)));
      d.appendChild(el('small', null, t('hh.' + h.ma + '.phu')));
      luoi_hh.appendChild(d);
    });
    v.appendChild(luoi_hh);

    v.appendChild(el('h2', 'muc', t('hs.giay')));
    var hop_g = el('div', 'the');
    var xong = BAI.filter(function (b) { return ((luu[b.id] || {}).ty || 0) >= 80; });
    if (!xong.length) {
      hop_g.appendChild(el('p', 'rieng', t('hs.giay.chua')));
    } else {
      var ds = el('div', 'tai-nguyen');
      xong.forEach(function (b) {
        var n = el('button'); n.type = 'button';
        n.appendChild(bieu_tuong('i-giay', 'bt'));
        var x = el('span');
        x.appendChild(el('b', null, (ngu() === 'en' ? 'Chapter ' : 'Chương ') + b.so +
                                    ': ' + (ngu() === 'en' ? b.en : b.vi)));
        x.appendChild(el('small', null, t('hs.giay.dat', { d: luu[b.id].ty })));
        n.appendChild(x);
        n.addEventListener('click', function () { xem_giay(b); });
        ds.appendChild(n);
      });
      hop_g.appendChild(ds);
    }
    hop_g.appendChild(el('p', 'rieng', t('hs.giay.nhac')));
    v.appendChild(hop_g);

    them_chan(v);
  }

  // Giấy ghi nhận vẽ thẳng lên canvas để tải về được đúng như đang nhìn thấy.
  function ve_giay(b, rong) {
    var cao = Math.round(rong * 0.707);          // tỉ lệ A4 nằm ngang
    var c = document.createElement('canvas');
    c.width = rong; c.height = cao;
    var g = c.getContext('2d');
    var k = rong / 1600;                          // hệ số theo bề ngang chuẩn

    g.fillStyle = '#FAF0EA'; g.fillRect(0, 0, rong, cao);
    g.fillStyle = '#FEF8F5';
    g.fillRect(28 * k, 28 * k, rong - 56 * k, cao - 56 * k);
    g.strokeStyle = '#DC756A'; g.lineWidth = 5 * k;
    g.strokeRect(46 * k, 46 * k, rong - 92 * k, cao - 92 * k);
    g.fillStyle = '#DC756A';
    g.fillRect(28 * k, 28 * k, 14 * k, cao - 56 * k);

    // dấu ComDraft: khối bo góc kèm bóng thoại, vẽ lại theo logo
    var lx = rong / 2 - 46 * k, ly = 92 * k, ls = 92 * k;
    g.fillStyle = '#C85A48';
    g.beginPath();
    if (g.roundRect) g.roundRect(lx, ly, ls, ls, 26 * k); else g.rect(lx, ly, ls, ls);
    g.fill();
    g.fillStyle = '#FEF8F5';
    g.beginPath();
    if (g.roundRect) g.roundRect(lx + 16 * k, ly + 20 * k, ls - 32 * k, ls - 44 * k, 10 * k);
    else g.rect(lx + 16 * k, ly + 20 * k, ls - 32 * k, ls - 44 * k);
    g.fill();
    g.beginPath();
    g.moveTo(lx + 30 * k, ly + ls - 24 * k);
    g.lineTo(lx + 30 * k, ly + ls - 8 * k);
    g.lineTo(lx + 48 * k, ly + ls - 24 * k);
    g.fill();

    function chu(s, y, co, mau, dam, font) {
      g.fillStyle = mau;
      g.font = (dam ? 'bold ' : '') + Math.round(co * k) + 'px ' +
        (font || 'Cambria, "Times New Roman", Georgia, serif');
      g.textAlign = 'center';
      g.fillText(s, rong / 2, y * k);
    }
    chu('COMDRAFT', 232, 26, '#AC4D33', true, 'Calibri, "Segoe UI", sans-serif');
    chu(t('giay.tieude'), 306, 52, '#C85A48', true);
    chu(t('giay.capcho'), 372, 24, '#9A8580', false, 'Calibri, "Segoe UI", sans-serif');
    chu(luu.ten || t('giay.khuyetdanh'), 442, 54, '#3A2B28', true);

    g.strokeStyle = '#EEDBD3'; g.lineWidth = 2 * k;
    g.beginPath(); g.moveTo(rong * 0.28, 470 * k); g.lineTo(rong * 0.72, 470 * k); g.stroke();

    chu(t('giay.danghoanthanh'), 522, 24, '#9A8580', false, 'Calibri, "Segoe UI", sans-serif');
    chu((ngu() === 'en' ? 'Chapter ' : 'Chương ') + b.so + ': ' + (ngu() === 'en' ? b.en : b.vi),
        578, 36, '#AC4D33', true);
    chu(t('giay.diem', { d: luu[b.id].ty }), 640, 26, '#2E7D53', true,
        'Calibri, "Segoe UI", sans-serif');

    var d = new Date();
    chu(t('giay.ngay') + ' ' + ('0' + d.getDate()).slice(-2) + '/' +
        ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(),
        700, 22, '#9A8580', false, 'Calibri, "Segoe UI", sans-serif');

    // chữ ký thương hiệu để trên một dòng
    // hai vế cùng cỡ chữ, chỉ khác kiểu nghiêng và màu
    var co_ky = Math.round(32 * k);
    var f1 = 'italic ' + co_ky + 'px Cambria, "Times New Roman", Georgia, serif';
    var f2 = 'bold ' + co_ky + 'px Cambria, "Times New Roman", Georgia, serif';
    g.font = f1; var w1 = g.measureText('Je m’appelle ').width;
    g.font = f2; var w2 = g.measureText('Hương').width;
    var x0 = rong / 2 - (w1 + w2) / 2;
    g.textAlign = 'left';
    g.font = f1; g.fillStyle = '#9A8580'; g.fillText('Je m’appelle ', x0, 820 * k);
    g.font = f2; g.fillStyle = '#AC4D33'; g.fillText('Hương', x0 + w1, 820 * k);
    g.textAlign = 'center';
    chu(t('giay.gv'), 862, 20, '#9A8580', false, 'Calibri, "Segoe UI", sans-serif');

    // Nói rõ đây là gì, để không ai hiểu nhầm là văn bằng của nhà trường.
    g.font = Math.round(18 * k) + 'px Calibri, "Segoe UI", sans-serif';
    g.fillStyle = '#9A8580';
    var tu = t('giay.luuy').split(' '), dong = '', y = 950;
    for (var i = 0; i < tu.length; i++) {
      var thu = dong ? dong + ' ' + tu[i] : tu[i];
      if (g.measureText(thu).width > rong * 0.74) {
        g.fillText(dong, rong / 2, y * k); dong = tu[i]; y += 26;
      } else dong = thu;
    }
    if (dong) g.fillText(dong, rong / 2, y * k);
    return c;
  }

  function xem_giay(b) {
    var k = khung_xem(t('hs.giay'), null);
    var c = ve_giay(b, 1600);
    c.className = 'to-giay';
    k.than.appendChild(c);

    var tai = el('button', 'nut chinh', t('giay.tai')); tai.type = 'button';
    tai.addEventListener('click', function () {
      c.toBlob(function (bl) {
        var u = URL.createObjectURL(bl);
        var a = document.createElement('a');
        a.href = u;
        a.download = 'ComDraft-chuong-' + b.so + '.png';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      }, 'image/png');
    });
    k.day.insertBefore(tai, k.day.firstChild);
  }

  // ---------------------------------------------------------------- chân trang
  // Dải nhận diện ở chân trang, lặp lại đúng bộ đôi của đầu trang:
  // logo học liệu bên trái, thương hiệu cá nhân của giảng viên bên phải.
  function dai_hieu() {
    var d = el('div', 'chan-hieu');
    var lg = el('img', 'logo');
    lg.src = './assets/icons/logo.svg'; lg.alt = '';
    d.appendChild(lg);

    var g = el('div', 'goc');
    g.appendChild(el('b', null, 'ComDraft'));
    g.appendChild(el('span', null, t('app.phu')));
    d.appendChild(g);

    var k = el('div', 'ky');
    k.appendChild(el('i', null, 'Je m’appelle'));
    k.appendChild(document.createTextNode(' '));
    k.appendChild(el('b', null, 'Hương'));
    d.appendChild(k);

    // con dấu thương hiệu của giảng viên, đọc rõ trên cả nền sáng lẫn nền tối
    var nv = el('img', 'dau-nv');
    nv.src = './assets/img/dau-huong.png';
    nv.alt = 'Je m’appelle Huong, Lecturer & Researcher';
    d.appendChild(nv);
    return d;
  }

  function them_chan(v) {
    var f = el('footer');
    f.appendChild(dai_hieu());
    var ct = el('div', 'chu-thich');
    f.appendChild(ct);
    ct.appendChild(el('p', null, t('ct.hocphan')));
    var p2 = el('p');
    p2.innerHTML = thoat(t('ct.biensoan')) + ': <b>Đỗ Thùy Hương</b> · ' +
      '<a href="https://orcid.org/0000-0002-7711-2487" rel="noopener">ORCID 0000-0002-7711-2487</a>';
    ct.appendChild(p2);
    var p3 = el('p');
    p3.innerHTML = thoat(t('ct.trichdan')) +
      ': <a href="https://doi.org/10.5281/zenodo.22003676" rel="noopener">10.5281/zenodo.22003676</a>';
    ct.appendChild(p3);
    ct.appendChild(el('p', null, t('ct.banquyen')));
    var p4 = el('p');
    var lk = el('a', null, t('ct.riengtu'));
    lk.href = './chinh-sach.html';
    p4.appendChild(lk);
    ct.appendChild(p4);
    var p5 = el('p');
    var chPlay = el('a', null, t('ct.chplay'));
    chPlay.href = 'https://play.google.com/store/apps/details?id=io.github.thuyhuongctu.comdraft';
    chPlay.rel = 'noopener';
    p5.appendChild(chPlay);
    ct.appendChild(p5);
    // Bản Windows trên Microsoft Store. Đứng dòng riêng: chung dòng với Google Play thì trên
    // điện thoại chữ kéo sang phải, bị bong bóng Hương AI ở góc dưới che mất.
    var p6 = el('p');
    var chWin = el('a', null, t('ct.msstore'));
    chWin.href = 'https://apps.microsoft.com/detail/9PMVF1TWN4G9';
    chWin.rel = 'noopener';
    p6.appendChild(chWin);
    ct.appendChild(p6);
    v.appendChild(f);
  }

  // ---------------------------------------------------------------- giao diện
  function dat_theme(x) {
    document.documentElement.setAttribute('data-theme', x);
    try { localStorage.setItem('comdraft.theme', x); } catch (e) {}
    document.querySelectorAll('[data-theme-btn]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.themeBtn === x ? 'true' : 'false');
    });
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', x === 'dark' ? '#241D1B' : '#DC756A');
  }

  // Bảng màu: "aqua" (mặc định, có thêm xanh aqua cho chỗ điều hướng/thông
  // tin) hay "dat-set" (tắt hẳn aqua, chỉ còn một tông đất sét như trước).
  // Chỉ cần đổi thuộc tính trên <html>; ba biến --aqua/--aqua-dam/--aqua-nhat
  // tự trỏ lại về đúng ba biến đất sét khi ở data-bang-mau="dat-set" (xem
  // style.css), nên không phải viết lại từng nơi đã dùng var(--aqua...).
  function dat_bang_mau(x) {
    document.documentElement.setAttribute('data-bang-mau', x);
    try { localStorage.setItem('comdraft.bangmau', x); } catch (e) {}
    document.querySelectorAll('[data-mau-btn]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.mauBtn === x ? 'true' : 'false');
    });
  }

  // Nút "làm mới": xoá sạch bộ nhớ đệm của service worker rồi tải lại
  // trang, thay vì chỉ reload() suông. Trang này chạy cache-first (xem
  // sw.js) nên F5 thường vẫn trả về ảnh/mã cũ đã lưu; sinh viên không biết
  // việc đó nên hay tưởng ứng dụng "bị đứng" ở bản cũ dù cô đã cập nhật.
  function lam_moi_ung_dung() {
    var nut = $('#nut-lam-moi');
    if (nut) { nut.disabled = true; nut.classList.add('dang-quay'); }
    var tai_lai = function () { location.reload(); };
    if (!('caches' in window) && !('serviceWorker' in navigator)) { tai_lai(); return; }
    Promise.all([
      'caches' in window
        ? caches.keys().then(function (ds) { return Promise.all(ds.map(function (d) { return caches.delete(d); })); })
        : Promise.resolve(),
      'serviceWorker' in navigator
        ? navigator.serviceWorker.getRegistrations().then(function (rs) {
            return Promise.all(rs.map(function (r) { return r.unregister(); }));
          })
        : Promise.resolve()
    ]).then(tai_lai, tai_lai);
  }

  /* Mặc định giao diện là tiếng Anh (xem ghi chú ở I18n.khoi_dong). Khách
     chưa từng chọn ngôn ngữ mà trình duyệt báo tiếng Việt thì gợi ý chuyển
     — không tự đổi, vì khách đọc được tiếng Anh vẫn có thể cố ý ở lại EN.
     Bấm "Bỏ qua" thì nhớ luôn, không hỏi lại ở lần mở sau.

     `tung_chon` PHẢI đọc TRƯỚC khi gọi I18n.khoi_dong(): hàm đó tự ghi
     'en' vào localStorage ngay cả khi chỉ đang rơi về mặc định (xem
     I18n.dat()), nên đọc sau thì lúc nào cũng thấy "đã chọn" dù khách
     chưa bấm gì — gợi ý sẽ không bao giờ hiện. */
  function goi_y_doi_ngu(tung_chon) {
    var da_bo_qua;
    try {
      da_bo_qua = localStorage.getItem('comdraft.goi-y-ngu-an');
    } catch (e) { return; }
    if (tung_chon || da_bo_qua) return;
    var ngu_trinh_duyet = ((navigator.language || navigator.userLanguage || '') + '').toLowerCase();
    if (ngu_trinh_duyet.indexOf('vi') !== 0) return;

    var an = function () {
      try { localStorage.setItem('comdraft.goi-y-ngu-an', '1'); } catch (e) {}
      thanh.remove();
    };
    var thanh = document.createElement('div');
    thanh.className = 'goi-y-ngu';
    var chu = document.createElement('span');
    chu.textContent = 'Xem trang bằng tiếng Việt? · View this site in Vietnamese?';
    var nut_chuyen = document.createElement('button');
    nut_chuyen.type = 'button';
    nut_chuyen.className = 'nut nho chinh';
    nut_chuyen.textContent = 'Chuyển';
    nut_chuyen.addEventListener('click', function () {
      window.I18n.dat('vi');
      thanh.remove();
    });
    var nut_an = document.createElement('button');
    nut_an.type = 'button';
    nut_an.className = 'dong';
    nut_an.setAttribute('aria-label', 'Đóng / Dismiss');
    nut_an.textContent = '×';
    nut_an.addEventListener('click', an);
    thanh.appendChild(chu);
    thanh.appendChild(nut_chuyen);
    thanh.appendChild(nut_an);
    document.body.insertBefore(thanh, document.body.firstChild);
  }

  function khoi_dong() {
    // nhật ký mở tài liệu còn kẹt từ lúc mất mạng: gửi nốt khi mở lại ứng dụng hoặc khi có mạng
    gui_hang_cho();
    window.addEventListener('online', gui_hang_cho);
    var th;
    try { th = localStorage.getItem('comdraft.theme'); } catch (e) {}
    if (!th) {
      th = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    dat_theme(th);
    var bm;
    try { bm = localStorage.getItem('comdraft.bangmau'); } catch (e) {}
    dat_bang_mau(bm === 'dat-set' ? 'dat-set' : 'aqua');
    var tung_chon_ngu;
    try { tung_chon_ngu = !!localStorage.getItem('comdraft.lang'); } catch (e) {}
    window.I18n.khoi_dong();
    goi_y_doi_ngu(tung_chon_ngu);

    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.addEventListener('click', function () { window.I18n.dat(b.dataset.lang); });
    });
    document.querySelectorAll('[data-theme-btn]').forEach(function (b) {
      b.addEventListener('click', function () { dat_theme(b.dataset.themeBtn); });
    });
    document.querySelectorAll('[data-mau-btn]').forEach(function (b) {
      b.addEventListener('click', function () { dat_bang_mau(b.dataset.mauBtn); });
    });
    var nut_lam_moi = $('#nut-lam-moi');
    if (nut_lam_moi) nut_lam_moi.addEventListener('click', lam_moi_ung_dung);
    document.querySelectorAll('.menu button, .thanh-duoi button').forEach(function (b) {
      b.addEventListener('click', function () { di(b.dataset.trang); });
    });
    window.addEventListener('doi-ngu', function () {
      if (!phien) ve();
      if (window.Tour) Tour.lam_moi();
    });
    if (window.Tour) Tour.khoi_dong();

    if (!KHO.length) {
      $('#khung').innerHTML = '<div class="the"><b>' + thoat(t('loi.chuanap')) + '</b>' +
        '<p style="color:var(--chu-mo);margin-top:6px">' + thoat(t('loi.chuanap.phu')) + '</p></div>';
      return;
    }
    di('nha');
  }

  document.addEventListener('keydown', function (e) {
    // Trình xem đang mở thì phím dành cho nó: Esc đóng, mũi tên lật slide.
    if (dang_xem) {
      var th = dang_xem.querySelector('.than');
      if (e.key === 'Escape') { dong_xem(); e.preventDefault(); }
      else if (th && th._lat && (e.key === 'ArrowRight' || e.key === ' ')) {
        th._lat(th._vi_tri() + 1); e.preventDefault();
      } else if (th && th._lat && e.key === 'ArrowLeft') {
        th._lat(th._vi_tri() - 1); e.preventDefault();
      }
      return;
    }
    if (!phien || !$('.dap-an')) return;
    var nut = $('.dap-an').children;
    if (e.key >= '1' && e.key <= '4') {
      var i = +e.key - 1;
      if (nut[i] && !nut[i].disabled) { nut[i].click(); e.preventDefault(); }
    } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
      var x = document.querySelector('.phai .nut.chinh');
      if (x && !x.disabled) { x.click(); e.preventDefault(); }
    } else if (e.key === 'ArrowLeft') {
      var y = document.querySelector('.dieu-huong > .nut');
      if (y && !y.disabled) { y.click(); e.preventDefault(); }
    }
  });

  window.addEventListener('DOMContentLoaded', function () {
    khoi_dong();
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    }
  });
})();
