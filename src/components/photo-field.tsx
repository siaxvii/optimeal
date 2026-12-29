import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { ListRow } from '@/components/ui/list-row';
import { TextButton } from '@/components/ui/text-button';
import { useTheme } from '@/hooks/use-theme';
import { showNotice } from '@/lib/notice';
import { getPhotoUri, keepPhoto } from '@/lib/photos';

type PhotoFieldProps = {
  /** Such as "+ Add cover photo". */
  label: string;
  photo?: string;
  height: number;
  /** Height once there is a photo. */
  photoHeight: number;
  onChange: (photo: string | undefined) => void;
};

const pickerOptions: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
const rowPadding = { paddingVertical: 10, paddingHorizontal: 10 };

export function PhotoField({ label, photo, height, photoHeight, onChange }: PhotoFieldProps) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  // The sheet stays open until the picker is done. iOS cannot show the picker while it closes.
  const pick = async (open: () => Promise<ImagePicker.ImagePickerResult>) => {
    try {
      const result = await open();
      if (result.canceled) return;
      onChange(await keepPhoto(result.assets[0].uri));
      close();
    } catch (error) {
      console.warn('Could not add the photo', error);
      close();
      showNotice('We couldn’t add that photo. Try another one.');
    }
  };

  const handleCamera = async () => {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (granted) return pick(() => ImagePicker.launchCameraAsync(pickerOptions));
    close();
    showNotice('Allow the camera in your phone’s settings to take a photo.');
  };

  return (
    <>
      {photo ? (
        <>
          <Image
            source={getPhotoUri(photo)}
            accessibilityLabel="Your photo"
            style={[styles.photo, { height: photoHeight }]}
          />
          <TextButton label="Change or remove photo" onPress={() => setIsOpen(true)} />
        </>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => setIsOpen(true)}
          style={({ pressed }) => [
            styles.empty,
            { height, backgroundColor: theme.bgMint, borderColor: theme.textHeading },
            pressed && styles.pressed,
          ]}>
          <ThemedText type="titleM" themeColor="textHeading">
            {label}
          </ThemedText>
          <ThemedText type="bodyM" themeColor="textInk">
            Camera or library
          </ThemedText>
        </Pressable>
      )}
      <Sheet
        visible={isOpen}
        title={photo ? 'Change photo' : 'Add a photo'}
        gap={10}
        onClose={close}
        footer={<TextButton label="Cancel" onPress={close} />}>
        <ListRow
          padding={rowPadding}
          title="Take a photo"
          detail="Use your camera"
          onPress={handleCamera}
        />
        <ListRow
          padding={rowPadding}
          title="Choose from library"
          detail="Pick one you already have"
          onPress={() => pick(() => ImagePicker.launchImageLibraryAsync(pickerOptions))}
        />
        {photo ? (
          <ListRow
            padding={rowPadding}
            title="Remove photo"
            detail="You can add one later"
            onPress={() => {
              onChange(undefined);
              close();
            }}
          />
        ) : (
          <ListRow
            padding={rowPadding}
            title="Skip for now"
            detail="You can add it later"
            onPress={close}
          />
        )}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    borderRadius: 20,
  },
  empty: {
    gap: 4,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
