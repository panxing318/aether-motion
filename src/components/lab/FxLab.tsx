import { ArrowLeft, ArrowRight, ChevronDown, Code2, Expand, Heart, Minimize, Pause, Play, Search, Shuffle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { fxCatalog, fxCategories, fxPalettes } from '../../fx/catalog';
import type { FxCategory, FxDefinition } from '../../fx/catalog';
import { createFxSnippet } from '../../fx/snippet';
import { localizedCategory, localizedEffectDescription, useI18n } from '../../i18n';
import { CopyButton } from '../ui/CopyButton';
import { useMotionControl } from '../ui/MotionProvider';
import { FxCanvas } from './FxCanvas';

const PAGE_SIZE = 24;
interface SourceRequest { title: string; file: string; component: string; effect: string }

export function FxLab({ onOpenSource }: { onOpenSource: (source: SourceRequest) => void }) {
  const { language, t } = useI18n();
  const [selected, setSelected] = useState<FxDefinition>(fxCatalog[124]);
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [intensity, setIntensity] = useState(1);
  const [density, setDensity] = useState(1);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FxCategory | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try { return new Set(JSON.parse(window.localStorage.getItem('aether-fx-favorites') || '[]') as string[]); }
    catch { return new Set(); }
  });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [localPaused, setLocalPaused] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const { paused: globalPaused } = useMotionControl();
  const paused = localPaused || globalPaused;
  const rendererCount = new Set(fxCatalog.map((effect) => effect.family)).size;
  const snippet = useMemo(() => createFxSnippet(selected, fxPalettes[paletteIndex], { speed, intensity, density }), [selected, paletteIndex, speed, intensity, density]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return fxCatalog.filter((effect) => {
      if (category !== 'all' && effect.category !== category) return false;
      if (favoritesOnly && !favorites.has(effect.id)) return false;
      return !search || `${effect.name} ${effect.description} ${effect.family} ${effect.category}`.toLowerCase().includes(search);
    });
  }, [query, category, favoritesOnly, favorites]);

  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [query, category, favoritesOnly]);
  useEffect(() => {
    const onFullscreen = () => setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => document.removeEventListener('fullscreenchange', onFullscreen);
  }, []);

  const selectRelative = (direction: number) => {
    const index = fxCatalog.findIndex((effect) => effect.id === selected.id);
    setSelected(fxCatalog[(index + direction + fxCatalog.length) % fxCatalog.length]);
  };
  const toggleFavorite = (id: string) => {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      window.localStorage.setItem('aether-fx-favorites', JSON.stringify([...next]));
      return next;
    });
  };
  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stageRef.current?.requestFullscreen();
  };

  return (
    <section className="fx-lab" id="fx200">
      <span id="fx100" className="fx-legacy-anchor" aria-hidden="true" />
      <div className="fx-lab-heading">
        <div className="fx-lab-number">{fxCatalog.length}</div>
        <div className="fx-lab-title"><span className="eyebrow">{t('lab.eyebrow')}</span><h2>{t('lab.titleA')}<em>{t('lab.titleB')}</em></h2></div>
        <div className="fx-lab-intro"><strong>{rendererCount} RENDERERS / {fxCatalog.length} LIVE PRESETS</strong><p>{t('lab.description')}</p></div>
      </div>

      <div
        className="fx-stage"
        ref={stageRef}
        tabIndex={0}
        aria-label={`${selected.name} — interactive effect stage`}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') { event.preventDefault(); selectRelative(1); }
          if (event.key === 'ArrowLeft') { event.preventDefault(); selectRelative(-1); }
          if (event.target === stageRef.current && event.code === 'Space') { event.preventDefault(); setLocalPaused((value) => !value); }
          if (event.target === stageRef.current && event.key.toLowerCase() === 'f') { event.preventDefault(); toggleFullscreen(); }
        }}
      >
        <FxCanvas effect={selected} palette={fxPalettes[paletteIndex]} speed={speed} intensity={intensity} density={density} playing={!paused} />
        <div className="fx-stage-topbar"><span><i className="fx-live-pip" />{paused ? 'PAUSED' : 'LIVE RENDER'}</span><span>FX-{String(selected.number).padStart(3, '0')} / {selected.family.toUpperCase()}</span></div>
        <div className="fx-stage-info"><span>{String(selected.number).padStart(3, '0')} / {fxCatalog.length} — {localizedCategory(selected.category, language).toUpperCase()}</span><h3>{selected.name}</h3><p>{localizedEffectDescription(selected, language)}</p></div>
        <div className="fx-stage-actions">
          <button type="button" aria-label={t('lab.previous')} onClick={() => selectRelative(-1)}><ArrowLeft size={16} /></button>
          <button type="button" aria-label={t('lab.next')} onClick={() => selectRelative(1)}><ArrowRight size={16} /></button>
          <button type="button" onClick={() => setSelected(fxCatalog[Math.floor(Math.random() * fxCatalog.length)])}><Shuffle size={15} /><span className="fx-action-label">{t('lab.random')}</span></button>
          <button type="button" aria-label={paused ? t('lab.resume') : t('lab.pause')} onClick={() => setLocalPaused((value) => !value)}>{paused ? <Play size={15} /> : <Pause size={15} />}</button>
          <button type="button" aria-label={fullscreen ? t('lab.exitFullscreen') : t('lab.fullscreen')} onClick={toggleFullscreen}>{fullscreen ? <Minimize size={15} /> : <Expand size={15} />}</button>
          <CopyButton text={snippet} label={t('lab.copy')} copiedLabel={t('lab.copied')} />
        </div>

        <div className="fx-control-panel" onKeyDown={(event) => event.stopPropagation()}>
          <div className="fx-control-heading"><span>{t('lab.live')}</span><span>01—06</span></div>
          <label><span>{t('lab.speed')} <output>{speed.toFixed(1)}×</output></span><input type="range" min="0.2" max="2" step="0.1" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} /></label>
          <label><span>{t('lab.intensity')} <output>{intensity.toFixed(1)}×</output></span><input type="range" min="0.3" max="1.8" step="0.1" value={intensity} onChange={(event) => setIntensity(Number(event.target.value))} /></label>
          <label><span>{t('lab.density')} <output>{density.toFixed(1)}×</output></span><input type="range" min="0.4" max="1.6" step="0.1" value={density} onChange={(event) => setDensity(Number(event.target.value))} /></label>
          <div className="fx-control-heading"><span>{t('lab.palette')}</span><span>0{paletteIndex + 1}</span></div>
          <div className="fx-palette-grid">
            {fxPalettes.map((palette, index) => <button className={paletteIndex === index ? 'active' : ''} type="button" key={palette.name} onClick={() => setPaletteIndex(index)}><span className="fx-palette-dot" style={{ background: `linear-gradient(135deg,${palette.primary},${palette.secondary})` }} /><span>{palette.name}</span></button>)}
          </div>
          <p className="fx-control-note">{t('lab.note')}</p>
          <button className="fx-code-button" type="button" onClick={() => onOpenSource({ title: selected.name, file: selected.number > 100 ? 'advancedRenderers.ts' : 'renderers.ts', component: 'FxCanvas', effect: selected.family })}><Code2 size={14} />{t('lab.source')}</button>
        </div>
      </div>

      <div className="fx-browser">
        <div className="fx-browser-header">
          <div><span className="eyebrow">FIND YOUR NEXT SIGNATURE MOVE</span><h3>{filtered.length} {t('lab.results')}</h3></div>
          <label className="fx-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('lab.search')} /></label>
        </div>
        <div className="fx-filter-row">
          <div className="fx-filters">
            <button type="button" className={category === 'all' && !favoritesOnly ? 'active' : ''} onClick={() => { setCategory('all'); setFavoritesOnly(false); }}>{t('category.all')} <span>{fxCatalog.length}</span></button>
            {fxCategories.map((item) => <button type="button" className={category === item && !favoritesOnly ? 'active' : ''} key={item} onClick={() => { setCategory(item); setFavoritesOnly(false); }}>{localizedCategory(item, language)} <span>{fxCatalog.filter((effect) => effect.category === item).length}</span></button>)}
            <button type="button" className={favoritesOnly ? 'active' : ''} onClick={() => setFavoritesOnly((value) => !value)}><Heart size={11} /> {t('lab.favorites')} <span>{favorites.size}</span></button>
          </div>
          <span className="fx-result-count">{t('lab.showing')} {Math.min(visibleCount, filtered.length)} {t('lab.of')} {filtered.length}</span>
        </div>

        <div className="fx-grid">
          {filtered.slice(0, visibleCount).map((effect) => (
            <article className={`fx-card ${selected.id === effect.id ? 'active' : ''}`} key={effect.id}>
              <button className="fx-card-main" type="button" onClick={() => { setSelected(effect); stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>
                <div className="fx-card-visual"><FxCanvas effect={effect} palette={fxPalettes[paletteIndex]} speed={speed * 0.7} intensity={intensity} density={Math.min(density, 1)} playing={!paused} thumbnail /></div>
                <div className="fx-card-copy"><span>FX-{String(effect.number).padStart(3, '0')} {effect.sourceIdea ? '· SOURCE IDEA' : ''}</span><h4>{effect.name}</h4><p>{effect.family.replaceAll(/([A-Z])/g, ' $1')}</p></div>
              </button>
              <button className={`fx-favorite ${favorites.has(effect.id) ? 'active' : ''}`} type="button" aria-label={`${favorites.has(effect.id) ? 'Remove' : 'Add'} ${effect.name} ${favorites.has(effect.id) ? 'from' : 'to'} favorites`} onClick={() => toggleFavorite(effect.id)}><Heart size={14} fill={favorites.has(effect.id) ? 'currentColor' : 'none'} /></button>
            </article>
          ))}
          {filtered.length === 0 && <div className="fx-empty"><p>{t('lab.empty')}</p><button type="button" onClick={() => { setQuery(''); setCategory('all'); setFavoritesOnly(false); }}>{t('lab.clear')}</button></div>}
        </div>
        {visibleCount < filtered.length && <div className="fx-load-more"><button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>{t('lab.load')} <ChevronDown size={15} /></button><span>{filtered.length - visibleCount} REMAINING</span></div>}
      </div>
    </section>
  );
}
