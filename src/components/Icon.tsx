import { SymbolView, type SFSymbol } from 'expo-symbols';
import { View } from 'react-native';

import { C } from '@/theme';

/** SF Symbols icon (native, crisp at any size). */
export function Icon({ name, size = 22, color = C.text }: { name: SFSymbol; size?: number; color?: string }) {
  return (
    <SymbolView
      name={name}
      size={size}
      tintColor={color}
      weight="semibold"
      fallback={<View style={{ width: size, height: size }} />}
    />
  );
}
