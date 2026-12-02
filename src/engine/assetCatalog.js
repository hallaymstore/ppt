// Creative Asset Library covering all 26 required categories.
// Reuses existing high-res original artwork plus clean sanitized inline SVG/vector stickers.

export const ASSET_CATEGORIES = [
  'Barchasi',
  'Characters',
  'Animated characters',
  'Education',
  'Finance',
  'Economy',
  'Technology',
  'Science',
  'Nature',
  'Office',
  'School',
  'University',
  'Books',
  'Documents',
  'Money',
  'Coins',
  'Gold',
  'Charts',
  'Stickers',
  'Emojis',
  'Arrows',
  'Effects',
  'Furniture',
  'Stage objects',
  'Animals',
  'Decorations',
  'Backgrounds',
];

const svgUri = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const BUILTIN_ASSETS = [
  // Characters & Animated characters
  { id: 'char-laylo', name: 'Laylo (Original)', category: 'Characters', type: 'image', url: '/assets/rig/laylo/head_full.webp' },
  { id: 'char-zebo', name: 'Zebo (Original)', category: 'Characters', type: 'image', url: '/assets/rig/zebo/pose_idle.webp' },
  { id: 'char-aziz', name: 'Aziz (Original)', category: 'Characters', type: 'image', url: '/assets/rig/aziz/pose_idle.webp' },
  { id: 'char-jasur', name: 'Jasur (Original)', category: 'Characters', type: 'image', url: '/assets/rig/jasur/pose_idle.webp' },
  { id: 'anim-laylo-wave', name: 'Laylo Salomlashish', category: 'Animated characters', type: 'image', url: '/assets/rig/laylo/pose_wave.webp' },
  { id: 'anim-zebo-happy', name: 'Zebo Quvonch', category: 'Animated characters', type: 'image', url: '/assets/rig/zebo/pose_happy.webp' },

  // Finance / Economy / Money / Coins / Gold / Charts
  { id: 'fin-vault', name: 'Xazina seyfi (3D)', category: 'Finance', type: 'image', url: '/assets/foreground-vault.webp' },
  { id: 'fin-ledger', name: 'Budjet kitobi (3D)', category: 'Economy', type: 'image', url: '/assets/foreground-ledger.webp' },
  { id: 'fin-tax', name: 'Soliq hujjatlari (3D)', category: 'Finance', type: 'image', url: '/assets/foreground-tax.webp' },
  { id: 'fin-debt', name: 'Davlat qarzi tarozisi (3D)', category: 'Economy', type: 'image', url: '/assets/foreground-debt.webp' },
  { id: 'fin-policy', name: 'Fiskal boshqaruv (3D)', category: 'Economy', type: 'image', url: '/assets/foreground-policy.webp' },
  { id: 'fin-services', name: 'Jamoat xizmatlari (3D)', category: 'Education', type: 'image', url: '/assets/foreground-services.webp' },
  { id: 'fin-crystals', name: 'Tahlil kristallari (3D)', category: 'Science', type: 'image', url: '/assets/foreground-crystals.webp' },
  { id: 'fin-trophy', name: 'Kubok mukofoti (3D)', category: 'Education', type: 'image', url: '/assets/foreground-trophy.webp' },
  { id: 'coin-stack', name: 'Oltin tangalar', category: 'Coins', type: 'image', url: '/assets/coins.webp' },
  { id: 'gold-chest', name: 'Oltin sandiq', category: 'Gold', type: 'image', url: '/assets/badge-chest.webp' },
  { id: 'gold-coin', name: 'Oltin tanga nishoni', category: 'Money', type: 'image', url: '/assets/badge-coin.webp' },
  { id: 'gold-crown', name: 'Oltin toj', category: 'Gold', type: 'image', url: '/assets/badge-crown.webp' },
  { id: 'chart-badge', name: 'Grafik nishoni (3D)', category: 'Charts', type: 'image', url: '/assets/badge-graph.webp' },

  // Stickers & Decorations
  { id: 'stk-star', name: 'Yulduzcha', category: 'Stickers', type: 'image', url: '/assets/badge-star.webp' },
  { id: 'stk-ruby', name: 'Yoqut tosh', category: 'Decorations', type: 'image', url: '/assets/badge-ruby.webp' },
  { id: 'stk-emerald', name: 'Zumrad tosh', category: 'Decorations', type: 'image', url: '/assets/badge-emerald.webp' },
  { id: 'stk-shield', name: 'Himoya qalqoni', category: 'Stickers', type: 'image', url: '/assets/badge-shield.webp' },
  { id: 'stk-plate', name: 'Oltin lavha', category: 'Decorations', type: 'image', url: '/assets/button-plate.webp' },

  // Furniture & Stage objects
  { id: 'furn-desk', name: 'Stol', category: 'Furniture', type: 'image', url: '/assets/cartoon-desk.webp' },
  { id: 'furn-chair', name: 'Stul', category: 'Furniture', type: 'image', url: '/assets/cartoon-chair.webp' },
  { id: 'stage-lamp', name: 'Sahna chirog‘i', category: 'Stage objects', type: 'image', url: '/assets/cartoon-lamp.webp' },
  { id: 'stage-stairs', name: 'Sahna zinasi', category: 'Stage objects', type: 'image', url: '/assets/cartoon-stairs.webp' },
  { id: 'stage-curtain', name: 'Baxmal parda', category: 'Stage objects', type: 'image', url: '/assets/curtain-panel.webp' },

  // Backgrounds
  { id: 'bg-theater', name: 'Premium teatr', category: 'Backgrounds', type: 'image', url: '/assets/cartoon-theater-set.webp' },
  { id: 'bg-academy', name: 'Akademiya zali', category: 'Backgrounds', type: 'image', url: '/assets/studio-academy.webp' },
  { id: 'bg-garden', name: 'Ertak bog‘i', category: 'Backgrounds', type: 'image', url: '/assets/studio-garden.webp' },
  { id: 'bg-lab', name: 'Ilmiy laboratoriya', category: 'Backgrounds', type: 'image', url: '/assets/scenes/science_lab.webp' },
  { id: 'bg-library', name: 'Kutubxona', category: 'Backgrounds', type: 'image', url: '/assets/scenes/library.webp' },
  { id: 'bg-tv', name: 'TV Studiya', category: 'Backgrounds', type: 'image', url: '/assets/scenes/tv_studio.webp' },

  // Crisp sanitized SVG graphics for remaining categories (Books, Documents, Technology, School, University, Nature, Office, Arrows, Effects, Animals, Emojis)
  {
    id: 'svg-book', name: 'Darslik kitobi', category: 'Books', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="18" y="16" width="84" height="88" rx="10" fill="#4f46e5"/><rect x="26" y="22" width="68" height="76" rx="6" fill="#fef3c7"/><path d="M36 40h48M36 54h48M36 68h32" stroke="#4f46e5" stroke-width="6" stroke-linecap="round"/><rect x="18" y="16" width="14" height="88" rx="5" fill="#312e81"/></svg>`),
  },
  {
    id: 'svg-doc', name: 'Hisobot hujjati', category: 'Documents', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M26 14h46l22 22v70a8 8 0 0 1-8 8H26a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="4"/><path d="M72 14v22h22" fill="#e2e8f0"/><path d="M34 52h48M34 68h48M34 84h30" stroke="#0f766e" stroke-width="6" stroke-linecap="round"/></svg>`),
  },
  {
    id: 'svg-grad', name: 'Universitet qalpog‘i', category: 'University', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><polygon points="60,20 110,46 60,72 10,46" fill="#1e293b" stroke="#fbbf24" stroke-width="4"/><path d="M30 56v24c0 10 60 10 60 0V56" fill="#334155"/><line x1="100" y1="50" x2="100" y2="86" stroke="#fbbf24" stroke-width="5"/><circle cx="100" cy="88" r="6" fill="#fbbf24"/></svg>`),
  },
  {
    id: 'svg-school', name: 'Maktab qo‘ng‘irog‘i', category: 'School', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 18a28 28 0 0 0-28 28v22l-10 14h76L88 68V46a28 28 0 0 0-28-28z" fill="#f59e0b" stroke="#fef3c7" stroke-width="4"/><circle cx="60" cy="92" r="9" fill="#b45309"/></svg>`),
  },
  {
    id: 'svg-tech', name: 'Mikrochip & AI', category: 'Technology', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="28" y="28" width="64" height="64" rx="12" fill="#0f172a" stroke="#38bdf8" stroke-width="5"/><rect x="44" y="44" width="32" height="32" rx="6" fill="#38bdf8"/><path d="M45 14v14M75 14v14M45 92v14M75 92v14M14 45h14M14 75h14M92 45h14M92 75h14" stroke="#7dd3fc" stroke-width="5" stroke-linecap="round"/></svg>`),
  },
  {
    id: 'svg-office', name: 'Portfel', category: 'Office', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect x="16" y="34" width="88" height="62" rx="10" fill="#7c2d12" stroke="#fdba74" stroke-width="4"/><path d="M44 34V22h32v12" fill="none" stroke="#fdba74" stroke-width="6"/><rect x="52" y="58" width="16" height="12" rx="3" fill="#fbbf24"/></svg>`),
  },
  {
    id: 'svg-nature', name: 'Yashil barg', category: 'Nature', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M24 92C24 44 58 20 98 20c0 40-24 74-74 72z" fill="#10b981" stroke="#a7f3d0" stroke-width="4"/><path d="M22 96L86 32" stroke="#ecfdf5" stroke-width="5" stroke-linecap="round"/></svg>`),
  },
  {
    id: 'svg-animal', name: 'Aqlli boyqush', category: 'Animals', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><ellipse cx="60" cy="64" rx="34" ry="40" fill="#8b5cf6"/><circle cx="46" cy="48" r="13" fill="#fff"/><circle cx="74" cy="48" r="13" fill="#fff"/><circle cx="46" cy="48" r="6" fill="#0f172a"/><circle cx="74" cy="48" r="6" fill="#0f172a"/><polygon points="60,56 54,66 66,66" fill="#fbbf24"/></svg>`),
  },
  {
    id: 'svg-arrow-r', name: 'O‘ng strelka', category: 'Arrows', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M16 52h58V32l34 28-34 28V68H16z" fill="#fbbf24" stroke="#fff7ed" stroke-width="4" stroke-linejoin="round"/></svg>`),
  },
  {
    id: 'svg-arrow-up', name: 'O‘sish strelkasi', category: 'Arrows', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M18 86l30-30 18 18 32-36M76 38h22v22" fill="none" stroke="#34d399" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`),
  },
  {
    id: 'svg-effect', name: 'Yorug‘lik uchquni', category: 'Effects', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><path d="M60 8l12 38 40 14-40 14-12 38-12-38L8 60l40-14z" fill="#fde047" stroke="#fff" stroke-width="3"/></svg>`),
  },
  {
    id: 'svg-emoji-smile', name: 'Quvnoq smaylik', category: 'Emojis', type: 'image',
    url: svgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="46" fill="#fbbf24" stroke="#fef3c7" stroke-width="4"/><circle cx="44" cy="48" r="6" fill="#1e293b"/><circle cx="76" cy="48" r="6" fill="#1e293b"/><path d="M38 70c8 16 36 16 44 0" fill="none" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/></svg>`),
  },
];
