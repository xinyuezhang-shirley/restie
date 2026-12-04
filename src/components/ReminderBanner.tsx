/**
 * A reminder or bit of news from Rusty, sliding in at the top while the app
 * is open (the in-app half of the reminder loop, src/lib/reminders.ts).
 *   Paw promise:  Start (focus timer) · Later (an hour) · Done (log it)
 *   News:         Open
 * × or any choice marks it read; it stays in the bell's list on Home.
 */
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeOutUp, SlideInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { completeTask } from '@/data/actions';
import { useStore } from '@/data/store';
import { closeBanner, markSeen, snooze, useBanner } from '@/lib/reminders';
import { rustyBus } from '@/rusty/brain';
import { colors, radius, shadows, space } from '@/theme/tokens';

import { Icon } from './Icon';
import { Button, Row, RustyAvatar, T } from './ui';

export function ReminderBanner() {
  const r = useBanner((b) => b.current);
  const task = useStore((s) => (r?.taskId ? s.tasks[r.taskId] : undefined));
  const insets = useSafeAreaInsets();
  if (!r) return null;

  const done = (go?: () => void) => {
    markSeen(r.id);
    closeBanner();
    go?.();
  };

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { justifyContent: 'flex-start' }]}>
      <Animated.View
        key={r.id}
        entering={SlideInUp.duration(320)}
        exiting={FadeOutUp.duration(200)}
        accessibilityLiveRegion="polite"
        accessibilityRole="alert"
        style={[s.card, { marginTop: insets.top + space.sm }]}
      >
        <Row gap={space.md} style={{ alignItems: 'flex-start' }}>
          <RustyAvatar pose={r.kind === 'promise' ? 'think' : 'wave'} size={44} />
          <View style={{ flex: 1, gap: 2 }}>
            <T v="eyebrow">{r.kind === 'promise' ? `${r.emoji} Rusty’s reminder` : `${r.emoji} News from Rusty`}</T>
            <T v="headline">{r.title}</T>
            <T v="caption">{r.body}</T>
          </View>
          <Pressable onPress={() => done()} accessibilityRole="button" accessibilityLabel="Dismiss" hitSlop={10} style={s.close}>
            <Icon name="close" size={20} color={colors.inkSoft} />
          </Pressable>
        </Row>
        {r.kind === 'promise' && task && task.status === 'open' ? (
          <Row>
            <Button
              small
              full={false}
              style={{ flex: 1 }}
              onPress={() => done(() => router.push({ pathname: '/focus/setup', params: { taskId: task.id, hobbyId: task.hobbyId ?? '' } }))}
            >
              Start
            </Button>
            <Button
              small
              full={false}
              variant="secondary"
              style={{ flex: 1 }}
              onPress={() => {
                snooze(r.id);
                closeBanner();
              }}
            >
              Later
            </Button>
            <Button
              small
              full={false}
              variant="tertiary"
              style={{ flex: 1 }}
              onPress={() =>
                done(() => {
                  completeTask(task.id);
                  rustyBus.getState().queue('celebrate');
                  router.push({ pathname: '/log-success', params: { taskId: task.id } });
                })
              }
            >
              Did it
            </Button>
          </Row>
        ) : (
          <Button small variant="secondary" onPress={() => done(() => router.push(r.url as never))}>
            Open
          </Button>
        )}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    marginHorizontal: space.md,
    alignSelf: 'stretch',
    maxWidth: 520,
    backgroundColor: colors.card,
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: colors.action,
    padding: space.md,
    gap: space.md,
    ...shadows.float,
  },
  close: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
});
