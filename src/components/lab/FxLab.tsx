import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  Heart,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Search,
  Shuffle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { fxCatalog, fxPalettes, getFxById, type FxCategory } from '../../fx/catalog';
import { FxCanvas } from './FxCanvas';

const categories: Array<'All' | 'Favorites' | FxCategory> = ['All', 'Favorites', 'Optics', 'Particles', 'Typography', 'Generative', 'Scenes'];

interface FxLabProps {
  onOpenSource: (source: { title: string; file: string; component: string; effect: string }) => void;
}

export function FxLab({ onOpenSource }: FxLabProps) {
  const [selectedId, setSelectedId] = useState(fxCatalog[0].id);
  const [paletteId, setPaletteId] = useState(fxPalettes[0].id);
  const [speed, setSpeed] = useState(1);
  const [intensity, setIntensity] = useState(1);
  const [density, setDensity] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const [visibleCount, setVisibleCount] = useState(24);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('aether-fx-favorites') || '[]'); }
    catch { return []; }
  });
  const stageRef = useRef<HTMLDivElement>(null);
  const selected = getFxById(selectedId) ?? fxCatalog[0];
  const palette = fxPalettes.find((item) => item.id === paletteId) ?? fxPalettes[0];

  useEffect(() => {
    localStorage.setItem('aether-fx-favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    const onFullscreenChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => { setVisibleCount(24); }, [query, category]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return fxCatalog.filter((effect) => {
      const matchesCategory = category === 'All'
        || (category === 'Favorites' ? favorites.includes(effect.id) : effect.category === category);
      const matchesQuery = !term || `${effect.name} ${effect.category} ${effect.description} ${effect.sourceIdea ?? ''}`.toLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
  }, [query, category, favorites]);

  const selectOffset = (offset: number) => {
    const index = fxCatalog.findIndex((effect) => effect.id === selectedId);
    setSelectedId(fxCatalog[(index + offset + fxCatalog.length) % fxCatalog.length].id);
  };

  const selectRandom = () => {
    const index = fxCatalog.findIndex((effect) => effect.id === selectedId);
    const offset = 1 + Math.floor(Math.random() * (fxCatalog.length - 1));
    setSelectedId(fxCatalog[(index + offset) % fxCatalog.length].id);
  };

  const selectEffect = (id: string) => {
    setSelectedId(id);
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stageRef.current?.requestFullscreen();
    } catch { /* Fullscreen availability depends on the embedding browser. */ }
  };

  return (
    <section className="fx-lab" id="fx100">
      <div className="fx-lab-heading">
        <div className="fx-lab-number" aria-label="100 effects">100</div>
        <div className="fx-lab-title">
          <span className="eyebrow">THE FX100 COLLECTION</span>
          <h2>NOT A GALLERY.<em>A PLAYGROUND.</em></h2>
        </div>
        <div className="fx-lab-intro">
          <strong>25 RENDERERS / 100 LIVE PRESETS</strong>
          No videos. No screenshots. Every frame is generated in your browser. Search the collection, tune the physics, find your palette and make it yours.
        </div>
      </div>

      <div
        className="fx-stage"
        id="fx-stage"
        ref={stageRef}
        tabIndex={0}
        onKeyDown={(event) => {
          const target = event.target as HTMLElement;
          if (['INPUT', 'BUTTON', 'A'].includes(target.tagName)) return;
          if (event.key === 'ArrowRight') selectOffset(1);
          if (event.key === 'ArrowLeft') selectOffset(-1);
          if (event.key.toLowerCase() === 'f') void toggleFullscreen();
          if (event.key === ' ') { event.preventDefault(); setPlaying((value) => !value); }
        }}
        aria-label="Interactive FX100 stage. Use left and right arrows to change effects."
      >
        <FxCanvas effect={selected} palette={palette} speed={speed} intensity={intensity} density={density} playing={playing} />
        <div className="fx-stage-topbar">
          <span><i className="fx-live-pip" />FX {String(selected.number).padStart(3, '0')} / 100</span>
          <span>REALTIME CANVAS · POINTER REACTIVE · ← → TO EXPLORE</span>
        </div>
        <div className="fx-stage-info">
          <span>{selected.category.toUpperCase()} / {selected.family.toUpperCase()}</span>
          <h3>{selected.name}</h3>
          <p>{selected.description}</p>
        </div>
        <div className="fx-stage-actions">
          <button className="fx-icon-action" type="button" onClick={() => selectOffset(-1)} title="Previous effect" aria-label="Previous effect"><ChevronLeft size={16} /></button>
          <button className="fx-icon-action" type="button" onClick={() => selectOffset(1)} title="Next effect" aria-label="Next effect"><ChevronRight size={16} /></button>
          <button type="button" onClick={selectRandom}><Shuffle size={14} /><span className="fx-action-label">RANDOM</span></button>
          <button className="fx-icon-action" type="button" onClick={() => setPlaying((value) => !value)} title={playing ? 'Pause effect' : 'Play effect'} aria-label={playing ? 'Pause effect' : 'Play effect'}>{playing ? <Pause size={15} /> : <Play size={15} />}</button>
          <button className="fx-icon-action" type="button" onClick={() => void toggleFullscreen()} title="Toggle fullscreen" aria-label="Toggle fullscreen">{fullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
          <a href="#fx-catalog" title="Browse all effects" aria-label="Browse all effects"><ArrowDown size={15} /></a>
        </div>
        <aside className="fx-control-panel" aria-label="Live effect controls">
          <div className="fx-control-heading"><span>LIVE CONTROLS</span><span>{selected.id.toUpperCase()}</span></div>
          <label><span>SPEED <output>{speed.toFixed(1)}×</output></span><input type="range" min="0.2" max="2.2" step="0.1" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} /></label>
          <label><span>INTENSITY <output>{Math.round(intensity * 100)}%</output></span><input type="range" min="0.3" max="2" step="0.1" value={intensity} onChange={(event) => setIntensity(Number(event.target.value))} /></label>
          <label><span>DENSITY <output>{Math.round(density * 100)}%</output></span><input type="range" min="0.4" max="1.6" step="0.1" value={density} onChange={(event) => setDensity(Number(event.target.value))} /></label>
          <div className="fx-palette-grid" aria-label="Color palette">
            {fxPalettes.map((item) => (
              <button type="button" key={item.id} className={palette.id === item.id ? 'active' : ''} onClick={() => setPaletteId(item.id)} title={item.name} aria-pressed={palette.id === item.id}>
                <span className="fx-palette-dot" style={{ background: `linear-gradient(135deg, ${item.primary}, ${item.secondary})` }} />
                <span>{item.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
          <p className="fx-control-note">Move your pointer across the stage. Arrow keys switch effects, Space pauses and F enters fullscreen.</p>
          <button className="btn btn-outline fx-code-button" type="button" onClick={() => onOpenSource({ title: selected.name, file: 'src/fx/renderers.ts', component: 'FxCanvas', effect: selected.id })}><Code2 size={13} />VIEW RENDERER<ArrowUpRight size={12} /></button>
        </aside>
      </div>

      <div className="fx-browser" id="fx-catalog">
        <div className="fx-browser-header">
          <div><span className="eyebrow">FIND YOUR NEXT OBSESSION</span><h3>The complete collection.</h3></div>
          <label className="fx-search"><Search size={15} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search 100 effects…" aria-label="Search effects" /></label>
        </div>
        <div className="fx-filter-row">
          <div className="fx-filters" aria-label="Effect categories">
            {categories.map((item) => <button type="button" key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)} aria-pressed={category === item}>{item === 'Favorites' ? `♥ ${item}` : item}</button>)}
          </div>
          <span className="fx-result-count">{filtered.length} EFFECTS / {favorites.length} SAVED</span>
        </div>
        <div className="fx-grid">
          {filtered.slice(0, visibleCount).map((effect) => (
            <article className={`fx-card ${selected.id === effect.id ? 'active' : ''}`} key={effect.id}>
              <button className="fx-card-main" type="button" onClick={() => selectEffect(effect.id)} aria-label={`Open ${effect.name} on stage`}>
                <div className="fx-card-visual"><FxCanvas effect={effect} palette={palette} speed={0.75} intensity={0.9} density={0.75} thumbnail playing={playing} /></div>
                <div className="fx-card-copy">
                  <span>{String(effect.number).padStart(3, '0')} / {effect.category.toUpperCase()}{effect.sourceIdea ? ' / SOURCE IDEA' : ''}</span>
                  <h4>{effect.name}</h4>
                  <p>{effect.family} · preset {effect.variant + 1}</p>
                </div>
              </button>
              <button className={`fx-favorite ${favorites.includes(effect.id) ? 'active' : ''}`} type="button" onClick={() => toggleFavorite(effect.id)} aria-label={`${favorites.includes(effect.id) ? 'Remove' : 'Add'} ${effect.name} ${favorites.includes(effect.id) ? 'from' : 'to'} favorites`} aria-pressed={favorites.includes(effect.id)}><Heart size={13} fill={favorites.includes(effect.id) ? 'currentColor' : 'none'} /></button>
            </article>
          ))}
          {filtered.length === 0 && <div className="fx-empty">No effects found. Try another search or save a few favorites first.</div>}
        </div>
        {visibleCount < filtered.length && (
          <div className="fx-load-more"><button type="button" onClick={() => setVisibleCount((count) => count + 24)}><ArrowDown size={15} />LOAD 24 MORE</button><span>SHOWING {Math.min(visibleCount, filtered.length)} OF {filtered.length}</span></div>
        )}
      </div>
    </section>
  );
}
