export interface GarmentData {
  name: string;
  price: string;
  brand?: string;
  size?: string;
  condition: string;
  description: string;
  era?: string;
  style?: string;
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  font: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  style: {
    fontFamily: string;
    fontSize: string;
    fontWeight: string;
    textShadow?: string;
  };
}

export const THEMES: Theme[] = [
  {
    id: '60s',
    name: '60s Psychedelic',
    description: 'Groovy colors and psychedelic vibes',
    font: 'Psychedelic',
    colors: {
      primary: '#FF6B6B',
      secondary: '#4ECDC4',
      accent: '#45B7D1',
      background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4, #45B7D1)',
    },
    style: {
      fontFamily: 'cursive',
      fontSize: '2rem',
      fontWeight: 'bold',
      textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
    },
  },
  {
    id: '70s',
    name: '70s Disco',
    description: 'Bold disco vibes with metallic accents',
    font: 'Disco',
    colors: {
      primary: '#FFD700',
      secondary: '#FF1493',
      accent: '#00CED1',
      background: 'linear-gradient(45deg, #FFD700, #FF1493, #00CED1)',
    },
    style: {
      fontFamily: 'fantasy',
      fontSize: '1.8rem',
      fontWeight: 'bold',
      textShadow: '1px 1px 2px rgba(255,255,255,0.5)',
    },
  },
  {
    id: '80s',
    name: '80s Neon',
    description: 'Electric neon colors and bold typography',
    font: 'Neon',
    colors: {
      primary: '#FF00FF',
      secondary: '#00FFFF',
      accent: '#FFFF00',
      background: 'linear-gradient(45deg, #FF00FF, #00FFFF, #FFFF00)',
    },
    style: {
      fontFamily: 'monospace',
      fontSize: '2.2rem',
      fontWeight: '900',
      textShadow: '0 0 10px currentColor',
    },
  },
  {
    id: '90s',
    name: '90s Grunge',
    description: 'Raw, edgy aesthetic with muted tones',
    font: 'Grunge',
    colors: {
      primary: '#8B4513',
      secondary: '#696969',
      accent: '#DC143C',
      background: 'linear-gradient(45deg, #8B4513, #696969, #DC143C)',
    },
    style: {
      fontFamily: 'serif',
      fontSize: '1.6rem',
      fontWeight: 'bold',
      textShadow: '2px 2px 0px rgba(0,0,0,0.8)',
    },
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean, modern aesthetic',
    font: 'Minimal',
    colors: {
      primary: '#000000',
      secondary: '#FFFFFF',
      accent: '#808080',
      background: 'linear-gradient(45deg, #000000, #FFFFFF, #808080)',
    },
    style: {
      fontFamily: 'sans-serif',
      fontSize: '1.4rem',
      fontWeight: '300',
    },
  },
  {
    id: 'vintage',
    name: 'Vintage',
    description: 'Classic vintage charm',
    font: 'Vintage',
    colors: {
      primary: '#8B4513',
      secondary: '#F5DEB3',
      accent: '#D2691E',
      background: 'linear-gradient(45deg, #8B4513, #F5DEB3, #D2691E)',
    },
    style: {
      fontFamily: 'serif',
      fontSize: '1.8rem',
      fontWeight: '400',
      textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
    },
  },
];
