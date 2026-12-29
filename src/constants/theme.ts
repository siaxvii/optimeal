/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

/**
 * Set to 'system' to follow the phone's light or dark mode. Also set "userInterfaceStyle" to
 * "automatic" in app.json, so the keyboard and other system parts match.
 */
export const ColorMode = 'light' as 'light' | 'dark' | 'system';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',

    // Figma variables (OptiMeal Color). bg/canvas in Figma is bgCanvas here.
    bgCanvas: '#f0f4f2',
    bgSurface: '#ffffff',
    bgMint: '#ccebdd',
    brandPine: '#0c3b34',
    brandPrimary: '#0e7c66',
    brandBright: '#5fd3ae',
    brandMint: '#b5f0c8',
    textInk: '#10211d',
    textMuted: '#5b716b',
    textOnDark: '#f2fbf7',
    textHeading: '#0c3b34',
    textAccent: '#0e7c66',
    lineSoft: '#e2ece9',
    lineSubtle: '#e1e5e4',
    lineStrong: '#7f958f',
    lineTrack: '#bdd6cf',
    macroProtein: '#0e7c66',
    macroCarbs: '#3f6c99',
    macroFat: '#7a5c8e',
    statusError: '#b3372b',
    statusErrorBg: '#fcebe8',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',

    // Figma variables (OptiMeal Color). bg/canvas in Figma is bgCanvas here.
    bgCanvas: '#0f1a17',
    bgSurface: '#172622',
    bgMint: '#1d3b32',
    brandPine: '#1e5a4d',
    brandPrimary: '#0e7c66',
    brandBright: '#7fe3c2',
    brandMint: '#b5f0c8',
    textInk: '#e8f3ef',
    textMuted: '#a9bdb7',
    textOnDark: '#f2fbf7',
    textHeading: '#bfebdd',
    textAccent: '#5fd3ae',
    lineSoft: '#2a3d38',
    lineSubtle: '#2a3d38',
    lineStrong: '#6b827b',
    lineTrack: '#2f4a43',
    macroProtein: '#5fd3ae',
    macroCarbs: '#93bce3',
    macroFat: '#c4a8d8',
    statusError: '#f08a7e',
    statusErrorBg: '#3a1f1c',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/** For screens that look the same in light and dark mode, such as the welcome screen. */
export const Brand = {
  pine: Colors.light.brandPine,
  mint: Colors.light.brandMint,
  textOnDark: Colors.light.textOnDark,
} as const;

/** Loaded in src/app/_layout.tsx. */
export const BrandFonts = {
  // These two stand in for Degular, the font in Figma, until the app has a licensed copy.
  displayBold: 'BricolageGrotesque_700Bold',
  displaySemiBold: 'BricolageGrotesque_600SemiBold',
  regular: 'IBMPlexSans_400Regular',
  medium: 'IBMPlexSans_500Medium',
  semiBold: 'IBMPlexSans_600SemiBold',
} as const;

/** Figma text styles. Display/XL in Figma is displayXL here. */
export const Typography = {
  displayXXL: { fontFamily: BrandFonts.displayBold, fontSize: 36, lineHeight: 45 },
  displayXL: { fontFamily: BrandFonts.displayBold, fontSize: 34, lineHeight: 38 },
  displayL: { fontFamily: BrandFonts.displayBold, fontSize: 28, lineHeight: 32 },
  titleM: { fontFamily: BrandFonts.displaySemiBold, fontSize: 20, lineHeight: 24 },
  bodyL: { fontFamily: BrandFonts.regular, fontSize: 16, lineHeight: 24 },
  bodyM: { fontFamily: BrandFonts.regular, fontSize: 14, lineHeight: 20 },
  labelL: { fontFamily: BrandFonts.semiBold, fontSize: 16, lineHeight: 20 },
  labelM: { fontFamily: BrandFonts.semiBold, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: BrandFonts.medium, fontSize: 12, lineHeight: 16 },
} as const;
