# YKS Hazırlık — free YKS practice app

A PWA for YKS students that works on phones and desktops. It has:
- official ÖSYM past exams: every YKS so far, TYT and AYT for 2018–2026, 2,600+ questions
- a question bank (Soru Bankası) that sorts every question by subject
- a test builder: pick subjects, years and a question count, shuffled or by year
- exam and practice modes, with a "come back later" flag and time spent on each question
- a video solution button that searches YouTube for that exact question
- a net calculator, a mistake notebook and statistics
- Today rings for the daily goal
- light and dark appearance
- an Arabic, Turkish and English interface

Progress is saved on the device.

## Run it locally
```
npm install
npm run dev        # http://localhost:5173
```

## Add another exam
1. Download the booklet PDF from ÖSYM: <https://osym.gov.tr/SinavGrubu/Menu/323>
2. Save it in `exams/osym/`. This folder is not committed.
3. Set up the Python environment. You only need to do this once:
   ```
   python -m venv .venv
   .venv/Scripts/python -m pip install pymupdf pillow
   ```
4. Cut the booklet into question images:
   ```
   .venv/Scripts/python tools/extract_exam.py exams/osym/YKS_2025_TYT.pdf --id 2025-tyt --type TYT --year 2025
   ```
   The script prints a check for every section. It should show `questions=N key=N missing=[]`.
   It writes the question images to `public/data/exams/<id>/` and updates `public/data/index.json`.

## Publish on GitHub Pages
1. Create a **public** repository on GitHub, for example `yks`.
2. Push this folder to its `main` branch.
3. On GitHub, open **Settings → Pages → Source** and choose **GitHub Actions**.
4. Every push now builds and deploys the app to `https://<username>.github.io/yks/`.
5. Optional: set `REPORT_URL` in `src/config.ts` to `https://github.com/<username>/yks/issues/new`.
   Students' "Report an issue" taps then arrive as GitHub issues.

Students open the link and choose **Add to Home Screen** to install it like an app.

## Copyright
Question images come from official ÖSYM booklets, and ÖSYM owns their copyright. The app credits ÖSYM and
keeps the ÖSYM watermark. Ask ÖSYM for written permission before sharing the app widely.
