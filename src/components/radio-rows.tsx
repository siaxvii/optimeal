import { View } from 'react-native';

import { OptionRow } from '@/components/ui/option-row';

type RadioRowsProps<T extends string> = {
  options: readonly { value: T; title: string; detail?: string }[];
  value: T | undefined;
  onChange: (value: T) => void;
  gap?: number;
};

/** Option rows where only one can be picked. */
export function RadioRows<T extends string>({ options, value, onChange, gap = 12 }: RadioRowsProps<T>) {
  return (
    <View accessibilityRole="radiogroup" style={{ gap }}>
      {options.map((option) => (
        <OptionRow
          key={option.value}
          role="radio"
          title={option.title}
          detail={option.detail}
          selected={option.value === value}
          onPress={() => onChange(option.value)}
        />
      ))}
    </View>
  );
}
