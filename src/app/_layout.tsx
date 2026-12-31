import { BricolageGrotesque_600SemiBold } from '@expo-google-fonts/bricolage-grotesque/600SemiBold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { IBMPlexSans_400Regular } from '@expo-google-fonts/ibm-plex-sans/400Regular';
import { IBMPlexSans_500Medium } from '@expo-google-fonts/ibm-plex-sans/500Medium';
import { IBMPlexSans_600SemiBold } from '@expo-google-fonts/ibm-plex-sans/600SemiBold';
import { IBMPlexSans_700Bold } from '@expo-google-fonts/ibm-plex-sans/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { NoticeHost } from '@/components/notice-host';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAccountSync } from '@/hooks/use-onboarding';

SplashScreen.preventAutoHideAsync();

// The background shows for a moment while screens slide in.
const themes = {
  light: { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: Colors.light.bgCanvas } },
  dark: { ...DarkTheme, colors: { ...DarkTheme.colors, background: Colors.dark.bgCanvas } },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  useAccountSync();
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
    IBMPlexSans_700Bold,
  });

  // The native splash screen stays up until AnimatedSplashOverlay mounts and hides it.
  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? themes.dark : themes.light}>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="onboarding/generating" options={{ animation: 'fade', animationDuration: 200 }} />
      </Stack>
      <NoticeHost />
    </ThemeProvider>
  );
}
