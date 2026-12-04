/**
 * Rusty's notes (the bell on Home): his reminders and news from the last few
 * days, newest first. Opening the list marks them read.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { CHEVRON, RustyAvatar, T, tap } from '@/components/ui';
import { useStore } from '@/data/store';
import { ago } from '@/lib/time';
import { markSeen, remindersOf, unreadOf } from '@/lib/reminders';
import { colors, fonts, space } from '@/theme/tokens';

export default function Inbox() {
  const [items] = useState(() => remindersOf(useStore.getState()));
  const [unread] = useState(() => new Set(unreadOf(useStore.getState()).map((r) => r.id)));
  const reminders = useStore((s) => s.profile.settings.notifications);

  // opening the list reads them
  useEffect(() => {
    if (items.length) markSeen(...items.map((r) => r.id));
  }, [items]);

  return (
    <Sheet title="Rusty’s notes">
      {items.length === 0 ? (
        <View style={{ alignItems: 'center', gap: space.sm, paddingVertical: space.lg }}>
          <RustyAvatar pose="sleep" size={72} />
          <T v="callout" center color={colors.inkSoft}>
            Nothing new. Rusty will let you know when a promise comes up, or when he has news.
          </T>
        </View>
      ) : (
        <View>
          {items.map((r, i) => (
            <Pressable
              key={r.id}
              onPress={() => {
                tap();
                router.replace(r.url as never);
              }}
              accessibilityRole="button"
              accessibilityLabel={`${unread.has(r.id) ? 'New. ' : ''}${r.title}. ${r.body}. ${ago(new Date(r.at).toISOString())}`}
              style={({ pressed }) => [s.row, i > 0 && s.divider, pressed && { opacity: 0.7 }]}
            >
              <View style={[s.emoji, unread.has(r.id) && { backgroundColor: colors.action }]}>
                <T v="title2" style={{ textAlign: 'center' }}>
                  {r.emoji}
                </T>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="headline" style={unread.has(r.id) ? { fontFamily: fonts.bodyExtra } : null}>
                  {r.title}
                </T>
                <T v="caption">{`${r.body} · ${ago(new Date(r.at).toISOString()).toLowerCase()}`}</T>
              </View>
              {unread.has(r.id) && <View style={s.dot} />}
              <Icon name="right" size={CHEVRON} color={colors.inkSoft} />
            </Pressable>
          ))}
        </View>
      )}
      <T v="caption" center>
        {reminders ? 'Reminders are on: Rusty pings you at the time you promise a step (never 10pm–8am).' : 'Reminders are off. Turn them on in Settings to get a ping at the time you promise a step.'}
      </T>
    </Sheet>
  );
}

const s = StyleSheet.create({
  // a plain list (no boxes): new ones have an orange icon, a bold title and a dot
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  emoji: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.action },
});
