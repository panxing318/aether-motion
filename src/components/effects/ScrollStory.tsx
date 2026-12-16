import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { useRef } from 'react';

const chapters = [
  {
    number: '01',
    label: 'SCATTER',
    title: 'Start with possibility.',
    copy: 'Every great scene begins with separate pieces. Give them space, light and a reason to move.',
  },
  {
    number: '02',
    label: 'ASSEMBLE',
    title: 'Let scroll set the rhythm.',
    copy: 'Scroll position becomes the timeline. Move forward, rewind, pause—the visitor directs every frame.',
  },
  {
    number: '03',
    label: 'RESOLVE',
    title: 'Land on one clear idea.',
    copy: 'Motion should end with meaning, not a dead end. Bring the story home to a useful action.',
  },
];

function StoryChapter({ chapter, index, progress }: { chapter: typeof chapters[number]; index: number; progress: MotionValue<number> }) {
  const start = index / chapters.length;
  const end = (index + 1) / chapters.length;
  const opacity = useTransform(
    progress,
    [start, Math.min(end, start + 0.09), Math.max(start, end - 0.07), end],
    [index === 0 ? 1 : 0, 1, 1, index === chapters.length - 1 ? 1 : 0],
  );
  const y = useTransform(progress, [start, end], [index === 0 ? 0 : 45, index === chapters.length - 1 ? 0 : -35]);

  return (
    <motion.article className="story-chapter" style={{ opacity, y }}>
      <span className="story-chapter-number">{chapter.number} / {chapter.label}</span>
      <h3>{chapter.title}</h3>
      <p>{chapter.copy}</p>
    </motion.article>
  );
}

function SceneSlab({ layer, gap }: { layer: number; gap: MotionValue<number> }) {
  const layerY = useTransform(gap, [0, 1], [layer * 8 - 16, (layer - 2) * 62]);
  return <motion.div className={`scene-slab scene-slab-${layer + 1}`} style={{ y: layerY }} />;
}

export function ScrollStory() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.001 });
  const rotate = useTransform(progress, [0, 1], [-24, 300]);
  const rotateX = useTransform(progress, [0, 0.5, 1], [68, 22, 64]);
  const scale = useTransform(progress, [0, 0.5, 1], [0.72, 1.08, 0.88]);
  const gap = useTransform(progress, [0, 0.55, 1], [0, 1, 0.25]);
  const coreRadius = useTransform(progress, [0, 0.6, 1], ['12%', '50%', '24%']);

  if (reduceMotion) {
    return (
      <div className="story-reduced">
        <div className="scene-object scene-object-static"><div className="scene-core" /></div>
        {chapters.map((chapter) => <article key={chapter.number}><span>{chapter.label}</span><h3>{chapter.title}</h3><p>{chapter.copy}</p></article>)}
      </div>
    );
  }

  return (
    <section className="scroll-story" ref={ref} aria-label="Scroll-driven assembly story">
      <div className="scroll-story-sticky">
        <div className="scene-hud">
          <span>SCROLL / PLAY</span><span>03 SCENES · REVERSIBLE</span>
        </div>
        <div className="story-chapters">
          {chapters.map((chapter, index) => <StoryChapter key={chapter.number} chapter={chapter} index={index} progress={progress} />)}
        </div>
        <motion.div className="scene-object" style={{ rotate, rotateX, scale }}>
          <motion.div className="scene-ring scene-ring-one" style={{ opacity: gap }} />
          <motion.div className="scene-ring scene-ring-two" style={{ opacity: gap }} />
          {[0, 1, 2, 3, 4].map((layer) => <SceneSlab layer={layer} gap={gap} key={layer} />)}
          <motion.div className="scene-core" style={{ borderRadius: coreRadius }} />
        </motion.div>
        <div className="story-progress"><motion.div style={{ scaleX: progress }} /></div>
      </div>
    </section>
  );
}
