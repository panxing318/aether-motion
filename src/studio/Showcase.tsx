import { useRef, useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Pause,
  Play,
  Maximize,
  Minimize,
  SlidersHorizontal,
} from 'lucide-react';
import { supportsScene } from '../art/gpu';
import { useI18n } from '../i18n';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useLabels } from './labels';
import { MotionScene } from './MotionScene';
import { projectFor, scenes } from './project';

export const number = (i: number) => String(i + 1).padStart(2, '0');
export const poster = (id: string) => import.meta.env.BASE_URL + 'art/' + id + '.jpg';

export function Showcase({
  id,
  select,
  saved,
  toggle,
}: {
  id: string;
  select: (id: string) => void;
  saved: boolean;
  toggle: () => void;
}) {
  const supported = supportsScene(id);
  const index = scenes.findIndex((s) => s.id === id);
  const scene = scenes[index],
    { t } = useI18n(),
    l = useLabels();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [play, setPlay] = useState<boolean | null>(null);
  const playing = play ?? !reduced;
  const [full, expand] = useState(false);
  const project = useMemo(() => projectFor(id), [id]);
  const track = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLInputElement>(null);
  const [at, setTime] = useState(0);
  const step = (d: number) => select(scenes[(index + d + scenes.length) % scenes.length].id);
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (e.key === 'Escape') expand(false);
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        pause();
      }
      if (e.key === 'f') expand((v) => !v);
    }
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  });
  useEffect(() => {
    setTime(0);
    const rail = track.current;
    if (rail) {
      const target = rail.children[index] as HTMLElement;
      rail.scrollTo({
        left: target.offsetLeft - (rail.clientWidth - target.clientWidth) / 2,
        behavior: reduced ? 'instant' : 'smooth',
      });
    }
  }, [index, reduced]);
  const tick = (v: number) => {
    if (!progress.current) return;
    progress.current.value = String(v);
    progress.current.style.setProperty('--time', (v / project.duration) * 100 + '%');
  };
  useEffect(() => tick(at), [at, project]);
  const pause = () => {
    setTime(Number(progress.current?.value || 0));
    setPlay(!playing);
  };
  return (
    <section className={'theater' + (full ? ' immersive' : '')}>
      <div className="stage">
        {supported ? (
          <MotionScene
            key={id}
            project={project}
            playing={playing}
            time={playing ? undefined : at}
            className="art"
            onTime={tick}
          />
        ) : (
          <>
            <img src={poster(id)} className="still" alt={scene.name} />
            <span className="warning">
              {l(
                'Still preview · WebGL 2 required',
                '静态预览 · 动画需要 WebGL 2',
                '静止画 · WebGL 2 が必要',
                'Vista estática · Requiere WebGL 2',
              )}
            </span>
          </>
        )}
        <div className="corners">
          <button title={l('Favorite', '收藏', '保存', 'Favorito')} aria-pressed={saved} onClick={toggle}>
            <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
          </button>
          <button title={full ? t('lab.exitFullscreen') : t('lab.fullscreen')} onClick={() => expand(!full)}>
            {full ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
        <div className="caption">
          <div key={id} className="title" aria-live="polite">
            <div className="meta">
              <b>{number(index)}</b>
              <span>/</span>
              {scenes.length}
              <i />
              {scene.kind}
            </div>
            <h1>{scene.name}</h1>
          </div>
          <div className="controls">
            <button title={t('lab.previous')} onClick={() => step(-1)}>
              <ArrowLeft size={19} />
            </button>
            <button disabled={!supported} title={playing ? t('lab.pause') : t('lab.resume')} onClick={pause}>
              {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}
            </button>
            <button title={t('lab.next')} onClick={() => step(1)}>
              <ArrowRight size={19} />
            </button>
            <a className="remix" href="#studio">
              <SlidersHorizontal size={17} />
              {l('Remix', '编辑动效', '編集する', 'Editar')}
            </a>
          </div>
        </div>
        <input
          disabled={!supported}
          ref={progress}
          type="range"
          className="seek"
          aria-label={l('Timeline', '时间轴', 'タイムライン', 'Tiempo')}
          min="0"
          max={project.duration}
          step=".01"
          defaultValue="0"
          onChange={(e) => {
            setPlay(false);
            setTime(+e.target.value);
          }}
        />
      </div>
      <div
        className="strip"
        ref={track}
        onWheel={(e) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY;
        }}
      >
        {scenes.map((s, i) => (
          <button key={s.id} aria-label={s.name} aria-pressed={i === index} onClick={() => select(s.id)}>
            <img loading="lazy" alt="" width="600" height="375" src={poster(s.id)} />
            <span>{number(i)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
