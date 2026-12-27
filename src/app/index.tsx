import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Aparece } from '../componentes/Aparece';
import { Piedras } from '../componentes/Piedras';
import { Separador } from '../componentes/Separador';
import { Texto } from '../componentes/Texto';
import { TarjetaHabito } from '../componentes/TarjetaHabito';
import { useDatos } from '../datos/almacen';
import { resumir } from '../logic/calendario';
import { fechaLarga } from '../logic/fechas';
import { mensajeDelDia } from '../logic/mensajes';
import { frase, titulo } from '../logic/saludo';
import { PLANTILLAS } from '../logic/plantillas';
import { colores, paleta, sombra } from '../tema';

export default function Hoy() {
  const { cargado, hoy, habitos, registros, setValor, ajustes } = useDatos();
  const router = useRouter();

  const registradosHoy = habitos.filter((h) => registros[h.id]?.[hoy] !== undefined);
  const hayRojo = registradosHoy.some((h) => resumir(h, registros[h.id] ?? {}, hoy).nivelActual === 'rojo');

  const nuevo = (plantilla?: string) => router.push({ pathname: '/editar', params: plantilla ? { plantilla } : {} });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colores.fondo }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <Texto variante="titulo" style={{ fontSize: 40, lineHeight: 44, flexShrink: 1 }}>{titulo(ajustes.nombre)}</Texto>
            <View style={{ paddingTop: 8 }}><Piedras ancho={30} color={paleta.moss} /></View>
          </View>
          <Texto variante="frase" style={{ fontSize: 22, lineHeight: 28 }}>
            {frase({ habitos: habitos.length, registradosHoy: registradosHoy.length, hayRojo }, hoy)}
          </Texto>
          <Texto style={{ color: colores.tintaSuave, fontSize: 13, marginTop: 4 }}>{fechaLarga(hoy)}</Texto>
        </View>
        <Separador />

        {cargado && habitos.length === 0 && (
          <View style={{ backgroundColor: colores.tarjeta, borderRadius: 20, borderWidth: 1, borderColor: colores.borde, padding: 18, gap: 12 }}>
            <Texto variante="titulo" style={{ fontSize: 26 }}>Empecemos por tu primer hábito</Texto>
            <Texto style={{ color: colores.tintaSuave, lineHeight: 21 }}>
              Elige una sugerencia o crea el tuyo. Tú decides tu punto de partida y tu meta, y podrás cambiarlos cuando quieras.
            </Texto>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {PLANTILLAS.map((p) => (
                <Pressable key={p.clave} onPress={() => nuevo(p.clave)} style={{ backgroundColor: colores.almendra, borderRadius: 18, paddingHorizontal: 14, height: 36, justifyContent: 'center' }}>
                  <Texto variante="medio" style={{ fontSize: 14 }}>{p.nombre}</Texto>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {habitos.map((h, i) => (
          <Aparece key={h.id} orden={i}>
          <TarjetaHabito
            habito={h}
            registros={registros[h.id] ?? {}}
            hoy={hoy}
            onCambiar={(v) => setValor(h.id, hoy, v)}
            onEditar={() => router.push({ pathname: '/editar', params: { id: h.id } })}
          />
          </Aparece>
        ))}

        {cargado && (
          <Pressable
            onPress={() => nuevo()}
            style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: colores.tintaSuave, borderRadius: 20, height: 56, alignItems: 'center', justifyContent: 'center' }}>
            <Texto variante="medio" style={{ color: colores.tintaSuave }}>+ Añadir hábito</Texto>
          </Pressable>
        )}

        {habitos.length > 0 && (
          <Aparece orden={habitos.length}>
            <View style={[{ backgroundColor: colores.almendra, borderRadius: 20, padding: 20, gap: 8 }, sombra]}>
              <Texto variante="negrita" style={{ color: colores.acento, fontSize: 12, letterSpacing: 1 }}>MENSAJE DE HOY</Texto>
              <Texto variante="frase" style={{ fontSize: 21, lineHeight: 28 }}>{mensajeDelDia(habitos, registros, hoy)}</Texto>
            </View>
          </Aparece>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
