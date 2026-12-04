import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import WebView, { type WebViewMessageEvent } from 'react-native-webview';

import { PROTOTYPE_HTML } from '@/generated/prototypeHtml';
import { parseMessage, saveAndShare, scanPages } from '@/native/bridge';

// Pretend origin so IndexedDB / localStorage get a stable, persistent home.
const BASE_URL = 'https://app.scan4me.local/';

export default function App() {
  const web = useRef<WebView<object>>(null);
  const [light, setLight] = useState(false);

  const onMessage = async (e: WebViewMessageEvent) => {
    const m = parseMessage(e.nativeEvent.data);
    if (!m) return;
    try {
      if (m.type === 'theme') setLight(m.light);
      else if (m.type === 'save') await saveAndShare(m);
      else if (m.type === 'scan') {
        const pages = await scanPages();
        if (pages.length) web.current?.injectJavaScript(`window.__nativeScan(${JSON.stringify(pages)});true;`);
      }
    } catch (err) {
      Alert.alert('Something went wrong', String((err as Error)?.message ?? err));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: light ? '#DDE2E9' : '#12151B' }}>
      <StatusBar style={light ? 'dark' : 'light'} />
      <WebView<object>
        ref={web}
        source={{ html: PROTOTYPE_HTML, baseUrl: BASE_URL }}
        originWhitelist={['*']}
        onMessage={onMessage}
        javaScriptEnabled
        domStorageEnabled
        bounces={false}
        overScrollMode="never"
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        allowsInlineMediaPlayback
        mediaCapturePermissionGrantType="grant"
        setSupportMultipleWindows={false}
        hideKeyboardAccessoryView
        style={{ flex: 1, backgroundColor: 'transparent' }}
        onShouldStartLoadWithRequest={(req) => {
          if (req.url === 'about:blank' || req.url.startsWith(BASE_URL) || req.url.startsWith('data:') || req.url.startsWith('blob:')) return true;
          Linking.openURL(req.url).catch(() => {});
          return false;
        }}
      />
    </View>
  );
}
