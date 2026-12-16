import { ArrowRight, MousePointer2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { MagneticButton } from '../effects/MagneticButton';
import { SplitText } from '../effects/SplitText';
import { TiltCard } from '../effects/TiltCard';

export function MicroShowcase() {
  const [clicks, setClicks] = useState(0);

  return (
    <div className="micro-grid">
      <div className="micro-panel micro-magnetic">
        <span className="micro-label"><MousePointer2 size={15} /> MAGNETIC BUTTON</span>
        <MagneticButton showArrow onClick={() => setClicks((value) => value + 1)}>Pull me closer</MagneticButton>
        <p>{clicks === 0 ? 'Pointer-aware spring physics. Touch stays simple.' : `Clicked ${clicks} ${clicks === 1 ? 'time' : 'times'} — still feels good.`}</p>
      </div>
      <TiltCard className="micro-panel micro-tilt">
        <span className="micro-label"><Sparkles size={15} /> SPRING TILT</span>
        <div className="tilt-demo-orb" />
        <h3>Depth without<br />the heavy scene.</h3>
        <p>Move across the card <ArrowRight size={16} /></p>
      </TiltCard>
      <div className="micro-panel micro-type">
        <span className="micro-label">MASKED TYPE</span>
        <h3><SplitText text="Words should arrive with intention." /></h3>
        <p>A staggered, one-time reveal with readable text intact.</p>
      </div>
    </div>
  );
}
