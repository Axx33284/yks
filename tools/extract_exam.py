"""
Cut an official ÖSYM YKS booklet (PDF) into one image per question + JSON metadata.

Usage:
  .venv/Scripts/python tools/extract_exam.py exams/osym/YKS_2026_TYT.pdf --id 2026-tyt --type TYT --year 2026

Output:
  public/data/exams/<id>/*.webp     question + shared-passage images
  public/data/exams/<id>.json       exam metadata, sections, answers
  and updates public/data/index.json (list of all exams)

Layout assumptions (true for ÖSYM booklets 2018+): A4, two columns split by a
vertical line at x≈297, every question starts with a bold "N." at the column's
left edge, page header carries a code like "2026-TYT/TÜR", answer key is on the
last page(s) as "N.   X" lines grouped under "... TESTİ" headings.
"""
import argparse
import io
import json
import re
import sys
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_ROOT = ROOT / "public" / "data" / "exams"

PAGE_MID = 297.6
COLS = [(38.0, PAGE_MID - 1.5), (PAGE_MID + 1.5, 566.0)]
CONTENT_BOTTOM = 745.0
DPI = 200
NUM_RE = re.compile(r"^\s*(\d{1,2})\.\s*$")
GROUP_RE = re.compile(r"^\s*(\d{1,2})\.?\s*[-–]\s*(\d{1,2})\.\s*soruları", re.I)
HEADER_RE = re.compile(r"^\s*\d{4}-(TYT|AYT|YDT)/(\S+)")
SUBJECT_RANGE_RE = re.compile(r"([A-ZÇĞİÖŞÜa-zçğıöşü][\wçğıöşüÇĞİÖŞÜ \-]+?)\s*\((\d+)\s*-\s*(\d+)\)")


def slug(code):
    return code.translate(str.maketrans("ÇĞİÖŞÜçğıöşü", "CGIOSUcgiosu")).lower()


# Older booklets (2018–2021) print "Türkçe", "Sosyal"… in the header instead of TÜR, SOS…;
# map the section title to one code so every year shares the same section codes.
TITLE_CODES = [
    ("TÜRK DİLİ VE EDEBİYATI", "TDE-SB1"),
    ("SOSYAL BİLİMLER-2", "SB2"),
    ("SOSYAL BİLİMLER 2", "SB2"),
    ("TEMEL MATEMATİK", "TEM"),
    ("TÜRKÇE", "TÜR"),
    ("SOSYAL BİLİMLER", "SOS"),
    ("FEN BİLİMLERİ", "FEN"),
    ("MATEMATİK", "MAT"),
]


def canonical_code(title, fallback):
    t = title.upper()
    return next((c for k, c in TITLE_CODES if k in t), fallback)


def is_horizontal(line):
    dx, dy = line["dir"]
    return abs(dx - 1) < 1e-3 and abs(dy) < 1e-3


def page_lines(page):
    out = []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            if not is_horizontal(l):
                continue  # skips the diagonal ÖSYM watermark
            text = "".join(s["text"] for s in l["spans"])
            if text.strip():
                out.append((pymupdf.Rect(l["bbox"]), text))
    return out


def rebuild_text(lines):
    """Merge PDF line fragments into readable rows and paragraphs."""
    rows = []  # [y0, y1, [(x, text)]]
    for r, t in sorted(lines, key=lambda x: (x[0].y0, x[0].x0)):
        mid = (r.y0 + r.y1) / 2
        for row in rows:
            if row[0] - 1 <= mid <= row[1] + 1:
                row[2].append((r.x0, t))
                row[0], row[1] = min(row[0], r.y0), max(row[1], r.y1)
                break
        else:
            rows.append([r.y0, r.y1, [(r.x0, t)]])
    rows.sort(key=lambda row: row[0])
    out, prev = [], None
    for y0, y1, parts in rows:
        text = " ".join(p.strip() for _, p in sorted(parts) if p.strip())
        text = re.sub(r"\s+", " ", text)
        if not text:
            continue
        starts_choice = re.match(r"^[A-E]\)", text) or re.match(r"^(I|II|III|IV|V)\.", text)
        if prev is None:
            out.append(text)
        elif y0 - prev > 8 or starts_choice:
            out.append("\n" + text)  # gap or a new option -> new paragraph
        else:
            out[-1] += " " + text
        prev = y1
    return "\n".join(s.strip("\n") if i == 0 else s for i, s in enumerate(out)).replace("\n\n", "\n").strip()


def content_top(page):
    for d in page.get_drawings():
        r = d["rect"]
        if abs(r.x0 - PAGE_MID) < 3 and r.height > 300:
            return r.y0 + 2
    return None


def save_clip(page, rect, path: Path):
    pix = page.get_pixmap(dpi=DPI, clip=rect)
    img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    img.save(path, "WEBP", quality=80, method=6)
    return img.size


def parse_answer_key(doc):
    """Returns list of (section_heading, {n: letter})."""
    sections = []
    cancelled = []
    for page in doc:
        text = page.get_text()
        if "CEVAP" not in text.upper() and not re.search(r"^\s*1\.\s+[A-E]\s*$", text, re.M):
            continue
        current = None
        for raw in text.splitlines():
            line = raw.strip()
            if line.endswith("TESTİ") or line.endswith("TESTI"):
                current = (line, {})
                sections.append(current)
                continue
            m = re.match(r"^(\d{1,2})\.\s+([A-E])$", line)
            if m and current is not None:
                current[1][int(m.group(1))] = m.group(2)
            # a cancelled question ("7. İPTAL") is printed after the whole key
            c = re.match(r"^(\d{1,2})\.\s+İPTAL$", line)
            if c:
                cancelled.append(int(c.group(1)))
    sections = [s for s in sections if s[1]]
    # give each cancelled number to the section whose key skips it (it has n-1 and n+1)
    for n in cancelled:
        for _, ans in sections:
            if n not in ans and (n - 1 in ans or n + 1 in ans):
                ans[n] = None
                print(f"cancelled by ÖSYM: question {n}", file=sys.stderr)
                break
    return sections


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pdf")
    ap.add_argument("--id", required=True)
    ap.add_argument("--type", required=True, choices=["TYT", "AYT", "YDT"])
    ap.add_argument("--year", type=int, required=True)
    ap.add_argument("--source", default="ÖSYM")
    args = ap.parse_args()

    doc = pymupdf.open(args.pdf)
    out_dir = OUT_ROOT / args.id
    out_dir.mkdir(parents=True, exist_ok=True)
    for f in out_dir.glob("*.webp"):
        f.unlink()

    sections = []  # {code, title, subjects:[(name,a,b)], questions:{n: {...}}, groups:[...]}
    by_code = {}

    for pno, page in enumerate(doc):
        lines = page_lines(page)
        header = next((m for _, t in lines if (m := HEADER_RE.match(t))), None)
        top = content_top(page)
        if not header or top is None:
            continue
        code = header.group(2)
        if code not in by_code:
            sec = {"code": code, "title": "", "subjects": [], "questions": {}, "groups": []}
            head = [(r, t.strip()) for r, t in lines if r.y1 < top and t.strip()]
            for i, (r, t) in enumerate(head):
                if t.endswith(("TESTİ", "TESTI")):
                    title = t
                    # title wrapped onto two lines? (e.g. "TÜRK DİLİ VE EDEBİYATI-SOSYAL" / "BİLİMLER-1 TESTİ")
                    if i > 0 and (head[i - 1][1].isupper() or t in ("TESTİ", "TESTI")) and not HEADER_RE.match(head[i - 1][1]):
                        title = head[i - 1][1] + " " + t
                    sec["title"] = title
            sec["code"] = canonical_code(sec["title"], code)
            instr = " ".join(t for r, t in lines if r.y1 < top)
            for m in SUBJECT_RANGE_RE.finditer(instr):
                name = re.sub(r"\s+", " ", m.group(1)).strip()
                name = re.split(r"\bsırasıyla\b|\biçin\b", name)[-1]
                name = re.sub(r"^(ve)\s+", "", name.strip(), flags=re.I).strip(" ,")
                sec["subjects"].append((name, int(m.group(2)), int(m.group(3))))
            by_code[code] = sec
            sections.append(sec)
        sec = by_code[code]

        drawings = [d["rect"] for d in page.get_drawings()]
        images = [pymupdf.Rect(i["bbox"]) for i in page.get_image_info()]

        for cx0, cx1 in COLS:
            def in_col(r):
                # columns are separated by the divider line; text may overhang the page edge a little
                return r.x0 >= cx0 - 6 and r.x1 <= cx1 + 12 and (r.x0 + r.x1) / 2 > cx0 and (r.x0 + r.x1) / 2 < cx1

            col_lines = [(r, t) for r, t in lines if in_col(r) and r.y0 >= top - 2 and r.y1 <= CONTENT_BOTTOM + 2]
            markers = []
            for r, t in col_lines:
                if (m := NUM_RE.match(t)) and r.x0 < cx0 + 30:
                    markers.append((r.y0, "q", int(m.group(1))))
                elif m := GROUP_RE.match(t):
                    markers.append((r.y0, "g", (int(m.group(1)), int(m.group(2)), t)))
            markers.sort(key=lambda x: x[0])
            # merge multi-line group headings: only first line matches GROUP_RE, fine.

            parts = [r for r, _ in col_lines]
            parts += [r for r in images if in_col(r) and r.y0 >= top - 2]
            parts += [r for r in drawings if in_col(r) and r.y0 >= top - 2 and r.y1 <= CONTENT_BOTTOM
                      and r.width < (cx1 - cx0) + 10 and r.height < 400]

            for i, (y, kind, val) in enumerate(markers):
                region_top = y - 5
                # a framed group heading: start at the frame
                for r in drawings:
                    if in_col(r) and r.y0 < y < r.y1 and r.y0 > top - 4 and r.height < 80:
                        region_top = min(region_top, r.y0 - 3)
                limit = markers[i + 1][0] - 5 if i + 1 < len(markers) else CONTENT_BOTTOM
                inside = [r for r in parts if r.y0 >= region_top - 1 and r.y0 < limit]
                if not inside:
                    continue
                bottom = min(max(r.y1 for r in inside) + 6, limit if i + 1 < len(markers) else CONTENT_BOTTOM)
                clip = pymupdf.Rect(cx0, region_top, cx1, bottom)
                # plain Turkish text of the region (for the in-app translate helper)
                region_text = rebuild_text([
                    (r, t) for r, t in col_lines
                    if r.y0 >= region_top - 1 and r.y0 < bottom and not NUM_RE.match(t)
                ])

                if kind == "q":
                    n = val
                    fname = f"{slug(sec['code'])}-{n:02d}.webp"
                    w, h = save_clip(page, clip, out_dir / fname)
                    sec["questions"][n] = {"n": n, "img": fname, "w": w, "h": h, "page": pno + 1,
                                           "text": region_text}
                else:
                    a, b, text = val
                    is_passage = "aşağıdaki" in text.lower()
                    fname = f"{slug(sec['code'])}-g{a:02d}-{b:02d}.webp"
                    w, h = save_clip(page, clip, out_dir / fname)
                    sec["groups"].append({"from": a, "to": b, "img": fname, "w": w, "h": h,
                                          "kind": "passage" if is_passage else "note",
                                          "text": region_text})

    # answers
    key = parse_answer_key(doc)
    if len(key) != len(sections):
        print(f"WARNING: {len(key)} answer-key sections vs {len(sections)} question sections", file=sys.stderr)
    for sec, (heading, answers) in zip(sections, key):
        for n, q in sec["questions"].items():
            q["answer"] = answers.get(n)
        missing = sorted(set(answers) - set(sec["questions"]))
        extra = sorted(set(sec["questions"]) - set(answers))
        print(f"{sec['code']:6} {sec['title']:<30} questions={len(sec['questions'])} key={len(answers)} "
              f"groups={len(sec['groups'])} missing={missing} extra={extra}")

    exam = {
        "id": args.id,
        "type": args.type,
        "year": args.year,
        "source": args.source,
        "durationMin": {"TYT": 165, "AYT": 180, "YDT": 180}[args.type],
        "sections": [],
    }
    for sec in sections:
        qs = []
        for n in sorted(sec["questions"]):
            q = sec["questions"][n]
            subj = next((s for s, a, b in sec["subjects"] if a <= n <= b), None)
            if subj:
                q["subject"] = subj
            g = next((g for g in sec["groups"] if g["from"] <= n <= g["to"]), None)
            if g:
                q["group"] = g["img"]
            qs.append(q)
        exam["sections"].append({
            "code": sec["code"],
            "title": sec["title"],
            "groups": sec["groups"],
            "questions": qs,
        })

    (OUT_ROOT / f"{args.id}.json").write_text(json.dumps(exam, ensure_ascii=False, indent=1), encoding="utf-8")

    index_path = ROOT / "public" / "data" / "index.json"
    index = json.loads(index_path.read_text(encoding="utf-8")) if index_path.exists() else {"exams": []}
    index["exams"] = [e for e in index["exams"] if e["id"] != args.id]
    index["exams"].append({
        "id": args.id, "type": args.type, "year": args.year, "source": args.source,
        "questionCount": sum(len(s["questions"]) for s in exam["sections"]),
        "sections": [{"code": s["code"], "title": s["title"], "count": len(s["questions"])} for s in exam["sections"]],
    })
    index["exams"].sort(key=lambda e: (-e["year"], e["type"]))
    index_path.write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    print("wrote", OUT_ROOT / f"{args.id}.json")


if __name__ == "__main__":
    main()
