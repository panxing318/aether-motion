import { embedCode } from './snippet';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Shuffle,
  Pause,
  Play,
  RotateCcw,
  Expand,
  Code2,
  Download,
  Minimize,
} from 'lucide-react';
import { supportsScene } from '../art/gpu';
import { fxPalettes } from '../art/palettes';
import { useI18n } from '../i18n';
import { CopyButton } from '../components/ui/CopyButton';
import { useMotionControl } from '../components/ui/MotionProvider';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { MotionScene } from './MotionScene';
import {
  projectFor,
  scenes,
  easings,
  formats,
  prompt,
  encodeProject,
  snippet,
  type Project,
} from './project';
import { renderFile, download, type Output } from './export';
import { useLabels, useCategories } from './labels';

export function Studio({
  project: p,
  update,
  source,
  select,
}: {
  project: Project;
  update: (next: Project) => void;
  source: () => void;
  select: (id: string) => void;
}) {
  const { t } = useI18n(),
    l = useLabels();
  const { paused, setPaused } = useMotionControl();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [local, setLocal] = useState<boolean | null>(null);
  const [time, seek] = useState(0);
  const [busy, report] = useState<number | null>(null);
  const [error, fail] = useState(false);
  const [full, expand] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const groups = useCategories();
  const index = scenes.findIndex((s) => s.id === p.id);

  const supported = supportsScene(p.id);
  const playing = supported && (local ?? !reduced) && !paused;
  const active = playing && busy === null;
  const patch = (changes: Partial<Project>) => update({ ...p, ...changes });
  const toggle = () => {
    setLocal(!playing);
    setPaused(false);
  };
  const move = (d: number) => select(scenes[(index + d + scenes.length) % scenes.length].id);
  const url = location.href.split('#')[0] + encodeProject(p);
  useEffect(() => {
    seek(0);
  }, [p.id]);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    const stop = () => {
      if (document.hidden && controller.current) {
        controller.current.abort();
        fail(true);
      }
    };
    document.addEventListener('visibilitychange', stop);
    return () => document.removeEventListener('visibilitychange', stop);
  }, []);
  async function save(kind: Output) {
    const control = new AbortController();
    controller.current = control;
    fail(false);
    report(0);
    try {
      const blob = await renderFile(p, kind, time, control.signal, report);
      if (!control.signal.aborted) download(blob, 'aether-' + p.id);
    } catch {
      if (!control.signal.aborted) fail(true);
    } finally {
      report(null);
      controller.current = null;
    }
  }
  const range = (
    key: 'speed' | 'intensity' | 'density' | 'duration' | 'size' | 'x' | 'y',
    label: string,
    min: number,
    max: number,
    step = 0.1,
  ) => (
    <label className="tune">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={p[key]}
        onChange={(e) => patch({ [key]: Number(e.target.value) })}
      />
      <output>
        {key === 'duration'
          ? p[key] + 's'
          : max === 1 || key === 'size'
            ? Math.round(p[key] * 100) + '%'
            : p[key].toFixed(1) + '×'}
      </output>
    </label>
  );
  const video = typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
  return (
    <section className="studio" id="studio">
      <div className="studio-title">
        <h2>{l('Motion studio', '动效工作台', 'モーションスタジオ', 'Estudio de movimiento')}</h2>
        <a href="#collection">{l('Collection', '作品集', '一覧を見る', 'Colección')} ↗</a>
      </div>
      <div className="workspace">
        <div className="deck">
          <div
            className={'monitor' + (full ? ' immersive' : '')}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Escape') expand(false);
              if (e.target !== e.currentTarget) return;
              if (e.key === 'ArrowRight') move(1);
              if (e.key === 'ArrowLeft') move(-1);
              if (e.key === 'f') expand(!full);
              if (e.key === ' ') {
                e.preventDefault();
                toggle();
              }
            }}
          >
            <div className="screen" data-format={p.format}>
              {supported ? (
                <MotionScene
                  project={p}
                  playing={active}
                  time={active ? undefined : Math.min(time, p.duration)}
                  onTime={seek}
                  interactive={!p.text && active}
                  onMove={p.text ? (x, y) => patch({ x, y }) : undefined}
                />
              ) : (
                <div className="notice">
                  {l(
                    'WebGL 2 required. Choose a Canvas scene such as Type Orbit.',
                    '这件作品需要 WebGL 2。可切换到 Type Orbit 等画布作品。',
                    'WebGL 2 が必要です。Type Orbit を選択してください。',
                    'Requiere WebGL 2. Prueba Type Orbit.',
                  )}
                </div>
              )}
            </div>
            <div className="timeline">
              <button
                disabled={!supported}
                aria-label={playing ? t('lab.pause') : t('lab.resume')}
                onClick={toggle}
              >
                {playing ? <Pause size={17} /> : <Play size={17} />}
              </button>
              <output>{Math.min(time, p.duration).toFixed(2)}s</output>
              <input
                aria-label={l('Timeline', '时间轴', 'タイムライン', 'Tiempo')}
                type="range"
                min={0}
                max={p.duration}
                step=".01"
                value={Math.min(time, p.duration)}
                onChange={(e) => {
                  setLocal(false);
                  seek(+e.target.value);
                }}
              />
              <output>{p.duration}.00s</output>
              <button aria-label={t('lab.previous')} onClick={() => move(-1)}>
                <ArrowLeft size={17} />
              </button>
              <button aria-label={t('lab.next')} onClick={() => move(1)}>
                <ArrowRight size={17} />
              </button>
              <button
                aria-label={t('lab.random')}
                onClick={() => move(1 + Math.floor(Math.random() * (scenes.length - 1)))}
              >
                <Shuffle size={16} />
              </button>
              <button
                aria-label={full ? t('lab.exitFullscreen') : t('lab.fullscreen')}
                onClick={() => expand(!full)}
              >
                {full ? <Minimize size={16} /> : <Expand size={16} />}
              </button>
            </div>
          </div>
          <div className="file-row">
            {busy !== null ? (
              <button onClick={() => controller.current?.abort()}>
                {l('Cancel', '取消', 'キャンセル', 'Cancelar')} · {busy}%
              </button>
            ) : (
              (['HTML', 'GIF', 'PNG', ...(video ? ['Video'] : [])] as Output[]).map((kind) => (
                <button disabled={!supported} key={kind} onClick={() => void save(kind)}>
                  <Download size={15} />
                  {kind === 'Video' ? l('Video', '视频', '動画', 'Vídeo') : kind}
                </button>
              ))
            )}
            <CopyButton
              label={l('Share link', '复制链接', 'リンクをコピー', 'Copiar enlace')}
              copiedLabel={t('lab.copied')}
              text={url}
            />
          </div>
          {error && (
            <p role="alert">
              {l(
                'Export failed. Try another format.',
                '导出失败，请尝试其他格式。',
                '別の形式をお試しください。',
                'Prueba otro formato.',
              )}
            </p>
          )}
          <div className="file-row">
            <CopyButton
              text={embedCode(p)}
              label={l('Copy embed', '复制网页嵌入代码', '埋め込みをコピー', 'Copiar HTML')}
              copiedLabel={t('lab.copied')}
            />
            <CopyButton text={snippet(p)} label={t('lab.copy')} copiedLabel={t('lab.copied')} />
            <CopyButton
              text={prompt(p)}
              label={l('Copy AI prompt', '复制 AI 提示词', 'プロンプトをコピー', 'Copiar prompt')}
              copiedLabel={t('lab.copied')}
            />
            <button onClick={source}>
              <Code2 size={15} />
              {t('lab.source')}
            </button>
          </div>
        </div>
        <div className="inspector">
          <div className="selector">
            <select
              aria-label={l('Scene', '场景', 'シーン', 'Escena')}
              value={p.id}
              onChange={(e) => select(e.target.value)}
            >
              {groups.map((g) => (
                <optgroup key={g.name} label={g.name}>
                  {scenes
                    .filter((s) => g.kinds.includes(s.kind))
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
            <button
              title={l('Reset', '重置', 'リセット', 'Restablecer')}
              onClick={() => {
                update(projectFor(p.id));
                setLocal(false);
                seek(0);
              }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          <div className="selector">
            <select
              aria-label={l('Aspect ratio', '画幅', '比率', 'Formato')}
              value={p.format}
              onChange={(e) => patch({ format: +e.target.value })}
            >
              {formats.map((a, i) => (
                <option key={a} value={i}>
                  {a}
                </option>
              ))}
            </select>
            <select
              aria-label={l('Easing', '缓动', 'イージング', 'Curva')}
              value={p.ease}
              onChange={(e) => patch({ ease: +e.target.value })}
            >
              {easings.map((a, i) => (
                <option key={a} value={i}>
                  {
                    [
                      l('Linear', '线性', 'リニア', 'Lineal'),
                      l('Ease out', '减速', '減速', 'Desacelerar'),
                      l('Ease in-out', '加速再减速', '加減速', 'Acelerar y frenar'),
                    ][i]
                  }
                </option>
              ))}
            </select>
          </div>
          {range('duration', l('Duration', '时长', '長さ', 'Duración'), 1, 12, 1)}
          {range('speed', t('lab.speed'), 0.2, 2)}
          {range(
            'intensity',
            p.id === 'prism-fold'
              ? l('Bend', '弯曲', '曲げ', 'Curva')
              : p.id === 'eclipse'
                ? l('Flare', '耀斑', 'フレア', 'Destello')
                : p.id === 'echo-array'
                  ? l('Height', '高度', '高さ', 'Altura')
                  : t('lab.intensity'),
            0.3,
            1.8,
          )}
          {range(
            'density',
            p.id === 'prism-fold'
              ? l('Pleats', '褶皱', 'ひだ', 'Pliegues')
              : p.id === 'golden-hour'
                ? l('Twist', '扭转', 'ねじれ', 'Giro')
                : t('lab.density'),
            0.4,
            1.6,
          )}
          <div className="swatches">
            {fxPalettes.map((a, i) => (
              <button
                key={a.id}
                title={a.name}
                aria-pressed={p.palette === i}
                onClick={() => patch({ palette: i })}
                style={{ background: 'linear-gradient(120deg,' + a.primary + ',' + a.secondary + ')' }}
              />
            ))}
          </div>
          {p.id === 'pulse-count' && (
            <label>
              {l('Target', '目标值', '目標値', 'Objetivo')}
              <input
                type="number"
                min={0}
                max={99999999}
                value={p.target}
                onChange={(e) =>
                  patch({ target: Math.min(99999999, Math.max(0, Math.round(+e.target.value))) })
                }
              />
            </label>
          )}
          {scenes[index].kind === 'Typography' && p.id !== 'pulse-count' && (
            <label>
              {l('Artwork text', '作品文字', '作品の文字', 'Texto de la obra')}
              <input
                aria-label={l('Artwork text', '作品文字', '作品の文字', 'Texto de la obra')}
                maxLength={32}
                value={p.word}
                placeholder={scenes[index].name}
                onChange={(e) => patch({ word: e.target.value })}
              />
            </label>
          )}
          <input
            type="text"
            aria-label={l('Caption', '文字', 'テキスト', 'Texto')}
            value={p.text}
            maxLength={60}
            placeholder={l(
              'Add text, then drag on canvas',
              '输入文字后在画布上拖动',
              '文字を入力してドラッグ',
              'Añade texto y arrastra',
            )}
            onChange={(e) => patch({ text: e.target.value })}
          />
          {p.text && (
            <>
              {range('size', l('Size', '字号', 'サイズ', 'Tamaño'), 0.04, 0.4, 0.01)}
              {range('x', 'X', 0, 1, 0.01)}
              {range('y', 'Y', 0, 1, 0.01)}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
