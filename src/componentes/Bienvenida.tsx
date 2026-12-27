import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDatos } from '../datos/almacen';
import { VERSION_CONSENTIMIENTO } from '../logic/privacidad';
import { limpiarNombre } from '../logic/saludo';
import { colores, fuentes, paleta } from '../tema';
import { Logo } from './Logo';
import { PoliticaPrivacidad } from './PoliticaPrivacidad';
import { Texto } from './Texto';

function Casilla({ marcada, onPress, children }: { marcada: boolean; onPress: () => void; children: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <View style={{ width: 26, height: 26, borderRadius: 8, borderWidth: 1.5, borderColor: colores.tinta, backgroundColor: marcada ? colores.tinta : 'transparent', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        {marcada && <Texto variante="negrita" style={{ color: colores.fondo, fontSize: 15 }}>✓</Texto>}
      </View>
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}

/** Pantalla inicial: consentimiento explícito y confirmación de 16 años o más. Cubre la app hasta que se acepta. */
export function Bienvenida() {
  const { cargado, ajustes, setAjuste } = useDatos();
  const [acepto, setAcepto] = useState(false);
  const [edad, setEdad] = useState(false);
  const [verPolitica, setVerPolitica] = useState(false);
  const [nombre, setNombre] = useState('');
  const insets = useSafeAreaInsets();

  const pendiente = cargado && ajustes.consentimiento_version !== VERSION_CONSENTIMIENTO;
  const puede = acepto && edad;

  const continuar = async () => {
    if (!puede) return;
    await setAjuste('consentimiento_fecha', new Date().toISOString());
    await setAjuste('consentimiento_version', VERSION_CONSENTIMIENTO);
    await setAjuste('edad_16', '1');
    await setAjuste('nombre', limpiarNombre(nombre));
  };

  return (
    <Modal visible={pendiente} animationType="fade" onRequestClose={() => {}}>
      <View style={{ flex: 1, backgroundColor: colores.fondo }}>
        <View style={{ backgroundColor: paleta.moss, paddingTop: insets.top + 28, paddingBottom: 36, alignItems: 'center', borderBottomLeftRadius: 40, borderBottomRightRadius: 40 }}>
          <Logo tono="claro" tamano={64} expandido />
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, gap: 20 }}>
          <Texto variante="titulo" style={{ fontSize: 40 }}>Bienvenida</Texto>
          <Texto variante="frase" style={{ fontSize: 22, lineHeight: 29 }}>
            Aquí vas a anotar tus hábitos a tu ritmo, ver tus rachas y recibir mensajes de ánimo. Sin juicios.
          </Texto>

          <View style={{ backgroundColor: colores.tarjeta, borderRadius: 20, borderWidth: 1, borderColor: colores.borde, padding: 18, gap: 10 }}>
            <Texto variante="titulo" style={{ fontSize: 24 }}>Tus datos son tuyos</Texto>
            <Texto style={{ lineHeight: 22, color: colores.tintaSuave }}>
              Lo que registras puede revelar información sobre tu salud (por ejemplo, tabaco o alcohol), así que te pedimos permiso de forma expresa.
            </Texto>
            <Texto style={{ lineHeight: 22, color: colores.tintaSuave }}>
              Se guarda solo en tu teléfono. No se envía a ningún servidor. Puedes exportarlo o borrarlo todo cuando quieras desde Ajustes.
            </Texto>
            <Pressable onPress={() => setVerPolitica(true)} hitSlop={8} style={{ alignSelf: 'flex-start' }}>
              <Texto variante="medio" style={{ color: colores.acento }}>Leer la política de privacidad</Texto>
            </Pressable>
          </View>

          <View style={{ gap: 8 }}>
            <Texto variante="medio">¿Cómo quieres que te llame? (opcional)</Texto>
            <TextInput
              value={nombre}
              onChangeText={setNombre}
              placeholder="Tu nombre o un apodo"
              placeholderTextColor={colores.tintaSuave}
              maxLength={20}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="done"
              style={{ height: 50, borderRadius: 16, borderWidth: 1, borderColor: colores.borde, backgroundColor: colores.tarjeta, paddingHorizontal: 16, fontSize: 16, fontFamily: fuentes.cuerpo, color: colores.tinta }}
            />
          </View>

          <Casilla marcada={acepto} onPress={() => setAcepto(!acepto)}>
            <Texto style={{ lineHeight: 22 }}>Acepto que la app guarde en mi teléfono los hábitos y registros que yo introduzca.</Texto>
          </Casilla>
          <Casilla marcada={edad} onPress={() => setEdad(!edad)}>
            <Texto style={{ lineHeight: 22 }}>Tengo 16 años o más.</Texto>
          </Casilla>

          <Pressable
            onPress={continuar}
            disabled={!puede}
            style={{ height: 54, borderRadius: 27, backgroundColor: colores.boton, alignItems: 'center', justifyContent: 'center', opacity: puede ? 1 : 0.4 }}>
            <Texto variante="medio" style={{ color: colores.textoBoton, fontSize: 17 }}>Empezar</Texto>
          </Pressable>

          <Texto style={{ color: colores.tintaSuave, fontSize: 12, lineHeight: 18 }}>
            Esta app no da consejo médico. Si necesitas ayuda con el tabaco o el alcohol, habla con un profesional sanitario.
          </Texto>
        </ScrollView>
      </View>
      <PoliticaPrivacidad visible={verPolitica} onCerrar={() => setVerPolitica(false)} />
    </Modal>
  );
}
