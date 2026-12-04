/**
 * One frame on Rusty's wall, up close (round 2 feedback: each of the three
 * frames should open on its own, zoom in, and let you choose what hangs there).
 *
 *   A keepsake in it ... zoomed in, its caption · Change picture · Take it down · Open keepsake
 *   Empty .............. choose one of your keepsakes for it
 * The Keepsakes tab (and the "Keepsakes" label in the room) still has them all.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { KeepsakeImage } from '@/components/KeepsakeImage';
import { Sheet } from '@/components/Sheet';
import { Button, Row, T, Tag, tap } from '@/components/ui';
import { hangInFrame, setWall } from '@/data/actions';
import { keepsakesOf, wallOf } from '@/data/selectors';
import { showToast, useDerived, useStore } from '@/data/store';
import type { Keepsake } from '@/data/types';
import { dateLabel } from '@/lib/time';
import { FRAME_NAMES } from '@/room/layout';
import { colors, radius, space } from '@/theme/tokens';

export default function Frame() {
  const { slot } = useLocalSearchParams<{ slot: string }>();
  const i = Math.min(2, Math.max(0, Number(slot) || 0));
  const wall = useDerived(wallOf);
  const all = useDerived(keepsakesOf);
  const k = wall[i];
  const [choosing, setChoosing] = useState(!k);
  const name = FRAME_NAMES[i];

  const choose = (pick: Keepsake) => {
    const before = useStore.getState().profile.mind.wall ?? wall.map((x) => x?.id ?? null);
    hangInFrame(i, pick.id);
    tap('success');
    showToast(`“${pick.caption}” is in ${name} now.`, () => setWall(before));
    setChoosing(false);
  };

  const takeDown = () => {
    if (!k) return;
    hangInFrame(i, null);
    showToast('Taken down. It’s still in your keepsakes.', () => hangInFrame(i, k.id));
    router.back();
  };

  if (choosing || !k) {
    return (
      <Sheet title={k ? 'Change the picture' : `An empty frame`}>
        <T v="callout" color={colors.inkSoft}>
          {all.length ? `Pick a keepsake for ${name}.` : 'No keepsakes yet. Save one after a step and it can hang here.'}
        </T>
        <ScrollView style={{ maxHeight: 360 }} contentContainerStyle={styles.grid}>
          {all.map((x) => {
            const at = wall.findIndex((w) => w?.id === x.id);
            const here = at === i;
            return (
              <Pressable
                key={x.id}
                onPress={() => (here ? setChoosing(false) : choose(x))}
                accessibilityRole="button"
                accessibilityState={{ selected: here }}
                accessibilityLabel={`${x.caption}${here ? ', in this frame now' : at >= 0 ? `, hanging in ${FRAME_NAMES[at]}` : ''}`}
                style={({ pressed }) => [styles.tile, here && styles.tileHere, pressed && { opacity: 0.7 }]}
              >
                <KeepsakeImage keepsake={x} style={styles.thumb} />
                <T v="label" numberOfLines={2}>
                  {x.caption}
                </T>
                {here ? <Tag color={colors.peach}>Here now</Tag> : at >= 0 ? <Tag color={colors.track}>{`On the wall`}</Tag> : null}
              </Pressable>
            );
          })}
        </ScrollView>
        <Row>
          {all.length === 0 ? (
            <Button full={false} style={{ flex: 1 }} icon="camera" onPress={() => router.replace('/camera')}>
              Take a photo
            </Button>
          ) : null}
          <Button full={false} small variant="tertiary" style={{ flex: 1 }} onPress={() => (k ? setChoosing(false) : router.replace('/keepsakes'))}>
            {k ? 'Keep this one' : 'See all keepsakes'}
          </Button>
        </Row>
      </Sheet>
    );
  }

  return (
    <Sheet>
      {/* zooms in from the wall */}
      <Animated.View entering={ZoomIn.duration(280)} style={styles.frame}>
        <View style={styles.mat}>
          <KeepsakeImage keepsake={k} style={{ width: '100%', height: '100%' }} fit="cover" />
        </View>
      </Animated.View>
      <View style={{ alignItems: 'center', gap: 2 }}>
        <T v="title2" center>
          {k.caption}
        </T>
        <T v="caption" center>
          {dateLabel(k.createdAt)}
        </T>
      </View>
      <Row>
        <Button full={false} small variant="secondary" icon="gallery" style={{ flex: 1 }} onPress={() => setChoosing(true)}>
          Change picture
        </Button>
        <Button full={false} small variant="tertiary" style={{ flex: 1 }} onPress={takeDown}>
          Take it down
        </Button>
      </Row>
      <Button small variant="tertiary" onPress={() => router.replace(`/keepsake/${k.id}`)}>
        Open keepsake ›
      </Button>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'center',
    width: '86%',
    maxWidth: 320,
    aspectRatio: 1,
    backgroundColor: '#C99460',
    borderColor: '#B98250',
    borderWidth: 8,
    borderRadius: 6,
    padding: 10,
  },
  mat: { flex: 1, backgroundColor: '#FFF7E7', padding: 6, overflow: 'hidden' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingBottom: space.sm },
  tile: { width: '31.5%', gap: 4, padding: 6, borderRadius: radius.input, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  tileHere: { borderColor: colors.outline, borderWidth: 2.5, backgroundColor: colors.muted },
  thumb: { width: '100%', aspectRatio: 1, borderRadius: 10, backgroundColor: colors.canvas },
});
