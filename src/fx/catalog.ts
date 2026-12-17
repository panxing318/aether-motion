export const fxCategories = ['Optics', 'Particles', 'Typography', 'Generative', 'Scenes'] as const;
export type FxCategory = typeof fxCategories[number];

interface FamilyMeta {
  id: string;
  category: FxCategory;
  description: string;
  variants: readonly [string, string, string, string];
}

const families = [
  { id: 'lenticular', category: 'Optics', description: 'Alternating optical strips split, shift and rebuild the image in real time.', variants: ['Lenticular', 'Prism Shift', 'Stereo Split', 'Scan Flip'] },
  { id: 'iris', category: 'Optics', description: 'Mechanical iris blades turn negative space into a rotating gallery.', variants: ['Iris Gallery', 'Aperture Blade', 'Radial Shutter', 'Orbital Iris'] },
  { id: 'concave', category: 'Optics', description: 'Perspective bends inward and outward around a pointer-driven lens.', variants: ['Concave', 'Convex Bloom', 'Lens Field', 'Event Horizon'] },
  { id: 'loupe', category: 'Optics', description: 'A magnifying lens reveals a second scale of the underlying pattern.', variants: ['Loupe Zoom', 'Microscope', 'Fisheye', 'Telescope'] },
  { id: 'chromatic', category: 'Optics', description: 'Separated colour channels become prisms, scan errors and spectral breaks.', variants: ['Chromatic Aberration', 'RGB Glitch', 'Prism Scanner', 'Spectrum Break'] },
  { id: 'particleTeam', category: 'Particles', description: 'Coordinated points flock, connect and lock into living formations.', variants: ['Particle Team', 'Flock Formation', 'Constellation', 'Swarm Sync'] },
  { id: 'particleText', category: 'Particles', description: 'Thousands of independent points sample, scatter and reassemble typography.', variants: ['Particle Text', 'Bitmap Swarm', 'Dissolve Type', 'Assembly Line'] },
  { id: 'stipple', category: 'Particles', description: 'Density becomes tone through animated grains and pointillist fields.', variants: ['Stipple Shader', 'Pointillism', 'Grain Field', 'Cosmic Dust'] },
  { id: 'flowField', category: 'Particles', description: 'Invisible vector currents pull luminous trails through space.', variants: ['Flow Field', 'Current Lines', 'Magnetic Trails', 'Turbulence'] },
  { id: 'orbitSystem', category: 'Particles', description: 'Layered ellipses and satellites create a precise kinetic solar system.', variants: ['Orbit System', 'Atom Shell', 'Galaxy Disc', 'Kinetic Sculpture'] },
  { id: 'vaporType', category: 'Typography', description: 'Letters dissolve into soft volumetric mist without losing their silhouette.', variants: ['Vapor Type', 'Smoke Signal', 'Mist Screen', 'Cloud Nine'] },
  { id: 'elasticType', category: 'Typography', description: 'Independent letters stretch, rebound and ripple with spring-like timing.', variants: ['Elastic Type', 'Jelly Letters', 'Bounce Club', 'Spring Message'] },
  { id: 'textMorph', category: 'Typography', description: 'Words transition through sliced masks, kinetic offsets and fluid states.', variants: ['Text Morph', 'Slice Shift', 'Kinetic Type', 'Fluid Alphabet'] },
  { id: 'gravityType', category: 'Typography', description: 'Characters fall, swing and orbit under playful simulated forces.', variants: ['Gravity Type', 'Letter Rain', 'Pendulum Type', 'Orbital Alphabet'] },
  { id: 'asciiRipple', category: 'Typography', description: 'A living character grid turns waves and data streams into readable motion.', variants: ['ASCII Ripple', 'Matrix Rain', 'Terminal Wave', 'Data Stream'] },
  { id: 'dither', category: 'Generative', description: 'Ordered thresholds transform continuous waves into animated bitmap texture.', variants: ['Pixel Dither', 'Bayer Field', 'Glitch Quantize', 'Bitmap Storm'] },
  { id: 'infiniteGrid', category: 'Generative', description: 'A perspective lattice travels beyond the frame and never reaches an edge.', variants: ['Infinite Grid', 'Perspective Runway', 'Warp Matrix', 'Mosaic Drift'] },
  { id: 'halftone', category: 'Generative', description: 'Dot radii respond to waves and distance like a living print screen.', variants: ['Halftone Dots', 'Pop Art Field', 'Newsprint Wave', 'Dot Vortex'] },
  { id: 'swirlBlend', category: 'Generative', description: 'Hundreds of curved strokes blend into silk, ink and liquid marble.', variants: ['Swirl Blend', 'Silk Current', 'Vortex Ink', 'Marble Flow'] },
  { id: 'fractal', category: 'Generative', description: 'Recursive structures branch, fold and iterate into mathematical landscapes.', variants: ['Fractal Tree', 'Recursive Triangles', 'Julia Orbit', 'Mandel Threads'] },
  { id: 'elasticReel', category: 'Scenes', description: 'Layered ribbons stretch like film stock pulled through an invisible projector.', variants: ['Elastic Reel', 'Rubber Ribbon', 'Spline Surf', 'Wave Tape'] },
  { id: 'ripple', category: 'Scenes', description: 'Expanding wavefronts collide, interfere and fade across a dark surface.', variants: ['Pond Ripple', 'Rain Rings', 'Sonar Pulse', 'Interference'] },
  { id: 'depthCard', category: 'Scenes', description: 'Layered planes respond to the pointer with perspective, shadow and depth.', variants: ['Depth Card', 'Hologram Deck', 'Parallax Stack', 'Floating Layers'] },
  { id: 'blurredRays', category: 'Scenes', description: 'Volumetric beams bloom from a moving source into atmospheric light.', variants: ['Blurred Rays', 'God Rays', 'Neon Beam', 'Laser Bloom'] },
  { id: 'warpGrid', category: 'Scenes', description: 'A flexible mesh makes space itself ripple, stretch and rebound.', variants: ['Warp Grid', 'Flag Wave', 'Spacetime Mesh', 'Rubber Universe'] },
  { id: 'metaballs', category: 'Optics', description: 'Liquid luminous bodies merge, separate and refract through a soft optical field.', variants: ['Liquid Metal', 'Metaball Bloom', 'Chrome Droplets', 'Viscous Orbit'] },
  { id: 'refraction', category: 'Optics', description: 'Layered glass cells bend highlights into moving prismatic geometry.', variants: ['Glass Refraction', 'Prism Tiles', 'Cross Reeded', 'Crystal Lens'] },
  { id: 'holographic', category: 'Optics', description: 'A spectral wireframe cloth catches animated bands of iridescent light.', variants: ['Holographic Cloth', 'Foil Cascade', 'Iridescent Membrane', 'Spectral Silk'] },
  { id: 'stainedGlass', category: 'Optics', description: 'Jittered translucent cells form a living stained-glass mosaic.', variants: ['Stained Glass', 'Cathedral Cells', 'Glass Mosaic', 'Fractured Light'] },
  { id: 'lightVeils', category: 'Optics', description: 'Soft translucent curtains fold into atmospheric ribbons of light.', variants: ['Light Veils', 'Neon Organza', 'Solar Curtain', 'Ghost Fabric'] },
  { id: 'dotGlobe', category: 'Particles', description: 'A rotating sphere of projected points reveals continents, meridians and orbiting data.', variants: ['Dot Globe', 'Meridian Cloud', 'Data Planet', 'Orbital Map'] },
  { id: 'voxelCube', category: 'Particles', description: 'Projected voxel faces assemble, fracture and ripple through three-dimensional space.', variants: ['Voxel Cube', 'Pixel Monolith', 'Obsidian Rift', 'Voxel Wave'] },
  { id: 'neuralNetwork', category: 'Particles', description: 'Layered neurons fire travelling impulses through a living computational graph.', variants: ['Neural Cathedral', 'Synapse Network', 'Signal Brain', 'Impulse Layers'] },
  { id: 'physicsDrop', category: 'Particles', description: 'Playful geometric bodies fall, collide and rebound with weighted timing.', variants: ['Physics Drop', 'Gravity Confetti', 'Bounce Chamber', 'Kinetic Toys'] },
  { id: 'sparkTrails', category: 'Particles', description: 'Timed bursts throw sparks into curved trails, gravity and afterglow.', variants: ['Spark Trails', 'Firework Engine', 'Comet Shower', 'Ember Bloom'] },
  { id: 'kineticRing', category: 'Typography', description: 'Characters wrap around a rotating three-dimensional ring with depth and perspective.', variants: ['Kinetic Ring', 'Type Carousel', 'Circular Headline', 'Orbital Message'] },
  { id: 'cutoutType', category: 'Typography', description: 'A tactile collage of letters jumps, rotates and snaps into editorial formations.', variants: ['Cutout Type', 'Ransom Collage', 'Paper Letters', 'Sticker Type'] },
  { id: 'asciiType', category: 'Typography', description: 'Typography is rasterized into glowing character cells and terminal scanlines.', variants: ['ASCII Type', 'Terminal Headline', 'Monospace Glow', 'Character Raster'] },
  { id: 'waveType', category: 'Typography', description: 'Letters travel along elastic curves with individual scale, rotation and phase.', variants: ['Wave Type', 'Sine Headline', 'Typographic Flag', 'Wavy Chorus'] },
  { id: 'glitchType', category: 'Typography', description: 'Sliced type channels tear, resync and flash through controlled signal errors.', variants: ['Glitch Type', 'Signal Tear', 'RGB Headline', 'Datamosh Type'] },
  { id: 'reactionDiffusion', category: 'Generative', description: 'Reaction-inspired thresholds grow organic spots, coral and cellular contours.', variants: ['Reaction Field', 'Coral Growth', 'Cellular Bloom', 'Organic Spots'] },
  { id: 'curlNoise', category: 'Generative', description: 'Advected lines curl around invisible vortices into fluid generative drawings.', variants: ['Curl Noise', 'Vortex Lines', 'Advected Ink', 'Fluid Filaments'] },
  { id: 'moire', category: 'Generative', description: 'Interfering line and ring frequencies produce shimmering mathematical patterns.', variants: ['Moire Interference', 'Phase Rings', 'Frequency Mesh', 'Optical Beat'] },
  { id: 'circuitBoard', category: 'Generative', description: 'Orthogonal traces route pulses between processors, nodes and electric junctions.', variants: ['Circuit Board', 'Pulse Mainframe', 'Neural PCB', 'Electric Routes'] },
  { id: 'crystalGrowth', category: 'Generative', description: 'Branching mineral needles and faceted shards grow into rotating crystalline structures.', variants: ['Crystal Growth', 'Quartz Garden', 'Mineral Fracture', 'Frozen Geometry'] },
  { id: 'tunnelRush', category: 'Scenes', description: 'Nested portals and velocity streaks pull the camera through an endless tunnel.', variants: ['Tunnel Rush', 'Vortex Corridor', 'Hyperdrive', 'Infinite Portal'] },
  { id: 'oceanWaves', category: 'Scenes', description: 'Layered wave surfaces, foam and reflections move beneath a glowing horizon.', variants: ['Ocean Waves', 'Midnight Tide', 'Bioluminescent Bay', 'Solar Sea'] },
  { id: 'cloudscape', category: 'Scenes', description: 'Soft volumetric clouds drift across an atmospheric sky with pointer parallax.', variants: ['Cloudscape', 'Sky Drift', 'Cumulus Engine', 'Stratosphere'] },
  { id: 'terrainFlyover', category: 'Scenes', description: 'A procedural elevation mesh rolls toward the viewer like a low-poly flight.', variants: ['Terrain Flyover', 'Wireframe Valley', 'Low Poly Range', 'Neon Canyon'] },
  { id: 'auroraSky', category: 'Scenes', description: 'Layered polar ribbons shimmer above a star field with atmospheric depth.', variants: ['Aurora Sky', 'Polar Lights', 'Northern Veil', 'Celestial Bands'] },
] as const satisfies readonly FamilyMeta[];

export type RendererId = typeof families[number]['id'];

export interface FxDefinition {
  id: string;
  number: number;
  name: string;
  family: RendererId;
  category: FxCategory;
  variant: number;
  description: string;
  sourceIdea: boolean;
}

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const fxCatalog: FxDefinition[] = families.flatMap((family, familyIndex) =>
  family.variants.map((name, variant) => ({
    id: `${family.id}-${slug(name)}`,
    number: familyIndex * 4 + variant + 1,
    name,
    family: family.id,
    category: family.category,
    variant,
    description: `${name}. ${family.description}`,
    sourceIdea: familyIndex < 20 && variant === 0,
  })),
);

export interface FxPalette {
  id: string;
  name: string;
  bg: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
}

export const fxPalettes: FxPalette[] = [
  { id: 'acid', name: 'Acid Forest', bg: '#050806', primary: '#d6ff5f', secondary: '#7653e8', accent: '#50e6ff', text: '#f4ffe9' },
  { id: 'solar', name: 'Solar Flare', bg: '#0c0604', primary: '#ff6438', secondary: '#ffbf69', accent: '#ff3d81', text: '#fff4e8' },
  { id: 'ice', name: 'Deep Current', bg: '#03080d', primary: '#70e1ff', secondary: '#4776ff', accent: '#b6f7ff', text: '#eefbff' },
  { id: 'violet', name: 'Ultraviolet', bg: '#08050e', primary: '#c88cff', secondary: '#5b4bff', accent: '#ff77d4', text: '#f9f1ff' },
  { id: 'candy', name: 'Cyber Candy', bg: '#0c050a', primary: '#ff70b7', secondary: '#6ce5d8', accent: '#ffe066', text: '#fff5fa' },
  { id: 'mono', name: 'X-Ray', bg: '#050505', primary: '#f5f5f5', secondary: '#777777', accent: '#ffffff', text: '#ffffff' },
];

export const getFxById = (id: string) => fxCatalog.find((effect) => effect.id === id) ?? fxCatalog[0];
