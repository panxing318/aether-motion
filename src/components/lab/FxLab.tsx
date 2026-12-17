import { ChevronDown, Heart, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { fxCatalog, fxCategories, fxPalettes, type FxCategory } from '../../fx/catalog';
import { localizedCategory, useI18n } from '../../i18n';
import type { Project } from '../../studio/project';
import { FxCanvas } from './FxCanvas';

const PAGE_SIZE = 24;
export function FxLab({ selected, open }: { selected: Project; open: (id: string) => void }) {
  const { language, t } = useI18n();
  const { palette: paletteIndex, speed, intensity, density } = selected;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FxCategory | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(window.localStorage.getItem('aether-fx-favorites') || '[]') as string[]);
    } catch {
      return new Set();
    }
  });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return fxCatalog.filter((effect) => {
      if (category !== 'all' && effect.category !== category) return false;
      if (favoritesOnly && !favorites.has(effect.id)) return false;
      return (
        !search ||
        `${effect.name} ${effect.description} ${effect.family} ${effect.category}`
          .toLowerCase()
          .includes(search)
      );
    });
  }, [query, category, favoritesOnly, favorites]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, category, favoritesOnly]);
  const toggleFavorite = (id: string) => {
    setFavorites((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      window.localStorage.setItem('aether-fx-favorites', JSON.stringify([...next]));
      return next;
    });
  };

  return (
    <section className="fx-lab" id="fx200">
      <span id="fx100" className="fx-legacy-anchor" aria-hidden="true" />
      <div className="fx-browser">
        <div className="fx-browser-header">
          <div>
            <span className="eyebrow">FX200 / 50 RENDERERS</span>
            <h3>
              {filtered.length} {t('lab.results')}
            </h3>
          </div>
          <label className="fx-search">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('lab.search')}
            />
          </label>
        </div>
        <div className="fx-filter-row">
          <div className="fx-filters">
            <button
              type="button"
              className={category === 'all' && !favoritesOnly ? 'active' : ''}
              onClick={() => {
                setCategory('all');
                setFavoritesOnly(false);
              }}
            >
              {t('category.all')} <span>{fxCatalog.length}</span>
            </button>
            {fxCategories.map((item) => (
              <button
                type="button"
                className={category === item && !favoritesOnly ? 'active' : ''}
                key={item}
                onClick={() => {
                  setCategory(item);
                  setFavoritesOnly(false);
                }}
              >
                {localizedCategory(item, language)}{' '}
                <span>{fxCatalog.filter((effect) => effect.category === item).length}</span>
              </button>
            ))}
            <button
              type="button"
              className={favoritesOnly ? 'active' : ''}
              onClick={() => setFavoritesOnly((value) => !value)}
            >
              <Heart size={11} /> {t('lab.favorites')} <span>{favorites.size}</span>
            </button>
          </div>
          <span className="fx-result-count">
            {t('lab.showing')} {Math.min(visibleCount, filtered.length)} {t('lab.of')} {filtered.length}
          </span>
        </div>

        <div className="fx-grid">
          {filtered.slice(0, visibleCount).map((effect) => (
            <article className={`fx-card ${selected.id === effect.id ? 'active' : ''}`} key={effect.id}>
              <button className="fx-card-main" type="button" onClick={() => open(effect.id)}>
                <div className="fx-card-visual">
                  <FxCanvas
                    effect={effect}
                    palette={fxPalettes[paletteIndex]}
                    speed={speed * 0.7}
                    intensity={intensity}
                    density={Math.min(density, 1)}
                    thumbnail
                  />
                </div>
                <div className="fx-card-copy">
                  <span>
                    FX-{String(effect.number).padStart(3, '0')} {effect.sourceIdea ? '· SOURCE IDEA' : ''}
                  </span>
                  <h4>{effect.name}</h4>
                  <p>{effect.family.replaceAll(/([A-Z])/g, ' $1')}</p>
                </div>
              </button>
              <button
                className={`fx-favorite ${favorites.has(effect.id) ? 'active' : ''}`}
                type="button"
                aria-label={`${favorites.has(effect.id) ? 'Remove' : 'Add'} ${effect.name} ${favorites.has(effect.id) ? 'from' : 'to'} favorites`}
                onClick={() => toggleFavorite(effect.id)}
              >
                <Heart size={14} fill={favorites.has(effect.id) ? 'currentColor' : 'none'} />
              </button>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className="fx-empty">
              <p>{t('lab.empty')}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                  setFavoritesOnly(false);
                }}
              >
                {t('lab.clear')}
              </button>
            </div>
          )}
        </div>
        {visibleCount < filtered.length && (
          <div className="fx-load-more">
            <button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>
              {t('lab.load')} <ChevronDown size={15} />
            </button>
            <span>{filtered.length - visibleCount} REMAINING</span>
          </div>
        )}
      </div>
    </section>
  );
}
