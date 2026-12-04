import { router } from 'expo-router';
import { Alert } from 'react-native';

import { addPages, startDraft } from './draft';
import { scanPages } from './scan';

/** Center capture button: scan → open review with a fresh draft. */
export async function scanNewDocument() {
  try {
    const srcs = await scanPages();
    if (!srcs.length) return;
    startDraft(srcs);
    router.push('/review');
  } catch (e) {
    Alert.alert('Ошибка сканирования', String((e as Error)?.message ?? e));
  }
}

/** "+ Страница" inside review: scan more and append. */
export async function scanMorePages() {
  try {
    const srcs = await scanPages();
    if (srcs.length) addPages(srcs);
  } catch (e) {
    Alert.alert('Ошибка сканирования', String((e as Error)?.message ?? e));
  }
}
