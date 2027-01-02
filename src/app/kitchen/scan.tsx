import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { column, Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { ThemedText } from '@/components/themed-text';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextButton } from '@/components/ui/text-button';
import { TextField } from '@/components/ui/text-field';
import { useTheme } from '@/hooks/use-theme';
import { useTopInset } from '@/hooks/use-top-inset';
import { showNotice } from '@/lib/notice';
import { readReceipt, type ReadProblem } from '@/lib/read-receipt';
import { parseReceiptText, receiptStore, toReceipt, type ReceiptText } from '@/lib/receipt';

const frame = { width: 326, height: 480 };
/** Everything on the screen except the frame. */
const otherHeight = 292;

const problems: Record<ReadProblem, { title: string; body: string }> = {
  unclear: {
    title: 'We couldn’t read that one',
    body: 'Lay the receipt flat in good light, so every line is sharp.',
  },
  unavailable: {
    title: 'Scanning needs the phone app',
    body: 'Here, you can paste the text or add things by hand.',
  },
};

/** A bright line that goes up and down over the photo while it is being read. */
function ScanLine({ height }: { height: number }) {
  const theme = useTheme();
  const isStill = useReducedMotion();
  const position = useSharedValue(isStill ? 0.5 : 0);

  useEffect(() => {
    if (isStill) return;
    const timing = { duration: 1400, easing: Easing.inOut(Easing.quad) };
    position.set(withRepeat(withTiming(1, timing), -1, true));
  }, [isStill, position]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: position.get() * (height - 28) + 11 }],
  }));

  return <Animated.View style={[styles.line, { backgroundColor: theme.brandBright }, style]} />;
}

type QuietButtonProps = { label: string; disabled: boolean; onPress: () => void };

function QuietButton({ label, disabled, onPress }: QuietButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      hitSlop={12}
      onPress={onPress}
      style={({ pressed }) => (pressed || disabled) && styles.dimmed}>
      <ThemedText type="labelM" themeColor="textOnDark">
        {label}
      </ThemedText>
    </Pressable>
  );
}

export default function ScanReceiptScreen() {
  const theme = useTheme();
  const top = useTopInset();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const isFocused = useIsFocused();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [isReady, setIsReady] = useState(false);
  const [hasCamera, setHasCamera] = useState(true);
  /** The photo that is being read. */
  const [photo, setPhoto] = useState<string>();
  const [problem, setProblem] = useState<ReadProblem>();
  const [isPasting, setIsPasting] = useState(false);
  const [text, setText] = useState('');
  const [pasteError, setPasteError] = useState<string>();
  /** Goes up when someone leaves or starts over, so a late answer is left alone. */
  const attempt = useRef(0);

  useEffect(
    () => () => {
      attempt.current += 1;
    },
    []
  );

  const height = Math.max(
    220,
    Math.min(frame.height, window.height - top - insets.bottom - otherHeight)
  );
  const width = Math.min(frame.width, window.width - 48);
  const isReading = photo !== undefined && !problem;

  const showReceipt = (receipt: ReceiptText) => {
    receiptStore.set({ receipt: toReceipt(receipt) });
    router.push('/kitchen/check');
  };

  const read = async (uri: string) => {
    attempt.current += 1;
    const current = attempt.current;
    setPhoto(uri);
    setIsReady(false);
    setProblem(undefined);
    const result = await readReceipt(uri);
    if (attempt.current !== current) return;
    if ('problem' in result) return setProblem(result.problem);
    setPhoto(undefined);
    showReceipt(result.receipt);
    if (result.isSample) showNotice('This is a sample receipt. Reading yours needs the full app.');
  };

  const handleShutter = async () => {
    try {
      const picture = await camera.current?.takePictureAsync({ quality: 0.8 });
      if (picture) await read(picture.uri);
    } catch (error) {
      console.warn('Could not take the photo', error);
      showNotice('The camera didn’t work. Try again or choose a photo.');
    }
  };

  const handleChoose = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) await read(result.assets[0].uri);
    } catch (error) {
      console.warn('Could not open the photo', error);
      showNotice('We couldn’t open that photo. Try another one.');
    }
  };

  const closeProblem = () => {
    setProblem(undefined);
    setPhoto(undefined);
    setIsPasting(false);
    setPasteError(undefined);
  };

  const handlePaste = () => {
    const receipt = parseReceiptText(text);
    if (receipt.lines.length === 0) {
      setPasteError('We couldn’t find any food in that. Put each item on its own line.');
      return;
    }
    closeProblem();
    setText('');
    showReceipt(receipt);
  };

  const addByHand = () => {
    closeProblem();
    router.push('/kitchen/add');
  };

  const canAsk = permission?.canAskAgain !== false || Platform.OS === 'web';
  const isLive = isFocused && permission?.granted === true && hasCamera && !photo;

  return (
    <Screen
      background="brandPine"
      statusBar="light"
      contentStyle={styles.content}
      header={
        <View style={styles.header}>
          <BackButton fallback="/shopping" color="textOnDark" />
          <ThemedText type="titleM" themeColor="textOnDark" accessibilityRole="header">
            Scan your receipt
          </ThemedText>
        </View>
      }>
      <View style={[styles.frame, { width, height, borderColor: theme.brandBright }]}>
        {photo ? <Image source={photo} contentFit="cover" style={styles.fill} /> : null}
        {isLive && (
          <CameraView
            ref={camera}
            facing="back"
            style={styles.fill}
            onCameraReady={() => setIsReady(true)}
            onMountError={() => setHasCamera(false)}
          />
        )}
        {isReading && <ScanLine height={height} />}
        {permission?.granted === false && !photo && (
          <View style={styles.message}>
            <ThemedText type="bodyL" themeColor="textOnDark" style={styles.centered}>
              {canAsk
                ? 'OptiMeal needs your camera to see the receipt.'
                : 'The camera is off for OptiMeal. You can turn it on in your phone’s settings.'}
            </ThemedText>
            <PrimaryButton
              variant="mint"
              label={canAsk ? 'Allow camera' : 'Open settings'}
              onPress={canAsk ? requestPermission : () => Linking.openSettings()}
            />
          </View>
        )}
        {!hasCamera && !photo && (
          <View style={styles.message}>
            <ThemedText type="bodyL" themeColor="textOnDark" style={styles.centered}>
              We can’t find a camera here. Choose a photo of your receipt instead.
            </ThemedText>
          </View>
        )}
      </View>
      <ThemedText type="bodyM" themeColor="textOnDark" accessibilityLiveRegion="polite">
        {isReading ? 'Reading your receipt…' : 'Fit the whole receipt inside the frame'}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Take the photo"
        disabled={!isLive || !isReady}
        onPress={handleShutter}
        style={({ pressed }) => [
          styles.shutter,
          { borderColor: theme.textOnDark },
          (pressed || !isLive || !isReady) && styles.dimmed,
        ]}>
        <View style={[styles.shutterInside, { backgroundColor: theme.textOnDark }]} />
      </Pressable>
      <View style={styles.others}>
        <QuietButton label="Choose a photo" disabled={isReading} onPress={handleChoose} />
        <QuietButton label="Add by hand" disabled={isReading} onPress={addByHand} />
      </View>
      {problem && !isPasting && (
        <Sheet
          visible
          title={problems[problem].title}
          onClose={closeProblem}
          footer={
            <>
              {problem === 'unclear' && <PrimaryButton label="Try again" onPress={closeProblem} />}
              <TextButton label="Paste the text" onPress={() => setIsPasting(true)} />
              <TextButton label="Add by hand" onPress={addByHand} />
            </>
          }>
          <ThemedText type="bodyL" themeColor="textMuted">
            {problems[problem].body}
          </ThemedText>
        </Sheet>
      )}
      {isPasting && (
        <Sheet
          visible
          title="Paste the text"
          onClose={closeProblem}
          footer={
            <>
              <PrimaryButton label="Sort it out" onPress={handlePaste} />
              <TextButton label="Cancel" onPress={closeProblem} />
            </>
          }>
          <TextField
            label="Receipt or order email"
            placeholder={'12 eggs\nBaby spinach\n2 lemons'}
            multiline
            autoFocus
            error={pasteError}
            value={text}
            onChangeText={(next) => {
              setText(next);
              setPasteError(undefined);
            }}
          />
        </Sheet>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    ...column,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 24,
  },
  content: {
    alignItems: 'center',
    gap: 18,
    paddingTop: 12,
  },
  frame: {
    borderWidth: 3,
    borderRadius: 24,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  fill: {
    ...StyleSheet.absoluteFill,
  },
  line: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 3,
    borderRadius: 2,
  },
  message: {
    gap: 16,
    paddingHorizontal: 32,
  },
  centered: {
    textAlign: 'center',
  },
  shutter: {
    width: 72,
    height: 72,
    padding: 5,
    borderWidth: 3,
    borderRadius: 36,
  },
  shutterInside: {
    flex: 1,
    borderRadius: 29,
  },
  others: {
    flexDirection: 'row',
    gap: 40,
  },
  dimmed: {
    opacity: 0.5,
  },
});
