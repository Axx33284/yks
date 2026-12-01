# YKS Practice App — Plan

## 1. What it is
A free, mobile-first app that YKS students open from a shared link.

- **Interface:** Arabic (default, right-to-left), Turkish and English. Students can switch at any time.
- **Questions:** they stay in their original **Turkish**, exactly as ÖSYM and MEB publish them. Nothing is translated.
- **Translation helper:** a student can select a word or sentence in a question and see its meaning in Arabic or English. This helps Arab students with Turkish terms without changing the exam.

## 2. How to ship it: website, Android app or GitHub Pages?

| Option | How students get it | Cost | Effort | Verdict |
|---|---|---|---|---|
| **PWA on GitHub Pages** | A link like `yourname.github.io/yks`, then "Add to Home Screen" for an app icon | Free | Lowest | **Start here** |
| Website on Vercel or Netlify | A link like `yks-app.vercel.app` | Free | Low | Same as above. Pick this one if you later want server features. |
| Android app (APK or Play Store) | Install an APK file, or download from Google Play | Free as an APK. Google Play charges a one-time **$25** fee. | Medium | **Later.** Wrap the same PWA using PWABuilder or Capacitor. No rewrite is needed. |

**Recommendation:** build it once as a **PWA** (Progressive Web App) and host it on **GitHub Pages**:
- **One link works on every phone:** Android, iPhone and desktop.
- **Installable:** students can add it to the home screen, where it opens full-screen like a real app.
- **Offline:** tests a student has opened keep working without internet.
- **Updates are instant:** you push to GitHub, and everyone has the new version.
- **Android app later:** when you want a Play Store listing, PWABuilder turns the same site into an Android app.

**GitHub Pages limits to know:**
- The repository must be **public** on a free account.
- Sites are limited to about 1 GB, with a soft limit of about 100 GB of traffic per month. That is plenty for PDFs and question images for thousands of students.
- Pages only serves static files. Accounts and cloud saves therefore use **Supabase**, which has a free tier.

## 3. Tech stack
- **Vite + React + TypeScript + Tailwind.** These build to static files, which suits GitHub Pages.
- **i18next** for the Arabic, Turkish and English interface, with automatic right-to-left layout for Arabic.
- **IndexedDB** to save progress on the phone, so it works without logging in.
- **Supabase** for optional accounts and cloud sync.
  - Sign-in is with Google or an email code.
  - Progress follows the student to any device.
  - When a student logs in for the first time, the progress already saved on the phone is merged into the account.
- **vite-plugin-pwa** for installing the app and offline use.
- **GitHub Actions** to deploy automatically on every push.

## 4. How questions are stored
Each question is stored as a **cropped image** taken from the official PDF. This keeps the exact formatting, math, graphs and figures. The image comes with a small data file:

```json
{ "id": "2026-TYT-MAT-12", "exam": "TYT", "year": 2026, "subject": "Matematik",
  "topic": "Problemler", "image": "q/2026/tyt/mat-12.webp", "answer": "C" }
```

- **Answer keys** come from the end of each ÖSYM booklet.
- **Building the bank:** a script splits each PDF into one image per question. An admin page then lets you tag the subject and topic, and fix anything the script got wrong.

## 5. Features (based on what students praise and complain about)

**Complaints we avoid:**
- Wrong answer keys and broken questions. *Fix:* every question has a "Report" button, and answer keys come only from the official sources.
- Apps that turn paid or start forcing ads. *Fix:* free and **no ads**.
- Exams shown only as PDFs. *Fix:* interactive questions with automatic checking.
- Lost progress. *Fix:* saved on the phone, plus cloud sync for students who log in.
- Slow support. *Fix:* in-app feedback that goes directly to you.

**Wanted features we include:**
- **Exam mode:** the real time limit, an optical answer sheet, and a review at the end.
- **Practice mode:** the answer shows immediately after each question.
- **Net calculator:** 4 wrong answers cancel 1 correct one. It also gives an estimated TYT and AYT score.
- **Mistake notebook (Yanlış Defteri):** collects every wrong answer and every bookmarked question.
- **Pinned tests and resume:** "Continue where you left off" on the home screen.
- **Filters** by year, exam (TYT or AYT), subject and topic.
- **Statistics:** net trend over time, accuracy per topic, and weakest topics.
- **YKS countdown** and a daily goal or study streak.
- **Dark mode** and adjustable text size.
- **Later:** worked solutions for each question, and asking a teacher.

**Layout:** a bottom tab bar, the common pattern in Tudu, Koç'a Sor, Pakodemy and Kunduz.
- **Home:** countdown, continue, pinned tests
- **Tests:** past exams and MEB tests
- **Mistakes**
- **Stats**
- **Profile / Settings:** language, account

## 6. Content sources (official)
- **ÖSYM past exams.** The YKS page lists every year's booklets with answer keys: <https://osym.gov.tr/SinavGrubu/Menu/323>
- **MEB tests.** The MEBİ YKS Tarama Testi books (the "official new tests" from the Ministry of Education): <https://ogmmateryal.eba.gov.tr/mebi-tarama-testi-kitaplari>

**Copyright:** ÖSYM booklets state that their questions may not be reproduced without ÖSYM's written permission. The app is free and non-commercial, and it credits ÖSYM. Even so, the safest path is to send ÖSYM a short permission request before you share the app widely. MEB materials are published for free student use, but check their terms as well.

## 7. Build order
1. **MVP:**
   - App shell with the three languages and the bottom tab bar
   - The 2026 TYT as an interactive test in exam and practice modes
   - Progress saved on the phone
   - Net calculator
   - Deployed to GitHub Pages
2. Add the remaining booklets (2018–2026, TYT and AYT), plus subject and topic tags.
3. Mistake notebook, pinned tests, statistics and countdown.
4. Supabase accounts and cloud sync.
5. Offline mode and polish. Optionally, publish the Android app through PWABuilder.
