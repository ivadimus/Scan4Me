import { LinearGradient } from 'expo-linear-gradient';
import type { SFSymbol } from 'expo-symbols';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { ACCENT_GRADIENT, C, R } from '@/theme';
import { Icon } from './Icon';

type Props = {
  title: string;
  icon?: SFSymbol;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  style?: ViewStyle;
};

export function GradientButton({ title, icon, onPress, loading, disabled, variant = 'primary', style }: Props) {
  const primary = variant === 'primary';
  const content = (
    <View style={styles.row}>
      {loading ? (
        <ActivityIndicator color={primary ? '#04121F' : C.text} />
      ) : (
        icon && <Icon name={icon} size={18} color={primary ? '#04121F' : C.text} />
      )}
      <Text style={[styles.label, { color: primary ? '#04121F' : C.text }]}>{title}</Text>
    </View>
  );
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [{ opacity: disabled ? 0.4 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      {primary ? (
        <LinearGradient colors={ACCENT_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.btn, styles.secondary]}>{content}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { height: 52, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  secondary: { backgroundColor: C.surfaceHi, borderWidth: StyleSheet.hairlineWidth, borderColor: C.stroke },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 16, fontWeight: '700' },
});
