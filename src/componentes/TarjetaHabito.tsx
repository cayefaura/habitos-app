import React from 'react';
import { Pressable, View } from 'react-native';
import { HabitoApp } from '../datos/almacen';
import { resumir } from '../logic/calendario';
import { metaVigente } from '../logic/habitos';
import { colores } from '../tema';
import { ChipNivel } from './ChipNivel';
import { ControlRegistro } from './ControlRegistro';
import { Texto } from './Texto';

interface Props {
  habito: HabitoApp;
  registros: Record<string, number>;
  hoy: string;
  onCambiar: (valor: number) => void;
  onEditar: () => void;
}

export function TarjetaHabito({ habito, registros, hoy, onCambiar, onEditar }: Props) {
  const resumen = resumir(habito, registros, hoy);
  const ultima = resumen.unidades[resumen.unidades.length - 1];
  const meta = metaVigente(habito.metas, hoy);
  const valorHoy = registros[hoy];
  const semanal = habito.periodo === 'semana';
  const unidadRacha = semanal ? 'semanas' : 'días';
  const cada = semanal ? 'por semana' : 'al día';
  const u = habito.unidad ? ` ${habito.unidad}` : '';

  const textoMeta = !meta
    ? ''
    : habito.tipo === 'evitar'
      ? `Meta: hasta ${meta.meta}${u} ${cada} · antes: ${meta.media}`
      : `Meta: ${meta.meta}${u} ${cada}`;

  return (
    <View style={{ backgroundColor: colores.tarjeta, borderRadius: 20, borderWidth: 1, borderColor: colores.borde, padding: 18, gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <Texto variante="titulo" style={{ fontSize: 28, flexShrink: 1 }}>{habito.nombre}</Texto>
        <ChipNivel nivel={resumen.nivelActual} enCurso={ultima?.enCurso} />
      </View>

      <Texto style={{ color: colores.tintaSuave, fontSize: 13 }}>{textoMeta}</Texto>

      <ControlRegistro control={habito.control} valor={valorHoy} onCambiar={onCambiar} />

      {semanal && meta && (
        <Texto style={{ fontSize: 14 }}>Esta semana: {ultima?.enCurso ? (ultima.valor ?? 0) : 0} de {meta.meta}</Texto>
      )}

      <View style={{ backgroundColor: colores.almendra, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 }}>
        <Texto style={{ color: colores.acento, fontSize: 13 }}>
          Racha: {resumen.rachas.actual} {unidadRacha} · Mejor: {resumen.rachas.mejor} · Total: {resumen.rachas.total}
        </Texto>
      </View>

      <Pressable onPress={onEditar} hitSlop={10} style={{ alignSelf: 'flex-start' }}>
        <Texto variante="medio" style={{ color: colores.acento, fontSize: 13 }}>✎ Editar meta</Texto>
      </Pressable>
    </View>
  );
}
