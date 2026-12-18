import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { colors, radius } from '../theme/colors';

/** Frosted-glass card: white 6% fill and a hairline white border. No blur, so it's free to draw. */
export function GlassCard({
  style,
  children,
}: {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type GlowProps = {
  color: string;
  size: number;
  top: number;
  left: number;
  opacity?: number;
};

/**
 * A soft static light behind the content (the "aurora"). It never animates, so it
 * costs nothing once drawn. Place it absolutely, before the content.
 */
export function Glow({ color, size, top, left, opacity = 0.4 }: GlowProps) {
  const id = `g${color.replace('#', '')}${size}`;
  return (
    <Svg
      width={size}
      height={size}
      style={{ position: 'absolute', top, left }}
      pointerEvents="none"
    >
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color} stopOpacity={opacity} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={size / 2} cy={size / 2} rx={size / 2} ry={size / 2} fill={`url(#${id})`} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.glassFill,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: 16,
    gap: 10,
  },
});
