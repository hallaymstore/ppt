// Scratch-Style Visual Programming Catalog (13 categories) + Real Async Execution Runtime.

export const SCRATCH_CATEGORIES = [
  { id: 'events', label: 'Events (Hodisalar)', color: '#d99a1e' },
  { id: 'characters', label: 'Characters (Personajlar)', color: '#7a4de8' },
  { id: 'motion', label: 'Motion (Harakat)', color: '#3978e8' },
  { id: 'looks', label: 'Looks (Mimika & Ko‘rinish)', color: '#9c4ae0' },
  { id: 'sound', label: 'Sound (Ovoz & TTS)', color: '#cf48a9' },
  { id: 'stage', label: 'Stage (Sahna & Parda)', color: '#299474' },
  { id: 'camera', label: 'Camera (Kamera)', color: '#348ca8' },
  { id: 'slides', label: 'Slides (Slaydlar)', color: '#4589c7' },
  { id: 'effects', label: 'Effects (Effektlar)', color: '#6b63d9' },
  { id: 'control', label: 'Control (Boshqaruv)', color: '#d97a26' },
  { id: 'sensing', label: 'Sensing (Sezish)', color: '#2b9cb8' },
  { id: 'variables', label: 'Variables (O‘zgaruvchilar)', color: '#d9573b' },
  { id: 'interaction', label: 'Interaction (Savol-Javob)', color: '#259e58' },
];

export const SCRATCH_BLOCK_DEFS = [
  // Events
  { type: 'when_presentation_starts', cat: 'events', label: 'Taqdimot boshlanganda', hat: true, params: {} },
  { type: 'when_slide_opens', cat: 'events', label: 'Slayd ochilganda', hat: true, params: {} },
  { type: 'when_character_speaks', cat: 'events', label: 'Personaj gapirganda', hat: true, params: {} },
  { type: 'when_word_spoken', cat: 'events', label: 'So‘z aytilganda', hat: true, params: { word: 'ta’lim' } },
  { type: 'when_audio_ends', cat: 'events', label: 'Audio tugaganda', hat: true, params: {} },
  { type: 'when_element_clicked', cat: 'events', label: 'Element bosilganda', hat: true, params: { targetId: 'hero-title' } },

  // Characters
  { type: 'select_character', cat: 'characters', label: 'Personajni tanlash', params: { character: 'Laylo' } },
  { type: 'play_animation', cat: 'characters', label: 'Animatsiyani ijro etish', params: { action: 'explain', duration: 1.5 } },

  // Motion
  { type: 'stand_up', cat: 'motion', label: 'Stuldan turish', params: {} },
  { type: 'sit_down', cat: 'motion', label: 'Stulga o‘tirish', params: {} },
  { type: 'walk_to_stairs', cat: 'motion', label: 'Zinagacha yurish', params: {} },
  { type: 'climb_stairs', cat: 'motion', label: 'Zinadan chiqish', params: {} },
  { type: 'descend_stairs', cat: 'motion', label: 'Zinadan tushish', params: {} },
  { type: 'walk_to_rope', cat: 'motion', label: 'Parda ipigacha yurish', params: {} },
  { type: 'grab_rope', cat: 'motion', label: 'Ipni ushlash', params: {} },
  { type: 'pull_rope', cat: 'motion', label: 'Ipni tortish', params: {} },
  { type: 'release_rope', cat: 'motion', label: 'Ipni qo‘yib yuborish', params: {} },
  { type: 'walk_to_center', cat: 'motion', label: 'Sahna markaziga yurish', params: {} },
  { type: 'move_to_element', cat: 'motion', label: 'Element yoniga yurish', params: { x: 48, y: 61 } },

  // Looks
  { type: 'look_at_element', cat: 'looks', label: 'Elementga qarash', params: { dx: 0.6, dy: -0.2 } },
  { type: 'point_to_element', cat: 'looks', label: 'Elementga ishora qilish', params: { direction: 'point_right', targetId: '' } },
  { type: 'change_expression', cat: 'looks', label: 'Mimikani o‘zgartirish', params: { expression: 'smile' } },
  { type: 'show_sticker', cat: 'looks', label: 'Stikerni ko‘rsatish', params: { sticker: '/assets/badge-star.webp' } },
  { type: 'hide_sticker', cat: 'looks', label: 'Stikerni yashirish', params: {} },

  // Sound & TTS
  { type: 'play_voice', cat: 'sound', label: 'Slayd ovozini ijro etish', params: {} },
  { type: 'say_madina', cat: 'sound', label: 'Madina ovozida gapirish', params: { text: 'Assalomu alaykum! Keling, mavzuni o‘rganamiz.' } },
  { type: 'say_sardor', cat: 'sound', label: 'Sardor ovozida gapirish', params: { text: 'Davlat budjeti va soliqlar muvozanati juda muhim.' } },
  { type: 'play_sound', cat: 'sound', label: 'Qarsak/effekt tovushi', params: { sound: 'applause' } },
  { type: 'wait_until_audio_ends', cat: 'sound', label: 'Audio tugashini kutish', params: {} },

  // Stage & Curtain
  { type: 'open_curtain', cat: 'stage', label: 'Pardani ochish', params: {} },
  { type: 'close_curtain', cat: 'stage', label: 'Pardani yopish', params: {} },
  { type: 'set_venue', cat: 'stage', label: 'Sahna muhitini o‘zgartirish', params: { venue: 'theater' } },

  // Camera
  { type: 'change_camera', cat: 'camera', label: 'Kamera holatini o‘zgartirish', params: { scale: 1.35, x: -2, y: 2 } },

  // Slides
  { type: 'show_slide', cat: 'slides', label: 'Slaydni ko‘rsatish', params: { slideNumber: 1 } },
  { type: 'next_slide', cat: 'slides', label: 'Keyingi slaydga o‘tish', params: {} },

  // Effects
  { type: 'highlight_element', cat: 'effects', label: 'Elementni yoritish', params: { targetId: 'slide-header', duration: 2 } },
  { type: 'stage_lighting', cat: 'effects', label: 'Sahna yoritgichi', params: { level: 1 } },

  // Control
  { type: 'wait_seconds', cat: 'control', label: 'Kutish (soniya)', params: { seconds: 1 } },
  { type: 'repeat_times', cat: 'control', label: 'Takrorlash (marta)', params: { times: 2 }, container: true },
  { type: 'parallel_group', cat: 'control', label: 'Parallel bajarish', params: {}, container: true },
  { type: 'if_variable_gt', cat: 'control', label: 'Agar ball > 0 bo‘lsa', params: { varName: 'score', value: 0 }, container: true },
  { type: 'cancel_actions', cat: 'control', label: 'Barcha harakatlarni to‘xtatish', params: {} },

  // Sensing
  { type: 'wait_for_answer', cat: 'sensing', label: 'Foydalanuvchi javobini kutish', params: {} },

  // Variables
  { type: 'set_variable', cat: 'variables', label: 'O‘zgaruvchini belgilash', params: { name: 'score', value: 0 } },
  { type: 'change_variable', cat: 'variables', label: 'O‘zgaruvchini oshirish', params: { name: 'score', delta: 1 } },

  // Interaction
  { type: 'ask_question', cat: 'interaction', label: 'Savol berish (Q&A)', params: { prompt: 'Davlat budjetining asosiy daromad manbai nima?' } },
];

export const DEFAULT_SCRATCH_PROGRAM = [
  { id: 'blk-1', type: 'when_presentation_starts', params: {} },
  { id: 'blk-2', type: 'select_character', params: { character: 'Laylo' } },
  { id: 'blk-3', type: 'stand_up', params: {} },
  { id: 'blk-4', type: 'walk_to_stairs', params: {} },
  { id: 'blk-5', type: 'climb_stairs', params: {} },
  { id: 'blk-6', type: 'walk_to_rope', params: {} },
  { id: 'blk-7', type: 'grab_rope', params: {} },
  { id: 'blk-8', type: 'pull_rope', params: {} },
  { id: 'blk-9', type: 'open_curtain', params: {} },
  { id: 'blk-10', type: 'release_rope', params: {} },
  { id: 'blk-11', type: 'walk_to_center', params: {} },
  { id: 'blk-12', type: 'play_animation', params: { action: 'wave', duration: 0.9 } },
  { id: 'blk-13', type: 'play_voice', params: {} },
  { id: 'blk-14', type: 'wait_until_audio_ends', params: {} },
];

const sleep = (ms, signal) => new Promise((resolve, reject) => {
  if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
  const id = setTimeout(resolve, ms);
  signal?.addEventListener('abort', () => { clearTimeout(id); reject(new DOMException('Aborted', 'AbortError')); }, { once: true });
});

export async function runScratchProgram(blocks, hostApi, { signal, onActiveBlock, onVarUpdate } = {}) {
  const vars = { score: 0 };

  async function execBlock(block) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    onActiveBlock?.(block.id);
    const p = block.params || {};

    switch (block.type) {
      case 'when_presentation_starts':
      case 'when_slide_opens':
      case 'when_character_speaks':
      case 'when_word_spoken':
      case 'when_audio_ends':
      case 'when_element_clicked':
        break;
      case 'select_character':
        hostApi.setCharacter?.(p.character || 'Laylo');
        await sleep(120, signal);
        break;
      case 'stand_up':
        await hostApi.performAction?.('stand_up', { x: 14, y: 77, duration: 0.8 });
        break;
      case 'sit_down':
        await hostApi.performAction?.('sit_down', { x: 14, y: 77, duration: 0.8 });
        break;
      case 'walk_to_stairs':
        await hostApi.moveTo?.({ x: 31, y: 77, action: 'walk_right', duration: 1.2 });
        break;
      case 'climb_stairs':
        await hostApi.moveTo?.({ x: 46, y: 61, action: 'climb_stairs', duration: 1.4 });
        break;
      case 'descend_stairs':
        await hostApi.moveTo?.({ x: 31, y: 77, action: 'descend_stairs', duration: 1.4 });
        break;
      case 'walk_to_rope':
        await hostApi.moveTo?.({ x: 84, y: 61, action: 'walk_right', duration: 1.1 });
        break;
      case 'grab_rope':
        await hostApi.performAction?.('grab_rope', { duration: 0.5 });
        break;
      case 'pull_rope':
        await hostApi.performAction?.('pull_rope', { duration: 1.0, curtainTravel: 1 });
        break;
      case 'release_rope':
        await hostApi.performAction?.('release_rope', { duration: 0.45 });
        break;
      case 'open_curtain':
        hostApi.setCurtainTravel?.(1);
        await sleep(300, signal);
        break;
      case 'close_curtain':
        hostApi.setCurtainTravel?.(0);
        await sleep(400, signal);
        break;
      case 'walk_to_center':
        await hostApi.moveTo?.({ x: 60, y: 61, action: 'walk_left', facing: -1, duration: 1.0 });
        hostApi.setFacing?.(1);
        break;
      case 'move_to_element':
        await hostApi.moveTo?.({ x: Number(p.x ?? 50), y: Number(p.y ?? 61), action: 'walk_right', duration: 0.9 });
        break;
      case 'play_animation':
        await hostApi.performAction?.(p.action || 'wave', { duration: Number(p.duration || 1.2) });
        break;
      case 'look_at_element':
        hostApi.setLookTarget?.({ dx: Number(p.dx ?? 0.5), dy: Number(p.dy ?? 0) });
        await sleep(250, signal);
        break;
      case 'point_to_element':
        await hostApi.performAction?.(p.direction || 'point_right', { duration: 1.2 });
        break;
      case 'change_expression':
        hostApi.setExpression?.(p.expression || 'smile');
        await sleep(200, signal);
        break;
      case 'show_sticker':
        hostApi.showSticker?.(p.sticker);
        break;
      case 'hide_sticker':
        hostApi.showSticker?.(null);
        break;
      case 'play_voice':
        await hostApi.playSlideVoice?.();
        break;
      case 'say_madina':
        await hostApi.sayText?.(p.text || '', 'uz-UZ-MadinaNeural');
        break;
      case 'say_sardor':
        await hostApi.sayText?.(p.text || '', 'uz-UZ-SardorNeural');
        break;
      case 'play_sound':
        hostApi.playEffectSound?.(p.sound || 'applause');
        break;
      case 'wait_until_audio_ends':
        await hostApi.waitForAudioEnd?.(signal);
        break;
      case 'set_venue':
        hostApi.setVenue?.(p.venue || 'theater');
        break;
      case 'change_camera':
        hostApi.setCamera?.({ scale: Number(p.scale ?? 1.25), x: Number(p.x ?? 0), y: Number(p.y ?? 0) });
        await sleep(300, signal);
        break;
      case 'show_slide':
        hostApi.goToSlide?.(Math.max(0, Number(p.slideNumber ?? 1) - 1));
        await sleep(350, signal);
        break;
      case 'next_slide':
        hostApi.nextSlide?.();
        await sleep(350, signal);
        break;
      case 'highlight_element':
        hostApi.highlightElement?.(p.targetId || 'slide-header', Number(p.duration ?? 2) * 1000);
        break;
      case 'stage_lighting':
        hostApi.setLightLevel?.(Number(p.level ?? 1));
        break;
      case 'wait_seconds':
        await sleep(Math.max(50, Number(p.seconds ?? 1) * 1000), signal);
        break;
      case 'repeat_times': {
        const count = Math.min(10, Math.max(1, Number(p.times ?? 2)));
        for (let i = 0; i < count; i++) {
          for (const child of block.children || []) await execBlock(child);
        }
        break;
      }
      case 'parallel_group':
        await Promise.all((block.children || []).map(child => execBlock(child)));
        break;
      case 'if_variable_gt':
        if ((vars[p.varName || 'score'] ?? 0) > Number(p.value ?? 0)) {
          for (const child of block.children || []) await execBlock(child);
        }
        break;
      case 'set_variable':
        vars[p.name || 'score'] = Number(p.value ?? 0);
        onVarUpdate?.({ ...vars });
        break;
      case 'change_variable':
        vars[p.name || 'score'] = (vars[p.name || 'score'] ?? 0) + Number(p.delta ?? 1);
        onVarUpdate?.({ ...vars });
        break;
      case 'ask_question':
        hostApi.openClassroomQuestion?.(p.prompt);
        break;
      case 'wait_for_answer':
        await hostApi.waitForClassroomAnswer?.(signal);
        break;
      case 'cancel_actions':
        hostApi.cancelAll?.();
        break;
      default:
        break;
    }
  }

  for (const b of blocks) {
    await execBlock(b);
  }
  onActiveBlock?.(null);
  return vars;
}
