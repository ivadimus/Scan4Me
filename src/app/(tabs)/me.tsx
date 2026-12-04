import Constants from 'expo-constants';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { FILTERS } from '@/lib/filters';
import { useDocs } from '@/lib/library';
import { updateSettings, useSettings } from '@/lib/settings';
import { C, R, S, T } from '@/theme';

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && { color: '#04121F' }]}>{label}</Text>
    </Pressable>
  );
}

export default function Me() {
  const settings = useSettings();
  const docs = useDocs();
  const pages = docs.reduce((n, d) => n + d.pages.length, 0);

  return (
    <Screen title="Профиль">
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{docs.length}</Text>
          <Text style={T.small}>документов</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{pages}</Text>
          <Text style={T.small}>страниц</Text>
        </View>
      </View>

      <Text style={[T.caption, styles.label]}>ФИЛЬТР ПО УМОЛЧАНИЮ</Text>
      <View style={styles.chips}>
        {FILTERS.map((f) => (
          <Chip key={f.id} label={f.label} active={settings.defaultFilter === f.id} onPress={() => updateSettings({ defaultFilter: f.id })} />
        ))}
      </View>

      <Text style={[T.caption, styles.label]}>РАЗМЕР СТРАНИЦЫ PDF</Text>
      <View style={styles.chips}>
        {(['A4', 'Letter'] as const).map((s) => (
          <Chip key={s} label={s} active={settings.pageSize === s} onPress={() => updateSettings({ pageSize: s })} />
        ))}
      </View>

      <Text style={[T.small, { marginTop: S.xxl, textAlign: 'center' }]}>
        Scan4Me {Constants.expoConfig?.version ?? ''} · всё хранится только на этом iPhone
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: S.sm },
  stat: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, padding: S.lg, gap: 2 },
  statNum: { fontSize: 28, fontWeight: '800', color: C.text },
  label: { marginTop: S.xl, marginBottom: S.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  chip: { paddingHorizontal: 14, height: 36, borderRadius: R.pill, backgroundColor: C.surface, justifyContent: 'center' },
  chipActive: { backgroundColor: C.cyan },
  chipText: { color: C.text, fontWeight: '600', fontSize: 14 },
});
