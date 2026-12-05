import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Button, IconButton, Row, T, tap } from '@/components/ui';
import { checkinOf, hobbiesOf, keepsakesOf, openTasks, roomHomesOf, wallOf, rustyHasNews, upNextOf, type UpNext } from '@/data/selectors';
import { useDerived, useStore } from '@/data/store';
import { greeting, whenLabel } from '@/lib/time';
import { BOARD, FRAMES, IMG } from '@/room/layout';
import { Room } from '@/room/Room';
import { FLOOR, setFloorBottom, useDailyRusty, useRustyBrain } from '@/rusty/brain';
import { useMilestoneCards, useRustyJournal } from '@/rusty/journal';
import { setRustyNow } from '@/rusty/now';
import { colors, fonts, radius, shadows, space } from '@/theme/tokens';
import { setTutorialHomeVisible, useAutoStartTutorial, useTutorial, useTutorialTarget } from '@/tutorial/tutorial';
import { unreadOf, useBanner } from '@/lib/reminders';


/** The full Up next card's height (two rows), measured. */
const FULL_CARD = 204;

export default function Home() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const roomW = Math.min(width, 440);
  const [visible, setVisible] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setVisible(true);
      setTutorialHomeVisible(true);
      return () => {
        setVisible(false);
        setTutorialHomeVisible(false);
      };
    }, []),
  );

  const name = useStore((s) => s.profile.name);
  const touring = useTutorial((s) => s.active);
  const tourStep = useTutorial((s) => s.step);
  const brain = useRustyBrain(visible, touring);
  // a kept drawing for one of your own hobbies stands in the room
  const otherArt = useStore(
    (s) => Object.values(s.hobbies).find((h) => !h.deletedAt && h.status === 'active' && h.icon === 'other' && h.artPath)?.artPath ?? null,
  );
  // his chat knows what he's up to ("I was just painting by the window")
  useEffect(() => setRustyNow(brain.doing), [brain.doing]);
  useDailyRusty();
  useRustyJournal(visible && !touring, brain.say);
  useMilestoneCards();
  // Each tour step starts with a clear stage (no leftover speech bubble).
  const { hush } = brain;
  useEffect(() => {
    if (touring) hush();
  }, [touring, tourStep, hush]);
  useAutoStartTutorial(visible);
  // The subtitle names today's plan when there is one, so the header and the
  // check-in point at the same thing (heuristic eval #49).
  const today = useDerived(checkinOf);

  const hobbies = useDerived(hobbiesOf);
  const homes = useDerived(roomHomesOf);
  const upNext = useDerived(upNextOf);
  // Same count as the To-dos tab: paw promises + everyday to-dos.
  const stepCount = useDerived((s) => openTasks(s).filter((t) => t.kind === 'todo' || !!t.dueAt).length);
  const wall = useDerived(wallOf);
  const [menu, setMenu] = useState(false);
  // re-read on the banner's tick too, so the count follows the clock
  const tick = useBanner((b) => b.shown.length);
  const unread = useDerived((s) => unreadOf(s).length, [tick]);
  const news = useDerived(rustyHasNews);
  const rustyKeepsakes = useDerived((s) => keepsakesOf(s).filter((k) => k.kind === 'rusty'));
  const { ref: logRef, onLayout: onLogLayout } = useTutorialTarget('log');
  const { ref: weekRef, onLayout: onWeekLayout } = useTutorialTarget('week');

  // Short phone screens: the room is sized to the width, so the Up next card
  // used to sit on Rusty's whole floor (in a phone browser he vanished behind
  // it). There, Up next folds into one line (tap to open it), the header drops
  // its second line, the room slides up a little (only bare wall goes), and
  // Rusty keeps to the floor you can see.
  const [areaH, setAreaH] = useState(0);
  const [restH, setRestH] = useState(0);
  const [upOpen, setUpOpen] = useState(false);
  const k = roomW / IMG.w;
  const roomH = IMG.h * k;
  const floorFront = FLOOR.y1 * roomH;
  // keep the frames and the narration above them in view
  const maxShift = Math.max(0, Math.min(FRAMES[0].y, BOARD.y) * k - 46);
  const compact = areaH > 0 && areaH - FULL_CARD - space.md + maxShift < floorFront - 40;
  const folded = compact && !upOpen && !touring;
  const cardTop = areaH - (restH || FULL_CARD) - space.md;
  const shift = areaH > 0 ? Math.round(Math.max(0, Math.min(maxShift, floorFront - cardTop))) : 0;
  useEffect(() => {
    if (areaH > 0) setFloorBottom((shift + cardTop - 6) / roomH);
    return () => setFloorBottom(1);
  }, [areaH, shift, cardTop, roomH]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }}>
      <View style={{ paddingTop: insets.top }}>
        {/* iOS-style header: the date above a large greeting that gets the whole
            line, two controls beside it (Rusty's notes, and a menu behind your
            initial), and today's line underneath at full width. */}
        <View style={[styles.header, compact && { paddingTop: space.md }]}>
          <T v="eyebrow">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}</T>
          <Row gap={space.xs}>
            {/* the greeting wraps rather than ever cutting off a name */}
            <T v="title1" style={{ flex: 1 }}>
              {greeting()}
              {name ? `, ${name}` : ''}
            </T>
            <View>
              <IconButton name="bell" label={unread ? `Rusty's notes, ${unread} new` : "Rusty's notes"} onPress={() => router.push('/inbox')} color={colors.ink} />
              {unread > 0 && (
                <View pointerEvents="none" style={styles.bellDot}>
                  <T v="label" color={colors.ink} style={{ fontSize: 11, lineHeight: 14, fontFamily: fonts.bodyExtra }}>
                    {unread > 9 ? '9+' : unread}
                  </T>
                </View>
              )}
            </View>
            <Pressable
              onPress={() => {
                tap();
                setMenu(true);
              }}
              accessibilityRole="button"
              accessibilityLabel="Menu: what Rusty knows, how Restie works, settings"
              hitSlop={6}
              style={({ pressed }) => [styles.me, pressed && { opacity: 0.7 }]}
            >
              {name ? (
                <T v="headline" color={colors.ink} style={{ fontFamily: fonts.headingBold, fontSize: 19, lineHeight: 24 }}>
                  {name.trim().charAt(0).toUpperCase()}
                </T>
              ) : (
                <Icon name="paw" size={18} color={colors.ink} />
              )}
            </Pressable>
          </Row>
          {/* on a short screen this line is the folded Up next's job */}
          {!compact && (
            <T v="caption" numberOfLines={2}>
              {today ? `Today: ${today.title}` : 'Nothing promised for today. That’s okay.'}
            </T>
          )}
        </View>
      </View>

      <View style={{ flex: 1, overflow: 'hidden', alignItems: 'center' }} onLayout={(e) => setAreaH(e.nativeEvent.layout.height)}>
        <Room
          width={roomW}
          top={shift}
          brain={brain}
          hobbyCount={hobbies.length}
          stepCount={stepCount}
          homes={homes}
          otherArt={otherArt}
          wall={wall}
          news={news}
          onHobbies={() => router.navigate('/hobbies')}
          onTodos={() => router.navigate('/todos')}
          onClock={() => router.push('/focus/setup')}
          onKeepsakes={() => router.navigate('/keepsakes')}
          onRusty={() => router.push('/rusty')}
          onDoor={() =>
            brain.say(
              rustyKeepsakes[0]
                ? `I went out the other day and found ${rustyKeepsakes[0].caption.toLowerCase()}. it’s with your keepsakes!`
                : 'I go on little walks sometimes. if I find something nice, I’ll bring it back for you.',
            )
          }
        />

        {/* Up next — the go-to place for what's most immediate: anything
            late or due today (promises and to-dos), the rest of the week,
            then each hobby's next step. Two rows here, the rest in To-dos. */}
        <View
          ref={weekRef}
          onLayout={(e) => {
            onWeekLayout();
            if (!upOpen) setRestH(e.nativeEvent.layout.height);
          }}
          style={[styles.week, folded && { paddingBottom: space.md, paddingTop: space.md }]}
        >
          {folded ? (
            // one line: what's first, how many, and Log a step; tap to open the list
            <Row style={{ justifyContent: 'space-between' }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Up next${upNext.length ? `, ${upNext.length}: ${upNext[0].task.title}` : ''}. Show the list`}
                onPress={() => {
                  tap();
                  setUpOpen(true);
                }}
                hitSlop={8}
                style={({ pressed }) => [{ flex: 1, gap: 2 }, pressed && { opacity: 0.6 }]}
              >
                <Row gap={4}>
                  <T v="eyebrow" color={colors.ink}>
                    {upNext.length ? `UP NEXT · ${upNext.length}` : 'UP NEXT'}
                  </T>
                  <Icon name="up" size={16} color={colors.ink} />
                </Row>
                <T v="headline" numberOfLines={1}>
                  {upNext[0]?.task.title ?? (hobbies.length ? 'Nothing up next. Rest counts too.' : 'No hobbies yet')}
                </T>
              </Pressable>
              <Pressable
                ref={logRef}
                onLayout={onLogLayout}
                accessibilityRole="button"
                accessibilityLabel="Log a step"
                onPress={() => {
                  tap('medium');
                  router.push('/log');
                }}
                style={({ pressed }) => [styles.log, pressed && { backgroundColor: colors.actionPressed }]}
              >
                <Icon name="pencil" size={18} color={colors.ink} />
                <T v="headline" color={colors.ink} style={{ fontFamily: fonts.bodyExtra }}>
                  Log a step
                </T>
              </Pressable>
            </Row>
          ) : (
          <>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ gap: space.xs }}>
              {compact ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Fold Up next" onPress={() => setUpOpen(false)} hitSlop={8}>
                  <Row gap={4}>
                    <T v="title2">Up next</T>
                    <Icon name="down" size={18} color={colors.ink} />
                  </Row>
                </Pressable>
              ) : (
                <T v="title2">Up next</T>
              )}
              {/* nothing up next: no links here, the one action is below (no duplicate "+ Promise") */}
              {upNext.length > 0 && (
                <Row gap={space.md}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`See all plans and to-dos, ${upNext.length}`}
                    onPress={() => router.navigate('/todos')}
                    hitSlop={8}
                  >
                    <T v="label" style={styles.link}>
                      {upNext.length > 2 ? `See all ${upNext.length} ›` : 'See all ›'}
                    </T>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel="Make a paw promise" onPress={() => router.push('/promise')} hitSlop={8}>
                    <T v="label" style={styles.link}>
                      + Promise
                    </T>
                  </Pressable>
                </Row>
              )}
            </View>
            <Pressable
              ref={logRef}
              onLayout={onLogLayout}
              accessibilityRole="button"
              accessibilityLabel="Log a step"
              onPress={() => {
                tap('medium');
                router.push('/log');
              }}
              style={({ pressed }) => [styles.log, pressed && { backgroundColor: colors.actionPressed }]}
            >
              <Icon name="pencil" size={18} color={colors.ink} />
              <T v="headline" color={colors.ink} style={{ fontFamily: fonts.bodyExtra }}>
                Log a step
              </T>
            </Pressable>
          </Row>
          <View style={{ marginTop: space.sm }}>
            {upNext.length === 0 ? (
              <Row gap={space.md} style={{ paddingVertical: space.xs }}>
                <T v="callout" color={colors.inkSoft} style={{ flex: 1 }}>
                  {hobbies.length ? 'Nothing up next. Rest counts too.' : 'No hobbies yet. Rusty can help you pick one.'}
                </T>
                <Button small full={false} variant="secondary" icon="plus" onPress={() => router.push(hobbies.length ? '/promise' : '/new-hobby')}>
                  {hobbies.length ? 'Promise' : 'Start one'}
                </Button>
              </Row>
            ) : (
              upNext.slice(0, 2).map((u, i) => <UpNextRow key={u.task.id} item={u} first={i === 0} />)
            )}
          </View>
          </>
          )}
        </View>
      </View>
      {menu && <HomeMenu top={insets.top + 64} onClose={() => setMenu(false)} />}
    </View>
  );
}

/** The menu behind your initial: a small iOS-style popover, top right. */
function HomeMenu({ top, onClose }: { top: number; onClose: () => void }) {
  // on web, the click that opened the menu lands on its backdrop a moment later: ignore it
  const [openedAt] = useState(() => Date.now());
  const go = (path: '/knows' | '/help' | '/settings') => {
    onClose();
    router.push(path);
  };
  const items: { icon: 'sparkle' | 'info' | 'settings'; label: string; path: '/knows' | '/help' | '/settings' }[] = [
    { icon: 'sparkle', label: 'What Rusty knows', path: '/knows' },
    { icon: 'info', label: 'How Restie works', path: '/help' },
    { icon: 'settings', label: 'Settings', path: '/settings' },
  ];
  return (
    // above the room's tappable things (they sit on their own layers)
    <View style={[StyleSheet.absoluteFill, { zIndex: 50 }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => Date.now() - openedAt > 400 && onClose()} accessibilityRole="button" accessibilityLabel="Close menu" />
      <Animated.View entering={FadeIn.duration(140)} exiting={FadeOut.duration(120)} style={[styles.menu, { top }]} accessibilityViewIsModal>
        {items.map((it, i) => (
          <Pressable
            key={it.path}
            onPress={() => {
              tap();
              go(it.path);
            }}
            accessibilityRole="menuitem"
            style={({ pressed }) => [styles.menuRow, i > 0 && styles.menuDivider, pressed && { backgroundColor: colors.muted }]}
          >
            <T v="body" style={{ flex: 1 }}>
              {it.label}
            </T>
            <Icon name={it.icon} size={20} color={colors.inkSoft} />
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
}

const WHEN_COLOR: Record<UpNext['when'], string> = { late: colors.ink, today: colors.inkSoft, week: colors.inkSoft, anytime: colors.inkSoft };

/** One line of Up next: what, and when / which hobby. Opens the step. */
function UpNextRow({ item, first }: { item: UpNext; first: boolean }) {
  const t = item.task;
  const hobby = useStore((s) => (t.hobbyId ? s.hobbies[t.hobbyId] : undefined));
  const when = item.when === 'late' ? 'Overdue' : item.when === 'anytime' ? 'Anytime' : whenLabel(t.dueAt, t.timed);
  const what = hobby ? hobby.name : 'To-do';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.title}, ${when}, ${what}. Open it`}
      onPress={() => {
        tap();
        router.push(`/step/${t.id}`);
      }}
      style={({ pressed }) => [styles.row, !first && styles.rowDivider, pressed && { opacity: 0.6 }]}
    >
      {/* a paw promise: a filled orange dot with a paw; a to-do: an empty ring (like its checkbox) */}
      <View style={[styles.dot, t.kind === 'todo' ? { borderColor: colors.done } : { borderColor: colors.action, backgroundColor: colors.action }]}>
        {t.kind === 'promise' ? <Icon name="paw" size={12} color={colors.ink} /> : null}
      </View>
      {/* the step's name gets the whole width (it was cut to "Find chords for verse…"
          beside its day); when and which hobby go underneath */}
      <View style={{ flex: 1 }}>
        <T v="headline" numberOfLines={2}>
          {t.title}
        </T>
        <T v="caption" numberOfLines={1} color={WHEN_COLOR[item.when]}>
          {`${when} · ${what}`}
        </T>
      </View>
      <Icon name="right" size={18} color={colors.inkSoft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bellDot: { position: 'absolute', top: 4, right: 2, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  // room to breathe above the date (it sat against the top edge)
  header: { paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.md, gap: 2 },
  me: { width: 36, height: 36, borderRadius: 18, marginLeft: space.xs, backgroundColor: colors.action, alignItems: 'center', justifyContent: 'center' },
  menu: {
    position: 'absolute',
    right: space.lg,
    width: 240,
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.float,
  },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48, paddingHorizontal: space.lg },
  menuDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  weather: {
    paddingHorizontal: space.md,
    minHeight: 36,
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  week: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    bottom: space.md,
    // solid white: at night a frosted card turned grey and washed out
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: space.lg,
    paddingBottom: space.md,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: 440 - space.lg * 2,
    alignSelf: 'center',
    ...shadows.float,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 52, paddingVertical: 6 },
  link: { fontFamily: fonts.bodyExtra, textDecorationLine: 'underline', paddingVertical: 4 },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.border },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  log: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.action,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    minHeight: 44,
    ...shadows.float,
  },
});
