import { Image, type ImageProps } from 'expo-image';
import { StyleSheet } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

import { ChecklistRow, type ChecklistRowProps } from './checklist-row';

type ShoppingRowProps = ChecklistRowProps & {
  /** Shows a plain mint square when missing. */
  photo?: ImageProps['source'];
};

export function ShoppingRow({ photo, ...rest }: ShoppingRowProps) {
  const theme = useTheme();

  return (
    <ChecklistRow {...rest} height={56}>
      <Image source={photo} style={[styles.photo, { backgroundColor: theme.bgMint }]} />
    </ChecklistRow>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: 44,
    height: 44,
    borderRadius: 12,
  },
});
