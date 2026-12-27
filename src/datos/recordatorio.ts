import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const CANAL = 'recordatorio';
const TEXTO = { title: 'Tu momento del día', body: '¿Cómo ha ido hoy? Anótalo en un minuto: cada paso cuenta.' };

/** Programa un aviso diario a esa hora. Devuelve false si la usuaria no concede el permiso. */
export const programarRecordatorio = async (hora: number, minuto: number): Promise<boolean> => {
  let permiso = await Notifications.getPermissionsAsync();
  if (!permiso.granted) permiso = await Notifications.requestPermissionsAsync();
  if (!permiso.granted) return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, { name: 'Recordatorio diario', importance: Notifications.AndroidImportance.DEFAULT });
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: TEXTO,
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: hora, minute: minuto, channelId: CANAL },
  });
  return true;
};

export const cancelarRecordatorio = async (): Promise<void> => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};
