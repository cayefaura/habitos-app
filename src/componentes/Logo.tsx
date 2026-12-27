import React from 'react';
import { View } from 'react-native';
import { paleta } from '../tema';
import { Piedras } from './Piedras';
import { Texto } from './Texto';

interface Props {
  /** oscuro: sobre fondo claro. claro: sobre verde Moss. */
  tono?: 'oscuro' | 'claro';
  /** Tamaño del texto "rimba"; el resto se escala a partir de él. */
  tamano?: number;
  /** Con espacio de sobra, añade "at your own pace" debajo de GROW. */
  expandido?: boolean;
  /** Solo las piedras (para iconos y espacios pequeños). */
  soloSimbolo?: boolean;
}

/**
 * Logo de rimba: piedras + "rimba" (Cormorant Garamond Regular) + descriptor en DM Sans con espaciado amplio.
 * Solo: GROWTH. Expandido: GROW + "at your own pace" (así se lee como frase).
 */
export function Logo({ tono = 'oscuro', tamano = 56, expandido = false, soloSimbolo = false }: Props) {
  const texto = tono === 'oscuro' ? '#6B6E4D' : paleta.almond; // verde oliva del logotipo
  const piedras = tono === 'oscuro' ? paleta.moss : paleta.almond;

  if (soloSimbolo) return <Piedras ancho={tamano} color={piedras} />;

  return (
    <View style={{ alignItems: 'center' }} accessible accessibilityLabel={expandido ? 'rimba, grow at your own pace' : 'rimba growth'}>
      <Piedras ancho={tamano * 0.9} color={piedras} />
      <Texto variante="marca" style={{ fontSize: tamano, lineHeight: tamano * 1.15, color: texto, marginTop: tamano * 0.14 }}>rimba</Texto>
      <Texto variante="medio" style={{ fontSize: tamano * 0.2, letterSpacing: tamano * 0.16, color: texto, marginTop: tamano * 0.04, paddingLeft: tamano * 0.16 }}>{expandido ? 'GROW' : 'GROWTH'}</Texto>
      {expandido && (
        <Texto variante="frase" style={{ fontSize: tamano * 0.36, color: texto, marginTop: tamano * 0.22 }}>at your own pace</Texto>
      )}
    </View>
  );
}
