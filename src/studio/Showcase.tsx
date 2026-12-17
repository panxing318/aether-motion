import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  Pause,
  Play,
  Maximize,
  Minimize,
} from 'lucide-react';
import { useState } from 'react';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useI18n } from '../i18n';
import { useMotionControl } from '../components/ui/MotionProvider';
import { MotionScene } from './MotionScene';
import { featured, projectFor } from './project';
import { useLabels } from './labels';

const reel = featured.map((s) => ({ ...projectFor(s.id), format: 1, duration: 12 }));
export function Showcase({ open }: { open: (id: string) => void }) {
  const l = useLabels(),
    { t } = useI18n();
  const [index, select] = useState(0);
  const [expanded, expand] = useState(false);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const { paused, setPaused } = useMotionControl();
  const [play, setPlay] = useState<boolean | null>(null);
  const active = (play ?? !reduced) && !paused;
  const step = (d: number) => select((index + d + reel.length) % reel.length);
  return (
    <section
      className={'showcase' + (expanded ? ' immersive' : '')}
      id="top"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') expand(false);
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      <div className="sculpture">
        <MotionScene project={reel[index]} playing={active} />
      </div>
      <div className="intro">
        <div className="overline">
          <i />
          {l(
            'Open-source motion toolkit',
            '开源动效工具箱',
            'オープンソースのモーションツール',
            'Herramientas de código abierto',
          )}
        </div>
        <h1>
          Aether
          <br /> Motion<span>.</span>
        </h1>
        <p>
          {l(
            '200 live effects and a browser-based studio. Customize motion, export GIFs, or copy React code.',
            '200 款实时特效，一个浏览器动效工作台。自由调参，导出 GIF，或复制 React 代码。',
            '200 種類のエフェクトをブラウザで編集。GIF の書き出しも React コードのコピーも自在に。',
            '200 efectos en vivo. Personaliza, exporta GIF o copia código React desde tu navegador.',
          )}
        </p>
        <div className="entry">
          <button onClick={() => open(reel[index].id)}>
            {l('Open studio', '打开工作台', 'スタジオを開く', 'Abrir estudio')}
            <ArrowUpRight size={19} />
          </button>
          <a href="#fx200">
            <LayoutGrid size={16} />
            {l('Explore effects', '浏览特效', 'エフェクト一覧', 'Ver efectos')}
          </a>
        </div>
      </div>
      <div className="reel">
        <div className="transport">
          <button
            aria-label={active ? t('lab.pause') : t('lab.resume')}
            onClick={() => {
              setPlay(!active);
              setPaused(false);
            }}
          >
            {active ? <Pause fill="currentColor" size={15} /> : <Play fill="currentColor" size={15} />}
          </button>
          <div aria-live="polite">
            <small>
              0{index + 1} <span>/ 06</span>
            </small>
            <strong>{featured[index].name}</strong>
          </div>
        </div>
        <div className="frames">
          {reel.map((p, i) => (
            <button
              key={p.id}
              title={featured[i].name}
              aria-label={featured[i].name}
              aria-pressed={i === index}
              onClick={() => select(i)}
            >
              <MotionScene project={p} playing={false} interactive={false} time={i === 4 ? 9 : 1} />
            </button>
          ))}
        </div>
        <div className="stepper">
          <button aria-label={t('lab.previous')} onClick={() => step(-1)}>
            <ArrowLeft size={18} />
          </button>
          <button aria-label={t('lab.next')} onClick={() => step(1)}>
            <ArrowRight size={18} />
          </button>
          <button
            aria-label={expanded ? t('lab.exitFullscreen') : t('lab.fullscreen')}
            onClick={() => expand(!expanded)}
          >
            {expanded ? <Minimize size={17} /> : <Maximize size={17} />}
          </button>
        </div>
      </div>
    </section>
  );
}
