import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Texto } from '../componentes/Texto';
import { TarjetaHabito } from '../componentes/TarjetaHabito';
import { useDatos } from '../datos/almacen';
import { resumir } from '../logic/calendario';
import { fechaLarga } from '../logic/fechas';
import { mensajeDelDia } from '../logic/mensajes';
import { PLANTILLAS } from '../logic/plantillas';
import { colores } from '../tema';

export default function Hoy() {
  const { cargado, hoy, habitos, registros, setValor } = useDatos();
  const router = useRouter();
  const niveles = habitos.map((h) => resumir(h, registros[h.id] ?? {}, hoy).nivelActual);

  const nuevo = (plantilla?: string) => router.push({ pathname: '/editar', params: plantilla ? { plantilla } : {} });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colores.fondo }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View style={{ gap: 2 }}>
          <Texto variante="titulo" style={{ fontSize: 44 }}>Hoy</Texto>
          <Texto style={{ color: colores.tintaSuave }}>{fechaLarga(hoy)}</Texto>
        </View>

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

        {habitos.map((h) => (
          <TarjetaHabito
            key={h.id}
            habito={h}
            registros={registros[h.id] ?? {}}
            hoy={hoy}
            onCambiar={(v) => setValor(h.id, hoy, v)}
            onEditar={() => router.push({ pathname: '/editar', params: { id: h.id } })}
          />
        ))}

        {cargado && (
          <Pressable
            onPress={() => nuevo()}
            style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: colores.tintaSuave, borderRadius: 20, height: 56, alignItems: 'center', justifyContent: 'center' }}>
            <Texto variante="medio" style={{ color: colores.tintaSuave }}>+ Añadir hábito</Texto>
          </Pressable>
        )}

        {habitos.length > 0 && (
          <View style={{ backgroundColor: colores.almendra, borderRadius: 20, padding: 18, gap: 6 }}>
            <Texto variante="negrita" style={{ color: colores.acento, fontSize: 12, letterSpacing: 1 }}>MENSAJE DE HOY</Texto>
            <Texto style={{ fontSize: 16, lineHeight: 24 }}>{mensajeDelDia(niveles)}</Texto>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
