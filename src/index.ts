import './styles/effects.css';
import './styles/fx.css';

export { FxCanvas } from './components/lab/FxCanvas';
export { fxCatalog, fxPalettes, getFxById } from './fx/catalog';
export { prepareFxCanvas, renderers } from './fx/renderers';
export { advancedRenderers } from './fx/advancedRenderers';
export { createFxSnippet } from './fx/snippet';
export type { FxCategory, FxDefinition, FxPalette, RendererId } from './fx/catalog';
export type { FxRenderState } from './fx/renderers';

export { AuroraBackground } from './components/effects/AuroraBackground';
export { CardCascade } from './components/effects/CardCascade';
export { HorizontalGallery } from './components/effects/HorizontalGallery';
export { MagneticButton } from './components/effects/MagneticButton';
export { ParticleField } from './components/effects/ParticleField';
export { ScrollStory } from './components/effects/ScrollStory';
export { SplitText } from './components/effects/SplitText';
export { TiltCard } from './components/effects/TiltCard';
export { MotionProvider, useMotionControl } from './components/ui/MotionProvider';
export { createParticlePositions } from './lib/particles';
export type { ParticleShape } from './lib/particles';
export { clamp, easeOutExpo, lerp, mapRange } from './lib/math';
export { MotionScene, type MotionSceneProps } from './studio/MotionScene';
export { drawFrame } from './studio/draw';
export { scenes, featured, decodeProject, encodeProject, projectFor, type Project } from './studio/project';
