/**
 * MaqJá Design System — tokens para uso em TypeScript
 * (Leaflet, estilos inline, gráficos). Espelha `src/styles/tokens.css`.
 * Em JSX prefira as classes Tailwind (`bg-green-500`, `text-n-600`...).
 */

export const color = {
  green: { 50: '#EEF6EC', 100: '#D7EBD3', 200: '#B3D9AC', 300: '#84C07A', 400: '#57A44C', 500: '#2E7D32', 600: '#276B2B', 700: '#1F5A24', 800: '#1B4D22', 900: '#12351A' },
  orange: { 50: '#FFF4E5', 100: '#FFE3BF', 200: '#FFCB85', 300: '#FFB04D', 400: '#FD9A1F', 500: '#FB8C00', 600: '#E67A00', 700: '#C26400', 800: '#8F4A00' },
  lime: { 50: '#F4F9E8', 100: '#E4F0C6', 300: '#B9D872', 500: '#93BE37', 700: '#5E7F1C' },
  n: { 0: '#FFFFFF', 25: '#F8FAF6', 50: '#F4F6F3', 100: '#EBEFE9', 200: '#DDE4DB', 300: '#C5CFC4', 400: '#9AA79C', 500: '#738276', 600: '#5B6B5E', 700: '#3D4C40', 800: '#26352A', 900: '#16241A' },
  danger: { 50: '#FDECEC', 500: '#D32F2F', 700: '#A82424' },
  info: { 50: '#E8F1FA', 500: '#1E6FB8' },
  category: { trator: '#2E7D32', pulverizador: '#0E7C7B', implemento: '#8D6E3A', colheitadeira: '#A65F1E' },
} as const;

export const semantic = {
  bgApp: color.n[50],
  bgSurface: color.n[0],
  bgBrand: color.green[500],
  bgBrandSubtle: color.green[50],
  bgAccentSubtle: color.orange[50],
  textPrimary: color.n[900],
  textSecondary: color.n[600],
  textBrand: color.green[500],
  /** Laranja legível (AA) para texto pequeno */
  textAccent: color.orange[700],
  /** Preço: somente ≥ 18px bold */
  textPrice: color.orange[500],
  border: color.n[200],
} as const;

export const space = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80 } as const;
export const radius = { xs: 6, sm: 8, md: 12, lg: 14, xl: 18, '2xl': 24, '3xl': 36, full: 999 } as const;

export const shadow = {
  1: '0 1px 2px rgba(22,36,26,.06)',
  2: '0 2px 12px rgba(22,36,26,.06)',
  3: '0 6px 22px rgba(22,36,26,.10)',
  4: '0 -4px 24px rgba(22,36,26,.12)',
  5: '0 24px 70px rgba(22,36,26,.22)',
  brand: '0 8px 20px rgba(46,125,50,.35)',
} as const;

export const font = {
  display: "'Manrope', 'Inter', system-ui, sans-serif",
  body: "'Inter', system-ui, -apple-system, sans-serif",
} as const;

/** Breakpoints do DS (min-width) */
export const breakpoint = { compact: 0, medium: 600, expanded: 1024, large: 1440 } as const;

/** Valores que mudam entre Mobile e Desktop (variáveis Figma "MaqJá · Layout") */
export const layout = {
  mobile: { margin: 16, gutter: 12, columns: 4, controlHeight: 52, buttonHeight: 52, header: 64, bottomNav: 84 },
  desktop: { margin: 32, gutter: 24, columns: 12, controlHeight: 48, buttonHeight: 44, header: 72, container: 1280 },
} as const;

export const motion = {
  fast: 120,
  base: 250,
  slow: 400,
  easeStandard: [0.4, 0, 0.2, 1],
  easeSpring: [0.34, 1.56, 0.64, 1],
} as const;
