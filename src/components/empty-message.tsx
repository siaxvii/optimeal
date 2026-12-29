import { Image, type ImageProps } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';

type EmptyMessageProps = {
  photo: ImageProps['source'];
  title: string;
  body: string;
};

/** Shown on a tab that has nothing in it yet. */
export function EmptyMessage({ photo, title, body }: EmptyMessageProps) {
  return (
    <View style={styles.empty}>
      <Image source={photo} style={styles.photo} />
      <ThemedText type="titleM" themeColor="textHeading" style={styles.centered}>
        {title}
      </ThemedText>
      <ThemedText type="bodyL" themeColor="textMuted" style={styles.centered}>
        {body}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    gap: 14,
    paddingTop: 56,
  },
  photo: {
    width: 176,
    height: 176,
    borderRadius: 88,
    opacity: 0.9,
  },
  centered: {
    textAlign: 'center',
  },
});
