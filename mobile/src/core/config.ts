import { Platform } from 'react-native';

// Set to true while building UI without a reachable backend.
// Flip to false when the API is available again (emulator: 10.0.2.2, device: LAN IP).
export const USE_STATIC_DATA = true;

// Android emulator reaches the host machine via 10.0.2.2.
// Replace with your machine's LAN IP when testing on a physical device,
// or with your deployed API URL for production builds.
export const API_BASE_URL = Platform.select({
  android: 'http://10.0.2.2:8000/api/v1',
  ios: 'http://127.0.0.1:8000/api/v1',
  default: 'http://127.0.0.1:8000/api/v1',
})!;
