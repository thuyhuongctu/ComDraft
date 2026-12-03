-- Mã phòng thi: giảng viên đặt lúc mở bài và đọc tại lớp; sinh viên phải gõ mới bắt đầu được.
-- Thêm vì email sinh viên của trường có dạng <mã số sinh viên>@st.vlute.edu.vn: biết email là biết
-- mã số, nên mã số sinh viên không ngăn được người ngoài phòng đăng nhập thay.
alter table public.ec1103_quizzes add column if not exists ma_phong text;
