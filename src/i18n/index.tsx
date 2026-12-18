import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export const languages = [
  { id: 'en', label: 'EN', name: 'English' },
  { id: 'zh', label: '中文', name: '简体中文' },
  { id: 'ja', label: '日本語', name: '日本語' },
  { id: 'es', label: 'ES', name: 'Español' },
] as const;
export type Language = (typeof languages)[number]['id'];

const en = {
  language: 'Language',
  'lab.random': 'Random',
  'lab.pause': 'Pause motion',
  'lab.resume': 'Resume motion',
  'lab.fullscreen': 'Fullscreen',
  'lab.exitFullscreen': 'Exit fullscreen',
  'lab.previous': 'Previous effect',
  'lab.next': 'Next effect',
  'lab.copy': 'COPY TSX',
  'lab.source': 'VIEW RENDERER',
  'lab.copied': 'Copied',
  'lab.speed': 'SPEED',
  'lab.intensity': 'INTENSITY',
  'lab.density': 'DENSITY',
};
const zh = {
  language: '语言',
  'lab.random': '随机一个',
  'lab.pause': '暂停动效',
  'lab.resume': '继续动效',
  'lab.fullscreen': '全屏',
  'lab.exitFullscreen': '退出全屏',
  'lab.previous': '上一个效果',
  'lab.next': '下一个效果',
  'lab.copy': '复制 TSX',
  'lab.source': '查看渲染器',
  'lab.copied': '已复制',
  'lab.speed': '速度',
  'lab.intensity': '强度',
  'lab.density': '密度',
};
const ja = {
  language: '言語',
  'lab.random': 'ランダム',
  'lab.pause': '一時停止',
  'lab.resume': '再生',
  'lab.fullscreen': '全画面',
  'lab.exitFullscreen': '全画面を終了',
  'lab.previous': '前のエフェクト',
  'lab.next': '次のエフェクト',
  'lab.copy': 'TSXをコピー',
  'lab.source': 'レンダラーを見る',
  'lab.copied': 'コピー済み',
  'lab.speed': '速度',
  'lab.intensity': '強度',
  'lab.density': '密度',
};
const es = {
  language: 'Idioma',
  'lab.random': 'Aleatorio',
  'lab.pause': 'Pausar movimiento',
  'lab.resume': 'Reanudar movimiento',
  'lab.fullscreen': 'Pantalla completa',
  'lab.exitFullscreen': 'Salir de pantalla completa',
  'lab.previous': 'Efecto anterior',
  'lab.next': 'Efecto siguiente',
  'lab.copy': 'COPIAR TSX',
  'lab.source': 'VER RENDERIZADOR',
  'lab.copied': 'Copiado',
  'lab.speed': 'VELOCIDAD',
  'lab.intensity': 'INTENSIDAD',
  'lab.density': 'DENSIDAD',
};
type MessageKey = keyof typeof en;
type Dictionary = Record<MessageKey, string>;
const dictionaries: Record<Language, Dictionary> = { en, zh, ja, es };
interface I18nValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: MessageKey) => string;
}
const I18nContext = createContext<I18nValue>({
  language: 'en',
  setLanguage: () => undefined,
  t: (key) => en[key],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    let stored;
    try {
      stored = window.localStorage.getItem('aether-language');
    } catch {
      /* Offline file or private mode. */
    }
    if (stored === 'en' || stored === 'zh' || stored === 'ja' || stored === 'es') return stored;
    const browser = navigator.language.toLowerCase();
    if (browser.startsWith('zh')) return 'zh';
    if (browser.startsWith('ja')) return 'ja';
    if (browser.startsWith('es')) return 'es';
    return 'en';
  });
  const setLanguage = (next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem('aether-language', next);
    } catch {
      /* Keep this session's choice. */
    }
  };
  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : language;
  }, [language]);
  const value = useMemo<I18nValue>(
    () => ({ language, setLanguage, t: (key) => dictionaries[language][key] }),
    [language],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
