import {
  CormorantGaramond_600SemiBold,
  CormorantGaramond_700Bold,
} from '@expo-google-fonts/cormorant-garamond';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Tabs } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { ProveedorDatos } from '../datos/almacen';
import { Bienvenida } from '../componentes/Bienvenida';
import { Texto } from '../componentes/Texto';
import { colores } from '../tema';

SplashScreen.preventAutoHideAsync();

const etiqueta = (texto: string) =>
  function Etiqueta({ focused }: { focused: boolean }) {
    return (
      <Texto variante={focused ? 'negrita' : 'medio'} style={{ fontSize: 14, color: focused ? colores.tinta : colores.tintaSuave }}>
        {texto}
      </Texto>
    );
  };

export default function Layout() {
  const [fuentesListas, errorFuentes] = useFonts({
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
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
          tabBarStyle: { backgroundColor: colores.tarjeta, borderTopColor: colores.borde },
          tabBarShowLabel: false,
        }}>
        <Tabs.Screen name="index" options={{ tabBarIcon: etiqueta('Hoy') }} />
        <Tabs.Screen name="calendario" options={{ tabBarIcon: etiqueta('Calendario') }} />
        <Tabs.Screen name="ajustes" options={{ tabBarIcon: etiqueta('Ajustes') }} />
        <Tabs.Screen name="editar" options={{ href: null, tabBarStyle: { display: 'none' } }} />
      </Tabs>
      <Bienvenida />
    </ProveedorDatos>
  );
}
