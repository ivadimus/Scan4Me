import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import type { SFSymbol } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DocRow } from '@/components/DocRow';
import { GradientButton } from '@/components/GradientButton';
import { Icon } from '@/components/Icon';
import { Screen } from '@/components/Screen';
import { scanNewDocument } from '@/lib/flows';
import { useDocs } from '@/lib/library';
import { C, R, S, T } from '@/theme';

function Quick({ icon, label, onPress }: { icon: SFSymbol; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.quick, pressed && { backgroundColor: C.surfaceHi }]}>
      <View style={styles.quickIcon}>
        <Icon name={icon} size={20} color={C.cyan} />
      </View>
      <Text style={styles.quickLabel}>{label}</Text>
    </Pressable>
  );
}

export default function Home() {
  const docs = useDocs();
  const recent = docs.slice(0, 5);

  return (
    <Screen title="Scan4Me">
      <LinearGradient colors={['#1F3A55', '#18202B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroDeco} pointerEvents="none">
          <Icon name="doc.viewfinder" size={130} color="rgba(63,224,242,0.10)" />
        </View>
        <Text style={styles.heroTitle}>Скан документа{'\n'}за секунды</Text>
        <Text style={styles.heroSub}>Углы и перспектива определяются автоматически. Снимай подряд сколько угодно страниц.</Text>
        <GradientButton title="Сканировать" icon="doc.viewfinder" onPress={scanNewDocument} style={{ alignSelf: 'flex-start', marginTop: S.lg }} />
      </LinearGradient>

      <View style={styles.quickRow}>
        <Quick icon="folder.fill" label="Все файлы" onPress={() => router.navigate('/files')} />
        <Quick icon="signature" label="Подписать" onPress={() => router.navigate('/tools')} />
        <Quick icon="square.grid.2x2.fill" label="Функции" onPress={() => router.navigate('/tools')} />
      </View>

      <View style={styles.sectionHead}>
        <Text style={T.h2}>Недавние</Text>
        {docs.length > 5 && (
          <Pressable onPress={() => router.navigate('/files')}>
            <Text style={{ color: C.cyan, fontWeight: '600' }}>Все</Text>
          </Pressable>
        )}
      </View>

      {recent.length === 0 ? (
        <View style={styles.empty}>
          <Icon name="doc.text.magnifyingglass" size={34} color={C.textMuted} />
          <Text style={[T.small, { textAlign: 'center' }]}>Здесь появятся твои документы.{'\n'}Нажми кнопку внизу, чтобы начать.</Text>
        </View>
      ) : (
        <View style={{ gap: S.sm }}>
          {recent.map((d) => (
            <DocRow key={d.id} doc={d} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: R.lg, padding: S.xl, overflow: 'hidden', borderWidth: 1, borderColor: '#2A3C52' },
  heroDeco: { position: 'absolute', right: -18, top: -10 },
  heroTitle: { fontSize: 26, fontWeight: '800', color: C.text, letterSpacing: -0.4, lineHeight: 31 },
  heroSub: { ...T.small, marginTop: S.sm, lineHeight: 19, maxWidth: 280 },
  quickRow: { flexDirection: 'row', gap: S.sm, marginTop: S.lg },
  quick: { flex: 1, backgroundColor: C.surface, borderRadius: R.md, paddingVertical: S.lg, alignItems: 'center', gap: S.sm },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(63,224,242,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { color: C.text, fontSize: 13, fontWeight: '600' },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: S.xl, marginBottom: S.md },
  empty: { alignItems: 'center', gap: S.md, paddingVertical: S.xxl, backgroundColor: C.surface, borderRadius: R.md },
});
