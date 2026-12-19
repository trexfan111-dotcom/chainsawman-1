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

export type Tab = 'actions' | 'devils' | 'career' | 'people';
export const TABS: Tab[] = ['actions', 'devils', 'career', 'people'];

export interface MenuItem {
  label: string;
  sub?: string;
  disabled: boolean;
  command?: Command;
  header?: boolean;
  /** Thumbnail kind for the UI to draw. */
  thumb?: { kind: 'devil'; key: string } | { kind: 'person'; id: string };
  /** -100..100 bond bar for people. */
  bond?: number;
}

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
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const ROLE_LABEL: Record<string, string> = {
  parent: 'Parent', friend: 'Friend', partner: 'Partner', spouse: 'Spouse', ex: 'Ex', rival: 'Rival', devil_companion: 'Devil companion',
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
      const items: MenuItem[] = [head('Contract offers')];
      s.offers.forEach((o, index) => {
        const c = canSign(s, o);
        items.push({
          label: `${cap(t(o.devil.concept))} · fear ${o.devil.fear}`,
          sub: `+${o.power} power · asks ${paymentLabel(o.payment)}${c.ok ? '' : ' · ' + t(c.reason ?? '')}`,
          disabled: !c.ok,
          command: { type: 'negotiate', index },
          thumb: { kind: 'devil', key: o.devil.id },
        });
      });
      if (!s.offers.length) items.push({ label: '—', sub: s.age < 16 ? t('req.age') : undefined, disabled: true });
      items.push(head('Hunt'));
      s.targets.forEach((d, index) => {
        const c = canHunt(s, d);
        const known = s.devils[d.id]?.known ? ' · weakness known' : '';
        items.push({
          label: `${cap(t(d.concept))} · fear ${d.fear}`,
          sub: `base win ${Math.round(winChance(s, d) * 100)}% · 3-stage hunt${known}${c.ok ? '' : ' · ' + t(c.reason ?? '')}`,
          disabled: !c.ok,
          command: { type: 'hunt', index },
          thumb: { kind: 'devil', key: d.id },
        });
      });
      if (!s.targets.length) items.push({ label: '—', sub: t('req.hunter'), disabled: true });
      items.push(head('Bound to you'));
      for (const c of s.contracts) items.push({ label: cap(t(c.concept)), sub: `+${c.power} power · paid ${paymentLabel(c.payment)} at ${c.signedAge}`, disabled: true, thumb: { kind: 'devil', key: c.devilId } });
      if (!s.contracts.length) items.push({ label: '—', disabled: true });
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
    case 'people': {
      const alive = s.relationships.filter((r) => r.alive);
      const dead = s.relationships.filter((r) => !r.alive);
      const items: MenuItem[] = [head('People in your life')];
      const order = ['spouse', 'partner', 'parent', 'friend', 'devil_companion', 'ex', 'rival'];
      alive.sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role));
      for (const r of alive) {
        const nm = r.family ? `${r.family} ${r.given}` : r.given;
        const reason = s.energy < 1 ? 'no energy' : inPrison(s) && r.role !== 'devil_companion' ? 'in prison' : '';
        items.push({
          label: nm,
          sub: `${ROLE_LABEL[r.role]}${r.role === 'devil_companion' ? '' : ` · ${npcAge(s, r)}`} · ${r.trait}${reason ? ' · ' + reason : ''}`,
          disabled: !!reason,
          command: { type: 'interact', id: r.id },
          thumb: { kind: 'person', id: r.id },
          bond: r.bond,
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
