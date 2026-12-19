import { CITIES, cityOf } from '../core/cities';
import {
  BODY_PARTS,
  combatPower,
  createCharacter,
  dispatch,
  inPrison,
  lifeStage,
  maxEnergy,
  randomSeed,
  Rng,
  salary,
  sceneView,
  scoreBreakdown,
  STAT_KEYS,
  type Command,
  type GameState,
  type LogEntry,
} from '../core';
import { devilSvg, DEVIL_HUE } from '../art/devilArt';
import { portraitSvg } from '../art/portrait';
import { playerLook, sceneSvg } from '../art/scene';
import { artFor } from '../content/art';
import { MENTAL_DESC, npcMental, npcPhysical, PHYSICAL_DESC, playerMental, playerPhysical } from '../core/traits';
import { MARKS } from '../story';
import { healthPanel } from './healthPanel';
import { isCardWorthy, narrate } from '../content/narrative';
import { t } from '../content/strings';
import { play, setMuted, type Sfx } from '../platform/audio';
import { clearLife, loadBest, loadLife, loadMute, saveLife, saveMute, submitBest } from '../platform/storage';
import { bondLabel, deltaChips, menuItems, selectable, TABS, type MenuItem, type Tab } from './menus';

type Screen = 'start' | 'game' | 'over';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n: number) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const paras = (s: string) => s.split('\n\n').map((p) => `<p>${esc(p)}</p>`).join('');
const LETTERS = 'ABCDEFGHIJ';

const STAT_WORDS: Record<string, [number, string][]> = {
  health: [[15, 'Dying'], [30, 'Wounded'], [55, 'Hurt'], [80, 'Fine'], [101, 'Peak']],
  sanity: [[15, 'Broken'], [30, 'Fraying'], [55, 'Shaken'], [80, 'Steady'], [101, 'Clear']],
  strength: [[15, 'Frail'], [35, 'Weak'], [60, 'Fit'], [80, 'Strong'], [101, 'Monstrous']],
  smarts: [[15, 'Dim'], [35, 'Slow'], [60, 'Sharp'], [80, 'Brilliant'], [101, 'Genius']],
  looks: [[15, 'Plain'], [35, 'Average'], [60, 'Attractive'], [80, 'Striking'], [101, 'Stunning']],
  resolve: [[15, 'Spineless'], [35, 'Timid'], [60, 'Firm'], [80, 'Iron'], [101, 'Unbreakable']],
};
const STAT_HELP: Record<string, string> = {
  health: 'Reaches 0 and you die. Rest, therapy and blood restore it.',
  sanity: 'Reaches 0 and you are lost to the dark. Close relationships restore it.',
  strength: 'Fights, hunts and physical options in scenes.',
  smarts: 'Haggling, spotting weaknesses, getting away with crimes.',
  looks: 'Charm: flirting, talking people down, first impressions.',
  resolve: 'Nerve: facing devils, bargaining, holding your ground.',
};
const statWord = (k: string, v: number) => (STAT_WORDS[k] ?? []).find(([lim]) => v < lim)?.[1] ?? '';

function mergeDeltas(list: NonNullable<LogEntry['deltas']>[]): LogEntry['deltas'] {
  const out: NonNullable<LogEntry['deltas']> = {};
  for (const d of list) {
    for (const [k, v] of Object.entries(d.stats ?? {})) out.stats = { ...out.stats, [k]: Math.round(((out.stats?.[k as keyof typeof out.stats] ?? 0) + (v ?? 0)) * 10) / 10 };
    for (const k of ['money', 'lifespan', 'blood', 'notoriety'] as const) if (d[k]) out[k] = (out[k] ?? 0) + (d[k] ?? 0);
  }
  return out;
}

export class App {
  private screen: Screen = 'start';
  private state: GameState | null = null;
  private tab: Tab = 'actions';
  private muted = loadMute();
  private newRecord = false;
  /** Event cards waiting to be shown (non-interactive events), oldest first. */
  private cards: LogEntry[] = [];

  constructor(private root: HTMLElement) {
    setMuted(this.muted);
    root.addEventListener('click', (e) => this.onClick(e));
    window.addEventListener('keydown', (e) => this.onKey(e));
    this.render();
  }

  private nameOf = (id: string) => {
    const r = this.state?.relationships.find((x) => x.id === id);
    return r ? (r.family ? `${r.family} ${r.given}` : r.given) : 'someone';
  };

  // ---------- flow ----------
  private newLife(seed = randomSeed(), gender?: 'f' | 'm') {
    this.state = createCharacter(seed, gender);
    this.tab = 'actions';
    this.screen = 'game';
    this.newRecord = false;
    this.cards = [...this.state.log];
    saveLife(this.state);
    play('ageUp');
    this.render();
  }

  private continueLife() {
    const s = loadLife();
    if (!s) return;
    this.state = s;
    this.cards = [];
    this.screen = 'game';
    this.render();
  }

  private send(cmd: Command) {
    if (!this.state) return;
    const prev = this.state;
    const next = dispatch(prev, cmd);
    this.state = next;
    const fresh = this.freshEntries(prev, next);
    // inside a scene the scene itself shows what happened; only big life changes get cards
    this.cards = fresh.filter((l) => (cmd.type === 'choose' ? /^(species|life\.prison)/.test(l.key) : isCardWorthy(l.key)));
    play(this.soundFor(fresh.map((l) => l.key), next, cmd));
    if (!next.alive) {
      const b = scoreBreakdown(next);
      this.newRecord = submitBest({ score: b.total, age: next.age, seed: next.seed });
      clearLife();
      this.screen = 'over';
      if (this.newRecord) setTimeout(() => play('record'), 900);
    } else saveLife(next);
    this.render();
  }

  private freshEntries(prev: GameState, next: GameState): LogEntry[] {
    return next.log.slice(next.log.lastIndexOf(prev.log[prev.log.length - 1]) + 1);
  }

  private nextCard() {
    this.cards.shift();
    play('click');
    this.render();
  }

  private soundFor(fresh: string[], next: GameState, cmd: Command): Sfx {
    if (!next.alive) return 'death';
    if (fresh.includes('species.fiend_revival') || fresh.includes('event.devil_heart')) return 'rise';
    if (fresh.some((k) => k.startsWith('fail.'))) return 'deny';
    if (fresh.some((k) => k.endsWith('.loss'))) return 'hurt';
    if (fresh.some((k) => k.endsWith('.win'))) return 'win';
    if (fresh.includes('contract.signed')) return 'contract';
    if (cmd.type === 'hunt' || cmd.type === 'pursue') return 'contract';
    return cmd.type === 'ageUp' ? 'ageUp' : 'click';
  }

  private toggleMute() {
    this.muted = !this.muted;
    setMuted(this.muted);
    saveMute(this.muted);
    this.render();
  }

  // ---------- input ----------
  private onClick(e: Event) {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-do]');
    if (!el || el.hasAttribute('disabled')) return;
    const d = el.dataset.do!;
    if (d === 'next') return this.nextCard();
    if (d === 'new') return this.newLife();
    if (d === 'new:f') return this.newLife(randomSeed(), 'f');
    if (d === 'new:m') return this.newLife(randomSeed(), 'm');
    if (d === 'continue') return this.continueLife();
    if (d === 'menu') {
      this.screen = 'start';
      return this.render();
    }
    if (d === 'mute') return this.toggleMute();
    if (d === 'age') return this.send({ type: 'ageUp' });
    if (d === 'scene-next') return this.send({ type: 'continue' });
    if (d.startsWith('opt:')) return this.send({ type: 'choose', option: Number(d.slice(4)) });
    if (d.startsWith('tab:')) {
      this.tab = d.slice(4) as Tab;
      play('click');
      return this.render();
    }
    if (d.startsWith('item:') && this.state) {
      const it = menuItems(this.state, this.tab)[Number(d.slice(5))];
      if (it?.command && !it.disabled) this.send(it.command);
    }
  }

  private onKey(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (this.screen !== 'game') {
      if (k === 'n' || k === 'N' || k === 'Enter' || k === ' ') {
        e.preventDefault();
        this.newLife();
      } else if (k === 'g' || k === 'G') this.newLife(randomSeed(), 'f');
      else if (k === 'b' || k === 'B') this.newLife(randomSeed(), 'm');
      else if ((k === 'c' || k === 'C') && this.screen === 'start') this.continueLife();
      else if (k === 'Escape' && this.screen === 'over') {
        this.screen = 'start';
        this.render();
      }
      return;
    }
    const s = this.state;
    if (!s) return;
    // event cards first
    if (this.cards.length) {
      if (k === ' ' || k === 'Enter' || k === 'Escape') {
        e.preventDefault();
        this.nextCard();
      }
      return;
    }
    // then an active scene
    if (s.scene) {
      if (s.scene.phase === 'result') {
        if (k === ' ' || k === 'Enter') {
          e.preventDefault();
          this.send({ type: 'continue' });
        }
        return;
      }
      const view = sceneView(s, new Rng(s.rng));
      const letter = LETTERS.indexOf(k.toUpperCase());
      const num = /^[1-9]$/.test(k) ? Number(k) - 1 : -1;
      const idx = letter >= 0 && k.length === 1 ? letter : num;
      if (view && idx >= 0 && idx < view.options.length) {
        e.preventDefault();
        this.send({ type: 'choose', option: idx });
      }
      return;
    }
    const focusedButton = document.activeElement instanceof HTMLButtonElement;
    if (k === ' ' || (k === 'Enter' && !focusedButton)) {
      e.preventDefault();
      this.send({ type: 'ageUp' });
    } else if (/^[1-9]$/.test(k)) {
      const items = menuItems(s, this.tab);
      const it = items[selectable(items)[Number(k) - 1]];
      if (it?.command && !it.disabled) this.send(it.command);
      else play('deny');
    } else if (['q', 'Q', 'ArrowLeft', 'e', 'E', 'ArrowRight'].includes(k)) {
      const dir = k === 'q' || k === 'Q' || k === 'ArrowLeft' ? -1 : 1;
      this.tab = TABS[(TABS.indexOf(this.tab) + dir + TABS.length) % TABS.length];
      play('click');
      this.render();
    } else if (k === 'm' || k === 'M') this.toggleMute();
    else if (k === 'Escape') {
      this.screen = 'start';
      this.render();
    }
  }

  // ---------- render ----------
  private render() {
    this.root.innerHTML = this.screen === 'start' ? this.startHtml() : this.screen === 'over' ? this.overHtml() : this.gameHtml();
    this.root.dataset.screen = this.screen;
    const sc = this.root.querySelector('.scene .scroll');
    if (sc) sc.scrollTop = 0;
  }

  private startHtml(): string {
    const best = loadBest();
    const saved = loadLife();
    return `
      <section class="screen start">
        <div class="logo"><div class="sigil"></div><h1>BLOODPACT<br><span>LIFE</span></h1></div>
        <p class="best">Best score: <b>${best ? best.score.toLocaleString() : '—'}</b>${best ? ` <small>(age ${best.age})</small>` : ''}</p>
        <div class="col">
          <button class="big" data-do="new">New life <kbd>N</kbd></button>
          <div class="row2"><button data-do="new:f">Start as a girl <kbd>G</kbd></button><button data-do="new:m">Start as a boy <kbd>B</kbd></button></div>
          ${saved ? `<button data-do="continue">Continue: ${esc(saved.family)} ${esc(saved.given)}, age ${saved.age} <kbd>C</kbd></button>` : ''}
          <button data-do="mute">${this.muted ? 'Sound: off' : 'Sound: on'}</button>
        </div>
        <p class="help">Space/Enter: age up / continue · A–D or 1–9: choose · Q/E: tabs · M: mute · Esc: menu</p>
        <p class="help small">Contains violence, murder and adult themes. Intimate scenes fade to black.</p>
      </section>`;
  }

  private overHtml(): string {
    const s = this.state!;
    const b = scoreBreakdown(s);
    const best = loadBest();
    const last = s.log[s.log.length - 1];
    const told = narrate(last, s.seed, this.nameOf);
    const killer = [...s.log].reverse().find((l) => l.ref?.startsWith('fear.'));
    const finalScene = [...s.log].reverse().find((l) => l.key === 'story');
    const rows: [string, number][] = [['Years', b.years], ['Hunting', b.hunting], ['Notoriety', b.notoriety], ['Wealth', b.wealth], ['Career', b.career]];
    return `
      <section class="screen over">
        <div class="death-art">${artFor(last.key, last.key === 'death.combat' ? killer?.ref : '', s.seed)}</div>
        <h2>${esc(told.title)}</h2>
        <p class="epitaph">${esc(told.text)}</p>
        ${finalScene && finalScene.age === s.age ? `<details class="final"><summary>Final moments</summary>${paras(finalScene.text ?? '')}</details>` : ''}
        <p class="sub">${esc(s.family)} ${esc(s.given)} · age ${s.age} · ${t('species.' + s.species)} · ${s.devilsSlain} devils slain · ${s.contracts.length} contracts</p>
        <table class="score">${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v.toLocaleString()}</td></tr>`).join('')}
          <tr class="total"><td>Score</td><td>${b.total.toLocaleString()}</td></tr></table>
        ${this.newRecord ? '<p class="record">NEW BEST</p>' : `<p class="best">Best: ${best?.score.toLocaleString() ?? '—'}</p>`}
        <div class="col"><button class="big" data-do="new">New life <kbd>N</kbd></button><button data-do="menu">Menu <kbd>Esc</kbd></button></div>
      </section>`;
  }

  private thumbHtml(s: GameState, it: MenuItem): string {
    if (!it.thumb) return '';
    if (it.thumb.kind === 'devil') {
      const hue = DEVIL_HUE[it.thumb.key] ?? 0;
      return `<svg class="thumb devil" viewBox="40 0 240 180" style="background:hsl(${hue} 35% 14%)">${devilSvg(it.thumb.key, 'idle')}</svg>`;
    }
    const pid = it.thumb.id;
    const r = s.relationships.find((x) => x.id === pid);
    if (!r) return '';
    if (r.role === 'devil_companion') return `<svg class="thumb" viewBox="0 0 60 60"><circle cx="30" cy="34" r="20" fill="hsl(${r.look % 360} 55% 45%)"/><path d="M14 24 L10 6 L22 20 Z M46 24 L50 6 L38 20 Z" fill="hsl(${r.look % 360} 55% 35%)"/><circle cx="23" cy="32" r="4" fill="#fff"/><circle cx="37" cy="32" r="4" fill="#fff"/><circle cx="24" cy="33" r="2" fill="#000"/><circle cx="38" cy="33" r="2" fill="#000"/></svg>`;
    const age = s.age + r.ageOffset;
    const mood = !r.alive ? 'dead' : r.bond >= 70 ? 'love' : r.bond >= 25 ? 'happy' : r.bond <= -50 ? 'angry' : r.bond < 0 ? 'smirk' : 'neutral';
    const mental = npcMental(r);
    const m2 = mood === 'neutral' && mental.includes('shy') ? 'shy' : mood;
    return portraitSvg({ look: r.look, gender: r.gender, mood: m2, age, outfit: age < 18 ? 'uniform' : r.role === 'parent' ? 'kimono' : undefined, physical: npcPhysical(r), mental }, 'thumb');
  }

  private gameHtml(): string {
    const s = this.state!;
    const items = menuItems(s, this.tab);
    const keyIdx = selectable(items);
    const energy = Array.from({ length: maxEnergy(s.age) }, (_, i) => `<i class="${i < s.energy ? 'on' : ''}"></i>`).join('');
    const bars = STAT_KEYS.map((k) => {
      const v = s.stats[k];
      const cls = v < 25 ? 'low' : v < 50 ? 'mid' : 'hi';
      return `<div class="bar ${cls}" data-stat="${k}" title="${esc(STAT_HELP[k])}"><span>${t('stat.' + k)}<i>${statWord(k, v)}</i></span><div><b style="width:${v}%"></b>${[25, 50, 75].map((x) => `<u style="left:${x}%"></u>`).join('')}</div><em>${Math.round(v)}</em></div>`;
    }).join('');
    const career = inPrison(s) ? `In prison until ${s.prisonUntil}` : s.career.track === 'none' ? t('track.none') : `${t('track.' + s.career.track)} · ${s.career.rank + 1} · perf ${Math.round(s.career.performance)}`;
    const pl = playerLook(s);

    return `
      <header class="top">
        ${portraitSvg({ look: pl.look, gender: pl.gender, mood: s.stats.sanity < 25 ? 'scared' : s.stats.health < 30 ? 'sad' : pl.mental?.includes('shy') ? 'shy' : 'neutral', outfit: pl.outfit, age: s.age, species: s.species, injury: pl.injury, physical: pl.physical, mental: pl.mental }, 'me')}
        <div class="age"><small>AGE</small><b>${s.age}</b><small>${lifeStage(s.age)}</small></div>
        <div class="meta">
          <div class="name">${esc(s.family)} ${esc(s.given)}</div>
          <div class="traits">${playerMental(s).map((m) => `<span class="trait m" title="${esc(MENTAL_DESC[m])}">${m}</span>`).join('')}${playerPhysical(s).map((p) => `<span class="trait p">${esc(PHYSICAL_DESC[p])}</span>`).join('')}</div>
          <div><span class="tag sp-${s.species}">${t('species.' + s.species)}</span> <span class="money">${money(s.money)}</span> <span class="tag city" title="${esc(CITIES[cityOf(s)].blurb)}">📍 ${CITIES[cityOf(s)].name}</span></div>
          <div class="energy" aria-label="energy">${energy}</div>
        </div>
        <button class="icon" data-do="mute" aria-label="mute">${this.muted ? '🔇' : '🔊'}</button>
        <button class="icon" data-do="menu" aria-label="menu">☰</button>
      </header>
      <main class="grid">
        <section class="panel stats">
          ${bars}
          <div class="res">
            <div><small>${t('res.lifespan')}</small><b>${s.lifespan}</b></div>
            <div><small>${t('res.blood')}</small><b>${Math.round(s.blood)}</b></div>
            <div><small>${t('res.notoriety')}</small><b>${Math.round(s.notoriety)}</b></div>
            <div><small>Power</small><b>${Math.round(combatPower(s))}</b></div>
            <div><small>Slain</small><b>${s.devilsSlain}</b></div>
            <div><small>Edu</small><b>${t('edu.' + s.education)}</b></div>
          </div>
          <div class="career"><small>${esc(career)}${salary(s) ? ' · ' + money(salary(s)) + '/yr' : ''}</small></div>
          ${healthPanel(s)}
          ${this.conditionHtml(s)}
        </section>
        <section class="panel menu">
          <nav class="tabs">${TABS.map((tb) => `<button data-do="tab:${tb}" class="${tb === this.tab ? 'active' : ''}">${tb}</button>`).join('')}</nav>
          <div class="items">
            ${items
              .map((it, i) => {
                if (it.header) return `<h3>${esc(it.label)}</h3>`;
                const n = keyIdx.indexOf(i);
                const kbd = n >= 0 && n < 9 ? `<kbd>${n + 1}</kbd>` : '';
                const tag = it.command ? 'button' : 'div';
                const bond =
                  it.bond !== undefined
                    ? `<div class="meter"><div class="track"><b class="${it.bond < 0 ? 'neg' : 'pos'}" style="${it.bond < 0 ? `right:50%;width:${Math.abs(it.bond) / 2}%` : `left:50%;width:${it.bond / 2}%`}"></b><u></u></div><em class="${it.bond < 0 ? 'neg' : 'pos'}">${bondLabel(it.bond)} ${it.bond > 0 ? '+' : ''}${Math.round(it.bond)}</em></div>`
                    : '';
                const badge = it.badge ? `<mark class="badge ${/LEGENDARY/.test(it.badge) ? 'legend' : ''}">${esc(it.badge)}</mark>` : '';
                return `<${tag} class="item ${it.command ? '' : 'info'} ${it.thumb ? 'has-thumb' : ''}" ${it.command ? `data-do="item:${i}"` : ''} ${it.disabled && it.command ? 'disabled' : ''}>
                  ${kbd}${this.thumbHtml(s, it)}<span><span class="lbl">${esc(it.label)} ${badge}</span>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}${it.detail ? `<small class="detail">${esc(it.detail)}</small>` : ''}${bond}</span></${tag}>`;
              })
              .join('')}
          </div>
        </section>
        <section class="panel log">${this.logHtml(s)}</section>
      </main>
      <footer class="bottom"><button class="age-up" data-do="age" ${s.scene ? 'disabled' : ''}>AGE +1 <kbd>Space</kbd></button></footer>
      ${this.cards.length ? this.cardHtml(s) : this.sceneHtml(s)}`;
  }

  private conditionHtml(s: GameState): string {
    const notes: string[] = [];
    const lost = BODY_PARTS.filter((p) => !s.bodyParts[p]);
    if (lost.length) notes.push(`Missing: ${lost.map((p) => t('partName.' + p)).join(', ')}`);
    if (s.species === 'hybrid') notes.push(`Hybrid: needs blood (${Math.round(s.blood)}/100). Regrows lost limbs.`);
    if (s.species === 'fiend') notes.push(`Fiend: a devil wearing your corpse. Blood ${Math.round(s.blood)}/100.`);
    if (inPrison(s)) notes.push(`Imprisoned until age ${s.prisonUntil}.`);
    if (s.flags.criminalRecord) notes.push('Criminal record.');
    if ((s.counters.murders ?? 0) > 0) notes.push(`Blood on your hands: ${s.counters.murders}.`);
    for (const m of s.marks) {
      const mk = MARKS[m.devil];
      if (mk) notes.push(`${mk.name} (${t(m.devil)}): ${mk.burden}${m.anger ? ` It is angry with you (${m.anger}).` : ''}`);
      if (m.deathAge !== undefined) notes.push(`You know you will die at ${m.deathAge}.`);
      if (m.forgot) notes.push(`You no longer remember ${this.nameOf(m.forgot)}.`);
    }
    if (s.contracts.length > 2) notes.push(`Contract strain: ${s.contracts.length} devils pulling at your mind.`);
    if (!notes.length) return '';
    return `<div class="condition"><h3>Condition</h3>${notes.map((n) => `<p>${esc(n)}</p>`).join('')}</div>`;
  }

  private sceneHtml(s: GameState): string {
    if (!s.scene) return '';
    const v = sceneView(s, new Rng(s.rng));
    if (!v) return '';
    const chips = deltaChips(v.deltas).map((x) => `<i class="${x.includes('-') ? 'neg' : 'pos'}">${esc(x)}</i>`).join('');
    const body =
      v.phase === 'choice'
        ? `<div class="options">${v.options
            .map((o, i) => `<button class="opt" data-do="opt:${i}"><b>${LETTERS[i]}</b><span>${esc(o.label)}${o.hint ? `<small>${esc(o.hint)}</small>` : ''}</span></button>`)
            .join('')}</div>`
        : `<div class="chips">${chips}</div><button class="big" data-do="scene-next">Continue <kbd>Space</kbd></button>`;
    return `
      <div class="overlay scene-overlay">
        <article class="card scene ${v.phase}" role="dialog" aria-label="${esc(v.title)}">
          ${sceneSvg(v.art, s)}
          <div class="card-body scroll">
            <small>Age ${s.age}${v.step ? ` · part ${v.step + 1}` : ''}</small>
            <h2>${esc(v.title)}</h2>
            <div class="story">${paras(v.text)}</div>
            ${body}
          </div>
        </article>
      </div>`;
  }

  private cardHtml(s: GameState): string {
    const c = this.cards[0];
    if (!c) return '';
    const told = narrate(c, s.seed, this.nameOf);
    const chips = deltaChips(c.deltas).map((x) => `<i class="${x.includes('-') ? 'neg' : 'pos'}">${esc(x)}</i>`).join('');
    const more = this.cards.length > 1 ? ` · ${this.cards.length - 1} more` : s.scene ? ' · a scene awaits' : '';
    // people-related cards show the person's portrait in the scene
    const person = c.ref ? s.relationships.find((r) => r.id === c.ref) : undefined;
    const art = person && person.role !== 'devil_companion'
      ? sceneSvg({ bg: c.key.includes('die') || c.key.includes('funeral') ? 'graveyard' : 'home', actors: [{ id: 'player', mood: 'sad' }, { id: person.id, mood: person.alive ? 'happy' : 'dead' }] }, s)
      : artFor(c.key, c.ref, s.seed + c.age);
    return `
      <div class="overlay" data-do="next">
        <article class="card" role="dialog" aria-label="${esc(told.title)}">
          ${art}
          <div class="card-body">
            <small>Age ${c.age}</small>
            <h2>${esc(told.title)}</h2>
            <p>${esc(told.text)}</p>
            <div class="chips">${chips}</div>
            <button class="big" data-do="next">Continue${more} <kbd>Space</kbd></button>
          </div>
        </article>
      </div>`;
  }

  private logHtml(s: GameState): string {
    // Mechanical entries written during a scene (fight results, signed contracts) are
    // folded into the story entry that follows them, so nothing is shown twice.
    const src = s.log.slice(-90);
    const merged: LogEntry[] = [];
    let carry: LogEntry['deltas'][] = [];
    for (let i = 0; i < src.length; i++) {
      const l = src[i];
      const next = src.slice(i + 1).find((x) => !/^(hunt|ambush|contract\.signed|body\.lost)/.test(x.key));
      if (/^(hunt\.|ambush\.|contract\.signed)/.test(l.key) && next?.key === 'story' && next.age === l.age) {
        carry.push(l.deltas);
        continue;
      }
      if (l.key === 'story' && carry.length) {
        const all = [l.deltas, ...carry].filter(Boolean) as NonNullable<LogEntry['deltas']>[];
        merged.push({ ...l, deltas: mergeDeltas(all) });
        carry = [];
      } else merged.push(l);
    }
    const recent = merged.slice(-80).reverse();
    let lastAge = -1;
    return recent
      .map((l) => {
        const head = l.age !== lastAge ? `<h4>Age ${l.age}</h4>` : '';
        lastAge = l.age;
        const chips = deltaChips(l.deltas).map((c) => `<i class="${c.includes('-') ? 'neg' : 'pos'}">${esc(c)}</i>`).join('');
        const cls = l.key.startsWith('death.') ? 'death' : l.key.startsWith('fail.') ? 'fail' : l.key.split('.')[0];
        const told = narrate(l, s.seed, this.nameOf);
        const text = l.key === 'story' ? (told.text.split('\n\n')[0] ?? '') : told.text;
        return `${head}<p class="entry k-${cls}" title="${esc(l.key)}"><b>${esc(told.title)}</b> ${esc(text)} ${chips}</p>`;
      })
      .join('');
  }
}
