export const sources = {
  budget24: { label: 'IMV · 2024-yil yillik ijro', url: 'https://gov.uz/oz/imv/sections/view/69186' },
  budget25: { label: 'IMV · 2025-yil yillik ijro', url: 'https://gov.uz/oz/imv/sections/view/146424' },
  audit25: { label: 'Hisob palatasi · 2025-yil auditi', url: 'https://ach.gov.uz/uz/events-nav/news/detail/6a4227ed3a716b2dfd44e3e9' },
  budget26: { label: 'IMV · 2026-yil tasdiqlangan reja', url: 'https://gov.uz/oz/imv/news/view/123161' },
  debt24: { label: 'IMV · 2024-yil davlat qarzi', url: 'https://gov.uz/oz/imv/sections/view/13503' },
  debt25: { label: 'IMV · 2025-yil davlat qarzi', url: 'https://gov.uz/oz/imv/sections/view/63904' },
  debt26: { label: 'IMV · 2026-yil II chorak qarzi', url: 'https://gov.uz/oz/imv/sections/view/168664' },
  tax26: { label: 'Gov.uz · 2026-yil soliq stavkalari', url: 'https://gov.uz/oz/urganch/news/view/138410' },
  budgetCode: { label: 'Lex.uz · Budjet kodeksi', url: 'https://lex.uz/uz/acts/-2304138' },
  taxCode: { label: 'Lex.uz · Soliq kodeksi', url: 'https://lex.uz/uz/docs/-4674902' },
  debtLaw: { label: 'Lex.uz · Davlat qarzi to‘g‘risida', url: 'https://lex.uz/uz/docs/-6446817' },
  budgetLaw: { label: 'Lex.uz · O‘RQ-1105, 2026 budjeti', url: 'https://lex.uz/uz/acts/-7949060' },
  strategy: { label: 'IMV · 2026–2028 fiskal strategiya', url: 'https://www.imv.uz/media/filestore/fiskal_strategiya_2026-2028_.pdf' },
  openbudget: { label: 'Ochiq budjet portali', url: 'https://openbudget.uz/' },
  stat: { label: 'Milliy statistika qo‘mitasi', url: 'https://stat.uz/' },
  eu: { label: 'Yevropa Komissiyasi · fiskal qoidalar', url: 'https://economy-finance.ec.europa.eu/economic-and-fiscal-governance/stability-and-growth-pact_en' },
};

export const budgetSeries = [
  { year:'2024', type:'IJRO', revenue:274.4, expenses:310.9, source:'budget24' },
  { year:'2025', type:'IJRO', revenue:359.8, expenses:383.9, source:'budget25' },
  { year:'2026', type:'REJA', revenue:368.9, expenses:402.7, source:'budget26' },
];
export const debtSeries = [
  { year:'2024 oxiri', amount:40.199, ratio:33.1, source:'debt24' },
  { year:'2025 oxiri', amount:46.851, ratio:31.9, source:'debt25' },
  { year:'2026 II chorak', amount:48.315, ratio:27.0, source:'debt26' },
];

const slide = (chapter, kind, eyebrow, title, lead, facts, note, refs=[]) => ({ chapter, kind, eyebrow, title, lead, facts, note, refs });
export const slides = [
  slide('Kirish','hero','MAKROIQTISODIYOT · INTERAKTIV MA’RUZA','DAVLAT MOLIYASI','Davlat budjeti, soliqlar va davlat qarzi. Budjet-soliq siyosati.',[
    'Budjetning mohiyati','Daromadlar va xarajatlar','Soliqlar','Davlat qarzi','Budjet-soliq siyosati'
  ],'Kirish. Besh reja bir tizimni tushuntiradi: davlat pulni qanday yig‘adi, taqsimlaydi, qarzdan qachon foydalanadi va iqtisodiyotga qanday ta’sir qiladi. 2024–2025 ijro, 2026 reja va 2026 II chorak qarzini alohida ko‘rsatamiz.',['budgetLaw']),
  slide('Budjet','budget-hub','01 / ASOSIY TUSHUNCHA','Davlat budjeti va uning o‘rni','Budjet — davlatning daromad va xarajatlari orqali ijtimoiy va iqtisodiy ustuvorliklarni ifodalovchi moliyaviy rejasi.',[
    'Qayta taqsimlash: yig‘ilgan resurslarni jamoat xizmatlariga yo‘naltirish.',
    'Barqarorlashtirish: iqtisodiy pasayishda bandlik va talabni qo‘llash.',
    'Budjet tizimi: respublika va mahalliy budjetlar, davlat maqsadli jamg‘armalari.',
    'Balans = daromad − xarajat; manfiy natija taqchillikdir.'
  ],'Davlat budjeti davlat xizmatlari uchun resurs bazasi. Budjet kodeksi shakllantirish, tasdiqlash, ijro va nazorat tartibini belgilaydi. O‘quv misol: 100 trln daromad − 110 trln xarajat = −10 trln taqchillik. Qarz taqchillikni moliyalashtirish usullaridan biri.',['budgetCode']),
  slide('Daromad va xarajat','finance-hub','02 / BUDJET OQIMLARI','Daromadlar va xarajatlar','Soliqlar asosiy tushum manbalaridan biri; xarajat esa ta’lim, tibbiyot, infratuzilma va boshqa davlat vazifalarini moliyalaydi.',[
    '2024 ijro: daromad 274,4; xarajat 310,9 trln so‘m.',
    '2025 ijro: daromad 359,8; xarajat 383,9 trln so‘m.',
    '2026 reja: daromad 368,9; xarajat 402,7 trln so‘m.',
    '2025 ijtimoiy xarajatlar 180,4 trln so‘m yoki jami xarajatning 47%.'
  ],'Manbalarni guruhlang: QQS, foyda solig‘i, jismoniy daromad solig‘i, aksiz va soliq bo‘lmagan tushumlar. 2026 rejasida ijtimoiy soha 220,1 trln, ta’lim 100,3 trln, sog‘liqni saqlash 49,0 trln so‘m. Ta’lim va tibbiyot ijtimoiy soha ichida; ularni yana ustiga qo‘shmang. Simulyator o‘quv uchun shartli.',['budget24','budget25','budget26','audit25']),
  slide('Soliqlar','tax-hub','03 / SOLIQ TIZIMI','Soliqlar: mohiyat, tur va ta’sir','Soliq — qonun bilan belgilangan majburiy beg‘araz to‘lov; uning stavkasi soliq bazasiga qo‘llanadi.',[
    'Fiskal vazifa: budjetga resurs yig‘ish.',
    'Tartibga solish: imtiyoz va stavkalar orqali iqtisodiy xulqqa ta’sir etish.',
    'To‘g‘ri soliqlar: daromad, foyda; egri soliqlar: QQS va aksiz.',
    '2026 bazaviy: QQS 12%, foyda 15%, jismoniy daromad 12%, aylanma 4%.'
  ],'Soliq formulasi: baza × stavka; haqiqiy undirish bazaning kengligi, imtiyozlar va ma’murchilikka ham bog‘liq. Kalkulyator uchta alohida shartli bazani hisoblaydi; amaldagi budjet tushumlari prognozi deb qabul qilinmaydi. Maxsus rejimlar va istisnolar mavjud.',['taxCode','tax26']),
  slide('Qarz','debt-hub','04 / DAVLAT QARZI','Davlat qarzi va barqarorlik','Qarz bugungi investitsiya uchun imkoniyat yaratadi, lekin kelajakda asosiy summa va foizni to‘lash majburiyatini keltiradi.',[
    'Turlari: ichki va tashqi, qisqa va uzoq muddatli, qat’iy va o‘zgaruvchan foizli.',
    'Sabablar: budjet taqchilligi, infratuzilma investitsiyasi, qayta moliyalashtirish.',
    'Xatarlar: valyuta kursi, foiz xarajati, qaytarish muddati va samarasiz loyiha.',
    '2026-yil II chorak: 48,315 mlrd AQSH dollari, dastlabki YAIMning 27,0%.'
  ],'2024 yil oxirida qarz 40,199 mlrd dollar (33,1%); 2025 yil oxirida 46,851 mlrd dollar (31,9%). 2026 II chorak nisbati dastlabki prognoz YAIM bo‘yicha. Qarz qoldig‘i ma’lum sana holati, yillik budjet xarajati esa davr oqimi. Simulyatordagi foiz o‘quv modelidir.',['debtLaw','debt24','debt25','debt26']),
  slide('Siyosat','policy-hub','05 / FISKAL TANLOV','Budjet-soliq siyosati','Davlat xarajatlari va soliqlar orqali iqtisodiy faollik, bandlik, ijtimoiy himoya va barqarorlikka ta’sir ko‘rsatadi.',[
    'Rag‘batlantiruvchi siyosat: pasayishda maqsadli xarajat yoki vaqtinchalik yengillik.',
    'Tiyib turuvchi siyosat: qizishda taqchillik va talab bosimini kamaytirish.',
    '2026 konsolidatsiyalashgan budjet taqchilligi limiti YAIMning 3%.',
    '2026–2028 strategiyasi: natijadorlik, birlamchi balans va qarzni boshqarish.'
  ],'Fiskal choralar inflyatsiya, ishlab chiqarish va bandlikka turlicha ta’sir qiladi. Ssenariylar faqat yo‘nalishni tushuntiradi; foizlar rasmiy prognoz emas. Siyosat natijasini pul-kredit siyosati va tashqi sharoitdan ajratib baholash qiyin.',['budgetLaw','strategy']),
  slide('Tahlil','dashboard-hub','TAHLIL / TAQQOSLASH','Fiskal dashboard va amaliy takliflar','Interaktiv grafikni ko‘ring, xalqaro mezon bilan ehtiyotkor qiyoslang va xarajat natijasini baholang.',[
    '2024–2025 yillik ijro va 2026 tasdiqlangan rejani alohida belgilang.',
    'Yevropa Ittifoqidagi 3% umumiy hukumat mezoni va O‘zbekistondagi 3% konsolidatsiyalashgan limit qamrovi farq qiladi.',
    'Budjet xarajatlariga natija ko‘rsatkichlari, qarz loyihalariga risk tahlili qo‘shing.',
    'Ijroni ochiq e’lon qilish va soliq imtiyozlarini muddatli baholash zarur.'
  ],'Amaliy takliflar: ta’lim va sog‘liq xarajatlari uchun o‘lchanadigan natijalar; qarz loyihalarida valyuta va foiz tavakkali; shaffof ijro; imtiyoz samaradorligi auditi. Xalqaro solishtirishning ikki ko‘rsatkichi ta’rif jihatidan farq qiladi.',['budget24','budget25','budget26','eu','openbudget']),
  slide('Yakun','finish-hub','YAKUN / BILIM SINOVI','Xulosa, 15 savol va manbalar','Barqaror fiskal siyosat shaffof daromad, natijador xarajat va boshqariladigan qarz o‘rtasidagi muvozanatdir.',[
    'Budjet jamiyat ustuvorligini aks ettiradi.',
    'Soliq tizimi tushum va rag‘batni muvozanatlaydi.',
    'Qarzning hajmi bilan birga qaytarish qobiliyati muhim.',
    'Reja, ijro va shartli modelni doim farqlang.'
  ],'Yakun: mavjud resursni o‘lchanadigan ijtimoiy natijaga aylantirish asosiy maqsad. 15 savolni ishlang; noto‘g‘ri javobdan keyin to‘g‘risini ko‘rishingiz mumkin. Manbalar bo‘limidagi havolalar rasmiy hisobot va qonunlarga olib boradi.',['budgetCode','taxCode','debtLaw','stat','openbudget']),
];

export const questions = [
  { q:'Budjet balansi qaysi formula bilan topiladi?', a:['Daromad − xarajat','Qarz + YAIM','Soliq × foiz'], c:0 },
  { q:'2026-yil 368,9 trln so‘m qanday ko‘rsatkich?', a:['Yillik ijro','Davlat budjeti daromadlari rejasi','Davlat qarzi'], c:1 },
  { q:'2025-yil budjet daromadlari ijrosi qancha?', a:['274,4 trln','359,8 trln','402,7 trln'], c:1 },
  { q:'QQS qanday turdagi soliq?', a:['Egri','Ichki qarz','Budjet transfert'], c:0 },
  { q:'2026-yil bazaviy QQS stavkasi qancha?', a:['8%','12%','15%'], c:1 },
  { q:'2026-yil foyda solig‘i bazaviy stavkasi?', a:['4%','12%','15%'], c:2 },
  { q:'2025-yil ijtimoiy xarajat ijrosi qancha?', a:['180,4 trln','220,1 trln','84,2 trln'], c:0 },
  { q:'2026-yil ijtimoiy soha uchun 220,1 trln qanday status?', a:['2024 ijro','2025 ijro','2026 reja'], c:2 },
  { q:'2026 II chorak davlat qarzi qoldig‘i?', a:['40,199 mlrd $','46,851 mlrd $','48,315 mlrd $'], c:2 },
  { q:'Qarz/YAIM formulasi?', a:['Qarz ÷ YAIM × 100%','YAIM − soliq','Qarz × foiz'], c:0 },
  { q:'Tashqi qarzning sezgir risklaridan biri?', a:['Valyuta kursi','O‘quv soati','Aholi zichligi'], c:0 },
  { q:'Taqchillik nima?', a:['Daromad xarajatdan ko‘p','Xarajat daromaddan ko‘p','Qarz nolga teng'], c:1 },
  { q:'Qaysi hujjat davlat qarzini boshqarishni tartibga soladi?', a:['O‘RQ-836','Faqat Soliq kodeksi','Faqat statistika jadvali'], c:0 },
  { q:'2026-yil konsolidatsiyalashgan budjet taqchilligi limiti?', a:['YAIMning 1%','YAIMning 3%','YAIMning 10%'], c:1 },
  { q:'Simulyator natijasi nimani anglatadi?', a:['Rasmiy prognoz','Dars uchun shartli hisob','Yakuniy ijro'], c:1 },
];
