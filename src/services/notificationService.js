import PushNotification from 'react-native-push-notification';
import { Platform } from 'react-native';

export const configureNotifications = () => {
  PushNotification.configure({
    onNotification: function (notification) {
      console.log('NOTIFICATION RECEIVED:', notification);
    },
    requestPermissions: true,
  });

  // Using 'reminder-channel-v2' to ensure fresh settings for sound/vibration
  PushNotification.createChannel(
    {
      channelId: 'reminder-channel-v2',
      channelName: 'Voice Reminders',
      channelDescription: 'Notifications for your voice memos',
      playSound: true,
      soundName: 'default',
      importance: 4,
      vibrate: true,
    },
    created => console.log(`Channel created: ${created}`),
  );
};

export const scheduleAlarm = (id, message, date) => {
  const numericId = Number(id) % 2147483647;
  const scheduledDate = new Date(date);

  // Safety: If date is invalid, do nothing
  if (isNaN(scheduledDate.getTime())) return;

  PushNotification.localNotificationSchedule({
    channelId: 'reminder-channel-v2',
    id: numericId,
    title: '⏰ Voice Reminder',
    message: message,
    date: scheduledDate,
    allowWhileIdle: true,
    priority: 'high',
    importance: 'high',

    /* VIBRATION SETTINGS */
    vibrate: true,
    vibration: 800,
    vibrationPattern: [0, 500, 200, 500], // Wait, Vibrate, Wait, Vibrate

    /* IOS ONLY */
    playSound: true,
    soundName: 'default',
  });
};

export const parseVoiceDate = voiceInput => {
  // If voiceInput is already a Date object, return it
  if (voiceInput instanceof Date) return voiceInput;

  // Simple logic for "5:30 PM" style strings
  const now = new Date();
  const [time, modifier] = voiceInput.split(' '); // Split "5:30" and "PM"
  let [hours, minutes] = time.split(':');

  if (hours === '12') hours = '00';
  if (modifier.toUpperCase() === 'PM') hours = parseInt(hours, 10) + 12;

  now.setHours(hours);
  now.setMinutes(minutes);
  now.setSeconds(0);

  return now;
};
