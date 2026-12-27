import React from 'react';
import { Pressable, View } from 'react-native';
import { colores } from '../tema';
import { Texto } from './Texto';

export function Segmentado<T extends string>({
  opciones, valor, onCambiar,
}: { opciones: { valor: T; texto: string }[]; valor: T; onCambiar: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colores.almendra, borderRadius: 14, padding: 3 }}>
      {opciones.map((o) => {
        const activo = o.valor === valor;
        return (
          <Pressable
            key={o.valor}
            onPress={() => onCambiar(o.valor)}
            style={{ flex: 1, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: activo ? colores.tinta : 'transparent' }}>
            <Texto variante="medio" style={{ color: activo ? colores.fondo : colores.tinta }}>{o.texto}</Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Contador({ valor, onCambiar, minimo = 0, maximo = 999 }: { valor: number; onCambiar: (v: number) => void; minimo?: number; maximo?: number }) {
  const boton = (texto: string, nuevo: number, deshabilitado: boolean) => (
    <Pressable
      onPress={() => onCambiar(nuevo)}
      disabled={deshabilitado}
      style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colores.almendra, opacity: deshabilitado ? 0.4 : 1 }}>
      <Texto variante="medio" style={{ fontSize: 22 }}>{texto}</Texto>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
      {boton('−', valor - 1, valor <= minimo)}
      <Texto variante="titulo" style={{ fontSize: 34, minWidth: 48, textAlign: 'center' }}>{valor}</Texto>
      {boton('+', valor + 1, valor >= maximo)}
    </View>
  );
}
