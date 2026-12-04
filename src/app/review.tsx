// Review & adjust scanned pages: filters, rotation, order, add/remove pages, then Save PDF.
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { SFSymbol } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientButton } from '@/components/GradientButton';
import { Icon } from '@/components/Icon';
import { PagePreview } from '@/components/PagePreview';
import {
  clearDraft,
  movePage,
  removePage,
  rotatePage,
  setFilter,
  setFilterAll,
  setName,
  useDraft,
} from '@/lib/draft';
import { FILTERS } from '@/lib/filters';
import { scanMorePages } from '@/lib/flows';
import { saveDraftAsPdf } from '@/lib/pdf';
import { C, R, S, T } from '@/theme';

function ToolBtn({ icon, label, onPress, disabled, danger }: { icon: SFSymbol; label: string; onPress: () => void; disabled?: boolean; danger?: boolean }) {
  const color = danger ? C.danger : C.text;
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => [styles.toolBtn, { opacity: disabled ? 0.3 : pressed ? 0.6 : 1 }]}>
      <Icon name={icon} size={20} color={color} />
      <Text style={[styles.toolLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

export default function Review() {
  const draft = useDraft();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const [applyAll, setApplyAll] = useState(true);
  const [saving, setSaving] = useState<{ done: number; total: number } | null>(null);

  const pages = draft.pages;
  const current = pages[Math.max(0, Math.min(index, pages.length - 1))];

  // Index is clamped on read (pages can be deleted); jump to new pages after "+ Страница".
  const idx = Math.max(0, Math.min(index, pages.length - 1));
  const prevCount = useRef(pages.length);
  useEffect(() => {
    if (pages.length > prevCount.current) {
      const last = pages.length - 1;
      requestAnimationFrame(() => {
        setIndex(last);
        listRef.current?.scrollToIndex({ index: last, animated: true });
      });
    }
    prevCount.current = pages.length;
  }, [pages.length]);

  const close = () => {
    Alert.alert(draft.docId ? 'Выйти без сохранения?' : 'Удалить скан?', 'Изменения не сохранятся.', [
      { text: 'Остаться', style: 'cancel' },
      {
        text: 'Выйти',
        style: 'destructive',
        onPress: () => {
          clearDraft();
          router.back();
        },
      },
    ]);
  };

  const save = async () => {
    try {
      setSaving({ done: 0, total: pages.length });
      const doc = await saveDraftAsPdf(draft, (done, total) => setSaving({ done, total }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      clearDraft();
      router.back();
      router.push(`/doc/${doc.id}`);
    } catch (e) {
      Alert.alert('Не удалось сохранить PDF', String((e as Error)?.message ?? e));
    } finally {
      setSaving(null);
    }
  };

  const move = (delta: -1 | 1) => {
    if (!current) return;
    movePage(current.id, delta);
    const next = idx + delta;
    setIndex(next);
    listRef.current?.scrollToIndex({ index: next, animated: true });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Top bar */}
      <View style={styles.top}>
        <Pressable onPress={close} hitSlop={12} style={styles.iconBtn}>
          <Icon name="xmark" size={18} />
        </Pressable>
        <TextInput value={draft.name} onChangeText={setName} style={styles.name} selectTextOnFocus returnKeyType="done" />
        <Text style={styles.counter}>{pages.length ? `${idx + 1}/${pages.length}` : '0'}</Text>
      </View>

      {/* Pages */}
      {pages.length === 0 ? (
        <View style={styles.emptyPages}>
          <Text style={T.small}>Нет страниц</Text>
          <GradientButton title="Добавить страницу" icon="plus" onPress={scanMorePages} />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={pages}
          keyExtractor={(p) => p.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          style={{ flex: 1 }}
          renderItem={({ item, index: i }) => (
            <View style={{ width, padding: S.lg }}>
              {Math.abs(i - idx) <= 1 ? (
                <PagePreview src={item.src} filter={item.filter} rotation={item.rotation} maxSide={1400} style={styles.page} />
              ) : (
                <View style={styles.page} />
              )}
            </View>
          )}
        />
      )}

      {/* Filters */}
      {current && (
        <View style={styles.filtersWrap}>
          <View style={styles.filtersHead}>
            <Text style={T.caption}>ФИЛЬТР</Text>
            <Pressable onPress={() => setApplyAll((v) => !v)} style={styles.applyAll} hitSlop={8}>
              <Icon name={applyAll ? 'checkmark.circle.fill' : 'circle'} size={16} color={applyAll ? C.cyan : C.textMuted} />
              <Text style={[T.small, applyAll && { color: C.text }]}>Ко всем страницам</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: S.sm, paddingHorizontal: S.lg }}>
            {FILTERS.map((f) => {
              const active = current.filter === f.id;
              return (
                <Pressable
                  key={f.id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    if (applyAll) setFilterAll(f.id);
                    else setFilter(current.id, f.id);
                  }}
                  style={styles.filterItem}>
                  <PagePreview
                    src={current.src}
                    filter={f.id}
                    rotation={current.rotation}
                    maxSide={220}
                    style={[styles.filterThumb, active && styles.filterThumbActive]}
                  />
                  <Text style={[styles.filterLabel, active && { color: C.cyan }]}>{f.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Toolbar */}
      <View style={styles.toolbar}>
        <ToolBtn icon="plus.viewfinder" label="Страница" onPress={scanMorePages} />
        <ToolBtn icon="rotate.left" label="Повернуть" onPress={() => current && rotatePage(current.id)} disabled={!current} />
        <ToolBtn icon="arrow.left" label="Влево" onPress={() => move(-1)} disabled={!current || idx === 0} />
        <ToolBtn icon="arrow.right" label="Вправо" onPress={() => move(1)} disabled={!current || idx >= pages.length - 1} />
        <ToolBtn
          icon="trash"
          label="Удалить"
          danger
          disabled={!current}
          onPress={() =>
            current &&
            Alert.alert('Удалить страницу?', undefined, [
              { text: 'Отмена', style: 'cancel' },
              { text: 'Удалить', style: 'destructive', onPress: () => removePage(current.id) },
            ])
          }
        />
      </View>

      <View style={{ paddingHorizontal: S.lg, paddingBottom: insets.bottom + S.sm }}>
        <GradientButton title="Сохранить PDF" icon="checkmark" onPress={save} disabled={!pages.length} loading={!!saving} />
      </View>

      {saving && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color={C.cyan} />
          <Text style={[T.body, { marginTop: S.md }]}>
            Готовлю PDF… {saving.done}/{saving.total}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0D1015' },
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: S.lg, gap: S.md, height: 52 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.surfaceHi, alignItems: 'center', justifyContent: 'center' },
  name: { flex: 1, color: C.text, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  counter: { ...T.small, minWidth: 36, textAlign: 'right' },
  page: { flex: 1, borderRadius: R.sm },
  emptyPages: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: S.lg },
  filtersWrap: { paddingTop: S.sm, paddingBottom: S.md, gap: S.sm },
  filtersHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: S.lg },
  applyAll: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  filterItem: { alignItems: 'center', gap: 6 },
  filterThumb: { width: 64, height: 84, borderRadius: 10, backgroundColor: C.surface, borderWidth: 2, borderColor: 'transparent' },
  filterThumbActive: { borderColor: C.cyan },
  filterLabel: { color: C.textMuted, fontSize: 11.5, fontWeight: '600' },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: S.sm,
    marginHorizontal: S.lg,
    marginBottom: S.md,
    backgroundColor: C.surface,
    borderRadius: R.md,
  },
  toolBtn: { alignItems: 'center', gap: 4, minWidth: 56, paddingVertical: 4 },
  toolLabel: { fontSize: 10.5, fontWeight: '600' },
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(10,12,16,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
