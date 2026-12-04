/**
 * The moment a step is done, on its own (round 2 feedback: testers wanted the
 * celebration to be a screen by itself, with Rusty jumping out, and the
 * details only after a tap).
 *
 * Rusty leaps up from the bottom with a squash-and-stretch landing, confetti
 * bursts around him, he says something, and "Tap anywhere to continue" fades
 * in. One tap (or the button, for screen readers) shows what changed, the
 * next step and Undo. Reduce Motion: no jump or confetti, just a fade.
 */
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { poses } from '@/assets';
import { colors, fonts, space } from '@/theme/tokens';

import { T, tap } from './ui';

const CONFETTI = [colors.action, colors.butter, colors.matcha, colors.noteHobbies, colors.done, colors.tagNew];

export function Celebration({
  title,
  subtitle,
  line,
  onContinue,
}: {
  title: string;
  subtitle?: string;
  /** what Rusty says */
  line: string;
  onContinue: () => void;
}) {
  const reduce = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const w = Math.min(width, 440);
  const size = Math.min(240, w * 0.6);

  const jump = useSharedValue(reduce ? 0 : 1); // 1 = below the screen, 0 = landed
  const squash = useSharedValue(1);
  const hop = useSharedValue(0);
  const burst = useSharedValue(0);

  useEffect(() => {
    tap('success');
    if (reduce) return;
    // leap up past the landing spot, then drop and squash
    jump.value = withTiming(0, { duration: 520, easing: Easing.out(Easing.back(1.6)) });
    squash.value = withDelay(500, withSequence(withTiming(0.86, { duration: 90 }), withSpring(1, { damping: 6, stiffness: 220 })));
    burst.value = withDelay(380, withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }));
    // then little happy hops while you look at him
    hop.value = withDelay(1300, withRepeat(withSequence(withTiming(1, { duration: 260, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }), withTiming(0, { duration: 700 })), -1));
  }, [reduce, jump, squash, burst, hop]);

  const rusty = useAnimatedStyle(() => ({
    transform: [
      { translateY: jump.value * (height * 0.6) - hop.value * 18 },
      { scaleY: squash.value },
      { scaleX: 2 - squash.value },
      { rotate: `${jump.value * -10}deg` },
    ],
  }));

  const pieces = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.2;
        return {
          dx: Math.cos(angle) * (w * 0.34 + (i % 4) * 14),
          dy: Math.sin(angle) * (w * 0.3 + (i % 5) * 10) - 40,
          color: CONFETTI[i % CONFETTI.length],
          round: i % 3 === 0,
          spin: (i % 2 ? 1 : -1) * (200 + i * 15),
        };
      }),
    [w],
  );

  return (
    <Pressable
      style={[styles.page, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.xl }]}
      onPress={onContinue}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle ?? ''}. Rusty says: ${line}. Continue`}
    >
      {/* a soft glow of the whole palette behind him */}
      <LinearGradient
        pointerEvents="none"
        colors={['#FFF1E3', '#FFD3A8', '#FFB06A', '#FF8F3A']}
        locations={[0, 0.38, 0.7, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={{ alignItems: 'center', gap: space.sm, paddingHorizontal: space.xl }}>
        <Animated.View entering={FadeIn.delay(reduce ? 0 : 450).duration(300)}>
          <T v="display" center style={{ fontSize: 40, lineHeight: 46 }}>
            {title}
          </T>
        </Animated.View>
        {subtitle ? (
          <Animated.View entering={FadeIn.delay(reduce ? 0 : 650).duration(300)}>
            <T v="body" center color={colors.inkSoft}>
              {subtitle}
            </T>
          </Animated.View>
        ) : null}
      </View>

      <View style={{ alignItems: 'center', justifyContent: 'flex-end', width: '100%', height: size * 1.2 + 110 }}>
        {!reduce && pieces.map((p, i) => <Piece key={i} p={p} t={burst} />)}
        <Animated.View entering={FadeIn.delay(reduce ? 0 : 700).duration(300)} style={styles.speech}>
          <T v="headline" center>
            {line}
          </T>
          <View style={styles.speechTail} />
        </Animated.View>
        <Animated.View style={[{ width: size, height: size * 1.2, transformOrigin: 'bottom' }, rusty]}>
          <Image source={poses.celebrate} style={{ width: '100%', height: '100%' }} contentFit="contain" accessible={false} />
        </Animated.View>
        <View style={[styles.shadow, { width: size * 0.62 }]} />
      </View>

      <Animated.View entering={FadeIn.delay(reduce ? 0 : 1400).duration(400)}>
        <T v="label" center color={colors.actionText} style={{ fontFamily: fonts.bodyBold }}>
          Tap anywhere to continue
        </T>
      </Animated.View>
    </Pressable>
  );
}

function Piece({ p, t }: { p: { dx: number; dy: number; color: string; round: boolean; spin: number }; t: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    opacity: t.value === 0 ? 0 : t.value < 0.75 ? 1 : (1 - t.value) * 4,
    transform: [
      { translateX: p.dx * t.value },
      // out, then a little gravity
      { translateY: p.dy * t.value + 160 * t.value * t.value },
      { rotate: `${p.spin * t.value}deg` },
    ],
  }));
  return <Animated.View pointerEvents="none" style={[styles.piece, { backgroundColor: p.color, borderRadius: p.round ? 6 : 2, width: p.round ? 11 : 8, height: p.round ? 11 : 15 }, style]} />;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.peachSoft, alignItems: 'center', justifyContent: 'space-between' },
  piece: { position: 'absolute', top: '45%', left: '50%' },
  speech: {
    position: 'absolute',
    top: -6,
    maxWidth: '80%',
    backgroundColor: colors.card,
    borderRadius: 18,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 2,
  },
  speechTail: {
    position: 'absolute',
    bottom: -7,
    left: '50%',
    marginLeft: -7,
    width: 14,
    height: 14,
    backgroundColor: colors.card,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
    transform: [{ rotate: '45deg' }],
  },
  shadow: { height: 14, borderRadius: 999, backgroundColor: 'rgba(74,36,24,0.10)', marginTop: -10 },
});
