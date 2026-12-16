import { MotionConfig } from 'motion/react';
import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

interface MotionControlValue {
  paused: boolean;
  setPaused: (paused: boolean) => void;
}

const MotionControl = createContext<MotionControlValue>({
  paused: false,
  setPaused: () => undefined,
});

export function MotionProvider({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  const value = useMemo(() => ({ paused, setPaused }), [paused]);

  return (
    <MotionControl.Provider value={value}>
      <MotionConfig reducedMotion={paused ? 'always' : 'user'}>
        <div data-motion={paused ? 'off' : 'on'}>{children}</div>
      </MotionConfig>
    </MotionControl.Provider>
  );
}

export const useMotionControl = () => useContext(MotionControl);
