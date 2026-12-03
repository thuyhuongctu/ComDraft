// Edge Function «ec1103» của ComDraft: bài kiểm tra trắc nghiệm có điểm và nhật ký mở tài liệu.
// Một hàm, nhiều «viec» (action). Trình duyệt gọi thẳng, không cần khoá; mọi kiểm tra nằm ở đây.
//
// Ai là ai:
//  - Sinh viên: email trường + mã số sinh viên, đối chiếu bảng ec1103_students. Không gửi mã qua
//    email (máy chủ thư mặc định của Supabase không gửi nổi cho cả lớp cùng lúc), nên mã số sinh
//    viên là yếu tố thứ hai. Bạn cùng lớp biết mã số của nhau thì vẫn giả được: bài này làm tại
//    lớp, có giảng viên coi.
//  - Quản trị: email có trong ec1103_admins VÀ mã quản trị khớp biến bí mật EC1103_ADMIN_CODE do
//    giảng viên tự đặt trong Supabase. EnQuiz chỉ hỏi email quản trị; ở đây không làm thế vì
//    email của giảng viên nằm công khai trong lịch sử commit, ai cũng gõ được.
//    Chưa đặt biến bí mật thì mọi việc quản trị đều bị từ chối.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const tra = (o: unknown, ma = 200) =>
  new Response(JSON.stringify(o), { status: ma, headers: { ...CORS, "Content-Type": "application/json" } });
const loi = (ly_do: string, them: Record<string, unknown> = {}) => tra({ ok: false, ly_do, ...them });

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const chuan = (s: unknown) => String(s ?? "").trim().toLowerCase().slice(0, 120);
const gon = (s: unknown, n: number) => String(s ?? "").trim().slice(0, n);
const TRE_CHO_PHEP_MS = 60_000; // nộp trễ tới 60 giây vẫn nhận (đồng hồ máy lệch, mạng chậm), có đánh dấu

async function sinh_vien(email: string, mssv: string) {
  const { data } = await db.from("ec1103_students").select("email, student_no, full_name, class_code")
    .eq("email", email).maybeSingle();
  if (!data) return null;
  if (chuan(data.student_no) !== chuan(mssv)) return null;
  return data;
}

async function la_quan_tri(email: string, ma: string) {
  const bi_mat = Deno.env.get("EC1103_ADMIN_CODE") ?? "";
  if (bi_mat.length < 8) return "chua_cau_hinh";
  // so sánh không lộ thời gian
  const a = new TextEncoder().encode(ma), b = new TextEncoder().encode(bi_mat);
  let khac = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) khac |= (a[i] ?? 0) ^ (b[i] ?? 0);
  if (khac !== 0) return "sai";
  const { data } = await db.from("ec1103_admins").select("email").eq("email", email).maybeSingle();
  return data ? "dung" : "sai";
}

function dang_mo(q: { mo_tu: string | null; mo_den: string | null }, luc = Date.now()) {
  if (!q.mo_tu) return false;
  if (new Date(q.mo_tu).getTime() > luc) return false;
  if (q.mo_den && new Date(q.mo_den).getTime() < luc) return false;
  return true;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return tra({ ok: false, ly_do: "phuong_thuc" }, 405);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return loi("du_lieu"); }
  const viec = gon(b.viec, 30);
  const email = chuan(b.email);
  if (!EMAIL_RE.test(email)) return loi("email");
  const bay_gio = new Date();

  try {
    // ---------------------------------------------------------------- nhật ký mở tài liệu
    if (viec === "tai_lieu") {
      const tai_lieu = gon(b.tai_lieu, 160);
      if (!tai_lieu) return loi("du_lieu");
      const ts = new Date(String(b.client_ts ?? ""));
      const { error } = await db.from("ec1103_doc_opens").insert({
        email, ten: gon(b.ten, 80) || null, tai_lieu,
        client_ts: isNaN(ts.getTime()) ? null : ts.toISOString(),
      });
      return error ? loi("may_chu") : tra({ ok: true });
    }

    // ---------------------------------------------------------------- quản trị
    if (viec.startsWith("qt_")) {
      const quyen = await la_quan_tri(email, gon(b.ma, 200));
      if (quyen !== "dung") return loi(quyen === "chua_cau_hinh" ? "chua_cau_hinh" : "tu_choi");
      const quiz_id = gon(b.quiz_id, 20) || "kt1";
      if (viec === "qt_mo") {
        const phut = Math.min(Math.max(Number(b.phut_mo) || 60, 5), 24 * 60);
        // Mã phòng thi bắt buộc khi mở bài: giảng viên đọc tại lớp, mỗi lần mở đặt một mã mới.
        const ma_phong = gon(b.ma_phong, 40);
        if (ma_phong.length < 4) return loi("thieu_ma_phong");
        const { error } = await db.from("ec1103_quizzes").update({
          mo_tu: bay_gio.toISOString(), mo_den: new Date(bay_gio.getTime() + phut * 60_000).toISOString(), ma_phong,
        }).eq("quiz_id", quiz_id);
        if (error) return loi("may_chu");
      } else if (viec === "qt_dong") {
        const { error } = await db.from("ec1103_quizzes").update({ mo_den: bay_gio.toISOString() }).eq("quiz_id", quiz_id);
        if (error) return loi("may_chu");
      } else if (viec === "qt_lam_lai") {
        // Cho một sinh viên làm lại (máy hỏng giữa chừng): xoá lượt của bạn ấy ở bài này.
        const sv = chuan(b.sinh_vien);
        if (!EMAIL_RE.test(sv)) return loi("du_lieu");
        const { error } = await db.from("ec1103_attempts").delete().eq("email", sv).eq("quiz_id", quiz_id);
        if (error) return loi("may_chu");
      } else if (viec === "qt_nhap_lop") {
        // Nhập hoặc cập nhật danh sách lớp: giảng viên dán từ bảng tính, mỗi dòng email, mã số, họ tên.
        const ds = Array.isArray(b.danh_sach) ? (b.danh_sach as Record<string, unknown>[]).slice(0, 300) : [];
        const lop = gon(b.lop, 60) || null;
        const hang = ds.map((x) => ({
          email: chuan(x.email), student_no: gon(x.mssv, 40), full_name: gon(x.ten, 80) || null, class_code: lop,
        })).filter((x) => EMAIL_RE.test(x.email) && x.student_no);
        if (!hang.length) return loi("du_lieu");
        const { error } = await db.from("ec1103_students").upsert(hang, { onConflict: "email" });
        if (error) return loi("may_chu");
      } else if (viec === "qt_tai_lieu") {
        const { data, error } = await db.from("ec1103_doc_opens").select("email, ten, tai_lieu, created_at")
          .order("created_at", { ascending: false }).limit(5000);
        return error ? loi("may_chu") : tra({ ok: true, tai_lieu: data ?? [] });
      } else if (viec !== "qt_xem") return loi("viec");
      const [{ data: quiz }, { data: sv }, { data: luot }, { count: so_mo }] = await Promise.all([
        db.from("ec1103_quizzes").select("*").eq("quiz_id", quiz_id).maybeSingle(),
        db.from("ec1103_students").select("email, student_no, full_name, class_code").order("student_no"),
        db.from("ec1103_attempts").select("email, attempt_no, started_at, deadline, submitted_at, score, total, nop_tre, integrity_violations")
          .eq("quiz_id", quiz_id),
        db.from("ec1103_doc_opens").select("id", { count: "exact", head: true }),
      ]);
      return tra({ ok: true, bay_gio: bay_gio.toISOString(), quiz, dang_mo: quiz ? dang_mo(quiz) : false, sinh_vien: sv ?? [], luot: luot ?? [], so_luot_mo_tai_lieu: so_mo ?? 0 });
    }

    // ---------------------------------------------------------------- sinh viên
    const sv = await sinh_vien(email, gon(b.mssv, 40));
    if (!sv) return loi("khong_co_trong_lop");
    if (viec === "dang_nhap") return tra({ ok: true, ten: sv.full_name, lop: sv.class_code });

    const quiz_id = gon(b.quiz_id, 20) || "kt1";
    const { data: quiz } = await db.from("ec1103_quizzes").select("*").eq("quiz_id", quiz_id).maybeSingle();
    if (!quiz) return loi("khong_co_bai");
    const { data: luot } = await db.from("ec1103_attempts").select("*").eq("email", email).eq("quiz_id", quiz_id)
      .order("attempt_no", { ascending: false });
    const cuoi = luot?.[0];
    const da_nop = (luot ?? []).filter((x) => x.submitted_at).length;
    const con_han = cuoi && !cuoi.submitted_at && new Date(cuoi.deadline).getTime() > bay_gio.getTime();
    const chung = {
      bay_gio: bay_gio.toISOString(), dang_mo: dang_mo(quiz), mo_den: quiz.mo_den,
      so_cau: quiz.so_cau, phut: quiz.phut, chuong: quiz.chapters, tieu_de: quiz.title,
      da_lam: luot?.length ?? 0, toi_da: quiz.max_attempts,
    };

    if (viec === "trang_thai") {
      return tra({
        ok: true, ...chung,
        dang_lam: con_han ? { han: cuoi.deadline } : null,
        ket_qua: cuoi?.submitted_at ? { diem: cuoi.score, tong: cuoi.total, nop_luc: cuoi.submitted_at } : null,
        het_gio_chua_nop: !!cuoi && !cuoi.submitted_at && !con_han,
      });
    }

    if (viec === "bat_dau") {
      // Mã phòng thi không bao giờ gửi xuống máy sinh viên; chỉ so ở đây. Làm tiếp trên máy khác
      // cũng phải gõ, kẻo người ngoài phòng dùng email của bạn để lấy lại lượt đang làm dở.
      if (quiz.ma_phong && chuan(b.ma_phong) !== chuan(quiz.ma_phong)) return loi("sai_ma_phong", chung);
      // Đang làm dở và còn giờ: trả lại đúng lượt cũ (cùng hạt giống, cùng hạn) để tải lại trang không mất bài.
      if (con_han) return tra({ ok: true, ...chung, token: cuoi.token, seed: cuoi.seed, han: cuoi.deadline, tiep_tuc: true });
      if ((luot?.length ?? 0) >= quiz.max_attempts) return loi("het_luot", chung);
      if (!dang_mo(quiz)) return loi("chua_mo", chung);
      const han = new Date(bay_gio.getTime() + quiz.phut * 60_000);
      const seed = crypto.getRandomValues(new Uint32Array(1))[0] % 2147483647;
      const { data: moi, error } = await db.from("ec1103_attempts").insert({
        email, quiz_id, attempt_no: (luot?.length ?? 0) + 1, seed, deadline: han.toISOString(),
      }).select("token, seed, deadline").single();
      if (error || !moi) return loi("may_chu");
      return tra({ ok: true, ...chung, token: moi.token, seed: moi.seed, han: moi.deadline, tiep_tuc: false });
    }

    if (viec === "nop") {
      if (!cuoi || cuoi.submitted_at) return loi("khong_co_luot", { da_nop });
      if (String(b.token ?? "") !== cuoi.token) return loi("sai_may");
      const tre = bay_gio.getTime() - new Date(cuoi.deadline).getTime();
      const tong = Math.min(Math.max(Number(b.tong) || 0, 0), quiz.so_cau);
      const diem = Math.min(Math.max(Number(b.diem) || 0, 0), tong);
      const dap = Array.isArray(b.dap_an) ? (b.dap_an as unknown[]).slice(0, quiz.so_cau) : null;
      const { error } = await db.from("ec1103_attempts").update({
        submitted_at: bay_gio.toISOString(), score: diem, total: tong, nop_tre: tre > TRE_CHO_PHEP_MS,
        integrity_violations: Math.min(Math.max(Number(b.roi_man_hinh) || 0, 0), 999), answers: dap,
      }).eq("email", email).eq("quiz_id", quiz_id).eq("attempt_no", cuoi.attempt_no).is("submitted_at", null);
      return error ? loi("may_chu") : tra({ ok: true, diem, tong, nop_tre: tre > TRE_CHO_PHEP_MS });
    }
    return loi("viec");
  } catch (_e) {
    return loi("may_chu");
  }
});
