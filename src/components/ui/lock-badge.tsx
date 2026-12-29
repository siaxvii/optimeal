import { StyleSheet } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

import { Icon } from './icon';

/** A small lock on the corner of a photo, for a meal that stays when the week changes. */
export function LockBadge({ size }: { size: number }) {
  const theme = useTheme();

  return (
    <Animated.View
      pointerEvents="none"
      entering={ZoomIn.duration(220)}
      exiting={ZoomOut.duration(160)}
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: theme.bgSurface },
      ]}>
      <Icon name="lock" size={Math.round(size * 0.62)} color="textAccent" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 4px rgba(12, 59, 52, 0.35)',
  },
});
