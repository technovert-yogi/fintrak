import { Platform, PermissionsAndroid } from 'react-native';
import { smsApi } from './api';

let isListening = false;
let pollInterval: ReturnType<typeof setInterval> | null = null;
let lastProcessedTimestamp: number = Date.now();

async function requestSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;

  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_SMS,
      {
        title: 'SMS Permission',
        message: 'Fintrak needs access to your SMS messages to auto-track transactions from your bank.',
        buttonPositive: 'Allow',
        buttonNegative: 'Deny',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
}

async function processSmsMessage(body: string): Promise<void> {
  try {
    await smsApi.parse(body);
  } catch {
    // Silently fail - don't interrupt user experience
  }
}

/**
 * On Android, uses react-native-get-sms-android to poll for new SMS.
 * On iOS, SMS reading is not available - shows a notice.
 */
export async function startSmsListener(): Promise<void> {
  if (isListening) return;

  if (Platform.OS === 'ios') {
    return;
  }

  const hasPermission = await requestSmsPermission();
  if (!hasPermission) return;

  isListening = true;
  lastProcessedTimestamp = Date.now();

  try {
    const SmsAndroid = require('react-native-get-sms-android').default;

    pollInterval = setInterval(() => {
      const filter = {
        box: 'inbox',
        minDate: lastProcessedTimestamp,
        maxCount: 20,
      };

      SmsAndroid.list(
        JSON.stringify(filter),
        (_fail: string) => {},
        (_count: number, smsList: string) => {
          try {
            const messages = JSON.parse(smsList);
            for (const msg of messages) {
              if (msg.body && msg.date > lastProcessedTimestamp) {
                processSmsMessage(msg.body);
              }
            }
            if (messages.length > 0) {
              lastProcessedTimestamp = Math.max(
                ...messages.map((m: { date: number }) => m.date),
                lastProcessedTimestamp,
              );
            }
          } catch {
            // Parse error
          }
        },
      );
    }, 30_000);
  } catch {
    isListening = false;
  }
}

export function stopSmsListener(): void {
  if (pollInterval) {
    clearInterval(pollInterval);
    pollInterval = null;
  }
  isListening = false;
}

export function isSmsListenerActive(): boolean {
  return isListening;
}

export function isSmsAvailable(): boolean {
  return Platform.OS === 'android';
}
