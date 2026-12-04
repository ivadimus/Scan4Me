// Messages between the bundled web UI (prototype/index.html) and native iOS/Android features.
// Web → native: window.ReactNativeWebView.postMessage(JSON.stringify({ type, ... }))
// Native → web: webview.injectJavaScript(...)  (window.__nativeScan)
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

export type WebMessage =
  | { type: 'save'; filename: string; mime: string; b64: string }
  | { type: 'scan' }
  | { type: 'theme'; light: boolean };

export function parseMessage(raw: string): WebMessage | null {
  try {
    const m = JSON.parse(raw);
    return m && typeof m.type === 'string' ? (m as WebMessage) : null;
  } catch {
    return null;
  }
}

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Writes a file the web UI produced (PDF / JPG / PNG) to the cache and opens the system share sheet. */
export async function saveAndShare(m: Extract<WebMessage, { type: 'save' }>): Promise<void> {
  const safe = m.filename.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'Scan4Me';
  const file = new File(Paths.cache, safe);
  if (file.exists) file.delete();
  file.create();
  file.write(b64ToBytes(m.b64));
  if (!(await Sharing.isAvailableAsync())) {
    Alert.alert('Sharing isn’t available on this device');
    return;
  }
  await Sharing.shareAsync(file.uri, {
    mimeType: m.mime,
    UTI: m.mime === 'application/pdf' ? 'com.adobe.pdf' : m.mime === 'image/png' ? 'public.png' : 'public.jpeg',
    dialogTitle: safe,
  });
}

/** Opens the system document camera (VisionKit on iOS): live edge detection, perspective fix, multi-page. Returns data URLs. */
export async function scanPages(): Promise<string[]> {
  let mod: typeof import('react-native-document-scanner-plugin');
  try {
    // Lazy: the native module only exists in a development/production build, not in Expo Go.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    mod = require('react-native-document-scanner-plugin');
  } catch {
    Alert.alert('Scanner unavailable', 'The document camera works in the installed app, not in Expo Go.');
    return [];
  }
  const res = await mod.default.scanDocument({
    croppedImageQuality: 90,
    responseType: mod.ResponseType.Base64,
  });
  if (res.status === 'cancel' || !res.scannedImages?.length) return [];
  return res.scannedImages.map((b) => (b.startsWith('data:') ? b : `data:image/jpeg;base64,${b}`));
}
