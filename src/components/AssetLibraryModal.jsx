import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Search, Upload, X } from 'lucide-react';
import { ASSET_CATEGORIES, BUILTIN_ASSETS } from '../engine/assetCatalog';
import { listMediaAssets, saveMediaAsset } from '../engine/projectStore';

const FAV_KEY = 'hallaym-asset-favs-v1';
const RECENT_KEY = 'hallaym-asset-recent-v1';

export default function AssetLibraryModal({ onSelectAsset, onClose, inline = false }) {
  const [category, setCategory] = useState('Barchasi');
  const [query, setQuery] = useState('');
  const [uploads, setUploads] = useState([]);
  const [favs, setFavs] = useState(() => {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; }
  });
  const [recent, setRecent] = useState(() => {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); } catch { return []; }
  });
  const [tab, setTab] = useState('all'); // 'all' | 'favs' | 'recent' | 'uploads'
  const fileInput = useRef(null);

  useEffect(() => {
    listMediaAssets().then(items => {
      setUploads(items.map(i => ({
        id: i.id,
        name: i.name,
        category: i.category || 'Uploaded',
        type: i.type?.startsWith('video/') ? 'video' : i.type?.startsWith('audio/') ? 'audio' : 'image',
        url: i.url,
        mediaId: i.id,
      })));
    });
  }, []);

  const allItems = useMemo(() => [...uploads, ...BUILTIN_ASSETS], [uploads]);

  const filtered = useMemo(() => {
    let list = allItems;
    if (tab === 'favs') list = list.filter(i => favs.includes(i.id));
    else if (tab === 'recent') list = recent.map(id => list.find(i => i.id === id)).filter(Boolean);
    else if (tab === 'uploads') list = uploads;
    if (category !== 'Barchasi') list = list.filter(i => i.category === category);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(i => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
    }
    return list;
  }, [allItems, uploads, tab, favs, recent, category, query]);

  const toggleFav = (id, e) => {
    e.stopPropagation();
    const next = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
    setFavs(next);
    localStorage.setItem(FAV_KEY, JSON.stringify(next));
  };

  const pickItem = (item) => {
    const nextRecent = [item.id, ...recent.filter(x => x !== item.id)].slice(0, 16);
    setRecent(nextRecent);
    localStorage.setItem(RECENT_KEY, JSON.stringify(nextRecent));
    onSelectAsset?.(item);
  };

  async function handleUpload(e) {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    for (const f of files) {
      const saved = await saveMediaAsset(f, 'Uploaded');
      const item = {
        id: saved.id,
        name: saved.name,
        category: 'Uploaded',
        type: saved.type?.startsWith('video/') ? 'video' : saved.type?.startsWith('audio/') ? 'audio' : 'image',
        url: saved.url,
        mediaId: saved.id,
      };
      setUploads(prev => [item, ...prev]);
      pickItem(item);
    }
  }

  const content = (
    <div className={`asset-library ${inline ? 'is-inline' : ''}`}>
      <div className="asset-lib-head">
        <div className="asset-search">
          <Search size={14} />
          <input
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Grafika, stiker, fon, icon qidirish..."
          />
        </div>
        <button type="button" className="btn-accent" onClick={() => fileInput.current?.click()}>
          <Upload size={14} /> Fayl yuklash
        </button>
        {onClose && <button type="button" onClick={onClose} aria-label="Yopish"><X size={16} /></button>}
        <input
          ref={fileInput}
          type="file"
          multiple
          accept="image/*,video/mp4,video/webm,audio/*,.json,.glb"
          hidden
          onChange={handleUpload}
        />
      </div>

      <div className="asset-tabs">
        <button type="button" className={tab === 'all' ? 'is-active' : ''} onClick={() => setTab('all')}>Barchasi ({allItems.length})</button>
        <button type="button" className={tab === 'favs' ? 'is-active' : ''} onClick={() => setTab('favs')}>Sevimlilar ({favs.length})</button>
        <button type="button" className={tab === 'recent' ? 'is-active' : ''} onClick={() => setTab('recent')}>So‘nggi ({recent.length})</button>
        <button type="button" className={tab === 'uploads' ? 'is-active' : ''} onClick={() => setTab('uploads')}>Yuklangan ({uploads.length})</button>
      </div>

      <div className="asset-cats">
        {ASSET_CATEGORIES.map(cat => (
          <button
            key={cat}
            type="button"
            className={category === cat ? 'is-active' : ''}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="asset-grid">
        {filtered.map(item => (
          <div key={item.id} className="asset-tile" onClick={() => pickItem(item)} role="button" tabIndex={0}>
            <div className="asset-preview">
              {item.type === 'video' ? (
                <video src={item.url} muted loop playsInline />
              ) : item.type === 'audio' ? (
                <span className="asset-audio-badge">🎵 Audio</span>
              ) : (
                <img src={item.url} alt={item.name} loading="lazy" />
              )}
              <button
                type="button"
                className={`asset-fav ${favs.includes(item.id) ? 'is-fav' : ''}`}
                aria-label="Sevimliga qo‘shish"
                onClick={e => toggleFav(item.id, e)}
              >
                <Heart size={12} fill={favs.includes(item.id) ? 'currentColor' : 'none'} />
              </button>
            </div>
            <strong>{item.name}</strong>
            <small>{item.category}</small>
          </div>
        ))}
      </div>
    </div>
  );

  if (inline) return content;
  return (
    <div className="studio-modal-backdrop" onClick={onClose}>
      <section className="asset-modal" role="dialog" aria-modal="true" aria-label="Grafik assetlar kutubxonasi" onClick={e => e.stopPropagation()}>
        {content}
      </section>
    </div>
  );
}
