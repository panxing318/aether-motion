import { useState } from 'react';
import type { ParticleShape } from '../../lib/particles';
import { ParticleField } from '../effects/ParticleField';

const shapes: ParticleShape[] = ['orb', 'torus', 'galaxy'];

export function ParticlePlayground() {
  const [shape, setShape] = useState<ParticleShape>('orb');
  const [count, setCount] = useState(6500);
  const [speed, setSpeed] = useState(1);

  return (
    <div className="particle-playground">
      <div className="particle-stage">
        <ParticleField shape={shape} count={count} speed={speed} />
        <div className="particle-stage-copy"><span>LIVE GEOMETRY</span><strong>{shape.toUpperCase()}</strong></div>
        <div className="particle-stage-stats"><span>{count.toLocaleString()} PTS</span><span>{speed.toFixed(1)}× SPEED</span></div>
      </div>
      <div className="particle-controls">
        <div className="control-group">
          <span className="control-label">01 / FORM</span>
          <div className="segmented-control">
            {shapes.map((item) => <button type="button" className={shape === item ? 'active' : ''} aria-pressed={shape === item} key={item} onClick={() => setShape(item)}>{item}</button>)}
          </div>
        </div>
        <label className="control-group">
          <span className="control-label">02 / DENSITY <output>{count.toLocaleString()}</output></span>
          <input type="range" min="2000" max="12000" step="500" value={count} onChange={(event) => setCount(Number(event.target.value))} />
        </label>
        <label className="control-group">
          <span className="control-label">03 / TEMPO <output>{speed.toFixed(1)}×</output></span>
          <input type="range" min="0.2" max="2" step="0.1" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} />
        </label>
        <p>Shapes morph instead of remounting. Rendering pauses off-screen and respects your motion preference.</p>
      </div>
    </div>
  );
}
