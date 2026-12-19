/**
 * Careers have stories: every hire and promotion (one scene per rank of every track),
 * every firing, and quitting.
 */
import { check, gain, hintFor, register, type Ctx } from '../core/story';
import type { Deltas, Mood, StatKey } from '../core/types';

type O = [label: string, stat: StatKey | null, diff: number, ok: string, bad: string, win: Deltas, lose?: Deltas];
interface C { title: string; bg: string; mood: Mood; text: string; opts: O[] }

const CAR: Record<string, C> = {
  'rank.civ.0': { title: 'First day', bg: 'office', mood: 'scared', text: 'Your first day at an ordinary job. Your desk is by the window. The woman at the next desk shows you where the devil shelter is before she shows you the coffee machine.', opts: [
    ['Work through lunch to impress', 'resolve', 35, 'Your manager notices. She remembers your name by Wednesday.', 'Nobody notices. You are starving by three.', { money: 200 }, {}],
    ['Have lunch with the woman at the next desk', null, 0, 'She tells you everything: who to avoid, who to trust, which floor is haunted. She becomes a friend.', '', { stats: { sanity: 3 } }],
  ] },
  'rank.civ.1': { title: 'Promoted', bg: 'office', mood: 'happy', text: 'A promotion, a slightly bigger desk, and a junior who looks at you the way you once looked at your first manager.', opts: [
    ['Take the junior under your wing', null, 0, 'You teach them everything the woman at the next desk taught you, including the haunted floor.', '', { stats: { sanity: 3 } }],
    ['Celebrate with the team', null, 0, 'Karaoke until 2 a.m. Your manager sings a ballad about a lost love. Nobody mentions it the next day.', '', { stats: { sanity: 4 }, money: -100 }],
  ] },
  'rank.civ.2': { title: 'Manager', bg: 'office', mood: 'neutral', text: 'You are a manager now. Your first decision: a member of your team lost her husband to a devil last month and has missed four deadlines.', opts: [
    ['Give her time', null, 0, 'You cover for her for three months. When she comes back, she is the best worker in the building, and loyal to you for life.', '', { stats: { sanity: 3 } }],
    ['Follow the rules', null, 0, 'You give her a formal warning. She quits a week later. You think about it often.', '', { stats: { sanity: -3 }, money: 300 }],
  ] },
  'rank.civ.3': { title: 'Director', bg: 'office', mood: 'smirk', text: 'A corner office, a view of the whole city, and a board meeting where someone suggests the company profit from devil-attack insurance.', opts: [
    ['Back the idea', null, 0, 'The company makes a fortune. You buy a second home. You sleep a little worse.', '', { money: 8000, stats: { sanity: -3 } }],
    ['Kill the idea', 'looks', 50, 'You talk the board out of it. You are respected, quietly, by the people who matter.', 'They overrule you. It happens anyway.', { stats: { sanity: 4 } }, { stats: { sanity: -2 } }],
  ] },
  'rank.priv.0': { title: 'Private hunter', bg: 'bar', mood: 'smirk', text: 'You are a licensed private hunter now: no salary, no backup, all bounty. Your first client is a nervous shop owner with a devil in his storeroom and not enough money.', opts: [
    ['Take the job for what he can pay', null, 0, 'It is a small devil. You kill it. He pays you in cash and rice crackers. He tells everyone.', '', { money: 300, notoriety: 2, stats: { sanity: 2 } }],
    ['Charge the full rate', null, 0, 'He pays. He does not recommend you.', '', { money: 1200 }],
  ] },
  'rank.priv.1': { title: 'A name for yourself', bg: 'street_night', mood: 'smirk', text: 'Clients ask for you by name now. A rich man wants you to guard his daughter, who sees devils nobody else can.', opts: [
    ['Take the job', 'resolve', 45, 'She is right: there is a devil following her. You put it down. She draws you a picture of it, very accurately.', 'You see nothing for a month. Then you see it, and it sees you first.', { money: 4000, notoriety: 2 }, { stats: { health: -10 }, money: 2000 }],
    ['Turn it down', null, 0, 'Another hunter takes it. You read about it in the paper later.', '', {}],
  ] },
  'rank.priv.2': { title: 'The best in the business', bg: 'rooftop', mood: 'smirk', text: 'You are one of the best private hunters in the country. The Bureau wants to recruit you. A foreign agency wants to recruit you. A devil wants to recruit you.', opts: [
    ['Stay independent', null, 0, 'You stay your own boss. The money is good. The freedom is better.', '', { stats: { resolve: 2 }, money: 2000 }],
    ['Open your own agency', 'smarts', 55, 'You hire three young hunters and train them yourself. Your agency is famous within a year.', 'The paperwork nearly kills you. The agency limps along.', { money: 6000, notoriety: 3 }, { money: -2000 }],
  ] },
  'rank.pub.4': { title: 'Bureau recruit', bg: 'bureau', mood: 'scared', text: 'Public Safety Devil Hunter, fourth class. They give you a badge, a sword, a life insurance form and a locker that still has the last owner\'s name scratched inside the door.', opts: [
    ['Leave the name', null, 0, 'You leave it. Every morning, you nod at it. It feels like the right thing.', '', { stats: { resolve: 2 } }],
    ['Find out who they were', 'smarts', 35, 'Her name was on the memorial wall. You visit her grave with flowers. Her mother is there.', 'Nobody will tell you.', { stats: { sanity: 3 } }, {}],
  ] },
  'rank.pub.3': { title: 'Third class', bg: 'bureau', mood: 'smirk', text: 'Third class. You are given a rookie of your own: eager, terrified, and absolutely certain they will be the best hunter who ever lived.', opts: [
    ['Tell them the truth about the job', null, 0, 'You tell them everything. They go quiet. The next day, they come in anyway. That is when you know they will be good.', '', { stats: { resolve: 2 } }],
    ['Let them keep the dream a little longer', null, 0, 'You let them believe. You watch their back twice as hard.', '', { stats: { sanity: 2 } }],
  ] },
  'rank.pub.2': { title: 'Second class', bg: 'bureau', mood: 'neutral', text: 'Second class. You get a squad, a car, and a file of every hunter who has died under the last three squad leaders.', opts: [
    ['Read every file', 'resolve', 45, 'You read them all. You learn from every mistake that killed them.', 'You read until you cannot. You put the file in a drawer.', { stats: { smarts: 2, resolve: 2 } }, { stats: { sanity: -3 } }],
    ['Burn the file and start fresh', null, 0, 'Your squad respects you for it. Your captain does not.', '', { stats: { sanity: 2 } }],
  ] },
  'rank.pub.1': { title: 'First class', bg: 'bureau', mood: 'smirk', text: 'First class hunter. The people in the Bureau corridor step aside for you. A child on a school visit asks if you have ever killed a devil "this big", spreading her arms.', opts: [
    ['Spread your arms wider', null, 0, 'Her mouth falls open. Her whole class wants to be hunters by the end of the visit.', '', { stats: { sanity: 4 } }],
    ['Tell her the truth: the small ones are worse', null, 0, 'She thinks about it very seriously, and nods.', '', { stats: { sanity: 2 } }],
  ] },
  'rank.pub.special': { title: 'Special Division', bg: 'bureau', mood: 'smirk', text: 'Special Division: the hunters the Bureau sends when it has run out of hunters. Your new colleagues include a fiend, a hybrid and a woman with a contract nobody will name.', opts: [
    ['Earn their respect', 'strength', 60, 'On your first mission, you save the fiend\'s life. They make you a cake afterwards, badly.', 'You are the weakest person in the room. Everyone knows it. You work twice as hard.', { notoriety: 4, stats: { resolve: 2 } }, { stats: { strength: 2 } }],
    ['Ask about the woman\'s contract', null, 0, 'She smiles and changes the subject. That night, you dream of something enormous and patient. You decide not to ask again.', '', { stats: { sanity: -3, smarts: 1 } }],
  ] },
  'fired.civilian': { title: 'Let go', bg: 'office', mood: 'sad', text: 'A cardboard box, a security guard, and a manager who cannot look at you.', opts: [
    ['Leave with dignity', null, 0, 'You shake the manager\'s hand and walk out with your head up. Outside, the sun is shining, which feels personal.', '', { stats: { resolve: 2 } }],
    ['Take the good stapler', null, 0, 'You take the good stapler. It is a small victory. It is yours.', '', { stats: { sanity: 2 } }],
  ] },
  'fired.hunter_private': { title: 'No more clients', bg: 'bar', mood: 'sad', text: 'The clients have stopped calling. Your licence is up for renewal and you cannot afford it.', opts: [
    ['Let it lapse', null, 0, 'You let it go. You still check the bounty boards out of habit.', '', { stats: { sanity: -1 } }],
    ['Sell your sword', null, 0, 'You sell it to a rookie with big eyes. You hope it serves her better than it served you.', '', { money: 800, stats: { sanity: -2 } }],
  ] },
  'fired.hunter_public': { title: 'Discharged', bg: 'bureau', mood: 'sad', text: 'The Bureau discharges you. They take your badge, your sword and your locker. The name scratched inside the door stays.', opts: [
    ['Say goodbye to your squad', null, 0, 'They take you out drinking. Someone cries. You promise to stay in touch. You mostly do.', '', { stats: { sanity: 3 } }],
    ['Walk out without a word', null, 0, 'You walk out. It is easier. It is not better.', '', { stats: { sanity: -2 } }],
  ] },
  quit: { title: 'You quit', bg: 'street_day', mood: 'happy', text: 'You hand in your notice. The walk home is the lightest you have felt in years.', opts: [
    ['Take a holiday', null, 0, 'You go to the coast and do nothing for a week. It is perfect.', '', { stats: { sanity: 5 }, money: -500 }],
    ['Start planning what is next', null, 0, 'You fill a notebook with ideas before the train gets home.', '', { stats: { smarts: 1, sanity: 2 } }],
  ] },
};

for (const [k, e] of Object.entries(CAR)) {
  register({
    id: `car.${k}`, start: 'main', stages: { main: {
      title: e.title, text: e.text,
      art: () => ({ bg: e.bg, actors: [{ id: 'player', mood: e.mood }] }),
      options: e.opts.map(([label, stat, diff, ok, bad, win, lose]) => ({
        label,
        hint: stat ? hintFor(stat, diff) : undefined,
        run: (c: Ctx) => {
          const good = stat ? check(c, stat, diff) : true;
          gain(c, good ? win : lose ?? {});
          return { text: good ? ok : bad };
        },
      })),
    } },
  });
}
