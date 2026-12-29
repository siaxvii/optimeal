import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type ImageStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

/** Sizes in Figma, on a 390pt wide screen. Everything scales with the tile size. */
const DESIGN_TILE = 128;
const DESIGN_GAP = 6;
const DESIGN_BLEED = 3;
const TILE_RADIUS = 14;

/** Time for a column to travel one full set of tiles. */
const LOOP_DURATION = 36_000;

const mealSheet = require('@/assets/images/welcome/meal-sheet.png');

type Tile = { source: number; crop?: ImageStyle };

/** One dish from the 3 x 4 grid in meal-sheet.png. */
function sheetTile(column: 0 | 1 | 2, row: 0 | 1 | 2 | 3): Tile {
  return {
    source: mealSheet,
    crop: {
      width: '315.13%',
      height: '420.17%',
      left: `${-2.52 - 105.045 * column}%`,
      top: `${-2.52 - 105.045 * row}%`,
    },
  };
}

type Column = {
  /** Vertical position of the first tile in Figma. */
  offset: number;
  direction: 'up' | 'down';
  tiles: Tile[];
};

const COLUMNS: Column[] = [
  {
    offset: 0,
    direction: 'up',
    tiles: [
      { source: require('@/assets/images/welcome/salmon-bowl.png') },
      sheetTile(0, 0),
      sheetTile(0, 3),
      sheetTile(2, 0),
      sheetTile(1, 2),
    ],
  },
  {
    offset: -67,
    direction: 'down',
    tiles: [
      sheetTile(1, 0),
      { source: require('@/assets/images/welcome/chicken-burrito-bowl.png') },
      sheetTile(2, 1),
      sheetTile(0, 2),
      sheetTile(1, 3),
    ],
  },
  {
    offset: -30,
    direction: 'up',
    tiles: [
      sheetTile(1, 1),
      { source: require('@/assets/images/welcome/shrimp-pesto-pasta.png') },
      sheetTile(0, 1),
      { source: require('@/assets/images/welcome/tofu-stir-fry.png') },
      sheetTile(2, 2),
    ],
  },
];

/** Decorative columns of meal photos that scroll in an endless loop. Fills its parent. */
export function MealMosaic() {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;
    progress.set(0);
    progress.set(
      withRepeat(withTiming(1, { duration: LOOP_DURATION, easing: Easing.linear }), -1, false),
    );
    return () => cancelAnimation(progress);
  }, [progress, reducedMotion]);

  const designWidth = COLUMNS.length * (DESIGN_TILE + DESIGN_GAP) - DESIGN_GAP - 2 * DESIGN_BLEED;
  const scale = size.width / designWidth;

  return (
    <View
      style={styles.mosaic}
      pointerEvents="none"
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      onLayout={({ nativeEvent: { layout } }) =>
        setSize({ width: layout.width, height: layout.height })
      }>
      {size.width > 0 &&
        COLUMNS.map((column, index) => (
          <MosaicColumn
            key={index}
            column={column}
            left={(index * (DESIGN_TILE + DESIGN_GAP) - DESIGN_BLEED) * scale}
            scale={scale}
            visibleHeight={size.height}
            progress={progress}
          />
        ))}
    </View>
  );
}

type MosaicColumnProps = {
  column: Column;
  left: number;
  scale: number;
  visibleHeight: number;
  progress: SharedValue<number>;
};

function MosaicColumn({ column, left, scale, visibleHeight, progress }: MosaicColumnProps) {
  const { direction, offset, tiles } = column;
  const pitch = (DESIGN_TILE + DESIGN_GAP) * scale;
  // Moving by exactly one set of tiles makes the end of the loop look the same as the start.
  const loopDistance = pitch * tiles.length;
  // Enough tiles to cover the screen at both ends of the loop.
  const tileCount = Math.ceil((visibleHeight + loopDistance - offset * scale) / pitch);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY:
          direction === 'up'
            ? -progress.get() * loopDistance
            : (progress.get() - 1) * loopDistance,
      },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.column,
        { left, top: offset * scale, width: DESIGN_TILE * scale, gap: DESIGN_GAP * scale },
        animatedStyle,
      ]}>
      {Array.from({ length: tileCount }, (_, index) => {
        const { source, crop } = tiles[index % tiles.length];
        return (
          <View key={index} style={styles.tile}>
            <Image
              source={source}
              style={[styles.photo, crop]}
              contentFit={crop ? 'fill' : 'cover'}
            />
          </View>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mosaic: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  column: {
    position: 'absolute',
  },
  tile: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: TILE_RADIUS,
    overflow: 'hidden',
  },
  photo: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
});
