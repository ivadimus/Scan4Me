import type { SFSymbol } from 'expo-symbols';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { scanNewDocument } from '@/lib/flows';
import { C, R, S, T } from '@/theme';

type Tool = { icon: SFSymbol; label: string; stage?: string; onPress?: () => void; hint?: string };

const SECTIONS: { title: string; tools: Tool[] }[] = [
  {
    title: 'Сканирование',
    tools: [
      { icon: 'doc.viewfinder', label: 'Скан документа', onPress: scanNewDocument },
      { icon: 'photo.on.rectangle', label: 'Импорт фото', stage: 'Этап 2' },
      { icon: 'text.viewfinder', label: 'Распознать текст', stage: 'Этап 3' },
    ],
  },
  {
    title: 'Редактирование PDF',
    tools: [
      {
        icon: 'signature',
        label: 'Подпись',
        hint: 'Пока: открой документ → «Открыть» → значок разметки (Markup) iOS → «+» → Подпись. Свой редактор подписи будет на этапе 2.',
      },
      { icon: 'photo.badge.plus', label: 'Логотип / фото', stage: 'Этап 2' },
      { icon: 'character.cursor.ibeam', label: 'Правка текста', stage: 'Этап 3' },
      { icon: 'arrow.up.arrow.down', label: 'Порядок страниц', hint: 'Открой документ → «Изменить страницы» и двигай страницы стрелками.' },
    ],
  },
  {
    title: 'Подписание',
    tools: [{ icon: 'link', label: 'Отправить на подпись', stage: 'Этап 4' }],
  },
];

function ToolTile({ tool }: { tool: Tool }) {
  const disabled = !!tool.stage;
  return (
    <Pressable
      onPress={() => {
        if (tool.onPress) tool.onPress();
        else if (tool.hint) Alert.alert(tool.label, tool.hint);
        else Alert.alert(tool.label, `Появится на этапе разработки: ${tool.stage}.`);
      }}
      style={({ pressed }) => [styles.tile, pressed && { backgroundColor: C.surfaceHi }]}>
      <View style={[styles.tileIcon, disabled && { opacity: 0.45 }]}>
        <Icon name={tool.icon} size={22} color={C.cyan} />
      </View>
      <Text style={[styles.tileLabel, disabled && { color: C.textMuted }]} numberOfLines={2}>
        {tool.label}
      </Text>
      {tool.stage && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{tool.stage}</Text>
        </View>
      )}
    </Pressable>
  );
}

export default function Tools() {
  return (
    <Screen title="Функции">
      {SECTIONS.map((s) => (
        <View key={s.title} style={{ marginBottom: S.xl }}>
          <Text style={[T.caption, { marginBottom: S.md }]}>{s.title.toUpperCase()}</Text>
          <View style={styles.grid}>
            {s.tools.map((t) => (
              <ToolTile key={t.label} tool={t} />
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  tile: {
    width: '31.8%',
    aspectRatio: 0.95,
    backgroundColor: C.surface,
    borderRadius: R.md,
    alignItems: 'center',
    justifyContent: 'center',
    padding: S.sm,
    gap: S.sm,
  },
  tileIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(63,224,242,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: { color: C.text, fontSize: 12.5, fontWeight: '600', textAlign: 'center' },
  badge: { position: 'absolute', top: 8, right: 8, backgroundColor: C.surfaceHi, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 2 },
  badgeText: { color: C.textMuted, fontSize: 9, fontWeight: '700' },
});
