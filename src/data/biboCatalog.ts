import type {
  Bibo,
  BiboCardDef,
  BiboClass,
  BodyPart,
  CardActionType,
  MobKey,
} from '../types/bibo';

export const CLASSES: Record<
  BiboClass,
  { n: string; i: string; c: string; dk: string; g: number; s: [number, number, number, number] }
> = {
  plant: { n: 'Plant', i: '🌿', c: '#7BE0A4', dk: '#3FA66A', g: 0, s: [420, 29, 30, 36] },
  reptile: { n: 'Reptile', i: '🦎', c: '#B58CF0', dk: '#7b4fd1', g: 0, s: [390, 34, 33, 34] },
  aquatic: { n: 'Aquatic', i: '💧', c: '#3EC9E8', dk: '#2aa7c8', g: 1, s: [330, 52, 32, 30] },
  bird: { n: 'Bird', i: '🐦', c: '#FF9EC8', dk: '#ff5fa2', g: 1, s: [300, 56, 31, 38] },
  bug: { n: 'Bug', i: '🐞', c: '#FF7A7A', dk: '#e84d4d', g: 2, s: [360, 31, 28, 50] },
  beast: { n: 'Beast', i: '🐾', c: '#FFA630', dk: '#E8731A', g: 2, s: [340, 39, 33, 52] },
};

export const CLASS_KEYS: BiboClass[] = ['plant', 'reptile', 'aquatic', 'bird', 'bug', 'beast'];
export const BODY_PARTS: BodyPart[] = ['horn', 'mouth', 'back', 'tail', 'eyes', 'ears'];

export const PART_BONUS: Record<BiboClass, [number, number, number, number]> = {
  plant: [20, 0, 0, 2],
  reptile: [15, 2, 0, 0],
  aquatic: [10, 5, 0, 0],
  bird: [0, 5, 0, 2],
  bug: [10, 0, 0, 5],
  beast: [0, 2, 0, 5],
};

export const PART_NAMES: Record<BodyPart, string> = {
  horn: 'Horn',
  mouth: 'Mouth',
  back: 'Back',
  tail: 'Tail',
  eyes: 'Eyes',
  ears: 'Ears',
};

export const TYPE_NAMES: Record<CardActionType, string> = {
  melee: 'Melee',
  ranged: 'Ranged',
  support: 'Support',
};

export const TYPE_ICONS: Record<CardActionType, string> = {
  melee: '⚔',
  ranged: '🏹',
  support: '💚',
};

export const MAX_BREEDS = 7;
export const MAX_OWNED = 60;

export const BIBO_NAMES = [
  'Pip', 'Bubbles', 'Ember', 'Sprout', 'Mochi', 'Zippy',
  'Nibbles', 'Fluff', 'Splash', 'Blaze', 'Twig', 'Pebble',
  'Waddle', 'Sparky', 'Clover', 'Dusty', 'Pixel', 'Noodle',
];

export const EFFECTS: Record<string, [string, string, string]> = {
  chain: ['🔗', 'Chain', 'Deal 20% more damage when comboed with another card.'],
  chainS: ['🔗', 'Chain shield', 'Add 20% shield when comboed with another card.'],
  lifeplant: ['🥗', 'Plant eater', 'Heal this Bibo by the damage this card inflicts on a Plant target.'],
  drain: ['🩸', 'Life drain', 'Heal this Bibo by 50% of the damage this card inflicts.'],
  drainf: ['🩸', 'Full drain', 'Heal this Bibo by the damage this card inflicts.'],
  selfheal: ['💚', 'Heal', 'Heal this Bibo for 120 HP.'],
  healfront: ['💚', 'Heal front', 'Heal the frontline Bibo for 120 HP.'],
  regen: ['🌱', 'Regen+', 'Apply Regen+ to this Bibo for 2 rounds (heals 6% max HP each round).'],
  bshield: ['🔋', 'Shield break', 'Gain 1 energy if this Bibo’s shield breaks (once per round).'],
  vsfaster: ['🏃', 'Ambush', 'Deal 30% more damage if the target is faster.'],
  vsshield: ['🔨', 'Shield breaker', 'Deal 30% more damage to shielded targets.'],
  vspoison: ['☠️', 'Venom', 'Deal 10% more damage for each poisoned enemy.'],
  vsbug: ['🐞', 'Bug hunter', 'Deal 10% more damage for each opposing Bug.'],
  stun: ['💫', 'Stun', 'Apply Stun to the target when comboed with 2 more cards.'],
  sleep: ['💤', 'Sleep', 'Apply Sleep to the target. It skips its remaining cards this round.'],
  atkm: ['⬇️', 'Attack-', 'Apply Attack- to the target for 2 rounds (-20% damage).'],
  atkpteam: ['⬆️', 'Attack+ team', 'Apply Attack+ to your team for 2 rounds (+20% damage).'],
  jinx: ['🌀', 'Jinx', 'Apply Jinx to the target for 2 rounds (+25% damage taken).'],
  speedm: ['🐌', 'Speed-', 'Apply Speed- to the target for 2 rounds.'],
  speedp: ['💨', 'Speed+', 'Apply Speed+ to this Bibo for 2 rounds when comboed with another card.'],
  pen: ['🗡️', 'Penetrate', 'Ignore the target’s shield.'],
  penteam: ['🗡️', 'Penetrate team', 'Your team ignores enemy shields for 2 rounds.'],
  fastest: ['🎯', 'Fast target', 'Target the fastest enemy.'],
  lowhp: ['🎯', 'Weak target', 'Target the enemy with the lowest HP.'],
  hunt: ['🎯', 'Hunter', 'Target a {a} enemy if this Bibo’s HP is below 50%.'],
  twice: ['✌️', 'Double hit', 'Attack twice.'],
  killhit: ['💥', 'Overkill', 'If this card kills a Bibo, deal an additional hit with 50% damage to the next target.'],
  behind: ['↪️', 'Pierce', 'Deal 50% damage to the enemy behind the target, if there is one.'],
  solocrit: ['❌', 'Last crit', 'Guaranteed critical strike if this Bibo has no allies remaining.'],
  solotank: ['🛡️', 'Last shield', 'Increase shield by 50% if this is your only Bibo remaining.'],
  draw: ['🃏', 'Draw', 'Draw a card when attacking a stunned opponent.'],
  discard: ['🗑️', 'Discard', 'Discard 1 card from your opponent’s hand when comboed with another card.'],
  lowgain: ['🔋', 'Finisher energy', 'Generate 1 energy when the target’s HP is below 30%.'],
  nocrit: ['🔰', 'No crits', 'This Bibo can’t be critically struck this round.'],
  cgain: ['🔋', 'Combo energy', 'Gain 1 energy when comboed with another card.'],
  lgain: ['🔋', 'Energy', 'Gain 1 energy.'],
  egaqua: ['🔋', 'Aqua energy', 'Gain 1 energy if struck by an Aquatic card.'],
  csteal: ['🧲', 'Combo steal', 'Steal 1 energy from your opponent when comboed with another card.'],
  dishorn: ['🚫', 'Disable horn', 'Disable the target’s Horn cards next round.'],
  dismouth: ['🚫', 'Disable mouth', 'Disable the target’s Mouth cards next round.'],
  distail: ['🚫', 'Disable tail', 'Disable the target’s Tail cards next round.'],
  rrefl: ['🪞', 'Ranged reflect', 'Reflect 50% of ranged damage taken back at the attacker this round.'],
  mrefl: ['🪞', 'Melee reflect', 'Reflect 40% of melee damage taken back at the attacker this round.'],
  backdmg: ['💣', 'Back damage', 'Also hit every other enemy for 60% damage.'],
  poison: ['☠️', 'Poison', 'Apply Poison: lose 6% max HP each round for 3 rounds.'],
  tank: ['🛡️', 'Tank shield', 'This card’s shield is 60% bigger.'],
};

type RawCardTuple = [string, CardActionType, number, number, number, string, string, number];

const CATN: Record<BiboClass, string> = {
  plant: 'Bamboo Shoot,Cactus,Strawberry Shortcake,Beech,Rose Bud,Leaf Bug|Serious,Zigzag,Herbivore,Silence Whisper|Turnip,Shiitake,Bidens,Watering Can,Mint,Pumpkin|Carrot,Cattail,Hatsune,Yam,Potato Leaf,Hot Butt',
  bird: 'Eggshell,Cuckoo,Trump,Kestrel,Wing Horn,Feather Spear|Doubletalk,Peace Maker,Hungry Bird,Little Owl|Balloon,Cupid,Raven,Pigeon Post,Kingfisher,Tri Feather|Post Fight,Feather Fan,Cloud,Grandma Fan,Gull,Swallow',
  reptile: 'Bumpy,Unko,Scaly Spear,Scaly Spoon,Arco,Cerastes|Razor Bite,Tiny Turtle,Kotaro,Toothless Bite|Snake Jar,Gila,Grass Snake,Indian Star,Red Ear,Croc Back|Wall Gecko,Iguana,Nile Crocodile,Tiny Dino,Hasagi,Snake Tail',
  aquatic: 'Teal Shell,Clam Shell,Babylonia,Anemone,Oranda,Long Snout|Risky Fish,Lam,Piranha,Catfish|Goldfish,Hermit,Blue Moon,Sponge,Shoal Star,Anemone|Koi,Tadpole,Nimo,Ranchu,Navaga,Shrimp',
  bug: 'Antenna,Parasite,Caterpillar,Pliers,Beetle Horn,Lagoon|Mosquito,Pincer,Cute Bunny,Square Teeth|Sandal,Snail Shell,Garish Worm,Buzzing Wings,Scarab,Spiky Wing|Gravel Ant,Pupae,Thorny Caterpillar,Ant,Fish Snack,Twin Tail',
  beast: 'Pocky,Imp,Merry,Little Branch,Dual Blade,Arco|Nut Cracker,Goda,Axie Kiss,Confident|Ronin,Hero,Jaguar,Risky Beast,Timber,Furball|Gerbil,Cottontail,Rice,Hare,Shiba,Fox Tail',
};

const CATN2: Record<BiboClass, string> = {
  plant: 'Blossom,Papi,Cucumber Slice,Little Peas|Leafy,Tiny Ear,Pointy,Round Hat',
  reptile: 'Sleepless,Gecko,Nerdy,Calm|Frill,Spiral,Tiny Dino,Snake Ear',
  aquatic: 'Chubby,Bubble,Goldfish,Clear|Teal Fin,Sea Shell,Nimo,Ripple',
  bird: 'Owl,Bookworm,Lucky,Sunny|Feather Tuft,Owl Ear,Cloud,Wing Ear',
  bug: 'Compound,Scarab,Bug Eye,Gem|Antenna Ear,Beetle,Buzz,Dot',
  beast: 'Zeal,Gero,Kitty,Fierce|Puppy,Pointy Nimo,Round Ear,Bunny',
};

const POOL: Record<BodyPart, [CardActionType, number, number, number, string][]> = {
  horn: [
    ['melee', 1, 100, 35, ''], ['ranged', 1, 90, 30, 'pen'], ['melee', 2, 160, 30, ''],
    ['melee', 1, 110, 30, 'vsshield'], ['ranged', 1, 95, 25, 'atkm'], ['melee', 1, 95, 50, 'vsfaster'],
    ['melee', 0, 40, 20, ''], ['ranged', 0, 40, 10, ''], ['melee', 1, 100, 30, 'drain'],
    ['ranged', 1, 110, 15, 'lowhp'], ['melee', 1, 60, 80, 'chain'], ['melee', 1, 120, 15, 'speedm'],
  ],
  mouth: [
    ['melee', 0, 45, 15, ''], ['melee', 1, 100, 30, ''], ['melee', 1, 85, 35, 'drain'],
    ['melee', 2, 170, 20, ''], ['melee', 1, 85, 30, 'poison'], ['melee', 1, 70, 40, 'csteal'],
    ['melee', 1, 90, 30, 'dismouth'], ['melee', 1, 80, 60, 'chain'], ['melee', 1, 60, 70, 'bshield'],
    ['melee', 1, 95, 25, 'vsfaster'], ['ranged', 1, 90, 30, 'jinx'], ['support', 1, 0, 50, 'selfheal'],
  ],
  back: [
    ['ranged', 1, 90, 30, ''], ['ranged', 2, 150, 20, ''], ['ranged', 1, 80, 30, 'poison'],
    ['ranged', 1, 105, 15, 'vsfaster'], ['ranged', 1, 85, 35, 'backdmg'], ['support', 1, 0, 90, ''],
    ['support', 2, 0, 160, 'tank'], ['support', 1, 0, 50, 'selfheal'], ['support', 0, 0, 30, 'lgain'],
    ['support', 1, 0, 70, 'nocrit'], ['ranged', 0, 40, 10, 'twice'], ['support', 1, 0, 60, 'regen'],
  ],
  tail: [
    ['melee', 0, 40, 20, ''], ['melee', 1, 95, 40, ''], ['melee', 2, 165, 25, ''],
    ['melee', 1, 80, 50, 'speedp'], ['melee', 1, 85, 30, 'distail'], ['melee', 1, 70, 60, 'mrefl'],
    ['melee', 0, 50, 15, 'cgain'], ['melee', 1, 90, 30, 'poison'], ['melee', 1, 60, 75, 'bshield'],
    ['melee', 1, 105, 20, 'vsshield'], ['ranged', 1, 80, 35, 'atkm'], ['melee', 1, 100, 30, 'drain'],
  ],
  eyes: [
    ['support', 0, 0, 35, 'regen'], ['ranged', 1, 75, 45, 'atkm'], ['support', 1, 0, 45, 'selfheal'],
    ['ranged', 1, 45, 20, 'twice'], ['ranged', 1, 80, 45, 'nocrit'], ['ranged', 0, 30, 20, 'speedm'],
    ['ranged', 1, 85, 35, 'vsshield'], ['support', 1, 0, 90, 'rrefl'], ['melee', 1, 85, 35, 'speedp'],
    ['ranged', 0, 35, 15, 'chain'], ['ranged', 1, 90, 25, 'fastest'], ['ranged', 1, 95, 25, 'pen'],
  ],
  ears: [
    ['support', 0, 0, 40, 'nocrit'], ['melee', 0, 25, 25, 'cgain'], ['melee', 1, 80, 45, 'mrefl'],
    ['support', 1, 0, 95, 'bshield'], ['ranged', 1, 75, 45, 'atkm'], ['ranged', 1, 80, 40, 'jinx'],
    ['melee', 1, 90, 35, 'vsfaster'], ['ranged', 1, 75, 35, 'poison'], ['melee', 1, 85, 35, 'vsshield'],
    ['support', 1, 0, 90, 'tank'], ['support', 0, 20, 20, 'cgain'], ['ranged', 1, 75, 30, 'backdmg'],
  ],
};

const SUF: Record<BodyPart, string[]> = {
  horn: ['Stab', 'Gore', 'Jab', 'Charge', 'Ram', 'Skewer'],
  mouth: ['Bite', 'Chomp', 'Nip', 'Crunch'],
  back: ['Shot', 'Barrage', 'Aura', 'Burst', 'Spray', 'Guard'],
  tail: ['Slap', 'Whip', 'Swipe', 'Lash', 'Sweep', 'Smash'],
  eyes: ['Gaze', 'Glare', 'Stare', 'Wink'],
  ears: ['Echo', 'Hum', 'Chime', 'Wave'],
};

function buildPartNames(): Record<BiboClass, Record<BodyPart, string[]>> {
  const names = {} as Record<BiboClass, Record<BodyPart, string[]>>;
  const combatParts: BodyPart[] = ['horn', 'mouth', 'back', 'tail'];
  CLASS_KEYS.forEach((cl) => {
    names[cl] = {} as Record<BodyPart, string[]>;
    const L = CATN[cl].split('|');
    combatParts.forEach((p, pi) => {
      names[cl][p] = L[pi].split(',');
    });
    const L2 = CATN2[cl].split('|');
    names[cl].eyes = L2[0].split(',');
    names[cl].ears = L2[1].split(',');
  });
  return names;
}

export const PART_CATALOG = buildPartNames();

export function getBiboPartName(cl: BiboClass, part: BodyPart, variantIdx = 0): string {
  const list = PART_CATALOG[cl][part];
  return list[((variantIdx | 0) % list.length + list.length) % list.length];
}

function buildCatalog(): Record<BiboClass, Record<BodyPart, RawCardTuple[]>> {
  const cat = {} as Record<BiboClass, Record<BodyPart, RawCardTuple[]>>;

  // Axie Infinity full 6-part body card roster: 6 Horn, 4 Mouth, 6 Back, 6 Tail, 4 Eyes, 4 Ears = 30 cards/class (180 total)
  CLASS_KEYS.forEach((cl, ci) => {
    cat[cl] = { horn: [], mouth: [], back: [], tail: [], eyes: [], ears: [] };
    BODY_PARTS.forEach((p) => {
      PART_CATALOG[cl][p].forEach((pn, i) => {
        const a = POOL[p][(ci * 5 + i * 2) % POOL[p].length];
        cat[cl][p].push([
          `${pn} ${SUF[p][i % SUF[p].length]}`,
          a[0], a[1], a[2], a[3], a[4], pn, 1,
        ]);
      });
    });
  });

  // Iconic Axie Infinity Classic cards mapped 1-to-1 to their combat body parts
  const overrides: [BiboClass, BodyPart, number, string, CardActionType, number, number, number, string][] = [
    // Plant (6 Horn, 4 Mouth, 6 Back, 6 Tail)
    ['plant', 'horn', 0, 'Bamboo Clan', 'melee', 1, 80, 70, 'chain'],
    ['plant', 'horn', 1, 'Prickly Trap', 'melee', 1, 115, 20, 'vsfaster'],
    ['plant', 'horn', 2, 'Sweet Party', 'support', 2, 0, 0, 'healfront'],
    ['plant', 'horn', 3, 'Wooden Stab', 'melee', 1, 105, 40, 'vsshield'],
    ['plant', 'horn', 4, 'Healing Aroma', 'support', 1, 0, 50, 'selfheal'],
    ['plant', 'horn', 5, 'Disguise', 'support', 0, 20, 20, 'cgain'],
    ['plant', 'mouth', 0, 'Vegetal Bite', 'melee', 1, 30, 30, 'csteal'],
    ['plant', 'mouth', 1, 'Drain Bite', 'melee', 1, 60, 60, 'drainf'],
    ['plant', 'mouth', 2, 'Vegan Diet', 'melee', 1, 75, 75, 'lifeplant'],
    ['plant', 'mouth', 3, 'Forest Spirit', 'support', 1, 0, 40, 'healfront'],
    ['plant', 'back', 0, 'Smelly Turnip', 'ranged', 1, 60, 80, 'fastest'],
    ['plant', 'back', 1, 'Shroom\'s Grace', 'support', 1, 0, 40, 'selfheal'],
    ['plant', 'back', 2, 'Cleanse Scent', 'support', 0, 0, 50, 'regen'],
    ['plant', 'back', 3, 'Aqua Stock', 'support', 1, 45, 80, 'egaqua'],
    ['plant', 'back', 4, 'Refresh', 'support', 0, 0, 50, 'nocrit'],
    ['plant', 'back', 5, 'October Treat', 'support', 1, 0, 115, 'draw'],
    ['plant', 'tail', 0, 'Carrot Hammer', 'melee', 1, 70, 40, 'bshield'],
    ['plant', 'tail', 1, 'Cattail Slap', 'melee', 0, 20, 30, 'draw'],
    ['plant', 'tail', 2, 'Leek Leak', 'ranged', 1, 60, 80, 'dismouth'],
    ['plant', 'tail', 3, 'Gas Unleash', 'ranged', 1, 30, 20, 'poison'],
    ['plant', 'tail', 4, 'Aqua Deflect', 'melee', 1, 70, 80, 'egaqua'],
    ['plant', 'tail', 5, 'Spicy Surprise', 'melee', 1, 90, 50, 'dismouth'],

    // Bird (6 Horn, 4 Mouth, 6 Back, 6 Tail)
    ['bird', 'horn', 0, 'Eggbomb', 'ranged', 1, 120, 10, 'regen'],
    ['bird', 'horn', 1, 'Cockadoodledoo', 'ranged', 0, 0, 20, 'atkpteam'],
    ['bird', 'horn', 2, 'Air Force One', 'melee', 1, 125, 30, 'vsfaster'],
    ['bird', 'horn', 3, 'Headshot', 'ranged', 1, 135, 0, 'dishorn'],
    ['bird', 'horn', 4, 'Smart Shot', 'ranged', 0, 50, 10, 'fastest'],
    ['bird', 'horn', 5, 'Feather Lunge', 'melee', 1, 120, 30, 'vsshield'],
    ['bird', 'mouth', 0, 'Soothing Song', 'ranged', 1, 60, 0, 'pen,sleep'],
    ['bird', 'mouth', 1, 'Peace Treaty', 'melee', 1, 120, 25, 'atkm'],
    ['bird', 'mouth', 2, 'Insectivore', 'melee', 1, 130, 20, 'hunt:bug'],
    ['bird', 'mouth', 3, 'Dark Swoop', 'melee', 1, 30, 0, 'fastest'],
    ['bird', 'back', 0, 'Balloon Pop', 'ranged', 0, 40, 0, 'sleep'],
    ['bird', 'back', 1, 'Heart Break', 'ranged', 1, 120, 30, 'speedm'],
    ['bird', 'back', 2, 'Ill-omened', 'ranged', 1, 120, 30, 'jinx'],
    ['bird', 'back', 3, 'Blackmail', 'ranged', 1, 120, 30, 'atkm'],
    ['bird', 'back', 4, 'Patient Hunter', 'melee', 1, 130, 10, 'hunt:aquatic'],
    ['bird', 'back', 5, 'Triple Threat', 'ranged', 0, 40, 10, 'twice'],
    ['bird', 'tail', 0, 'All-out Shot', 'ranged', 0, 110, 0, 'solocrit'],
    ['bird', 'tail', 1, 'Sunder Armor', 'melee', 1, 40, 90, 'vsshield'],
    ['bird', 'tail', 2, 'Puffy Smacks', 'melee', 1, 100, 50, 'lowhp'],
    ['bird', 'tail', 3, 'Cloudy Surge', 'ranged', 1, 110, 30, 'chain'],
    ['bird', 'tail', 4, 'Risky Feather', 'ranged', 1, 140, 10, 'jinx'],
    ['bird', 'tail', 5, 'Early Bird', 'ranged', 1, 110, 20, 'vsfaster'],

    // Reptile (6 Horn, 4 Mouth, 6 Back, 6 Tail)
    ['reptile', 'horn', 0, 'Overgrow Keratin', 'melee', 1, 90, 30, 'regen'],
    ['reptile', 'horn', 1, 'Poo Fling', 'ranged', 1, 40, 90, 'poison'],
    ['reptile', 'horn', 2, 'Scaly Lunge', 'melee', 1, 110, 50, 'chain'],
    ['reptile', 'horn', 3, 'Terror Chomp', 'melee', 1, 80, 60, 'atkm'],
    ['reptile', 'horn', 4, 'Vine Dagger', 'melee', 0, 20, 30, 'chainS'],
    ['reptile', 'horn', 5, 'Surprise Invasion', 'melee', 1, 90, 60, 'vsfaster'],
    ['reptile', 'mouth', 0, 'Why So Serious', 'melee', 1, 90, 35, 'drain'],
    ['reptile', 'mouth', 1, 'Chomp', 'melee', 1, 75, 50, 'stun'],
    ['reptile', 'mouth', 2, 'Kotaro Bite', 'melee', 1, 85, 30, 'lowgain'],
    ['reptile', 'mouth', 3, 'Sneaky Raid', 'melee', 1, 20, 40, 'fastest'],
    ['reptile', 'back', 0, 'Jar Barrage', 'ranged', 1, 90, 20, 'poison'],
    ['reptile', 'back', 1, 'Neuro Toxin', 'ranged', 1, 110, 50, 'atkm'],
    ['reptile', 'back', 2, 'Venom Spray', 'ranged', 1, 100, 30, 'vspoison'],
    ['reptile', 'back', 3, 'Bulkwark', 'melee', 1, 20, 80, 'rrefl'],
    ['reptile', 'back', 4, 'Slippery Shield', 'melee', 1, 10, 145, 'solotank'],
    ['reptile', 'back', 5, 'Spike Throw', 'ranged', 1, 80, 50, 'lowhp'],
    ['reptile', 'tail', 0, 'Critical Escape', 'melee', 1, 90, 30, 'nocrit'],
    ['reptile', 'tail', 1, 'Scale Dart', 'ranged', 1, 90, 60, 'draw'],
    ['reptile', 'tail', 2, 'Nile Strike', 'melee', 1, 100, 60, 'speedm'],
    ['reptile', 'tail', 3, 'Tiny Catapult', 'ranged', 1, 60, 40, 'mrefl'],
    ['reptile', 'tail', 4, 'Disarm', 'melee', 1, 105, 40, 'speedm'],
    ['reptile', 'tail', 5, 'Wall Gecko', 'melee', 1, 90, 40, 'distail'],

    // Aquatic (6 Horn, 4 Mouth, 6 Back, 6 Tail)
    ['aquatic', 'horn', 0, 'Shell Jab', 'melee', 1, 100, 50, 'vsshield'],
    ['aquatic', 'horn', 1, 'Clam Slash', 'melee', 1, 110, 40, 'vsfaster'],
    ['aquatic', 'horn', 2, 'Shelly', 'melee', 1, 100, 50, 'vsshield'],
    ['aquatic', 'horn', 3, 'Aquaponics', 'melee', 1, 80, 35, 'selfheal'],
    ['aquatic', 'horn', 4, 'Star Shuriken', 'ranged', 1, 115, 20, 'killhit'],
    ['aquatic', 'horn', 5, 'Shipwreck', 'melee', 1, 110, 30, 'pen'],
    ['aquatic', 'mouth', 0, 'Fish Hook', 'melee', 1, 105, 30, 'atkpteam'],
    ['aquatic', 'mouth', 1, 'Angry Lam', 'melee', 1, 110, 40, 'solocrit'],
    ['aquatic', 'mouth', 2, 'Crimson Water', 'melee', 1, 120, 30, 'lowhp'],
    ['aquatic', 'mouth', 3, 'Swallow', 'melee', 1, 80, 30, 'drain'],
    ['aquatic', 'back', 0, 'Swift Escape', 'melee', 1, 105, 20, 'speedp'],
    ['aquatic', 'back', 1, 'Hermit Shell', 'support', 1, 0, 115, 'nocrit'],
    ['aquatic', 'back', 2, 'Scale Dart', 'ranged', 1, 110, 30, 'draw'],
    ['aquatic', 'back', 3, 'Hero\'s Bane', 'melee', 1, 110, 30, 'solotank'],
    ['aquatic', 'back', 4, 'Star Shuriken', 'ranged', 1, 115, 10, 'killhit'],
    ['aquatic', 'back', 5, 'Aqua Vitality', 'melee', 1, 80, 35, 'selfheal'],
    ['aquatic', 'tail', 0, 'Upstream Swim', 'melee', 1, 105, 30, 'speedp'],
    ['aquatic', 'tail', 1, 'Black Bubble', 'ranged', 1, 110, 40, 'jinx'],
    ['aquatic', 'tail', 2, 'Tail Slap', 'melee', 0, 30, 0, 'cgain'],
    ['aquatic', 'tail', 3, 'Spinal Tap', 'melee', 1, 100, 30, 'lowhp'],
    ['aquatic', 'tail', 4, 'Flanking Smack', 'melee', 1, 100, 40, 'chain'],
    ['aquatic', 'tail', 5, 'Chitin Jump', 'melee', 1, 30, 30, 'behind'],

    // Bug (6 Horn, 4 Mouth, 6 Back, 6 Tail)
    ['bug', 'horn', 0, 'Bug Signal', 'ranged', 1, 80, 60, 'csteal'],
    ['bug', 'horn', 1, 'Third Glance', 'ranged', 1, 80, 50, 'discard'],
    ['bug', 'horn', 2, 'Grub Surprise', 'melee', 1, 100, 50, 'vsshield'],
    ['bug', 'horn', 3, 'Dull Grip', 'melee', 1, 110, 30, 'vsshield'],
    ['bug', 'horn', 4, 'Disguise', 'melee', 0, 20, 20, 'cgain'],
    ['bug', 'horn', 5, 'Mystic Rush', 'melee', 0, 40, 0, 'speedm'],
    ['bug', 'mouth', 0, 'Blood Taste', 'melee', 1, 80, 40, 'drainf'],
    ['bug', 'mouth', 1, 'Sunder Claw', 'melee', 1, 20, 0, 'discard'],
    ['bug', 'mouth', 2, 'Terror Chomp', 'melee', 1, 100, 35, 'stun'],
    ['bug', 'mouth', 3, 'Mite Bite', 'melee', 0, 30, 0, 'twice'],
    ['bug', 'back', 0, 'Bug Splat', 'melee', 1, 110, 50, 'vsbug'],
    ['bug', 'back', 1, 'Sticky Goo', 'support', 1, 40, 60, 'stun'],
    ['bug', 'back', 2, 'Barb Strike', 'ranged', 1, 90, 50, 'poison'],
    ['bug', 'back', 3, 'Bug Noise', 'ranged', 1, 100, 40, 'atkm'],
    ['bug', 'back', 4, 'Scarab Curse', 'ranged', 1, 105, 40, 'nocrit'],
    ['bug', 'back', 5, 'Anesthetic Bait', 'melee', 1, 60, 80, 'stun'],
    ['bug', 'tail', 0, 'Numb', 'ranged', 1, 30, 40, 'dishorn'],
    ['bug', 'tail', 1, 'Grub Explode', 'melee', 1, 70, 50, 'backdmg'],
    ['bug', 'tail', 2, 'Allergic Reaction', 'melee', 1, 105, 30, 'vspoison'],
    ['bug', 'tail', 3, 'Chemical Warfare', 'ranged', 1, 80, 60, 'poison'],
    ['bug', 'tail', 4, 'Anesthetic Bait', 'melee', 1, 60, 90, 'stun'],
    ['bug', 'tail', 5, 'Twin Needle', 'ranged', 0, 40, 0, 'twice'],

    // Beast (6 Horn, 4 Mouth, 6 Back, 6 Tail)
    ['beast', 'horn', 0, 'Sugar Rush', 'melee', 1, 120, 20, 'vsbug'],
    ['beast', 'horn', 1, 'Ivory Stab', 'melee', 1, 80, 30, 'cgain'],
    ['beast', 'horn', 2, 'Merry Legion', 'melee', 1, 75, 85, 'chainS'],
    ['beast', 'horn', 3, 'Branch Charge', 'melee', 1, 120, 30, 'solocrit'],
    ['beast', 'horn', 4, 'Sinister Strike', 'melee', 1, 130, 20, 'solocrit'],
    ['beast', 'horn', 5, 'Acrobatic', 'melee', 1, 100, 50, 'speedp'],
    ['beast', 'mouth', 0, 'Nut Crack', 'melee', 1, 105, 30, 'chain'],
    ['beast', 'mouth', 1, 'Piercing Sound', 'ranged', 1, 90, 40, 'csteal'],
    ['beast', 'mouth', 2, 'Revenge Arrow', 'ranged', 1, 100, 30, 'solocrit'],
    ['beast', 'mouth', 3, 'Self Rally', 'support', 0, 0, 30, 'atkpteam'],
    ['beast', 'back', 0, 'Single Combat', 'melee', 1, 80, 0, 'solocrit'],
    ['beast', 'back', 1, 'Heroic Reward', 'melee', 0, 60, 0, 'draw'],
    ['beast', 'back', 2, 'Nitro Leap', 'melee', 1, 120, 35, 'vsfaster'],
    ['beast', 'back', 3, 'Luna Absorb', 'melee', 0, 0, 0, 'lgain'],
    ['beast', 'back', 4, 'Woodman Power', 'melee', 1, 50, 100, 'bshield'],
    ['beast', 'back', 5, 'Juggling Balls', 'ranged', 1, 40, 30, 'twice'],
    ['beast', 'tail', 0, 'Gerbil Jump', 'melee', 1, 40, 20, 'behind'],
    ['beast', 'tail', 1, 'Luna Absorb', 'support', 0, 0, 0, 'lgain'],
    ['beast', 'tail', 2, 'Night Steal', 'melee', 1, 80, 10, 'csteal'],
    ['beast', 'tail', 3, 'Hare Dagger', 'ranged', 1, 120, 30, 'draw'],
    ['beast', 'tail', 4, 'Rampant Howl', 'melee', 1, 120, 30, 'atkpteam'],
    ['beast', 'tail', 5, 'Nut Throw', 'ranged', 1, 105, 30, 'chain'],

    // Eyes & Ears (4 Eyes + 4 Ears per class = 48 balanced utility/finesse cards)
    ['plant', 'eyes', 0, 'Blossom Gaze', 'support', 0, 0, 35, 'regen'],
    ['plant', 'eyes', 1, 'Papi Bloom', 'ranged', 1, 75, 45, 'atkm'],
    ['plant', 'eyes', 2, 'Cucumber Cool', 'support', 1, 0, 45, 'selfheal'],
    ['plant', 'eyes', 3, 'Pea Burst', 'ranged', 1, 45, 20, 'twice'],
    ['plant', 'ears', 0, 'Leafy Breeze', 'support', 0, 0, 40, 'nocrit'],
    ['plant', 'ears', 1, 'Tiny Sprout', 'melee', 0, 25, 25, 'cgain'],
    ['plant', 'ears', 2, 'Pointy Thorn', 'melee', 1, 80, 45, 'mrefl'],
    ['plant', 'ears', 3, 'Shroom Canopy', 'support', 1, 0, 95, 'bshield'],

    ['reptile', 'eyes', 0, 'Vigilant Eye', 'ranged', 1, 80, 45, 'nocrit'],
    ['reptile', 'eyes', 1, 'Gecko Blink', 'ranged', 0, 30, 20, 'speedm'],
    ['reptile', 'eyes', 2, 'Tactical Scan', 'ranged', 1, 85, 35, 'vsshield'],
    ['reptile', 'eyes', 3, 'Calm Focus', 'support', 1, 0, 90, 'rrefl'],
    ['reptile', 'ears', 0, 'Frill Flare', 'ranged', 1, 75, 45, 'atkm'],
    ['reptile', 'ears', 1, 'Spiral Echo', 'ranged', 1, 80, 40, 'jinx'],
    ['reptile', 'ears', 2, 'Dino Roar', 'melee', 1, 90, 35, 'vsfaster'],
    ['reptile', 'ears', 3, 'Viper Hiss', 'ranged', 1, 75, 35, 'poison'],

    ['aquatic', 'eyes', 0, 'Chubby Splash', 'melee', 1, 85, 35, 'speedp'],
    ['aquatic', 'eyes', 1, 'Bubble Shot', 'ranged', 0, 35, 15, 'chain'],
    ['aquatic', 'eyes', 2, 'Goldfish Gleam', 'ranged', 1, 90, 25, 'fastest'],
    ['aquatic', 'eyes', 3, 'Clear Vision', 'ranged', 1, 95, 25, 'pen'],
    ['aquatic', 'ears', 0, 'Teal Fin Dash', 'melee', 1, 85, 35, 'vsshield'],
    ['aquatic', 'ears', 1, 'Shell Guard', 'support', 1, 0, 90, 'tank'],
    ['aquatic', 'ears', 2, 'Nimo Wave', 'support', 0, 20, 20, 'cgain'],
    ['aquatic', 'ears', 3, 'Ripple Pulse', 'ranged', 1, 75, 30, 'backdmg'],

    ['bird', 'eyes', 0, 'Owl Lock', 'ranged', 1, 95, 15, 'fastest'],
    ['bird', 'eyes', 1, 'Scholar Glint', 'ranged', 0, 35, 10, 'jinx'],
    ['bird', 'eyes', 2, 'Lucky Blink', 'ranged', 1, 90, 20, 'lowhp'],
    ['bird', 'eyes', 3, 'Sunny Flare', 'ranged', 1, 85, 25, 'atkm'],
    ['bird', 'ears', 0, 'Tuft Gust', 'ranged', 0, 30, 15, 'speedp'],
    ['bird', 'ears', 1, 'Silent Wing', 'melee', 1, 95, 20, 'vsfaster'],
    ['bird', 'ears', 2, 'Cloud Drift', 'support', 0, 0, 35, 'nocrit'],
    ['bird', 'ears', 3, 'Sky Song', 'support', 0, 15, 20, 'atkpteam'],

    ['bug', 'eyes', 0, 'Compound Sight', 'ranged', 1, 75, 45, 'discard'],
    ['bug', 'eyes', 1, 'Scarab Glare', 'ranged', 1, 80, 40, 'nocrit'],
    ['bug', 'eyes', 2, 'Swarm Eye', 'ranged', 1, 85, 30, 'vsbug'],
    ['bug', 'eyes', 3, 'Gem Prism', 'support', 1, 0, 85, 'bshield'],
    ['bug', 'ears', 0, 'Signal Pulse', 'ranged', 1, 70, 40, 'csteal'],
    ['bug', 'ears', 1, 'Beetle Buzz', 'melee', 1, 85, 45, 'vsshield'],
    ['bug', 'ears', 2, 'Toxic Hum', 'ranged', 1, 75, 35, 'poison'],
    ['bug', 'ears', 3, 'Micro Sting', 'melee', 0, 35, 15, 'vspoison'],

    ['beast', 'eyes', 0, 'Zeal Spark', 'melee', 1, 95, 25, 'chain'],
    ['beast', 'eyes', 1, 'Gero Pounce', 'melee', 1, 90, 30, 'vsfaster'],
    ['beast', 'eyes', 2, 'Kitty Charm', 'melee', 0, 35, 15, 'lowgain'],
    ['beast', 'eyes', 3, 'Fierce Glare', 'melee', 1, 100, 15, 'solocrit'],
    ['beast', 'ears', 0, 'Puppy Howl', 'support', 0, 15, 25, 'atkpteam'],
    ['beast', 'ears', 1, 'Feral Leap', 'melee', 1, 90, 30, 'speedp'],
    ['beast', 'ears', 2, 'Bear Guard', 'melee', 1, 70, 55, 'bshield'],
    ['beast', 'ears', 3, 'Bunny Hop', 'melee', 0, 40, 15, 'cgain'],
  ];

  overrides.forEach((r) => {
    const s = cat[r[0]][r[1]];
    const i = r[2];
    if (s[i]) {
      s[i] = [r[3], r[4], r[5], r[6], r[7], r[8], s[i][6], 1];
    }
  });

  return cat;
}

export const CARD_CATALOG = buildCatalog();

export function getAllCards(): BiboCardDef[] {
  const list: BiboCardDef[] = [];
  CLASS_KEYS.forEach((cl) => {
    BODY_PARTS.forEach((part) => {
      CARD_CATALOG[cl][part].forEach((e) => {
        list.push({
          nm: e[0],
          type: e[1],
          cost: e[2],
          atk: e[3],
          def: e[4],
          fx: e[5] || '',
          pn: e[6],
          lv: e[7],
          cc: cl,
          part,
        });
      });
    });
  });
  return list;
}

export function getAllBodyParts(): { cc: BiboClass; part: BodyPart; name: string; hasCard: boolean }[] {
  const list: { cc: BiboClass; part: BodyPart; name: string; hasCard: boolean }[] = [];
  CLASS_KEYS.forEach((cl) => {
    BODY_PARTS.forEach((part) => {
      PART_CATALOG[cl][part].forEach((name) => {
        list.push({ cc: cl, part, name, hasCard: true });
      });
    });
  });
  return list;
}

export const MOBS: Record<
  MobKey,
  {
    n: string;
    e: BiboClass;
    hp: number;
    spd: number;
    skl: number;
    mor: number;
    c: string;
    cards: [string, CardActionType, number, number, number, string, BodyPart][];
  }
> = {
  slime: {
    n: 'Slime', e: 'aquatic', hp: 300, spd: 30, skl: 28, mor: 30, c: '#6FD97A',
    cards: [
      ['Gooey Slam', 'melee', 1, 85, 30, '', 'mouth'],
      ['Goo Shield', 'support', 1, 0, 90, '', 'back'],
      ['Acid Spit', 'ranged', 1, 70, 20, 'poison', 'back'],
    ],
  },
  mushroom: {
    n: 'Shroomy', e: 'plant', hp: 340, spd: 26, skl: 30, mor: 30, c: '#e0605a',
    cards: [
      ['Cap Bash', 'melee', 1, 90, 40, '', 'horn'],
      ['Spore Cloud', 'ranged', 1, 70, 20, 'sleep', 'back'],
      ['Mend Spores', 'support', 1, 0, 40, 'selfheal', 'back'],
    ],
  },
  bat: {
    n: 'Cave Bat', e: 'bird', hp: 260, spd: 58, skl: 31, mor: 42, c: '#7a6cc4',
    cards: [
      ['Vamp Bite', 'melee', 1, 85, 10, 'drain', 'mouth'],
      ['Screech', 'ranged', 0, 35, 0, 'atkm', 'back'],
      ['Swoop', 'melee', 1, 75, 20, 'fastest', 'horn'],
    ],
  },
  goblin: {
    n: 'Goblin', e: 'reptile', hp: 380, spd: 40, skl: 33, mor: 40, c: '#7bbf4a',
    cards: [
      ['Rusty Stab', 'melee', 1, 105, 20, '', 'horn'],
      ['Cheap Shot', 'melee', 0, 45, 10, 'vsshield', 'tail'],
      ['Loot Dash', 'melee', 1, 80, 30, 'speedp', 'tail'],
    ],
  },
  wolf: {
    n: 'Dire Wolf', e: 'beast', hp: 400, spd: 52, skl: 34, mor: 52, c: '#9a9aa8',
    cards: [
      ['Savage Bite', 'melee', 1, 100, 20, 'drain', 'mouth'],
      ['Howl', 'support', 0, 0, 30, 'atkpteam', 'back'],
      ['Pounce', 'melee', 1, 95, 25, 'vsfaster', 'tail'],
    ],
  },
  skeleton: {
    n: 'Skeleton', e: 'bug', hp: 360, spd: 34, skl: 30, mor: 36, c: '#e8e2d0',
    cards: [
      ['Bone Slash', 'melee', 1, 95, 30, '', 'horn'],
      ['Bone Throw', 'ranged', 1, 85, 20, 'pen', 'back'],
      ['Rattle Guard', 'support', 1, 0, 110, 'tank', 'back'],
    ],
  },
  golem: {
    n: 'Stone Golem', e: 'beast', hp: 620, spd: 20, skl: 28, mor: 30, c: '#a39c8a',
    cards: [
      ['Boulder Smash', 'melee', 2, 170, 30, '', 'horn'],
      ['Rock Skin', 'support', 1, 0, 140, 'tank', 'back'],
      ['Quake', 'ranged', 1, 90, 20, 'backdmg', 'back'],
    ],
  },
  dragon: {
    n: 'Dragon', e: 'reptile', hp: 900, spd: 44, skl: 36, mor: 48, c: '#e8693a',
    cards: [
      ['Fire Breath', 'ranged', 1, 110, 20, 'backdmg', 'back'],
      ['Claw Rend', 'melee', 1, 120, 30, 'vsshield', 'horn'],
      ['Tail Sweep', 'melee', 1, 90, 40, 'speedm', 'tail'],
      ['Dragon Scale', 'support', 1, 0, 130, 'selfheal', 'back'],
    ],
  },
};

export const SLOTS: [number, number][] = [
  [0, 1],
  [1, 0],
  [1, 2],
  [2, 1],
  [3, 0],
  [3, 2],
  [4, 1],
];

export const FORMATION_PRESETS: Record<string, { n: string; p: number[] }> = {
  top: { n: 'Middle + 2 top', p: [6, 4, 1] },
  bottom: { n: 'Middle + 2 bottom', p: [6, 5, 2] },
  line: { n: 'Line (single file)', p: [6, 3, 0] },
  column: { n: 'Column', p: [6, 4, 5] },
};

export function rnd(a: number, b: number): number {
  return a + Math.floor(Math.random() * (b - a + 1));
}

export function pick<T>(arr: T[]): T {
  return arr[rnd(0, arr.length - 1)];
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = rnd(0, i);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function biboStats(o: Bibo): [number, number, number, number] {
  const s = CLASSES[o.cl].s.slice() as [number, number, number, number];
  BODY_PARTS.forEach((k) => {
    const b = PART_BONUS[o.p[k] || o.cl];
    for (let i = 0; i < 4; i++) s[i] += b[i];
  });
  return s;
}

export function biboPrice(o: Bibo): number {
  const s = biboStats(o);
  const base = (s[0] / 10 + s[1] + s[3] / 2) / 2;
  const breedDiscount = 1 - Math.min(MAX_BREEDS, Math.max(0, o.br || 0)) * 0.04;
  return Math.max(20, Math.round(base * breedDiscount));
}

export function classAdvantage(a: BiboClass, b: BiboClass): number {
  const x = CLASSES[a].g;
  const y = CLASSES[b].g;
  return x === y ? 1 : (x + 1) % 3 === y ? 1.15 : 0.85;
}

export function mkBibo(cl: BiboClass, nm: string, mix: number, id = 0): Bibo {
  const p = {} as Record<BodyPart, BiboClass>;
  const v = {} as Record<BodyPart, number>;
  BODY_PARTS.forEach((k) => {
    p[k] = Math.random() < mix ? pick(CLASS_KEYS) : cl;
    v[k] = rnd(0, 11);
  });
  return { id, cl, p, v, nm, br: 0 };
}

export function makeStarterBibos(): Bibo[] {
  return [
    mkBibo('plant', 'Sprout', 0, 1),
    mkBibo('aquatic', 'Splash', 0, 2),
    mkBibo('beast', 'Fluff', 0, 3),
  ];
}

export function purityCount(o: Bibo): number {
  return BODY_PARTS.filter((k) => o.p[k] === o.cl).length;
}

export function formatEffectText(fx: string): string {
  if (!fx) return 'No special effect.';
  return fx
    .split(',')
    .filter(Boolean)
    .map((z) => {
      const [key, arg] = z.split(':');
      const def = EFFECTS[key];
      if (!def) return key;
      const clsName = arg && CLASSES[arg as BiboClass] ? CLASSES[arg as BiboClass].n : '';
      return def[2].replace('{a}', clsName);
    })
    .join(' ');
}
