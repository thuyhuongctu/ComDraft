-- ComDraft (EC1103): bài kiểm tra trắc nghiệm có điểm và nhật ký mở tài liệu.
-- Chạy trong dự án Supabase «EnQuiz» (dùng chung máy chủ, bảng riêng tiền tố ec1103_).
-- Mọi bảng bật RLS và KHÔNG có chính sách nào: trình duyệt không đọc ghi trực tiếp được,
-- chỉ Edge Function «ec1103» (khoá service role) mới chạm tới.

create table if not exists public.ec1103_students (
  email       text primary key,            -- email trường, chữ thường
  student_no  text not null,               -- mã số sinh viên, dùng làm yếu tố thứ hai khi đăng nhập
  full_name   text,
  class_code  text,                        -- ví dụ 261b_EC1103_2
  created_at  timestamptz not null default now()
);

create table if not exists public.ec1103_quizzes (
  quiz_id      text primary key,           -- ví dụ 'kt1'
  title        text not null,
  chapters     text[] not null,            -- các chương rút câu hỏi, ví dụ {ch1,ch2,ch3}
  so_cau       int  not null check (so_cau > 0),
  phut         int  not null check (phut > 0),
  max_attempts int  not null default 1 check (max_attempts > 0),
  mo_tu        timestamptz,                -- null = chưa mở
  mo_den       timestamptz
);

create table if not exists public.ec1103_attempts (
  email        text not null references public.ec1103_students(email) on delete cascade,
  quiz_id      text not null references public.ec1103_quizzes(quiz_id) on delete cascade,
  attempt_no   int  not null default 1,
  token        uuid not null default gen_random_uuid(),  -- chỉ máy đã bắt đầu bài mới nộp được
  seed         int  not null,                            -- hạt giống rút đề, để tải lại trang vẫn ra đúng đề cũ
  started_at   timestamptz not null default now(),
  deadline     timestamptz not null,
  submitted_at timestamptz,
  score        int,
  total        int,
  nop_tre      boolean not null default false,
  integrity_violations int not null default 0,            -- số lần rời màn hình trong lúc làm bài
  answers      jsonb,                                     -- [[chương, chỉ số câu, đáp án chọn], ...] để đối chiếu khi cần
  primary key (email, quiz_id, attempt_no)
);

create table if not exists public.ec1103_doc_opens (
  id         bigint generated always as identity primary key,
  email      text not null,
  ten        text,
  tai_lieu   text not null,                -- ví dụ 'slide:ch1', 'video:BAI GIANG 1.1 ...'
  client_ts  timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists ec1103_doc_opens_email_idx on public.ec1103_doc_opens (email, created_at desc);

create table if not exists public.ec1103_admins (
  email text primary key
);

alter table public.ec1103_students  enable row level security;
alter table public.ec1103_quizzes   enable row level security;
alter table public.ec1103_attempts  enable row level security;
alter table public.ec1103_doc_opens enable row level security;
alter table public.ec1103_admins    enable row level security;

insert into public.ec1103_admins (email) values
  ('thuyhuongctu@gmail.com'), ('huongdt@vlute.edu.vn')
on conflict do nothing;

insert into public.ec1103_quizzes (quiz_id, title, chapters, so_cau, phut, max_attempts)
values ('kt1', 'Bài kiểm tra 1 — Trắc nghiệm (Chương 1–3)', '{ch1,ch2,ch3}', 40, 30, 1)
on conflict do nothing;
