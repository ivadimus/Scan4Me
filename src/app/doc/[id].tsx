// Document details: preview, open (QuickLook with zoom & iOS Markup), share, edit pages, rename, delete.
import { router, useLocalSearchParams } from 'expo-router';
import type { SFSymbol } from 'expo-symbols';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientButton } from '@/components/GradientButton';
import { Icon } from '@/components/Icon';
import { PagePreview } from '@/components/PagePreview';
import { editDoc } from '@/lib/draft';
import { deleteDoc, renameDoc, useDocs } from '@/lib/library';
import { previewPdf, sharePdf } from '@/lib/pdf';
import { C, R, S, T } from '@/theme';

function Action({ icon, label, onPress, danger }: { icon: SFSymbol; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.action, pressed && { backgroundColor: C.surfaceHi }]}>
      <Icon name={icon} size={20} color={danger ? C.danger : C.cyan} />
      <Text style={[styles.actionLabel, danger && { color: C.danger }]}>{label}</Text>
    </Pressable>
  );
}

export default function DocScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const doc = useDocs().find((d) => d.id === id);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [name, setNameLocal] = useState(doc?.name ?? '');

  if (!doc) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + S.xl, alignItems: 'center' }]}>
        <Text style={T.small}>Документ не найден</Text>
      </View>
    );
  }

  const thumbW = (width - S.lg * 2 - S.sm * 2) / 3;

  const open = () => previewPdf(doc).catch((e) => Alert.alert('Не удалось открыть', String(e?.message ?? e)));
  const share = () => sharePdf(doc).catch((e) => Alert.alert('Не удалось поделиться', String(e?.message ?? e)));
  const edit = () => {
    editDoc(doc);
    router.push('/review');
  };
  const remove = () =>
    Alert.alert('Удалить документ?', 'PDF и сканы будут удалены с iPhone.', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: () => {
          router.back();
          deleteDoc(doc.id);
        },
      },
    ]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.top}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.iconBtn}>
          <Icon name="chevron.left" size={18} />
        </Pressable>
        <TextInput
          value={name}
          onChangeText={setNameLocal}
          onEndEditing={() => name.trim() && name.trim() !== doc.name && renameDoc(doc.id, name.trim())}
          style={styles.name}
          returnKeyType="done"
        />
        <Icon name="pencil" size={14} color={C.textMuted} />
      </View>

      <ScrollView contentContainerStyle={{ padding: S.lg, paddingBottom: insets.bottom + 120 }}>
        <View style={styles.actions}>
          <Action icon="eye" label="Открыть" onPress={open} />
          <Action icon="square.and.arrow.up" label="Поделиться" onPress={share} />
          <Action icon="slider.horizontal.3" label="Изменить" onPress={edit} />
          <Action icon="trash" label="Удалить" onPress={remove} danger />
        </View>
        <Text style={[T.small, { marginTop: S.md, lineHeight: 18 }]}>
          «Открыть» показывает PDF с зумом. Чтобы подписать прямо сейчас, нажми там значок разметки → «+» → Подпись.
        </Text>

        <Text style={[T.caption, { marginTop: S.xl, marginBottom: S.md }]}>СТРАНИЦЫ · {doc.pages.length}</Text>
        <View style={styles.grid}>
          {doc.pages.map((p, i) => (
            <Pressable key={p.id} onPress={open} style={{ width: thumbW }}>
              <PagePreview src={p.src} filter={p.filter} rotation={p.rotation} maxSide={360} style={[styles.thumb, { height: thumbW * 1.35 }]} />
              <Text style={[T.small, { textAlign: 'center', marginTop: 4 }]}>{i + 1}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + S.sm }]}>
        <GradientButton title="Отправить PDF" icon="paperplane.fill" onPress={share} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: S.lg, gap: S.md, height: 52 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.surfaceHi, alignItems: 'center', justifyContent: 'center' },
  name: { flex: 1, color: C.text, fontSize: 18, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: S.sm },
  action: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, paddingVertical: S.lg, alignItems: 'center', gap: 6 },
  actionLabel: { color: C.text, fontSize: 12, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  thumb: { backgroundColor: '#fff', borderRadius: 8 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: S.lg, paddingTop: S.md, backgroundColor: 'rgba(18,21,27,0.96)' },
});
