/**
 * Life milestones have stories: finishing school, prison and release, losing someone to old
 * age, a regrown limb, starvation, and every decade birthday from 10 to 100.
 */
import { check, gain, hintFor, register, type Ctx } from '../core/story';
import type { Deltas, Mood, StatKey } from '../core/types';

type O = [label: string, stat: StatKey | null, diff: number, ok: string, bad: string, win: Deltas, lose?: Deltas];
interface M { title: string; bg: string; mood: Mood; text: string; opts: O[] }

/** Log keys that open a milestone scene, and the scene they open. */
export const MILESTONE_BY_LOG: Record<string, string> = {
  'edu.primary': 'ms.edu.primary', 'edu.secondary': 'ms.edu.secondary', 'edu.higher': 'ms.edu.higher',
  'life.prison': 'ms.prison', 'life.released': 'ms.released', 'people.died_old': 'ms.died_old',
  'body.regrown': 'ms.regrown', 'species.starving': 'ms.starving',
};

const MS: Record<string, M> = {
  'edu.primary': { title: 'Graduation day (primary)', bg: 'school', mood: 'happy', text: 'Primary school is over. Everyone signs each other\'s shirts. Your best friend writes "don\'t get eaten" on your sleeve, which is a joke, mostly.', opts: [
    ['Bury a time capsule with your friends', null, 0, 'You bury a tin box under the school cherry tree: a comic, a drawing of a devil, a letter to your future self.', '', { stats: { sanity: 4 } }],
    ['Thank your favourite teacher', null, 0, 'She hugs you and says she will be watching to see what you become.', '', { stats: { sanity: 3, resolve: 1 } }],
  ] },
  'edu.secondary': { title: 'High school graduation', bg: 'school', mood: 'happy', text: 'The graduation ceremony. The second button of your school jacket, by tradition, goes to the person who matters most. Someone is waiting to ask you for yours.', opts: [
    ['Give it to them', 'looks', 30, 'Their face lights up. They keep it for years.', 'You fumble it and drop it in a puddle. They keep it anyway.', { stats: { sanity: 5 } }, { stats: { sanity: 3 } }],
    ['Give it to your mother instead', null, 0, 'She pretends it is silly. She keeps it in her jewellery box for the rest of her life.', '', { stats: { sanity: 4 } }],
  ] },
  'edu.higher': { title: 'A degree', bg: 'school', mood: 'smirk', text: 'You graduate from university. Your thesis was on the psychology of fear. Your supervisor says the Bureau has read it.', opts: [
    ['Send it to the Bureau yourself', null, 0, 'A week later, a letter: they would like to talk.', '', { notoriety: 2, stats: { smarts: 1 } }],
    ['Frame it and forget about it', null, 0, 'It hangs in your hallway. You stop seeing it within a month.', '', { stats: { sanity: 2 } }],
  ] },
  prison: { title: 'The first night inside', bg: 'prison', mood: 'scared', text: 'The cell door closes. The sound it makes is the loudest thing you have ever heard. Your cellmate looks up from his book and says, "First time? It gets quieter."', opts: [
    ['Ask him how long he has been here', null, 0, '"Eleven years," he says. "Devil contract went wrong. Killed my landlord." He goes back to his book.', '', { stats: { sanity: -1 } }],
    ['Lie down and stare at the ceiling', null, 0, 'You count the cracks. There are forty-two. You count them every night after that.', '', { stats: { resolve: 1 } }],
  ] },
  released: { title: 'Free', bg: 'street_day', mood: 'happy', text: 'The gate opens. The street outside is louder and brighter than you remembered. Nobody is waiting for you. Or someone is.', opts: [
    ['Walk to the sea', null, 0, 'You walk all day until you reach the water. You stand in it up to your knees and cry and laugh.', '', { stats: { sanity: 6 } }],
    ['Find a job, today', 'resolve', 45, 'A ramen shop owner who did time himself gives you a chance. You work hard.', 'Every door closes when they see the gap in your record.', { money: 500, stats: { resolve: 2 } }, { stats: { sanity: -3 } }],
  ] },
  died_old: { title: 'A quiet goodbye', bg: 'graveyard', mood: 'sad', text: 'Someone you have known for years dies peacefully, of old age. In a world full of devils, it feels almost like a gift.', opts: [
    ['Visit the grave every year', null, 0, 'You go every year, with their favourite flowers, and tell them what has happened.', '', { stats: { sanity: 3 } }],
    ['Tell their stories to someone younger', null, 0, 'You tell a child about them. They will live a little longer that way.', '', { stats: { sanity: 4 } }],
  ] },
  regrown: { title: 'It grew back', bg: 'bedroom', mood: 'scared', text: 'You wake up and it is there again: the part of you a devil took. Pink, new, aching, yours. The devil heart in your chest beats a little smugly.', opts: [
    ['Test it', 'strength', 30, 'It works perfectly. Better than before.', 'It is clumsy for a week.', { stats: { strength: 1 } }, {}],
    ['Thank the heart', null, 0, 'It goes warm in your chest. You feel less alone.', '', { stats: { sanity: 3 } }],
  ] },
  starving: { title: 'Starving', bg: 'alley', mood: 'scared', text: 'There is no blood. Your body is starting to eat itself. Every person you pass smells like dinner, and you hate yourself for noticing.', opts: [
    ['Find the black-market clinic', 'smarts', 40, 'You find it. It costs everything you have. It is enough.', 'You find it closed, a Bureau seal on the door.', { money: -800, blood: 40, stats: { sanity: 2 } }, { stats: { sanity: -4 } }],
    ['Feed on a devil instead', 'strength', 55, 'You catch a small devil in an alley and drain it. It tastes of fear.', 'It fights back. You lose.', { blood: 50, stats: { sanity: -3 } }, { stats: { health: -10 } }],
  ] },
};

/** Decade birthdays. */
const BDAY: Record<number, [string, string, O[]]> = {
  10: ['Ten', 'You are ten. Your cake has a sugar devil on it that your father made, badly. It looks like a cat.', [['Make a wish', null, 0, 'You wish to be brave. You will need it.', '', { stats: { resolve: 1, sanity: 2 } }], ['Eat the devil first', null, 0, 'You bite its head off. Everyone cheers.', '', { stats: { sanity: 3 } }]]],
  20: ['Twenty', 'Twenty years old, legally an adult, and your friends have filled your apartment with balloons. One of them is shaped like a devil. You pop it at midnight. It feels like a promise.', [['Party until dawn', null, 0, 'You watch the sun come up from the roof with your friends. You will remember this.', '', { stats: { sanity: 5, health: -1 } }], ['Write a letter to yourself at thirty', null, 0, 'You seal it. Ten years from now, you will open it.', '', { stats: { sanity: 3 } }]]],
  30: ['Thirty', 'Thirty. You find the letter you wrote at twenty. The handwriting is younger. The fears are smaller.', [['Read it', null, 0, 'You laugh, then cry, then laugh again. You were so sure about everything.', '', { stats: { sanity: 4 } }], ['Write one for forty', null, 0, 'This one is shorter, and kinder.', '', { stats: { sanity: 3 } }]]],
  40: ['Forty', 'Forty. A grey hair. A creak in your knee. Your friends throw you a party with a "devil hunter retirement" theme, as a joke.', [['Laugh along', null, 0, 'It is a great party. Someone gives you a walking stick with a sword in it. You keep it.', '', { stats: { sanity: 5 } }], ['Take stock of your life', 'smarts', 35, 'You make a list: what you are proud of, what you would change. The first list is longer.', 'The second list is longer. You start changing things.', { stats: { sanity: 3 } }, { stats: { resolve: 2 } }]]],
  50: ['Fifty', 'Half a century. Everyone you have lost is with you at the table, in a way. You set an extra place.', [['Toast the absent', null, 0, 'You raise your glass and say their names. The room goes quiet, then warm.', '', { stats: { sanity: 5 } }], ['Do something you were always scared of', 'resolve', 40, 'You do it. You will not say what. You are proud.', 'You chicken out, and laugh about it.', { stats: { resolve: 3, sanity: 3 } }, { stats: { sanity: 1 } }]]],
  60: ['Sixty', 'Sixty. The traditional red vest for a long life arrives from your family. It is very red.', [['Wear it with pride', null, 0, 'You wear it all day, even to the shops. Strangers congratulate you.', '', { stats: { sanity: 5 } }], ['Wear it ironically', null, 0, 'You wear it with sunglasses. Your grandchildren think you are the coolest person alive.', '', { stats: { sanity: 4 } }]]],
  70: ['Seventy', 'Seventy. Fewer friends at the party than at fifty, but louder ones.', [['Tell the old stories', null, 0, 'You tell the one about the devil and the vending machine. Everyone has heard it. Everyone laughs anyway.', '', { stats: { sanity: 5 } }], ['Dance', 'strength', 35, 'You dance until midnight. Your hip forgives you, eventually.', 'Your hip does not forgive you.', { stats: { sanity: 5 } }, { stats: { health: -4, sanity: 3 } }]]],
  80: ['Eighty', 'Eighty. The city has changed around you completely. You are a piece of history now. A schoolchild interviews you for a project about "life before".', [['Tell her the truth', null, 0, 'She writes it all down. Her project wins a prize. She sends you the certificate.', '', { stats: { sanity: 6 } }], ['Tell her it was always like this', null, 0, 'She does not believe you. Smart kid.', '', { stats: { sanity: 3 } }]]],
  90: ['Ninety', 'Ninety. The doctor says you are a medical curiosity. Your family says you are too stubborn to die.', [['Agree with your family', null, 0, '"Too stubborn," you say, and eat a second slice of cake.', '', { stats: { sanity: 5 } }], ['Make your will', null, 0, 'You give away everything you love to the people you love, and feel lighter than you have in decades.', '', { stats: { sanity: 6 } }]]],
  100: ['One hundred', 'One hundred years old. The mayor sends a letter. The Bureau sends a medal. A small devil sits on your windowsill, watching, respectful.', [['Wave to the devil', null, 0, 'It waves back. Then it goes, quietly, as if it came only to pay its respects.', '', { stats: { sanity: 8 } }], ['Blow out the candles', null, 0, 'All one hundred, in one breath. Your family cheers. You did it.', '', { stats: { sanity: 6 } }]]],
};

const opts = (os: O[]) => os.map(([label, stat, diff, ok, bad, win, lose]) => ({
  label,
  hint: stat ? hintFor(stat, diff) : undefined,
  run: (c: Ctx) => {
    const good = stat ? check(c, stat, diff) : true;
    gain(c, good ? win : lose ?? {});
    return { text: good ? ok : bad };
  },
}));

for (const [k, m] of Object.entries(MS)) {
  const id = MILESTONE_BY_LOG[k] ?? `ms.${k}`;
  register({ id, start: 'main', stages: { main: { title: m.title, text: m.text, art: () => ({ bg: m.bg, actors: [{ id: 'player', mood: m.mood }] }), options: opts(m.opts) } } });
}
for (const [age, [title, text, os]] of Object.entries(BDAY)) {
  register({ id: `bday.${age}`, start: 'main', stages: { main: { title: `Your birthday: ${title}`, text, art: () => ({ bg: 'home', actors: [{ id: 'player', mood: 'happy' }], fx: ['hearts'] }), options: opts(os) } } });
}
