import { useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { notice } from '@/lib/notice';

const visibleTime = 4000;
/** The tab bar without the space for the home indicator. */
const tabBarHeight = 72;
const margin = 12;

/** Shows the messages from showNotice. Use once, at the root. */
export function NoticeHost() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const hasTabBar = useSegments()[0] === '(tabs)';
  const { text, id } = notice.useValue();
  const [hiddenId, setHiddenId] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setHiddenId(id), visibleTime);
    return () => clearTimeout(timer);
  }, [id]);

  if (id === hiddenId) return null;

  const bottom = Math.max(insets.bottom, 12) + (hasTabBar ? tabBarHeight + margin : 0);

  // Taps go through, because it can be in front of a button.
  return (
    <View pointerEvents="none" style={[styles.host, { bottom }]}>
      <View style={[styles.notice, { backgroundColor: theme.brandPine }]}>
        <ThemedText type="labelM" themeColor="textOnDark">
          {text}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 24,
    right: 24,
    alignItems: 'center',
  },
  notice: {
    maxWidth: 432,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    boxShadow: '0 4px 16px rgba(12, 59, 52, 0.25)',
  },
});
