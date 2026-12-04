import { useMemo, useState } from 'react';
import { ActionSheetIOS, Alert, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { DocRow } from '@/components/DocRow';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { deleteDoc, useDocs, type Doc } from '@/lib/library';
import { sharePdf } from '@/lib/pdf';
import { C, R, S, T } from '@/theme';

function docActions(doc: Doc) {
  const confirmDelete = () =>
    Alert.alert('Удалить документ?', doc.name, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => deleteDoc(doc.id) },
    ]);
  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      { title: doc.name, options: ['Поделиться', 'Удалить', 'Отмена'], destructiveButtonIndex: 1, cancelButtonIndex: 2 },
      (i) => (i === 0 ? sharePdf(doc) : i === 1 ? confirmDelete() : undefined),
    );
  } else confirmDelete();
}

export default function Files() {
  const docs = useDocs();
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? docs.filter((d) => d.name.toLowerCase().includes(s)) : docs;
  }, [docs, q]);

  return (
    <Screen title="Файлы">
      <View style={styles.search}>
        <Icon name="magnifyingglass" size={16} color={C.textMuted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Поиск по названию"
          placeholderTextColor={C.textMuted}
          style={styles.input}
          clearButtonMode="while-editing"
        />
      </View>
      {list.length === 0 ? (
        <Text style={[T.small, { textAlign: 'center', marginTop: S.xxl }]}>
          {docs.length ? 'Ничего не найдено' : 'Пока нет документов'}
        </Text>
      ) : (
        <View style={{ gap: S.sm }}>
          {list.map((d) => (
            <DocRow key={d.id} doc={d} onLongPress={() => docActions(d)} />
          ))}
        </View>
      )}
      <Text style={[T.small, { marginTop: S.xl, textAlign: 'center' }]}>
        PDF также лежат в приложении «Файлы» → На iPhone → Scan4Me → PDF
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    backgroundColor: C.surface,
    borderRadius: R.md,
    paddingHorizontal: S.md,
    height: 44,
    marginBottom: S.lg,
  },
  input: { flex: 1, color: C.text, fontSize: 15 },
});
