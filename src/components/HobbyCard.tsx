import { View } from 'react-native';

import { ofCount } from '@/copy';
import { nextStepOf, progressOf } from '@/data/selectors';
import { useDerived } from '@/data/store';
import type { Hobby } from '@/data/types';
import { ago, daysBetween } from '@/lib/time';
import { colors, space } from '@/theme/tokens';

import { HobbyArt, useOfferFor } from './HobbyArt';
import { Card, ProgressBar, Row, T, Tag } from './ui';

/** Hobby sticker, name, goal, milestone bar, what's next. */
export function HobbyCard({ hobby, onPress }: { hobby: Hobby; onPress: () => void }) {
  const progress = useDerived((s) => progressOf(s, hobby.id), [hobby.id]);
  const next = useDerived((s) => nextStepOf(s, hobby.id), [hobby.id]);
  const offer = useOfferFor(hobby.id);
  const isNew = daysBetween(new Date(hobby.createdAt), new Date()) < 1;
  const doneToday = hobby.lastDoneAt && daysBetween(new Date(hobby.lastDoneAt), new Date()) === 0;
  const label = `${hobby.name}. ${hobby.kind === 'goal' ? `Goal: ${hobby.goal}.` : ''} Last worked on ${ago(hobby.lastDoneAt)}.`;

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={label}
      style={[
        { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
        doneToday && { borderColor: colors.done, borderWidth: 2 },
        hobby.status === 'paused' && { opacity: 0.7 },
      ]}
    >
      {/* each hobby gets its own soft tile (apricot, matcha or butter), so the list isn't all one orange */}
      <View style={{ width: 64, height: 64, borderRadius: 16, backgroundColor: tileColor(hobby.id), alignItems: 'center', justifyContent: 'center' }}>
        <HobbyArt hobby={hobby} size={50} />
      </View>
      <View style={{ flex: 1, gap: space.xs }}>
        {/* Name wraps (never runs off the card); tags sit after it; when you
            last worked on it gets its own line so long names can't push it out. */}
        <Row gap={6} style={{ flexWrap: 'wrap' }}>
          <T v="title2">{hobby.name}</T>
          {isNew && <Tag>New</Tag>}
          {hobby.status === 'paused' && <Tag color={colors.border}>Resting</Tag>}
          {offer && <Tag color={colors.peach}>Rusty drew something</Tag>}
        </Row>
        <T v="callout" color={colors.inkSoft} numberOfLines={2}>
          {hobby.kind === 'goal' ? hobby.goal : `Just for fun${hobby.rhythm ? ` · ${hobby.rhythm}` : ''}`}
        </T>
        {progress.milestones.length > 0 && (
          <ProgressBar
            done={progress.milestonesDone}
            total={progress.milestones.length}
            label={ofCount({ done: progress.milestonesDone, total: progress.milestones.length }, 'milestone')}
            style={{ marginTop: space.xs }}
          />
        )}
        {/* less to read (round 2): the bar is the progress; the page has the details */}
        {progress.current ? null : progress.milestones.length > 0 ? (
          <T v="caption" color={colors.successText}>
            Goal reached 🎉
          </T>
        ) : null}
        {next ? (
          <T v="caption" color={colors.ink}>
            {`${next.dueAt ? '🐾 ' : ''}Next: ${next.title}`}
          </T>
        ) : progress.milestones.length === 0 ? (
          // nothing planned yet: say what tapping does (instead of a dead end)
          <T v="caption" color={colors.actionText}>
            No next step yet · tap to add one ›
          </T>
        ) : null}
      </View>
    </Card>
  );
}

const TILES = [colors.muted, colors.matchaSoft, '#FFF0C2'];
/** The same soft color for a hobby every time. */
export function tileColor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return TILES[Math.abs(h) % TILES.length];
}
