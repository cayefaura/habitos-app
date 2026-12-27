import { Nivel } from './logic/habitos';

/** Paleta de la marca rimba (identidad visual). */
export const paleta = {
  moss: '#8C916C',
  earth: '#95714F',
  sand: '#C7AF98',
  almond: '#E7DED0',
  forest: '#34382E',
  sage: '#A4A58A',
  mist: '#D8DBC9',
  cream: '#F5F0E7',
} as const;

/** Colores de uso en la app (todas las pantallas leen de aquí). */
export const colores = {
  fondo: paleta.cream, // fondo principal
  tinta: paleta.forest, // textos
  tintaSuave: '#6B6F5C', // texto secundario (Forest aclarado para mantener contraste sobre Cream y Almond)
  tarjeta: paleta.almond, // tarjetas y superficies
  borde: '#D6C7B4', // línea fina (Sand aclarado)
  almendra: paleta.mist, // superficies secundarias dentro de una tarjeta
  acento: '#7A5A3D', // Earth oscurecido: texto de acento legible
  acentoSuave: paleta.sage,
  boton: paleta.moss, // botones principales
  textoBoton: paleta.forest,
  peligro: '#A5513C',
};

export const colorNivel: Record<Nivel, { fondo: string; texto: string }> = {
  superverde: { fondo: paleta.moss, texto: paleta.forest },
  verde: { fondo: paleta.mist, texto: paleta.forest },
  rojo: { fondo: '#A5513C', texto: '#FFFFFF' },
  sin_dato: { fondo: '#E2D6C6', texto: '#5E624F' },
};

export const marcaNivel: Record<Nivel, string> = { superverde: '★', verde: '', rojo: '▲', sin_dato: '' };

/** Nombres con los que se registran las fuentes en _layout.tsx. */
export const fuentes = {
  titulo: 'CormorantGaramond_500Medium', // títulos y números grandes
  marca: 'CormorantGaramond_400Regular', // logotipo "rimba"
  frase: 'CormorantGaramond_400Regular_Italic', // frases inspiradoras
  cuerpo: 'DMSans_400Regular',
  medio: 'DMSans_500Medium',
  negrita: 'DMSans_700Bold',
};

/** Sombra muy suave de las tarjetas (iOS usa shadow*, Android usa elevation). */
export const sombra = {
  shadowColor: paleta.forest,
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

/** Velo oscuro detrás de las hojas que suben desde abajo. */
export const velo = 'rgba(52,56,46,0.35)';
