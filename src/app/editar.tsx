import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Contador, Segmentado } from '../componentes/Controles';
import { Texto } from '../componentes/Texto';
import { DatosHabito, useDatos } from '../datos/almacen';
import { metaDemasiadoAlta, metaVigente, Nivel, Periodo, TipoHabito } from '../logic/habitos';
import { PLANTILLAS } from '../logic/plantillas';
import { rangosColor } from '../logic/rangos';
import { colorNivel, colores, fuentes, marcaNivel } from '../tema';

const param = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function Campo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Texto variante="negrita" style={{ color: colores.acento, fontSize: 12, letterSpacing: 1 }}>{titulo.toUpperCase()}</Texto>
      {children}
    </View>
  );
}

function FilaColor({ nivel, nombre, rango }: { nivel: Nivel; nombre: string; rango: string }) {
  const c = colorNivel[nivel];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ minWidth: 118, backgroundColor: c.fondo, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 }}>
        <Texto variante="medio" style={{ color: c.texto, fontSize: 13 }}>{nombre} {marcaNivel[nivel]}</Texto>
      </View>
      <Texto style={{ fontSize: 14 }}>{rango}</Texto>
    </View>
  );
}

export default function Editar() {
  const router = useRouter();
  const { id, plantilla } = useLocalSearchParams<{ id?: string; plantilla?: string }>();
  const { habitos, hoy, guardarHabito, eliminarHabito } = useDatos();

  const existente = habitos.find((h) => h.id === param(id));
  const base = PLANTILLAS.find((p) => p.clave === param(plantilla));
  const vigente = existente ? metaVigente(existente.metas, hoy) : undefined;

  const [nombre, setNombre] = useState(existente?.nombre ?? base?.nombre ?? '');
  const [tipo, setTipo] = useState<TipoHabito>(existente?.tipo ?? base?.tipo ?? 'conseguir');
  const [periodo, setPeriodo] = useState<Periodo>(existente?.periodo ?? base?.periodo ?? 'dia');
  const [control, setControl] = useState<'contador' | 'sino'>(existente?.control ?? base?.control ?? 'contador');
  const [unidad, setUnidad] = useState(existente?.unidad ?? base?.unidad ?? '');
  const [media, setMedia] = useState(vigente?.media ?? base?.media ?? 5);
  const [meta, setMeta] = useState(vigente?.meta ?? base?.meta ?? 1);
  const [guardando, setGuardando] = useState(false);

  const rangos = rangosColor(tipo, media, meta);
  const aviso = metaDemasiadoAlta(tipo, media, meta);
  const cuando = periodo === 'semana' ? 'por semana' : 'al día';
  const valido = nombre.trim().length > 0;

  const guardar = async () => {
    if (!valido || guardando) return;
    setGuardando(true);
    const datos: DatosHabito = { id: existente?.id, nombre, tipo, periodo, control, unidad, media, meta };
    await guardarHabito(datos);
    router.back();
  };

  const borrar = () => {
    if (!existente) return;
    Alert.alert('¿Eliminar este hábito?', 'Se borrarán también todos sus registros. No se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await eliminarHabito(existente.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colores.fondo }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 22 }} keyboardShouldPersistTaps="handled">
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Texto variante="titulo" style={{ fontSize: 38 }}>{existente ? 'Editar hábito' : 'Nuevo hábito'}</Texto>
            <Pressable onPress={() => router.back()} hitSlop={12}>
              <Texto variante="medio" style={{ color: colores.tintaSuave }}>Cancelar</Texto>
            </Pressable>
          </View>

          <Campo titulo="Nombre">
            <TextInput
              value={nombre}
              onChangeText={setNombre}
              placeholder="Por ejemplo: Tabaco, Agua, Leer"
              placeholderTextColor={colores.tintaSuave}
              maxLength={30}
              style={{ backgroundColor: colores.tarjeta, borderWidth: 1, borderColor: colores.borde, borderRadius: 14, height: 48, paddingHorizontal: 14, fontSize: 16, fontFamily: fuentes.cuerpo, color: colores.tinta }}
            />
          </Campo>

          <Campo titulo="Tipo">
            <Segmentado
              opciones={[{ valor: 'evitar', texto: 'Evitar' }, { valor: 'conseguir', texto: 'Conseguir' }]}
              valor={tipo}
              onCambiar={setTipo}
            />
            <Texto style={{ color: colores.tintaSuave, fontSize: 13 }}>
              {tipo === 'evitar' ? 'Para reducir algo (tabaco, alcohol): cuanto menos, mejor.' : 'Para lograr algo (agua, deporte, tu hobby): cuanto más, mejor.'}
            </Texto>
          </Campo>

          <Campo titulo="Se cuenta">
            <Segmentado
              opciones={[{ valor: 'dia', texto: 'Al día' }, { valor: 'semana', texto: 'A la semana' }]}
              valor={periodo}
              onCambiar={setPeriodo}
            />
          </Campo>

          <Campo titulo="Cómo lo registras">
            <Segmentado
              opciones={[{ valor: 'contador', texto: 'Contador' }, { valor: 'sino', texto: 'Sí / No' }]}
              valor={control}
              onCambiar={setControl}
            />
          </Campo>

          <Campo titulo="Unidad (opcional)">
            <TextInput
              value={unidad}
              onChangeText={setUnidad}
              placeholder="cigarrillos, vasos, días…"
              placeholderTextColor={colores.tintaSuave}
              maxLength={20}
              style={{ backgroundColor: colores.tarjeta, borderWidth: 1, borderColor: colores.borde, borderRadius: 14, height: 48, paddingHorizontal: 14, fontSize: 16, fontFamily: fuentes.cuerpo, color: colores.tinta }}
            />
          </Campo>

          {tipo === 'evitar' && (
            <Campo titulo={`Media inicial (${cuando})`}>
              <Contador valor={media} onCambiar={setMedia} />
              <Texto style={{ color: colores.tintaSuave, fontSize: 13 }}>Lo que solías hacer antes de empezar. Por encima de esto, el día es rojo.</Texto>
            </Campo>
          )}

          <Campo titulo={`Mi meta (${cuando})`}>
            <Contador valor={meta} onCambiar={setMeta} />
            <Texto style={{ color: colores.tintaSuave, fontSize: 13 }}>
              {tipo === 'evitar' ? 'Hasta aquí es súper verde. La fijas tú, a tu ritmo.' : 'Al llegar aquí es súper verde.'}
            </Texto>
          </Campo>

          <Campo titulo="Así se verán tus colores">
            <View style={{ backgroundColor: colores.tarjeta, borderRadius: 16, borderWidth: 1, borderColor: colores.borde, padding: 14, gap: 10 }}>
              <FilaColor nivel="superverde" nombre="Súper verde" rango={rangos.superverde} />
              <FilaColor nivel="verde" nombre="Verde" rango={rangos.verde} />
              <FilaColor nivel="rojo" nombre="Rojo" rango={rangos.rojo} />
            </View>
            {aviso && (
              <View style={{ backgroundColor: colores.almendra, borderRadius: 12, padding: 12 }}>
                <Texto style={{ color: colores.acento, fontSize: 13, lineHeight: 19 }}>
                  Tu meta es igual o mayor que tu media, así que no quedará ningún día en verde. Puedes bajar la meta para tener un paso intermedio.
                </Texto>
              </View>
            )}
          </Campo>

          <Texto style={{ color: colores.tintaSuave, fontSize: 13, lineHeight: 19 }}>
            Los cambios de media y meta valen desde hoy. Tu historial conserva la meta que tenía cada día.
          </Texto>

          <Pressable
            onPress={guardar}
            disabled={!valido || guardando}
            style={{ height: 54, borderRadius: 27, backgroundColor: colores.boton, alignItems: 'center', justifyContent: 'center', opacity: !valido || guardando ? 0.4 : 1 }}>
            <Texto variante="medio" style={{ color: colores.textoBoton, fontSize: 17 }}>Guardar</Texto>
          </Pressable>

          {existente && (
            <Pressable onPress={borrar} style={{ alignItems: 'center', paddingVertical: 8 }}>
              <Texto variante="medio" style={{ color: colores.peligro }}>Eliminar hábito</Texto>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
