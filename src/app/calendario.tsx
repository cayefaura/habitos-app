import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Texto } from '../componentes/Texto';
import { useDatos } from '../datos/almacen';
import { nivelEnFecha, nivelGeneralEnFecha, resumir } from '../logic/calendario';
import { NOMBRES_MES, crearFecha, diasDelMes, huecosInicio, mesAnterior, mesSiguiente } from '../logic/fechas';
import { Nivel } from '../logic/habitos';
import { colorNivel, colores, marcaNivel } from '../tema';

const CABECERA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export default function Calendario() {
  const { hoy, habitos, registros } = useDatos();
  const [anio, setAnio] = useState(Number(hoy.slice(0, 4)));
  const [mes, setMes] = useState(Number(hoy.slice(5, 7)));
  const [seleccion, setSeleccion] = useState<string>('general');

  const resumenes = useMemo(
    () => habitos.map((h) => ({ habito: h, resumen: resumir(h, registros[h.id] ?? {}, hoy) })),
    [habitos, registros, hoy],
  );
  const actual = resumenes.find((r) => r.habito.id === seleccion);

  const nivelDia = (fecha: string): Nivel => {
    if (fecha > hoy) return 'sin_dato';
    return actual
      ? nivelEnFecha(actual.resumen.unidades, fecha)
      : nivelGeneralEnFecha(resumenes.map((r) => r.resumen), fecha);
  };

  const celdas: (number | null)[] = [
    ...Array(huecosInicio(anio, mes)).fill(null),
    ...Array.from({ length: diasDelMes(anio, mes) }, (_, i) => i + 1),
  ];

  const cambiarMes = (f: typeof mesAnterior) => {
    const n = f(anio, mes);
    setAnio(n.anio);
    setMes(n.mes);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colores.fondo }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Texto variante="titulo" style={{ fontSize: 44 }}>Calendario</Texto>

        {habitos.length === 0 && (
          <Texto style={{ color: colores.tintaSuave, lineHeight: 22 }}>
            Aún no tienes hábitos. Añade el primero en la pestaña Hoy y aquí verás tus colores y tus rachas.
          </Texto>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {[{ id: 'general', nombre: 'General' }, ...habitos.map((h) => ({ id: h.id, nombre: h.nombre }))].map((o) => (
            <Pressable
              key={o.id}
              onPress={() => setSeleccion(o.id)}
              style={{
                paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center',
                backgroundColor: seleccion === o.id ? colores.tinta : colores.almendra,
              }}>
              <Texto variante="medio" style={{ color: seleccion === o.id ? colores.fondo : colores.tinta }}>{o.nombre}</Texto>
            </Pressable>
          ))}
        </ScrollView>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={() => cambiarMes(mesAnterior)} hitSlop={12}><Texto style={{ fontSize: 28 }}>‹</Texto></Pressable>
          <Texto variante="titulo" style={{ fontSize: 26 }}>
            {NOMBRES_MES[mes - 1]} {anio}
          </Texto>
          <Pressable onPress={() => cambiarMes(mesSiguiente)} hitSlop={12}><Texto style={{ fontSize: 28 }}>›</Texto></Pressable>
        </View>

        <View style={{ flexDirection: 'row' }}>
          {CABECERA.map((d) => (
            <Texto key={d} style={{ flex: 1, textAlign: 'center', color: colores.tintaSuave, fontSize: 12 }}>{d}</Texto>
          ))}
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {celdas.map((dia, i) => {
            if (dia === null) return <View key={`h${i}`} style={{ width: `${100 / 7}%`, height: 48 }} />;
            const fecha = crearFecha(anio, mes, dia);
            const nivel = nivelDia(fecha);
            const c = colorNivel[nivel];
            return (
              <View key={fecha} style={{ width: `${100 / 7}%`, height: 48, padding: 2 }}>
                <View style={{
                  flex: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: c.fondo,
                  borderWidth: fecha === hoy ? 2 : 0, borderColor: colores.tinta, opacity: fecha > hoy ? 0.45 : 1,
                }}>
                  <Texto variante="medio" style={{ color: c.texto, fontSize: 14 }}>{dia}</Texto>
                  {marcaNivel[nivel] !== '' && <Texto style={{ color: c.texto, fontSize: 9 }}>{marcaNivel[nivel]}</Texto>}
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {(['superverde', 'verde', 'rojo', 'sin_dato'] as Nivel[]).map((n) => (
            <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: colorNivel[n].fondo }} />
              <Texto style={{ color: colores.tintaSuave, fontSize: 12 }}>
                {n === 'superverde' ? 'Súper verde ★' : n === 'verde' ? 'Verde' : n === 'rojo' ? 'Rojo ▲' : 'Sin datos'}
              </Texto>
            </View>
          ))}
        </View>

        {actual && (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[
              { v: actual.resumen.rachas.actual, t: `${actual.habito.periodo === 'semana' ? 'semanas' : 'días'} de racha` },
              { v: actual.resumen.rachas.mejor, t: 'mejor racha' },
              { v: actual.resumen.rachas.total, t: `${actual.habito.periodo === 'semana' ? 'semanas' : 'días'} buenos` },
            ].map((s) => (
              <View key={s.t} style={{ flex: 1, backgroundColor: colores.tarjeta, borderRadius: 16, borderWidth: 1, borderColor: colores.borde, padding: 12, alignItems: 'center' }}>
                <Texto variante="titulo" style={{ fontSize: 34 }}>{s.v}</Texto>
                <Texto style={{ color: colores.tintaSuave, fontSize: 12, textAlign: 'center' }}>{s.t}</Texto>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
