export type Ink = { base: string; ink: string; a: string; b: string; c: string };
export type Art = { id: string; name: string; draw: (palette: Ink) => string };
