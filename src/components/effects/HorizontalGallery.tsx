import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef } from 'react';

const projects = [
  { slug: 'terrain', title: 'Neon Terrain', type: 'GENERATIVE LANDSCAPE', description: 'A quiet world drawn from light, rhythm and a few mathematical curves.' },
  { slug: 'chrome', title: 'Chrome Bloom', type: 'MATERIAL STUDY', description: 'Soft forms meet hard reflections. Built with gradients, not a photo shoot.' },
  { slug: 'signal', title: 'Soft Signal', type: 'BRAND SYSTEM', description: 'An identity that moves at the speed of attention, not the speed of noise.' },
  { slug: 'archive', title: 'Living Archive', type: 'EDITORIAL EXPERIENCE', description: 'Stories become spaces. Every scroll opens another carefully framed memory.' },
  { slug: 'orbit', title: 'After Orbit', type: 'INTERACTIVE FILM', description: 'The final frame is only the beginning of another direction.' },
];

function GalleryArt({ slug, index }: { slug: string; index: number }) {
  const id = `gallery-gradient-${slug}`;
  return (
    <svg className={`gallery-art gallery-art-${slug}`} viewBox="0 0 800 520" role="img" aria-label={`Abstract artwork ${index + 1}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={index % 2 ? '#ffba91' : '#bfff69'} />
          <stop offset="0.5" stopColor={index % 2 ? '#8767df' : '#2b7168'} />
          <stop offset="1" stopColor="#0b0d0c" />
        </linearGradient>
        <filter id={`${id}-blur`}><feGaussianBlur stdDeviation="22" /></filter>
      </defs>
      <rect width="800" height="520" fill="#101311" />
      <circle cx={150 + index * 95} cy="170" r="190" fill={`url(#${id})`} filter={`url(#${id}-blur)`} opacity="0.8" />
      {slug === 'terrain' && <g fill="none" stroke="#d6ff5f" opacity="0.7">{[0, 1, 2, 3, 4, 5, 6].map((line) => <path key={line} d={`M-30 ${310 + line * 30} Q 180 ${140 + line * 22} 390 ${300 + line * 18} T 850 ${260 + line * 30}`} />)}</g>}
      {slug === 'chrome' && <g><ellipse cx="430" cy="280" rx="180" ry="150" fill={`url(#${id})`} /><ellipse cx="380" cy="225" rx="65" ry="42" fill="#fff" opacity="0.42" filter={`url(#${id}-blur)`} /></g>}
      {slug === 'signal' && <g fill="none" stroke="#f4f5ed" strokeWidth="2">{[0, 1, 2, 3, 4].map((ring) => <circle key={ring} cx="440" cy="270" r={45 + ring * 45} opacity={1 - ring * 0.16} />)}<path d="M80 270H760" strokeDasharray="5 12" /></g>}
      {slug === 'archive' && <g>{[0, 1, 2, 3].map((column) => <rect key={column} x={105 + column * 155} y={100 + (column % 2) * 55} width="112" height="290" rx="56" fill={`url(#${id})`} opacity={0.45 + column * 0.12} />)}</g>}
      {slug === 'orbit' && <g fill="none" stroke="#d6ff5f"><ellipse cx="420" cy="270" rx="265" ry="105" transform="rotate(-20 420 270)" /><ellipse cx="420" cy="270" rx="180" ry="65" transform="rotate(35 420 270)" opacity="0.5" /><circle cx="610" cy="170" r="12" fill="#d6ff5f" /></g>}
    </svg>
  );
}

export function HorizontalGallery() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 85, damping: 24 });
  const x = useTransform(progress, [0, 1], ['0%', '-77%']);

  if (reduceMotion) {
    return <div className="horizontal-gallery-static">{projects.map((project, index) => <article key={project.slug}><GalleryArt slug={project.slug} index={index} /><span>{project.type}</span><h3>{project.title}</h3><p>{project.description}</p></article>)}</div>;
  }

  return (
    <section className="horizontal-gallery" ref={ref} aria-label="Horizontal scroll gallery">
      <div className="horizontal-gallery-sticky">
        <div className="gallery-topline"><span>VERTICAL SCROLL / HORIZONTAL WORLD</span><span>05 STUDIES</span></div>
        <motion.div className="gallery-track" style={{ x }}>
          {projects.map((project, index) => (
            <article className="gallery-panel" key={project.slug}>
              <GalleryArt slug={project.slug} index={index} />
              <div className="gallery-panel-copy">
                <span>{String(index + 1).padStart(2, '0')} / {project.type}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
              </div>
            </article>
          ))}
        </motion.div>
        <div className="gallery-progress"><motion.div style={{ scaleX: progress }} /></div>
      </div>
    </section>
  );
}
