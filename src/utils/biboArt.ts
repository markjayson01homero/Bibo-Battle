import { CLASSES, MOBS } from '../data/biboCatalog';
import type { Bibo, BiboClass, BodyPart, MobKey } from '../types/bibo';
import {
  BACK_ART,
  EAR_ART,
  EYE_ACCENTS,
  HORN_ART,
  MOUTH_ART,
  PART_ICON_PATHS,
  TAIL_ART,
  pickVariant,
} from './biboPartArt';

const ST = 'stroke="#3b224f" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"';
const S_THIN = 'stroke="#3b224f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

interface ClassArtPalette {
  body: string;
  shade: string;
  belly: string;
  accent: string;
  feet: string;
}

// Vibrant Axie Classic Front palette matching each class's iconic look
const CLASS_PALETTE: Record<BiboClass, ClassArtPalette> = {
  plant: {
    body: '#9ee04f',
    shade: '#77bc2e',
    belly: '#c9f381',
    accent: '#52a632',
    feet: '#77bc2e',
  },
  aquatic: {
    body: '#47c5ff',
    shade: '#2199d7',
    belly: '#bceeff',
    accent: '#ff9a42',
    feet: '#2199d7',
  },
  beast: {
    body: '#ffaa28',
    shade: '#df8012',
    belly: '#fff0bf',
    accent: '#945733',
    feet: '#df8012',
  },
  bug: {
    body: '#a8df4c',
    shade: '#80b826',
    belly: '#dcf6a6',
    accent: '#d83649',
    feet: '#80b826',
  },
  reptile: {
    body: '#b882f2',
    shade: '#8d52cf',
    belly: '#e7d2ff',
    accent: '#da488f',
    feet: '#8d52cf',
  },
  bird: {
    body: '#ffe182',
    shade: '#efb642',
    belly: '#fff7db',
    accent: '#ff594a',
    feet: '#ee9a34',
  },
};

// Classic Front-view Horn/Crest art (clean, snug, non-cluttered)
const FRONT_HORN: Record<BiboClass, string> = {
  plant: `
    <g ${ST}>
      <path d="M35 47 Q41 34 50 40 Q55 30 60 39 Q65 30 70 40 Q79 34 85 47 Q60 42 35 47Z" fill="#5cb338"/>
    </g>
    <g stroke="#3b224f" stroke-width="2.6" stroke-linejoin="round">
      <circle cx="60" cy="24" r="4.8" fill="#fff"/>
      <circle cx="52.5" cy="28.5" r="4.8" fill="#fff"/>
      <circle cx="67.5" cy="28.5" r="4.8" fill="#fff"/>
      <circle cx="55" cy="36" r="4.6" fill="#fff"/>
      <circle cx="65" cy="36" r="4.6" fill="#fff"/>
      <circle cx="60" cy="30.5" r="4.4" fill="#ffd43b"/>
    </g>
  `,
  aquatic: `
    <g ${ST}>
      <path d="M47 43 Q49 30 55 34 Q60 21 65 34 Q71 30 73 43 Q60 40 47 43Z" fill="#ff9a42"/>
      <path d="M53 42 Q56 32 60 34 Q64 32 67 42Z" fill="#47c5ff" stroke="none"/>
    </g>
  `,
  beast: `
    <g ${ST}>
      <path d="M41 44 Q33 25 41 18 Q46 27 49 42Z" fill="#945733"/>
      <path d="M79 44 Q87 25 79 18 Q74 27 71 42Z" fill="#945733"/>
      <path d="M40 31 L45 30 M75 30 L80 31" stroke="#3b224f" stroke-width="2" fill="none"/>
    </g>
  `,
  bug: `
    <g fill="none" ${ST}>
      <path d="M50 42 Q42 22 33 22"/>
      <path d="M70 42 Q78 22 87 22"/>
    </g>
    <circle cx="33" cy="22" r="4.2" fill="#a8df4c" stroke="#3b224f" stroke-width="2.8"/>
    <circle cx="87" cy="22" r="4.2" fill="#a8df4c" stroke="#3b224f" stroke-width="2.8"/>
  `,
  reptile: `
    <g ${ST}>
      <path d="M42 46 L44 32 L51 42Z" fill="#da488f"/>
      <path d="M54 42 L60 23 L66 42Z" fill="#da488f"/>
      <path d="M69 42 L76 32 L78 46Z" fill="#da488f"/>
    </g>
  `,
  bird: `
    <g ${ST}>
      <path d="M46 44 Q43 30 53 34 Q59 20 65 33 Q74 29 74 44 Q60 40 46 44Z" fill="#ff594a"/>
    </g>
  `,
};

// Classic Front-view Shoulder/Wing/Back accents (cleanly tucked behind shoulders)
const FRONT_BACK: Record<BiboClass, string> = {
  plant: `
    <g ${ST}>
      <path d="M26 57 Q11 45 19 39 Q28 44 31 54Z" fill="#5cb338"/>
      <path d="M94 57 Q109 45 101 39 Q92 44 89 54Z" fill="#5cb338"/>
    </g>
  `,
  aquatic: `
    <g ${ST}>
      <path d="M24 67 Q10 60 12 73 Q15 80 25 75Z" fill="#47c5ff"/>
      <path d="M96 67 Q110 60 108 73 Q105 80 95 75Z" fill="#47c5ff"/>
      <path d="M13 68 Q16 70 14 75 M107 68 Q104 70 106 75" stroke="#ff9a42" stroke-width="2.8" fill="none"/>
    </g>
  `,
  beast: `
    <g ${ST}>
      <path d="M25 53 L14 33 L37 44Z" fill="#ffaa28"/>
      <path d="M95 53 L106 33 L83 44Z" fill="#ffaa28"/>
      <path d="M24 49 L19 38 L31 44Z M96 49 L101 38 L89 44Z" fill="#df8012" stroke="none"/>
    </g>
  `,
  bug: `
    <g ${ST} opacity=".92">
      <path d="M25 62 Q1 42 5 61 Q9 75 26 71Z" fill="#c7e8ff"/>
      <path d="M95 62 Q119 42 115 61 Q111 75 94 71Z" fill="#c7e8ff"/>
      <path d="M10 56 Q18 59 23 66 M110 56 Q102 59 97 66" stroke="#b9a8ff" stroke-width="2.2" fill="none"/>
    </g>
  `,
  reptile: `
    <g ${ST}>
      <path d="M24 58 L11 53 L21 65 L14 70 L25 75Z" fill="#da488f"/>
      <path d="M96 58 L109 53 L99 65 L106 70 L95 75Z" fill="#da488f"/>
    </g>
  `,
  bird: `
    <g ${ST}>
      <path d="M25 61 Q10 55 12 72 Q15 81 26 77Z" fill="#ffe182"/>
      <path d="M95 61 Q110 55 108 72 Q105 81 94 77Z" fill="#ffe182"/>
      <path d="M13 65 Q17 70 15 76 M107 65 Q103 70 105 76" stroke="#ff594a" stroke-width="2.8" fill="none"/>
    </g>
  `,
};

// Classic Front-view Right-Peeking Tail (matches the Front column of reference sheet)
const FRONT_TAIL: Record<BiboClass, string> = {
  plant: `
    <g ${ST}>
      <path d="M92 78 Q109 64 114 74 Q118 81 108 85 Q113 92 102 92 Q95 91 90 86Z" fill="#5cb338"/>
      <path d="M96 84 L107 78" stroke="#3b224f" stroke-width="2" fill="none"/>
    </g>
  `,
  aquatic: `
    <g ${ST}>
      <path d="M93 75 Q112 61 115 74 Q108 79 114 89 Q102 96 91 85Z" fill="#ff9a42"/>
      <path d="M93 77 Q103 72 106 78 Q103 84 92 84Z" fill="#47c5ff" stroke="none"/>
    </g>
  `,
  beast: `
    <g ${ST}>
      <path d="M91 81 Q113 63 115 78 Q119 86 108 92 Q99 97 89 89Z" fill="#ffaa28"/>
      <path d="M104 71 Q114 70 115 79 Q115 86 107 89 Q109 79 104 71Z" fill="#fff0bf" stroke="none"/>
    </g>
  `,
  bug: `
    <g ${ST}>
      <path d="M92 80 Q110 71 114 82 Q108 95 91 88Z" fill="#80b826"/>
    </g>
  `,
  reptile: `
    <g ${ST}>
      <path d="M91 79 Q111 72 115 58 Q119 77 107 89 Q98 96 89 88Z" fill="#8d52cf"/>
      <path d="M104 73 L107 66 L110 73 M110 66 L115 58 L115 68" fill="#da488f" stroke="none"/>
    </g>
  `,
  bird: `
    <g ${ST}>
      <path d="M91 77 L113 61 L107 73 L118 77 L105 85 L112 91 L91 87Z" fill="#ff594a"/>
    </g>
  `,
};

// Classic Front-view Mouth / Expression (compact, low & cute)
const FRONT_MOUTH: Record<BiboClass, string> = {
  plant: `<path d="M54 75 Q57 80 60 75 Q63 80 66 75" fill="none" stroke="#3b224f" stroke-width="2.8" stroke-linecap="round"/>`,
  aquatic: `<path d="M54 75 Q57 80 60 75 Q63 80 66 75" fill="none" stroke="#3b224f" stroke-width="2.8" stroke-linecap="round"/>`,
  beast: `<path d="M57 72 L63 72 L60 75Z" fill="#3b224f"/><path d="M53 76 Q56.5 80 60 75 Q63.5 80 67 76" fill="none" stroke="#3b224f" stroke-width="2.8" stroke-linecap="round"/>`,
  bug: `<path d="M55 76 Q60 80 65 76" fill="none" stroke="#3b224f" stroke-width="2.8" stroke-linecap="round"/>`,
  reptile: `<path d="M54 76 Q57 79 60 76 Q63 79 66 76" fill="none" stroke="#3b224f" stroke-width="2.8" stroke-linecap="round"/>`,
  bird: `<path d="M54 73 Q60 67 66 73 Q60 83 54 73Z" fill="#ffa42e" ${S_THIN}/><path d="M56 74 Q60 76 64 74" fill="none" stroke="#3b224f" stroke-width="2" stroke-linecap="round"/>`,
};

function renderClassicFrontBody(cl: BiboClass, pal: ClassArtPalette, gid: string): string {
  const shapes: Record<BiboClass, string> = {
    plant:
      'M28 56 Q20 55 21 66 Q18 87 35 98 Q60 105 85 98 Q102 87 99 66 Q100 55 92 56 Q83 41 60 40 Q37 41 28 56Z',
    aquatic:
      'M23 68 Q20 44 60 41 Q100 44 97 68 Q101 91 82 99 Q60 105 38 99 Q19 91 23 68Z',
    beast:
      'M27 52 L19 46 L23 58 L13 65 L21 72 L15 81 L26 89 Q35 99 60 103 Q85 99 94 89 L105 81 L99 72 L107 65 L97 58 L101 46 L93 52 Q85 40 72 41 L66 34 L60 40 L54 34 L48 41 Q35 40 27 52Z',
    bug:
      'M23 68 Q22 43 60 41 Q98 43 97 68 Q99 92 80 100 Q60 105 40 100 Q21 92 23 68Z',
    reptile:
      'M23 66 Q21 44 60 41 Q99 44 97 66 Q101 91 81 99 Q60 105 39 99 Q19 91 23 66Z',
    bird:
      'M25 66 Q24 43 60 40 Q96 43 95 66 Q99 91 80 100 Q60 105 40 100 Q21 91 25 66Z',
  };

  const extraBellyAndMarkings: Record<BiboClass, string> = {
    plant: `<path d="M27 83 Q60 97 93 83 Q88 99 60 102 Q32 99 27 83Z" fill="${pal.shade}" opacity=".45"/><ellipse cx="44" cy="51" rx="8" ry="3.4" fill="#fff" opacity=".42" transform="rotate(-16 44 51)"/>`,
    aquatic: `<path d="M26 83 Q60 96 94 83 Q88 99 60 102 Q32 99 26 83Z" fill="${pal.shade}" opacity=".35"/><circle cx="38" cy="53" r="2.8" fill="#1b83bd" opacity=".32"/><circle cx="46" cy="48" r="2" fill="#1b83bd" opacity=".32"/><ellipse cx="46" cy="49" rx="8" ry="3.2" fill="#fff" opacity=".45" transform="rotate(-14 46 49)"/>`,
    beast: `<path d="M26 77 Q34 86 42 82 Q51 90 60 84 Q69 90 78 82 Q86 86 94 77 Q88 98 60 101 Q32 98 26 77Z" fill="${pal.belly}"/><ellipse cx="46" cy="49" rx="7" ry="3" fill="#fff" opacity=".35" transform="rotate(-14 46 49)"/>`,
    bug: `<path d="M27 83 Q60 96 93 83 Q88 99 60 102 Q32 99 27 83Z" fill="${pal.shade}" opacity=".38"/><ellipse cx="45" cy="50" rx="8" ry="3.4" fill="#fff" opacity=".42" transform="rotate(-15 45 50)"/>`,
    reptile: `<path d="M27 83 Q60 96 93 83 Q88 99 60 102 Q32 99 27 83Z" fill="${pal.shade}" opacity=".38"/><circle cx="35" cy="56" r="3.2" fill="#6f36b3" opacity=".32"/><circle cx="85" cy="56" r="3.2" fill="#6f36b3" opacity=".32"/><circle cx="43" cy="49" r="2.2" fill="#6f36b3" opacity=".28"/><ellipse cx="47" cy="49" rx="7.5" ry="3.2" fill="#fff" opacity=".38" transform="rotate(-14 47 49)"/>`,
    bird: `<path d="M36 79 Q60 69 84 79 Q82 99 60 101 Q38 99 36 79Z" fill="${pal.belly}" opacity=".92"/><ellipse cx="46" cy="49" rx="7.5" ry="3.2" fill="#fff" opacity=".45" transform="rotate(-14 46 49)"/>`,
  };

  const feet = `<g ${ST}><ellipse cx="43" cy="101" rx="7.2" ry="4.4" fill="${pal.feet}"/><ellipse cx="77" cy="101" rx="7.2" ry="4.4" fill="${pal.feet}"/></g>`;
  const body = shapes[cl];
  return `${feet}<g ${ST}><path d="${body}" fill="url(#${gid})"/></g>${extraBellyAndMarkings[cl]}`;
}

function renderClassicEye(
  x: number,
  eyeClass: BiboClass,
  isBugClass: boolean,
  side: 'L' | 'R'
): string {
  const y = 69;
  // Bug's signature large crimson eyes with dark pupils & crisp shines
  if (eyeClass === 'bug' || isBugClass) {
    return `
      <circle cx="${x}" cy="${y}" r="10.2" fill="#d83649" stroke="#3b224f" stroke-width="2.6"/>
      <circle cx="${x}" cy="${y + 0.5}" r="5.6" fill="#24133d"/>
      <circle cx="${x - 3.2}" cy="${y - 3.2}" r="3.2" fill="#fff"/>
      <circle cx="${x + 2.8}" cy="${y + 3.2}" r="1.5" fill="#fff"/>
    `;
  }

  // Cute round glossy Axie Classic eyes
  const lash =
    eyeClass === 'bird'
      ? `<path d="M${side === 'L' ? x - 7.5 : x + 7.5} ${y - 3} L${side === 'L' ? x - 11 : x + 11} ${y - 6}" stroke="#3b224f" stroke-width="2.2" stroke-linecap="round"/>`
      : '';
  return `
    ${lash}
    <circle cx="${x}" cy="${y}" r="7.4" fill="#24133d"/>
    <circle cx="${x - 2.4}" cy="${y - 2.6}" r="2.7" fill="#fff"/>
    <circle cx="${x + 2.2}" cy="${y + 2.5}" r="1.3" fill="#fff"/>
  `;
}

function pt(s: string, k: BiboClass): string {
  return s.split('@K').join(CLASSES[k].dk).split('@L').join(CLASSES[k].c);
}

let gradCounter = 0;

export interface Bibo3DLayers {
  back: string;
  mid: string;
  front: string;
}

function resolveBiboSpec(x: Bibo | BiboClass) {
  return typeof x === 'string'
    ? {
        cl: x,
        p: { horn: x, mouth: x, back: x, tail: x, eyes: x, ears: x },
        v: { horn: 0, mouth: 0, back: 0, tail: 0, eyes: 0, ears: 0 },
      }
    : {
        cl: x.cl,
        p: x.p,
        v: x.v || { horn: 0, mouth: 0, back: 0, tail: 0, eyes: 0, ears: 0 },
      };
}

export function getBibo3DLayers(x: Bibo | BiboClass, foe = false): Bibo3DLayers {
  const o = resolveBiboSpec(x);
  const pal = CLASS_PALETTE[o.cl];
  const P = o.p;
  const gid = `sh-${++gradCounter % 99999}`;
  const hornClass = P.horn || o.cl;
  const mouthClass = P.mouth || o.cl;
  const backClass = P.back || o.cl;
  const tailClass = P.tail || o.cl;
  const eyeClass = P.eyes || o.cl;

  const vb = 'viewBox="-8 0 136 120" xmlns="http://www.w3.org/2000/svg"';
  const defsGrad = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.belly}" stop-opacity=".45"/><stop offset=".35" stop-color="${pal.body}"/><stop offset="1" stop-color="${pal.body}"/></linearGradient></defs>`;

  // Brows: Beast & Reptile naturally sport cute determined brows; foes get battle brows
  const showDeterminedBrow = foe || o.cl === 'beast' || o.cl === 'reptile';
  const brow = showDeterminedBrow
    ? `<path d="M33 58 L48 62 M87 58 L72 62" stroke="#3b224f" stroke-width="3.2" stroke-linecap="round"/>`
    : '';

  const blushColor = o.cl === 'bird' ? '#ff9982' : '#ff7bb5';
  const cheeks = `<ellipse cx="30" cy="77" rx="5.5" ry="3.2" fill="${blushColor}" opacity=".72"/><ellipse cx="90" cy="77" rx="5.5" ry="3.2" fill="${blushColor}" opacity=".72"/>`;

  const back = `<svg ${vb}>${FRONT_TAIL[tailClass]}${FRONT_BACK[backClass]}</svg>`;
  const mid = `<svg ${vb}>${defsGrad}<g>${renderClassicFrontBody(o.cl, pal, gid)}</g></svg>`;
  const front = `<svg ${vb}>${FRONT_HORN[hornClass]}<g class="bibo-eye">${renderClassicEye(42, eyeClass, o.cl === 'bug' && eyeClass === 'bug', 'L')}${renderClassicEye(78, eyeClass, o.cl === 'bug' && eyeClass === 'bug', 'R')}</g>${brow}${cheeks}${FRONT_MOUTH[mouthClass]}</svg>`;

  return { back, mid, front };
}

export function getBiboSvg(x: Bibo | BiboClass, foe = false): string {
  const layers = getBibo3DLayers(x, foe);
  const strip = (s: string) =>
    s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return `<svg viewBox="-8 0 136 120" xmlns="http://www.w3.org/2000/svg">${strip(
    layers.back
  )}${strip(layers.mid)}${strip(layers.front)}</svg>`;
}

export function getPartSlotIconSvg(part: BodyPart, color: string): string {
  return `<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" style="color:${color}">${PART_ICON_PATHS[part]}</svg>`;
}

const PART_VIEWBOX: Record<BodyPart, string> = {
  horn: '14 -2 92 72',
  mouth: '24 58 72 48',
  back: '-8 26 136 78',
  tail: '-8 54 68 58',
  eyes: '20 48 80 44',
  ears: '0 36 120 56',
};

// Detailed zoomed-in part rendering for individual Ability Cards & Inspector Part Tiles
export function getPartPreviewBiboSvg(
  cl: BiboClass,
  part: BodyPart,
  variantIdx = 0,
  focused = true
): string {
  const pal = CLASS_PALETTE[cl];
  const gid = `pv-${++gradCounter % 99999}`;
  const eyeAccent = pickVariant(EYE_ACCENTS[cl], variantIdx);
  const eye = (e: number) =>
    `<circle cx="${e}" cy="67" r="9.5" fill="#24133d"/><path d="M${e - 8.5} 69 Q${e} 77.5 ${e + 8.5} 69Z" fill="${pal.shade}" opacity=".75"/><circle cx="${e - 3}" cy="63.5" r="3.6" fill="#fff"/><circle cx="${e + 3.2}" cy="70.5" r="1.8" fill="#fff"/>${eyeAccent(e)}`;

  const tailArt = pt(pickVariant(TAIL_ART[cl], variantIdx), cl);
  const backArt = pt(pickVariant(BACK_ART[cl], variantIdx), cl);
  const earArt = pt(pickVariant(EAR_ART[cl], variantIdx), cl);
  const hornArt = pt(pickVariant(HORN_ART[cl], variantIdx), cl);
  const mouthArt = pt(pickVariant(MOUTH_ART[cl], variantIdx), cl);

  const vb = focused ? PART_VIEWBOX[part] : '-8 0 136 120';
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${gid}" cx=".4" cy=".28" r=".78"><stop offset="0" stop-color="${pal.belly}"/><stop offset="1" stop-color="${pal.body}"/></radialGradient></defs>${tailArt}${backArt}${earArt}<ellipse cx="60" cy="70" rx="38" ry="32" fill="url(#${gid})" ${ST}/>${hornArt}<g>${eye(44)}${eye(76)}</g>${mouthArt}</svg>`;
}

let mobGradCounter = 0;

export function getMobSvg(m: MobKey): string {
  const c = MOBS[m].c;
  const gid = `mg-${++mobGradCounter % 9999}`;
  const S = 'stroke="#2d1b55" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"';
  const Sthin = 'stroke="#2d1b55" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';

  const fierceEyes = (y: number, iris = '#ffef5a', glow = '#ff5a36', gap = 14) =>
    `<g>
      <path d="M${60 - gap - 9} ${y - 3} Q${60 - gap} ${y - 10} ${60 - gap + 8} ${y + 2} Q${60 - gap} ${y + 8} ${60 - gap - 9} ${y - 3}Z" fill="#1b0d36" ${Sthin}/>
      <path d="M${60 + gap + 9} ${y - 3} Q${60 + gap} ${y - 10} ${60 + gap - 8} ${y + 2} Q${60 + gap} ${y + 8} ${60 + gap + 9} ${y - 3}Z" fill="#1b0d36" ${Sthin}/>
      <circle cx="${60 - gap + 1}" cy="${y}" r="3.4" fill="${iris}"/>
      <circle cx="${60 + gap - 1}" cy="${y}" r="3.4" fill="${iris}"/>
      <ellipse cx="${60 - gap + 1}" cy="${y}" rx="1.2" ry="2.8" fill="${glow}"/>
      <ellipse cx="${60 + gap - 1}" cy="${y}" rx="1.2" ry="2.8" fill="${glow}"/>
      <path d="M${60 - gap - 11} ${y - 11} L${60 - gap + 8} ${y - 3} M${60 + gap + 11} ${y - 11} L${60 + gap - 8} ${y - 3}" stroke="#2d1b55" stroke-width="4.2" stroke-linecap="round"/>
    </g>`;

  const bodies: Record<MobKey, string> = {
    slime: `
      <defs>
        <radialGradient id="${gid}" cx=".38" cy=".3" r=".75">
          <stop offset="0" stop-color="#c6ff8e"/>
          <stop offset=".55" stop-color="${c}"/>
          <stop offset="1" stop-color="#1e6f3d"/>
        </radialGradient>
      </defs>
      <path ${S} d="M12 100 Q4 66 24 46 L18 28 L36 38 L46 18 L60 34 L74 18 L84 38 L102 28 L96 46 Q116 66 108 100 Q60 112 12 100Z" fill="url(#${gid})"/>
      <path d="M22 96 Q60 106 98 96 Q104 82 94 74 Q60 88 26 74 Q16 82 22 96Z" fill="#17522e" opacity=".45"/>
      <path ${Sthin} d="M40 34 L45 14 L54 30 L60 10 L66 30 L75 14 L80 34Z" fill="#ffd43b"/>
      <circle cx="34" cy="54" r="4.5" fill="#d9ffaa" opacity=".6"/>
      <circle cx="84" cy="52" r="3.5" fill="#d9ffaa" opacity=".55"/>
      <circle cx="28" cy="82" r="3" fill="#b8ff7a" opacity=".5"/>
      ${fierceEyes(65, '#fff36b', '#1b0d36', 15)}
      <path ${Sthin} d="M42 84 Q60 98 78 84 Q60 90 42 84Z" fill="#1b0d36"/>
      <path d="M46 86 L49 91 L52 87 M58 88 L60 93 L62 88 M68 87 L71 91 L74 86" fill="#d6ff9e"/>
    `,
    mushroom: `
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ff6b5c"/>
          <stop offset=".6" stop-color="${c}"/>
          <stop offset="1" stop-color="#6b1525"/>
        </linearGradient>
      </defs>
      <circle cx="20" cy="24" r="3" fill="#d67bff" opacity=".8"/>
      <circle cx="100" cy="26" r="3.5" fill="#d67bff" opacity=".75"/>
      <circle cx="14" cy="78" r="2.5" fill="#d67bff" opacity=".7"/>
      <path ${S} d="M36 62 L32 102 Q60 110 88 102 L84 62Z" fill="#e6d3b3"/>
      <path d="M40 70 Q38 88 42 100 M80 70 Q82 88 78 100 M60 88 L60 102" stroke="#b59d79" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path ${S} d="M8 62 Q10 16 60 12 Q110 16 112 62 L98 56 L86 66 L72 58 L60 68 L48 58 L34 66 L22 56Z" fill="url(#${gid})"/>
      <circle cx="34" cy="36" r="7" fill="#ffe6b3" stroke="#6b1525" stroke-width="2"/>
      <circle cx="62" cy="24" r="8" fill="#ffe6b3" stroke="#6b1525" stroke-width="2"/>
      <circle cx="88" cy="38" r="6" fill="#ffe6b3" stroke="#6b1525" stroke-width="2"/>
      <circle cx="20" cy="48" r="4" fill="#ffd9f2"/>
      <circle cx="98" cy="50" r="4" fill="#ffd9f2"/>
      ${fierceEyes(78, '#ffea61', '#ff3b1f', 13)}
      <path ${Sthin} d="M46 93 L50 88 L54 94 L60 88 L66 94 L70 88 L74 93" fill="none"/>
    `,
    bat: `
      <defs>
        <radialGradient id="${gid}" cx=".5" cy=".35" r=".7">
          <stop offset="0" stop-color="#a292f2"/>
          <stop offset=".65" stop-color="${c}"/>
          <stop offset="1" stop-color="#2e1e59"/>
        </radialGradient>
      </defs>
      <path ${S} d="M34 64 L4 30 L8 58 L2 74 L18 70 L20 88 L36 78Z" fill="#3a256d"/>
      <path ${S} d="M86 64 L116 30 L112 58 L118 74 L102 70 L100 88 L84 78Z" fill="#3a256d"/>
      <path d="M12 40 L30 62 M10 64 L30 70 M108 40 L90 62 M110 64 L90 70" stroke="#c85bff" stroke-width="2" opacity=".65" stroke-linecap="round"/>
      <path ${S} d="M36 48 L28 14 L52 38Z M84 48 L92 14 L68 38Z" fill="url(#${gid})"/>
      <path d="M34 38 L32 22 L45 36Z M86 38 L88 22 L75 36Z" fill="#ff5fa2" opacity=".75"/>
      <ellipse ${S} cx="60" cy="68" rx="29" ry="30" fill="url(#${gid})"/>
      <path ${Sthin} d="M42 84 L48 96 L55 88 L60 98 L65 88 L72 96 L78 84 Q60 90 42 84Z" fill="#462d80"/>
      ${fierceEyes(62, '#ff4d6d', '#fff0a8', 13)}
      <path ${Sthin} d="M48 77 Q60 83 72 77" fill="#1b0d36"/>
      <path ${Sthin} d="M50 78 L53 87 L56 79 M64 79 L67 87 L70 78" fill="#ffffff"/>
    `,
    goblin: `
      <defs>
        <radialGradient id="${gid}" cx=".4" cy=".3" r=".75">
          <stop offset="0" stop-color="#a8e86b"/>
          <stop offset=".6" stop-color="${c}"/>
          <stop offset="1" stop-color="#2e6120"/>
        </radialGradient>
      </defs>
      <path ${S} d="M14 96 L8 50 L20 56 L18 36 L28 52Z" fill="#70788c"/>
      <path ${S} d="M24 58 L2 38 L10 56 L4 62 L24 72Z M96 58 L118 38 L110 56 L116 62 L96 72Z" fill="${c}"/>
      <path ${S} d="M22 96 Q16 74 34 68 L86 68 Q104 74 98 96Z" fill="#4a5063"/>
      <path ${Sthin} d="M22 76 L14 64 L28 70 M98 76 L106 64 L92 70" fill="#b8c4d8"/>
      <ellipse ${S} cx="60" cy="60" rx="33" ry="29" fill="url(#${gid})"/>
      <path d="M34 46 L42 54 M86 46 L78 54" stroke="#d9383a" stroke-width="3.5" stroke-linecap="round"/>
      <path ${Sthin} d="M32 38 L46 34 L42 42Z M88 38 L74 34 L78 42Z" fill="#a8b4c8"/>
      ${fierceEyes(56, '#ffd43b', '#ff3b1f', 14)}
      <path ${Sthin} d="M55 62 L60 72 L65 62Z" fill="#3a7528"/>
      <path ${Sthin} d="M43 78 Q60 88 77 78 L73 86 Q60 92 47 86Z" fill="#1b0d36"/>
      <path ${Sthin} d="M46 80 L49 74 L52 81 M68 81 L71 74 L74 80 M56 83 L59 87 L62 83" fill="#fff"/>
    `,
    wolf: `
      <defs>
        <radialGradient id="${gid}" cx=".4" cy=".3" r=".75">
          <stop offset="0" stop-color="#d2d6e6"/>
          <stop offset=".6" stop-color="${c}"/>
          <stop offset="1" stop-color="#3e4259"/>
        </radialGradient>
      </defs>
      <path ${S} d="M24 52 L14 14 L46 34Z M96 52 L106 14 L74 34Z" fill="#525770"/>
      <path d="M24 44 L20 22 L38 36Z M96 44 L100 22 L82 36Z" fill="#ff7bb5" opacity=".7"/>
      <path ${S} d="M18 76 L10 62 L24 56 L22 38 L42 36 L60 24 L78 36 L98 38 L96 56 L110 62 L102 76 L88 94 L32 94Z" fill="url(#${gid})"/>
      <path ${S} d="M32 92 Q60 108 88 92 L82 104 L60 100 L38 104Z" fill="#2d1b55"/>
      <path ${Sthin} d="M40 96 L44 106 L48 97 M58 96 L60 108 L62 96 M72 97 L76 106 L80 96" fill="#ffd43b"/>
      <path ${Sthin} d="M40 78 Q60 66 80 78 Q78 96 60 96 Q42 96 40 78Z" fill="#eef1f8"/>
      <path d="M36 52 L44 62" stroke="#ff5a7a" stroke-width="2.5" stroke-linecap="round"/>
      ${fierceEyes(56, '#48e5ff', '#1b0d36', 15)}
      <path ${Sthin} d="M52 75 L68 75 L60 84Z" fill="#1b0d36"/>
      <path ${Sthin} d="M46 86 Q60 92 74 86" fill="#1b0d36"/>
      <path ${Sthin} d="M48 86 L51 94 L55 87 M65 87 L69 94 L72 86" fill="#ffffff"/>
    `,
    skeleton: `
      <defs>
        <radialGradient id="${gid}" cx=".4" cy=".3" r=".75">
          <stop offset="0" stop-color="#fffaf0"/>
          <stop offset=".65" stop-color="${c}"/>
          <stop offset="1" stop-color="#8c8372"/>
        </radialGradient>
      </defs>
      <path ${S} d="M12 104 L18 52 Q26 14 60 12 Q94 14 102 52 L108 104 L88 96 L74 106 L60 96 L46 106 L32 96Z" fill="#2a194d"/>
      <path ${S} d="M28 40 Q8 28 14 10 Q24 22 36 28Z M92 40 Q112 28 106 10 Q96 22 84 28Z" fill="#d9c6a3"/>
      <path ${S} d="M26 60 Q24 22 60 22 Q96 22 94 60 Q92 76 80 80 L78 98 L42 98 L40 80 Q28 76 26 60Z" fill="url(#${gid})"/>
      <path d="M58 24 L62 34 L56 42" stroke="#6b6254" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <ellipse cx="44" cy="57" rx="11" ry="12" fill="#180a2e" ${Sthin}/>
      <ellipse cx="76" cy="57" rx="11" ry="12" fill="#180a2e" ${Sthin}/>
      <circle cx="44" cy="58" r="5" fill="#ff3b5c"/>
      <circle cx="76" cy="58" r="5" fill="#ff3b5c"/>
      <circle cx="44" cy="58" r="2" fill="#fff099"/>
      <circle cx="76" cy="58" r="2" fill="#fff099"/>
      <path d="M33 43 L54 49 M87 43 L66 49" stroke="#2d1b55" stroke-width="4" stroke-linecap="round"/>
      <path d="M55 75 L60 66 L65 75Z" fill="#180a2e"/>
      <path ${Sthin} d="M44 84 H76 M48 84 V98 M56 84 V98 M64 84 V98 M72 84 V98"/>
    `,
    golem: `
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#8b8579"/>
          <stop offset=".55" stop-color="#5a554c"/>
          <stop offset="1" stop-color="#312d28"/>
        </linearGradient>
      </defs>
      <path ${S} d="M6 68 L14 36 L34 42 L32 82 L12 86Z M114 68 L106 36 L86 42 L88 82 L108 86Z" fill="#46413a"/>
      <path ${S} d="M22 98 L18 52 L32 22 L46 32 L60 16 L74 32 L88 22 L102 52 L98 98 L76 106 L44 106Z" fill="url(#${gid})"/>
      <path d="M36 28 L44 46 L34 62 M84 28 L76 46 L86 62 M54 90 L60 104 L66 90" stroke="#ff9500" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path ${Sthin} d="M34 48 L52 54 L48 64 L32 60Z M86 48 L68 54 L72 64 L88 60Z" fill="#1b0d36"/>
      <rect x="38" y="53" width="10" height="6" rx="2" fill="#ffe047"/>
      <rect x="72" y="53" width="10" height="6" rx="2" fill="#ffe047"/>
      <polygon ${Sthin} points="60,70 69,80 60,92 51,80" fill="#ff9e1b"/>
      <polygon points="60,74 65,80 60,87 55,80" fill="#fff59d"/>
      <path ${Sthin} d="M38 72 L46 72 M74 72 L82 72"/>
    `,
    dragon: `
      <defs>
        <radialGradient id="${gid}" cx=".42" cy=".32" r=".75">
          <stop offset="0" stop-color="#ff9950"/>
          <stop offset=".55" stop-color="${c}"/>
          <stop offset="1" stop-color="#7d1c12"/>
        </radialGradient>
      </defs>
      <path ${S} d="M32 62 L2 18 L12 46 L4 60 L20 62 L14 78 L34 72Z" fill="#9c2418"/>
      <path ${S} d="M88 62 L118 18 L108 46 L116 60 L100 62 L106 78 L86 72Z" fill="#9c2418"/>
      <path d="M12 32 L32 60 M10 58 L30 66 M108 32 L88 60 M110 58 L90 66" stroke="#ffbe42" stroke-width="2.2" opacity=".8" stroke-linecap="round"/>
      <path ${S} d="M40 46 Q24 22 30 8 Q42 20 52 36Z M80 46 Q96 22 90 8 Q78 20 68 36Z" fill="#ffd45a"/>
      <path ${Sthin} d="M52 38 L60 18 L68 38Z" fill="#ff9a2e"/>
      <ellipse ${S} cx="60" cy="72" rx="36" ry="32" fill="url(#${gid})"/>
      <path ${Sthin} d="M38 78 Q60 66 82 78 Q80 102 60 104 Q40 102 38 78Z" fill="#ffcb77"/>
      <path d="M44 86 Q60 92 76 86 M46 95 Q60 100 74 95" stroke="#c96b2c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${fierceEyes(56, '#fff67a', '#ff2a1f', 15)}
      <circle cx="52" cy="73" r="2.5" fill="#2d1b55"/>
      <circle cx="68" cy="73" r="2.5" fill="#2d1b55"/>
      <path ${Sthin} d="M44 80 L48 89 L52 81 M68 81 L72 89 L76 80" fill="#ffffff"/>
    `,
  };
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">${bodies[m]}</svg>`;
}
