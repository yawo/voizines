import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';

/** Add next Thursday 10:00 ritual (45 min) to the phone calendar. */
export async function addRitualToCalendar(): Promise<string> {
  if (Platform.OS === 'web') return 'web';
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== 'granted') return 'denied';
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const target =
    calendars.find((c) => c.allowsModifications && c.isPrimary) ??
    calendars.find((c) => c.allowsModifications);
  if (!target) return 'none';
  const start = new Date();
  start.setDate(start.getDate() + ((4 - start.getDay() + 7) % 7 || 7));
  start.setHours(10, 0, 0, 0);
  const end = new Date(start.getTime() + 45 * 60 * 1000);
  await Calendar.createEventAsync(target.id, {
    title: 'Balade poussette — Le Cercle des Voisines',
    startDate: start,
    endDate: end,
    notes: 'Arrive quand tu peux, on t’attend 10 minutes. Plan B café si pluie.',
    alarms: [{ relativeOffset: -60 }],
  });
  return 'added';
}
