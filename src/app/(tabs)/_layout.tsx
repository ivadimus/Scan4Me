import { Tabs } from 'expo-router/js-tabs';

import { NotchTabBar } from '@/components/NotchTabBar';
import { C } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <NotchTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="files" />
      <Tabs.Screen name="tools" />
      <Tabs.Screen name="me" />
    </Tabs>
  );
}
