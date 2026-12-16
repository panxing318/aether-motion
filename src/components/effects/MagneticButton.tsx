import { ArrowUpRight } from 'lucide-react';
import { motion, useSpring } from 'motion/react';
import { useRef } from 'react';
import type { ReactNode } from 'react';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  showArrow?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.28,
  showArrow = false,
  onClick,
  type = 'button',
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useSpring(0, { stiffness: 220, damping: 18, mass: 0.35 });
  const y = useSpring(0, { stiffness: 220, damping: 18, mass: 0.35 });

  return (
    <motion.button
      ref={ref}
      type={type}
      className={`magnetic-button ${className}`}
      style={{ x, y }}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerMove={(event) => {
        if (event.pointerType === 'touch') return;
        const bounds = ref.current?.getBoundingClientRect();
        if (!bounds) return;
        x.set((event.clientX - bounds.left - bounds.width / 2) * strength);
        y.set((event.clientY - bounds.top - bounds.height / 2) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.96 }}
    >
      <span>{children}</span>{showArrow && <ArrowUpRight size={18} />}
    </motion.button>
  );
}
