import { useCallback, useEffect, useRef } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import WebView, { type WebViewNavigation } from 'react-native-webview';

// ponytail: swap for your production domain before building
const SITE_URL = 'https://leetcode-tracking-system-phi.vercel.app/';

function Browser() {
  const insets = useSafeAreaInsets();
  const webviewRef = useRef<WebView>(null);
  const canGoBack = useRef(false);

  const handleNavStateChange = useCallback((nav: WebViewNavigation) => {
    canGoBack.current = nav.canGoBack;
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack.current) {
        webviewRef.current?.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />
      <WebView
        ref={webviewRef}
        source={{ uri: SITE_URL }}
        onNavigationStateChange={handleNavStateChange}
        pullToRefreshEnabled
        startInLoadingState
        allowsBackForwardNavigationGestures
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Browser />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
