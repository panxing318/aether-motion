import { useEffect, useMemo, useRef, useState, memo } from 'react';
import {
  ArrowDownToLine,
  Check,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Code2,
  Copy,
  FlipHorizontal2,
  FolderOpen,
  Github,
  Link2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  X,
} from 'lucide-react';
import { useLabels } from '../studio/labels';
import { useMotionControl } from '../components/ui/MotionProvider';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { copyText } from '../components/ui/CopyButton';
import {
  restoreCover,
  coverHash,
  coverMarkdown,
  initialCover,
  renderCover,
  designs,
  pairings,
  palettes,
  rates,
  schemes,
  typefaces,
  limits,
  type Cover,
} from './core';
import { repoPath, importRepo } from './repository';
import './cover.css';

function save(svg: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'cover.svg';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

// Keep IDs and keyframes local to the preview. Only escaped text and built-in artwork enter the SVG.
function Preview({ svg, paused }: { svg: string; paused: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
    const drawing = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
    const style = document.createElement('style');
    style.textContent =
      'svg{display:block;width:100%;height:auto;overflow:hidden}:host([data-stop]) *{animation-play-state:paused!important}';
    root.replaceChildren(drawing, style);
  }, [svg]);
  return <div className="drawing" ref={host} data-stop={paused ? '' : undefined} />;
}
const Thumbnails = memo(function Thumbnails({
  active,
  onPick,
}: {
  active: string;
  onPick: (id: string) => void;
}) {
  const previews = useMemo(
    () =>
      designs.map(
        ({ id }) =>
          'data:image/svg+xml;charset=utf-8,' +
          encodeURIComponent(
            renderCover({ design: id, color: pairings[id] }, { artOnly: true, paused: true }),
          ),
      ),
    [],
  );
  return (
    <div className="patterns">
      {designs.map(({ id, name }, i) => (
        <button key={id} aria-pressed={id === active} onClick={() => onPick(id)}>
          <span>
            <img src={previews[i]} alt="" loading="lazy" />
            {id === active && (
              <i>
                <Check size={14} />
              </i>
            )}
          </span>
          {name}
        </button>
      ))}
    </div>
  );
});

export function CoverStudio({ p, update }: { p: Cover; update: (c: Cover) => void }) {
  const l = useLabels();
  const [localPlay, play] = useState<boolean | null>(null);
  const { paused, setPaused } = useMotionControl();
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const running = !paused && (localPlay ?? !reduced);
  const modal = useRef<HTMLDialogElement>(null);
  const [panel, show] = useState<'export' | 'import' | 'copy'>('export');
  const [pending, busy] = useState(false);
  const [failed, fail] = useState(false);
  const [repo, setRepo] = useState('');
  const [copied, mark] = useState('');
  const [manual, setManual] = useState('');
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const timer = setTimeout(() => mark(''), 1700);
    return () => clearTimeout(timer);
  }, [copied]);
  const current = designs.findIndex((d) => d.id === p.design);
  const svg = useMemo(() => renderCover(p), [p]);
  const preview = useMemo(() => renderCover(p, { forceMotion: true }), [p]);
  const patch = (edits: Partial<Cover>) => {
    mark('');
    update({ ...p, ...edits });
  };
  const shuffle = () =>
    patch({
      design: designs[(current + 1 + Math.floor(Math.random() * (designs.length - 1))) % designs.length].id,
      color: palettes[Math.floor(Math.random() * palettes.length)],
    });
  const pick = (design: string) => patch({ design, color: pairings[design] });
  const next = (n: number) => pick(designs[(current + n + designs.length) % designs.length].id);
  const dialog = (kind: typeof panel) => {
    fail(false);
    show(kind);
    if (!modal.current?.open) modal.current?.showModal();
  };
  const copiedText = l('Copied', '已复制', 'コピー済み', 'Copiado');
  const copy = (key: string, label: string, code: string, icon = <Copy size={16} />) => (
    <button
      data-copy={key}
      onClick={async () => {
        try {
          await copyText(code);
          mark(key);
        } catch {
          setManual(code);
          dialog('copy');
        }
      }}
    >
      {copied === key ? (
        <>
          <Check size={16} />
          {copiedText}
        </>
      ) : (
        <>
          {icon}
          {label}
        </>
      )}
    </button>
  );
  const heading = l('README cover maker', 'README 动态封面', 'README カバー作成', 'Portadas para README');
  const file = useRef<HTMLInputElement>(null);
  const [badFile, reject] = useState(false);
  const openLabel = l('Open SVG', '打开 SVG', 'SVG を開く', 'Abrir SVG');
  async function openFile(f?: File) {
    if (!f) return;
    try {
      const saved = f.size <= 512000 && restoreCover(await f.text());
      if (!saved) {
        reject(true);
        return;
      }
      reject(false);
      patch(saved);
    } catch {
      reject(true);
    }
  }
  const importLabel = l('Import repo', '导入仓库', 'リポジトリ', 'Importar repo');
  const shuffleLabel = l('Shuffle', '随机组合', 'シャッフル', 'Mezclar');
  const share = l('Share', '分享', '共有', 'Compartir');
  const exportLabel = l('Download SVG', '下载 SVG', 'SVG を保存', 'Descargar SVG');
  const markdown = l('Copy Markdown', '复制 Markdown', 'Markdown をコピー', 'Copiar Markdown');
  const reset = l('Reset', '重置', 'リセット', 'Restablecer');
  const flip = l('Flip layout', '左右翻转', '左右反転', 'Invertir');
  const fieldNames = {
    title: l('Title', '标题', 'タイトル', 'Título'),
    subtitle: l('Subtitle', '副标题', 'サブタイトル', 'Subtítulo'),
    label: l('Eyebrow', '眉题', 'ラベル', 'Etiqueta'),
  };
  const github = async () => {
    if (!repoPath(repo)) {
      fail(true);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    busy(true);
    fail(false);
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const text = await importRepo(repo, controller.signal);
      if (request.current === controller) {
        patch(text);
        modal.current?.close();
      }
    } catch {
      if (request.current === controller) fail(true);
    } finally {
      clearTimeout(timer);
      if (request.current === controller) busy(false);
    }
  };
  return (
    <section className="maker">
      <div className="maker-bar">
        <h1>{heading}</h1>
        <div className="maker-actions">
          <button title={shuffleLabel} aria-label={shuffleLabel} onClick={shuffle}>
            <Shuffle size={16} />
            <span>{shuffleLabel}</span>
          </button>
          {copy(
            'share',
            share,
            (location.protocol === 'file:'
              ? 'https://panxing318.github.io/aether-motion/'
              : location.href.split('#')[0]) + coverHash(p),
            <Link2 size={17} />,
          )}
          <button
            className="save-cover"
            onClick={() => {
              save(svg);
              dialog('export');
            }}
          >
            <ArrowDownToLine size={17} />
            {exportLabel}
          </button>
        </div>
      </div>
      <div className="cover-grid">
        <div
          className="cover-stage"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void openFile(e.dataTransfer.files[0]);
          }}
        >
          <Preview svg={preview} paused={!running} />
          <div className="cover-controls">
            <button
              disabled={!p.speed}
              aria-label={
                running ? l('Pause', '暂停', '一時停止', 'Pausar') : l('Play', '播放', '再生', 'Reproducir')
              }
              onClick={() => {
                play(!running);
                setPaused(false);
              }}
            >
              {running && p.speed ? (
                <Pause size={14} fill="currentColor" />
              ) : (
                <Play size={14} fill="currentColor" />
              )}
            </button>
            <strong>{designs[current].name}</strong>
            <small>
              1200 × 400 <span> · {(new Blob([svg]).size / 1024).toFixed(1)} KB</span>
            </small>
            <input
              type="file"
              ref={file}
              hidden
              accept="image/svg+xml,.svg"
              onChange={(e) => {
                void openFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              className="open-file"
              aria-label={openLabel}
              title={openLabel}
              onClick={() => file.current?.click()}
            >
              <FolderOpen size={16} />
              <span>{openLabel}</span>
            </button>
            <button
              title={flip}
              aria-label={flip}
              aria-pressed={p.flip}
              onClick={() => patch({ flip: !p.flip })}
            >
              <FlipHorizontal2 size={17} />
            </button>
            <button aria-label={l('Previous design', '上一款', '前へ', 'Anterior')} onClick={() => next(-1)}>
              <ChevronLeft size={18} />
            </button>
            <button aria-label={l('Next design', '下一款', '次へ', 'Siguiente')} onClick={() => next(1)}>
              <ChevronRight size={18} />
            </button>
          </div>
          {badFile && (
            <button className="file-error" onClick={() => reject(false)}>
              <span role="alert">
                {l(
                  'Open a cover.svg exported by Aether Motion.',
                  '请选择由 Aether Motion 导出的 SVG 封面。',
                  'Aether Motion の SVG を選択してください。',
                  'Elige un SVG de Aether Motion.',
                )}
              </span>
              <X size={14} />
            </button>
          )}
        </div>
        <aside className="cover-inspector">
          <div className="group-title">
            <h2>{l('Content', '封面文字', 'テキスト', 'Contenido')}</h2>
            <button className="import-btn" onClick={() => dialog('import')}>
              <Github size={15} />
              {importLabel}
            </button>
          </div>
          {(['title', 'subtitle', 'label'] as const).map((field) => (
            <label className="cover-field" key={field}>
              {fieldNames[field]}
              <input
                name={field}
                value={p[field]}
                placeholder={fieldNames[field]}
                onChange={(e) =>
                  patch({ [field]: Array.from(e.target.value).slice(0, limits[field]).join('') })
                }
              />
            </label>
          ))}
          <div className="group-title">
            <h2>{l('Style', '样式', 'スタイル', 'Estilo')}</h2>
            <button
              title={reset}
              aria-label={reset}
              onClick={() => patch({ ...initialCover, title: p.title, subtitle: p.subtitle, label: p.label })}
            >
              <RotateCcw size={15} />
            </button>
          </div>
          <div className="cover-swatches">
            {palettes.map((k) => {
              const [base, , a, b, c] = schemes[k];
              return (
                <button
                  key={k}
                  title={k}
                  aria-label={k}
                  aria-pressed={k === p.color}
                  onClick={() => patch({ color: k })}
                  style={{
                    background:
                      'linear-gradient(130deg,' + base + ' 5%,' + b + ' 44%,' + a + ' 70%,' + c + ')',
                  }}
                />
              );
            })}
          </div>
          <div className="cover-options">
            <label>
              {l('Typeface', '字体', '書体', 'Fuente')}
              <select value={p.font} onChange={(e) => patch({ font: e.target.value as Cover['font'] })}>
                {typefaces.map((f, i) => (
                  <option key={f} value={f}>
                    {
                      [
                        l('Sans', '无衬线', 'ゴシック', 'Sans'),
                        l('Serif', '衬线', '明朝', 'Serif'),
                        l('Mono', '等宽', '等幅', 'Mono'),
                      ][i]
                    }
                  </option>
                ))}
              </select>
            </label>
            <label>
              {l('Motion', '动画', '速度', 'Velocidad')}
              <select value={p.speed} onChange={(e) => patch({ speed: Number(e.target.value) })}>
                {rates.map((r) => (
                  <option key={r} value={r}>
                    {r ? r + '×' : l('Static', '静态', '静止', 'Estática')}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="cover-code">
            {copy('markdown', markdown, coverMarkdown(p), <Clipboard size={15} />)}
            {copy('svg', l('Copy SVG', '复制 SVG', 'SVG コピー', 'Copiar SVG'), svg, <Code2 size={16} />)}
          </div>
        </aside>
        <div className="cover-shelf">
          <div className="group-title">
            <h2>
              {l('Designs', '选择设计', 'デザイン', 'Diseños')} <small>{designs.length}</small>
            </h2>
            <span>
              {l(
                'Your text stays when you switch designs',
                '切换设计时保留文字',
                'テキストは維持されます',
                'Conserva el texto',
              )}
            </span>
          </div>
          <Thumbnails active={p.design} onPick={pick} />
        </div>
      </div>
      <dialog
        ref={modal}
        className="maker-modal"
        aria-labelledby="dialog-heading"
        onClose={() => {
          request.current?.abort();
          request.current = null;
          busy(false);
        }}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <div>
          <button
            className="close-cover"
            aria-label={l('Close', '关闭', '閉じる', 'Cerrar')}
            onClick={() => modal.current?.close()}
          >
            <X size={18} />
          </button>
          {panel === 'import' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void github();
              }}
            >
              <h2 id="dialog-heading">{importLabel}</h2>
              <p>
                {l(
                  'Load the name, description and language of a public repository from GitHub. This replaces your cover text.',
                  '从 GitHub 读取公开仓库的名称、简介和编程语言，替换当前封面文字。',
                  '公開リポジトリの情報でテキストを置き換えます。',
                  'Usa los datos de un repositorio público de GitHub para sustituir el texto.',
                )}
              </p>
              <input
                aria-label="GitHub"
                required
                autoComplete="off"
                placeholder="owner/repository"
                value={repo}
                onChange={(e) => {
                  setRepo(e.target.value);
                  fail(false);
                }}
                disabled={pending}
              />
              {failed && (
                <p role="alert">
                  {l(
                    'Could not load that public repo. Check the URL or enter your text manually.',
                    '无法获取这个公开仓库，请检查链接或手动填写文字。',
                    '取得できません。URL を確認するか手動で入力してください。',
                    'Comprueba la URL o introduce el texto manualmente.',
                  )}
                </p>
              )}
              <button className="save-cover" disabled={pending}>
                {pending ? '…' : importLabel}
              </button>
            </form>
          ) : panel === 'export' ? (
            <>
              <h2 id="dialog-heading">
                {l('Add it to your README', '添加到 README', 'README に追加', 'Añádela a tu README')}
              </h2>
              <p>
                {l(
                  'Commit cover.svg next to README.md. Paste this line into your README.',
                  '把 cover.svg 放在 README.md 同一目录，提交到仓库，再把下面这行粘贴到 README。',
                  'cover.svg を README.md と同じ場所に保存し、以下を貼り付けます。',
                  'Guarda cover.svg junto a README.md y pega esta línea en tu README.',
                )}
              </p>
              <code>{coverMarkdown(p)}</code>
              {copy('export', markdown, coverMarkdown(p))}
            </>
          ) : (
            <>
              <h2 id="dialog-heading">
                {l('Copy manually', '手动复制', '手動コピー', 'Copiar manualmente')}
              </h2>
              <textarea value={manual} onFocus={(e) => e.target.select()} readOnly />
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
