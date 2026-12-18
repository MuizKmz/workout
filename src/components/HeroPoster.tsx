import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { colors } from '../theme/colors';

const W = 390;

/**
 * The F-design poster header: a deep teal glow with a lit dumbbell drawn in, and the
 * screen's title and chips laid over its bottom edge. Static vector art, scaled to
 * the screen width, so it stays sharp and costs nothing after the first draw.
 */
export function HeroPoster({
  height = 360,
  top,
  children,
}: {
  height?: number;
  top?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={[styles.wrap, { height }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="bg" cx="70%" cy="40%" r="75%">
            <Stop offset="0" stopColor="#0F3A4A" />
            <Stop offset="0.55" stopColor="#05141A" />
            <Stop offset="1" stopColor="#050607" />
          </RadialGradient>
          <RadialGradient id="cyan" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.accent} stopOpacity={0.45} />
            <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="lilac" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.lilac} stopOpacity={0.3} />
            <Stop offset="1" stopColor={colors.lilac} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id="plate" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#3A4A52" />
            <Stop offset="1" stopColor="#0B1216" />
          </LinearGradient>
          <LinearGradient id="handle" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#9FB3BC" />
            <Stop offset="1" stopColor="#2B3A41" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width={W} height={height} fill="url(#bg)" />
        <Ellipse cx="265" cy={height * 0.44} rx="170" ry="140" fill="url(#cyan)" />
        <Ellipse cx="50" cy={height * 0.7} rx="130" ry="110" fill="url(#lilac)" />
        <Ellipse cx="255" cy={height * 0.8} rx="140" ry="12" fill="#000" opacity={0.6} />
        <G transform={`translate(0 ${height * 0.5 - 180}) rotate(-24 250 180)`}>
          <Rect x="185" y="170" width="130" height="20" rx="10" fill="url(#handle)" />
          <Rect x="150" y="108" width="34" height="144" rx="12" fill="url(#plate)" />
          <Rect x="124" y="126" width="28" height="108" rx="10" fill="url(#plate)" />
          <Rect x="316" y="108" width="34" height="144" rx="12" fill="url(#plate)" />
          <Rect x="348" y="126" width="28" height="108" rx="10" fill="url(#plate)" />
          <Path
            d="M152 112v136M318 112v136M126 130v100M350 130v100"
            stroke={colors.accent}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </G>
      </Svg>
      {top && <View style={styles.top}>{top}</View>}
      <View style={styles.bottom}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  top: { position: 'absolute', left: 20, right: 20, top: 12 },
  bottom: { position: 'absolute', left: 20, right: 20, bottom: 22, gap: 12 },
});
