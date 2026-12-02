import Ionicons from '@expo/vector-icons/Ionicons';
import type { ColorValue } from 'react-native';

type IconName = keyof typeof Ionicons.glyphMap;

/** Sekme çubuğu için Ionicons ikonu üretir. */
export const tabIcon =
  (name: IconName) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <Ionicons name={name} color={color as string} size={size} />
  );
