import { useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#4338CA' },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        {/* Tabs (Home + Explore) live inside the root Stack without their own header */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* One dynamic screen for every category, opened on top of the tabs */}
        <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
      </Stack>
    </ThemeProvider>
  );
}
