import type { FxDefinition, FxPalette } from './catalog';

export function createFxSnippet(
  effect: FxDefinition,
  palette: FxPalette,
  settings: { speed: number; intensity: number; density: number },
) {
  const componentName = `${effect.name.replace(/[^a-zA-Z0-9]/g, '')}Preset`;
  return `// Save under src/ in Aether Motion, then render <${componentName} />.
import { FxCanvas } from './components/lab/FxCanvas';
import { MotionProvider } from './components/ui/MotionProvider';
import type { FxDefinition, FxPalette } from './fx/catalog';

const effect = ${JSON.stringify(effect, null, 2)} satisfies FxDefinition;

const palette = ${JSON.stringify(palette, null, 2)} satisfies FxPalette;

export function ${componentName}() {
  return (
    <MotionProvider>
      <div style={{ position: 'relative', minHeight: 480, overflow: 'hidden' }}>
        <FxCanvas
          effect={effect}
          palette={palette}
          speed={${settings.speed}}
          intensity={${settings.intensity}}
          density={${settings.density}}
        />
      </div>
    </MotionProvider>
  );
}
`;
}
