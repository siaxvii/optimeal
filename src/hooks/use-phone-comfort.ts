import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, useWindowDimensions } from 'react-native';

/** The phone's own text size, contrast and motion settings. */
export function usePhoneComfort() {
  const { fontScale } = useWindowDimensions();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [higherContrast, setHigherContrast] = useState(false);

  useEffect(() => {
    let isActive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => isActive && setReduceMotion(on));
    // Each platform has its own contrast setting. The web has neither.
    const contrast = Platform.select({
      ios: () => AccessibilityInfo.isDarkerSystemColorsEnabled(),
      android: () => AccessibilityInfo.isHighTextContrastEnabled(),
    });
    contrast?.().then((on) => isActive && setHigherContrast(on));
    return () => {
      isActive = false;
    };
  }, []);

  return { largerText: fontScale > 1, higherContrast, reduceMotion };
}
