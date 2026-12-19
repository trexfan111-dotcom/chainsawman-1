/**
 * Event text. Each key has a title and one or more variants, and a variant is picked
 * the same way every time for a given life and year. Placeholders:
 *   {devil}  devil name (from the entry's concept ref)
 *   {part}   body part
 *   {rank}   career rank
 *   {price}  what a contract cost
 *   {reason} why something was refused
 * A key can have a ref-specific override: 'event.colleague_funeral:buddy'.
 */
import type { LogEntry } from '../core/types';
import { hashStr } from './hash';
import { t } from './strings';

export interface Narrative {
  title: string;
  text: string[];
}

export const NARRATIVE: Record<string, Narrative> = {
  'life.born': {
    title: 'A life begins',
    text: [
      'You are born in a city where people lock their doors against things worse than burglars. The radio at the hospital is reading out devil sightings.',
      'You come into the world screaming. Somewhere across town a siren answers you.',
    ],
  },

  // ---------- actions ----------
  'action.study': { title: 'Study', text: ['You bury yourself in books until the words blur.', 'You spend long nights studying. It pays off, slowly.', 'You learn something new and file it away.'] },
  'action.train': { title: 'Train', text: ['You run until your lungs burn, then run some more.', 'You hit the heavy bag until your knuckles split.', 'An old boxing coach shows you how to take a hit without going down.'] },
  'action.train_injury': { title: 'Training injury', text: ['You push too hard and something in your shoulder pops.', 'A bad landing. Your ankle swells to twice its size.'] },
  'action.work': { title: 'Work hard', text: ['You stay late and take the jobs nobody else wants. Someone notices.', 'You put in a brutal week and your supervisor nods at you for once.'] },
  'action.rest': { title: 'Rest', text: ['You sleep for fourteen hours and wake up almost human.', 'You spend a slow week doing nothing at all. It helps.'] },
  'action.therapy': { title: 'Therapy', text: ['You tell a stranger with a notepad things you have never said out loud.', 'The therapist does not flinch when you talk about devils. That helps more than you expected.'] },
  'action.drink_blood': { title: 'Feeding', text: ['You drink. The hunger goes quiet, and so does something else in you.', 'Blood from a back-alley clinic, no questions asked. You feel your body knit together.'] },
  'action.gamble_win': { title: 'Lucky night', text: ['The dice love you tonight. You leave before they change their mind.', 'You win the hand and the table goes silent.'] },
  'action.gamble_loss': { title: 'Bad night', text: ['The house wins. It always does.', 'You lose it all on one card and walk home in the rain.'] },

  // ---------- careers & education ----------
  'career.hired': { title: 'Hired', text: ['You start your first day as {rank}. Your new badge still smells of plastic.', 'They hand you a uniform and a title: {rank}.'] },
  'career.promoted': { title: 'Promotion', text: ['You are promoted to {rank}. The pay is better, and so are the odds of dying.', 'A sealed envelope on your desk: you are now {rank}.'] },
  'career.fired': { title: 'Fired', text: ['Your desk is cleared before you arrive. You are let go.', 'A short meeting, a box for your things, and a security guard to walk you out.'] },
  'career.quit': { title: 'Quit', text: ['You walk out and do not look back.', 'You hand in your resignation without a speech.'] },
  'edu.primary': { title: 'Primary school done', text: ['You finish primary school, and so does half your class.', 'Primary school ends. You can read the warning posters now.'] },
  'edu.secondary': { title: 'Graduation', text: ['You graduate. Your class photo is shorter by three faces.', 'Diploma in hand, you step into an adult world that eats people.'] },
  'edu.higher': { title: 'Higher education', text: ['You earn a degree. The ceremony is held in a bunker, just in case.', 'Years of study end with a degree and a pile of debt.'] },

  // ---------- contracts ----------
  'contract.signed': {
    title: 'A contract with {devil}',
    text: [
      '{devil} names its price: {price}. You agree. Power floods into you.',
      'The air turns cold as you shake on it with {devil}. It takes {price}. You are stronger now.',
      'You cut your palm and press it to {devil}. The deal is sealed. The price is {price}.',
    ],
  },
  'contract.tithe': { title: 'Blood tithe', text: ['Your devils come to collect. You wake up pale, with a fresh cut you do not remember.', 'The yearly payment is taken in blood.'] },
  'contract.overload': { title: 'Too many voices', text: ['Your contracts argue in the back of your skull at night.', 'Too many deals. You hear whispers that are not your own.'] },

  // ---------- combat ----------
  'hunt.win': { title: 'Hunt: {devil} slain', text: ['You track down {devil} and put it down. The bounty office pays in cash.', 'It takes everything you have, but {devil} dies screaming.', 'A clean kill. {devil} dissolves into something that smells of copper.'] },
  'hunt.loss': { title: 'Hunt: beaten by {devil}', text: ['{devil} is stronger than the file said. You barely crawl away.', 'You are thrown through a wall by {devil}. Your partner drags you out.'] },
  'ambush.win': { title: 'You fought back', text: ['Somehow you win. {devil} lies still, and you stand there shaking.', 'You fight {devil} with a pipe and pure terror, and you win.'] },
  'ambush.loss': { title: 'Mauled', text: ['{devil} leaves you broken in the street. Paramedics find you an hour later.', 'You lose the fight. The scars will tell the story.'] },
  'ambush.fled': { title: 'You ran', text: ['You run like you have never run before. {devil} loses interest.', 'You dive into a subway car as the doors close. {devil} is left behind.'] },
  'travel.arrive': { title: 'A new city', text: ['You pack one bag and buy a ticket. By nightfall you are somewhere new.', 'The train doors open on a city you have never lived in. Everything smells different.'] },
  'kit.deathward': { title: '{devil} would not let you die', text: ['Your heart stops. Then {devil} reaches in and starts it again, because it is not finished with you. It will need years to do that again.', 'You should be dead. {devil} drags you back across the line by the collar. You owe it now. Again.'] },
  'body.lost': { title: 'Lost your {part}', text: ['Your {part} is gone. You learn to live without it.', 'The doctors cannot save your {part}.'] },
  'body.regrown': { title: 'Your {part} grew back', text: ['Flesh bubbles and knits. Your {part} grows back overnight.', 'You wake up with your {part} back. It itches terribly.'] },

  // ---------- species ----------
  'species.starving': { title: 'Starving', text: ['The hunger is unbearable. Your body starts consuming itself.', 'Without blood your body begins to fail.'] },
  'species.fiend_revival': {
    title: 'Back from the dead',
    text: ['You die. Then something crawls into the body you left behind, and it remembers being you.', 'Your heart stops. A minute later it starts again, beating to someone else\'s rhythm. You are a fiend now.'],
  },

  // ---------- events ----------
  'event.traffic_accident': { title: 'Accident', text: ['A delivery truck runs the light. You wake up in hospital with no memory of the crash.', 'Your bike goes under a taxi. The taxi wins.', 'A car mounts the pavement right where you are standing.'] },
  'event.serious_illness': { title: 'Seriously ill', text: ['A cough that will not go away turns into pneumonia. You spend a month in hospital.', 'The doctor\'s face tells you before she does. It is serious.', 'Something is wrong inside you. The tests take weeks. The treatment takes longer.'] },
  'event.street_violence': { title: 'Attacked', text: ['A drunk with a broken bottle decides you looked at him wrong.', 'Three men corner you near the station. You fight. You lose.', 'Someone pulls a knife over nothing at all.'] },
  'event.heart_scare': { title: 'Your heart', text: ['Your chest seizes on the stairs. You wake up in an ambulance.', 'A heart attack, the doctor says. A small one. Next time it might not be.'] },
  'event.childhood_illness': { title: 'Sick', text: ['A fever keeps you in bed for weeks.', 'You catch something nasty going around school.'] },
  'event.gifted_teacher': { title: 'A good teacher', text: ['A teacher sees something in you and gives you books nobody else gets.', 'Your teacher stays after class to answer your endless questions.'] },
  'event.schoolyard_fight': { title: 'Schoolyard fight', text: ['An older kid picks a fight. You do not win, but you do not run.', 'You get into a scrap behind the gym and come out with a split lip and a reputation.'] },
  'event.nightmares': { title: 'Nightmares', text: ['You wake every night drenched in sweat, sure something is under the bed.', 'The same dream, every night: teeth in the dark.'] },
  'event.devil_heart': {
    title: 'A devil heart',
    text: [
      'Bleeding out in the rubble, you feel something small and warm press into your chest. A devil\'s heart takes the place of yours. You are a hybrid.',
      'A dying devil offers you a deal: its heart for your life. You take it. Something new beats in your chest.',
    ],
  },
  'event.devil_companion': { title: 'A devil companion', text: ['A small devil follows you home and refuses to leave. You name it {npc}. It is oddly loyal.', 'You spare a weak devil instead of killing it. You call it {npc}, and it has stuck by you ever since.'] },
  'event.bureau_scout': { title: 'Scouted', text: ['A woman in a black suit watches you fight, then hands you a card from the Bureau.', 'The Bureau sends a recruiter. They say they could use someone like you.'] },
  'event.massacre_survivor': { title: 'Survivor', text: ['Your whole squad goes in. You are the only one who walks out.', 'A routine call becomes a massacre. You survive. You are not sure that counts as luck.'] },
  'event.colleague_funeral': { title: 'Funeral', text: ['Another hunter is buried in an empty coffin. You salute and go back to work.'] },
  'event.colleague_funeral:friend': { title: '{npc} is gone', text: ['{npc} does not come back from a mission. You keep the cigarette lighter they left on your desk.', 'The coffin is closed. You know why. You do not ask. {npc} was your friend.'] },
  'event.public_hero': { title: 'Public hero', text: ['A newspaper calls you a hero. A grateful company sends a check.', 'Kids on the street wave at you. A sponsor offers money for your face on a poster.'] },
  'event.bureau_blacklist': { title: 'Blacklisted', text: ['The Bureau decides you have too many devils in you to trust. Your badge is revoked.', 'Internal Affairs counts your contracts and does not like the number. You are out.'] },
  'event.blood_cravings': { title: 'Cravings', text: ['The smell of a paper cut across the room makes your mouth water.', 'You catch yourself staring at a stranger\'s neck.'] },
  'event.elder_frailty': { title: 'Getting old', text: ['Your knees announce the weather now.', 'The stairs get longer every year.'] },
  'event.medical_breakthrough': { title: 'Medical breakthrough', text: ['A new treatment from devil-flesh research patches up years of damage.', 'An experimental drug trial goes better than anyone hoped.'] },
  'event.parent_dies': { title: '{npc} dies', text: ['{npc} dies after a short illness. The house goes quiet, and the will leaves you a little money.', 'The phone call comes at 3 a.m. {npc} is gone.'] },
  'people.died_old': { title: '{npc} passes away', text: ['{npc} dies peacefully in their sleep, old and tired.', 'At the funeral you light incense for {npc} and realise how few people from your childhood are left.'] },
  'life.prison': { title: 'Prison', text: ['The cell door closes behind you. You will be here for {years} years.', 'Sentenced to {years} years. Your name is a number now.'] },
  'life.released': { title: 'Released', text: ['The gate opens and the sun is too bright. You are free.', 'You walk out with a plastic bag of belongings and a record that will follow you forever.'] },
  'event.found_money': { title: 'Found money', text: ['You find a fat envelope in a gutter. No name on it.', 'A coat from the thrift store has cash in the lining.'] },
  'event.tax_audit': { title: 'Tax audit', text: ['The tax office has questions. They want a lot of money.', 'An audit. Some devils wear suits.'] },
  'event.workplace_injury': { title: 'Injured at work', text: ['A machine at work bites your hand.', 'A shelf collapses on you at work.'] },
  'event.lottery_win': { title: 'Jackpot', text: ['Your numbers come up. Every one of them.', 'A lottery ticket you forgot about turns out to be worth a fortune.'] },

  // ---------- death ----------
  'death.health': { title: 'You died', text: ['Your body finally gives out.', 'You close your eyes in a hospital bed and do not open them again.'] },
  'death.lifespan': { title: 'Died of old age', text: ['You die in your sleep, old and tired. Few people in this city get that far.', 'A long life ends quietly.'] },
  'death.sanity': { title: 'Lost to the dark', text: ['Your mind breaks. Something else walks around in your body for a while, then it walks into the dark.', 'You stop recognising faces, then your own name.'] },
  'death.combat': { title: 'Killed by a devil', text: ['You die fighting. The devil that killed you wears your face for a week.', 'Your last hunt is your last anything.'] },
  'death.contract': { title: 'Paid in full', text: ['Your contracts come due all at once. There is nothing left to collect.', 'The devils take the last thing you owed them: what is left of your life.'] },
  'death.blood_starved': { title: 'Starved', text: ['Without blood, the thing inside you consumes the last of you.', 'You wither away, one cell at a time.'] },
  'death.event': { title: 'You died', text: ['Your story ends abruptly.'] },
  'death.murdered': { title: 'Murdered', text: ['Your enemy finally got what they wanted. You die in an alley, and the killer is never found.', 'You made one enemy too many.'] },

  // ---------- refusals ----------
  'fail.action': { title: 'Not possible', text: ['You cannot do that right now ({reason}).'] },
  'fail.contract': { title: 'No deal', text: ['The devil will not deal with you ({reason}).'] },
  'fail.job': { title: 'Rejected', text: ['Your application is rejected ({reason}).'] },
  'fail.hunt': { title: 'Cannot hunt', text: ['You cannot take that hunt ({reason}).'] },
};

export interface Told {
  title: string;
  text: string;
}

/** Fill placeholders from the entry's ref. */
function vars(entry: LogEntry, nameOf?: (id: string) => string): Record<string, string> {
  const ref = entry.ref ?? '';
  const v: Record<string, string> = {};
  if (nameOf && ref) v.npc = nameOf(ref);
  if (entry.key === 'life.prison') v.years = ref;
  if (entry.key === 'contract.signed') {
    const [concept, kind] = ref.split('|');
    v.devil = t(concept);
    v.price = t('price.' + kind);
  } else if (entry.key.startsWith('fail.')) {
    v.reason = t(ref.includes('|') ? ref.split('|')[1] : ref);
  } else if (entry.key.startsWith('body.')) {
    v.part = t('partName.' + ref);
  } else if (entry.key.startsWith('career.')) {
    v.rank = t(ref);
  } else if (ref.startsWith('fear.')) {
    v.devil = t(ref);
  }
  return v;
}

const MISSING = '???';
const fill = (s: string, v: Record<string, string>) =>
  s
    .replace(/\{(\w+)\}/g, (_, k) => v[k] ?? MISSING)
    // capitalise sentence starts ("the Ember Devil..." -> "The Ember Devil...")
    .replace(/(^|[.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase());

/** Text for a log entry, the same every time for a given life (seed) and year. */
export function narrate(entry: LogEntry, seed = 0, nameOf?: (id: string) => string): Told {
  if (entry.title || entry.text) return { title: entry.title ?? '', text: entry.text ?? '' };
  const friendDied = entry.key === 'event.colleague_funeral' && entry.ref && entry.ref !== 'other';
  const n = (friendDied ? NARRATIVE['event.colleague_funeral:friend'] : undefined) ?? NARRATIVE[`${entry.key}:${entry.ref}`] ?? NARRATIVE[entry.key];
  if (!n) return { title: entry.key, text: '' };
  const v = vars(entry, nameOf);
  if (!v.npc) v.npc = 'someone you loved';
  const text = n.text[hashStr(`${entry.key}|${entry.age}|${seed}`) % n.text.length];
  return { title: fill(n.title, v), text: fill(text, v) };
}

/** Keys important enough to interrupt play with a card. */
export function isCardWorthy(key: string): boolean {
  return /^(event|contract\.signed|career\.(promoted|fired|hired)|species|edu|body|life|people)\b/.test(key);
}
