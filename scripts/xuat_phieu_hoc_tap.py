"""Xuất Phiếu học tập (docs/PHIEU-HOC-TAP-CHUONG-*.md) ra Word A4 để in phát cho sinh viên.

ĐÁP ÁN KHÔNG NẰM TRONG KHO: kho công khai, sinh viên tìm là thấy. Ngày 18/12/2026 bản đầu từng
để phần đáp án ở cuối .md và xuất kèm tệp -GV.docx vào docs/; tác giả yêu cầu bỏ ra. Đáp án giữ
ở máy giảng viên, mỗi chương một tệp DAP-AN-CHUONG-N.md; muốn có bản GV thì gọi kèm thư mục đó,
kết quả ghi vào CHÍNH thư mục ấy, không ghi vào kho:

    python3 scripts/xuat_phieu_hoc_tap.py                      # bản sinh viên → docs/phieu-hoc-tap/
    python3 scripts/xuat_phieu_hoc_tap.py --gv <thư mục ngoài kho>   # thêm bản GV (phiếu + đáp án)

Ra cả .docx (để sửa) và .pdf (để in, phát). Chuẩn trình bày: A4, Times New Roman 13, lề trái 3 cm,
ba lề kia 2 cm, tiêu đề đen in đậm, có số trang và dấu tác giả ở chân. PDF dựng qua Chromium
(máy không có Times thì dùng Liberation Serif, cùng số đo chữ).
pandoc mặc định ra khổ Letter của Mỹ, in trên giấy A4 sẽ lệch lề.
Cần pandoc và python-docx. Sửa ở .md rồi chạy lại, đừng sửa tay .docx.
© Đỗ Thùy Hương, 2026."""
import glob, os, re, subprocess, tempfile
from docx import Document
from docx.shared import Cm, Pt, RGBColor

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RA = os.path.join(GOC, 'docs', 'phieu-hoc-tap')


def mau_a4(duong_dan):
    """Tạo tệp mẫu (reference.docx) khổ A4 cho pandoc mượn kiểu chữ và lề."""
    mau = subprocess.check_output(['pandoc', '--print-default-data-file', 'reference.docx'])
    with open(duong_dan, 'wb') as f:
        f.write(mau)
    d = Document(duong_dan)
    for s in d.sections:
        s.page_width, s.page_height = Cm(21), Cm(29.7)
        s.top_margin = s.bottom_margin = s.right_margin = Cm(2)
        s.left_margin = Cm(3)
    ten_co = [x.name for x in d.styles]
    for ten in ('Normal', 'Body Text', 'First Paragraph', 'Compact', 'Block Text', 'Table'):
        if ten in ten_co:
            d.styles[ten].font.size = Pt(13)
            d.styles[ten].font.name = 'Times New Roman'
    # Mẫu của pandoc tô tiêu đề màu xanh, phông Calibri — trông như bản nháp, không như tài liệu in.
    for ten, co in (('Title', 16), ('Heading 1', 14), ('Heading 2', 13), ('Heading 3', 13)):
        kieu = next((x for x in d.styles if x.name.lower() == ten.lower()), None)
        if kieu is not None:
            k = kieu.font
            k.name, k.size, k.bold, k.color.rgb = 'Times New Roman', Pt(co), True, RGBColor(0, 0, 0)
    d.save(duong_dan)


def xuat(md, ra, mau):
    subprocess.run(['pandoc', '-f', 'markdown', '-t', 'docx', '--reference-doc', mau, '-o', ra, md], check=True)
    # pandoc để bảng co theo chữ; bảng có cột trống để điền sẽ bé tí — kéo mọi bảng ra hết khổ giấy.
    d = Document(ra)
    for b in d.tables:
        b.autofit = False
        b.style = d.styles['Table'] if 'Table' in [x.name for x in d.styles] else b.style
        tblPr = b._tbl.tblPr
        from docx.oxml.ns import qn
        from docx.oxml import OxmlElement
        for cu in tblPr.findall(qn('w:tblW')):
            tblPr.remove(cu)
        w = OxmlElement('w:tblW'); w.set(qn('w:w'), '5000'); w.set(qn('w:type'), 'pct'); tblPr.append(w)
        vien = OxmlElement('w:tblBorders')
        for canh in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
            e = OxmlElement(f'w:{canh}'); e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), '4'); e.set(qn('w:color'), '999999')
            vien.append(e)
        for cu in tblPr.findall(qn('w:tblBorders')):
            tblPr.remove(cu)
        tblPr.append(vien)
    d.save(ra)


CSS_IN = """
@page { size: A4; }
body { font-family: 'Times New Roman', 'Liberation Serif', serif; font-size: 13pt; line-height: 1.32;
  color: #000; text-align: left; overflow-wrap: anywhere; }
/* Dòng chấm để điền («.....») là một chữ dài không có chỗ ngắt; tràn khổ giấy thì Chromium thu
   nhỏ CẢ trang cho vừa — lần đầu xuất ra chữ 13 chỉ còn cỡ 8. overflow-wrap cho phép ngắt giữa chuỗi chấm. */
h1, h2, h3 { break-after: avoid; text-align: left; }
h1:first-of-type { text-align: center; font-size: 16pt; text-transform: uppercase; margin: 0 0 8pt; }
h1 { font-size: 13.5pt; text-transform: uppercase; margin: 16pt 0 6pt; padding-bottom: 3pt;
  border-bottom: 1.2pt solid #000; }
h2 { font-size: 13pt; text-transform: uppercase; margin: 14pt 0 5pt; }
h3 { font-size: 13pt; font-style: italic; margin: 10pt 0 4pt; }
p { margin: 4pt 0; } ul, ol { margin: 3pt 0; padding-left: 20pt; } li { margin: 2pt 0; }
hr { border: 0; margin: 6pt 0; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0; font-size: 12pt; break-inside: auto; }
tr { break-inside: avoid; }
th, td { border: 0.7pt solid #333; padding: 3pt 6pt; vertical-align: top; text-align: left; height: 20pt; }
th { background: #e6e6e6; font-weight: bold; }
blockquote { margin: 6pt 0; padding: 5pt 10pt; border-left: 3pt solid #555; background: #f2f2f2; }
blockquote p { margin: 2pt 0; }
code { font-family: inherit; }
"""
# Tiêu đề và chân trang lặp lại ở mọi trang: dấu tác giả phải có ở chân trang (CLAUDE.md, mục 1).
DAU_TRANG = ('<div style="font-family:Liberation Serif,serif;font-size:9pt;width:100%;margin:0 3cm 0 3cm;'
             'display:flex;justify-content:space-between;border-bottom:0.5pt solid #777;padding-bottom:2pt">'
             '<span>Học phần Kỹ năng giao tiếp và soạn thảo văn bản (EC1103)</span><span>GV. Đỗ Thùy Hương</span></div>')
CHAN_TRANG = ('<div style="font-family:Liberation Serif,serif;font-size:8.5pt;width:100%;margin:0 2cm 0 3cm;'
              'display:flex;justify-content:space-between;color:#333">'
              '<span>© Đỗ Thùy Hương, 2026 · ORCID 0000-0002-7711-2487 · DOI 10.5281/zenodo.22003676</span>'
              '<span>Trang <span class="pageNumber"></span>/<span class="totalPages"></span></span></div>')


def xuat_pdf(md, ra, tieu_de):
    """Markdown → HTML (pandoc) → PDF (Chromium), để kiểm soát được lề, phông và số trang."""
    from playwright.sync_api import sync_playwright
    html = subprocess.check_output(['pandoc', '-f', 'markdown', '-t', 'html5', '--standalone',
                                    '--metadata', f'pagetitle={tieu_de}', md]).decode('utf-8')
    # Bỏ kiểu mặc định của pandoc (giới hạn bề ngang 36em, lề lớn) rồi gắn kiểu in của mình.
    html = re.sub(r'<style>.*?</style>', '', html, flags=re.S).replace('</head>', f'<style>{CSS_IN}</style></head>')
    with sync_playwright() as p:
        chrome = os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium')
        tr = p.chromium.launch(executable_path=chrome if os.path.exists(chrome) else None)
        trg = tr.new_page()
        trg.set_content(html)
        trg.pdf(path=ra, format='A4', display_header_footer=True, header_template=DAU_TRANG,
                footer_template=CHAN_TRANG, margin={'top': '2.2cm', 'bottom': '2cm', 'left': '3cm', 'right': '2cm'})
        tr.close()


def main():
    import sys
    thu_muc_gv = sys.argv[sys.argv.index('--gv') + 1] if '--gv' in sys.argv else None
    if thu_muc_gv and os.path.abspath(thu_muc_gv).startswith(GOC + os.sep):
        sys.exit('Thư mục đáp án phải nằm NGOÀI kho — kho công khai.')
    os.makedirs(RA, exist_ok=True)
    with tempfile.TemporaryDirectory() as tam:
        mau = os.path.join(tam, 'mau.docx'); mau_a4(mau)
        for md in sorted(glob.glob(os.path.join(GOC, 'docs', 'PHIEU-HOC-TAP-CHUONG-*.md'))):
            ten = os.path.splitext(os.path.basename(md))[0]
            xuat(md, os.path.join(RA, ten + '.docx'), mau)
            xuat_pdf(md, os.path.join(RA, ten + '.pdf'), ten)
            print(ten, '→ .docx và .pdf')
            if thu_muc_gv:
                da = os.path.join(thu_muc_gv, ten.replace('PHIEU-HOC-TAP', 'DAP-AN') + '.md')
                if os.path.exists(da):
                    gop = os.path.join(tam, ten + '-GV.md')
                    with open(gop, 'w', encoding='utf-8') as f:
                        f.write(open(md, encoding='utf-8').read() + '\n\n' + open(da, encoding='utf-8').read())
                    xuat(gop, os.path.join(thu_muc_gv, ten + '-GV.docx'), mau)
                    xuat_pdf(gop, os.path.join(thu_muc_gv, ten + '-GV.pdf'), ten + ' (GV)')
                    print(ten, '→ -GV.docx và -GV.pdf (ngoài kho)')


if __name__ == '__main__':
    main()
