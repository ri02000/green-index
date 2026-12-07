import csv, hashlib, io, json, re, zipfile
from pathlib import Path

root = Path(".")
archives = {
    "aromaharu-upload-01.zip": "3e72b1556b3806462ec4401d60478f7a24f8439dba35ed5d60058573f92105a6",
    "aromaharu-upload-02.zip": "18db527e4c2b1ec432c2842d7d6b9745f779123ad52d0bd7eec1252357403ce9",
}
images = {}
manifest = None
for filename, digest in archives.items():
    p = root / filename
    assert hashlib.sha256(p.read_bytes()).hexdigest() == digest, filename
    with zipfile.ZipFile(p) as z:
        assert z.testzip() is None
        for name in z.namelist():
            if name == "photo-manifest.csv":
                manifest = list(csv.DictReader(io.StringIO(z.read(name).decode("utf-8-sig"))))
            elif re.fullmatch(r"product-images/[A-Za-z0-9]+\.(?:png|jpg|webp)", name):
                assert name not in images, name
                images[name] = z.read(name)
            elif name != "missing-photos.csv":
                raise ValueError("Unexpected ZIP member: " + name)
assert manifest is not None and len(manifest) == len(images) == 336
by_code = {r["code"]: r for r in manifest}
assert len(by_code) == 336
assert {r["local_image_path"] for r in manifest} == set(images)
for code,r in by_code.items():
    assert Path(r["local_image_path"]).stem == code
    assert r["source_kind"] in {"user_supplied_product_photo","official_first_party_local","official_brochure_local","official_review_local"}
csv_path = root / "products.csv"
with csv_path.open(encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    fields = reader.fieldnames
    rows = list(reader)
assert len(rows)==349 and len({r["code"] for r in rows})==349
assert set(by_code) <= {r["code"] for r in rows}
def patch(p):
    code = str(p["code"])
    if code in by_code:
        m = by_code[code]
        p["image_path"] = m["local_image_path"]
        p["image_kind"] = m["source_kind"]
    elif str(p.get("image_path","")).startswith(("http://","https://","//")):
        p["image_path"] = ""
        p["image_kind"] = ""
    return p
for r in rows:
    patch(r)
with csv_path.open("w",encoding="utf-8-sig",newline="") as f:
    writer=csv.DictWriter(f,fieldnames=fields)
    writer.writeheader()
    writer.writerows(rows)
for filename in ["index.html","share.html"]:
    path=root/filename
    html=path.read_text(encoding="utf-8")
    match=re.search(r"const DATA\s*=\s*(\[[\s\S]*?\]);",html)
    assert match
    data=json.loads(match.group(1))
    assert len(data)==349 and {str(p["code"]) for p in data}=={r["code"] for r in rows}
    for p in data:
        patch(p)
    assert all(not str(p.get("image_path","")).startswith(("http://","https://","//")) for p in data)
    blob=json.dumps(data,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
    html=html[:match.start(1)]+blob+html[match.end(1):]
    # Count all locally sourced photographs, not just old categories.
    start=html.index("const photoLocal=DATA.filter")
    end=html.index(";\n",html.index("$('#photoCount').textContent=",start))+1
    html=html[:start]+ "const photoLocal=DATA.filter(p=>p.image_path&&!/^(https?:)?\\/\\//i.test(p.image_path)).length;$('#photoCount').textContent=`제품 사진 ${photoLocal}개 · 자체 저장 ${photoLocal}개 · 미확보 ${DATA.length-photoLocal}개`;" +html[end:]
    html=html.replace("일부 제품은 이용자 제공 사진을 사용하고, 일부는 도테라 공식 이미지 서버의 사진을 직접 참조합니다.","제품 사진은 홈페이지 내부에 저장된 파일을 사용합니다.")
    path.write_text(html,encoding="utf-8")
for name,content in images.items():
    path=root/name
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(content)
report={"products":len(rows),"imported":len(images),"local_image_paths":sum(bool(r["image_path"]) and not r["image_path"].startswith(("http://","https://","//")) for r in rows),"missing":[{"code":r["code"],"name":r["name"]} for r in rows if not r["image_path"]],"external_image_paths":sum(r["image_path"].startswith(("http://","https://","//")) for r in rows),"visual_review":"pending"}
for r in rows:
    if r["image_path"]:
        assert (root/r["image_path"]).is_file(),r["code"]
(root/"photo_import_20261207.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
for filename in archives:
    (root/filename).unlink()
print(json.dumps(report,ensure_ascii=False))
