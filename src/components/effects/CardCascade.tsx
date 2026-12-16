import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import type { MotionValue } from 'motion/react';
import { useRef } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const cards = [
  { title: 'Aurora', type: 'ATMOSPHERE', color: '#d6ff5f', className: 'cascade-art-aurora' },
  { title: 'Monolith', type: 'STRUCTURE', color: '#ff8a67', className: 'cascade-art-monolith' },
  { title: 'Flux', type: 'SIMULATION', color: '#a58aff', className: 'cascade-art-flux' },
  { title: 'Echo', type: 'SOUND', color: '#70d9ff', className: 'cascade-art-echo' },
  { title: 'Solace', type: 'EDITORIAL', color: '#ffd5a4', className: 'cascade-art-solace' },
];

function CascadeCard({ card, index, progress, spread }: { card: typeof cards[number]; index: number; progress: MotionValue<number>; spread: number }) {
  const center = (cards.length - 1) / 2;
  const distance = index - center;
  const x = useTransform(progress, [0.05, 0.8], [0, distance * spread]);
  const y = useTransform(progress, [0.05, 0.8], [index * -5, Math.abs(distance) * 28 + index * 3]);
  const rotate = useTransform(progress, [0.05, 0.8], [distance * 1.5, distance * 11]);
  const scale = useTransform(progress, [0.05, 0.8], [1 - Math.abs(distance) * 0.025, 0.92]);

  return (
    <motion.article className="cascade-card" style={{ x, y, rotate, scale, zIndex: index + 1, '--card-accent': card.color } as never}>
      <div className={`cascade-card-art ${card.className}`}><span>{String(index + 1).padStart(2, '0')}</span></div>
      <div className="cascade-card-copy"><span>{card.type}</span><h3>{card.title}</h3><p>Motion study / 2026</p></div>
    </motion.article>
  );
}

export function CardCascade() {
  const ref = useRef<HTMLElement>(null);
  const compact = useMediaQuery('(max-width: 700px)');
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 25 });
  const spread = compact ? 58 : 142;

  if (reduceMotion) {
    return <div className="cascade-static">{cards.map((card, index) => <article key={card.title}><span>{card.type}</span><h3>{card.title}</h3><p>Motion study / {String(index + 1).padStart(2, '0')}</p></article>)}</div>;
  }

  return (
    <section className="card-cascade" ref={ref} aria-label="Scroll-driven card fan">
      <div className="card-cascade-sticky">
        <div className="cascade-instruction"><span>SCROLL TO DEAL</span><span>05 OBJECTS</span></div>
        <div className="cascade-deck">
          {cards.map((card, index) => <CascadeCard key={card.title} card={card} index={index} progress={progress} spread={spread} />)}
        </div>
        <p className="cascade-caption">One stack. Five directions. A little perspective changes everything.</p>
      </div>
    </section>
  );
}
