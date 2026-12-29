import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type BasketProgressProps = {
  inBasket: number;
  total: number;
};

export function BasketProgress({ inBasket, total }: BasketProgressProps) {
  const theme = useTheme();
  const percent = total > 0 ? Math.min(inBasket / total, 1) * 100 : 0;

  return (
    <View style={[styles.card, { backgroundColor: theme.brandPine }]}>
      <ThemedText type="labelL" themeColor="textOnDark">
        {inBasket} of {total} items in your basket
      </ThemedText>
      <View style={styles.track}>
        <View
          style={[styles.fill, { width: `${percent}%`, backgroundColor: theme.brandBright }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 8,
  },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ffffff29',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
});
