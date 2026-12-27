import React from 'react';
import { View } from 'react-native';
import { Nivel } from '../logic/habitos';
import { colorNivel } from '../tema';
import { Texto } from './Texto';

const ETIQUETA: Record<Nivel, string> = {
  superverde: 'Súper verde ★',
  verde: 'Verde',
  rojo: 'Rojo ▲',
  sin_dato: 'Sin registrar',
};

export function ChipNivel({ nivel, enCurso }: { nivel: Nivel; enCurso?: boolean }) {
  const c = colorNivel[nivel];
  const texto = nivel === 'sin_dato' && enCurso ? 'En curso' : ETIQUETA[nivel];
  return (
    <View style={{ backgroundColor: c.fondo, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
      <Texto variante="medio" style={{ color: c.texto, fontSize: 13 }}>{texto}</Texto>
    </View>
  );
}
