/**
 * Restie design tokens — carried over 1:1 from the med-fi design system
 * (medfi-src/design-system.md and src/index.css) so the hi-fi stays consistent.
 */
import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  // Round 7: orange means "you can tap this"; black is for text (and the
  // main button on an orange card). Anything you can press is
  //   orange fill (main action, or a selected choice) · pale orange with a
  //   deeper-orange edge (other choices) · black text (links)
  // and never pale-on-pale with no edge (that measured 1.1:1 on the page).
  // Black outlines everywhere (round 6) were too heavy: hard to breathe.
  paper: '#FFF1E3', // page: cream-orange (white cards sit on it)
  card: '#FFFFFF',
  muted: '#FFE4CC', // decoration only: icon tiles, pressed rows
  mutedPressed: '#FFD6B3',
  border: '#EFDFD0', // hairline dividers inside cards (decoration)
  field: '#968A80', // outline of inputs, checkboxes, radios (3.4:1 on white)
  outline: '#E06A1E', // edge of secondary buttons and chips (3.0:1 on the page, 3.4:1 on white)
  ink: '#161311', // text and black buttons (17:1)
  inkSoft: '#5E5650', // secondary text (6.5:1)
  action: '#FF7A1A', // orange: main buttons and big blocks, BLACK text on it (7:1)
  actionPressed: '#F06A0A',
  actionText: '#161311', // links are black (orange text is only 2.4:1 on the page)
  danger: '#C8321E', // delete / start over (4.8:1)
  disabled: '#E8DCD0',
  disabledText: '#8C7F74',
  accent: '#FF7A1A',
  hero: '#FF7A1A', // Rusty's check-ins: the same orange block
  heroDeep: '#F06A0A',
  peach: '#FFD9B8', // tags
  peachSoft: '#FFF7EF', // pressed state of white things
  peachSoft2: '#FFE4CC',
  peachLine: '#FF9F5A',
  beige: '#FFF7EF',
  amber: '#FFD34D',
  amberLine: '#F2C230',
  checkLine: '#968A80', // empty checkbox / radio (3.4:1 on white)
  track: '#FFE1C7', // empty part of progress bars
  done: '#678F4C', // matcha check (white check on it: 3.7:1)
  doneEdge: '#577D3F',
  olive: '#9FB768',
  successSurface: '#E8EFDC',
  successText: '#4A7A3A',
  butter: '#FFD34D',
  bubbleRusty: '#FFFFFF', // Rusty talks on white
  bubbleUser: '#161311', // you talk in black (white text)
  tagNew: '#FFE08A',
  scrim: 'rgba(22,19,17,0.45)',
  canvas: '#FFE9D6',
  cameraBg: '#161311',
  white: '#FFFFFF',
  whiteSoft: '#FFFFFF',
  // the corkboard's two notes, in the app's own colors (they were yellow and
  // lavender, which appear nowhere else): Hobbies orange like Rusty's cards,
  // To-dos cream paper like the white cards
  noteHobbies: '#FFB877', // soft apricot (the button orange was too loud for a note)
  noteTodos: '#D5E2BF', // light matcha (softer: the first one was too bright)
  // matcha: the second brand color (round 2 asked for orange AND green that
  // pop). Orange = hobbies, Rusty, the main action; matcha = to-dos and
  // anything done or growing. Black text on both.
  matcha: '#A3BE84', // fills: badges (black on it 9:1), a soft dusty matcha
  matchaDeep: '#4A7A3A', // green text (5.1:1)
  matchaSoft: '#E8EFDC', // tints
  noteYellow: '#F6D98E',
  notePurple: '#D9C3E2',
  toast: '#161311',
} as const;

export const fonts = {
  heading: 'Baloo2_800ExtraBold',
  headingBold: 'Baloo2_800ExtraBold',
  headingMedium: 'Baloo2_700Bold',
  italic: 'Outfit_500Medium',
  body: 'Outfit_400Regular',
  bodySemi: 'Outfit_500Medium',
  bodyBold: 'Outfit_600SemiBold',
  bodyExtra: 'Outfit_700Bold',
} as const;

/** Type scale from the design system (size / line height). */
export const type = {
  display: { fontFamily: fonts.headingBold, fontSize: 34, lineHeight: 42, color: colors.ink },
  title1: { fontFamily: fonts.heading, fontSize: 25, lineHeight: 32, color: colors.ink },
  title2: { fontFamily: fonts.headingMedium, fontSize: 20, lineHeight: 26, color: colors.ink },
  headline: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 22, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
  callout: { fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.ink },
  label: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 19, color: colors.ink },
  // 14px minimum: the smallest text in the app must stay readable (13 was too small to read comfortably)
  caption: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.inkSoft },
  eyebrow: {
    fontFamily: fonts.bodyExtra,
    fontSize: 13,
    lineHeight: 17,
    letterSpacing: 0.9,
    color: colors.inkSoft,
  },
  timer: { fontFamily: fonts.headingMedium, fontSize: 52, lineHeight: 60, color: colors.ink },
} satisfies Record<string, TextStyle>;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { card: 26, input: 18, sheet: 28, pill: 999 } as const;
export const touch = 44;

const shadow = (y: number, blur: number, opacity: number): ViewStyle =>
  Platform.select<ViewStyle>({
    web: { boxShadow: `0 ${y}px ${blur}px rgba(35,31,28,${opacity})` } as ViewStyle,
    default: {
      shadowColor: '#231F1C',
      shadowOffset: { width: 0, height: y },
      shadowOpacity: opacity,
      shadowRadius: blur / 2,
      elevation: Math.round(y * 1.5),
    },
  })!;

export const shadows = {
  soft: shadow(2, 10, 0.07),
  float: shadow(10, 30, 0.14),
} as const;
