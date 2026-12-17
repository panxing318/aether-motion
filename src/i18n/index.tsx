import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { FxCategory, FxDefinition } from '../fx/catalog';

export const languages = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'zh', label: '中文', name: '简体中文' },
  { id: 'ja', label: '日本語', name: '日本語' },
  { id: 'es', label: 'ES', name: 'Español' },
] as const;
export type Language = (typeof languages)[number]['id'];

const en = {
  'nav.core': 'Core', 'nav.aurora': 'Aurora', 'nav.particles': 'Particles', 'nav.lab': 'FX200 Lab', 'nav.license': 'Principles',
  'motion.off': 'Motion off', 'motion.on': 'Motion on', 'language': 'Language',
  'hero.version': 'V0.3.0 — FX200', 'hero.titleA': "Don't describe it.", 'hero.titleB': 'Show them.',
  'hero.description': 'Two hundred living effects. Fifty real renderers. Tune the physics, set the palette, copy the code, and ship something impossible to ignore.',
  'hero.explore': 'EXPLORE 200 EFFECTS', 'hero.install': 'INSTALL THE LIBRARY', 'hero.effects': 'LIVE GENERATIVE EFFECTS', 'hero.renderers': 'CANVAS RENDERERS', 'hero.open': 'OPEN SOURCE · MIT',
  'hero.side': 'A CREATIVE ENGINEERING PLAYGROUND', 'hero.captionA': 'BUILT WITH REACT + MOTION', 'hero.captionB': '200 EXPERIMENTS / ∞ POSSIBILITIES',
  'principles.eyebrow': 'NOT A TEMPLATE. A TOOLKIT.', 'principles.titleA': 'Built for people who', 'principles.titleB': 'refuse to ship boring.',
  'principles.description': 'Every experiment is inspectable, configurable and production-minded. No screenshots pretending to be motion.',
  'principle.one.title': 'Real engines. Real time.', 'principle.one.body': 'Canvas, WebGL and React render every frame live. Pointer input, physics and variation are part of the work.',
  'principle.two.title': 'Make every effect yours.', 'principle.two.body': 'Tune speed, intensity and density. Swap palettes. Save favorites. Copy the exact preset configuration.',
  'principle.three.title': 'From reference to repository.', 'principle.three.body': 'Readable TypeScript, MIT licensing, responsive layouts and reduced-motion support are built in from the start.',
  'core.eyebrow': 'THE CORE COLLECTION', 'core.titleA': 'Primitive effects.', 'core.titleB': 'Production details.', 'core.description': 'Eight installable React components with source, props and reduced-motion support.',
  'lab.eyebrow': 'THE FX200 COLLECTION', 'lab.titleA': 'Fifty engines.', 'lab.titleB': 'Two hundred ideas.',
  'lab.description': 'Original real-time algorithms, not screenshots. Search, preview, tune, color and copy the current configuration.',
  'lab.search': 'Search 200 effects…', 'lab.favorites': 'Favorites', 'lab.empty': 'No effects match this search.', 'lab.clear': 'Clear filters',
  'lab.random': 'Random', 'lab.pause': 'Pause motion', 'lab.resume': 'Resume motion', 'lab.fullscreen': 'Fullscreen', 'lab.exitFullscreen': 'Exit fullscreen',
  'lab.previous': 'Previous effect', 'lab.next': 'Next effect', 'lab.copy': 'COPY TSX', 'lab.source': 'VIEW RENDERER', 'lab.copied': 'Copied',
  'lab.speed': 'SPEED', 'lab.intensity': 'INTENSITY', 'lab.density': 'DENSITY', 'lab.palette': 'COLOR SYSTEM', 'lab.live': 'LIVE CONTROLS',
  'lab.note': 'Use ← → on the stage to browse. All controls update the live renderer and copied preset.',
  'lab.results': 'LIVE EXPERIMENTS', 'lab.load': 'Load more effects', 'lab.showing': 'SHOWING', 'lab.of': 'OF',
  'category.all': 'All', 'category.Optics': 'Optics', 'category.Particles': 'Particles', 'category.Typography': 'Typography', 'category.Generative': 'Generative', 'category.Scenes': 'Scenes',
  'categoryDesc.Optics': 'Interactive optics with live parameters, palette controls and pointer response.',
  'categoryDesc.Particles': 'A real-time particle system with depth, deterministic motion and tunable density.',
  'categoryDesc.Typography': 'Kinetic typography with live characters, physical timing and configurable motion.',
  'categoryDesc.Generative': 'An original generative algorithm rendered continuously with adjustable parameters.',
  'categoryDesc.Scenes': 'A procedural scene with camera depth, atmosphere and real-time pointer interaction.',
  'quick.eyebrow': 'YOUR NEXT PROJECT STARTS HERE', 'quick.titleA': 'Clone. Remix.', 'quick.titleB': 'Ship something alive.',
  'quick.description': 'Install the core primitives or copy any FX preset directly from the lab.', 'quick.docs': 'Documentation', 'quick.repo': 'GitHub repository',
  'footer.tagline': 'An independent open-source motion laboratory for creative developers.', 'footer.explore': 'EXPLORE', 'footer.resources': 'RESOURCES',
} as const;
export type MessageKey = keyof typeof en;
type Dictionary = Record<MessageKey, string>;

const zh: Dictionary = {
  'nav.core': '核心组件', 'nav.aurora': '极光背景', 'nav.particles': '粒子系统', 'nav.lab': 'FX200 实验室', 'nav.license': '设计原则',
  'motion.off': '动效已关', 'motion.on': '动效已开', 'language': '语言',
  'hero.version': 'V0.3.0 — FX200', 'hero.titleA': '别只说。', 'hero.titleB': '直接秀出来。',
  'hero.description': '200 个实时动效，50 个真实渲染引擎。调物理参数、换配色、复制代码，把让人无法忽视的效果直接带进项目。',
  'hero.explore': '探索 200 个动效', 'hero.install': '安装组件库', 'hero.effects': '实时生成动效', 'hero.renderers': 'CANVAS 渲染引擎', 'hero.open': '开源 · MIT',
  'hero.side': '为创意开发者打造的动效实验场', 'hero.captionA': 'REACT + MOTION 构建', 'hero.captionB': '200 个实验 / 无限可能',
  'principles.eyebrow': '不是模板，是工具箱。', 'principles.titleA': '为拒绝平庸、', 'principles.titleB': '认真做作品的人而生。',
  'principles.description': '每个实验都可查看源码、实时调参并用于生产。这里没有冒充动效的静态截图。',
  'principle.one.title': '真引擎，真实时。', 'principle.one.body': 'Canvas、WebGL 与 React 逐帧绘制。指针交互、物理运动与变化都是真实算法。',
  'principle.two.title': '每个效果都能变成你的。', 'principle.two.body': '调整速度、强度和密度，切换配色，收藏效果，并复制当前参数的精确配置。',
  'principle.three.title': '从灵感参考到代码仓库。', 'principle.three.body': '可读的 TypeScript、MIT 协议、响应式布局与减少动态效果支持，开箱即有。',
  'core.eyebrow': '核心组件集', 'core.titleA': '基础动效，', 'core.titleB': '生产级细节。', 'core.description': '8 个可安装的 React 组件，包含源码、参数与减少动态效果支持。',
  'lab.eyebrow': 'FX200 动效合集', 'lab.titleA': '50 个引擎。', 'lab.titleB': '200 个想法。',
  'lab.description': '原创实时算法，不是截图。搜索、预览、调参、配色，并复制当前效果的配置代码。',
  'lab.search': '搜索 200 个动效…', 'lab.favorites': '收藏', 'lab.empty': '没有符合当前条件的动效。', 'lab.clear': '清除筛选',
  'lab.random': '随机一个', 'lab.pause': '暂停动效', 'lab.resume': '继续动效', 'lab.fullscreen': '全屏', 'lab.exitFullscreen': '退出全屏',
  'lab.previous': '上一个效果', 'lab.next': '下一个效果', 'lab.copy': '复制 TSX', 'lab.source': '查看渲染器', 'lab.copied': '已复制',
  'lab.speed': '速度', 'lab.intensity': '强度', 'lab.density': '密度', 'lab.palette': '配色系统', 'lab.live': '实时控制台',
  'lab.note': '舞台聚焦后可用 ← → 切换。所有参数会同步到实时渲染和复制配置。',
  'lab.results': '个实时实验', 'lab.load': '加载更多动效', 'lab.showing': '已显示', 'lab.of': '共',
  'category.all': '全部', 'category.Optics': '光学', 'category.Particles': '粒子', 'category.Typography': '字体', 'category.Generative': '生成', 'category.Scenes': '场景',
  'categoryDesc.Optics': '可交互的实时光学效果，支持参数、配色和指针响应。',
  'categoryDesc.Particles': '具有空间深度、确定性运动和密度调节的实时粒子系统。',
  'categoryDesc.Typography': '真实字符驱动的动力排版，支持物理节奏和可调运动。',
  'categoryDesc.Generative': '原创生成算法逐帧绘制，所有关键参数均可实时调整。',
  'categoryDesc.Scenes': '具有镜头深度、空间氛围和指针交互的程序化场景。',
  'quick.eyebrow': '下一个项目，从这里开始', 'quick.titleA': '克隆，重构，', 'quick.titleB': '让作品动起来。',
  'quick.description': '安装核心组件，或直接从实验室复制任意 FX 预设。', 'quick.docs': '使用文档', 'quick.repo': 'GitHub 仓库',
  'footer.tagline': '为创意开发者打造的独立开源动效实验室。', 'footer.explore': '探索', 'footer.resources': '资源',
};

const ja: Dictionary = {
  'nav.core': 'コア', 'nav.aurora': 'オーロラ', 'nav.particles': 'パーティクル', 'nav.lab': 'FX200 Lab', 'nav.license': '設計原則',
  'motion.off': 'モーション OFF', 'motion.on': 'モーション ON', 'language': '言語',
  'hero.version': 'V0.3.0 — FX200', 'hero.titleA': '説明するな。', 'hero.titleB': '見せつけろ。',
  'hero.description': '200のライブエフェクト、50のリアルレンダラー。物理、配色、コードを自在に調整して、忘れられない体験を実装しよう。',
  'hero.explore': '200のエフェクトを見る', 'hero.install': 'ライブラリを導入', 'hero.effects': 'ライブ生成エフェクト', 'hero.renderers': 'CANVASレンダラー', 'hero.open': 'オープンソース · MIT',
  'hero.side': 'クリエイティブ開発者のための実験場', 'hero.captionA': 'REACT + MOTION', 'hero.captionB': '200の実験 / 無限の可能性',
  'principles.eyebrow': 'テンプレートではなく、ツールキット。', 'principles.titleA': '平凡なものを', 'principles.titleB': '出荷したくない人へ。',
  'principles.description': 'すべて検証・調整可能で、プロダクションを意識。静止画をモーションに見せかけることはしません。',
  'principle.one.title': '本物のエンジン、リアルタイム。', 'principle.one.body': 'Canvas、WebGL、Reactが全フレームを描画。ポインター、物理、変化も本物です。',
  'principle.two.title': 'すべてを自分のものに。', 'principle.two.body': '速度、強度、密度、配色を調整。お気に入りを保存し、現在の設定をコピーできます。',
  'principle.three.title': '参考からリポジトリへ。', 'principle.three.body': '読みやすいTypeScript、MIT、レスポンシブ、視差軽減対応を最初から搭載。',
  'core.eyebrow': 'コアコレクション', 'core.titleA': 'プリミティブ。', 'core.titleB': 'プロ仕様の細部。', 'core.description': 'ソース、Props、視差軽減対応を備えた8つのReactコンポーネント。',
  'lab.eyebrow': 'FX200コレクション', 'lab.titleA': '50のエンジン。', 'lab.titleB': '200のアイデア。',
  'lab.description': 'スクリーンショットではないオリジナルアルゴリズム。検索、プレビュー、調整、配色、コードコピーを一つの画面で。',
  'lab.search': '200のエフェクトを検索…', 'lab.favorites': 'お気に入り', 'lab.empty': '条件に合うエフェクトがありません。', 'lab.clear': 'フィルターを解除',
  'lab.random': 'ランダム', 'lab.pause': '一時停止', 'lab.resume': '再生', 'lab.fullscreen': '全画面', 'lab.exitFullscreen': '全画面を終了',
  'lab.previous': '前のエフェクト', 'lab.next': '次のエフェクト', 'lab.copy': 'TSXをコピー', 'lab.source': 'レンダラーを見る', 'lab.copied': 'コピー済み',
  'lab.speed': '速度', 'lab.intensity': '強度', 'lab.density': '密度', 'lab.palette': 'カラーシステム', 'lab.live': 'ライブコントロール',
  'lab.note': 'ステージ上で← →を使用。すべての設定は描画とコピー内容に反映されます。',
  'lab.results': 'ライブ実験', 'lab.load': 'さらに読み込む', 'lab.showing': '表示中', 'lab.of': '/',
  'category.all': 'すべて', 'category.Optics': '光学', 'category.Particles': '粒子', 'category.Typography': 'タイポ', 'category.Generative': '生成', 'category.Scenes': 'シーン',
  'categoryDesc.Optics': 'パラメーター、配色、ポインターに対応したインタラクティブ光学。',
  'categoryDesc.Particles': '奥行き、決定的な動き、密度調整を備えたリアルタイム粒子システム。',
  'categoryDesc.Typography': '実文字によるキネティックタイポグラフィと調整可能な物理タイミング。',
  'categoryDesc.Generative': '調整可能なパラメーターで連続描画するオリジナル生成アルゴリズム。',
  'categoryDesc.Scenes': 'カメラの奥行き、空気感、ポインター操作を備えた手続き型シーン。',
  'quick.eyebrow': '次のプロジェクトはここから', 'quick.titleA': 'Clone、Remix、', 'quick.titleB': '動きを出荷しよう。',
  'quick.description': 'コアを導入するか、Labから任意のFXプリセットをコピー。', 'quick.docs': 'ドキュメント', 'quick.repo': 'GitHubリポジトリ',
  'footer.tagline': 'クリエイティブ開発者のための独立オープンソースモーションラボ。', 'footer.explore': '探索', 'footer.resources': 'リソース',
};

const es: Dictionary = {
  'nav.core': 'Núcleo', 'nav.aurora': 'Aurora', 'nav.particles': 'Partículas', 'nav.lab': 'FX200 Lab', 'nav.license': 'Principios',
  'motion.off': 'Movimiento off', 'motion.on': 'Movimiento on', 'language': 'Idioma',
  'hero.version': 'V0.3.0 — FX200', 'hero.titleA': 'No lo expliques.', 'hero.titleB': 'Muéstralo.',
  'hero.description': 'Doscientos efectos vivos. Cincuenta renderizadores reales. Ajusta la física, cambia el color, copia el código y crea algo imposible de ignorar.',
  'hero.explore': 'EXPLORAR 200 EFECTOS', 'hero.install': 'INSTALAR LIBRERÍA', 'hero.effects': 'EFECTOS GENERATIVOS EN VIVO', 'hero.renderers': 'RENDERIZADORES CANVAS', 'hero.open': 'CÓDIGO ABIERTO · MIT',
  'hero.side': 'UN LABORATORIO DE INGENIERÍA CREATIVA', 'hero.captionA': 'CREADO CON REACT + MOTION', 'hero.captionB': '200 EXPERIMENTOS / POSIBILIDADES ∞',
  'principles.eyebrow': 'NO ES UNA PLANTILLA. ES UNA HERRAMIENTA.', 'principles.titleA': 'Para quienes se niegan', 'principles.titleB': 'a publicar algo aburrido.',
  'principles.description': 'Cada experimento es inspeccionable, configurable y apto para producción. Nada de capturas fingiendo movimiento.',
  'principle.one.title': 'Motores reales. Tiempo real.', 'principle.one.body': 'Canvas, WebGL y React dibujan cada fotograma. Puntero, física y variación forman parte de la obra.',
  'principle.two.title': 'Haz tuyo cada efecto.', 'principle.two.body': 'Ajusta velocidad, intensidad y densidad. Cambia paletas, guarda favoritos y copia la configuración exacta.',
  'principle.three.title': 'De referencia a repositorio.', 'principle.three.body': 'TypeScript legible, licencia MIT, diseño adaptable y movimiento reducido desde el inicio.',
  'core.eyebrow': 'LA COLECCIÓN NÚCLEO', 'core.titleA': 'Efectos primitivos.', 'core.titleB': 'Detalles de producción.', 'core.description': 'Ocho componentes React instalables con código, props y movimiento reducido.',
  'lab.eyebrow': 'LA COLECCIÓN FX200', 'lab.titleA': 'Cincuenta motores.', 'lab.titleB': 'Doscientas ideas.',
  'lab.description': 'Algoritmos originales en tiempo real, no capturas. Busca, previsualiza, ajusta, colorea y copia la configuración actual.',
  'lab.search': 'Buscar 200 efectos…', 'lab.favorites': 'Favoritos', 'lab.empty': 'Ningún efecto coincide con la búsqueda.', 'lab.clear': 'Borrar filtros',
  'lab.random': 'Aleatorio', 'lab.pause': 'Pausar movimiento', 'lab.resume': 'Reanudar movimiento', 'lab.fullscreen': 'Pantalla completa', 'lab.exitFullscreen': 'Salir de pantalla completa',
  'lab.previous': 'Efecto anterior', 'lab.next': 'Efecto siguiente', 'lab.copy': 'COPIAR TSX', 'lab.source': 'VER RENDERIZADOR', 'lab.copied': 'Copiado',
  'lab.speed': 'VELOCIDAD', 'lab.intensity': 'INTENSIDAD', 'lab.density': 'DENSIDAD', 'lab.palette': 'SISTEMA DE COLOR', 'lab.live': 'CONTROLES EN VIVO',
  'lab.note': 'Usa ← → en el escenario. Todos los controles actualizan el render y el preset copiado.',
  'lab.results': 'EXPERIMENTOS EN VIVO', 'lab.load': 'Cargar más efectos', 'lab.showing': 'MOSTRANDO', 'lab.of': 'DE',
  'category.all': 'Todos', 'category.Optics': 'Óptica', 'category.Particles': 'Partículas', 'category.Typography': 'Tipografía', 'category.Generative': 'Generativo', 'category.Scenes': 'Escenas',
  'categoryDesc.Optics': 'Óptica interactiva con parámetros en vivo, color y respuesta al puntero.',
  'categoryDesc.Particles': 'Sistema de partículas en tiempo real con profundidad, movimiento y densidad ajustable.',
  'categoryDesc.Typography': 'Tipografía cinética con caracteres reales, ritmo físico y movimiento configurable.',
  'categoryDesc.Generative': 'Algoritmo generativo original renderizado continuamente con parámetros ajustables.',
  'categoryDesc.Scenes': 'Escena procedural con profundidad, atmósfera e interacción en tiempo real.',
  'quick.eyebrow': 'TU PRÓXIMO PROYECTO EMPIEZA AQUÍ', 'quick.titleA': 'Clona. Remixea.', 'quick.titleB': 'Publica algo vivo.',
  'quick.description': 'Instala los componentes o copia cualquier preset FX directamente desde el lab.', 'quick.docs': 'Documentación', 'quick.repo': 'Repositorio GitHub',
  'footer.tagline': 'Un laboratorio de movimiento independiente y abierto para desarrolladores creativos.', 'footer.explore': 'EXPLORAR', 'footer.resources': 'RECURSOS',
};

const dictionaries: Record<Language, Dictionary> = { en, zh, ja, es };
interface I18nValue { language: Language; setLanguage: (language: Language) => void; t: (key: MessageKey) => string }
const I18nContext = createContext<I18nValue>({ language: 'en', setLanguage: () => undefined, t: (key) => en[key] });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = window.localStorage.getItem('aether-language');
    if (stored === 'en' || stored === 'zh' || stored === 'ja' || stored === 'es') return stored;
    const browser = navigator.language.toLowerCase();
    if (browser.startsWith('zh')) return 'zh';
    if (browser.startsWith('ja')) return 'ja';
    if (browser.startsWith('es')) return 'es';
    return 'en';
  });
  const setLanguage = (next: Language) => { setLanguageState(next); window.localStorage.setItem('aether-language', next); };
  useEffect(() => { document.documentElement.lang = language === 'zh' ? 'zh-CN' : language; }, [language]);
  const value = useMemo<I18nValue>(() => ({ language, setLanguage, t: (key) => dictionaries[language][key] }), [language]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
export function localizedEffectDescription(effect: FxDefinition, language: Language) {
  if (language === 'en') return effect.description;
  return `${effect.name} — ${dictionaries[language][`categoryDesc.${effect.category}` as MessageKey]}`;
}
export function localizedCategory(category: FxCategory | 'all', language: Language) {
  return dictionaries[language][`category.${category}` as MessageKey];
}
