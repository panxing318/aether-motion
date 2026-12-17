import { Github, Globe, Pause, Play } from 'lucide-react';
import { languages, useI18n } from '../../i18n';
import { useMotionControl } from './MotionProvider';

export function Logo() {
  return (
    <a className="brand" href="#top" aria-label="Aether Motion home">
      <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14" /><ellipse cx="20" cy="20" rx="7" ry="14" transform="rotate(42 20 20)" /><circle className="brand-dot" cx="29" cy="10" r="2.8" /></svg>
      <span>AETHER<span className="brand-suffix">®</span></span>
    </a>
  );
}

export function Header() {
  const { paused, setPaused } = useMotionControl();
  const { language, setLanguage, t } = useI18n();
  return (
    <header className="site-header">
      <Logo />
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#fx200">{t('nav.lab')}</a><a href="#effects">{t('nav.core')}</a><a href="#principles">{t('nav.license')}</a><a href="#quickstart">Quick start</a>
      </nav>
      <div className="header-actions">
        <label className="language-switch" aria-label={t('language')}><Globe size={14} /><select value={language} onChange={(event) => setLanguage(event.target.value as typeof language)}>{languages.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select></label>
        <button className="motion-toggle" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} title={paused ? t('lab.resume') : t('lab.pause')}>
          {paused ? <Play size={15} /> : <Pause size={15} />}<span>{paused ? t('motion.off') : t('motion.on')}</span>
        </button>
        <a className="github-link" href="https://github.com/panxing318/aether-motion" target="_blank" rel="noreferrer"><Github size={17} /><span>GitHub</span></a>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div><Logo /><p>{t('footer.tagline')}</p></div>
      <div className="footer-links"><div><span>{t('footer.explore')}</span><a href="#fx200">FX200 Lab</a><a href="#effects">{t('nav.core')}</a><a href="#quickstart">Quick start</a></div><div><span>{t('footer.resources')}</span><a href="https://github.com/panxing318/aether-motion/blob/main/docs/research.md">Design notes</a><a href="https://github.com/panxing318/aether-motion/blob/main/LICENSE">MIT license</a><a href="https://github.com/panxing318/aether-motion/issues">Issues</a></div></div>
      <div className="footer-bottom"><span>200 EFFECTS · 50 RENDERERS · 4 LANGUAGES</span><span>© 2026 MUYAN</span></div>
    </footer>
  );
}
