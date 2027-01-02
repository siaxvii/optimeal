import { Image, type ImageProps } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type FoodPhotoProps = { name: string; photo?: ImageProps['source']; size?: number };

/** A round photo, or the first letter when there is no photo. */
export function FoodPhoto({ name, photo, size = 48 }: FoodPhotoProps) {
  const theme = useTheme();
  const box = { width: size, height: size, backgroundColor: theme.bgMint };

  if (photo) return <Image source={photo} style={[box, { borderRadius: size / 2 }]} />;
  return (
    <View style={[styles.tile, box]}>
      <ThemedText type="labelL" themeColor="textHeading">
        {name.trim().charAt(0).toUpperCase()}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
