import {
  BODY_PARTS,
  combatPower,
  createCharacter,
  dispatch,
  lifeStage,
  maxEnergy,
  randomSeed,
  salary,
  scoreBreakdown,
  STAT_KEYS,
  type Command,
  type GameState,
  type LogEntry,
} from '../core';
import { artFor } from '../content/art';
import { isCardWorthy, narrate } from '../content/narrative';
import { t } from '../content/strings';
import { play, setMuted, type Sfx } from '../platform/audio';
import { clearLife, loadBest, loadLife, loadMute, saveLife, saveMute, submitBest } from '../platform/storage';
import { deltaChips, menuItems, selectable, TABS, type Tab } from './menus';

type Screen = 'start' | 'game' | 'over';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n: number) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');

export class App {
  private screen: Screen = 'start';
  private state: GameState | null = null;
  private tab: Tab = 'actions';
  private muted = loadMute();
  private newRecord = false;
  /** Event cards waiting to be shown, oldest first. */
  private cards: LogEntry[] = [];

  constructor(private root: HTMLElement) {
    setMuted(this.muted);
    root.addEventListener('click', (e) => this.onClick(e));
    window.addEventListener('keydown', (e) => this.onKey(e));
    this.render();
  }

  // ---------- flow ----------
  private newLife(seed = randomSeed()) {
    this.state = createCharacter(seed);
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
    this.cards = fresh.filter((l) => isCardWorthy(l.key));
    play(this.soundFor(prev, next, cmd));
    if (!next.alive) {
      const b = scoreBreakdown(next);
      this.newRecord = submitBest({ score: b.total, age: next.age, seed: next.seed });
      clearLife();
      this.screen = 'over';
      if (this.newRecord) setTimeout(() => play('record'), 900);
    } else saveLife(next);
    this.render();
  }

  /** Log entries are carried over by reference, so find where the previous log ended. */
  private freshEntries(prev: GameState, next: GameState): LogEntry[] {
    return next.log.slice(next.log.lastIndexOf(prev.log[prev.log.length - 1]) + 1);
  }

  private nextCard() {
    this.cards.shift();
    play('click');
    this.render();
  }

  private soundFor(prev: GameState, next: GameState, cmd: Command): Sfx {
    if (!next.alive) return 'death';
    const fresh = this.freshEntries(prev, next).map((l) => l.key);
    if (fresh.includes('species.fiend_revival') || fresh.includes('event.devil_heart')) return 'rise';
    if (fresh.some((k) => k.startsWith('fail.'))) return 'deny';
    if (fresh.some((k) => k.endsWith('.loss'))) return 'hurt';
    if (fresh.some((k) => k.endsWith('.win'))) return 'win';
    if (fresh.includes('contract.signed')) return 'contract';
    return cmd.type === 'ageUp' ? 'ageUp' : 'click';
  }

  // ---------- input ----------
  private onClick(e: Event) {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-do]');
    if (!el || el.hasAttribute('disabled')) return;
    const d = el.dataset.do!;
    if (d === 'next') return this.nextCard();
    if (d === 'new') return this.newLife();
    if (d === 'continue') return this.continueLife();
    if (d === 'menu') {
      this.screen = 'start';
      return this.render();
    }
    if (d === 'mute') {
      this.muted = !this.muted;
      setMuted(this.muted);
      saveMute(this.muted);
      return this.render();
    }
    if (d === 'age') return this.send({ type: 'ageUp' });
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
      } else if ((k === 'c' || k === 'C') && this.screen === 'start') this.continueLife();
      else if (k === 'Escape' && this.screen === 'over') {
        this.screen = 'start';
        this.render();
      }
      return;
    }
    if (!this.state) return;
    if (this.cards.length) {
      if (k === ' ' || k === 'Enter' || k === 'Escape') {
        e.preventDefault();
        this.nextCard();
      }
      return;
    }
    const focusedButton = document.activeElement instanceof HTMLButtonElement;
    if (k === ' ' || (k === 'Enter' && !focusedButton)) {
      e.preventDefault();
      this.send({ type: 'ageUp' });
    } else if (/^[1-9]$/.test(k)) {
      const items = menuItems(this.state, this.tab);
      const idx = selectable(items)[Number(k) - 1];
      const it = items[idx];
      if (it?.command && !it.disabled) this.send(it.command);
      else play('deny');
    } else if (k === 'q' || k === 'Q' || k === 'ArrowLeft' || k === 'e' || k === 'E' || k === 'ArrowRight') {
      const dir = k === 'q' || k === 'Q' || k === 'ArrowLeft' ? -1 : 1;
      this.tab = TABS[(TABS.indexOf(this.tab) + dir + TABS.length) % TABS.length];
      play('click');
      this.render();
    } else if (k === 'm' || k === 'M') {
      this.muted = !this.muted;
      setMuted(this.muted);
      saveMute(this.muted);
      this.render();
    } else if (k === 'Escape') {
      this.screen = 'start';
      this.render();
    }
  }

  // ---------- render ----------
  private render() {
    this.root.innerHTML = this.screen === 'start' ? this.startHtml() : this.screen === 'over' ? this.overHtml() : this.gameHtml();
    this.root.dataset.screen = this.screen;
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
          ${saved ? `<button data-do="continue">Continue · age ${saved.age} <kbd>C</kbd></button>` : ''}
          <button data-do="mute">${this.muted ? 'Sound: off' : 'Sound: on'}</button>
        </div>
        <p class="help">Space/Enter: age up · 1–9: choose · Q/E or ←/→: tabs · M: mute · Esc: menu</p>
      </section>`;
  }

  private overHtml(): string {
    const s = this.state!;
    const b = scoreBreakdown(s);
    const best = loadBest();
    const rows: [string, number][] = [['Years', b.years], ['Hunting', b.hunting], ['Notoriety', b.notoriety], ['Wealth', b.wealth], ['Career', b.career]];
    return `
      <section class="screen over">
        ${(() => {
          const last = s.log[s.log.length - 1];
          const told = narrate(last, s.seed);
          const killer = [...s.log].reverse().find((l) => l.ref?.startsWith('fear.'));
          return `<div class="death-art">${artFor(last.key, last.key === 'death.combat' ? killer?.ref : '', s.seed)}</div>
            <h2>${esc(told.title)}</h2><p class="epitaph">${esc(told.text)}</p>`;
        })()}
        <p class="sub">Age ${s.age} · ${t('species.' + s.species)} · ${s.devilsSlain} devils slain · ${s.contracts.length} contracts</p>
        <table class="score">${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v.toLocaleString()}</td></tr>`).join('')}
          <tr class="total"><td>Score</td><td>${b.total.toLocaleString()}</td></tr></table>
        ${this.newRecord ? '<p class="record">NEW BEST</p>' : `<p class="best">Best: ${best?.score.toLocaleString() ?? '—'}</p>`}
        <div class="col"><button class="big" data-do="new">New life <kbd>N</kbd></button><button data-do="menu">Menu <kbd>Esc</kbd></button></div>
      </section>`;
  }

  private gameHtml(): string {
    const s = this.state!;
    const items = menuItems(s, this.tab);
    const keyIdx = selectable(items);
    const energy = Array.from({ length: maxEnergy(s.age) }, (_, i) => `<i class="${i < s.energy ? 'on' : ''}"></i>`).join('');
    const bars = STAT_KEYS.map((k) => {
      const v = s.stats[k];
      const cls = v < 25 ? 'low' : v < 50 ? 'mid' : 'hi';
      return `<div class="bar ${cls}" data-stat="${k}"><span>${t('stat.' + k)}</span><div><b style="width:${v}%"></b></div><em>${Math.round(v)}</em></div>`;
    }).join('');
    const body = BODY_PARTS.map((p) => `<div class="part ${s.bodyParts[p] ? '' : 'gone'}" title="${t('part.' + p)}">${t('part.' + p)}</div>`).join('');
    const career = s.career.track === 'none' ? t('track.none') : `${t('track.' + s.career.track)} · ${s.career.rank + 1} · perf ${Math.round(s.career.performance)}`;

    return `
      <header class="top">
        <div class="age"><small>AGE</small><b>${s.age}</b><small>${lifeStage(s.age)}</small></div>
        <div class="meta">
          <div><span class="tag sp-${s.species}">${t('species.' + s.species)}</span> <span class="money">${money(s.money)}</span></div>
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
          <div class="body">${body}</div>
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
                return `<${tag} class="item ${it.command ? '' : 'info'}" ${it.command ? `data-do="item:${i}"` : ''} ${it.disabled && it.command ? 'disabled' : ''}>
                  ${kbd}<span>${esc(it.label)}${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span></${tag}>`;
              })
              .join('')}
          </div>
        </section>
        <section class="panel log">${this.logHtml(s)}</section>
      </main>
      <footer class="bottom"><button class="age-up" data-do="age">AGE +1 <kbd>Space</kbd></button></footer>
      ${this.cardHtml(s)}`;
  }

  private cardHtml(s: GameState): string {
    const c = this.cards[0];
    if (!c) return '';
    const told = narrate(c, s.seed);
    const chips = deltaChips(c.deltas).map((x) => `<i class="${x.includes('-') ? 'neg' : 'pos'}">${esc(x)}</i>`).join('');
    const more = this.cards.length > 1 ? ` · ${this.cards.length - 1} more` : '';
    return `
      <div class="overlay" data-do="next">
        <article class="card" role="dialog" aria-label="${esc(told.title)}">
          ${artFor(c.key, c.ref, s.seed + c.age)}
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
    const recent = s.log.slice(-80).reverse();
    let lastAge = -1;
    return recent
      .map((l) => {
        const head = l.age !== lastAge ? `<h4>Age ${l.age}</h4>` : '';
        lastAge = l.age;
        const chips = deltaChips(l.deltas).map((c) => `<i class="${c.includes('-') ? 'neg' : 'pos'}">${esc(c)}</i>`).join('');
        const cls = l.key.startsWith('death.') ? 'death' : l.key.startsWith('fail.') ? 'fail' : l.key.split('.')[0];
        const told = narrate(l, s.seed);
        return `${head}<p class="entry k-${cls}" title="${esc(l.key)}"><b>${esc(told.title)}</b> ${esc(told.text)} ${chips}</p>`;
      })
      .join('');
  }
}
