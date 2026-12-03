"""Ghép giọng thu từng đoạn với ảnh slide thành video bài giảng kèm phụ đề .vi.vtt.

Cách gọi:
    python3 scripts/dung_video_bai_giang.py <thư mục tệp giọng> <thư mục ảnh slide> <đường dẫn ra, không đuôi> "<tên video>" <tệp .json các đoạn>

Tệp .json là danh sách {tep, trang, loi}: tệp giọng của đoạn, số trang slide hiện lúc đoạn ấy
phát, và lời đọc (dùng làm phụ đề, chia thời gian theo độ dài câu trong từng đoạn nên có thể
lệch nửa giây so với tiếng). Đoạn cách nhau 0,7 giây; đổi trang thì cách 1,1 giây.
Tệp giọng do giảng viên gửi, không lưu trong repo; lời và trang của các video đã dựng ghi ở
videos/kich_ban_bai_giang.json. © Đỗ Thùy Hương, 2026."""
import subprocess, json, re, sys, os
D, SL, OUT, TEN = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
DOAN = json.load(open(sys.argv[5], encoding='utf-8'))   # [{tep, trang, loi}]
DAU, NGHI, DOI, CUOI = 0.5, 0.7, 1.1, 1.5
def dai(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
t = DAU; moc = []; trang = []; ins = []; flt = []
for i, d in enumerate(DOAN):
    f = os.path.join(D, d['tep']); L = dai(f)
    if i:
        t += DOI if d['trang'] != DOAN[i-1]['trang'] else NGHI
    if not trang or trang[-1][0] != d['trang']:
        trang.append([d['trang'], t - (DOI/2 if i else t)])
    moc.append((t, t + L, d['loi'])); ins += ['-i', f]
    flt.append(f'[{i}:a]aresample=44100,adelay={int(t*1000)}:all=1[a{i}]'); t += L
TONG = t + CUOI
flt.append(''.join(f'[a{i}]' for i in range(len(DOAN))) + f'amix=inputs={len(DOAN)}:normalize=0,apad=whole_dur={TONG:.3f}[a]')
# hình: mỗi trang một ảnh, giữ tới mốc trang kế
vin = []; n = len(DOAN)
for j, (tr, bd) in enumerate(trang):
    kt = trang[j+1][1] if j+1 < len(trang) else TONG
    vin += ['-loop','1','-t',f'{kt-bd:.3f}','-i',os.path.join(SL, f'{tr:03d}.jpg')]
flt.append(''.join(f'[{n+j}:v]' for j in range(len(trang))) + f'concat=n={len(trang)}:v=1:a=0,scale=1280:720,format=yuv420p[v]')
subprocess.run(['ffmpeg','-y','-v','error',*ins,*vin,'-filter_complex',';'.join(flt),'-map','[v]','-map','[a]','-r','25',
  '-c:v','libx264','-crf','20','-preset','medium','-tune','stillimage','-c:a','aac','-b:a','128k','-movflags','+faststart',
  '-metadata',f'title={TEN}','-metadata','artist=Đỗ Thùy Hương', OUT+'.mp4'], check=True)
def gio(x): return f'{int(x//3600):02d}:{int(x%3600//60):02d}:{x%60:06.3f}'
with open(OUT+'.vi.vtt','w',encoding='utf-8') as g:
    g.write('WEBVTT\n\n')
    for a, b, loi in moc:
        cau = [c.strip() for c in re.split(r'(?<=[.?!:;])\s+', loi) if c.strip()]
        gop = []
        for c in cau:   # gộp câu quá ngắn vào câu trước
            if gop and len(gop[-1]) < 40: gop[-1] += ' ' + c
            else: gop.append(c)
        tong = sum(len(c) for c in gop); x = a
        for c in gop:
            y = x + (b-a)*len(c)/tong; g.write(f'{gio(x)} --> {gio(y)}\n{c}\n\n'); x = y
print(f'{TONG:.1f}s', [(tr, round(bd,1)) for tr,bd in trang])
