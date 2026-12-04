import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, S, T } from '@/theme';
import { TAB_BAR_SPACE } from './NotchTabBar';

/** Standard tab screen: large title + scrollable content that clears the floating tab bar. */
export function Screen({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: insets.top + S.md, paddingBottom: insets.bottom + TAB_BAR_SPACE, paddingHorizontal: S.lg }}
      keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={T.h1}>{title}</Text>
        {right}
      </View>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: S.lg, minHeight: 44 },
});
