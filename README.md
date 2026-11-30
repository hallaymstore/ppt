# FISCAL STRATEGY

Makroiqtisodiyot fanidan 8 batafsil sahifali interaktiv veb-taqdimot. Tayyorladi: **Abdurahmon Qoryogdiyev**.

## Ishga tushirish

```bash
npm ci
npm run dev
```

Production: `npm run build && npm start`. Render uchun runtime: Node; build command: `npm ci && npm run build`; start command: `npm start`; bepul web service qo‘llab-quvvatlanadi.

## Boshqaruv

- `←`, `→`, `Space`: sahnalar; mobil qurilmada chap/o‘ngga swipe.
- `F`: to‘liq ekran (brauzer ruxsat bermasa ham sahifa ichidagi taqdimot rejimi ishlaydi); `N`: ma’ruzachi eslatmalari; `L`: lazer; `P`: Performance Mode.
- Har bir sahifada ichki bo‘limlar; 6 ta mini-test va yakunda 15 savolli Knowledge Challenge.
- Yuqoridagi ovoz tugmasi fon tovushi va UI signallarini faqat foydalanuvchi bosgandan so‘ng yoqadi.
- PDF tugmasi barcha sahnalar uchun brauzerning print/PDF oynasini ochadi.
- Internet bo‘lmasa ham birinchi muvaffaqiyatli yuklashdan keyin PWA keshidagi sahnalar ishlaydi.

## Faktlar va metodika

Ilovadagi `src/data.js` har bir rasmiy ko‘rsatkichning bevosita manbasini va maqomini saqlaydi. **2024–2025: yillik ijro. 2026: tasdiqlangan yillik reja; davlat qarzi: II chorakdagi qoldiq.** Yillik ijro, reja va prognozlar bitta ketma-ketlikda qayta hisoblangan real o‘sish sifatida talqin qilinmaydi.

Budget, Tax, Debt va Economic Scenarios simulyatorlari dars uchun **shartli modellar**. Ularning o‘zgartirilgan natijalari rasmiy prognoz emas. Tax Simulator uchta alohida taxminiy soliq bazasidan foydalanadi. Qarz simulyatoridagi yillik foiz hisobida haqiqiy portfel muddati, foiz turi va valyuta tarkibi aks etmagan.

2024-yil budjet daromadlari 274,423 trln so‘m (IMV yillik ijro jadvali); xarajat 310,9 trln so‘m (IMV 2026–2028 fiskal strategiyasi, 2024 ijrosi). 2025-yil daromad 359,8, xarajat 383,9 trln so‘m (Hisob palatasi auditi, IMV jadvali). 2026-yil daromad 368,9, xarajat 402,7 trln so‘m (tasdiqlangan parametrlar, IMV). Barcha ko‘rsatkichlar taqdimotda bir o‘nlikkacha yaxlitlanadi. 2026-yil II chorak qarz/YAIM ulushi dastlabki prognoz YAIM asosida berilgan.

Manbalar: [Budjet kodeksi](https://lex.uz/uz/acts/-2304138), [Soliq kodeksi](https://lex.uz/uz/docs/-4674902), [Davlat qarzi qonuni](https://lex.uz/uz/docs/-6446817), [2026-yil budjeti qonuni](https://lex.uz/uz/acts/-7949060), [2024 ijro](https://gov.uz/oz/imv/sections/view/69186), [2025 ijro](https://gov.uz/oz/imv/sections/view/146424), [2025 audit](https://ach.gov.uz/uz/events-nav/news/detail/6a4227ed3a716b2dfd44e3e9), [2026 parametrlar](https://gov.uz/oz/imv/news/view/123161), [2026 davlat qarzi](https://gov.uz/oz/imv/sections/view/168664), [fiskal strategiya](https://www.imv.uz/media/filestore/fiskal_strategiya_2026-2028_.pdf). Qolgan ochiq havolalar ilovaning Manbalar sahnasida keltirilgan.

## Rasmli assetlar

`public/assets/game-scene-01.webp` dan `game-scene-08.webp` gacha har bir sahifaga alohida optimallashtirilgan yorqin 3D o‘yin uslubidagi rasm; `coins.webp`, `button-plate.webp` va alohida `badge-*.webp` bezak qatlamlari. Ular taqdimot uchun maxsus yaratilgan **illustrativ** sahnalar; tarixiy hujjat yoki fotojurnalistik dalil sifatida ishlatilmaydi. Kartochkalar, grafiklar, matn va sonlar HTML/SVG qatlamlari sifatida tahrirlanadi, shuning uchun proyektorda o‘qilishi va interaktivligi saqlanadi.
