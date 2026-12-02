// Rich Virtual Teacher scenarios, Smart Explanation segments, and Live Classroom Q&A
// for all 8 slides of Fiscal Strategy 2026 (not reading bullet points verbatim, but teaching like a live teacher!).

export const DEFAULT_VOICE_BY_CHARACTER = {
  Laylo: 'uz-UZ-MadinaNeural',
  Zebo: 'uz-UZ-MadinaNeural',
  Aziz: 'uz-UZ-SardorNeural',
  Jasur: 'uz-UZ-SardorNeural',
};

export const UZBEK_VOICES = [
  { id: 'uz-UZ-MadinaNeural', label: 'Madina (Ayol · Neural)', gender: 'female' },
  { id: 'uz-UZ-SardorNeural', label: 'Sardor (Erkak · Neural)', gender: 'male' },
];

export const FISCAL_TEACHER_SCCRIPTS = [
  {
    slideId: 'slide-1',
    character: 'Laylo',
    voiceId: 'uz-UZ-MadinaNeural',
    venue: 'theater',
    rate: 1.0,
    pitch: 0,
    mood: 'smile',
    cameraPreset: 'stage_center',
    narrationScript:
      'Assalomu alaykum, aziz talabalar! Bugun biz siz bilan makroiqtisodiyotning eng muhim bo‘limlaridan biri — davlat moliyasi va fiskal strategiyani birgalikda tahlil qilamiz. Davlat qanday qilib soliqlarni yig‘adi, ularni ta’lim va sog‘liqni saqlashga taqsimlaydi hamda davlat qarzini boshqaradi? Keling, haqiqiy raqamlar asosida buni oddiy va aniq ko‘rib chiqamiz!',
    segments: [
      { id: 's1-1', keyword: 'Assalomu alaykum', action: 'wave', expression: 'smile', targetElementId: 'hero-title', highlightEffect: 'glow', camera: 'stage_center' },
      { id: 's1-2', keyword: 'davlat moliyasi', action: 'point_right', expression: 'focused', targetElementId: 'hero-title', highlightEffect: 'pulse', camera: 'overview' },
      { id: 's1-3', keyword: 'raqamlar asosida', action: 'explain', expression: 'smile', targetElementId: 'hero-medal', highlightEffect: 'glow', camera: 'stage_center' },
    ],
    question: {
      prompt: 'Davlat budjeti qaysi ikki asosiy qismdan iborat bo‘ladi?',
      options: ['Daromadlar va xarajatlar', 'Faqat kredit kartalar', 'Faqat eksport bojlari'],
      correctIndex: 0,
      correctFeedback: 'Juda yaxshi, to‘g‘ri javob! Budjetning asosi — daromadlar va xarajatlar muvozanatidir.',
      wrongFeedback: 'Qayta o‘ylab ko‘ring: har bir oila yoki davlat budjeti avvalo kiruvchi daromad va sarflanuvchi xarajatlardan tashkil topadi.',
    },
  },
  {
    slideId: 'slide-2',
    character: 'Laylo',
    voiceId: 'uz-UZ-MadinaNeural',
    venue: 'theater',
    rate: 1.0,
    pitch: 0,
    mood: 'focused',
    cameraPreset: 'stage_center',
    narrationScript:
      'Davlat budjetini mamlakatning moliyaviy yuragi deyish mumkin. Soliqlar orqali yig‘ilgan mablag‘lar maktablar, shifoxonalar va yo‘llarga yo‘naltiriladi. Asosiy formulani eslab qoling: daromaddan xarajatni ayirsak, balans kelib chiqadi. Agar xarajat daromaddan oshib ketsa, budjet taqchilligi yuzaga keladi.',
    segments: [
      { id: 's2-1', keyword: 'moliyaviy yuragi', action: 'explain', expression: 'smile', targetElementId: 'slide-header', highlightEffect: 'glow', camera: 'stage_center' },
      { id: 's2-2', keyword: 'Asosiy formulani', action: 'point_left', expression: 'focused', targetElementId: 'budget-formula', highlightEffect: 'pulse', camera: 'desk' },
      { id: 's2-3', keyword: 'taqchilligi', action: 'thinking', expression: 'focused', targetElementId: 'budget-hub-card', highlightEffect: 'glow', camera: 'stage_center' },
    ],
    question: {
      prompt: 'Agar davlat xarajatlari daromadidan ko‘p bo‘lsa, bu holat nima deyiladi?',
      options: ['Profitsit', 'Budjet taqchilligi', 'Valyuta kursi'],
      correctIndex: 1,
      correctFeedback: 'Barakalla! Xarajat daromaddan oshsa, manfiy balans — budjet taqchilligi yuzaga keladi.',
      wrongFeedback: 'Xotirjam tekshiring: Daromad minus Xarajat manfiy chiqsa, bu taqchillik deb ataladi.',
    },
  },
  {
    slideId: 'slide-3',
    character: 'Zebo',
    voiceId: 'uz-UZ-MadinaNeural',
    venue: 'academy',
    rate: 1.0,
    pitch: 0,
    mood: 'smile',
    cameraPreset: 'stage_center',
    narrationScript:
      'Endi O‘zbekistonning real budjet ko‘rsatkichlariga qaraylik. 2024-yilda daromad 274,4 trillion so‘mni, 2025-yilda esa 359,8 trillion so‘mni tashkil etdi. 2026-yilgi tasdiqlangan rejada jami xarajatlar 402,7 trillion so‘m etib belgilangan. Shundan ta’lim xarajatlari 100,3 trillion so‘mni, sog‘liqni saqlash esa 49 trillion so‘mni tashkil qiladi!',
    segments: [
      { id: 's3-1', keyword: '2024-yilda', action: 'point_left', expression: 'focused', targetElementId: 'finance-chart', highlightEffect: 'pulse', camera: 'stage_center' },
      { id: 's3-2', keyword: 'ta’lim xarajatlari', action: 'point_right', expression: 'smile', targetElementId: 'edu-stat', highlightEffect: 'glow', camera: 'stage_center' },
      { id: 's3-3', keyword: 'sog‘liqni saqlash', action: 'explain', expression: 'smile', targetElementId: 'health-stat', highlightEffect: 'pulse', camera: 'overview' },
    ],
    question: {
      prompt: '2026-yilgi rejada ta’lim sohasiga qancha mablag‘ ko‘zda tutilgan?',
      options: ['49,0 trln so‘m', '100,3 trln so‘m', '18,5 trln so‘m'],
      correctIndex: 1,
      correctFeedback: 'Ajoyib! Ta’lim xarajatlari 100,3 trillion so‘m bilan eng katta ijtimoiy yo‘nalishlardan biridir.',
      wrongFeedback: 'E’tibor bering: 49,0 trillion sog‘liqni saqlash uchun, ta’lim uchun esa 100,3 trillion so‘m rejalashtirilgan.',
    },
  },
  {
    slideId: 'slide-4',
    character: 'Aziz',
    voiceId: 'uz-UZ-SardorNeural',
    venue: 'economy_hub',
    rate: 1.0,
    pitch: 0,
    mood: 'focused',
    cameraPreset: 'stage_center',
    narrationScript:
      'Soliqlar davlat daromadining asosiy poydevoridir. To‘g‘ri soliqlar daromad va foydadan olinadi, egri soliqlar esa tovar va xizmat narxiga qo‘shiladi. 2026-yilda O‘zbekistonda qo‘shilgan qiymat solig‘i stavkasi 12 foiz, foyda solig‘i 15 foiz, jismoniy shaxslar daromad solig‘i esa 12 foiz darajasida amal qiladi.',
    segments: [
      { id: 's4-1', keyword: 'Soliqlar', action: 'explain', expression: 'focused', targetElementId: 'tax-intro', highlightEffect: 'glow', camera: 'stage_center' },
      { id: 's4-2', keyword: 'qo‘shilgan qiymat solig‘i', action: 'point_right', expression: 'smile', targetElementId: 'tax-rates', highlightEffect: 'pulse', camera: 'stage_center' },
      { id: 's4-3', keyword: '12 foiz', action: 'point_up', expression: 'smile', targetElementId: 'tax-calculator', highlightEffect: 'glow', camera: 'overview' },
    ],
    question: {
      prompt: '2026-yilda O‘zbekistonda QQS ning umumiy bazaviy stavkasi necha foiz?',
      options: ['12%', '15%', '4%'],
      correctIndex: 0,
      correctFeedback: 'Juda to‘g‘ri! QQS bazaviy stavkasi 12 foizni tashkil etadi.',
      wrongFeedback: '15% — bu foyda solig‘i stavkasi; QQS stavkasi esa 12% dir.',
    },
  },
  {
    slideId: 'slide-5',
    character: 'Jasur',
    voiceId: 'uz-UZ-SardorNeural',
    venue: 'business_conf',
    rate: 1.0,
    pitch: 0,
    mood: 'focused',
    cameraPreset: 'stage_center',
    narrationScript:
      'Davlat qarzi — bu kelajak avlodlar oldidagi mas’uliyat demakdir. 2026-yil ikkinchi chorak holatiga ko‘ra davlat qarzi 48,315 milliard dollarni yoki yalpi ichki mahsulotning 27 foizini tashkil etmoqda. Qarzning xavfsizligi faqat hajmida emas, balki uning foiz yuki va valyuta xatarini to‘g‘ri boshqarishda ko‘rinadi.',
    segments: [
      { id: 's5-1', keyword: 'Davlat qarzi', action: 'explain', expression: 'focused', targetElementId: 'debt-chart', highlightEffect: 'glow', camera: 'stage_center' },
      { id: 's5-2', keyword: '48,315 milliard', action: 'point_left', expression: 'surprise', targetElementId: 'debt-stat-2026', highlightEffect: 'pulse', camera: 'stage_center' },
      { id: 's5-3', keyword: 'boshqarishda', action: 'thinking', expression: 'focused', targetElementId: 'debt-sim', highlightEffect: 'glow', camera: 'overview' },
    ],
    question: {
      prompt: 'Tashqi davlat qarzida qaysi xatar alohida nazorat qilinishi kerak?',
      options: ['Valyuta kursi va foiz yuki', 'Faqat maktab ta’tili', 'Ob-havo harorati'],
      correctIndex: 0,
      correctFeedback: 'A’lo! Valyuta kursi o‘zgarishi va foiz to‘lovlari tashqi qarz xizmatiga bevosita ta’sir qiladi.',
      wrongFeedback: 'Yana bir o‘ylab ko‘ring: tashqi qarz xorijiy valyutada olinadi, shuning uchun valyuta kursi va foiz xarajati eng muhim risklardir.',
    },
  },
  {
    slideId: 'slide-6',
    character: 'Laylo',
    voiceId: 'uz-UZ-MadinaNeural',
    venue: 'tv_studio',
    rate: 1.0,
    pitch: 0,
    mood: 'smile',
    cameraPreset: 'stage_center',
    narrationScript:
      'Fiskal siyosat iqtisodiyotning ruliga o‘xshaydi. Iqtisodiyot sekinlashganda davlat maqsadli xarajatlarni oshirib, talabni qo‘llab-quvvatlaydi. Aksincha, inflyatsiya bosimi kuchayganda esa taqchillikni tiyib turish zarur. 2026-yilda konsolidatsiyalashgan budjet taqchilligi limiti yalpi ichki mahsulotning 3 foizi etib belgilangan.',
    segments: [
      { id: 's6-1', keyword: 'Fiskal siyosat', action: 'explain', expression: 'smile', targetElementId: 'policy-box', highlightEffect: 'glow', camera: 'stage_center' },
      { id: 's6-2', keyword: 'inflyatsiya', action: 'point_right', expression: 'focused', targetElementId: 'policy-scenarios', highlightEffect: 'pulse', camera: 'overview' },
      { id: 's6-3', keyword: '3 foizi', action: 'point_up', expression: 'smile', targetElementId: 'policy-limit', highlightEffect: 'glow', camera: 'stage_center' },
    ],
    question: {
      prompt: '2026-yilda konsolidatsiyalashgan budjet taqchilligining limiti YaIMga nisbatan necha foiz?',
      options: ['10%', '3%', '1%'],
      correctIndex: 1,
      correctFeedback: 'Zo‘r! 3 foizlik fiskal chegara makroiqtisodiy barqarorlikni saqlashga xizmat qiladi.',
      wrongFeedback: 'Qayta urinib ko‘ring: 2026-yil strategiyasida belgilangan limit YaIMning 3 foizidir.',
    },
  },
  {
    slideId: 'slide-7',
    character: 'Aziz',
    voiceId: 'uz-UZ-SardorNeural',
    venue: 'library',
    rate: 1.0,
    pitch: 0,
    mood: 'focused',
    cameraPreset: 'stage_center',
    narrationScript:
      'Keling, raqamlarni xalqaro mezonlar bilan taqqoslaylik. O‘zbekistondagi 3 foizlik konsolidatsiyalashgan budjet limiti bilan Yevropa Ittifoqidagi 3 foizlik mezonning hisoblash qamrovi bir xil emas. Shuning uchun tahlilchi har doim ko‘rsatkichning metodikasini va natijadorligini alohida tekshirishi kerak.',
    segments: [
      { id: 's7-1', keyword: 'taqqoslaylik', action: 'explain', expression: 'focused', targetElementId: 'dashboard-panel', highlightEffect: 'glow', camera: 'stage_center' },
      { id: 's7-2', keyword: 'Yevropa Ittifoqidagi', action: 'point_left', expression: 'thinking', targetElementId: 'eu-compare', highlightEffect: 'pulse', camera: 'overview' },
      { id: 's7-3', keyword: 'natijadorligini', action: 'point_right', expression: 'smile', targetElementId: 'proposals-list', highlightEffect: 'glow', camera: 'stage_center' },
    ],
    question: {
      prompt: 'O‘zbekiston va YI ning 3% taqchillik ko‘rsatkichlarini bevosita tenglashtirish mumkinmi?',
      options: ['Ha, mutlaqo bir xil', 'Yo‘q, hisoblash qamrovi farq qiladi', 'Bu soliq stavkasi'],
      correctIndex: 1,
      correctFeedback: 'Ajoyib tahlil! Ko‘rsatkichlarning qamrovi va metodikasi farq qilgani uchun ularni ehtiyotkor qiyoslash zarur.',
      wrongFeedback: 'Yodingizda tuting: konsolidatsiyalashgan budjet va umumiy hukumat qamrovi bir-biridan farq qiladi.',
    },
  },
  {
    slideId: 'slide-8',
    character: 'Laylo',
    voiceId: 'uz-UZ-MadinaNeural',
    venue: 'theater',
    rate: 1.0,
    pitch: 0,
    mood: 'happy',
    cameraPreset: 'stage_center',
    narrationScript:
      'Tabriklayman, biz barcha asosiy bo‘limlarni yakunladik! Esda tuting: har bir so‘m — bu jamiyat uchun tanlovdir. Shaffof daromad, samarali xarajat va boshqariladigan qarz barqaror kelajak kalitidir. Endi bilimingizni 15 savolli test orqali sinab ko‘ring. E’tiboringiz uchun katta rahmat!',
    segments: [
      { id: 's8-1', keyword: 'Tabriklayman', action: 'clap', expression: 'happy', targetElementId: 'finish-summary', highlightEffect: 'glow', camera: 'stage_center' },
      { id: 's8-2', keyword: '15 savolli test', action: 'point_right', expression: 'smile', targetElementId: 'finish-quiz-tab', highlightEffect: 'pulse', camera: 'overview' },
      { id: 's8-3', keyword: 'katta rahmat', action: 'bow', expression: 'happy', targetElementId: 'finish-summary', highlightEffect: 'glow', camera: 'stage_center' },
    ],
    question: {
      prompt: 'Barqaror fiskal siyosatning uch asosiy ustuni qaysilar?',
      options: ['Shaffof daromad, natijador xarajat, boshqariladigan qarz', 'Faqat soliqni oshirish', 'Faqat qarz olish'],
      correctIndex: 0,
      correctFeedback: 'Mukammal! Siz bugungi darsning eng muhim xulosasini to‘liq o‘zlashtirdingiz!',
      wrongFeedback: 'To‘g‘ri javob: shaffof daromad, natijador xarajat va boshqariladigan qarz muvozanati.',
    },
  },
];

export function createTeacherSlideConfig(slide, idx = 0) {
  const preset = FISCAL_TEACHER_SCCRIPTS[idx];
  if (preset && (!slide?.teacher?.narrationScript)) {
    return {
      slideId: slide?.id || preset.slideId,
      name: slide?.title || `Slayd ${idx + 1}`,
      slideText: slide?.lead || '',
      narrationScript: preset.narrationScript,
      character: preset.character,
      voiceId: preset.voiceId,
      venue: preset.venue,
      characterPos: { x: 92, y: 94 },
      rate: preset.rate,
      pitch: preset.pitch,
      mood: preset.mood,
      cameraPreset: preset.cameraPreset,
      actionSequence: ['wave', 'explain', 'point_right', 'smile'],
      segments: preset.segments,
      subtitles: true,
      autoAdvanceRule: 'manual',
      question: preset.question,
    };
  }
  const t = slide?.teacher || {};
  const char = t.character || 'Laylo';
  return {
    slideId: slide?.id || `slide-${idx + 1}`,
    name: slide?.title || `Slayd ${idx + 1}`,
    slideText: slide?.lead || '',
    narrationScript: t.narrationScript || slide?.note || slide?.lead || '',
    character: char,
    voiceId: t.voiceId || DEFAULT_VOICE_BY_CHARACTER[char] || 'uz-UZ-MadinaNeural',
    venue: t.venue || 'theater',
    characterPos: t.characterPos || { x: 92, y: 94 },
    rate: t.rate ?? 1.0,
    pitch: t.pitch ?? 0,
    mood: t.mood || 'smile',
    cameraPreset: t.cameraPreset || 'stage_center',
    actionSequence: t.actionSequence || ['explain', 'point_right', 'smile'],
    segments: Array.isArray(t.segments) ? t.segments : [],
    subtitles: t.subtitles !== false,
    autoAdvanceRule: t.autoAdvanceRule || 'manual',
    question: t.question || null,
  };
}
