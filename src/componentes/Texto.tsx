import React from 'react';
import { Text, TextProps } from 'react-native';
import { colores, fuentes } from '../tema';

type Variante = 'titulo' | 'frase' | 'marca' | 'cuerpo' | 'medio' | 'negrita';

const FAMILIA: Record<Variante, string> = {
  titulo: fuentes.titulo,
  frase: fuentes.frase,
  marca: fuentes.marca,
  cuerpo: fuentes.cuerpo,
  medio: fuentes.medio,
  negrita: fuentes.negrita,
};

/** Texto con las fuentes de la app (Cormorant Garamond para títulos y números, DM Sans para el resto). */
export function Texto({ variante = 'cuerpo', style, ...resto }: TextProps & { variante?: Variante }) {
  return (
    <Text
      {...resto}
      style={[
        { fontFamily: FAMILIA[variante], color: colores.tinta, fontSize: 15 },
        variante === 'titulo' || variante === 'frase' || variante === 'marca' ? { fontVariant: ['lining-nums'] } : null,
        style,
      ]}
    />
  );
}
