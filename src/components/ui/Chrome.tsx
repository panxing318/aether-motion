import { useState } from 'react';
import { useLabels } from '../../studio/labels';
import { Github, Globe, Pause, Play, ArrowUpRight, Menu, X } from 'lucide-react';
import { languages, useI18n } from '../../i18n';
import { useMotionControl } from './MotionProvider';

export function Logo() {
  return (
    <a className="brand" href="#top" aria-label="Aether Motion home">
      <img width="36" height="34" alt="" src={import.meta.env.BASE_URL + 'favicon.svg'} />
      <span>Aether Motion</span>
    </a>
  );
}

export function Header() {
  const l = useLabels();
  const [menu, toggle] = useState(false);
  const { paused, setPaused } = useMotionControl();
  const { language, setLanguage, t } = useI18n();
  return (
    <header className="site-header">
      <Logo />
      <nav
        className={'main-nav' + (menu ? ' is-open' : '')}
        aria-label="Main navigation"
        onClick={() => toggle(false)}
      >
        <a href="#studio">{l('Studio', '工作台', 'スタジオ', 'Estudio')}</a>
        <a href="#fx200">{l('Effects', '特效库', 'エフェクト', 'Efectos')}</a>
        <a href="#effects">{l('Components', '组件', 'コンポーネント', 'Componentes')}</a>
        <a href="#quickstart">{l('Quick start', '快速开始', 'クイックスタート', 'Inicio rápido')}</a>
      </nav>
      <div className="header-actions">
        <label className="language-switch" aria-label={t('language')}>
          <Globe size={14} />
          <select value={language} onChange={(event) => setLanguage(event.target.value as typeof language)}>
            {languages.map((item) => (
              <option value={item.id} key={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="motion-toggle"
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
          title={paused ? t('lab.resume') : t('lab.pause')}
        >
          {paused ? <Play size={15} /> : <Pause size={15} />}
        </button>
        <a
          className="github-link"
          href="https://github.com/panxing318/aether-motion"
          target="_blank"
          rel="noreferrer"
        >
          <Github size={17} />
          <span>GitHub</span>
          <ArrowUpRight size={14} />
        </a>
        <button className="menu-toggle" aria-expanded={menu} aria-label="Menu" onClick={() => toggle(!menu)}>
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div>
        <Logo />
        <p>{t('footer.tagline')}</p>
      </div>
      <div className="footer-links">
        <div>
          <span>{t('footer.explore')}</span>
          <a href="#fx200">FX200 Lab</a>
          <a href="#effects">{t('nav.core')}</a>
          <a href="#quickstart">Quick start</a>
        </div>
        <div>
          <span>{t('footer.resources')}</span>
          <a href="https://github.com/panxing318/aether-motion/blob/main/docs/research.md">Design notes</a>
          <a href="https://github.com/panxing318/aether-motion/blob/main/LICENSE">MIT license</a>
          <a href="https://github.com/panxing318/aether-motion/issues">Issues</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>200 EFFECTS · 50 RENDERERS · 4 LANGUAGES</span>
        <span>© 2026 MUYAN</span>
      </div>
    </footer>
  );
}
