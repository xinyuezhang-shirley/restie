/**
 * Rusty's project of the day (round 2 feedback: his personality loop should
 * feel stronger, with more about what he's working on each day).
 *
 * Every day he has one small project of his own: picked from the day (so it's
 * the same all day, on every device), usually one of your crafts, sometimes
 * something only a cat would attempt. It moves along with the day: morning
 * he starts it, afternoon he's in the messy middle, evening it's done (in
 * his own way). The room's subtitle, what he says, his chat and his diary all
 * talk about it.
 */
import type { HobbyIcon } from '@/data/types';
import { dayKey } from '@/lib/time';

export interface Project {
  /** his version of a craft (matches a hobby's room object), or his own thing */
  icon: HobbyIcon | 'cat';
  /** "a portrait of the moon" */
  name: string;
  /** what he's doing, by part of the day: "sketching the moon's outline" */
  doing: [string, string, string];
  /** what he says about it, by part of the day */
  says: [string, string, string];
}

const PROJECTS: Project[] = [
  {
    icon: 'drawing',
    name: 'a portrait of the moon',
    doing: ['sketching the moon’s outline (it’s a bit square)', 'adding way too many craters to the moon', 'signing his moon painting with one paw'],
    says: ['today I’m painting the moon. from memory. I’ve seen it twice.', 'the moon has nine craters now. it needed eight.', 'my moon is done. it has whiskers. I think that’s accurate.'],
  },
  {
    icon: 'drawing',
    name: 'a picture of you',
    doing: ['starting a portrait of you (no peeking)', 'painting your portrait. it’s mostly ears so far', 'finishing your portrait. it looks a lot like a cat'],
    says: ['I’m painting you today. please hold still. forever.', 'your portrait is coming along. I gave you better ears.', 'done! it’s you. you’re a cat in it. you’re welcome.'],
  },
  {
    icon: 'baking',
    name: 'a fish-shaped loaf',
    doing: ['mixing dough for a fish-shaped loaf', 'shaping the dough into a fish (or a boot)', 'guarding his fish loaf while it cools'],
    says: ['today’s project: bread shaped like a fish. the dough doesn’t know yet.', 'the fish loaf is rising. it looks more like a boot now. a nice boot.', 'the fish bread is done. I will not be sharing the tail.'],
  },
  {
    icon: 'baking',
    name: 'tiny cookies',
    doing: ['measuring flour for very tiny cookies', 'pressing paw prints into each tiny cookie', 'counting the tiny cookies (he ate three)'],
    says: ['I’m baking tiny cookies. paw-sized. for paws.', 'every cookie gets one paw print. it’s my brand.', 'there were twelve cookies. there are nine. no further questions.'],
  },
  {
    icon: 'guitar',
    name: 'a song about the rug',
    doing: ['writing the first line of a song about the rug', 'practicing the rug song’s tricky part', 'performing the rug song for the plant'],
    says: ['I’m writing a song today. it’s about the rug. the rug deserves it.', 'the rug song has a chorus now. it goes “rug.” very catchy.', 'the rug song is finished! the plant liked it. I could tell.'],
  },
  {
    icon: 'guitar',
    name: 'one perfect chord',
    doing: ['trying to play one chord perfectly', 'playing the same chord very slowly', 'playing his one chord with great feeling'],
    says: ['goal for today: one perfect chord. just one.', 'the chord is almost perfect. my claws keep adding notes.', 'I played it! one perfect chord. I’m retiring now.'],
  },
  {
    icon: 'reading',
    name: 'a mystery book',
    doing: ['starting a mystery book (he suspects the butler)', 'reading the mystery’s twisty middle part', 'reading the last page of the mystery, gasping'],
    says: ['new book today! a mystery. I already suspect the dog.', 'the mystery is very twisty. I had to nap through a chapter to cope.', 'it WAS the dog. I knew it. I always know.'],
  },
  {
    icon: 'writing',
    name: 'a poem for the window',
    doing: ['writing a poem for the window', 'looking for a word that rhymes with “window”', 'reading his window poem out loud'],
    says: ['I’m writing a poem for the window today. it’s been a good window.', 'nothing rhymes with window. I tried “din-doh.”', 'my window poem is done. the window seemed moved.'],
  },
  {
    icon: 'writing',
    name: 'his memoirs',
    doing: ['starting chapter one of his memoirs', 'writing the chapter about the red dot', 'writing the last chapter: “and then I napped”'],
    says: ['I’m writing my life story today. chapter one: I was born cute.', 'I’m on the red dot chapter. it’s very emotional.', 'my memoirs are done. the ending is a nap. no spoilers.'],
  },
  {
    icon: 'gardening',
    name: 'a catnip seed',
    doing: ['planting one catnip seed', 'watering the catnip seed and staring at it', 'checking if the catnip grew (it did not, yet)'],
    says: ['I planted one catnip seed today. I’ll be watching it closely.', 'I watered the seed. then I watched it. nothing yet. I’m patient. mostly.', 'no sprout yet. gardens take a while. so do good things.'],
  },
  {
    icon: 'gardening',
    name: 'a leaf for the plant',
    doing: ['cheering the little plant on', 'telling the plant it’s doing great', 'measuring the plant with his paw'],
    says: ['today I’m helping the plant grow one new leaf. with encouragement.', 'I told the plant it’s doing great. it is. look at it.', 'the plant is exactly one paw tall. we’re both proud.'],
  },
  {
    icon: 'cat',
    name: 'a blanket fort',
    doing: ['planning a blanket fort', 'building a blanket fort out of one sock', 'resting inside his blanket fort'],
    says: ['big project today: a blanket fort. I have one sock so far.', 'the fort has walls now. and a door. the door is also the sock.', 'my fort is finished. it’s very exclusive. you can visit.'],
  },
  {
    icon: 'cat',
    name: 'a collection of buttons',
    doing: ['looking for buttons for his collection', 'sorting his buttons by roundness', 'admiring his button collection'],
    says: ['I’m collecting buttons today. I have one. it was on your coat.', 'I’m sorting my buttons. they’re all round. this is harder than it looks.', 'my button collection is complete. I have four. it’s a lot.'],
  },
  {
    icon: 'cat',
    name: 'a knitted scarf',
    doing: ['casting on a tiny knitted scarf', 'knitting (mostly unknitting) his scarf', 'trying on his very short scarf'],
    says: ['I’m knitting a scarf today. I already have a ball of yarn and opinions.', 'the scarf is going well. I mean, the yarn is everywhere. same thing.', 'my scarf is done! it’s three rows long. it’s a neck bracelet.'],
  },
  {
    icon: 'cat',
    name: 'a map of the room',
    doing: ['starting a map of the room', 'marking the best nap spots on his map', 'adding a compass to his map. it points to the rug'],
    says: ['today I’m making a map of our room. for explorers.', 'I marked all the nap spots. it’s mostly nap spots.', 'the map is done. every arrow points to the rug. it’s correct.'],
  },
];

const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

/** Today's project. Usually your crafts (7 days in 10, when you have hobbies he can try). */
export function projectFor(date: string, hobbyIcons: HobbyIcon[]): Project {
  const h = hash(`project-${date}`);
  const yours = PROJECTS.filter((p) => p.icon !== 'cat' && hobbyIcons.includes(p.icon));
  const pool = yours.length && h % 10 < 7 ? yours : PROJECTS.filter((p) => p.icon === 'cat' || !yours.length);
  return pool[Math.floor(h / 10) % pool.length];
}

/** 0 = morning (starting), 1 = afternoon (the messy middle), 2 = evening (done). */
export function partOfDay(d = new Date()): 0 | 1 | 2 {
  const h = d.getHours();
  return h < 12 ? 0 : h < 17 ? 1 : 2;
}

export function projectToday(hobbyIcons: HobbyIcon[], d = new Date()) {
  const p = projectFor(dayKey(d), hobbyIcons);
  const part = partOfDay(d);
  return { project: p, part, doing: p.doing[part], says: p.says[part] };
}

/**
 * A cat says meow. About one line in three gets a little cat sound at the
 * start or end; never twice, never on stage directions like "(he's asleep)".
 */
export function meowy(text: string, seed = Math.random()): string {
  if (/meow|mrr|purr|^\(|^\*/i.test(text)) return text;
  const r = seed % 1;
  if (r < 0.1) return `meow! ${text}`;
  if (r < 0.18) return `mrrp. ${text}`;
  if (r < 0.26) return `${text.replace(/[.!]$/, '')}. meow meow.`;
  if (r < 0.33) return `${text} *purr*`;
  return text;
}
