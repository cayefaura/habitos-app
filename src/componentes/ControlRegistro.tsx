import React from 'react';
import { Pressable, View } from 'react-native';
import { colores } from '../tema';
import { Contador } from './Controles';
import { Texto } from './Texto';

function BotonSiNo({ texto, onPress, activo }: { texto: string; onPress: () => void; activo: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ minWidth: 64, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, backgroundColor: activo ? colores.tinta : colores.almendra }}>
      <Texto variante="medio" style={{ fontSize: 17, color: activo ? colores.fondo : colores.tinta }}>{texto}</Texto>
    </Pressable>
  );
}

/** Control para registrar un valor: contador o Sí / No según el hábito. */
export function ControlRegistro({ control, valor, onCambiar }: { control: 'contador' | 'sino'; valor: number | undefined; onCambiar: (v: number) => void }) {
  if (control === 'contador') return <Contador valor={valor ?? 0} onCambiar={onCambiar} />;
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <BotonSiNo texto="Sí" onPress={() => onCambiar(1)} activo={valor === 1} />
      <BotonSiNo texto="No" onPress={() => onCambiar(0)} activo={valor === 0} />
    </View>
  );
}
