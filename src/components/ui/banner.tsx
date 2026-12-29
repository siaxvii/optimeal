import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type BannerProps = {
  title: string;
  body: string;
};

export function Banner({ title, body }: BannerProps) {
  return (
    <ThemedView type="bgMint" style={styles.banner}>
      <ThemedText type="labelL" themeColor="textHeading">
        {title}
      </ThemedText>
      <ThemedText type="bodyM" themeColor="textInk">
        {body}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  banner: {
    gap: 4,
    padding: 16,
    borderRadius: 8,
  },
});
