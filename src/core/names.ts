import type { Rng } from './rng';
import type { Gender } from './types';

/** Japanese family and given names. Every character in the game draws from these lists. */
export const FAMILY_NAMES = [
  'Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato',
  'Yamada', 'Sasaki', 'Yamaguchi', 'Matsumoto', 'Inoue', 'Kimura', 'Hayashi', 'Shimizu', 'Mori', 'Abe',
  'Ikeda', 'Hashimoto', 'Ishikawa', 'Ogawa', 'Fujita', 'Okada', 'Goto', 'Hasegawa', 'Murakami', 'Kondo',
  'Ishii', 'Sakamoto', 'Endo', 'Aoki', 'Fujii', 'Nishimura', 'Fukuda', 'Ota', 'Miura', 'Takeuchi',
  'Nakano', 'Harada', 'Kudo', 'Kaneko', 'Wada', 'Ono', 'Tamura', 'Hirano', 'Kurosawa', 'Amano',
  'Hoshino', 'Kagami', 'Shiraishi', 'Minami', 'Tsukamoto', 'Kirishima', 'Asano', 'Morikawa', 'Takeda', 'Nagai',
] as const;

export const GIVEN_NAMES: Record<Gender, readonly string[]> = {
  f: [
    'Aiko', 'Akane', 'Ayaka', 'Chihiro', 'Emi', 'Hana', 'Haruka', 'Hikari', 'Hinata', 'Kaede',
    'Kana', 'Kaori', 'Mai', 'Mana', 'Megumi', 'Mei', 'Mio', 'Misaki', 'Nanami', 'Natsuki',
    'Rin', 'Saki', 'Sakura', 'Sayaka', 'Shiori', 'Sora', 'Yui', 'Yuna', 'Yuki', 'Kiyomi',
    'Tomoe', 'Noriko', 'Rika', 'Michiru', 'Ayame', 'Fuyumi', 'Hotaru', 'Kasumi', 'Mizuki', 'Suzume',
    'Asuka', 'Chika', 'Chiyo', 'Eri', 'Fumie', 'Haruna', 'Hitomi', 'Itsumi', 'Izumi', 'Junko',
    'Kanako', 'Kazumi', 'Keiko', 'Kotone', 'Kumiko', 'Maho', 'Mariko', 'Masami', 'Midori', 'Minori',
    'Momoka', 'Nao', 'Nozomi', 'Reina', 'Riko', 'Sachiko', 'Sanae', 'Satsuki', 'Setsuko', 'Shizuka',
    'Tamaki', 'Tsubaki', 'Umeko', 'Wakana', 'Yayoi', 'Yoko', 'Yoshiko', 'Yukari', 'Yumi', 'Yuzuki',
  ],
  m: [
    'Akira', 'Daichi', 'Haruto', 'Hayato', 'Hiroshi', 'Itsuki', 'Kaito', 'Kenji', 'Kenta', 'Kazuki',
    'Makoto', 'Minato', 'Naoki', 'Ren', 'Riku', 'Ryota', 'Shun', 'Sota', 'Takumi', 'Taichi',
    'Tatsuya', 'Yamato', 'Yuto', 'Yusuke', 'Ryo', 'Kotaro', 'Jun', 'Daisuke', 'Masaru', 'Isamu',
    'Genji', 'Hideo', 'Kyosuke', 'Noboru', 'Raiden', 'Seiji', 'Tetsuo', 'Toru', 'Yoshiro', 'Kohei',
    'Atsushi', 'Eiji', 'Fumio', 'Goro', 'Hajime', 'Haruki', 'Hikaru', 'Ichiro', 'Jiro', 'Kei',
    'Keisuke', 'Koji', 'Kunio', 'Manabu', 'Masato', 'Michio', 'Mitsuru', 'Nobu', 'Osamu', 'Ryuji',
    'Saburo', 'Satoshi', 'Shinji', 'Shiro', 'Shota', 'Sho', 'Takeshi', 'Tadashi', 'Takao', 'Teruo',
    'Tomoya', 'Tsubasa', 'Wataru', 'Yasuo', 'Yoichi', 'Yosuke', 'Yuji', 'Yukio', 'Zenji', 'Kiyoshi',
  ],
};

/** Names for small devil companions. */
export const PET_NAMES = ['Mochi', 'Kuro', 'Tama', 'Hachi', 'Pochi-maru', 'Dango', 'Kinako', 'Sumi', 'Azuki', 'Goma'] as const;

export interface Name {
  given: string;
  family: string;
}

export function rollGender(rng: Rng): Gender {
  return rng.chance(0.5) ? 'f' : 'm';
}

export function rollName(rng: Rng, gender: Gender, family?: string): Name {
  return { given: rng.pick(GIVEN_NAMES[gender]), family: family ?? rng.pick(FAMILY_NAMES) };
}

export const fullName = (n: { given: string; family: string }) => (n.family ? `${n.family} ${n.given}` : n.given);
