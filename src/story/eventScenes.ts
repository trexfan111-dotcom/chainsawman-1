/**
 * Every random life event gets a story: after it happens, a short scene asks how you deal
 * with it. Choices add their own small outcomes.
 */
import { check, gain, hintFor, register, type Ctx } from '../core/story';
import { moodFor, playerMental } from '../core/traits';
import type { Deltas, Mood, StatKey } from '../core/types';

type O = [label: string, stat: StatKey | null, diff: number, ok: string, bad: string, win: Deltas, lose?: Deltas];
interface E { title: string; bg: string; mood?: Mood; text: string; opts: O[] }

const EV: Record<string, E> = {
  childhood_illness: { title: 'In bed with a fever', bg: 'bedroom', mood: 'sad', text: 'You are sick for weeks. The ceiling has a water stain shaped like a devil, and you name it. Your mother brings you rice porridge and sits on the end of the bed.', opts: [
    ['Ask her to tell you a story', null, 0, 'She tells you about a devil hunter who was afraid of everything and went anyway. You fall asleep before the end. You never find out how it ends.', '', { stats: { sanity: 3 } }],
    ['Read under the covers with a torch', 'smarts', 25, 'You read four books in a week. You come back to school knowing things your teacher does not.', 'You get a headache. The fever gets worse.', { stats: { smarts: 2 } }, { stats: { health: -2 } }],
  ] },
  gifted_teacher: { title: 'A teacher who noticed', bg: 'school', mood: 'happy', text: 'Your teacher keeps you after class, not to scold you. She has a stack of books for you, and a question: "What do you want to be?"', opts: [
    ['"A devil hunter."', null, 0, 'She does not laugh. She gives you a book on devil biology and tells you to read it twice.', '', { stats: { smarts: 1, resolve: 1 } }],
    ['"I don\'t know yet."', null, 0, '"Good," she says. "Keep not knowing for a while. It\'s the best part."', '', { stats: { sanity: 3 } }],
  ] },
  schoolyard_fight: { title: 'After the fight', bg: 'school', mood: 'angry', text: 'The fight is over. Your lip is bleeding. The other kid is sitting on the ground, crying, which you did not expect.', opts: [
    ['Help them up', null, 0, 'You help them up. Neither of you says sorry. You are friends by Friday.', '', { stats: { sanity: 3 } }],
    ['Walk away proud', null, 0, 'Everyone saw. Nobody picks on you again. You feel strange about it for a long time.', '', { stats: { resolve: 2 } }],
  ] },
  traffic_accident: { title: 'In hospital', bg: 'hospital', mood: 'sad', text: 'You wake up in hospital with a tube in your arm and a cast on your leg. The driver who hit you is sitting in the corridor, holding flowers, too scared to come in.', opts: [
    ['Let them in', null, 0, 'They cry and apologise for an hour. You end up comforting them. It is strangely healing.', '', { stats: { sanity: 4 } }],
    ['Send them away', null, 0, 'They leave the flowers at the nurses\' station. You throw them out. You feel worse, not better.', '', { stats: { sanity: -1 } }],
    ['Push through the physio', 'resolve', 45, 'You are walking again a month early. The physio is amazed.', 'You push too hard and set your recovery back.', { stats: { health: 6 } }, { stats: { health: -3 } }],
  ] },
  serious_illness: { title: 'The diagnosis', bg: 'hospital', mood: 'scared', text: 'The doctor is careful with her words. It is serious. There is treatment. It will be hard.', opts: [
    ['Fight it with everything', 'resolve', 45, 'You do every treatment, every appointment, every horrible night. You come out the other side thinner and alive.', 'The treatment takes a lot out of you. But it works, mostly.', { stats: { health: 8, resolve: 2 } }, { stats: { health: 3, sanity: -4 } }],
    ['Tell the people you love', null, 0, 'They come. All of them. You did not know you had so many.', '', { stats: { sanity: 6 } }],
  ] },
  street_violence: { title: 'After the attack', bg: 'street_night', mood: 'scared', text: 'You are sitting on a kerb with blood in your mouth. A police officer is asking questions you cannot answer properly. Your hands will not stop shaking.', opts: [
    ['Report everything', null, 0, 'You go through it three times. They catch him a week later. You testify. It helps, a little.', '', { stats: { resolve: 2, sanity: 1 } }],
    ['Learn to defend yourself', 'strength', 40, 'You sign up for self-defence classes. You never feel that helpless again.', 'You sign up, and quit after two weeks. Some nights you still check over your shoulder.', { stats: { strength: 2, resolve: 1 } }, { stats: { sanity: -2 } }],
  ] },
  heart_scare: { title: 'Your heart', bg: 'hospital', mood: 'scared', text: 'The cardiologist shows you the scan. "A warning," she says. "Your heart is telling you something. Listen to it."', opts: [
    ['Change everything: diet, exercise, sleep', 'resolve', 50, 'You change everything. A year later, your heart is stronger than it has been in a decade.', 'You change things for a month, then slip back.', { stats: { health: 10 } }, { stats: { health: 2 } }],
    ['Ignore her', null, 0, 'You ignore her. Your heart keeps its own count.', '', { stats: { health: -3, sanity: 1 } }],
  ] },
  nightmares: { title: '3 a.m., again', bg: 'bedroom', mood: 'scared', text: 'The same nightmare, every night: something at the foot of your bed, waiting for you to open your eyes.', opts: [
    ['Open your eyes', 'resolve', 50, 'You open your eyes. There is nothing there. The nightmares stop after that.', 'You open your eyes. There is something there. Then there is not.', { stats: { sanity: 6 } }, { stats: { sanity: -5 } }],
    ['Sleep with the light on', null, 0, 'It helps. You feel stupid. It helps.', '', { stats: { sanity: 2 } }],
    ['Talk to someone about it', null, 0, 'Saying it out loud makes it smaller.', '', { stats: { sanity: 4 }, money: -300 }],
  ] },
  devil_heart: { title: 'A heart that is not yours', bg: 'hospital', mood: 'scared', text: 'You should be dead. Instead there is something beating in your chest that is not a human heart, and you can feel it learning your name.', opts: [
    ['Talk to it', null, 0, 'It does not answer in words. It beats a little slower, as if listening.', '', { stats: { sanity: 3 } }],
    ['Try to forget it is there', 'resolve', 45, 'You get on with your life. Most days, you forget.', 'You never forget. Not for a second.', { stats: { resolve: 2 } }, { stats: { sanity: -5 } }],
  ] },
  devil_companion: { title: 'A small devil follows you home', bg: 'apartment', mood: 'happy', text: 'The tiny devil that followed you home is sitting on your kitchen table, eating your rice, watching you with enormous eyes.', opts: [
    ['Make it a bed', null, 0, 'You make it a bed in a shoebox. It sleeps on your pillow anyway.', '', { stats: { sanity: 4 } }],
    ['Teach it a trick', 'smarts', 35, 'It learns to fetch. It fetches you a live crab from somewhere. You do not ask.', 'It learns to bite.', { stats: { sanity: 3 } }, { stats: { health: -2 } }],
  ] },
  bureau_scout: { title: 'The scout', bg: 'bureau', mood: 'neutral', text: 'The Bureau scout leaves you her card and a warning: "Most of my recruits don\'t reach thirty. The ones who do are the best people I know."', opts: [
    ['Keep the card on your fridge', null, 0, 'You look at it every morning for a year.', '', { stats: { resolve: 2 } }],
    ['Ask her why she still does it', null, 0, '"Because someone has to stand between the fear and everyone else," she says. "And I\'m not afraid of much."', '', { stats: { resolve: 1, sanity: 2 } }],
  ] },
  massacre_survivor: { title: 'The only one left', bg: 'ruins', mood: 'sad', text: 'Your whole squad died on that job. You walked out. The Bureau calls you lucky. You do not feel lucky.', opts: [
    ['Visit every family', 'resolve', 50, 'You visit every family and tell them how their person died, honestly and kindly. It nearly breaks you. They thank you.', 'You get to the third house and cannot go on.', { stats: { resolve: 4, sanity: -2 } }, { stats: { sanity: -6 } }],
    ['Drink until you forget', null, 0, 'You do not forget. You try for a month.', '', { stats: { health: -4, sanity: -2 } }],
    ['Get back to work', null, 0, 'You go back the next week. Work is the only thing that makes sense.', '', { stats: { resolve: 2 } }],
  ] },
  colleague_funeral: { title: 'The funeral', bg: 'graveyard', mood: 'sad', text: 'Incense, black suits, a photograph that does not look like them. Someone has to say a few words.', opts: [
    ['Speak', 'looks', 40, 'You tell the story of the stupidest, bravest thing they ever did. Everyone laughs and cries at the same time.', 'You stand up and cannot speak. Someone squeezes your hand.', { stats: { sanity: 4 } }, { stats: { sanity: 1 } }],
    ['Stay at the back', null, 0, 'You stay at the back. Afterwards, you stand at the grave alone until it gets dark.', '', { stats: { sanity: -1 } }],
  ] },
  public_hero: { title: 'A hero, apparently', bg: 'street_day', mood: 'happy', text: 'Strangers know your face now. A schoolgirl asks for your autograph. A restaurant will not let you pay.', opts: [
    ['Enjoy it', null, 0, 'You enjoy it. You have earned it.', '', { stats: { sanity: 4 } }],
    ['Use it to raise money for victims', 'looks', 40, 'The fundraiser raises more than anyone expected.', 'Nobody comes. Fame is strange.', { notoriety: 3, stats: { sanity: 4 } }, {}],
  ] },
  bureau_blacklist: { title: 'Blacklisted', bg: 'bureau', mood: 'angry', text: 'Too many contracts. The Bureau thinks you are more devil than hunter now. Your badge is taken in a room with no windows.', opts: [
    ['Argue your case', 'smarts', 55, 'They do not reinstate you. But one of them, privately, apologises.', 'They do not even look up.', { stats: { sanity: 2 } }, { stats: { sanity: -3 } }],
    ['Walk out without a word', null, 0, 'You walk out. Private hunters will take anyone.', '', { stats: { resolve: 2 } }],
  ] },
  blood_cravings: { title: 'The craving', bg: 'street_night', mood: 'scared', text: 'You can smell everyone\'s blood on the train. Every heartbeat is a dinner bell. You grip the handrail until your knuckles go white.', opts: [
    ['Hold on until your stop', 'resolve', 45, 'You make it. You buy a bag from the clinic and drink it in an alley, shaking.', 'You get off three stops early and run, before you do something.', { stats: { resolve: 2 } }, { stats: { sanity: -3 } }],
    ['Bite your own wrist', null, 0, 'Your own blood takes the edge off. Barely.', '', { stats: { health: -3, sanity: 1 } }],
  ] },
  elder_frailty: { title: 'Getting old', bg: 'home', mood: 'sad', text: 'The stairs take longer. Your hands ache in the mornings. The young doctor talks to you a little too slowly.', opts: [
    ['Start walking every day', 'resolve', 40, 'You walk every morning. A year later, the young doctor is surprised.', 'You walk for a week, then it rains.', { stats: { health: 4 } }, {}],
    ['Laugh about it', null, 0, 'You make a joke about your knees. The young doctor laughs. So do you.', '', { stats: { sanity: 3 } }],
  ] },
  medical_breakthrough: { title: 'Good news', bg: 'hospital', mood: 'happy', text: 'A new treatment, a lucky test result, a doctor who finally listened. You walk out of the hospital lighter.', opts: [
    ['Celebrate', null, 0, 'You buy the most expensive cake in the shop and eat it on a bench in the sun.', '', { stats: { sanity: 4 }, money: -30 }],
    ['Thank the doctor', null, 0, 'You bring her flowers. She cries a little. Not many people come back.', '', { stats: { sanity: 3 } }],
  ] },
  parent_dies: { title: 'The funeral', bg: 'graveyard', mood: 'sad', text: 'Your parent is gone. The house still smells like them. There is a list on the fridge in their handwriting: milk, rice, call my child.', opts: [
    ['Keep the list', null, 0, 'You keep the list in your wallet for the rest of your life.', '', { stats: { sanity: 2 } }],
    ['Go through their things', 'resolve', 40, 'You find letters, photos, a whole life you never knew about. You love them more, not less.', 'You make it through one drawer and stop.', { stats: { sanity: 3, smarts: 1 } }, { stats: { sanity: -3 } }],
    ['Call your remaining family', null, 0, 'You talk for hours. The grief is smaller shared.', '', { stats: { sanity: 4 } }],
  ] },
  found_money: { title: 'Found money', bg: 'street_day', mood: 'happy', text: 'An envelope of cash, lying in the gutter. No name, no address.', opts: [
    ['Hand it in to the police box', null, 0, 'Six months later no one has claimed it, and the officer gives it back to you with a grin.', '', { stats: { sanity: 3 } }],
    ['Keep it', null, 0, 'You keep it. You buy something nice and feel slightly guilty every time you use it.', '', { stats: { sanity: 1 } }],
  ] },
  tax_audit: { title: 'The audit', bg: 'office', mood: 'scared', text: 'A man from the tax office with a very thick folder and no sense of humour wants to see every receipt from the last five years.', opts: [
    ['Find every receipt', 'smarts', 45, 'You find them all. He is almost disappointed.', 'You cannot find half of them. He finds the rest of your money instead.', { stats: { smarts: 1 } }, { money: -1500 }],
    ['Charm him', 'looks', 55, 'He cracks a smile by the end. The fine is small.', 'He is immune to charm.', { money: 500 }, { money: -1000 }],
  ] },
  workplace_injury: { title: 'Hurt at work', bg: 'hospital', mood: 'sad', text: 'It happened in a second: a slip, a crunch, a scream that was yours. Now there are forms to fill in, and a manager who wants you to say it was your fault.', opts: [
    ['Refuse to sign', 'resolve', 45, 'You refuse. The company pays for everything, plus compensation.', 'They make your life difficult until you sign.', { money: 2000, stats: { resolve: 1 } }, { stats: { sanity: -3 } }],
    ['Sign and move on', null, 0, 'You sign. You heal. You start looking for a new job.', '', { stats: { sanity: -1 } }],
  ] },
  lottery_win: { title: 'You won', bg: 'convenience', mood: 'happy', text: 'You check the numbers three times. Then you sit down on the floor of the convenience store.', opts: [
    ['Tell no one', null, 0, 'You tell no one. You pay off everything and keep living exactly the same, quietly happy.', '', { stats: { sanity: 5 } }],
    ['Throw a party', null, 0, 'The party is legendary. Half of it is people you do not know.', '', { stats: { sanity: 4 }, money: -2000 }],
    ['Give some to the victims\' fund', null, 0, 'You give a third away. The letter you get back from a widow makes you cry for an hour.', '', { stats: { sanity: 7 }, money: -3000 }],
  ] },
};

for (const [k, e] of Object.entries(EV)) {
  register({
    id: `ev.event.${k}`, start: 'main', stages: { main: {
      title: e.title, text: e.text,
      art: (c: Ctx) => ({ bg: e.bg, actors: [{ id: 'player', mood: e.mood ?? moodFor(playerMental(c.s)) }] }),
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
