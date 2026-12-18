"""Xuất Phiếu học tập (docs/PHIEU-HOC-TAP-CHUONG-*.md) ra Word A4 để in phát cho sinh viên.

ĐÁP ÁN KHÔNG NẰM TRONG KHO: kho công khai, sinh viên tìm là thấy. Ngày 18/12/2026 bản đầu từng
để phần đáp án ở cuối .md và xuất kèm tệp -GV.docx vào docs/; tác giả yêu cầu bỏ ra. Đáp án giữ
ở máy giảng viên, mỗi chương một tệp DAP-AN-CHUONG-N.md; muốn có bản GV thì gọi kèm thư mục đó,
kết quả ghi vào CHÍNH thư mục ấy, không ghi vào kho:

    python3 scripts/xuat_phieu_hoc_tap.py                      # bản sinh viên → docs/phieu-hoc-tap/
    python3 scripts/xuat_phieu_hoc_tap.py --gv <thư mục ngoài kho>   # thêm bản GV (phiếu + đáp án)

Khổ A4, lề 2 cm, chữ 12: pandoc mặc định ra khổ Letter của Mỹ, in trên giấy A4 sẽ lệch lề.
Cần pandoc và python-docx. Sửa ở .md rồi chạy lại, đừng sửa tay .docx.
© Đỗ Thùy Hương, 2026."""
import glob, os, subprocess, tempfile
from docx import Document
from docx.shared import Cm, Pt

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
        s.left_margin = s.right_margin = s.top_margin = s.bottom_margin = Cm(2)
    for ten in ('Normal', 'Body Text', 'First Paragraph', 'Compact'):
        if ten in [x.name for x in d.styles]:
            d.styles[ten].font.size = Pt(12)
            d.styles[ten].font.name = 'Times New Roman'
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
            print(ten, '→ .docx')
            if thu_muc_gv:
                da = os.path.join(thu_muc_gv, ten.replace('PHIEU-HOC-TAP', 'DAP-AN') + '.md')
                if os.path.exists(da):
                    gop = os.path.join(tam, ten + '-GV.md')
                    with open(gop, 'w', encoding='utf-8') as f:
                        f.write(open(md, encoding='utf-8').read() + '\n\n' + open(da, encoding='utf-8').read())
                    xuat(gop, os.path.join(thu_muc_gv, ten + '-GV.docx'), mau)
                    print(ten, '→ -GV.docx (ngoài kho)')


if __name__ == '__main__':
    main()
