import { CoverStudio } from './covers/CoverStudio';
import { initialCover, readCover } from './covers/core';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, SlidersHorizontal, ArrowUpRight, Globe2, Github, Heart } from 'lucide-react';
import { MotionProvider } from './components/ui/MotionProvider';
import { CodeDialog } from './components/ui/CodeDialog';
import { languages, useI18n } from './i18n';
import { Studio } from './studio/Studio';
import { Showcase, poster, number } from './studio/Showcase';
import { useCategories, useLabels } from './studio/labels';
import { projectFor, decodeProject, scenes, type Project } from './studio/project';
import { MotionScene } from './studio/MotionScene';
import { useMediaQuery } from './hooks/useMediaQuery';
import { supportsScene } from './art/gpu';

function route() {
  const hash = location.hash.split('?')[0];
  if (hash === '#studio') return 'studio';
  if (['#collection', '#fx200', '#fx100', '#effects'].includes(hash)) return 'collection';
  return hash === '#showcase' ? 'showcase' : 'covers';
}

export default function App() {
  const { language, setLanguage, t } = useI18n(),
    l = useLabels();
  const [page, setPage] = useState(route);
  const [cover, setCover] = useState(() => readCover(location.hash) ?? initialCover);
  const [id, setId] = useState(() => decodeProject(location.hash)?.id ?? scenes[0].id);
  const [edits, save] = useState<Record<string, Project>>({});
  const [preview, hover] = useState('');
  const motionHover = useMediaQuery('(hover:hover) and (prefers-reduced-motion:no-preference)');
  const [invalid, flag] = useState(false);
  const [source, inspect] = useState('');
  const [query, search] = useState('');
  const [category, choose] = useState('');
  const groups = useCategories();
  const searchLabel = l('Search works', '搜索作品', '作品を検索', 'Buscar obras');
  const all = l('All', '全部', 'すべて', 'Todo');
  const [onlySaved, filter] = useState(false);
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('aether-collection') || '[]');
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  });
  const toggle = (key: string) => {
    const next = saved.includes(key) ? saved.filter((s) => s !== key) : [...saved, key];
    setSaved(next);
    try {
      localStorage.setItem('aether-collection', JSON.stringify(next));
    } catch {
      /* private mode */
    }
  };
  const select = (key: string) => setId(key);
  const update = (p: Project) => save((current) => ({ ...current, [p.id]: p }));
  const open = (key: string) => {
    select(key);
    location.hash = 'showcase';
  };
  const current = edits[id] ?? projectFor(id);
  const nav = [
    ['covers', l('Covers', '封面', 'カバー', 'Portadas')],
    ['showcase', l('Showcase', '放映厅', 'ショーケース', 'Galería')],
    ['collection', l('Collection', '作品集', 'コレクション', 'Colección')],
    ['studio', l('Studio', '工作台', 'スタジオ', 'Estudio')],
  ];
  useEffect(() => {
    const visit = () => {
      const shared = decodeProject(location.hash);
      const draft = readCover(location.hash);
      if (draft) setCover(draft);
      flag(!shared && location.hash.startsWith('#studio?'));
      if (shared) {
        select(shared.id);
        update(shared);
      } else if (location.hash.startsWith('#studio?')) setPage('collection');
      if (!location.hash.startsWith('#studio?') || shared) setPage(route());
      inspect('');
      hover('');
      window.scrollTo(0, 0);
    };
    visit();
    window.addEventListener('hashchange', visit);
    return () => window.removeEventListener('hashchange', visit);
  }, []);
  const groupFor = (kind: string) => groups.find((g) => g.kinds.includes(kind))!;
  const results = scenes.filter(
    (s) =>
      (!onlySaved || saved.includes(s.id)) &&
      (!category || groupFor(s.kind).kinds[0] === category) &&
      [s.id, s.name, s.note, s.kind, groupFor(s.kind).name]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const active = scenes.find((s) => s.id === id)!;
  return (
    <MotionProvider>
      <header className="mast">
        <a href="#covers" className="brand">
          <img width="36" height="36" src={import.meta.env.BASE_URL + 'favicon.svg'} alt="" />
          Aether Motion
        </a>
        <nav>
          {nav.map(([key, label]) => (
            <a key={key} href={'#' + key} aria-current={key === page ? 'page' : undefined}>
              {label}
              {key === 'collection' && <sup>{scenes.length}</sup>}
              {key === page && (
                <motion.i layoutId="underline" transition={{ type: 'spring', stiffness: 450, damping: 36 }} />
              )}
            </a>
          ))}
        </nav>
        <div className="tools">
          <label>
            <Globe2 size={16} />
            <select
              aria-label={t('language')}
              value={language}
              onChange={(e) => setLanguage(e.target.value as typeof language)}
            >
              {languages.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <a href="https://github.com/panxing318/aether-motion" target="_blank" rel="noreferrer">
            <Github size={17} /> GitHub
            <ArrowUpRight size={14} />
          </a>
        </div>
      </header>
      <main>
        {page === 'covers' && <CoverStudio p={cover} update={setCover} />}
        {page === 'showcase' && (
          <Showcase id={id} select={select} saved={saved.includes(id)} toggle={() => toggle(id)} />
        )}
        {page === 'collection' && (
          <section className="collection">
            <div className="studio-title">
              <h2>
                {nav[2][1]} <small aria-live="polite">{results.length}</small>
              </h2>
              <label className="find">
                <Search size={17} />
                <input
                  type="search"
                  placeholder={searchLabel}
                  aria-label={searchLabel}
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <button aria-pressed={onlySaved} onClick={() => filter(!onlySaved)}>
                <Heart size={16} fill={onlySaved ? 'currentColor' : 'none'} />
                {l('Saved', '收藏', '保存済み', 'Favoritos')} {saved.length}
              </button>
            </div>
            {invalid && (
              <p className="notice">
                {l(
                  'This project link is invalid or retired. Choose another work.',
                  '这个项目链接已失效或对应作品已下架。请从下方选择其他作品。',
                  'この作品は利用できません。別の作品を選んでください。',
                  'Este enlace ya no está disponible. Elige otra obra.',
                )}
              </p>
            )}
            <div className="categories">
              {[{ name: all, kinds: [''] }, ...groups].map((g) => (
                <button
                  key={g.name}
                  onClick={() => choose(g.kinds[0])}
                  aria-pressed={category === g.kinds[0]}
                >
                  {g.name}
                  <small>
                    {g.kinds[0] ? scenes.filter((s) => g.kinds.includes(s.kind)).length : scenes.length}
                  </small>
                </button>
              ))}
            </div>
            <div className="grid">
              {scenes.map((s, i) =>
                !results.includes(s) ? null : (
                  <article key={s.id}>
                    <button
                      className="tile"
                      onPointerEnter={() => hover(s.id)}
                      onPointerLeave={() => hover('')}
                      onFocus={() => hover(s.id)}
                      onBlur={() => hover('')}
                      onClick={() => open(s.id)}
                    >
                      <div className="thumb">
                        <img loading="lazy" width="600" height="375" src={poster(s.id)} alt="" />
                        {motionHover && preview === s.id && supportsScene(s.id) && (
                          <MotionScene project={projectFor(s.id)} />
                        )}
                      </div>
                      <span>
                        <small>{number(i)}</small>
                        {s.name}
                      </span>
                    </button>
                    <button
                      className="edit-tile"
                      aria-label={nav[3][1] + ' ' + s.name}
                      onClick={() => {
                        select(s.id);
                        location.hash = 'studio';
                      }}
                    >
                      <SlidersHorizontal size={16} />
                    </button>
                    <button
                      className="save"
                      aria-label={s.name + ' ' + l('favorite', '收藏', '保存', 'favorito')}
                      aria-pressed={saved.includes(s.id)}
                      onClick={() => toggle(s.id)}
                    >
                      <Heart size={18} fill={saved.includes(s.id) ? 'currentColor' : 'none'} />
                    </button>
                  </article>
                ),
              )}
            </div>
            {!results.length && (
              <button
                className="empty"
                onClick={() => {
                  search('');
                  choose('');
                  filter(false);
                }}
              >
                {l(
                  'No matches · Reset filters',
                  '没有匹配的作品 · 清除筛选',
                  '結果なし · リセット',
                  'Sin resultados · Restablecer',
                )}{' '}
                ↗
              </button>
            )}
          </section>
        )}
        {page === 'studio' && (
          <Studio
            project={current}
            update={update}
            source={async () => inspect((await import('./studio/source')).sceneCode(id))}
            select={select}
          />
        )}
      </main>
      <CodeDialog open={!!source} title={active.name} code={source} onClose={() => inspect('')} />
    </MotionProvider>
  );
}
