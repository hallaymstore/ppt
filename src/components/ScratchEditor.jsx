import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Play, Plus, RotateCcw, Square, Trash2 } from 'lucide-react';
import { ACTION_LABELS_UZ, CHARACTER_ACTIONS, CHARACTER_EXPRESSIONS } from '../engine/characterMotion';
import {
  DEFAULT_SCRATCH_PROGRAM,
  SCRATCH_BLOCK_DEFS,
  SCRATCH_CATEGORIES,
  runScratchProgram,
} from '../engine/scratchRuntime';
import { presenters, venues } from '../studioTheme';

export default function ScratchEditor({ blocks = [], onChange, hostApi }) {
  const [activeCat, setActiveCat] = useState('motion');
  const [running, setRunning] = useState(false);
  const [activeBlockId, setActiveBlockId] = useState(null);
  const [vars, setVars] = useState({ score: 0 });
  const [dragIdx, setDragIdx] = useState(null);
  const abortRef = useRef(null);

  const catColor = (cat) => SCRATCH_CATEGORIES.find(c => c.id === cat)?.color || '#5e47a8';
  const defOf = (type) => SCRATCH_BLOCK_DEFS.find(d => d.type === type) || { label: type, cat: 'motion', params: {} };

  const addBlock = (def, parentId = null) => {
    const newBlock = {
      id: `blk-${crypto.randomUUID().slice(0, 6)}`,
      type: def.type,
      params: { ...def.params },
      ...(def.container ? { children: [] } : {}),
    };
    if (!parentId) {
      onChange([...blocks, newBlock]);
    } else {
      onChange(blocks.map(b => b.id === parentId ? { ...b, children: [...(b.children || []), newBlock] } : b));
    }
  };

  const updateParam = (id, key, val, parentId = null) => {
    if (!parentId) {
      onChange(blocks.map(b => b.id === id ? { ...b, params: { ...b.params, [key]: val } } : b));
    } else {
      onChange(blocks.map(b => b.id === parentId ? {
        ...b,
        children: (b.children || []).map(c => c.id === id ? { ...c, params: { ...c.params, [key]: val } } : c),
      } : b));
    }
  };

  const moveBlock = (idx, dir) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= blocks.length) return;
    const next = [...blocks];
    [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
    onChange(next);
  };

  const removeBlock = (id, parentId = null) => {
    if (!parentId) onChange(blocks.filter(b => b.id !== id));
    else onChange(blocks.map(b => b.id === parentId ? { ...b, children: (b.children || []).filter(c => c.id !== id) } : b));
  };

  async function runProgram() {
    if (running) {
      abortRef.current?.abort();
      setRunning(false);
      setActiveBlockId(null);
      return;
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setRunning(true);
    try {
      await runScratchProgram(blocks, hostApi, {
        signal: ctrl.signal,
        onActiveBlock: setActiveBlockId,
        onVarUpdate: setVars,
      });
    } catch {
      // Cancelled cleanly
    } finally {
      setRunning(false);
      setActiveBlockId(null);
    }
  }

  const renderParams = (block, parentId = null) => {
    const p = block.params || {};
    return Object.entries(p).map(([key, val]) => {
      if (key === 'character') {
        return (
          <select key={key} value={val} onChange={e => updateParam(block.id, key, e.target.value, parentId)}>
            {presenters.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        );
      }
      if (key === 'action' || key === 'direction') {
        return (
          <select key={key} value={val} onChange={e => updateParam(block.id, key, e.target.value, parentId)}>
            {CHARACTER_ACTIONS.map(a => <option key={a} value={a}>{ACTION_LABELS_UZ[a] || a}</option>)}
          </select>
        );
      }
      if (key === 'expression') {
        return (
          <select key={key} value={val} onChange={e => updateParam(block.id, key, e.target.value, parentId)}>
            {CHARACTER_EXPRESSIONS.map(ex => <option key={ex} value={ex}>{ex}</option>)}
          </select>
        );
      }
      if (key === 'venue') {
        return (
          <select key={key} value={val} onChange={e => updateParam(block.id, key, e.target.value, parentId)}>
            {venues.map(([id, lbl]) => <option key={id} value={id}>{lbl}</option>)}
          </select>
        );
      }
      const isNum = typeof val === 'number';
      return (
        <input
          key={key}
          type={isNum ? 'number' : 'text'}
          step={isNum ? '0.5' : undefined}
          value={val}
          aria-label={key}
          onChange={e => updateParam(block.id, key, isNum ? Number(e.target.value) : e.target.value, parentId)}
        />
      );
    });
  };

  const paletteBlocks = SCRATCH_BLOCK_DEFS.filter(d => d.cat === activeCat);

  return (
    <div className="scratch-workspace">
      <div className="scratch-cats">
        {SCRATCH_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            type="button"
            className={activeCat === cat.id ? 'is-active' : ''}
            style={{ '--cat-color': cat.color }}
            onClick={() => setActiveCat(cat.id)}
          >
            <i style={{ background: cat.color }} />
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      <div className="scratch-palette">
        <h5>Bloklar ({SCRATCH_CATEGORIES.find(c => c.id === activeCat)?.label})</h5>
        <div className="scratch-palette-list">
          {paletteBlocks.map(def => (
            <button
              key={def.type}
              type="button"
              className="scratch-palette-item"
              style={{ borderLeftColor: catColor(def.cat), background: catColor(def.cat) + '28' }}
              draggable
              onDragStart={e => e.dataTransfer.setData('text/plain', def.type)}
              onClick={() => addBlock(def)}
            >
              <Plus size={12} /> {def.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="scratch-script-area"
        onDragOver={e => e.preventDefault()}
        onDrop={e => {
          e.preventDefault();
          const type = e.dataTransfer.getData('text/plain');
          const def = SCRATCH_BLOCK_DEFS.find(d => d.type === type);
          if (def) addBlock(def);
        }}
      >
        <div className="scratch-runbar">
          <button type="button" className={running ? 'btn-stop' : 'btn-accent'} onClick={runProgram}>
            {running ? <><Square size={13} /> To‘xtatish</> : <><Play size={13} /> Bloklarni bajarish</>}
          </button>
          <button type="button" onClick={() => onChange(DEFAULT_SCRATCH_PROGRAM)}>
            <RotateCcw size={13} /> Standart ssenariy
          </button>
          <span className="scratch-var-badge">score = {vars.score ?? 0}</span>
        </div>

        <div className="scratch-stack">
          {blocks.map((block, idx) => {
            const def = defOf(block.type);
            const color = catColor(def.cat);
            return (
              <div
                key={block.id}
                className={`scratch-block ${def.hat ? 'is-hat' : ''} ${activeBlockId === block.id ? 'is-running' : ''}`}
                style={{ borderLeftColor: color, background: color + '24' }}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={e => e.preventDefault()}
                onDrop={(e) => {
                  e.stopPropagation();
                  if (dragIdx === null || dragIdx === idx) return;
                  const next = [...blocks];
                  const [moved] = next.splice(dragIdx, 1);
                  next.splice(idx, 0, moved);
                  setDragIdx(null);
                  onChange(next);
                }}
              >
                <div className="scratch-block-row">
                  <span className="scratch-block-dot" style={{ background: color }} />
                  <strong>{def.label}</strong>
                  <div className="scratch-block-params">{renderParams(block)}</div>
                  <div className="scratch-block-actions">
                    <button type="button" aria-label="Yuqoriga" onClick={() => moveBlock(idx, -1)}><ArrowUp size={12} /></button>
                    <button type="button" aria-label="Pastga" onClick={() => moveBlock(idx, 1)}><ArrowDown size={12} /></button>
                    <button type="button" aria-label="O‘chirish" onClick={() => removeBlock(block.id)}><Trash2 size={12} /></button>
                  </div>
                </div>

                {def.container && (
                  <div className="scratch-children">
                    {(block.children || []).map(child => {
                      const cdef = defOf(child.type);
                      return (
                        <div key={child.id} className="scratch-child-row" style={{ borderLeftColor: catColor(cdef.cat) }}>
                          <span>{cdef.label}</span>
                          <div className="scratch-block-params">{renderParams(child, block.id)}</div>
                          <button type="button" onClick={() => removeBlock(child.id, block.id)}><Trash2 size={11} /></button>
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      className="scratch-add-child"
                      onClick={() => addBlock(SCRATCH_BLOCK_DEFS.find(d => d.type === 'play_animation'), block.id)}
                    >
                      + Ichki blok qo‘shish
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
