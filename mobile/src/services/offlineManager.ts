import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { Alert, Platform } from 'react-native';

let isOffline = false;
let unsubscribe: (() => void) | null = null;

function handleConnectivityChange(state: NetInfoState) {
  const wasOffline = isOffline;
  isOffline = !state.isConnected;

  if (isOffline && !wasOffline) {
    Alert.alert(
      'No Connection',
      'You are offline. Some features may not work until you reconnect.',
      [{ text: 'OK' }],
    );
  }
}

export function startNetworkMonitor() {
  if (unsubscribe) return;
  unsubscribe = NetInfo.addEventListener(handleConnectivityChange);
}

export function stopNetworkMonitor() {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
}

export function getIsOffline() {
  return isOffline;
}
