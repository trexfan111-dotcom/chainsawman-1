/** Pure view-model builders: turn GameState into selectable menu items. No DOM here. */
import {
  ACTION_ORDER,
  actionAvailability,
  canApply,
  canHunt,
  canSign,
  TRACKS,
  winChance,
  type Command,
  type Deltas,
  type GameState,
  type Payment,
} from '../core';
import { t } from '../content/strings';

export type Tab = 'actions' | 'devils' | 'career' | 'life';
export const TABS: Tab[] = ['actions', 'devils', 'career', 'life'];

export interface MenuItem {
  label: string;
  sub?: string;
  disabled: boolean;
  command?: Command; // undefined = info row
  header?: boolean;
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

export function menuItems(s: GameState, tab: Tab): MenuItem[] {
  switch (tab) {
    case 'actions':
      return ACTION_ORDER.map((id) => {
        const av = actionAvailability(s, id);
        return { label: t('action.' + id), sub: av.ok ? undefined : t(av.reason ?? ''), disabled: !av.ok, command: { type: 'action', id } };
      });
    case 'devils': {
      const items: MenuItem[] = [head('Contracts')];
      s.offers.forEach((o, index) => {
        const c = canSign(s, o);
        items.push({
          label: `${t(o.devil.concept)}  ·  fear ${o.devil.fear}`,
          sub: `+${o.power} power · ${paymentLabel(o.payment)}${c.ok ? '' : ' · ' + t(c.reason ?? '')}`,
          disabled: !c.ok,
          command: { type: 'signContract', index },
        });
      });
      if (!s.offers.length) items.push({ label: '—', sub: s.age < 16 ? t('req.age') : undefined, disabled: true });
      items.push(head('Hunt'));
      s.targets.forEach((d, index) => {
        const c = canHunt(s, d);
        items.push({
          label: `${t(d.concept)}  ·  fear ${d.fear}`,
          sub: `win ${Math.round(winChance(s, d) * 100)}% · power ${d.power}${c.ok ? '' : ' · ' + t(c.reason ?? '')}`,
          disabled: !c.ok,
          command: { type: 'hunt', index },
        });
      });
      if (!s.targets.length) items.push({ label: '—', sub: t('req.hunter'), disabled: true });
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
    case 'life': {
      const items: MenuItem[] = [head('Relationships')];
      for (const r of s.relationships) items.push({ label: `${r.role} ${r.id}`, sub: r.alive ? `bond ${Math.round(r.bond)}` : 'deceased', disabled: true });
      items.push(head('Contracts held'));
      for (const c of s.contracts) items.push({ label: `${t(c.concept)} · fear ${c.fear}`, sub: `+${c.power} power · ${paymentLabel(c.payment)} · age ${c.signedAge}`, disabled: true });
      if (!s.contracts.length) items.push({ label: '—', disabled: true });
      return items;
    }
  }
}

/** Indices of items a number key can trigger, in order. */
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
