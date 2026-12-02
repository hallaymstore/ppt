// Uzbek Latin text normalizer and pronunciation dictionary for Neural TTS.
// Handles O‘, G‘, Sh, Ch, numbers, decimals, percentages, currencies, dates, and acronyms.

export const UZBEK_ACRONYMS = {
  YAIM: 'yalpi ichki mahsulot',
  YaIM: 'yalpi ichki mahsulot',
  QQS: 'qo‘shilgan qiymat solig‘i',
  MChJ: 'mas’uliyati cheklangan jamiyat',
  MCHJ: 'mas’uliyati cheklangan jamiyat',
  IMV: 'Iqtisodiyot va moliya vazirligi',
  'O‘RQ': 'O‘zbekiston Respublikasi qonuni',
  AQSH: 'Amerika Qo‘shma Shtatlari',
  YI: 'Yevropa Ittifoqi',
  trln: 'trillion',
  mlrd: 'milliard',
  mln: 'million',
  ming: 'ming',
};

const ONES = ['', 'bir', 'ikki', 'uch', 'to‘rt', 'besh', 'olti', 'yetti', 'sakkiz', 'to‘qqiz'];
const TENS = ['', 'o‘n', 'yigirma', 'o‘ttiz', 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', 'to‘qson'];

export function intToUzbek(num) {
  const n = Math.floor(Math.abs(Number(num)));
  if (!Number.isFinite(n)) return String(num);
  if (n === 0) return 'nol';
  if (n >= 1_000_000_000) {
    const b = Math.floor(n / 1_000_000_000);
    const rem = n % 1_000_000_000;
    return `${intToUzbek(b)} milliard${rem ? ' ' + intToUzbek(rem) : ''}`;
  }
  if (n >= 1_000_000) {
    const m = Math.floor(n / 1_000_000);
    const rem = n % 1_000_000;
    return `${intToUzbek(m)} million${rem ? ' ' + intToUzbek(rem) : ''}`;
  }
  if (n >= 1000) {
    const k = Math.floor(n / 1000);
    const rem = n % 1000;
    return `${k === 1 ? '' : intToUzbek(k) + ' '}ming${rem ? ' ' + intToUzbek(rem) : ''}`.trim();
  }
  if (n >= 100) {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return `${h === 1 ? '' : ONES[h] + ' '}yuz${rem ? ' ' + intToUzbek(rem) : ''}`.trim();
  }
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return `${TENS[ten]}${ten && one ? ' ' : ''}${ONES[one]}`.trim();
}

export function decimalToUzbek(raw) {
  const str = String(raw).replace(',', '.');
  const [intPart, decPart] = str.split('.');
  const neg = intPart.startsWith('-') || intPart.startsWith('−');
  const cleanInt = intPart.replace(/^[-−]/, '');
  const prefix = neg ? 'minus ' : '';
  const base = prefix + intToUzbek(Number(cleanInt));
  if (!decPart) return base;
  const scale = decPart.length === 1 ? 'o‘ndan' : decPart.length === 2 ? 'yuzdan' : 'mingdan';
  return `${base} butun ${scale} ${intToUzbek(Number(decPart))}`;
}

export function normalizeUzbekForTTS(input = '') {
  if (!input) return '';
  let text = String(input)
    .replace(/[’ʼ`']/g, '‘')
    .replace(/o‘/gi, m => (m[0] === 'O' ? 'O‘' : 'o‘'))
    .replace(/g‘/gi, m => (m[0] === 'G' ? 'G‘' : 'g‘'))
    .replace(/−/g, ' minus ');

  // Dates like 2026-yil -> ikki ming yigirma oltinchi yil
  text = text.replace(/(\d{4})-yil(?:gi|da|ning|ga|ni)?/gi, (_, year) => {
    const w = intToUzbek(year);
    const suffix = /[aeiouo‘]$/i.test(w) ? 'nchi yil' : 'inchi yil';
    return w + suffix;
  });
  // Ranges like 2024–2025 -> ikki ming yigirma to‘rt — ikki ming yigirma beshinchi
  text = text.replace(/(\d{4})[–-](\d{4})/g, (_, a, b) => `${intToUzbek(a)} va ${intToUzbek(b)}`);
  // Currency & percentages
  text = text.replace(/(\d+(?:[.,]\d+)?)\s*%/g, (_, num) => `${decimalToUzbek(num)} foiz`);
  text = text.replace(/(\d+(?:[.,]\d+)?)\s*(trln|mlrd|mln)\s*\$/gi, (_, num, unit) => {
    const expanded = UZBEK_ACRONYMS[unit.toLowerCase()] || unit;
    return `${decimalToUzbek(num)} ${expanded} AQSH dollari`;
  });
  text = text.replace(/(\d+(?:[.,]\d+)?)\s*\$/g, (_, num) => `${decimalToUzbek(num)} AQSH dollari`);
  text = text.replace(/(\d+(?:[.,]\d+)?)\s*(trln|mlrd|mln)\b/gi, (_, num, unit) => {
    const expanded = UZBEK_ACRONYMS[unit.toLowerCase()] || unit;
    return `${decimalToUzbek(num)} ${expanded}`;
  });
  text = text.replace(/\$/g, 'AQSH dollari');
  // Acronyms
  for (const [abbr, full] of Object.entries(UZBEK_ACRONYMS)) {
    const escaped = abbr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    text = text.replace(new RegExp(`\\b${escaped}\\b`, 'g'), full);
  }
  // Remaining numbers
  text = text.replace(/\b\d+(?:[.,]\d+)?\b/g, (m) => decimalToUzbek(m));
  // Clean whitespace and ensure natural pauses around punctuation
  text = text.replace(/\s+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim();
  return text;
}
