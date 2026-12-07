import csv, hashlib, io, json, re, zipfile
from pathlib import Path
from collections import Counter
from PIL import Image
root=Path(".")
archive=root/"aromaharu-selected-photo-update.zip"
assert hashlib.sha256(archive.read_bytes()).hexdigest()=="c56812d77d5200c3a726093bdc0e40c424b295e3f16bb806f3bd980b2748aa5b"
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    manifest=list(csv.DictReader(io.StringIO(z.read("photo-selection-manifest.csv").decode("utf-8-sig"))))
    assert len(manifest)==82
    assert Counter(r["decision"] for r in manifest)=={"replace":71,"add":11} or Counter(r["decision"] for r in manifest)=={"replace":71,"new":11}
    by_code={r["code"]:r for r in manifest}
    assert len(by_code)==82
    assert set(z.namelist())=={"photo-selection-manifest.csv"}|{r["new_image_path"] for r in manifest}
    images={}
    for code,r in by_code.items():
        name=r["new_image_path"]
        assert re.fullmatch(r"product-images/\d+\.(?:jpg|png|webp|jpeg)",name) and Path(name).stem==code
        assert r["source_kind"]=="official_first_party_local"
        b=z.read(name)
        assert hashlib.sha256(b).hexdigest()==r["new_sha256"]
        with Image.open(io.BytesIO(b)) as im:
            assert im.size==(int(r["new_width"]),int(r["new_height"]))
            im.verify()
        images[name]=b
    (root/"photo_selection_manifest_20261207.csv").write_bytes(z.read("photo-selection-manifest.csv"))
p=root/"products.csv"
with p.open(encoding="utf-8-sig",newline="") as f:
    rd=csv.DictReader(f);fields=rd.fieldnames;rows=list(rd)
assert len(rows)==349 and len({r["code"] for r in rows})==349
assert sum(bool(r["image_path"]) for r in rows)==336
assert set(by_code)<={r["code"] for r in rows}
old={r["code"]:r.copy() for r in rows}
for code,r in by_code.items():
    assert old[code]["image_path"]==r["old_image_path"],code
    assert bool(old[code]["image_path"])==(r["decision"]=="replace"),code
def patch(row):
    r=by_code.get(str(row["code"]))
    if r:
        assert (row.get("image_path") or "")==r["old_image_path"]
        row["image_path"]=r["new_image_path"]
        row["image_kind"]=r["source_kind"]
    return row
for row in rows: patch(row)
assert sum(bool(r["image_path"]) for r in rows)==347
with p.open("w",encoding="utf-8-sig",newline="") as f:
    wr=csv.DictWriter(f,fieldnames=fields);wr.writeheader();wr.writerows(rows)
for filename in ("index.html","share.html"):
    p=root/filename
    html=p.read_text(encoding="utf-8")
    m=re.search(r"const DATA\s*=\s*(\[[\s\S]*?\]);",html)
    assert m
    data=json.loads(m.group(1))
    assert len(data)==349 and {str(r["code"]) for r in data}==set(old)
    for r in data: patch(r)
    assert {str(r["code"]):r.get("image_path") or "" for r in data}=={r["code"]:r["image_path"] for r in rows}
    blob=json.dumps(data,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
    p.write_text(html[:m.start(1)]+blob+html[m.end(1):],encoding="utf-8")
for name,b in images.items():
    p=root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b)
for r in rows:
    path=r["image_path"]
    if path:
        assert not path.startswith(("http:","https:","//"))
        assert (root/path).is_file()
report={"products":349,"registered":347,"replaced":71,"added":11,"external_image_paths":0,"missing":[{"code":r["code"],"name":r["name"]} for r in rows if not r["image_path"]],"visual_review":"remaining candidates pending","prior_images_preserved_in_git":True}
(root/"photo_selection_report_20261207.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
archive.unlink()
print(json.dumps(report,ensure_ascii=False))
