/**
 * City storylines: every city has a three-chapter arc that starts when you live there,
 * with a local companion and one of that city's own devils at the heart of it.
 */
import { registerArc } from '../../core/arcs';
import { homeOf } from '../../core/bestiary';
import { CITIES } from '../../core/cities';
import type { CityId } from '../../core/bestiary';
import { CONCEPTS, ensureDevil } from '../../core/devils';
import { arcEnd, arcGet, arcSet, check, gain, hintFor, register, type Ctx, type Scenario } from '../../core/story';
import type { Trait } from '../../core/types';
import { t } from '../../content/strings';
import { bond, cap, companion, full, npc, pic, their, them, they, W } from './helpers';

interface CityArc {
  title: string;
  trait: Trait;
  bg: [string, string, string];
  /** {W} companion given name, {full} full name, {they}/{them}/{their}, {devil} the local devil. */
  one: string;
  oneOpts: [string, string, string];
  oneOk: [string, string, string];
  two: string;
  twoCheck: ['smarts' | 'resolve' | 'strength' | 'looks', number];
  twoOk: string;
  twoBad: string;
  three: string;
  endWin: string;
  endLose: string;
  endWalk: string;
}

const ARCS: Record<CityId, CityArc> = {
  tokyo: {
    title: 'The Last Train Home', trait: 'cheerful', bg: ['subway', 'street_night', 'subway'],
    one: 'On the last train of the night, a station attendant named {full} catches you staring at the tunnel. "You see it too?" {they} whispers. "The thing that rides between stations." Nobody else on the platform has noticed anything.',
    oneOpts: ['"Tell me everything."', 'Laugh it off', 'Give {them} your number'],
    oneOk: ['{W} talks until the station closes. Seven commuters missing in a year, all on the last train, all from the same carriage.', '{W} looks hurt, then shrugs. "You\'ll see," {they} says.', '{W} texts you at 2 a.m. A photo of the tunnel. Something is in it.'],
    two: 'A week later, {W} calls in a panic. Another commuter vanished from the last carriage tonight, and {they} has found the place it takes them: a sealed maintenance tunnel, with fresh scratches on the inside of the door.',
    twoCheck: ['resolve', 45], twoOk: 'You go into the tunnel together with a torch and a crowbar. Deep inside, you find the missing commuter alive, and the nest of {devil}. You also find out it is awake.', twoBad: 'You go in. The torch dies. Something breathes very close to your ear. You get out, barely, and {W} does not stop shaking for an hour.',
    three: 'The last train, one more time. {W} insists on coming. "My station," {they} says. "My passengers." In the tunnel, {devil} is waiting.',
    endWin: 'The last train runs on time every night after that. {W} gets a commendation and gives you the little brass badge from it. "You earned it more," {they} says.', endLose: '{W} pulls you onto the platform as the doors close. You both lie there gasping while the train goes on without you.', endWalk: 'You let the Bureau handle it. {W} transfers to another station. You still take the last train sometimes, and never sit in the last carriage.',
  },
  yokohama: {
    title: 'What the Fog Brings In', trait: 'loyal', bg: ['harbor', 'beach', 'harbor'],
    one: 'At the docks, a crane operator named {full} buys you a coffee and asks if you believe in ghost ships. Every time the fog comes in, {they} says, something docks at berth nine that is not on any manifest. Every time it leaves, someone from the docks goes with it.',
    oneOpts: ['"Show me berth nine."', '"Ghost ships? Come on."', 'Ask the old dockers'],
    oneOk: ['{W} takes you to berth nine at dawn. The mooring ropes are slick with seaweed that grows only at the bottom of the bay.', '{W} sighs. "That\'s what my brother said," {they} says. {cap_they} does not mention the brother again.', 'The old men in the canteen go quiet. One of them draws a ship on a napkin, and then a shape in the water beneath it.'],
    two: 'The fog rolls in at midnight. {W} rings you: {their} brother\'s locker has been opened from the inside, and there are wet footprints leading to the water.',
    twoCheck: ['strength', 45], twoOk: 'You run the length of the docks in the fog and reach berth nine as something huge and silent slides alongside it. You see {devil} on its deck, and it sees you.', twoBad: 'You slip on the wet concrete and go into the bay. {W} hauls you out. The fog is already lifting. Whatever came, it has gone.',
    three: 'The fog comes in for the last time that season, thick as wool. {W} is standing at the end of berth nine with a flare gun. "It took my brother," {they} says. "It doesn\'t get anyone else." Out in the white, {devil} is coming.',
    endWin: 'When the fog lifts, there is wreckage drifting in the bay, and on the beach, alive and confused, {W}\'s brother. {W} hugs you so hard you hear something crack.', endLose: 'The fog takes the night. In the morning {W} is sitting on the dock edge with an empty flare gun, alone. "Next year," {they} says.', endWalk: 'You stay away from the docks. Every foggy night, you hear a ship\'s horn very far out, and think of {W} standing at the end of berth nine.',
  },
  nagoya: {
    title: 'Line Four', trait: 'calm', bg: ['office', 'ruins', 'office'],
    one: 'You get a night job at a car plant. On your first shift, a quiet engineer named {full} shows you the ropes, and then shows you line four: switched off, cordoned, and somehow still warm. "Don\'t go near it after midnight," {they} says. "It runs on its own."',
    oneOpts: ['Go near it after midnight', 'Ask what happened', 'Keep your head down'],
    oneOk: ['At 12:03, line four starts with no power. The arms move like they are reaching for someone who is not there yet.', '"Three workers in a year," {W} says. "The company calls them accidents. The arms called them by name."', 'You keep your head down. Line four keeps running. On your locker one morning, someone has scratched your name.'],
    two: 'The plant manager announces line four is reopening for the busy season. {W} goes white. "They want to feed it," {they} says. "They think it makes the other lines run better. It does."',
    twoCheck: ['smarts', 50], twoOk: 'You and {W} dig through the plant\'s maintenance logs and find it: a devil living in the line\'s heart, fed on purpose for ten years. {Devil} has a contract with the company.', twoBad: 'You dig, and get caught. Security walks you to the gate. {W} watches from a window, and does not wave.',
    three: 'The night line four reopens, {W} lets you in through the loading bay. "Tonight it was going to take me," {they} says calmly. The arms swing toward you. In the centre of the line, {devil} opens its eyes.',
    endWin: 'Line four is torn out and scrapped. The manager is quietly retired. {W} brings you a bottle of good sake and a photo of the empty floor where it used to stand.', endLose: 'You get {W} out. Line four keeps running. Somehow, the company keeps it running for years.', endWalk: 'You quit the plant. A year later you see the name {full} in a news item about an industrial accident.',
  },
  kyoto: {
    title: 'The Ninth Gate', trait: 'shy', bg: ['torii', 'shrine', 'torii'],
    one: 'At a small shrine, a shy young priest named {full} sweeps the same patch of ground every evening. When you ask why, {they} admits: every night, a new red gate appears at the end of the shrine path. There were eight last month. Now there are nineteen.',
    oneOpts: ['Count the gates with {them}', 'Walk through them', 'Ask the head priest'],
    oneOk: ['Nineteen. Then, as you count, twenty.', 'You walk through them alone. You come out the other side in a street you do not recognise, in a year you are not sure about. You walk back fast.', 'The head priest is very old. "Do not walk through them," he says, "and do not let the child walk through them either."'],
    two: '{W} is gone. The shrine is locked, and there are thirty-one gates now, and the last one is new and still wet with red paint. Inside it, faintly, someone is sweeping.',
    twoCheck: ['resolve', 50], twoOk: 'You go through the gates, counting out loud, refusing to lose count. At the thirty-first, you find {W}, sweeping a path that goes on forever. You take {their} hand and count your way back. Something behind you counts too.', twoBad: 'You lose count at seventeen. When you come out, it is three days later, and your hair has grey in it.',
    three: '{W} has a plan. "It wants a keeper," {they} says quietly. "Someone to sweep its path forever. It chose me." At the end of the gates, {devil} is waiting to collect.',
    endWin: 'The gates fall, one by one, red paint flaking into dust. Eight are left, the old ones. {W} sweeps them every evening, and smiles when you visit.', endLose: 'You drag {W} out as the gates close behind you. There are forty of them now. The shrine is closed to the public, for good.', endWalk: 'You do not go back. On New Year\'s Day you visit a different shrine, and the path is a little longer than it was last year.',
  },
  osaka: {
    title: 'Debts and Dumplings', trait: 'cunning', bg: ['ramen', 'bar', 'street_night'],
    one: 'A cheerful dumpling-stall owner named {full} gives you free food three nights in a row, then asks a favour. {Their} family owes money to a lender in the pachinko district, and the lender is not human.',
    oneOpts: ['"How much?"', '"Not my problem."', 'Offer to talk to the lender'],
    oneOk: ['{W} tells you the number. You laugh. {cap_they} does not.', '{W} nods. The next night the stall is closed, and there are scorch marks on the shutter.', '{W} grips your hand. "Be careful. It doesn\'t want money. It wants years."'],
    two: 'You go to the lender\'s office above a pachinko parlour. Behind the desk, wearing a very good suit, {devil} smiles at you and offers you a seat. "I hear you want to renegotiate someone else\'s debt."',
    twoCheck: ['smarts', 50], twoOk: 'You find the loophole in its contract, a clause it never expected anyone to read. It stops smiling. "We will finish this somewhere quieter," it says.', twoBad: 'It tears up your argument and adds your name to the ledger, under {W}\'s family.',
    three: 'The ledger is due tonight. {W} has closed the stall and is waiting with you at the canal, with a cleaver from the kitchen. "If it takes my parents, it takes me first," {they} says. On the water, {devil} rises in its suit.',
    endWin: 'The ledger burns. {W}\'s stall reopens with a new sign that has your face painted on it, badly. You eat free for the rest of your life.', endLose: '{W}\'s family pays, in years. {W}\'s father looks seventy the next morning. {W} still gives you dumplings. {cap_they} does not smile.', endWalk: 'You stay out of it. The stall closes. Someone tells you the family moved to the countryside, older than they should be.',
  },
  sapporo: {
    title: 'The Whiteout', trait: 'bold', bg: ['snow', 'snow', 'snow'],
    one: 'A loud, cheerful snowplough driver named {full} pulls you out of a drift after a storm. Over hot coffee in {their} cab, {they} tells you about the drivers found frozen in their cars after every whiteout, all smiling. {cap_they} lost {their} partner that way last winter.',
    oneOpts: ['Ride the night shift with {them}', '"Sounds like hypothermia."', 'Ask what the drivers saw'],
    oneOk: ['You ride all night through the snow. At 4 a.m. the headlights catch a shape walking beside the road, keeping pace with the truck.', '"Sure," {W} says. "Hypothermia that smiles."', '{W} plays you a voice message from {their} partner\'s last night: wind, laughter, and "it\'s so warm out here".'],
    two: 'The forecast says the biggest whiteout in twenty years. {W} is going out in the plough anyway, to look for anyone caught on the highway. "Coming?"',
    twoCheck: ['resolve', 45], twoOk: 'You find four cars in the snow and get everyone out, alive, cold and furious. In the last car, there is a handprint of frost on the window from the outside: {devil}.', twoBad: 'You find the cars too late. Three people, all smiling. {W} sits in the cab and does not speak for an hour.',
    three: 'One more whiteout. The plough\'s headlights catch it at last, standing in the middle of the highway: {devil}, made of snow and wind and that terrible warmth. {W} grips the wheel. "Hold on."',
    endWin: 'The storm breaks before dawn. The sky is the clearest blue you have ever seen. {W} laughs until {they} cries, and then just cries.', endLose: 'You wake up in hospital with frostbitten fingers. {W} is in the next bed. {cap_they} reaches over and holds your bandaged hand.', endWalk: 'You stay indoors. In spring, they find {W}\'s plough in a ditch. {W} is not in it.',
  },
  sendai: {
    title: 'The Knocking', trait: 'kind', bg: ['beach', 'beach', 'shrine'],
    one: 'An old fisherman named {full} asks you to help him fix the door of his new house, up on the hill. When you finish, he thanks you, and asks if you will stay the night. "They knock," he says. "The ones the sea took. I can\'t open the door alone."',
    oneOpts: ['Stay the night', 'Tell him you are sorry, and leave', 'Ask who knocks'],
    oneOk: ['At 2:46 a.m., someone knocks. Three soft knocks, and water seeping under the door.', 'He nods, and thanks you anyway. You hear, as you walk down the hill, three soft knocks behind you.', '"My wife," he says. "My neighbours. My whole street. They want to come home."'],
    two: 'The knocking is louder every night now, and not just at {W}\'s door. The whole hillside of new houses hears it. Under it, something else is speaking with all their voices: {devil}.',
    twoCheck: ['looks', 45], twoOk: 'You talk to the knocking, through the door, kindly. The voices answer. Some of them are the drowned. One of them is not, and it is very angry you can tell the difference.', twoBad: 'You open the door. The sea comes in, just for a moment, cold and black, and takes your breath away.',
    three: 'On the anniversary, the whole town walks down to the sea with lanterns. {W} walks beside you. The water pulls back from the beach, far too far. In the dark where it was, {devil} is waiting, wearing a hundred faces.',
    endWin: 'The water comes back in gently, just a tide. The knocking stops. {W} sits on the beach with his lantern until dawn, talking quietly to his wife.', endLose: 'You get the town back up the hill before the water comes. Nobody is lost. The knocking goes on, every night, softer.', endWalk: 'You leave Sendai. You hear later that {W} opened the door one night, and was not there in the morning.',
  },
  fukuoka: {
    title: 'The Stall That Moves', trait: 'cheerful', bg: ['ramen', 'ramen', 'river'],
    one: 'At the river night stalls, a ramen cook named {full} tells you the legend: a stall that sets up in a different place every night and serves the best ramen in the world. Whoever eats the last bowl never leaves. {cap_they} grins. "My grandfather ate there once. Not the last bowl."',
    oneOpts: ['Go looking for it with {them}', '"Just a legend."', 'Ask about the grandfather'],
    oneOk: ['Three nights of searching. On the fourth, under a bridge, a red lantern you have never seen before.', '{W} winks. "Sure. Want a second bowl?"', '"He said it tasted like his mother\'s cooking. Then he said the cook had no face."'],
    two: 'You find the stall. The cook has no face. The ramen smells like every good meal you ever had. Three customers are sitting at the counter, and you realise they have been sitting there for years.',
    twoCheck: ['resolve', 50], twoOk: 'You do not eat. You take the three customers by the shoulders, one by one, and walk them away. {W} helps. Behind you, the cook stops ladling.', twoBad: 'You take one spoonful. You come to yourself at dawn, at the counter, with {W} shaking you, crying.',
    three: 'The stall comes for you now, setting up wherever you go. Tonight it is outside {W}\'s stall, red lantern glowing. The faceless cook is {devil}, and it is holding out the last bowl.',
    endWin: 'The red lantern goes out. {W} puts up a sign: BEST RAMEN IN FUKUOKA. GUARANTEED TO LET YOU GO HOME.', endLose: 'You knock the bowl over and run. The stall is gone in the morning. It will be somewhere else tonight.', endWalk: 'You stop going to the night stalls. Sometimes you see a red lantern at the end of a street, and turn around.',
  },
  naha: {
    title: 'The Guardian on the Roof', trait: 'loyal', bg: ['beach', 'ruins', 'beach'],
    one: 'An old woman named {full} who sells flowers outside the castle gate tells you the stone lions on her street have stopped guarding. "They turned around," she says. "Now they face the houses."',
    oneOpts: ['Go and look', 'Fix the lions yourself', 'Ask what they are guarding against'],
    oneOk: ['Every stone lion on the street faces inward. One of them is crying.', 'You climb up and turn one lion back to face the street. In the morning it faces the house again, and there are scratch marks on the tiles.', '"Not against," she says. "For. Something has told them what to guard."'],
    two: 'People on {W}\'s street are not leaving their houses. The lions growl at anyone who tries. Something has given the guardians new orders, and they are keeping everyone in for it.',
    twoCheck: ['looks', 45], twoOk: 'You talk to the lions the way {W} taught you, with respect and an offering. One of them lets you pass, and shows you where the new orders came from: {devil}, coiled in the castle ruins.', twoBad: 'A stone lion knocks you off the roof. {W} binds your arm and says nothing, which is worse than a scolding.',
    three: 'You go to the castle ruins at night with {W}, who refuses to stay behind. "My great-grandmother put those lions up," she says. In the ruins, {devil} is waiting, and every lion on the island turns its head.',
    endWin: 'In the morning every lion on the street faces outward again. One of them has a small stone flower in its mouth that was not there before. {W} says it is for you.', endLose: 'You get {W} out. The lions stay turned for a year, and then, one morning, they turn back on their own.', endWalk: 'You leave the island. {W} writes you letters for years. In every one, she says the lions are still facing the wrong way.',
  },
};

function fill(c: Ctx, s: string): string {
  const devilKey = String(c.vars.devil ?? '');
  const d = devilKey ? t(devilKey) : 'the thing';
  return s
    .replaceAll('{W}', W(c)).replaceAll('{full}', full(c))
    .replaceAll('{cap_they}', cap(they(c))).replaceAll('{they}', they(c)).replaceAll('{them}', them(c)).replaceAll('{Their}', cap(their(c))).replaceAll('{their}', their(c))
    .replaceAll('{Devil}', cap(d)).replaceAll('{devil}', d);
}

function scenes(id: CityId): Scenario[] {
  const A = ARCS[id];
  const devilFree = (c: Ctx) => !!c.vars.devil && (c.s.devils[String(c.vars.devil)]?.status ?? 'free') === 'free';
  return [
    {
      id: `cityarc.${id}.1`, start: 'main', stages: { main: {
        title: A.title, text: (c) => fill(c, A.one), art: (c) => pic(c, A.bg[0], 'shy'),
        options: A.oneOpts.map((lbl, i) => ({ label: (c: Ctx) => fill(c, lbl), run: (c: Ctx) => { bond(c, [15, -5, 10][i]); arcSet(c, 'lead', i); return { text: fill(c, A.oneOk[i]), art: pic(c, A.bg[0], i === 1 ? 'sad' : 'scared', i === 1 ? 'smirk' : 'scared') }; } })),
      } },
    },
    {
      id: `cityarc.${id}.2`, start: 'main', stages: { main: {
        title: () => `${A.title}: deeper`, text: (c) => fill(c, A.two), art: (c) => pic(c, A.bg[1], 'scared', 'scared'),
        options: [
          { label: 'Go with them', hint: hintFor(A.twoCheck[0], A.twoCheck[1]), run: (c: Ctx) => {
            if (check(c, A.twoCheck[0], A.twoCheck[1] - (arcGet(c, 'lead') === 0 ? 8 : 0))) { bond(c, 20); arcSet(c, 'found', 1); c.s = ensureDevil(c.s, String(c.vars.devil), c.rng)[1]; c.s = { ...c.s, devils: { ...c.s.devils, [String(c.vars.devil)]: { ...c.s.devils[String(c.vars.devil)], known: true } } }; return { text: fill(c, A.twoOk), art: pic(c, A.bg[1], 'scared', 'angry', [], String(c.vars.devil), 'hidden') }; }
            gain(c, { stats: { sanity: -6, health: -8 } }); bond(c, 5); return { text: fill(c, A.twoBad), art: pic(c, A.bg[1], 'sad', 'sad', ['blood']) };
          } },
          { label: 'Tell them to call the Bureau', run: (c: Ctx) => { bond(c, -15); arcSet(c, 'bureau', 1); return { text: fill(c, 'The Bureau sends one tired hunter, who looks around, writes nothing down and leaves. {W} looks at you like you have let {them} down. You have.'), art: pic(c, A.bg[1], 'angry', 'sad') }; } },
        ],
      } },
    },
    {
      id: `cityarc.${id}.3`, start: 'main', stages: { main: {
        title: () => `${A.title}: the end of it`, text: (c) => (devilFree(c) ? fill(c, A.three) : fill(c, `It is over before you get there. Someone else has already dealt with {devil}. {W} meets you anyway, and you sit together in silence for a while. ${A.endWin.split('. ').slice(-1)[0]}`)),
        art: (c) => pic(c, A.bg[2], 'scared', 'angry', [], devilFree(c) ? String(c.vars.devil) : undefined, 'attack'),
        options: [
          { label: 'Face it together', show: devilFree, run: (c: Ctx) => { arcSet(c, 'faced', 1); return { text: fill(c, 'You step forward. {W} steps forward with you.'), art: pic(c, A.bg[2], 'angry', 'angry', ['slash'], String(c.vars.devil), 'attack'), chain: { scenario: 'cityarc.end', vars: { city: id, devil: String(c.vars.devil), npc: String(c.vars.npc), arc: String(c.vars.arc) } } }; } },
          { label: 'Make it a deal instead', show: (c: Ctx) => devilFree(c) && c.s.age >= 16, run: (c: Ctx) => { arcEnd(c); bond(c, -20); return { text: fill(c, '{W} stares at you as you walk toward {devil} with your hands open. "What are you doing?" {they} whispers.'), chain: { scenario: 'contract', vars: { devil: String(c.vars.devil), ctx: 'storyline' } } }; } },
          { label: 'Walk away', show: devilFree, run: (c: Ctx) => { arcEnd(c); bond(c, -30); gain(c, { stats: { sanity: -6 } }); return { text: fill(c, A.endWalk), art: pic(c, A.bg[2], 'sad', 'sad') }; } },
          { label: 'Go home', show: (c: Ctx) => !devilFree(c), run: (c: Ctx) => { arcEnd(c); bond(c, 10); return { text: 'Some stories end without a fight.' }; } },
        ],
      } },
    },
  ];
}

/** The shared climax: a three-round fight, then the ending written for that city. */
const ending: Scenario = {
  id: 'cityarc.end', start: 'fight', stages: { fight: {
    title: (c) => `Against ${t(String(c.vars.devil))}`,
    text: (c) => fill(c, '{Devil} comes at you both. There is no more talking.'),
    art: (c) => pic(c, CITIES[c.vars.city as CityId].bg, 'angry', 'angry', ['slash'], String(c.vars.devil), 'attack'),
    options: (['strength', 'smarts', 'resolve'] as const).map((stat) => ({
      label: { strength: 'Fight side by side', smarts: 'Use what you learned about it', resolve: 'Hold the line so they can strike' }[stat],
      hint: hintFor(stat, 55),
      run: (c: Ctx) => {
        const A = ARCS[c.vars.city as CityId];
        arcEnd(c);
        const bonus = (c.s.devils[String(c.vars.devil)]?.known ? 12 : 0) + (npc(c)?.bond ?? 0) / 10;
        if (check(c, stat, 55 - bonus)) {
          c.s = { ...c.s, devils: { ...c.s.devils, [String(c.vars.devil)]: { ...(c.s.devils[String(c.vars.devil)] ?? { fear: 30 }), status: 'slain' } }, devilsSlain: c.s.devilsSlain + 1 };
          bond(c, 30); gain(c, { notoriety: 6, stats: { resolve: 3, sanity: 5 }, money: 2500 });
          return { title: 'It is over', text: fill(c, `{Devil} falls, and does not get up. It will never come back.\n\n${A.endWin}`), art: pic(c, CITIES[c.vars.city as CityId].bg, 'happy', 'happy', ['blood_heavy'], String(c.vars.devil), 'dead') };
        }
        gain(c, { stats: { health: -c.rng.int(12, 28), sanity: -8 } }); bond(c, 15);
        return { title: 'It gets away', text: fill(c, A.endLose), art: pic(c, CITIES[c.vars.city as CityId].bg, 'sad', 'sad', ['blood'], String(c.vars.devil), 'idle') };
      },
    })),
  } },
};

for (const id of Object.keys(ARCS) as CityId[]) {
  const sc = scenes(id);
  register(...sc);
  registerArc({
    id: `cityarc.${id}`, title: ARCS[id].title, minAge: 16, maxAge: 75, weight: 5,
    when: (s) => (s.city ?? 'tokyo') === id && CONCEPTS.some((c) => homeOf(c.key) === id && (s.devils[c.key]?.status ?? 'free') === 'free'),
    start: (s, rng) => {
      const local = CONCEPTS.filter((c) => homeOf(c.key) === id && (s.devils[c.key]?.status ?? 'free') === 'free');
      const d = rng.weighted(local, (c) => c.weight + 0.5);
      if (!d) return null;
      const [s2, vars] = companion(s, rng, 'friend', { ageOffset: id === 'sendai' || id === 'naha' ? rng.int(35, 50) : rng.int(-4, 8), bond: 10, trait: ARCS[id].trait, gender: id === 'naha' ? 'f' : id === 'sendai' ? 'm' : undefined });
      return [ensureDevil(s2, d.key, rng)[1], { ...vars, devil: d.key }];
    },
    chapters: sc.map((x) => x.id), gap: [1, 2],
  });
}
register(ending);
