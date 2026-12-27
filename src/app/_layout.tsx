import {
  CormorantGaramond_400Regular,
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_500Medium,
} from '@expo-google-fonts/cormorant-garamond';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Tabs } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { ProveedorDatos } from '../datos/almacen';
import { Bienvenida } from '../componentes/Bienvenida';
import { IconoTab } from '../componentes/IconoTab';
import { Texto } from '../componentes/Texto';
import { colores } from '../tema';

SplashScreen.preventAutoHideAsync();

const pestana = (icono: 'hoy' | 'calendario' | 'ajustes', texto: string) =>
  function Pestana({ focused }: { focused: boolean }) {
    const color = focused ? colores.tinta : colores.tintaSuave;
    return (
      <View style={{ alignItems: 'center', gap: 4, width: 90 }}>
        <IconoTab tipo={icono} color={color} />
        <Texto variante={focused ? 'medio' : 'cuerpo'} style={{ fontSize: 11, letterSpacing: 0.4, color }}>{texto}</Texto>
      </View>
    );
  };

export default function Layout() {
  const [fuentesListas, errorFuentes] = useFonts({
    CormorantGaramond_400Regular,
    CormorantGaramond_400Regular_Italic,
    CormorantGaramond_500Medium,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  useEffect(() => {
    if (fuentesListas || errorFuentes) SplashScreen.hideAsync();
  }, [fuentesListas, errorFuentes]);

  if (!fuentesListas && !errorFuentes) return null;

  return (
    <ProveedorDatos>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { backgroundColor: colores.fondo, borderTopColor: colores.borde, borderTopWidth: 1, height: 68, paddingTop: 10, elevation: 0 },
          tabBarShowLabel: false,
        }}>
        <Tabs.Screen name="index" options={{ tabBarIcon: pestana('hoy', 'Hoy') }} />
        <Tabs.Screen name="calendario" options={{ tabBarIcon: pestana('calendario', 'Calendario') }} />
        <Tabs.Screen name="ajustes" options={{ tabBarIcon: pestana('ajustes', 'Ajustes') }} />
        <Tabs.Screen name="editar" options={{ href: null, tabBarStyle: { display: 'none' } }} />
      </Tabs>
      <Bienvenida />
    </ProveedorDatos>
  );
}
