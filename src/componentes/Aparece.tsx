import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleProp, ViewStyle } from 'react-native';

interface Props {
  children: React.ReactNode;
  /** Posición en la lista: cada elemento entra un poco después que el anterior. */
  orden?: number;
  style?: StyleProp<ViewStyle>;
}

/** Entrada suave (aparece y sube un poco). Si el teléfono tiene "reducir movimiento", aparece sin animar. */
export function Aparece({ children, orden = 0, style }: Props) {
  const [progreso] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let cancelado = false;
    let animacion: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reducir) => {
      if (cancelado) return;
      if (reducir) {
        progreso.setValue(1);
        return;
      }
      animacion = Animated.timing(progreso, {
        toValue: 1,
        duration: 420,
        delay: Math.min(orden, 8) * 80,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });
      animacion.start();
    });
    return () => {
      cancelado = true;
      animacion?.stop();
    };
  }, [orden, progreso]);

  return (
    <Animated.View
      style={[
        style,
        { opacity: progreso, transform: [{ translateY: progreso.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] },
      ]}>
      {children}
    </Animated.View>
  );
}
