import { Nivel } from './logic/habitos';

export const colores = {
  fondo: '#EFECE7',
  tinta: '#2E3B2B',
  tintaSuave: '#6B7968',
  tarjeta: '#F8F6F1',
  borde: '#DDD5C8',
  almendra: '#EADED0',
  acento: '#6B4F35',
  peligro: '#A4402D',
};

export const colorNivel: Record<Nivel, { fondo: string; texto: string }> = {
  superverde: { fondo: '#ACB087', texto: '#2E3B2B' },
  verde: { fondo: '#DADDC3', texto: '#2E3B2B' },
  rojo: { fondo: '#A4402D', texto: '#FFFFFF' },
  sin_dato: { fondo: '#E3DACD', texto: '#6B7968' },
};

export const marcaNivel: Record<Nivel, string> = { superverde: '★', verde: '', rojo: '▲', sin_dato: '' };

/** Nombres con los que se registran las fuentes en _layout.tsx. */
export const fuentes = {
  titulo: 'CormorantGaramond_600SemiBold',
  tituloFuerte: 'CormorantGaramond_700Bold',
  cuerpo: 'DMSans_400Regular',
  medio: 'DMSans_500Medium',
  negrita: 'DMSans_700Bold',
};
