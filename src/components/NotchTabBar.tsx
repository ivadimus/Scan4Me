// Floating bottom bar with a smooth U-shaped cutout and a raised capture button.
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import type { SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, Path, Stop, LinearGradient as SvgGradient } from 'react-native-svg';

import { scanNewDocument } from '@/lib/flows';
import { ACCENT_GRADIENT, C } from '@/theme';
import { Icon } from './Icon';

const BAR_H = 66;
const SIDE = 14;
const RADIUS = 26;
const BTN = 64;
const NOTCH_HALF = 60;
const NOTCH_DEPTH = 42;

export const TAB_BAR_SPACE = BAR_H + BTN / 2 + 8; // content padding so lists clear the bar

const TABS: Record<string, { label: string; icon: SFSymbol }> = {
  index: { label: 'Главная', icon: 'house.fill' },
  files: { label: 'Файлы', icon: 'folder.fill' },
  tools: { label: 'Функции', icon: 'square.grid.2x2.fill' },
  me: { label: 'Профиль', icon: 'person.crop.circle.fill' },
};

function barPath(w: number, h: number) {
  const cx = w / 2;
  const r = RADIUS;
  const n = NOTCH_HALF;
  const d = NOTCH_DEPTH;
  return [
    `M ${r} 0`,
    `H ${cx - n}`,
    `C ${cx - n * 0.62} 0 ${cx - n * 0.72} ${d} ${cx} ${d}`,
    `C ${cx + n * 0.72} ${d} ${cx + n * 0.62} 0 ${cx + n} 0`,
    `H ${w - r}`,
    `A ${r} ${r} 0 0 1 ${w} ${r}`,
    `V ${h - r}`,
    `A ${r} ${r} 0 0 1 ${w - r} ${h}`,
    `H ${r}`,
    `A ${r} ${r} 0 0 1 0 ${h - r}`,
    `V ${r}`,
    `A ${r} ${r} 0 0 1 ${r} 0`,
    'Z',
  ].join(' ');
}

export function NotchTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { width } = useWindowDimensions();
  const w = width - SIDE * 2;
  const bottom = Math.max(insets.bottom - 8, 12);

  const renderTab = (index: number) => {
    const route = state.routes[index];
    if (!route) return <View style={styles.tab} />;
    const meta = TABS[route.name] ?? { label: descriptors[route.key]?.options.title ?? route.name, icon: 'circle' };
    const focused = state.index === index;
    const color = focused ? C.cyan : C.textMuted;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        onPress={() => {
          const ev = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !ev.defaultPrevented) {
            Haptics.selectionAsync();
            navigateToTab(route.key);
          }
        }}
        style={styles.tab}>
        <Icon name={meta.icon} size={21} color={color} />
        <Text style={[styles.label, { color }]} numberOfLines={1}>
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom, left: SIDE, width: w }]}>
      <Svg width={w} height={BAR_H} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGradient id="bar" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#262C38" />
            <Stop offset="1" stopColor="#191D25" />
          </SvgGradient>
        </Defs>
        <Path d={barPath(w, BAR_H)} fill="url(#bar)" stroke="#323A48" strokeWidth={1} />
      </Svg>

      <View style={styles.row}>
        {renderTab(0)}
        {renderTab(1)}
        <View style={{ width: NOTCH_HALF * 2 }} />
        {renderTab(2)}
        {renderTab(3)}
      </View>

      <Pressable
        accessibilityLabel="Сканировать документ"
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          scanNewDocument();
        }}
        style={({ pressed }) => [styles.fabWrap, { left: w / 2 - BTN / 2, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
        <LinearGradient colors={ACCENT_GRADIENT} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={styles.fab}>
          <Icon name="doc.viewfinder" size={28} color="#04121F" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', height: BAR_H },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, height: BAR_H },
  label: { fontSize: 10.5, fontWeight: '600' },
  fabWrap: {
    position: 'absolute',
    top: -BTN / 2,
    width: BTN,
    height: BTN,
    borderRadius: BTN / 2,
    shadowColor: C.cyan,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
  },
  fab: { flex: 1, borderRadius: BTN / 2, alignItems: 'center', justifyContent: 'center' },
});
