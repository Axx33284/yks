import { useStore } from './store'

export type Lang = 'ar' | 'tr' | 'en'
export const LANGS: { code: Lang; label: string }[] = [
  { code: 'ar', label: 'العربية' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'en', label: 'English' },
]

const dict = {
  appName: { ar: 'تحضير YKS', tr: 'YKS Hazırlık', en: 'YKS Prep' },
  // tabs
  home: { ar: 'الرئيسية', tr: 'Ana Sayfa', en: 'Home' },
  tests: { ar: 'الاختبارات', tr: 'Testler', en: 'Tests' },
  mistakes: { ar: 'أخطائي', tr: 'Yanlışlarım', en: 'Mistakes' },
  stats: { ar: 'الإحصائيات', tr: 'İstatistik', en: 'Stats' },
  settings: { ar: 'الإعدادات', tr: 'Ayarlar', en: 'Settings' },
  // home
  hello: { ar: 'أهلاً بك 👋', tr: 'Merhaba 👋', en: 'Welcome 👋' },
  homeSub: { ar: 'كل يوم سؤال إضافي يقربك من حلمك', tr: 'Her gün bir soru daha, hedefe bir adım daha', en: 'One more question a day, one step closer' },
  daysLeft: { ar: 'يوم حتى امتحان YKS', tr: 'gün kaldı (YKS)', en: 'days until YKS' },
  estimated: { ar: 'تاريخ تقديري — يمكنك تعديله من الإعدادات', tr: 'Tahmini tarih — Ayarlar’dan değiştirebilirsin', en: 'Estimated date — change it in Settings' },
  continue: { ar: 'تابع من حيث توقفت', tr: 'Kaldığın yerden devam et', en: 'Continue where you left off' },
  pinned: { ar: 'الاختبارات المثبتة', tr: 'Sabitlenen testler', en: 'Pinned tests' },
  noPinned: { ar: 'ثبّت اختباراً بالضغط على 📌 ليظهر هنا', tr: 'Bir testi 📌 ile sabitle, burada görünsün', en: 'Pin a test with 📌 to see it here' },
  browseTests: { ar: 'تصفح الاختبارات', tr: 'Testlere göz at', en: 'Browse tests' },
  streak: { ar: 'أيام متتالية', tr: 'gün seri', en: 'day streak' },
  solvedToday: { ar: 'سؤال اليوم', tr: 'soru bugün', en: 'solved today' },
  totalSolved: { ar: 'سؤال إجمالاً', tr: 'toplam soru', en: 'total solved' },
  // tests
  pastExams: { ar: 'امتحانات ÖSYM السابقة', tr: 'ÖSYM Çıkmış Sınavlar', en: 'ÖSYM past exams' },
  questions: { ar: 'سؤال', tr: 'soru', en: 'questions' },
  minutes: { ar: 'دقيقة', tr: 'dakika', en: 'min' },
  fullExam: { ar: 'الامتحان كاملاً', tr: 'Tam sınav', en: 'Full exam' },
  chooseSection: { ar: 'أو اختر قسماً واحداً', tr: 'veya tek bir test seç', en: 'or pick one section' },
  mode: { ar: 'طريقة الحل', tr: 'Çözüm modu', en: 'Mode' },
  examMode: { ar: 'وضع الامتحان', tr: 'Sınav modu', en: 'Exam mode' },
  examModeDesc: { ar: 'مؤقت حقيقي، والنتيجة في النهاية', tr: 'Gerçek süre, sonuç en sonda', en: 'Real timer, results at the end' },
  practiceMode: { ar: 'وضع التدريب', tr: 'Alıştırma modu', en: 'Practice mode' },
  practiceModeDesc: { ar: 'بدون وقت، والإجابة تظهر فوراً', tr: 'Süre yok, cevap hemen görünür', en: 'No timer, answer shown instantly' },
  start: { ar: 'ابدأ', tr: 'Başla', en: 'Start' },
  resume: { ar: 'متابعة', tr: 'Devam et', en: 'Resume' },
  pin: { ar: 'تثبيت', tr: 'Sabitle', en: 'Pin' },
  unpin: { ar: 'إلغاء التثبيت', tr: 'Sabitlemeyi kaldır', en: 'Unpin' },
  saveOffline: { ar: 'حفظ للاستخدام بدون إنترنت', tr: 'Çevrimdışı için indir', en: 'Save for offline' },
  savedOffline: { ar: 'محفوظ بدون إنترنت ✓', tr: 'Çevrimdışı hazır ✓', en: 'Available offline ✓' },
  copyright: {
    ar: 'الأسئلة من كتيبات ÖSYM الرسمية وحقوقها محفوظة لـ ÖSYM.',
    tr: 'Sorular ÖSYM’nin resmi kitapçıklarından alınmıştır; telif hakları ÖSYM’ye aittir.',
    en: 'Questions are from official ÖSYM booklets; copyright belongs to ÖSYM.',
  },
  // player
  question: { ar: 'سؤال', tr: 'Soru', en: 'Question' },
  of: { ar: 'من', tr: '/', en: 'of' },
  prev: { ar: 'السابق', tr: 'Önceki', en: 'Previous' },
  next: { ar: 'التالي', tr: 'Sonraki', en: 'Next' },
  finish: { ar: 'إنهاء', tr: 'Bitir', en: 'Finish' },
  finishConfirm: { ar: 'هل تريد إنهاء الاختبار؟ الأسئلة الفارغة:', tr: 'Testi bitirmek istiyor musun? Boş soru:', en: 'Finish the test? Unanswered:' },
  answerSheet: { ar: 'ورقة الإجابة', tr: 'Cevap kâğıdı', en: 'Answer sheet' },
  clear: { ar: 'مسح الإجابة', tr: 'Cevabı sil', en: 'Clear answer' },
  bookmark: { ar: 'حفظ السؤال', tr: 'Kaydet', en: 'Bookmark' },
  bookmarked: { ar: 'محفوظ', tr: 'Kaydedildi', en: 'Saved' },
  textAndTranslate: { ar: 'النص والترجمة', tr: 'Metin ve çeviri', en: 'Text & translate' },
  translateHint: {
    ar: 'هذا نص السؤال بالتركية. حدّد كلمة أو جملة ثم اضغط ترجمة.',
    tr: 'Sorunun Türkçe metni. Bir kelime veya cümle seç, sonra Çevir’e bas.',
    en: 'The question’s Turkish text. Select a word or sentence, then tap Translate.',
  },
  translate: { ar: 'ترجمة', tr: 'Çevir', en: 'Translate' },
  translateAll: { ar: 'ترجمة النص كاملاً', tr: 'Tüm metni çevir', en: 'Translate everything' },
  textWarning: {
    ar: 'النص مستخرج آلياً وقد لا تظهر الرموز الرياضية بشكل صحيح — الصورة هي المرجع.',
    tr: 'Metin otomatik çıkarıldı; matematik sembolleri bozuk olabilir — asıl olan görseldir.',
    en: 'Text is auto-extracted; math symbols may be garbled — the image is the reference.',
  },
  close: { ar: 'إغلاق', tr: 'Kapat', en: 'Close' },
  correct: { ar: 'صحيح', tr: 'Doğru', en: 'Correct' },
  wrong: { ar: 'خطأ', tr: 'Yanlış', en: 'Wrong' },
  blank: { ar: 'فارغ', tr: 'Boş', en: 'Blank' },
  net: { ar: 'الصافي (نت)', tr: 'Net', en: 'Net' },
  correctAnswer: { ar: 'الإجابة الصحيحة', tr: 'Doğru cevap', en: 'Correct answer' },
  timeUp: { ar: 'انتهى الوقت!', tr: 'Süre doldu!', en: 'Time is up!' },
  report: { ar: 'إبلاغ عن خطأ', tr: 'Hata bildir', en: 'Report an issue' },
  reported: { ar: 'شكراً! تم حفظ البلاغ', tr: 'Teşekkürler! Bildirim kaydedildi', en: 'Thanks! Report saved' },
  tapToZoom: { ar: 'اضغط على الصورة للتكبير', tr: 'Büyütmek için görsele dokun', en: 'Tap image to zoom' },
  exit: { ar: 'خروج', tr: 'Çık', en: 'Exit' },
  // result
  results: { ar: 'النتيجة', tr: 'Sonuç', en: 'Results' },
  totalNet: { ar: 'مجموع الصافي', tr: 'Toplam net', en: 'Total net' },
  netRule: { ar: '٤ إجابات خاطئة تلغي إجابة صحيحة واحدة', tr: '4 yanlış 1 doğruyu götürür', en: '4 wrong answers cancel 1 correct' },
  review: { ar: 'مراجعة الإجابات', tr: 'Cevapları incele', en: 'Review answers' },
  onlyWrong: { ar: 'الخاطئة فقط', tr: 'Sadece yanlışlar', en: 'Wrong only' },
  all: { ar: 'الكل', tr: 'Tümü', en: 'All' },
  yourAnswer: { ar: 'إجابتك', tr: 'Cevabın', en: 'Your answer' },
  backHome: { ar: 'العودة للرئيسية', tr: 'Ana sayfaya dön', en: 'Back to home' },
  timeSpent: { ar: 'الوقت المستغرق', tr: 'Geçen süre', en: 'Time spent' },
  altNote: {
    ar: 'في قسم العلوم الاجتماعية يُحتسب فقط أحد الخيارين (الثقافة الدينية أو البديل)، حسب ما أجبت عنه أكثر.',
    tr: 'Sosyal Bilimler’de yalnızca bir seçenek (DKAB veya alternatif) sayılır — hangisini daha çok cevapladıysan.',
    en: 'In Social Sciences only one option (Religion or the alternative) counts — whichever you answered more.',
  },
  // mistakes
  mistakesSub: { ar: 'كل سؤال أخطأت فيه أو حفظته يأتي هنا. حلّه صحيحاً ليخرج من القائمة.', tr: 'Yanlış yaptığın veya kaydettiğin her soru burada. Doğru çözünce listeden çıkar.', en: 'Every question you got wrong or saved lands here. Solve it right to clear it.' },
  noMistakes: { ar: 'لا توجد أخطاء بعد — ابدأ اختباراً!', tr: 'Henüz yanlış yok — bir teste başla!', en: 'No mistakes yet — start a test!' },
  solveAgain: { ar: 'حل الأخطاء مجدداً', tr: 'Yanlışları tekrar çöz', en: 'Re-solve mistakes' },
  saved: { ar: 'المحفوظة', tr: 'Kaydedilenler', en: 'Saved' },
  wrongOnes: { ar: 'الخاطئة', tr: 'Yanlışlar', en: 'Wrong' },
  remove: { ar: 'حذف', tr: 'Kaldır', en: 'Remove' },
  // stats
  attempts: { ar: 'الاختبارات المحلولة', tr: 'Çözülen testler', en: 'Tests taken' },
  accuracy: { ar: 'نسبة الصواب', tr: 'Doğruluk', en: 'Accuracy' },
  bySubject: { ar: 'حسب المادة', tr: 'Derslere göre', en: 'By subject' },
  netHistory: { ar: 'تطور الصافي', tr: 'Net gelişimi', en: 'Net over time' },
  noStats: { ar: 'أنهِ اختباراً واحداً لتظهر إحصائياتك', tr: 'İstatistikler için bir test bitir', en: 'Finish a test to see your stats' },
  weakest: { ar: 'تحتاج إلى مراجعة', tr: 'Çalışman gereken', en: 'Needs work' },
  // settings
  language: { ar: 'اللغة', tr: 'Dil', en: 'Language' },
  theme: { ar: 'المظهر', tr: 'Tema', en: 'Theme' },
  dark: { ar: 'داكن', tr: 'Koyu', en: 'Dark' },
  light: { ar: 'فاتح', tr: 'Açık', en: 'Light' },
  system: { ar: 'تلقائي', tr: 'Sistem', en: 'System' },
  examDate: { ar: 'تاريخ امتحان YKS', tr: 'YKS tarihi', en: 'YKS exam date' },
  backup: { ar: 'نسخ احتياطي للتقدم', tr: 'İlerleme yedeği', en: 'Progress backup' },
  backupDesc: {
    ar: 'تقدمك محفوظ على هذا الجهاز. صدّر ملفاً لنقله إلى جهاز آخر.',
    tr: 'İlerlemen bu cihazda kayıtlı. Başka cihaza taşımak için dosya olarak dışa aktar.',
    en: 'Your progress is saved on this device. Export a file to move it to another device.',
  },
  export: { ar: 'تصدير', tr: 'Dışa aktar', en: 'Export' },
  import: { ar: 'استيراد', tr: 'İçe aktar', en: 'Import' },
  imported: { ar: 'تم استيراد التقدم ✓', tr: 'İlerleme içe aktarıldı ✓', en: 'Progress imported ✓' },
  importFail: { ar: 'الملف غير صالح', tr: 'Geçersiz dosya', en: 'Invalid file' },
  reset: { ar: 'حذف كل التقدم', tr: 'Tüm ilerlemeyi sil', en: 'Delete all progress' },
  resetConfirm: { ar: 'سيتم حذف كل تقدمك نهائياً من هذا الجهاز. متأكد؟', tr: 'Tüm ilerlemen bu cihazdan kalıcı olarak silinecek. Emin misin?', en: 'All progress will be permanently deleted from this device. Sure?' },
  installApp: { ar: 'ثبّت التطبيق على هاتفك', tr: 'Uygulamayı telefonuna yükle', en: 'Install the app on your phone' },
  installDesc: {
    ar: 'من قائمة المتصفح اختر "إضافة إلى الشاشة الرئيسية".',
    tr: 'Tarayıcı menüsünden "Ana ekrana ekle"yi seç.',
    en: 'From the browser menu choose "Add to Home Screen".',
  },
  install: { ar: 'تثبيت', tr: 'Yükle', en: 'Install' },
  about: { ar: 'حول التطبيق', tr: 'Hakkında', en: 'About' },
  aboutText: {
    ar: 'تطبيق مجاني بدون إعلانات لطلاب YKS. الأسئلة بالتركية كما في الامتحان الحقيقي.',
    tr: 'YKS öğrencileri için ücretsiz ve reklamsız. Sorular gerçek sınavdaki gibi Türkçe.',
    en: 'Free and ad-free for YKS students. Questions stay in Turkish, just like the real exam.',
  },
  loading: { ar: 'جارٍ التحميل…', tr: 'Yükleniyor…', en: 'Loading…' },
  loadError: { ar: 'تعذّر التحميل. تحقق من الإنترنت.', tr: 'Yüklenemedi. İnternetini kontrol et.', en: 'Could not load. Check your connection.' },
  inProgress: { ar: 'قيد الحل', tr: 'Devam ediyor', en: 'In progress' },
  answered: { ar: 'مُجاب', tr: 'cevaplandı', en: 'answered' },
  delete: { ar: 'حذف', tr: 'Sil', en: 'Delete' },
  // v2
  today: { ar: 'اليوم', tr: 'Bugün', en: 'Today' },
  ringQuestions: { ar: 'الأسئلة', tr: 'Soru', en: 'Questions' },
  ringAccuracy: { ar: 'الدقة', tr: 'Doğruluk', en: 'Accuracy' },
  ringMinutes: { ar: 'الدقائق', tr: 'Dakika', en: 'Minutes' },
  goal: { ar: 'الهدف', tr: 'Hedef', en: 'Goal' },
  dailyGoal: { ar: 'هدف الأسئلة اليومي', tr: 'Günlük soru hedefi', en: 'Daily question goal' },
  appearance: { ar: 'المظهر', tr: 'Görünüm', en: 'Appearance' },
  automatic: { ar: 'تلقائي', tr: 'Otomatik', en: 'Automatic' },
  appearanceHint: {
    ar: '«تلقائي» يتبع إعدادات جهازك.',
    tr: '“Otomatik” cihazının ayarını izler.',
    en: '“Automatic” follows your device setting.',
  },
  netCalc: { ar: 'حاسبة الصافي', tr: 'Net Hesaplama', en: 'Net Calculator' },
  netCalcDesc: { ar: 'أدخل عدد الإجابات الصحيحة والخاطئة لكل قسم', tr: 'Her test için doğru ve yanlış sayını gir', en: 'Enter correct and wrong counts per section' },
  examsSolved: { ar: 'امتحانات محلولة', tr: 'sınav çözüldü', en: 'exams solved' },
  solved: { ar: 'تم الحل', tr: 'Çözüldü', en: 'Solved' },
  quickActions: { ar: 'اختصارات', tr: 'Kısayollar', en: 'Shortcuts' },
  newest: { ar: 'أحدث امتحان', tr: 'En yeni sınav', en: 'Newest exam' },
  startNow: { ar: 'ابدأ الآن', tr: 'Hemen başla', en: 'Start now' },
  bestNet: { ar: 'أفضل صافي', tr: 'En iyi net', en: 'Best net' },
  sections: { ar: 'الأقسام', tr: 'Testler', en: 'Sections' },
  min: { ar: 'د', tr: 'dk', en: 'min' },
  remaining: { ar: 'متبقٍ', tr: 'kaldı', en: 'left' },
  keyboardHint: {
    ar: 'لوحة المفاتيح: A–E للإجابة، ← → للتنقل، F للعودة لاحقاً',
    tr: 'Klavye: A–E cevap, ← → gezin, F sonra dön',
    en: 'Keyboard: A–E to answer, ← → to move, F to flag',
  },
  // v3: question bank, builder, flags, video
  bank: { ar: 'بنك الأسئلة', tr: 'Soru Bankası', en: 'Question bank' },
  bankDesc: {
    ar: 'كل أسئلة ÖSYM السابقة مرتّبة حسب المادة',
    tr: 'Tüm çıkmış ÖSYM soruları derslere göre',
    en: 'Every past ÖSYM question, sorted by subject',
  },
  buildTest: { ar: 'أنشئ اختبارك', tr: 'Kendi testini oluştur', en: 'Build your own test' },
  buildTestDesc: {
    ar: 'اختر المواد والسنوات وعدد الأسئلة',
    tr: 'Ders, yıl ve soru sayısını sen seç',
    en: 'Pick subjects, years and a question count',
  },
  subjects: { ar: 'المواد', tr: 'Dersler', en: 'Subjects' },
  years: { ar: 'السنوات', tr: 'Yıllar', en: 'Years' },
  questionCount: { ar: 'عدد الأسئلة', tr: 'Soru sayısı', en: 'Number of questions' },
  order: { ar: 'الترتيب', tr: 'Sıralama', en: 'Order' },
  random: { ar: 'عشوائي', tr: 'Karışık', en: 'Shuffled' },
  byYear: { ar: 'حسب السنة', tr: 'Yıla göre', en: 'By year' },
  onlyUnsolved: { ar: 'فقط الأسئلة التي لم أحلّها', tr: 'Sadece çözmediklerim', en: 'Only questions I haven’t solved' },
  available: { ar: 'سؤال متاح', tr: 'uygun soru', en: 'questions available' },
  selectAll: { ar: 'تحديد الكل', tr: 'Tümünü seç', en: 'Select all' },
  clearAll: { ar: 'إلغاء الكل', tr: 'Temizle', en: 'Clear' },
  customTest: { ar: 'اختبار مخصص', tr: 'Özel test', en: 'Custom test' },
  pickSubject: { ar: 'اختر مادة واحدة على الأقل', tr: 'En az bir ders seç', en: 'Pick at least one subject' },
  videoSolution: { ar: 'حل بالفيديو', tr: 'Video çözüm', en: 'Video solution' },
  flag: { ar: 'العودة لاحقاً', tr: 'Sonra dön', en: 'Come back later' },
  flagged: { ar: 'للمراجعة', tr: 'İşaretli', en: 'Flagged' },
  flaggedLeft: { ar: 'المعلَّمة للمراجعة:', tr: 'İşaretli:', en: 'Flagged:' },
  avgTime: { ar: 'متوسط الوقت لكل سؤال', tr: 'Soru başına ortalama', en: 'Average per question' },
  slow: { ar: 'استغرق وقتاً طويلاً', tr: 'Uzun sürdü', en: 'Took long' },
  cancelled: {
    ar: 'ألغت ÖSYM هذا السؤال، فلا يُحتسب',
    tr: 'Bu soru ÖSYM tarafından iptal edildi, değerlendirilmez',
    en: 'ÖSYM cancelled this question, so it isn’t scored',
  },
  cancelledShort: { ar: 'ملغى', tr: 'İptal', en: 'Cancelled' },
  legendAnswered: { ar: 'مُجاب', tr: 'Cevaplı', en: 'Answered' },
  wrongShort: { ar: 'خطأ', tr: 'Y', en: 'W' },
  correctShort: { ar: 'صح', tr: 'D', en: 'C' },
} as const

export type TKey = keyof typeof dict

export function translate(lang: Lang, key: TKey): string {
  return dict[key][lang]
}

export function useT() {
  const lang = useStore((s) => s.settings.lang)
  return (key: TKey) => dict[key][lang]
}

// Section and subject names (ÖSYM codes / Turkish names -> localized)
const SECTION_NAMES: Record<string, Record<Lang, string>> = {
  TUR: { ar: 'اللغة التركية', tr: 'Türkçe', en: 'Turkish' },
  SOS: { ar: 'العلوم الاجتماعية', tr: 'Sosyal Bilimler', en: 'Social Sciences' },
  TEM: { ar: 'الرياضيات الأساسية', tr: 'Temel Matematik', en: 'Basic Mathematics' },
  FEN: { ar: 'العلوم', tr: 'Fen Bilimleri', en: 'Science' },
  MAT: { ar: 'الرياضيات', tr: 'Matematik', en: 'Mathematics' },
  'TDE-SB1': { ar: 'الأدب التركي – الاجتماعيات 1', tr: 'Edebiyat – Sosyal 1', en: 'Literature – Social 1' },
  SB2: { ar: 'العلوم الاجتماعية 2', tr: 'Sosyal Bilimler 2', en: 'Social Sciences 2' },
}

const SUBJECT_NAMES: Record<string, Record<Lang, string>> = {
  'Tarih': { ar: 'التاريخ', tr: 'Tarih', en: 'History' },
  'Coğrafya': { ar: 'الجغرافيا', tr: 'Coğrafya', en: 'Geography' },
  'Felsefe': { ar: 'الفلسفة', tr: 'Felsefe', en: 'Philosophy' },
  'Din Kültürü ve Ahlak Bilgisi': { ar: 'الثقافة الدينية والأخلاق', tr: 'Din Kültürü', en: 'Religion & Ethics' },
  'Fizik': { ar: 'الفيزياء', tr: 'Fizik', en: 'Physics' },
  'Kimya': { ar: 'الكيمياء', tr: 'Kimya', en: 'Chemistry' },
  'Biyoloji': { ar: 'الأحياء', tr: 'Biyoloji', en: 'Biology' },
  'Türk Dili ve Edebiyatı': { ar: 'اللغة التركية وآدابها', tr: 'Türk Dili ve Edebiyatı', en: 'Turkish Language & Literature' },
  'Tarih-1': { ar: 'التاريخ 1', tr: 'Tarih-1', en: 'History 1' },
  'Tarih-2': { ar: 'التاريخ 2', tr: 'Tarih-2', en: 'History 2' },
  'Coğrafya-1': { ar: 'الجغرافيا 1', tr: 'Coğrafya-1', en: 'Geography 1' },
  'Coğrafya-2': { ar: 'الجغرافيا 2', tr: 'Coğrafya-2', en: 'Geography 2' },
  'Felsefe Grubu': { ar: 'مجموعة الفلسفة', tr: 'Felsefe Grubu', en: 'Philosophy group' },
}

export function sectionName(code: string, title: string, lang: Lang) {
  const key = code.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()
  return SECTION_NAMES[key]?.[lang] ?? title
}

export function subjectName(name: string, lang: Lang) {
  return SUBJECT_NAMES[name]?.[lang] ?? name
}

/** A subject name or a section code (TUR, TEM, MAT…), localized. */
export function topicName(name: string, lang: Lang) {
  return SUBJECT_NAMES[name] ? SUBJECT_NAMES[name][lang] : sectionName(name, name, lang)
}
