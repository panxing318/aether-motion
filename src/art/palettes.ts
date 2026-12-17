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
  {
    id: 'acid',
    name: 'Acid Forest',
    bg: '#050806',
    primary: '#d6ff5f',
    secondary: '#7653e8',
    accent: '#50e6ff',
    text: '#f4ffe9',
  },
  {
    id: 'solar',
    name: 'Solar Flare',
    bg: '#0c0604',
    primary: '#ff6438',
    secondary: '#ffbf69',
    accent: '#ff3d81',
    text: '#fff4e8',
  },
  {
    id: 'ice',
    name: 'Deep Current',
    bg: '#03080d',
    primary: '#70e1ff',
    secondary: '#4776ff',
    accent: '#b6f7ff',
    text: '#eefbff',
  },
  {
    id: 'violet',
    name: 'Ultraviolet',
    bg: '#08050e',
    primary: '#c88cff',
    secondary: '#5b4bff',
    accent: '#ff77d4',
    text: '#f9f1ff',
  },
  {
    id: 'candy',
    name: 'Cyber Candy',
    bg: '#0c050a',
    primary: '#ff70b7',
    secondary: '#6ce5d8',
    accent: '#ffe066',
    text: '#fff5fa',
  },
  {
    id: 'mono',
    name: 'X-Ray',
    bg: '#050505',
    primary: '#f5f5f5',
    secondary: '#777777',
    accent: '#ffffff',
    text: '#ffffff',
  },
];
