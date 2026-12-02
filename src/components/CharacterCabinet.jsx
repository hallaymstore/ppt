import { useState } from 'react';
import RiggedPresenter from './RiggedPresenter';
import { ACTION_LABELS_UZ, CHARACTER_ACTIONS, CHARACTER_EXPRESSIONS } from '../engine/characterMotion';
import { UZBEK_VOICES } from '../engine/virtualTeacherData';
import { presenters } from '../studioTheme';

export default function CharacterCabinet({
  activeCharacter,
  characters = [],
  onSelectMain,
  onUpdateCharacter,
  quality = 'high',
}) {
  const [previewChar, setPreviewChar] = useState(activeCharacter || 'Laylo');
  const [previewAction, setPreviewAction] = useState('wave');
  const [previewExpr, setPreviewExpr] = useState('smile');
  const [facing, setFacing] = useState(1);

  const charEntry = characters.find(c => c.character === previewChar) || {
    character: previewChar,
    x: 60,
    y: 61,
    voiceId: previewChar === 'Aziz' || previewChar === 'Jasur' ? 'uz-UZ-SardorNeural' : 'uz-UZ-MadinaNeural',
    rate: 1,
    pitch: 0,
    active: previewChar === activeCharacter,
  };

  return (
    <div className="studio-panel-stack">
      <div className="studio-section-head">
        <h4>Personajlar kabineti (4 ta original qahramon)</h4>
        <small>4 personaj · ovoz va mimika · 20 kadrli yurish, zina va ip tortish</small>
      </div>

      <div className="char-grid-4">
        {presenters.map((name) => {
          const isMain = name === activeCharacter;
          const isStage = characters.some(c => c.character === name && c.active);
          return (
            <button
              key={name}
              type="button"
              className={`char-card ${previewChar === name ? 'is-selected' : ''}`}
              onClick={() => setPreviewChar(name)}
            >
              <div className="char-thumb">
                <RiggedPresenter character={name} action={previewChar === name ? previewAction : 'idle'} expression="smile" quality={quality} />
              </div>
              <strong>{name}</strong>
              <span className="char-badges">
                {isMain && <em>Asosiy</em>}
                {isStage && !isMain && <em>Sahnada</em>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="char-preview-stage">
        <div className="char-preview-canvas">
          <RiggedPresenter
            character={previewChar}
            action={previewAction}
            expression={previewExpr}
            speaking={previewAction === 'talking' || previewAction === 'explain'}
            viseme={previewAction === 'talking' ? 2 : 0}
            facing={facing}
            quality={quality}
          />
        </div>
        <div className="char-preview-controls">
          <label>
            Harakat (31 ta)
            <select value={previewAction} onChange={e => setPreviewAction(e.target.value)}>
              {CHARACTER_ACTIONS.map(act => (
                <option key={act} value={act}>{ACTION_LABELS_UZ[act] || act}</option>
              ))}
            </select>
          </label>
          <label>
            Mimika
            <select value={previewExpr} onChange={e => setPreviewExpr(e.target.value)}>
              {CHARACTER_EXPRESSIONS.map(ex => (
                <option key={ex} value={ex}>{ex}</option>
              ))}
            </select>
          </label>
          <label>
            Ovoz modeli
            <select
              value={charEntry.voiceId}
              onChange={e => onUpdateCharacter?.(previewChar, { voiceId: e.target.value })}
            >
              {UZBEK_VOICES.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
            </select>
          </label>
          <div className="inline-row">
            <label>
              Tezlik ({charEntry.rate?.toFixed(2) || '1.00'}x)
              <input
                type="range" min="0.7" max="1.4" step="0.05"
                value={charEntry.rate ?? 1}
                onChange={e => onUpdateCharacter?.(previewChar, { rate: Number(e.target.value) })}
              />
            </label>
            <label>
              X ({Math.round(charEntry.x ?? 60)}%)
              <input
                type="range" min="10" max="90" step="1"
                value={charEntry.x ?? 60}
                onChange={e => onUpdateCharacter?.(previewChar, { x: Number(e.target.value) })}
              />
            </label>
          </div>
          <div className="inline-btns">
            <button type="button" onClick={() => setFacing(f => -f)}>Yo‘nalish: {facing > 0 ? 'O‘ng' : 'Chap'}</button>
            <button type="button" className="btn-accent" onClick={() => onSelectMain?.(previewChar)}>
              Asosiy o‘qituvchi qilish
            </button>
            <button
              type="button"
              onClick={() => onUpdateCharacter?.(previewChar, { active: !charEntry.active })}
            >
              {charEntry.active ? 'Sahnadan olish' : '+ Sahnaga qo‘shish'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
