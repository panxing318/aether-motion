import { Github, Pause, Play } from 'lucide-react';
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
  return (
    <header className="site-header">
      <Logo />
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#fx100">FX100</a><a href="#effects">Primitives</a><a href="#principles">Principles</a><a href="#quickstart">Quick start</a>
      </nav>
      <div className="header-actions">
        <button className="motion-toggle" type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} title={paused ? 'Enable motion' : 'Pause motion'}>
          {paused ? <Play size={15} /> : <Pause size={15} />}<span>{paused ? 'Motion off' : 'Motion on'}</span>
        </button>
        <a className="github-link" href="https://github.com/panxing318/aether-motion" target="_blank" rel="noreferrer"><Github size={17} /><span>GitHub</span></a>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div><Logo /><p>Cinematic motion primitives.<br />Open source, forever.</p></div>
      <div className="footer-links"><div><span>PROJECT</span><a href="#effects">Effects</a><a href="#quickstart">Quick start</a><a href="https://github.com/panxing318/aether-motion/blob/main/CONTRIBUTING.md">Contribute</a></div><div><span>RESEARCH</span><a href="https://github.com/panxing318/aether-motion/blob/main/docs/research.md">Design notes</a><a href="https://github.com/panxing318/aether-motion/blob/main/LICENSE">MIT license</a><a href="https://github.com/panxing318/aether-motion/issues">Issues</a></div></div>
      <div className="footer-bottom"><span>BUILT WITH REACT + WEBGL + CARE</span><span>© 2026 MUYAN</span></div>
    </footer>
  );
}
