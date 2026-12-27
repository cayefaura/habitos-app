import React from 'react';
import { View } from 'react-native';

/**
 * Símbolo de rimba: tres piedras (elipses) apiladas, de mayor a menor, como en el logo de marca.
 * Cada elipse es un círculo aplastado en vertical, así se ve igual en iOS y Android sin librerías.
 */
const PIEDRAS = [
  { ancho: 0.57, alto: 0.215 }, // arriba
  { ancho: 0.8, alto: 0.29 },
  { ancho: 1, alto: 0.36 }, // abajo
];
const HUECO = 0.075;

export function Piedras({ ancho = 56, color }: { ancho?: number; color: string }) {
  return (
    <View style={{ width: ancho, alignItems: 'center', gap: ancho * HUECO }} accessibilityElementsHidden importantForAccessibility="no">
      {PIEDRAS.map((p, i) => {
        const w = ancho * p.ancho;
        const h = ancho * p.alto;
        return (
          <View key={i} style={{ width: w, height: h }}>
            <View
              style={{
                position: 'absolute',
                top: (h - w) / 2,
                width: w,
                height: w,
                borderRadius: w / 2,
                backgroundColor: color,
                transform: [{ scaleY: h / w }],
              }}
            />
          </View>
        );
      })}
    </View>
  );
}
