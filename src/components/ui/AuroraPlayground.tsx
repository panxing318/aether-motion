import { useState } from 'react';
import { AuroraBackground } from '../effects/AuroraBackground';

const palettes: Array<{ name: string; colors: [string, string, string] }> = [
  { name: 'Acid forest', colors: ['#183d32', '#7653a6', '#d6ff5f'] },
  { name: 'Solar flare', colors: ['#6e251d', '#d7693c', '#ffd38a'] },
  { name: 'Deep current', colors: ['#092e4d', '#146d82', '#7de8ff'] },
];

export function AuroraPlayground() {
  const [active, setActive] = useState(0);
  const palette = palettes[active];

  return (
    <div className="aurora-playground">
      <AuroraBackground colors={palette.colors} speed={0.85} />
      <div className="aurora-demo-copy">
        <span>ATMOSPHERE / NO VIDEO</span>
        <h3>Light you can<br /><em>almost feel.</em></h3>
        <p>Procedural colour, pointer depth and film grain.<br />One canvas. Zero image requests.</p>
      </div>
      <div className="palette-control" aria-label="Choose a colour palette">
        {palettes.map((item, index) => (
          <button
            type="button"
            className={active === index ? 'active' : ''}
            key={item.name}
            aria-pressed={active === index}
            onClick={() => setActive(index)}
          >
            <span className="palette-swatch" style={{ background: `linear-gradient(135deg, ${item.colors.join(',')})` }} />
            <span>{item.name}</span>
          </button>
        ))}
      </div>
      <span className="demo-corner-label">MOVE YOUR POINTER ↗</span>
    </div>
  );
}
