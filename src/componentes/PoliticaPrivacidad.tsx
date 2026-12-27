import React from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TEXTO_POLITICA } from '../logic/privacidad';
import { colores } from '../tema';
import { Texto } from './Texto';

export function PoliticaPrivacidad({ visible, onCerrar }: { visible: boolean; onCerrar: () => void }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCerrar}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colores.fondo }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 }}>
          <Texto variante="titulo" style={{ fontSize: 32, flexShrink: 1 }}>Privacidad</Texto>
          <Pressable onPress={onCerrar} hitSlop={12}>
            <Texto variante="medio" style={{ color: colores.acento }}>Cerrar</Texto>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 18 }}>
          {TEXTO_POLITICA.map((b) => (
            <View key={b.titulo} style={{ gap: 4 }}>
              <Texto variante="titulo" style={{ fontSize: 22 }}>{b.titulo}</Texto>
              <Texto style={{ lineHeight: 22, color: colores.tintaSuave }}>{b.texto}</Texto>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
