import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { Icon } from './icon';

/** Only the square. The row around it has the label and the tap. */
export function CheckBox({ checked, size = 26 }: { checked: boolean; size?: number }) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.box,
        { width: size, height: size },
        checked
          ? { backgroundColor: theme.brandPrimary }
          : { backgroundColor: theme.bgSurface, borderWidth: 1.5, borderColor: theme.lineStrong },
      ]}>
      {checked && <Icon name="check" size={size - 8} color="textOnDark" />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
