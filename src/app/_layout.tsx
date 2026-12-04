import Stack from 'expo-router/stack';

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#12151B' } }} />;
}
