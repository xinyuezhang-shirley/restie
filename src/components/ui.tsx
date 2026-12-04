/**
 * Restie's shared components (mirrors medfi-src/src/components/ui.tsx).
 * Use these instead of one-off styles so every screen feels like one app.
 */
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { forwardRef, type ComponentRef, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type ScrollViewProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { poses, type PoseImage } from '@/assets';
import { colors, fonts, radius, shadows, space, touch, type } from '@/theme/tokens';

import { BottomNav, type TabKey } from './BottomNav';
import { Icon, type IconName } from './Icon';

export const tap = (style: 'light' | 'medium' | 'success' = 'light') => {
  if (Platform.OS === 'web') return;
  if (style === 'success') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else void Haptics.impactAsync(style === 'light' ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium);
};

/* ------------------------------------------------------------------- text */

/**
 * Text shrinks and wraps inside rows instead of running off the card, and
 * long words (names, links) break rather than overflow.
 */
const textBase: TextStyle = Platform.OS === 'web' ? ({ flexShrink: 1, minWidth: 0, wordBreak: 'break-word' } as TextStyle) : { flexShrink: 1 };

export function T({
  v = 'body',
  style,
  color,
  center,
  ...rest
}: TextProps & { v?: keyof typeof type; color?: string; center?: boolean }) {
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      {...rest}
      style={[textBase, type[v], color ? { color } : null, center ? { textAlign: 'center' } : null, style]}
    />
  );
}

/* ---------------------------------------------------------------- buttons */

/**
 * primary   orange, black text: the one main action on a screen
 * secondary pale orange with an orange edge: the other choices
 * rusty     pale orange, a sparkle in an orange dot: ask Rusty for ideas
 *           (his help looks like his, not like every other button)
 * tertiary  black text only: small extras
 * danger    red text only: delete, start over
 * destructive soft red with a red edge: a Delete that sits beside other buttons
 * dark      black, white text: the main action on an orange card
 * light     white, black text: the other choice on an orange card
 * Disabled buttons turn grey (not a paler orange, which read as "another
 * kind of button" rather than "not yet").
 */
type Variant = 'primary' | 'secondary' | 'rusty' | 'tertiary' | 'danger' | 'destructive' | 'paw' | 'dark' | 'light';

export function Button({
  children,
  variant = 'primary',
  icon,
  onPress,
  disabled,
  loading,
  full = true,
  style,
  small,
  accessibilityLabel,
}: {
  children: ReactNode;
  variant?: Variant;
  icon?: IconName;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  full?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const textOnly = variant === 'tertiary' || variant === 'danger';
  const off = !!disabled && !textOnly;
  const fg = off ? colors.disabledText : variant === 'dark' ? colors.white : variant === 'danger' || variant === 'destructive' ? colors.danger : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled || loading}
      onPress={() => {
        tap(variant === 'paw' ? 'medium' : 'light');
        onPress?.();
      }}
      style={({ pressed }) => [
        s.button,
        small && s.buttonSmall,
        full && { alignSelf: 'stretch' },
        variant === 'primary' && { backgroundColor: pressed ? colors.actionPressed : colors.action },
        variant === 'paw' && { backgroundColor: pressed ? colors.actionPressed : colors.action },
        variant === 'secondary' && [s.outlined, { backgroundColor: pressed ? colors.mutedPressed : colors.muted }],
        variant === 'rusty' && [s.rusty, small && s.rustySmall, { backgroundColor: pressed ? colors.mutedPressed : colors.muted }],
        variant === 'destructive' && [s.outlined, { borderColor: colors.danger, backgroundColor: pressed ? '#F7D3CC' : '#FBE6E1' }],
        variant === 'dark' && { backgroundColor: pressed ? '#3A322D' : colors.ink },
        variant === 'light' && { backgroundColor: pressed ? '#F4F0EA' : colors.card },
        textOnly && { backgroundColor: pressed ? colors.muted : 'transparent' },
        off && { backgroundColor: colors.disabled, borderColor: colors.disabled },
        disabled && textOnly && { opacity: 0.45 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {variant === 'paw' && <Icon name="paw" size={20} color={fg} />}
          {variant === 'rusty' ? (
            <View style={[s.rustyDot, small && s.rustyDotSmall]}>
              <Icon name={icon ?? 'sparkle'} size={small ? 13 : 16} color={colors.ink} />
            </View>
          ) : (
            icon && <Icon name={icon} size={20} color={fg} />
          )}
          <Text style={[type.headline, { color: fg, fontFamily: fonts.bodyExtra, fontSize: 18, lineHeight: 23 }, small && { fontSize: 16, lineHeight: 21 }, small && variant === 'rusty' && { fontSize: 15, lineHeight: 19, fontFamily: fonts.bodyBold }]}>{children}</Text>
        </>
      )}
    </Pressable>
  );
}

/** Back and forward arrows share one size everywhere (heuristic eval #4, #8). */
export const CHEVRON = 24;

/**
 * Rounded reply option under Rusty's messages. `custom` marks the "do it your
 * own way" option (Pick a time, Type my own…) with a dashed outline so it
 * reads differently from preset answers (heuristic eval #39).
 */
export function Chip({
  children,
  selected,
  onPress,
  image,
  hint,
  custom,
  icon,
  style,
}: {
  children: ReactNode;
  selected?: boolean;
  onPress?: () => void;
  image?: number;
  hint?: boolean;
  custom?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => [
        s.chip,
        selected && { backgroundColor: colors.action, borderColor: colors.action },
        hint && !selected && { borderColor: colors.action, backgroundColor: colors.muted },
        custom && !selected && { borderStyle: 'dashed' },
        pressed && !selected && { backgroundColor: colors.muted },
        style,
      ]}
    >
      {image ? <Image source={image} style={{ width: 26, height: 26 }} contentFit="contain" /> : null}
      {icon || custom ? <Icon name={icon ?? 'pencil'} size={16} color={colors.ink} /> : null}
      <Text numberOfLines={2} style={[textBase, type.label, { fontSize: 15, fontFamily: fonts.bodyBold }]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function ChipRow({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }, style]}>{children}</View>;
}

/** Full-width selectable row (two-choice chat questions, setup radios). */
export function OptionRow({
  title,
  meta,
  onPress,
  selected,
  radio,
  right,
}: {
  title: string;
  meta?: string;
  onPress?: () => void;
  selected?: boolean;
  radio?: boolean;
  right?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole={radio ? 'radio' : 'button'}
      accessibilityState={{ selected: !!selected }}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => [
        s.option,
        selected && { borderColor: colors.outline },
        pressed && { backgroundColor: colors.peachSoft },
      ]}
    >
      {radio && (
        <View style={[s.radio, selected && { borderColor: colors.action }]}>
          {selected && <View style={s.radioDot} />}
        </View>
      )}
      <View style={{ flex: 1 }}>
        <T v="headline">{title}</T>
        {meta ? <T v="caption">{meta}</T> : null}
      </View>
      {right ?? (!radio && <Icon name="right" size={CHEVRON} color={colors.inkSoft} />)}
    </Pressable>
  );
}

/* ------------------------------------------------------------------ cards */

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={() => {
          tap();
          onPress();
        }}
        style={({ pressed }) => [s.card, pressed && { transform: [{ scale: 0.99 }], backgroundColor: colors.peachSoft }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[s.card, style]}>{children}</View>;
}

export const Eyebrow = ({ children, color }: { children: ReactNode; color?: string }) => (
  <T v="eyebrow" color={color} accessibilityRole="header">
    {typeof children === 'string' ? children.toUpperCase() : children}
  </T>
);

export function Tag({ children, color = colors.tagNew }: { children: ReactNode; color?: string }) {
  return (
    <View style={[s.tag, { backgroundColor: color }]}>
      <T v="label" style={{ fontSize: 13, lineHeight: 17 }}>
        {children}
      </T>
    </View>
  );
}

/** ●●○ — filled done, outlined current, faint upcoming. */
export function ProgressDots({
  done,
  total,
  size = 10,
  current = true,
}: {
  done: number;
  total: number;
  size?: number;
  current?: boolean;
}) {
  return (
    <View
      style={{ flexDirection: 'row', gap: size * 0.6 }}
      accessible
      accessibilityLabel={`${done} of ${total} done`}
    >
      {Array.from({ length: Math.max(total, 1) }).map((_, i) => (
        <View
          key={i}
          style={{
            width: size,
            height: size,
            borderRadius: size,
            backgroundColor: i < done ? colors.action : 'transparent',
            borderWidth: 1.5,
            borderColor: i < done ? colors.action : i === done && current ? colors.action : colors.checkLine,
          }}
        />
      ))}
    </View>
  );
}

/**
 * "2 of 4 steps" with a bar — the one progress visual for milestones, steps
 * and substeps (dots stay for small fixed counts like the tour).
 */
export function ProgressBar({
  done,
  total,
  label,
  height = 8,
  color = colors.action,
  style,
}: {
  done: number;
  total: number;
  /** text after the bar, e.g. "2 of 4 steps" */
  label?: string;
  height?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const pct = total > 0 ? Math.min(1, done / total) : 0;
  const complete = total > 0 && done >= total;
  return (
    <View
      style={[{ flexDirection: 'row', alignItems: 'center', gap: space.sm }, style]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label ? `${label} done` : `${done} of ${total} done`}
      accessibilityValue={{ min: 0, max: Math.max(total, 1), now: done }}
    >
      <View style={{ flex: 1, height, borderRadius: height, backgroundColor: colors.track, overflow: 'hidden' }}>
        <View style={{ width: `${pct * 100}%`, height, borderRadius: height, backgroundColor: complete ? colors.done : color }} />
      </View>
      {label ? (
        <T v="caption" color={complete ? colors.successText : colors.inkSoft} style={{ fontFamily: fonts.bodyBold }}>
          {label}
        </T>
      ) : null}
    </View>
  );
}

/* ----------------------------------------------------------------- inputs */

export const Field = forwardRef<ComponentRef<typeof TextInput>, TextInputProps & { label?: string }>(function Field({ label, style, ...rest }, ref) {
  return (
    <View style={{ gap: space.xs }}>
      {label ? <Eyebrow color={colors.inkSoft}>{label}</Eyebrow> : null}
      <TextInput
        ref={ref}
        placeholderTextColor={colors.inkSoft}
        {...rest}
        style={[s.input, rest.multiline && { minHeight: 88, textAlignVertical: 'top', paddingTop: space.md }, style as TextStyle]}
      />
    </View>
  );
});

/* ------------------------------------------------------------- navigation */

/** Back chevron + destination label, centered title (med-fi nav bar). */
export function NavBar({
  title,
  backLabel,
  onBack,
  right,
  close,
}: {
  title?: string;
  backLabel?: string;
  onBack?: () => void;
  right?: ReactNode;
  /** show an × instead of a back chevron (modals, camera, focus) */
  close?: boolean;
}) {
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <View style={s.nav}>
      {/* The two sides share what the title leaves (equal, so the title stays
          centered); a fixed flex ratio cut "Hobbies" down to "Hobb…". */}
      <View style={s.navSide}>
        {backLabel !== undefined || close ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={close ? 'Close' : `Back to ${backLabel}`}
            onPress={back}
            hitSlop={10}
            style={({ pressed }) => [s.back, { maxWidth: '100%' }, pressed && { opacity: 0.6 }]}
          >
            <Icon name={close ? 'close' : 'back'} color={colors.ink} />
            {!close && backLabel ? <T v="headline" numberOfLines={1}>{backLabel}</T> : null}
          </Pressable>
        ) : null}
      </View>
      {title ? (
        // up to two lines: a page's title is often a name (never cut a name short)
        <T v="headline" numberOfLines={2} style={{ flexShrink: 1, maxWidth: '56%', textAlign: 'center', paddingHorizontal: space.xs }} accessibilityRole="header">
          {title}
        </T>
      ) : null}
      <View style={[s.navSide, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

/** Paper background + safe areas + optional scrolling. */
export function Screen({
  children,
  scroll = true,
  nav,
  footer,
  contentStyle,
  bg = colors.paper,
  padded = true,
  scrollRef,
  tab,
  ...scrollProps
}: {
  children: ReactNode;
  scroll?: boolean;
  nav?: ReactNode;
  footer?: ReactNode;
  /** pages pushed over the tabs: show the bottom nav, with this tab lit */
  tab?: TabKey;
  contentStyle?: StyleProp<ViewStyle>;
  bg?: string;
  padded?: boolean;
  scrollRef?: React.Ref<ComponentRef<typeof ScrollView>>;
} & ScrollViewProps) {
  const insets = useSafeAreaInsets();
  const pad = padded ? { paddingHorizontal: space.lg } : null;
  return (
    <View style={{ flex: 1, backgroundColor: bg, paddingTop: insets.top }}>
      {nav}
      {scroll ? (
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[pad, { paddingBottom: footer ? space.lg : tab ? space.xl : insets.bottom + 96, gap: space.lg }, contentStyle]}
          showsVerticalScrollIndicator={false}
          {...scrollProps}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, pad, contentStyle]}>{children}</View>
      )}
      {footer ? (
        <View style={[pad, { paddingBottom: tab ? space.md : Math.max(insets.bottom, space.lg), paddingTop: space.sm, gap: space.sm }]}>{footer}</View>
      ) : null}
      {tab ? <BottomNav active={tab} /> : null}
    </View>
  );
}

/* ------------------------------------------------------------------ Rusty */

/** Small still Rusty for chat bubbles, cards and sheets. */
export function RustyAvatar({ pose = 'idle', size = 44, style }: { pose?: PoseImage; size?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'flex-end' }, style]}
      accessible
      accessibilityLabel="Rusty"
    >
      <Image source={poses[pose]} style={{ width: size, height: size }} contentFit="contain" />
    </View>
  );
}

/** Rusty's chat bubble (peach, left) or yours (blue, right). */
export function Bubble({
  from,
  children,
  avatar = true,
  fit,
}: {
  from: 'rusty' | 'user';
  children: ReactNode;
  avatar?: boolean;
  /**
   * Inside a wrapper that sizes itself to the bubble (e.g. a "tap to change"
   * button): the wrapper sets the width limit instead. A percentage limit
   * there is a percentage of the bubble itself, which wrapped "dance" onto
   * two lines.
   */
  fit?: boolean;
}) {
  if (from === 'user') {
    return (
      <View style={[s.bubble, s.userBubble, fit && { maxWidth: '100%' }]}>
        <T color={colors.white}>{children}</T>
      </View>
    );
  }
  return (
    // wide enough that a message only wraps when it really fills the line
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.sm, maxWidth: '96%' }}>
      {avatar ? <RustyAvatar size={36} /> : <View style={{ width: 36 }} />}
      <View style={[s.bubble, s.rustyBubble]}>
        {typeof children === 'string' ? <T>{children}</T> : children}
      </View>
    </View>
  );
}

export function Typing() {
  return (
    <Bubble from="rusty">
      <T color={colors.inkSoft}>Rusty is thinking…</T>
    </Bubble>
  );
}

/* ---------------------------------------------------------------- layout */

export const Row = ({ children, gap = space.sm, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>
);

export const Spacer = ({ h = space.lg }: { h?: number }) => <View style={{ height: h }} />;

export function IconButton({
  name,
  onPress,
  label,
  color = colors.ink,
  bg,
  size = touch,
}: {
  name: IconName;
  onPress: () => void;
  label: string;
  color?: string;
  bg?: string;
  size?: number;
} & Pick<PressableProps, 'hitSlop'>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      hitSlop={6}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size, alignItems: 'center', justifyContent: 'center', backgroundColor: bg },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Icon name={name} color={color} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  buttonSmall: { minHeight: 44, paddingHorizontal: space.lg },
  outlined: { borderWidth: 1.5, borderColor: colors.outline },
  rusty: { alignSelf: 'center', paddingLeft: space.sm, paddingRight: space.lg, minHeight: 44 },
  // a small "ideas" pill: a hint, not a main action
  rustySmall: { minHeight: 36, paddingLeft: 6, paddingRight: space.md, gap: 6 },
  rustyDotSmall: { width: 24, height: 24, borderRadius: 12 },
  rustyDot: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  chip: {
    maxWidth: '100%',
    minHeight: touch,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.outline,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  option: {
    minHeight: 60,
    borderRadius: radius.input,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.card,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.checkLine, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.action },
  // flat: the white block on the cream page is the edge (no outline)
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: space.lg,
    ...shadows.soft,
  },
  tag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill },
  input: {
    minHeight: 52,
    borderRadius: radius.input,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.field,
    paddingHorizontal: space.lg,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.ink,
  },
  nav: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md },
  navSide: { flexGrow: 1, flexBasis: 0, minWidth: 0, alignItems: 'flex-start' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: touch, paddingRight: space.sm },
  bubble: { paddingHorizontal: 14, paddingVertical: space.md, borderRadius: 20, flexShrink: 1 },
  rustyBubble: { backgroundColor: colors.bubbleRusty, borderBottomLeftRadius: 6, ...shadows.soft },
  userBubble: { backgroundColor: colors.bubbleUser, alignSelf: 'flex-end', maxWidth: '88%', borderBottomRightRadius: 6 },
});
