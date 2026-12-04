import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { FilterId } from '@/lib/filters';
import { renderPreview, type Rotation } from '@/lib/render';
import { C } from '@/theme';

/** Shows a page exactly as it will be exported (filter + rotation), rendered at `maxSide` px. */
export function PagePreview({
  src,
  filter,
  rotation,
  maxSide,
  style,
}: {
  src: string;
  filter: FilterId;
  rotation: Rotation;
  maxSide: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [uri, setUri] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    // Defer a tick so the UI (e.g. a tapped filter chip) updates before the heavier render.
    const t = setTimeout(() => {
      renderPreview(src, filter, rotation, maxSide)
        .then((u) => alive && setUri(u))
        .catch((e) => console.warn('preview failed', e));
    }, 0);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [src, filter, rotation, maxSide]);

  return (
    <View style={[styles.box, style]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="contain" />
      ) : (
        <ActivityIndicator color={C.cyan} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
