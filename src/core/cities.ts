/**
 * Cities of Japan. Every devil haunts one city (or roams everywhere); you only run into
 * the devils of the city you are in. Travel costs money and a year's action, and each city
 * has its own exploration scene.
 */
import type { CityId } from './bestiary';
import type { GameState } from './types';

export interface CityDef {
  id: CityId;
  name: string;
  region: string;
  blurb: string;
  /** Main background for city scenes. */
  bg: string;
  /** Map position (0..100) for the travel screen. */
  x: number;
  y: number;
}

export const CITIES: Record<CityId, CityDef> = {
  sapporo: { id: 'sapporo', name: 'Sapporo', region: 'Hokkaido', blurb: 'Snow for half the year, bears in the hills, and long winter nights where things lose their way.', bg: 'snow', x: 78, y: 8 },
  sendai: { id: 'sendai', name: 'Sendai', region: 'Tohoku', blurb: 'A city of trees beside a sea that remembers. Old samurai ghosts, mountain witches, and the ground that shakes.', bg: 'shrine', x: 74, y: 32 },
  tokyo: { id: 'tokyo', name: 'Tokyo', region: 'Kanto', blurb: 'Fourteen million people and everything they are afraid of. The Bureau\'s headquarters. Never quiet.', bg: 'street_night', x: 70, y: 48 },
  yokohama: { id: 'yokohama', name: 'Yokohama', region: 'Kanto', blurb: 'The great port: container yards, Chinatown lanterns, and something big in the bay.', bg: 'harbor', x: 67, y: 53 },
  nagoya: { id: 'nagoya', name: 'Nagoya', region: 'Chubu', blurb: 'Factories, car plants, a golden-fish castle, and wild mountains where hornets are the size of dogs.', bg: 'castle', x: 56, y: 54 },
  kyoto: { id: 'kyoto', name: 'Kyoto', region: 'Kansai', blurb: 'A thousand temples and a thousand years of grudges. The old spirits never left.', bg: 'torii', x: 48, y: 55 },
  osaka: { id: 'osaka', name: 'Osaka', region: 'Kansai', blurb: 'Neon, canals, street food, money and gangs. A city that never stops talking, or gambling.', bg: 'street_night', x: 45, y: 59 },
  fukuoka: { id: 'fukuoka', name: 'Fukuoka', region: 'Kyushu', blurb: 'Night stalls by the river, old coal mines, and volcanoes on the horizon.', bg: 'ramen', x: 18, y: 66 },
  naha: { id: 'naha', name: 'Naha', region: 'Okinawa', blurb: 'Warm seas, coral, typhoons, limestone caves, and stone lions on every roof.', bg: 'beach', x: 10, y: 92 },
};

export const CITY_IDS = Object.keys(CITIES) as CityId[];
export const cityOf = (s: GameState): CityId => (s.city as CityId) ?? 'tokyo';

/** Travel cost grows with distance on the map. */
export function travelCost(from: CityId, to: CityId): number {
  if (from === to) return 0;
  const a = CITIES[from];
  const b = CITIES[to];
  const dist = Math.hypot(a.x - b.x, a.y - b.y);
  return Math.round((800 + dist * 90) / 100) * 100;
}

export function canTravel(s: GameState, to: CityId): { ok: boolean; reason?: string } {
  if (cityOf(s) === to) return { ok: false, reason: 'req.here' };
  if (s.age < 16) return { ok: false, reason: 'req.age' };
  if (s.energy < 1) return { ok: false, reason: 'req.energy' };
  if (s.prisonUntil !== undefined && s.age < s.prisonUntil) return { ok: false, reason: 'req.prison' };
  if (s.money < travelCost(cityOf(s), to)) return { ok: false, reason: 'req.money' };
  return { ok: true };
}

export function canExplore(s: GameState): { ok: boolean; reason?: string } {
  if (s.age < 8) return { ok: false, reason: 'req.age' };
  if (s.energy < 1) return { ok: false, reason: 'req.energy' };
  if (s.prisonUntil !== undefined && s.age < s.prisonUntil) return { ok: false, reason: 'req.prison' };
  return { ok: true };
}

/** Where a new life begins: mostly the big cities. */
export const BIRTH_WEIGHTS: Record<CityId, number> = { tokyo: 30, yokohama: 10, osaka: 15, nagoya: 9, kyoto: 8, sapporo: 8, sendai: 7, fukuoka: 8, naha: 5 };
