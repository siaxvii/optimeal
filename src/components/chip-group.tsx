import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Chip } from '@/components/ui/chip';

type ChipGroupProps = {
  title?: string;
  options: readonly string[];
  selected: string | readonly string[];
  onPress: (option: string) => void;
};

/** A titled set of chips. Pass one string as selected when only one can be picked. */
export function ChipGroup({ title, options, selected, onPress }: ChipGroupProps) {
  const isSelected = (option: string) =>
    typeof selected === 'string' ? selected === option : selected.includes(option);

  return (
    <>
      {title ? (
        <ThemedText type="titleM" themeColor="textInk" accessibilityRole="header">
          {title}
        </ThemedText>
      ) : null}
      <View style={styles.chips}>
        {options.map((option) => (
          <Chip
            key={option}
            label={option}
            selected={isSelected(option)}
            onPress={() => onPress(option)}
          />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
