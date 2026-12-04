// Native capture: Apple VisionKit document camera (live edge detection,
// perspective correction, multi-page batch) via react-native-document-scanner-plugin.
// Loaded lazily: the native module only exists in a dev/production build, not in Expo Go or on web.
import { Alert } from 'react-native';

export async function scanPages(): Promise<string[]> {
  let mod: typeof import('react-native-document-scanner-plugin');
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('react-native-document-scanner-plugin');
  } catch {
    Alert.alert('Сканер недоступен', 'Камера-сканер работает только в установленной сборке приложения (не в Expo Go).');
    return [];
  }
  const res = await mod.default.scanDocument({
    croppedImageQuality: 95,
    responseType: mod.ResponseType.ImageFilePath,
  });
  if (res.status === 'cancel' || !res.scannedImages?.length) return [];
  return res.scannedImages.map((p) => (p.startsWith('file://') ? p : `file://${p}`));
}
