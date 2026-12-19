/** Pure view-model builders: turn GameState into selectable menu items (no DOM). */
import {
  ACTION_ORDER,
  actionAvailability,
  canApply,
  canHunt,
  canSign,
  inPrison,
  npcAge,
  TRACKS,
  winChance,
  type Command,
  type Deltas,
  type GameState,
  type Payment,
} from '../core';
import { t } from '../content/strings';
import { CONCEPTS } from '../core/devils';
import { getArc } from '../core/arcs';
import { canExplore, canTravel, CITIES, CITY_IDS, cityOf, travelCost } from '../core/cities';
import { homeOf, kitOf, passiveSummary, TIER_NAME } from '../core/bestiary';
import { DEVIL_STORIES, MARKS } from '../story';
import { MENTAL_DESC, npcMental, npcPhysical, PHYSICAL_DESC, resonance } from '../core/traits';

const money = (n: number) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
/** "Dread · Swallow Whole · Enemies lose 18% of their power" */
function kitLine(key: string): string {
  const k = kitOf(key);
  return k ? `${k.attack[0]} (attack) · ${k.passive[0]}: ${passiveSummary(k)}` : '';
}
const tierTag = (key: string) => { const k = kitOf(key); return k ? `${TIER_NAME[k.tier]} · ` : ''; };

export type Tab = 'actions' | 'devils' | 'travel' | 'career' | 'people' | 'journal' | 'codex';
export const TABS: Tab[] = ['actions', 'devils', 'travel', 'career', 'people', 'journal', 'codex'];

export interface MenuItem {
  label: string;
  sub?: string;
  disabled: boolean;
  command?: Command;
  header?: boolean;
  /** Thumbnail kind for the UI to draw. */
  thumb?: { kind: 'devil'; key: string } | { kind: 'person'; id: string };
  /** -100..100 bond meter for people. */
  bond?: number;
  /** Small coloured badge, e.g. LEGENDARY, BOUND, SLAIN. */
  badge?: string;
  /** Extra descriptive line under the sub text. */
  detail?: string;
}

/** Word for a bond value, used on the people meter. */
export function bondLabel(b: number): string {
  if (b <= -60) return 'Hatred';
  if (b <= -30) return 'Enemy';
  if (b < 0) return 'Cold';
  if (b < 25) return 'Acquaintance';
  if (b < 50) return 'Friendly';
  if (b < 75) return 'Close';
  return 'Devoted';
}

const TRAIT_DESC: Record<string, string> = {
  kind: 'Kind: forgives easily, hard to anger.',
  jealous: 'Jealous: watches who you spend time with.',
  violent: 'Violent: dangerous as an enemy, harder to beat.',
  ambitious: 'Ambitious: always looking for the next step up.',
  shy: 'Shy: slow to open up, loyal once they do.',
  cheerful: 'Cheerful: brightens everyone around them.',
  cold: 'Cold: guarded and difficult to read.',
};

export function paymentLabel(p: Payment): string {
  switch (p.kind) {
    case 'lifespan': return `${t('pay.lifespan')} −${p.years}y`;
    case 'bodyPart': return `${t('pay.bodyPart')}: ${t('part.' + p.part)}`;
    case 'memories': return `${t('pay.memories')} −${p.amount}`;
    case 'sanity': return `${t('pay.sanity')} −${p.amount}`;
    case 'bloodTithe': return `${t('pay.bloodTithe')} −${p.perYear}`;
  }
}

const head = (label: string): MenuItem => ({ label, disabled: true, header: true });
const isCanonKey = (k: string) => !!CONCEPTS.find((c) => c.key === k)?.canon;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const ROLE_LABEL: Record<string, string> = {
  parent: 'Parent', child: 'Child', friend: 'Friend', partner: 'Partner', spouse: 'Spouse', ex: 'Ex', rival: 'Rival', devil_companion: 'Devil companion',
};

export function menuItems(s: GameState, tab: Tab): MenuItem[] {
  switch (tab) {
    case 'actions': {
      const items: MenuItem[] = ACTION_ORDER.map((id) => {
        const av = actionAvailability(s, id);
        return { label: t('action.' + id), sub: av.ok ? undefined : t(av.reason ?? ''), disabled: !av.ok, command: { type: 'action', id } };
      });
      if (inPrison(s)) items.unshift(head(`In prison until age ${s.prisonUntil}`));
      return items;
    }
    case 'devils': {
      const items: MenuItem[] = [head('Rumours: devils you could track down')];
      s.offers.forEach((o, index) => {
        const c = canSign(s, o);
        const r = resonance(s, MARKS[o.devil.id]?.temper);
        items.push({
          label: `${cap(t(o.devil.concept))} · ${tierTag(o.devil.id)}fear ${o.devil.fear}`,
          sub: `Temper: ${MARKS[o.devil.id]?.temper ?? 'unknown'}${r.why ? ` (${r.why}, ${r.bonus > 0 ? '+' : ''}${r.bonus})` : ''} · what it wants, you will learn when you face it${c.ok ? '' : ' · ' + t(c.reason ?? '')}`,
          disabled: !c.ok,
          command: { type: 'pursue', index },
          thumb: { kind: 'devil', key: o.devil.id },
          badge: isCanonKey(o.devil.id) ? 'LEGENDARY' : undefined,
          detail: `${kitLine(o.devil.id)}${kitLine(o.devil.id) ? '\n' : ''}${DEVIL_STORIES[o.devil.id]?.epithet ?? ''}`,
        });
      });
      if (!s.offers.length) items.push({ label: '—', sub: s.age < 16 ? t('req.age') : undefined, disabled: true });
      items.push(head('Hunt'));
      s.targets.forEach((d, index) => {
        const c = canHunt(s, d);
        const known = s.devils[d.id]?.known ? ' · weakness known' : '';
        items.push({
          label: `${cap(t(d.concept))} · ${tierTag(d.id)}fear ${d.fear}`,
          sub: `base win ${Math.round(winChance(s, d) * 100)}% · 3-stage hunt${known}${c.ok ? '' : ' · ' + t(c.reason ?? '')}`,
          disabled: !c.ok,
          command: { type: 'hunt', index },
          thumb: { kind: 'devil', key: d.id },
          badge: isCanonKey(d.id) ? 'LEGENDARY' : undefined,
          detail: DEVIL_STORIES[d.id]?.epithet,
          
        });
      });
      if (!s.targets.length) items.push({ label: '—', sub: t('req.hunter'), disabled: true });
      items.push(head('Bound to you'));
      for (const c of s.contracts)
        items.push({
          label: cap(t(c.concept)),
          sub: `${tierTag(c.devilId)}+${c.power} power · paid ${paymentLabel(c.payment)} at age ${c.signedAge}`,
          detail: `${kitLine(c.devilId)}\n${MARKS[c.devilId] ? `${MARKS[c.devilId].name}: ${MARKS[c.devilId].burden} ` : ''}${isCanonKey(c.devilId) ? 'Yours for good; it survives even your death.' : 'Ends if you die.'}`,
          disabled: true,
          thumb: { kind: 'devil', key: c.devilId },
          badge: isCanonKey(c.devilId) ? 'LEGENDARY · BOUND' : 'BOUND',
        });
      if (!s.contracts.length) items.push({ label: '—', disabled: true });
      return items;
    }
    case 'travel': {
      const here = cityOf(s);
      const H = CITIES[here];
      const localAll = CONCEPTS.filter((c) => homeOf(c.key) === here);
      const met = localAll.filter((c) => s.devils[c.key]).length;
      const ex = canExplore(s);
      const items: MenuItem[] = [head(`You live in ${H.name} (${H.region})`)];
      items.push({ label: `Explore ${H.name}`, sub: `${H.blurb}${ex.ok ? '' : ' · ' + t(ex.reason ?? '')}`, detail: `${localAll.length} devils haunt ${H.name}; you have found ${met}. Exploring can lead you to one.`, disabled: !ex.ok, command: { type: 'explore' } });
      items.push(head('Travel and live somewhere else'));
      for (const id of CITY_IDS) {
        if (id === here) continue;
        const C = CITIES[id];
        const chk = canTravel(s, id);
        const n = CONCEPTS.filter((c) => homeOf(c.key) === id).length;
        const visited = s.counters[`visited:${id}`] !== undefined;
        items.push({
          label: `${C.name} · ${C.region}`,
          sub: `${money(travelCost(here, id))} · ${n} local devils${visited ? ' · lived here before' : ''}${chk.ok ? '' : ' · ' + t(chk.reason ?? '')}`,
          detail: C.blurb,
          disabled: !chk.ok,
          command: { type: 'travel', city: id },
        });
      }
      return items;
    }
    case 'journal': {
      const named = (id: string) => getArc(id)?.title ?? id;
      const who = (a: { vars: Record<string, string | number> }) => {
        const r = a.vars.npc ? s.relationships.find((x) => x.id === a.vars.npc) : undefined;
        const d = a.vars.devil ? t(String(a.vars.devil)) : '';
        return [r ? `with ${r.family ? `${r.family} ${r.given}` : r.given}${r.alive ? '' : ' (dead)'}` : '', d ? `involves ${d}` : ''].filter(Boolean).join(' · ');
      };
      const active = s.arcs.filter((a) => !a.done);
      const done = s.arcs.filter((a) => a.done);
      const items: MenuItem[] = [head(`Ongoing storylines (${active.length})`)];
      for (const a of active) {
        const def = getArc(a.id);
        const total = def?.chapters.length ?? 0;
        const wait = Math.max(0, a.nextAge - s.age);
        items.push({ label: named(a.id), sub: `Chapter ${Math.min(a.chapter, total)} of ${total} · ${wait === 0 ? 'next chapter soon' : `next chapter in about ${wait} year${wait === 1 ? '' : 's'}`}`, detail: who(a) || undefined, disabled: true, badge: def?.priority ? 'LEGENDARY' : undefined, thumb: a.vars.devil ? { kind: 'devil', key: String(a.vars.devil) } : undefined });
      }
      if (!active.length) items.push({ label: 'Nothing ongoing.', sub: 'Storylines start on their own as the years pass.', disabled: true });
      items.push(head(`Finished storylines (${done.length})`));
      for (const a of [...done].reverse()) items.push({ label: named(a.id), sub: who(a) || 'Finished', disabled: true, badge: getArc(a.id)?.priority ? 'LEGENDARY' : undefined, thumb: a.vars.devil ? { kind: 'devil', key: String(a.vars.devil) } : undefined });
      if (!done.length) items.push({ label: '—', disabled: true });
      return items;
    }
    case 'career': {
      const items: MenuItem[] = [];
      for (const def of Object.values(TRACKS)) {
        const c = canApply(s, def.track);
        const reqs = Object.entries(def.entry).map(([k, v]) => `${t('stat.' + k)} ${v}`).join(', ');
        items.push({
          label: t('track.' + def.track),
          sub: `age ${def.minAge}+ · ${t('edu.' + def.minEducation)}${reqs ? ' · ' + reqs : ''}${c.ok ? '' : ' · ' + t(c.reason ?? '')}`,
          disabled: !c.ok,
          command: { type: 'applyJob', track: def.track },
        });
      }
      return items;
    }
    case 'codex': {
      const met = CONCEPTS.filter((c) => s.devils[c.key]);
      const unseenCanon = CONCEPTS.filter((c) => c.canon && !s.devils[c.key]).length;
      const unseen = CONCEPTS.filter((c) => !c.canon && !s.devils[c.key]).length;
      const items: MenuItem[] = [head(`Devil codex: ${met.length} of ${CONCEPTS.length} encountered`)];
      for (const c of met.sort((a, b) => Number(!!b.canon) - Number(!!a.canon) || a.fear[0] - b.fear[0])) {
        const rec = s.devils[c.key];
        const status =
          rec.status === 'contracted' ? 'Bound to you by contract'
          : rec.status === 'slain' ? 'Slain. Gone for good.'
          : 'Free in the world';
        items.push({
          label: cap(t(c.key)),
          sub: `${tierTag(c.key)}fear ${rec.fear} · ${homeOf(c.key) === 'roaming' ? 'roams all of Japan' : `haunts ${CITIES[homeOf(c.key) as keyof typeof CITIES].name}`} · ${status}${rec.known ? ' · weakness known' : ''}${rec.offended ? ' · offended by you' : ''}`,
          detail: `${kitLine(c.key)}\n${DEVIL_STORIES[c.key]?.epithet ?? ''}${MARKS[c.key] ? ` Temper: ${MARKS[c.key].temper}.` : ''}${rec.status === 'contracted' && MARKS[c.key] ? ` Its mark on you: ${MARKS[c.key].name}.` : ''}`,
          disabled: true,
          thumb: { kind: 'devil', key: c.key },
          badge: [c.canon ? 'LEGENDARY' : '', rec.status === 'contracted' ? 'BOUND' : rec.status === 'slain' ? 'SLAIN' : ''].filter(Boolean).join(' · ') || undefined,
        });
      }
      if (!met.length) items.push({ label: 'No devils encountered yet.', disabled: true });
      items.push(head('Still unseen'));
      for (const id of CITY_IDS) {
        const left = CONCEPTS.filter((c) => !c.canon && homeOf(c.key) === id && !s.devils[c.key]).length;
        if (left) items.push({ label: `${left} devils in ${CITIES[id].name}`, sub: CITIES[id].region, disabled: true });
      }
      items.push({ label: `${unseen} devils in all`, sub: 'Waiting somewhere in Japan.', disabled: true });
      items.push({ label: `${unseenCanon} legendary devils`, sub: 'Rare and one of a kind. Only one of each can exist.', disabled: true, badge: 'LEGENDARY' });
      return items;
    }
    case 'people': {
      const alive = s.relationships.filter((r) => r.alive);
      const dead = s.relationships.filter((r) => !r.alive);
      const items: MenuItem[] = [head('People in your life')];
      const order = ['spouse', 'partner', 'child', 'parent', 'friend', 'devil_companion', 'ex', 'rival'];
      alive.sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
      for (const r of alive) {
        const nm = r.family ? `${r.family} ${r.given}` : r.given;
        const reason = s.energy < 1 ? 'no energy' : inPrison(s) && r.role !== 'devil_companion' ? 'in prison' : '';
        const years = s.age - r.metAge;
        const mental = npcMental(r);
        const phys = r.role === 'devil_companion' ? [] : npcPhysical(r).map((p) => PHYSICAL_DESC[p]);
        items.push({
          label: nm,
          sub: `${ROLE_LABEL[r.role]}${r.role === 'devil_companion' ? '' : ` · age ${npcAge(s, r)}`} · ${mental.join(', ')}${phys.length ? ` · ${phys.join(', ')}` : ''}${reason ? ' · ' + reason : ''}`,
          detail: r.forgotten
            ? 'You have no memory of this person. A contract took them from you.'
            : `${MENTAL_DESC[r.trait] ?? TRAIT_DESC[r.trait] ?? r.trait} ${r.role === 'parent' ? 'Family since birth.' : r.role === 'child' ? 'Your child.' : `Known ${years} year${years === 1 ? '' : 's'}.`}${r.intimate ? ' Intimate.' : ''}${r.obedient ? ' Obeys you without question.' : ''}`,
          disabled: !!reason,
          command: { type: 'interact', id: r.id },
          thumb: { kind: 'person', id: r.id },
          bond: r.bond,
          badge: r.forgotten ? 'FORGOTTEN' : r.role === 'spouse' ? 'MARRIED' : r.role === 'partner' ? 'DATING' : r.role === 'rival' ? 'RIVAL' : undefined,
        });
      }
      if (!alive.length) items.push({ label: 'Nobody. Yet.', disabled: true });
      if (dead.length) {
        items.push(head('Gone'));
        for (const r of dead) items.push({ label: r.family ? `${r.family} ${r.given}` : r.given, sub: `${ROLE_LABEL[r.role]} · deceased`, disabled: true, thumb: { kind: 'person', id: r.id } });
      }
      return items;
    }
  }
}

export function selectable(items: MenuItem[]): number[] {
  return items.map((it, i) => (it.command && !it.header ? i : -1)).filter((i) => i >= 0);
}

export function deltaChips(d?: Deltas): string[] {
  if (!d) return [];
  const out: string[] = [];
  const f = (n: number) => (n > 0 ? `+${n}` : `${n}`);
  for (const [k, v] of Object.entries(d.stats ?? {})) if (v) out.push(`${t('stat.' + k)} ${f(v)}`);
  if (d.money) out.push(`$${f(d.money)}`);
  if (d.lifespan) out.push(`${t('res.lifespan')} ${f(d.lifespan)}`);
  if (d.blood) out.push(`${t('res.blood')} ${f(d.blood)}`);
  if (d.notoriety) out.push(`${t('res.notoriety')} ${f(d.notoriety)}`);
  return out;
}
