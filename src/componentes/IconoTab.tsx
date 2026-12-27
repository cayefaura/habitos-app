import React from 'react';
import { View } from 'react-native';

const TRAZO = 1.5;

/** Iconos de trazo fino para las pestañas, dibujados con formas simples (sin librerías de iconos). */
export function IconoTab({ tipo, color }: { tipo: 'hoy' | 'calendario' | 'ajustes'; color: string }) {
  const caja = { width: 24, height: 24 } as const;

  if (tipo === 'hoy') {
    // un brote: círculo fino con un punto dentro
    return (
      <View style={[caja, { alignItems: 'center', justifyContent: 'center' }]}>
        <View style={{ width: 20, height: 20, borderRadius: 10, borderWidth: TRAZO, borderColor: color, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
        </View>
      </View>
    );
  }

  if (tipo === 'calendario') {
    return (
      <View style={caja}>
        <View style={{ position: 'absolute', left: 2, top: 4, width: 20, height: 18, borderRadius: 5, borderWidth: TRAZO, borderColor: color }} />
        <View style={{ position: 'absolute', left: 2, top: 9, width: 20, height: TRAZO, backgroundColor: color }} />
        <View style={{ position: 'absolute', left: 7, top: 1, width: TRAZO, height: 5, borderRadius: 1, backgroundColor: color }} />
        <View style={{ position: 'absolute', left: 15.5, top: 1, width: TRAZO, height: 5, borderRadius: 1, backgroundColor: color }} />
      </View>
    );
  }

  // ajustes: dos líneas con pomo
  return (
    <View style={caja}>
      <View style={{ position: 'absolute', left: 2, top: 7, width: 20, height: TRAZO, backgroundColor: color }} />
      <View style={{ position: 'absolute', left: 14, top: 4, width: 7, height: 7, borderRadius: 4, borderWidth: TRAZO, borderColor: color, backgroundColor: 'transparent' }} />
      <View style={{ position: 'absolute', left: 2, top: 16, width: 20, height: TRAZO, backgroundColor: color }} />
      <View style={{ position: 'absolute', left: 4, top: 13, width: 7, height: 7, borderRadius: 4, borderWidth: TRAZO, borderColor: color, backgroundColor: 'transparent' }} />
    </View>
  );
}
