import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';
import { cookbook, toggleSaved } from '@/lib/cookbook';
import { showNotice } from '@/lib/notice';

import { Icon } from './icon';

type SaveButtonProps = {
  recipeId: string;
  /** Read out by screen readers, because every recipe has this button. */
  name: string;
  size?: 'small' | 'large';
};

/** The bookmark on recipe photos. Saves the recipe to the cookbook, or takes it out. */
export function SaveButton({ recipeId, name, size = 'small' }: SaveButtonProps) {
  const theme = useTheme();
  const isSaved = cookbook.useValue().saved.includes(recipeId);
  const scale = useSharedValue(1);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  const handlePress = () => {
    scale.set(
      withSequence(
        withTiming(0.8, { duration: 90 }),
        withSpring(1, { damping: 9, stiffness: 260 })
      )
    );
    toggleSaved(recipeId);
    showNotice(isSaved ? 'Removed from your cookbook' : 'Saved to your cookbook');
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isSaved ? `Remove ${name} from cookbook` : `Save ${name} to cookbook`}
      aria-selected={isSaved}
      hitSlop={size === 'small' ? 8 : 0}
      onPress={handlePress}>
      <Animated.View
        style={[
          styles[size],
          { backgroundColor: theme.bgSurface, borderColor: theme.lineSubtle },
          pop,
        ]}>
        <Icon
          name={isSaved ? 'bookmark-filled' : 'bookmark'}
          size={size === 'small' ? 18 : 20}
          color={isSaved ? 'textAccent' : 'textInk'}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  small: {
    padding: 8,
    borderWidth: 1,
    borderRadius: 100,
  },
  large: {
    padding: 11,
    borderWidth: 1,
    borderRadius: 100,
  },
});
