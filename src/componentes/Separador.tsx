import React from 'react';
import { View } from 'react-native';
import { colores } from '../tema';

/** Línea fina y discreta para separar zonas sin recargar la pantalla. */
export function Separador() {
  return <View style={{ height: 1, backgroundColor: colores.borde, opacity: 0.8 }} />;
}
