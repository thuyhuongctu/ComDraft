/* Số trang của bộ slide "Giới thiệu chung học phần" — khác với data/slides.js:
   tệp đó do scripts/xuat_slide.py sinh ra cho tám bộ theo chương, còn bộ 'gt'
   này không có nguồn .pptx (dựng từ hai bản PDF do giảng viên cung cấp) nên
   đăng ký tay ở đây. registerSlides()/registerSlidesEn() gộp vào SO_SLIDE
   (SO_SLIDE_EN) chứ không ghi đè, nên nạp trước hay sau data/slides.js đều
   được — xem assets/js/app.js.
   Trang 15 bản tiếng Việt (assets/slides/gt/015.jpg) đã sửa tay ngày 03/12/2026 theo yêu cầu
   của cô: nhân vật mặc vest cầm sổ tay bên chồng hợp đồng được thay bằng tạo hình Hương áo dài
   lấy từ kho BizOn (assets/hc/cast/huong-aodai-bang-cut.webp, lật ngang cho tay hướng về khung
   ứng dụng). Chồng hợp đồng bị xoá theo vì tay nhân vật cũ tì lên nó, không tách được. Dựng lại
   bộ ảnh này từ PDF gốc thì trang 15 sẽ quay về nhân vật cũ, phải thay lại. Bản tiếng Anh
   (gt-en) kết bằng một trang khác, không có nhân vật, nên không đụng tới.
   © Đỗ Thùy Hương, 2026. */
registerSlides({ "gt": 15 });
registerSlidesEn({ "gt": 15 });
