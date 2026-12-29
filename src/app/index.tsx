import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MealMosaic } from '@/components/meal-mosaic';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Brand, BrandFonts, Spacing, Typography } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  const handleGetStarted = () => router.push('/onboarding/account');
  const handleSignIn = () => router.push('/onboarding/sign-in');

  // Skips this screen for people who are still signed in from last time.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace('/week');
    });
  }, []);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.content}>
        <MealMosaic />

        <LinearGradient
          colors={['rgba(12, 59, 52, 0.7)', 'rgba(12, 59, 52, 0)']}
          style={styles.topScrim}
          pointerEvents="none"
        />

        <LinearGradient
          colors={['rgba(12, 59, 52, 0)', 'rgba(12, 59, 52, 0.92)', Brand.pine, Brand.pine]}
          locations={[0, 0.42, 0.55, 1]}
          style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 30) }]}>
          <Text accessibilityRole="header" style={styles.title}>
            OptiMeal
          </Text>
          <Text style={styles.tagline}>
            A week of meals that fit how you really eat, with the shopping list already written.
          </Text>

          <PrimaryButton variant="mint" label="Get started" onPress={handleGetStarted} />
          <Pressable
            accessibilityRole="button"
            hitSlop={{ top: Spacing.two, bottom: Spacing.three }}
            onPress={handleSignIn}
            style={({ pressed }) => [styles.signIn, pressed && styles.pressed]}>
            <Text style={styles.signInLabel}>I already have an account</Text>
          </Pressable>
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Brand.pine,
  },
  content: {
    flex: 1,
    width: '100%',
    // Keeps the phone layout on tablets and the web.
    maxWidth: 480,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  topScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 130,
  },
  panel: {
    // The photos fade out behind this space, above the title.
    paddingTop: 260,
    paddingHorizontal: Spacing.four,
  },
  title: {
    fontFamily: BrandFonts.displayBold,
    fontSize: 56,
    lineHeight: 67,
    color: Brand.textOnDark,
  },
  tagline: {
    maxWidth: 310,
    marginTop: 9,
    marginBottom: 40,
    ...Typography.bodyL,
    color: Brand.mint,
  },
  signIn: {
    marginTop: Spacing.three,
    alignItems: 'center',
  },
  signInLabel: {
    ...Typography.labelL,
    textAlign: 'center',
    color: Brand.textOnDark,
  },
  pressed: {
    opacity: 0.7,
  },
});
