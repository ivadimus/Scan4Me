import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Doc } from '@/lib/library';
import { C, R, T } from '@/theme';
import { Icon } from './Icon';

function formatDate(ts: number) {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}, ${p(d.getHours())}:${p(d.getMinutes())}`;
}

const pagesLabel = (n: number) => {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} страница`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} страницы`;
  return `${n} страниц`;
};

export function DocRow({ doc, onLongPress }: { doc: Doc; onLongPress?: () => void }) {
  return (
    <Pressable
      onPress={() => router.push(`/doc/${doc.id}`)}
      onLongPress={onLongPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: C.surfaceHi }]}>
      <View style={styles.thumb}>
        {doc.thumbUri ? (
          <Image source={{ uri: doc.thumbUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <Icon name="doc.text" color={C.textMuted} />
        )}
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={styles.name} numberOfLines={1}>
          {doc.name}
        </Text>
        <Text style={T.small}>
          {formatDate(doc.updatedAt)} · {pagesLabel(doc.pages.length)}
        </Text>
      </View>
      <View style={styles.pdfTag}>
        <Text style={styles.pdfText}>PDF</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: R.md, backgroundColor: C.surface },
  thumb: {
    width: 52,
    height: 66,
    borderRadius: 8,
    backgroundColor: C.surfaceHi,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { ...T.body, fontWeight: '600' },
  pdfTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: 'rgba(63,224,242,0.12)' },
  pdfText: { color: C.cyan, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
});
