import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Share, Switch, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Aparece } from '../componentes/Aparece';
import { Logo } from '../componentes/Logo';
import { Contador, Segmentado } from '../componentes/Controles';
import { PoliticaPrivacidad } from '../componentes/PoliticaPrivacidad';
import { Texto } from '../componentes/Texto';
import { useDatos } from '../datos/almacen';
import { cancelarRecordatorio, programarRecordatorio } from '../datos/recordatorio';
import { limpiarNombre } from '../logic/saludo';
import { colores, fuentes, sombra } from '../tema';

const dos = (n: number) => String(n).padStart(2, '0');

function Seccion({ titulo, orden, children }: { titulo: string; orden: number; children: React.ReactNode }) {
  return (
    <Aparece orden={orden}>
      <View style={[{ backgroundColor: colores.tarjeta, borderRadius: 20, borderWidth: 1, borderColor: colores.borde, padding: 18, gap: 14 }, sombra]}>
        <Texto variante="titulo" style={{ fontSize: 26 }}>{titulo}</Texto>
        {children}
      </View>
    </Aparece>
  );
}

function Boton({ texto, onPress, peligro }: { texto: string; onPress: () => void; peligro?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: peligro ? 'transparent' : colores.almendra, borderWidth: peligro ? 1.5 : 0, borderColor: colores.peligro }}>
      <Texto variante="medio" style={{ color: peligro ? colores.peligro : colores.tinta }}>{texto}</Texto>
    </Pressable>
  );
}

export default function Ajustes() {
  const { ajustes, setAjuste, exportarDatos, borrarTodo } = useDatos();
  const [politica, setPolitica] = useState(false);

  const activo = ajustes.recordatorio_activo === '1';
  const [h, m] = (ajustes.recordatorio_hora ?? '21:00').split(':').map(Number);
  const minutosOpciones = ['00', '15', '30', '45'] as const;
  const minutoValor = (minutosOpciones as readonly string[]).includes(dos(m)) ? dos(m) : '00';

  const guardarHora = async (hora: number, minuto: number) => {
    await setAjuste('recordatorio_hora', `${dos(hora)}:${dos(minuto)}`);
    if (activo) await programarRecordatorio(hora, minuto);
  };

  const alternar = async (valor: boolean) => {
    if (valor) {
      const ok = await programarRecordatorio(h, m);
      if (!ok) {
        Alert.alert('Permiso necesario', 'Para avisarte necesito permiso de notificaciones. Puedes activarlo en los ajustes de tu teléfono.');
        return;
      }
      await setAjuste('recordatorio_activo', '1');
    } else {
      await cancelarRecordatorio();
      await setAjuste('recordatorio_activo', '0');
    }
  };

  const exportar = async () => {
    const texto = await exportarDatos();
    await Share.share({ message: texto, title: 'Mis datos de hábitos' });
  };

  const borrar = () => {
    Alert.alert(
      '¿Borrar todos mis datos?',
      'Se eliminarán tus hábitos, tus registros y tus ajustes. No se puede deshacer. Si quieres conservarlos, exporta antes.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Borrar todo', style: 'destructive', onPress: () => borrarTodo() },
      ],
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colores.fondo }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Texto variante="titulo" style={{ fontSize: 40 }}>Ajustes</Texto>

        <Seccion titulo="Tu nombre" orden={0}>
          <Texto style={{ color: colores.tintaSuave, lineHeight: 21 }}>
            Así te saludo en la pantalla de inicio. Puede ser un apodo y es opcional.
          </Texto>
          <TextInput
            defaultValue={ajustes.nombre ?? ''}
            onEndEditing={(e) => setAjuste('nombre', limpiarNombre(e.nativeEvent.text))}
            placeholder="Tu nombre o un apodo"
            placeholderTextColor={colores.tintaSuave}
            maxLength={20}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            style={{ height: 50, borderRadius: 16, borderWidth: 1, borderColor: colores.borde, backgroundColor: colores.fondo, paddingHorizontal: 16, fontSize: 16, fontFamily: fuentes.cuerpo, color: colores.tinta }}
          />
        </Seccion>

        <Seccion titulo="Recordatorio diario" orden={1}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Texto style={{ flexShrink: 1 }}>Avisarme cada día a las {dos(h)}:{dos(m)}</Texto>
            <Switch value={activo} onValueChange={alternar} trackColor={{ true: colores.tinta, false: colores.borde }} />
          </View>
          <Texto variante="negrita" style={{ color: colores.acento, fontSize: 12, letterSpacing: 1 }}>HORA</Texto>
          <Contador valor={h} onCambiar={(v) => guardarHora(v, m)} minimo={0} maximo={23} />
          <Segmentado
            opciones={minutosOpciones.map((x) => ({ valor: x, texto: `:${x}` }))}
            valor={minutoValor as (typeof minutosOpciones)[number]}
            onCambiar={(x) => guardarHora(h, Number(x))}
          />
          <Texto style={{ color: colores.tintaSuave, fontSize: 12 }}>El aviso lo genera tu propio teléfono. No pasa por ningún servidor.</Texto>
        </Seccion>

        <Seccion titulo="Tus datos" orden={2}>
          <Texto style={{ color: colores.tintaSuave, lineHeight: 21 }}>
            Todo se guarda solo en este teléfono. Puedes llevarte una copia o borrarlo todo.
          </Texto>
          <Boton texto="Exportar mis datos" onPress={exportar} />
          <Boton texto="Borrar todos mis datos" onPress={borrar} peligro />
        </Seccion>

        <Seccion titulo="Privacidad" orden={3}>
          <Boton texto="Leer la política de privacidad" onPress={() => setPolitica(true)} />
          {ajustes.consentimiento_fecha && (
            <Texto style={{ color: colores.tintaSuave, fontSize: 12 }}>
              Consentimiento dado el {ajustes.consentimiento_fecha.slice(0, 10).split('-').reverse().join('/')}.
            </Texto>
          )}
        </Seccion>

        <View style={{ alignItems: 'center', paddingVertical: 24, gap: 10 }}>
          <Logo tamano={40} expandido />
          <Texto style={{ color: colores.tintaSuave, fontSize: 12 }}>Versión de prueba</Texto>
        </View>
      </ScrollView>
      <PoliticaPrivacidad visible={politica} onCerrar={() => setPolitica(false)} />
    </SafeAreaView>
  );
}
