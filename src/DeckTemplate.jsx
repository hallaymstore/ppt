import { useRef, useState } from 'react';
import SlideLayerEditor, { cleanLayers } from './SlideLayers';
import { fontOptions, presenters, studioTheme, velvetOptions, venues } from './studioTheme';

const maxDeckBytes = 2_500_000;
const storageKey = 'fiscal-custom-deck-v1';
const newSlide = () => ({ title: '', lead: '', facts: [], layers: [], transition: 'curtain' });

function clean(input) {
  if (!input || typeof input.title !== 'string' || !input.title.trim() ||
      !Array.isArray(input.slides) || input.slides.length < 1 || input.slides.length > 30) {
    throw new Error('Taqdimot nomi va 1–30 ta sahifa kerak.');
  }
  return {
    title: input.title.trim().slice(0, 100),
    theme: studioTheme(input.theme),
    slides: input.slides.map((slide, index) => {
      if (!slide || typeof slide.title !== 'string' || !slide.title.trim()) {
        throw new Error((index + 1) + '-sahifa sarlavhasini kiriting.');
      }
      return {
        layers: cleanLayers(slide.layers),
        freeLayout: slide.freeLayout === true,
        transition: slide.transition || 'curtain',
        title: slide.title.trim().slice(0, 140),
        lead: typeof slide.lead === 'string' ? slide.lead.trim().slice(0, 420) : '',
        facts: Array.isArray(slide.facts) ? slide.facts.filter(x => typeof x === 'string' && x.trim()).slice(0, 6).map(x => x.trim().slice(0, 240)) : [],
      };
    }),
  };
}

export function readDeck() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? clean(JSON.parse(saved)) : null;
  } catch {
    return null;
  }
}

export default function DeckTemplate({ initial, onSave, onDemo, onClose }) {
  const [draft, setDraft] = useState(initial ?? { title: '', slides: [newSlide()] });
  const [selected, setSelected] = useState(0);
  const [clipboard, setClipboard] = useState(null);
  const [error, setError] = useState('');
  const file = useRef(null);
  const slide = draft.slides[selected] || draft.slides[0];
  const theme = studioTheme(draft.theme);

  function updateTheme(fields) {
    setDraft(current => ({ ...current, theme: { ...studioTheme(current.theme), ...fields } }));
  }
  function updateSlide(fields) {
    setDraft(d => ({ ...d, slides: d.slides.map((s, i) => i === selected ? { ...s, ...fields } : s) }));
  }
  function moveLayerToSlide(layer, targetIdx) {
    setDraft(d => ({
      ...d,
      slides: d.slides.map((s, i) => i === targetIdx ? { ...s, layers: [...(s.layers || []), layer] } : s),
    }));
  }
  function duplicateSlide() {
    if (draft.slides.length >= 30) return;
    const copy = structuredClone(slide);
    copy.title = `${copy.title} (nusxa)`;
    const nextSlides = [...draft.slides];
    nextSlides.splice(selected + 1, 0, copy);
    setDraft({ ...draft, slides: nextSlides });
    setSelected(selected + 1);
  }
  function moveSlide(dir) {
    const ni = selected + dir;
    if (ni < 0 || ni >= draft.slides.length) return;
    const nextSlides = [...draft.slides];
    [nextSlides[selected], nextSlides[ni]] = [nextSlides[ni], nextSlides[selected]];
    setDraft({ ...draft, slides: nextSlides });
    setSelected(ni);
  }
  function checkedDeck() {
    const deck = clean(draft);
    if (new Blob([JSON.stringify(deck, null, 2)]).size > maxDeckBytes) {
      throw new Error('Taqdimot 2,5 MB dan oshdi.');
    }
    return deck;
  }
  function save() {
    try {
      const deck = checkedDeck();
      localStorage.setItem(storageKey, JSON.stringify(deck));
      onSave(deck);
    } catch (e) { setError(e.message); }
  }
  function download() {
    try {
      const blob = new Blob([JSON.stringify(checkedDeck(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement('a'), { href: url, download: 'taqdimot.json' });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setError(e.message); }
  }
  async function upload(event) {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;
    try {
      if (selectedFile.size > maxDeckBytes) throw new Error('JSON fayli 2,5 MB dan oshmasligi kerak.');
      setDraft(clean(JSON.parse(await selectedFile.text())));
      setSelected(0);
      setError('');
    } catch (e) { setError(e.message); }
    event.target.value = '';
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="deck-editor" role="dialog" aria-modal="true" aria-label="Taqdimot shabloni" onClick={e => e.stopPropagation()}>
        <div className="deck-editor-head">
          <h2>Taqdimot shabloni va Canvas muharriri</h2>
          <button type="button" onClick={onClose} aria-label="Shablonni yopish">×</button>
        </div>
        <label>Taqdimot nomi <input autoFocus value={draft.title} maxLength={100} onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
        <div className="studio-choices">
          <label>Baxmal foni <select value={theme.velvet} onChange={e => updateTheme({ velvet: e.target.value })}>
            {velvetOptions.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select></label>
          <label>Gaming shrift <select value={theme.font} onChange={e => updateTheme({ font: e.target.value })}>
            {fontOptions.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select></label>
          <label>Qahramon <select value={theme.character} onChange={e => updateTheme({ character: e.target.value })}>
            {presenters.map(name => <option key={name}>{name}</option>)}
          </select></label>
          <label>Sahna muhiti <select value={theme.venue} onChange={e => updateTheme({ venue: e.target.value })}>
            {venues.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select></label>
        </div>
        <div className="deck-editor-tabs" aria-label="Sahifalar">
          {draft.slides.map((_, i) => <button key={i} type="button" aria-pressed={selected === i} onClick={() => setSelected(i)}>{i + 1}</button>)}
          <button type="button" disabled={draft.slides.length >= 30} onClick={() => { setSelected(draft.slides.length); setDraft({ ...draft, slides: [...draft.slides, newSlide()] }); }}>+ Sahifa</button>
          <button type="button" disabled={draft.slides.length >= 30} onClick={duplicateSlide}>Nusxalash</button>
          <button type="button" disabled={selected === 0} onClick={() => moveSlide(-1)}>←</button>
          <button type="button" disabled={selected === draft.slides.length - 1} onClick={() => moveSlide(1)}>→</button>
          {draft.slides.length > 1 && <button type="button" onClick={() => { setDraft({ ...draft, slides: draft.slides.filter((_, i) => i !== selected) }); setSelected(Math.max(0, selected - 1)); }}>O‘chirish</button>}
        </div>
        <label>Sarlavha <input value={slide.title} maxLength={140} onChange={e => updateSlide({ title: e.target.value })} /></label>
        <label>Qisqa izoh <textarea rows={2} value={slide.lead} maxLength={420} onChange={e => updateSlide({ lead: e.target.value })} /></label>
        <label>Asosiy fikrlar, har biri alohida qatorda <textarea rows={4} value={slide.facts.join('\n')} onChange={e => updateSlide({ facts: e.target.value.split('\n') })} /></label>
        <SlideLayerEditor
          key={selected}
          slide={slide}
          onChange={updateSlide}
          theme={theme}
          clipboard={clipboard}
          onClipboard={setClipboard}
          slidesCount={draft.slides.length}
          onMoveLayerToSlide={moveLayerToSlide}
        />
        {error && <p role="alert">{error}</p>}
        <input ref={file} type="file" accept=".json,application/json" hidden onChange={upload} />
        <div className="deck-editor-actions">
          <button type="button" onClick={() => file.current.click()}>JSON yuklash</button>
          <button type="button" onClick={download}>JSON saqlash</button>
          <button type="button" onClick={onDemo}>Moliya namunasi</button>
          <button type="button" className="deck-editor-play" onClick={save}>Taqdimotni ochish</button>
        </div>
      </section>
    </div>
  );
}
