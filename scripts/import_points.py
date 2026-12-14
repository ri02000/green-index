"""python3 scripts/import_points.py path/to/price.docx [--check] (python-docx)"""
import csv
import json
import re
import sys
from pathlib import Path
from decimal import Decimal
from collections import defaultdict
from docx import Document

root = Path(__file__).resolve().parents[1]
products = {p['code']: p for p in csv.DictReader((root / 'products.csv').open(encoding='utf-8-sig'))}
doc = Document(sys.argv[1])
points, observed = {}, defaultdict(set)
report = []
for i, table in enumerate(doc.tables, 1):
    header, *rows = table.rows
    fields = [cell.text.strip() for cell in header.cells]
    for j, row in enumerate(rows, 2):
        cells = dict(zip(fields, [cell.text.strip() for cell in row.cells]))
        code, name, value = (cells[k] for k in ('제품번호', '제품명', '차감 포인트'))
        if value != '불가' and not re.fullmatch(r'[0-9]+(?:[.][0-9]{1,2})?', value):
            raise ValueError((i, j, value))
        if code:
            observed[code].add(name)
            if code in points and points[code] != value:
                raise ValueError(f'Conflicting point values for {code}')
            points[code] = value
        site = products.get(code)
        status = '번호 공란' if not code else '홈페이지 번호 없음' if not site else '불가' if value == '불가' else '연결'
        if code and len(observed[code]) > 1:
            status = '같은 번호 다른 제품명'
        report.append([i,j,code,name,value,site['name'] if site else '',status])
for code, p in products.items():
    if code not in points:
        report.append(['','',code,'','',p['name'],'가격표 번호 없음'])
data = root / 'points-data.js'
prefix = 'const AROMA_POINTS = '
if '--check' in sys.argv:
    current = json.loads(data.read_text().removeprefix(prefix).strip().removesuffix(';'))
    assert current == points
else:
    data.write_text(prefix + json.dumps(points,ensure_ascii=False,indent=2) + ';\n')
    with (root / 'audits/points_20261214.csv').open('w',encoding='utf-8-sig',newline='') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(['표','행','제품번호','가격표 제품명','차감 포인트','홈페이지 제품명','대조 결과'])
        w.writerows(report)
eligible = [products[c] for c,v in points.items() if c in products and v!='불가']
for p in eligible:
    assert Decimal(points[p['code']])>0 and p['volume'] and (root / p['image_path']).is_file(), p['code']
from collections import Counter
print(Counter(r[-1] for r in report), len(eligible))
