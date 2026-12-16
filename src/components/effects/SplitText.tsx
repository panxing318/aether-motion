import { motion } from 'motion/react';

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export function SplitText({ text, className = '', delay = 0 }: SplitTextProps) {
  return (
    <span className={`split-text ${className}`} aria-label={text}>
      {text.split(' ').map((word, index) => (
        <span className="split-word-mask" aria-hidden="true" key={`${word}-${index}`}>
          <motion.span
            className="split-word"
            initial={{ y: '110%', rotate: 3 }}
            animate={{ y: '0%', rotate: 0 }}
            transition={{ duration: 0.8, delay: delay + index * 0.055, ease: [0.16, 1, 0.3, 1] }}
          >
            {word}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}
