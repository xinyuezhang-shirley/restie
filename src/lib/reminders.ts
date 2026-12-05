/**
 * Rusty's reminder loop (round 2): the things he reminds you of, and the news
 * he has for you, in one place.
 *
 *   Reminders   a paw promise reaches its time (a promise with no time: your
 *               usual hobby hour that day, else 6pm)
 *   News        every step of a milestone is done (is it done?) · Rusty drew
 *               something for you · he brought a souvenir back from his walk
 *
 * (His finished project of the day used to be news too: tapping it only
 * showed him talking. It lives in the room's narration and his chat now.)
 *
 * They're derived from your data (nothing extra to sync), plus what you've
 * seen or snoozed (profile.mind.inbox). Where they show up:
 *   - a banner at the top of the app, only for what you'd act on right now
 *     (`interrupt`): a promise whose time came, a milestone that may be done
 *   - the bell on Home: everything from the last few days, unread dot
 *   - a system notification: on a phone, promises are scheduled with
 *     expo-notifications (src/lib/notifications.ts); in a browser tab
 *     that's in the background, a browser notification, if you allowed them
 * Same values as the rest of Restie: at most one reminder per promise, never
 * between 10pm and 8am for system notifications, nothing guilt-y.
 */
import { router } from 'expo-router';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { create } from 'zustand';

import { milestoneCount } from '@/data/selectors';
import { alive, patchMind, useStore, type RestieState } from '@/data/store';
import { preferredHour } from '@/rusty/knows';

export interface Reminder {
  id: string;
  kind: 'promise' | 'news';
  /** ms: when it came (or comes) due */
  at: number;
  title: string;
  body: string;
  /** where "Open" goes */
  url: string;
  taskId?: string;
  emoji: string;
  /** worth a banner / browser notification (something to do now); else bell only */
  interrupt: boolean;
}

const DAY = 86_400_000;
/** Older than this, it's not news anymore. */
const KEEP = 3 * DAY;

/** When a promise reminds you: its time, or your usual hobby hour that day (else 6pm). */
function promiseTime(s: RestieState, dueAt: string, timed: boolean): number {
  const d = new Date(dueAt);
  if (timed) return d.getTime();
  d.setHours(preferredHour(s) ?? 18, 0, 0, 0);
  return d.getTime();
}

/** Every reminder and bit of news that's due by `now` (newest first). */
export function remindersOf(s: RestieState, now = Date.now()): Reminder[] {
  const out: Reminder[] = [];
  const within = (at: number) => at <= now && now - at < KEEP;

  for (const t of alive(s.tasks)) {
    if (t.kind !== 'promise' || t.status !== 'open' || !t.dueAt) continue;
    const at = promiseTime(s, t.dueAt, !!t.timed);
    if (!within(at)) continue;
    const hobby = t.hobbyId ? s.hobbies[t.hobbyId] : undefined;
    out.push({
      // a new day or time is a new reminder
      id: `p:${t.id}:${t.dueAt}`,
      kind: 'promise',
      at,
      title: `Still up for “${t.title}”?`,
      body: `${hobby ? `${hobby.name} · ` : ''}${t.minutes ? `${t.minutes} min. ` : ''}No pressure, even 5 minutes counts.`,
      url: '/hobbies',
      taskId: t.id,
      emoji: '🐾',
      interrupt: true,
    });
  }

  // a milestone whose steps are all done: Rusty asks (never marks it himself)
  for (const m of alive(s.milestones)) {
    if (m.doneAt) continue;
    const c = milestoneCount(s, m.hobbyId, m.id);
    if (!c.total || c.done < c.total) continue;
    const last = Math.max(...alive(s.tasks).filter((t) => t.milestoneId === m.id && t.doneAt).map((t) => new Date(t.doneAt!).getTime()));
    if (!within(last)) continue;
    out.push({ id: `m:${m.id}`, kind: 'news', at: last, title: `Every step of “${m.title}” is done`, body: 'Is the milestone done, or does it need another step?', url: `/hobby/${m.hobbyId}`, emoji: '🏁', interrupt: true });
  }

  for (const o of s.profile.mind.artOffers ?? []) {
    const at = new Date(o.at).getTime();
    if (!within(at)) continue;
    out.push({ id: `a:${o.id}`, kind: 'news', at, title: 'Rusty drew something for you', body: `${o.object}. Want to keep it?`, url: o.kind === 'hobby' ? `/hobby/${o.targetId}` : `/keepsake/${o.targetId}`, emoji: '🎨', interrupt: false });
  }

  for (const k of alive(s.keepsakes)) {
    if (k.kind !== 'rusty' || k.sticker === 'rusty-diary' || k.sticker === 'rusty-card') continue;
    const at = new Date(k.createdAt).getTime();
    if (!within(at)) continue;
    out.push({ id: `k:${k.id}`, kind: 'news', at, title: 'Rusty brought you something', body: k.caption, url: `/keepsake/${k.id}`, emoji: '🍂', interrupt: false });
  }

  return out.sort((a, b) => b.at - a.at);
}

/* ------------------------------------------------------------- seen state */

const inboxOf = (s: RestieState) => s.profile.mind.inbox ?? { seen: [], snooze: {} };

export function isSeen(s: RestieState, id: string) {
  return inboxOf(s).seen.includes(id);
}

export function markSeen(...ids: string[]) {
  const box = inboxOf(useStore.getState());
  const seen = [...new Set([...ids, ...box.seen])].slice(0, 200);
  patchMind({ inbox: { ...box, seen } });
}

/** "Later": remind again in an hour (a minute with Demo speed). */
export function snooze(id: string) {
  const s = useStore.getState();
  const box = inboxOf(s);
  const until = Date.now() + (s.profile.settings.demoSpeed ? 60_000 : 3_600_000);
  patchMind({ inbox: { ...box, snooze: { ...box.snooze, [id]: until } } });
}

/** Unread, and not snoozed right now. */
export function unreadOf(s: RestieState, now = Date.now()): Reminder[] {
  const box = inboxOf(s);
  return remindersOf(s, now).filter((r) => !box.seen.includes(r.id) && !((box.snooze[r.id] ?? 0) > now));
}

/* ------------------------------------------------------------------ banner */

/** The one reminder showing as a banner right now. */
export const useBanner = create<{ current: Reminder | null; shown: string[]; notified: string[] }>(() => ({ current: null, shown: [], notified: [] }));

export function closeBanner() {
  useBanner.setState({ current: null });
}

/* --------------------------------------------------- browser notifications */

export const webNotifications = Platform.OS === 'web' && typeof window !== 'undefined' && 'Notification' in window;

function quiet(d = new Date()) {
  return d.getHours() >= 22 || d.getHours() < 8;
}

function notifyBrowser(r: Reminder) {
  if (!webNotifications || window.Notification.permission !== 'granted') return;
  try {
    const n = new window.Notification(`${r.emoji} ${r.title}`, { body: r.body, tag: r.id, icon: '/favicon.ico' });
    n.onclick = () => {
      // bring the tab forward AND go where the note points
      window.focus();
      n.close();
      markSeen(r.id);
      router.push(r.url as never);
    };
  } catch {
    // some browsers only allow notifications from a service worker
  }
}

/* -------------------------------------------------------------------- loop */

/**
 * Mount once (root layout). Every 20 s, and when the app comes back to the
 * front, it looks for anything newly due: shows it as a banner (one at a
 * time, newest first) and, if the tab is in the background, as a browser
 * notification.
 */
export function useReminderLoop(enabled: boolean, busy?: () => boolean) {
  useEffect(() => {
    if (!enabled) return;
    const check = () => {
      const s = useStore.getState();
      if (!s.profile.onboardedAt) return;
      // only what's worth interrupting for; the rest waits quietly under the bell
      const fresh = unreadOf(s).filter((r) => r.interrupt && !useBanner.getState().shown.includes(r.id));
      if (!fresh.length) return;
      const hidden = Platform.OS === 'web' && typeof document !== 'undefined' && document.visibilityState === 'hidden';
      if (hidden) {
        // in the background: a browser notification (once each); the banner waits until you're back
        const b = useBanner.getState();
        const todo = fresh.filter((r) => !b.notified.includes(r.id)).slice(0, 2);
        if (s.profile.settings.notifications && !quiet()) for (const r of todo) notifyBrowser(r);
        useBanner.setState({ notified: [...b.notified, ...fresh.map((r) => r.id)] });
        return;
      }
      // not over the first-run tour, not over another banner
      if (useBanner.getState().current || busy?.()) return;
      // promises before news; within each, the newest
      const next = fresh.find((r) => r.kind === 'promise') ?? fresh[0];
      useBanner.setState((b) => ({ current: next, shown: [...b.shown, next.id] }));
    };
    const first = setTimeout(check, 4000);
    const id = setInterval(check, 20_000);
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => {
      clearTimeout(first);
      clearInterval(id);
      sub.remove();
    };
  }, [enabled, busy]);
}

/** Settings → Gentle reminders, in a browser: ask for permission. */
export async function askBrowserPermission(): Promise<boolean> {
  if (!webNotifications) return false;
  if (window.Notification.permission === 'granted') return true;
  if (window.Notification.permission === 'denied') return false;
  return (await window.Notification.requestPermission()) === 'granted';
}
