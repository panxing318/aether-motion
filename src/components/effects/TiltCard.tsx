import { motion, useSpring, useTransform } from 'motion/react';
import { useRef } from 'react';
import type { ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
}

export function TiltCard({ children, className = '', intensity = 9 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const pointerX = useSpring(0.5, { stiffness: 180, damping: 24 });
  const pointerY = useSpring(0.5, { stiffness: 180, damping: 24 });
  const rotateX = useTransform(pointerY, [0, 1], [intensity, -intensity]);
  const rotateY = useTransform(pointerX, [0, 1], [-intensity, intensity]);
  const glareX = useTransform(pointerX, (value) => `${value * 100}%`);
  const glareY = useTransform(pointerY, (value) => `${value * 100}%`);

  return (
    <motion.div
      ref={ref}
      className={`tilt-card ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 900, '--glare-x': glareX, '--glare-y': glareY } as never}
      onPointerMove={(event) => {
        if (event.pointerType === 'touch') return;
        const bounds = ref.current?.getBoundingClientRect();
        if (!bounds) return;
        pointerX.set((event.clientX - bounds.left) / bounds.width);
        pointerY.set((event.clientY - bounds.top) / bounds.height);
      }}
      onPointerLeave={() => {
        pointerX.set(0.5);
        pointerY.set(0.5);
      }}
    >
      <div className="tilt-card-glare" />
      <div className="tilt-card-content">{children}</div>
    </motion.div>
  );
}
