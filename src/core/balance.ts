/**
 * Every tuning knob in one place. Change numbers here, then run `npm run simulate`
 * to see how average lifespan and score move.
 */
export const BALANCE = {
  baseLifespan: [68, 88] as const, // rolled at birth
  energy: { child: 2, teen: 3, adult: 3 },
  maxLog: 400,

  drift: {
    // yearly natural change per life stage
    child: { health: 1, smarts: 1.5, strength: 1.5, sanity: 1 },
    teen: { health: 0, smarts: 1, strength: 2, sanity: 0 },
    adult: { health: -0.6, smarts: 0, strength: -0.3, sanity: 0.3 },
    elder: { health: -3.0, smarts: -1, strength: -3, sanity: 0.3 },
  },
  elderAge: 60,

  actions: {
    study: { smarts: [2, 4], sanity: -1 },
    train: { strength: [3, 6], resolve: [1, 3], injuryChance: 0.06, injury: [5, 12] },
    rest: { health: [3, 7], sanity: [2, 5] },
    therapy: { cost: 1500, sanity: [8, 14] },
    drinkBlood: { blood: [30, 45], sanity: -3, health: [5, 10] },
    gamble: { stake: 1000, winChance: 0.45, payout: 2.1 },
  },

  combat: {
    strengthWeight: 0.55,
    resolveWeight: 0.35,
    hybridTransformPower: 45, // scaled by blood/100
    fiendBonus: 15,
    companionPower: 14, // scaled by bond/100
    eyePenalty: 0.12, // per missing eye, multiplicative
    armPenalty: 0.18,
    legPenalty: 0.1,
    devilPowerPerFear: 1.25,
    devilBasePower: 8,
    logisticScale: 14, // larger = more random fights
    winDamage: [5, 16] as const,
    lossDamagePerPower: 0.7,
    lossLimbChance: 0.3,
    bountyPerFear: 300,
    notorietyPerFear: 0.08,
    sanityCostPerFear: 0.06,
    hybridBloodUse: 20,
    hybridHealOnWin: 20,
    ambushFearScale: 0.5, // ambush devils are weaker than hunted ones
    ambushDamageScale: 0.72,
    fleeChance: 0.2, // non-hunters may escape an ambush they would lose
    sceneAdvantage: 5, // combat power per point of advantage earned in a hunt scene
  },

  contracts: {
    powerPerFear: 0.45,
    powerBase: 6,
    lifespanYearsPerFear: 0.25,
    memoriesPerFear: 0.4,
    sanityPerFear: 0.35,
    tithePerFear: 0.08,
    minAge: 16,
    overloadSanity: 2, // sanity lost per year per contract beyond 2
  },

  bondSanity: 1, // sanity per year per relationship with bond >= 60
  hybrid: { lifespanBonus: 20, bloodDecay: 18, starveDamage: 15, regrowCost: 40 },
  fiend: { bloodDecay: 22, starveDamage: 20, smartsCap: 55, extraYears: [15, 30] as const, reviveChance: 0.22 },

  events: { maxPerYear: 2, baseChance: 0.75 },
  /** Chance that any devil encounter is a canon devil (if one is still free). */
  canon: { chance: 0.14, biasBonus: 0.08, primalChance: 0.04 },
  offersPerYear: 1,
  targetsPerYear: 2,

  score: { perFear: 2, perYear: 10, perNotoriety: 5, moneyDivisor: 2000, perRank: 50 },
};
