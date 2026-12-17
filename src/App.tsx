import { ArrowDown, ArrowRight, ArrowUpRight, Box, Gauge, Github, Layers3, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { AuroraBackground } from './components/effects/AuroraBackground';
import auroraSource from './components/effects/AuroraBackground.tsx?raw';
import { CardCascade } from './components/effects/CardCascade';
import cascadeSource from './components/effects/CardCascade.tsx?raw';
import { HorizontalGallery } from './components/effects/HorizontalGallery';
import gallerySource from './components/effects/HorizontalGallery.tsx?raw';
import { MagneticButton } from './components/effects/MagneticButton';
import magneticSource from './components/effects/MagneticButton.tsx?raw';
import { ParticleField } from './components/effects/ParticleField';
import particleSource from './components/effects/ParticleField.tsx?raw';
import { ScrollStory } from './components/effects/ScrollStory';
import storySource from './components/effects/ScrollStory.tsx?raw';
import { SplitText } from './components/effects/SplitText';
import splitSource from './components/effects/SplitText.tsx?raw';
import tiltSource from './components/effects/TiltCard.tsx?raw';
import { TiltCard } from './components/effects/TiltCard';
import { AuroraPlayground } from './components/ui/AuroraPlayground';
import { FxLab } from './components/lab/FxLab';
import { CodeDialog } from './components/ui/CodeDialog';
import rendererSource from './fx/renderers.ts?raw';
import advancedRendererSource from './fx/advancedRenderers.ts?raw';
import { useI18n } from './i18n';
import { Footer, Header } from './components/ui/Chrome';
import { CopyButton } from './components/ui/CopyButton';
import { DemoSection } from './components/ui/DemoSection';
import { MicroShowcase } from './components/ui/MicroShowcase';
import { MotionProvider } from './components/ui/MotionProvider';
import { ParticlePlayground } from './components/ui/ParticlePlayground';

const HERO_COLORS: [string, string, string] = ['#153b30', '#60438c', '#d6ff5f'];
const cloneCommand = 'git clone https://github.com/panxing318/aether-motion.git';

function Hero() {
  const { t } = useI18n();
  return (
    <section className="hero" id="top">
      <AuroraBackground colors={HERO_COLORS} speed={0.55} />
      <div className="hero-grid" aria-hidden="true" />
      <ParticleField className="hero-particles" count={4800} shape="orb" speed={0.55} />
      <div className="hero-content">
        <div className="hero-badge"><span className="live-dot" /><span>OPEN SOURCE / MIT LICENSE</span><span className="hero-version">{t('hero.version')}</span></div>
        <h1><SplitText text={t('hero.titleA')} /><SplitText className="hero-title-accent" text={t('hero.titleB')} delay={0.18} /></h1>
        <p className="hero-description">{t('hero.description')}</p>
        <div className="hero-actions">
          <MagneticButton showArrow onClick={() => document.querySelector('#fx200')?.scrollIntoView({ behavior: 'smooth' })}>{t('hero.explore')}</MagneticButton>
          <a className="secondary-button" href="https://github.com/panxing318/aether-motion" target="_blank" rel="noreferrer"><Github size={18} /><span>Star on GitHub</span></a>
        </div>
        <div className="hero-stats"><div><strong>200</strong><span>{t('hero.effects')}</span></div><div><strong>50</strong><span>{t('hero.renderers')}</span></div><div><strong>MIT</strong><span>{t('hero.open')}</span></div></div>
      </div>
      <div className="hero-side-label"><span>{t('hero.side')}</span><ArrowDown size={17} /></div>
      <div className="hero-caption"><span>{t('hero.captionA')}</span><span>{t('hero.captionB')}</span></div>
    </section>
  );
}

function Principles() {
  const { t } = useI18n();
  const cards = [
    { icon: Gauge, index: '01', title: t('principle.one.title'), copy: t('principle.one.body') },
    { icon: ShieldCheck, index: '02', title: t('principle.two.title'), copy: t('principle.two.body') },
    { icon: Box, index: '03', title: t('principle.three.title'), copy: t('principle.three.body') },
  ];
  return (
    <section className="principles" id="principles">
      <div className="principles-heading"><span className="eyebrow">{t('principles.eyebrow')}</span><h2>{t('principles.titleA')}<br /><em>{t('principles.titleB')}</em></h2><p>{t('principles.description')}</p></div>
      <div className="principle-grid">{cards.map(({ icon: Icon, ...card }) => <TiltCard key={card.index} className="principle-card" intensity={5}><div className="principle-card-top"><span>{card.index}</span><Icon size={23} /></div><h3>{card.title}</h3><p>{card.copy}</p><ArrowUpRight className="principle-arrow" size={20} /></TiltCard>)}</div>
    </section>
  );
}

function QuickStart() {
  const { t } = useI18n();
  return (
    <section className="quickstart" id="quickstart">
      <div className="quickstart-orbit" aria-hidden="true"><span /><span /><span /></div>
      <span className="eyebrow">{t('quick.eyebrow')}</span>
      <h2>{t('quick.titleA')}<br /><em>{t('quick.titleB')}</em></h2>
      <p>{t('quick.description')}</p>
      <div className="clone-command"><code><span>$</span> {cloneCommand}</code><CopyButton text={cloneCommand} label="Copy command" copiedLabel={t('lab.copied')} /></div>
      <div className="quickstart-links"><a href="https://github.com/panxing318/aether-motion" target="_blank" rel="noreferrer">{t('quick.repo')} <ArrowUpRight size={17} /></a><a href="https://github.com/panxing318/aether-motion/blob/main/README.md">{t('quick.docs')} <ArrowRight size={17} /></a></div>
    </section>
  );
}

export default function App() {
  const { t } = useI18n();
  const [source, setSource] = useState<{ title: string; file: string; component: string; effect: string } | null>(null);
  return (
    <MotionProvider>
      <Header />
      <main>
        <Hero />
        <div className="motion-marquee" aria-hidden="true"><div><span>200 GENERATIVE FX</span><i>✳</i><span>50 LIVE RENDERERS</span><i>✳</i><span>ZERO STOCK FOOTAGE</span><i>✳</i><span>MAKE IT YOURS</span><i>✳</i><span>200 GENERATIVE FX</span><i>✳</i><span>50 LIVE RENDERERS</span><i>✳</i><span>ZERO STOCK FOOTAGE</span><i>✳</i><span>MAKE IT YOURS</span><i>✳</i></div></div>
        <FxLab onOpenSource={setSource} />
        <Principles />
        <div className="effects-header" id="effects"><span className="eyebrow">{t('core.eyebrow')} / 08</span><h2>{t('core.titleA')}<br /><em>{t('core.titleB')}</em></h2><p><Layers3 size={18} /> {t('core.description')}</p></div>
        <DemoSection id="aurora" index="01" eyebrow="WEBGL BACKGROUND" title="Atmosphere, on demand." description="A procedural aurora with pointer depth, layered noise and a subtle film finish. No video. No texture downloads." tags={['WebGL', 'GLSL', '< 8 KB']} code={auroraSource} codeTitle="AuroraBackground.tsx"><AuroraPlayground /></DemoSection>
        <DemoSection id="particles" index="02" eyebrow="3D PARTICLE SYSTEM" title="One field. Infinite forms." description="A deterministic Three.js point cloud that morphs between forms with spring-like pacing and pointer parallax." tags={['Three.js', 'Custom shaders', 'Interactive']} code={particleSource} codeTitle="ParticleField.tsx"><ParticlePlayground /></DemoSection>
        <DemoSection id="scroll-story" index="03" eyebrow="SCROLL CHOREOGRAPHY" title="Give visitors the timeline." description="A reversible, three-chapter object assembly. Scroll becomes the playhead; the story never traps the reader." tags={['Motion', 'useScroll', 'Reversible']} code={storySource} codeTitle="ScrollStory.tsx" wide><ScrollStory /></DemoSection>
        <DemoSection id="cascade" index="04" eyebrow="CARD CASCADE" title="A deck with a point of view." description="Five objects unfold from a single stack. Scroll-linked rotation, depth and spacing make the reveal feel tactile." tags={['CSS 3D', 'Spring', 'Responsive']} code={cascadeSource} codeTitle="CardCascade.tsx" wide><CardCascade /></DemoSection>
        <DemoSection id="gallery" index="05" eyebrow="HORIZONTAL GALLERY" title="Go sideways. Naturally." description="Turn vertical scrolling into a cinematic horizontal reel, complete with original generative artwork and progress feedback." tags={['Sticky scene', 'SVG artwork', 'Touch fallback']} code={gallerySource} codeTitle="HorizontalGallery.tsx" wide><HorizontalGallery /></DemoSection>
        <DemoSection id="micro" index="06—08" eyebrow="MICRO INTERACTIONS" title="The details make it feel expensive." description="Magnetic buttons, spring-tilt cards and masked type. Small moments, tuned with the same care as the big scenes." tags={['Magnetic', 'Tilt', 'Masked type']} code={`${magneticSource}\n\n/* ===== TiltCard.tsx ===== */\n${tiltSource}\n\n/* ===== SplitText.tsx ===== */\n${splitSource}`} codeTitle="Micro interactions"><MicroShowcase /></DemoSection>
        <QuickStart />
      </main>
      <Footer />
      <CodeDialog open={Boolean(source)} title={source ? `${source.title} — ${source.file}` : 'FX renderer'} code={source?.file === 'advancedRenderers.ts' ? advancedRendererSource : rendererSource} onClose={() => setSource(null)} />
    </MotionProvider>
  );
}
