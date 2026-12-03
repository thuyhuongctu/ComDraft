"""Nối các video bài giảng thành một video tổng hợp, gộp luôn phụ đề .vi.vtt.

Cách gọi:  python3 noi_video.py <đường dẫn ra, không đuôi> "<tên video>" <video 1, không đuôi> <video 2> ...
Các video cùng bộ mã hoá (đều do dung_video_bai_giang.py dựng) nên nối thẳng, không mã hoá lại.
In ra mốc bắt đầu của từng phần để ghi vào kế hoạch buổi học."""
import subprocess, sys, re, os
ra, ten, vao = sys.argv[1], sys.argv[2], sys.argv[3:]
def dai(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
def gio(x): return f'{int(x//3600):02d}:{int(x%3600//60):02d}:{x%60:06.3f}'
def giay(s): h,m,x=s.split(':'); return int(h)*3600+int(m)*60+float(x)
ds = ra + '.txt'; open(ds,'w').write(''.join(f"file '{os.path.abspath(v)}.mp4'\n" for v in vao))
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',ds,'-c','copy','-movflags','+faststart','-metadata',f'title={ten}','-metadata','artist=Đỗ Thùy Hương',ra+'.mp4'],check=True)
os.remove(ds); t = 0.0; moc = []
with open(ra+'.vi.vtt','w',encoding='utf-8') as g:
    g.write('WEBVTT\n\n')
    for v in vao:
        moc.append((t, os.path.basename(v)))
        for a,b,loi in re.findall(r'(\d\d:\d\d:[\d.]+) --> (\d\d:\d\d:[\d.]+)\n(.+)', open(v+'.vi.vtt',encoding='utf-8').read()):
            g.write(f'{gio(giay(a)+t)} --> {gio(giay(b)+t)}\n{loi}\n\n')
        t += dai(v+'.mp4')
print(f'{ra}: {dai(ra+".mp4"):.1f}s (cộng các phần {t:.1f}s)', [(f'{int(m//60)}:{int(m%60):02d}', n) for m,n in moc])
