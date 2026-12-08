import { CLASSES } from '../data/biboCatalog';
import type { BiboClass, BodyPart } from '../types/bibo';

const ST = 'stroke="#4B2E83" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"';
const S2 = 'stroke="#4B2E83" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';

// Distinct 16x16 silhouette icons for each of the 6 body part slots (never identical circles!)
export const PART_ICON_PATHS: Record<BodyPart, string> = {
  // Sharp curved horn
  horn: '<path d="M5 13 Q4 6 12 2 Q10 8 11 13Z" fill="currentColor" stroke="#2d1b55" stroke-width="1.4" stroke-linejoin="round"/>',
  // Fanged jaw / mouth
  mouth: '<path d="M2 7 Q8 3 14 7 Q12 13 8 13 Q4 13 2 7Z" fill="currentColor" stroke="#2d1b55" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 7 L6.2 10 L7.4 7 M8.6 7 L9.8 10 L11 7" fill="#fff"/>',
  // Spiked back shell / wings
  back: '<path d="M2 12 Q3 3 8 3 Q13 3 14 12Z" fill="currentColor" stroke="#2d1b55" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 12 Q8 7 11 12" fill="none" stroke="#2d1b55" stroke-width="1.2"/>',
  // Whipping tail
  tail: '<path d="M3 12 Q2 5 8 5 Q11 5 11 2 Q15 6 11 10 Q8 13 3 12Z" fill="currentColor" stroke="#2d1b55" stroke-width="1.4" stroke-linejoin="round"/>',
  // Expressive eye
  eyes: '<path d="M1.5 8 Q8 2.5 14.5 8 Q8 13.5 1.5 8Z" fill="currentColor" stroke="#2d1b55" stroke-width="1.4" stroke-linejoin="round"/><circle cx="8" cy="8" r="2.2" fill="#2d1b55"/><circle cx="7.2" cy="7.2" r="0.8" fill="#fff"/>',
  // Pointed ear / fin
  ears: '<path d="M4 13 Q3 4 12 2 Q13 9 8 13Z" fill="currentColor" stroke="#2d1b55" stroke-width="1.4" stroke-linejoin="round"/><path d="M6.5 10 Q7 6.5 10 4.5" fill="none" stroke="#2d1b55" stroke-width="1.1"/>',
};

// 6 Horn variants per class (36 distinct horn designs)
export const HORN_ART: Record<BiboClass, string[]> = {
  plant: [
    // Bamboo Shoot
    `<g ${ST}><rect x="52" y="10" width="16" height="30" rx="4" fill="@K"/><path d="M52 20 H68 M52 30 H68" stroke="@L" stroke-width="2.5"/><path d="M52 18 L40 10 L48 24Z M68 22 L80 14 L72 28Z" fill="@L"/></g>`,
    // Cactus
    `<g ${ST}><rect x="53" y="10" width="14" height="30" rx="7" fill="@K"/><path d="M53 28 H43 V18 M67 24 H77 V15" fill="none" stroke="@K" stroke-width="7"/><path d="M47 16 L43 12 M73 14 L77 10 M60 8 V4" stroke="#fff" stroke-width="2.2"/></g>`,
    // Strawberry Shortcake
    `<g ${ST}><path d="M42 40 Q60 10 78 40Z" fill="#FFF6E5"/><path d="M45 36 Q60 22 75 36" fill="#FF7BB5"/><circle cx="60" cy="14" r="7" fill="#e8365d"/><path d="M55 8 L60 12 L65 8" stroke="@K" stroke-width="2.5" fill="none"/></g>`,
    // Beech
    `<g ${ST}><path d="M46 42 Q32 14 24 10 Q40 16 54 34Z" fill="#8b5a2b"/><path d="M74 42 Q88 14 96 10 Q80 16 66 34Z" fill="#8b5a2b"/><circle cx="24" cy="10" r="5" fill="@L"/><circle cx="96" cy="10" r="5" fill="@L"/></g>`,
    // Rose Bud
    `<g ${ST}><path d="M58 40 V22" stroke="#2d6e43" stroke-width="4"/><circle cx="60" cy="18" r="11" fill="#ff4d79"/><path d="M54 16 Q60 10 66 16 Q60 22 54 16Z" fill="#ff9ec8" stroke="#4B2E83" stroke-width="2"/></g>`,
    // Leaf Bug
    `<g ${ST}><path d="M48 40 Q26 12 46 8 Q58 22 52 40Z" fill="@K"/><path d="M72 40 Q94 12 74 8 Q62 22 68 40Z" fill="@L"/><circle cx="60" cy="30" r="4.5" fill="#ffd43b"/></g>`,
  ],
  bird: [
    // Eggshell
    `<g ${ST}><path d="M36 44 Q40 10 60 10 Q80 10 84 44 L74 36 L66 44 L60 34 L54 44 L46 36Z" fill="#FFF6E5"/></g>`,
    // Cuckoo
    `<g ${ST}><path d="M54 40 Q44 10 62 4 Q70 20 64 40Z" fill="@K"/><path d="M44 42 Q34 20 48 16 L54 38Z" fill="@L"/><path d="M76 42 Q86 20 72 16 L66 38Z" fill="@L"/></g>`,
    // Trump
    `<g ${ST}><path d="M54 40 L48 12 L72 12 L66 40Z" fill="#ffd43b"/><ellipse cx="60" cy="12" rx="14" ry="5" fill="#FFA630"/></g>`,
    // Kestrel
    `<g ${ST}><path d="M44 42 L34 10 L56 32Z M76 42 L86 10 L64 32Z" fill="@K"/><path d="M52 36 L60 12 L68 36Z" fill="#fff"/></g>`,
    // Wing Horn
    `<g ${ST}><path d="M44 42 Q20 26 24 8 Q44 16 54 36Z" fill="@L"/><path d="M76 42 Q100 26 96 8 Q76 16 66 36Z" fill="@L"/></g>`,
    // Feather Spear
    `<g ${ST}><path d="M60 4 L70 30 L60 40 L50 30Z" fill="@K"/><path d="M60 8 V38" stroke="#fff" stroke-width="2.5"/></g>`,
  ],
  reptile: [
    // Bumpy
    `<g ${ST}><circle cx="44" cy="36" r="8" fill="@K"/><circle cx="60" cy="30" r="10" fill="@L"/><circle cx="76" cy="36" r="8" fill="@K"/></g>`,
    // Unko
    `<g ${ST}><path d="M46 40 Q46 28 60 28 Q74 28 74 40Z" fill="#c77dff"/><path d="M50 28 Q52 16 60 16 Q68 16 70 28Z" fill="#e0aaff"/><circle cx="60" cy="12" r="5" fill="#fff"/></g>`,
    // Scaly Spear
    `<g ${ST}><path d="M52 40 L60 6 L68 40Z" fill="@K"/><path d="M40 42 L34 20 L52 38Z M80 42 L86 20 L68 38Z" fill="@L"/></g>`,
    // Scaly Spoon
    `<g ${ST}><path d="M56 40 V24" stroke="@K" stroke-width="6"/><ellipse cx="60" cy="16" rx="11" ry="9" fill="@L"/></g>`,
    // Arco
    `<g ${ST}><path d="M46 42 Q40 16 60 14 Q80 16 74 42Z" fill="@K"/><path d="M52 24 L60 16 L68 24" fill="none" stroke="#ffd43b" stroke-width="3"/></g>`,
    // Cerastes
    `<g ${ST}><path d="M42 42 Q28 24 38 10 Q46 22 52 38Z" fill="#ffe08a"/><path d="M78 42 Q92 24 82 10 Q74 22 68 38Z" fill="#ffe08a"/><path d="M56 36 L60 18 L64 36Z" fill="@K"/></g>`,
  ],
  aquatic: [
    // Teal Shell
    `<g ${ST}><path d="M40 42 Q40 12 60 12 Q80 12 80 42Z" fill="@K"/><path d="M50 40 L52 16 M60 40 V14 M70 40 L68 16" stroke="@L" stroke-width="2.5"/></g>`,
    // Clam Shell
    `<g ${ST}><path d="M38 40 Q60 8 82 40Z" fill="#ffd6e8"/><path d="M44 40 L60 16 L76 40" fill="none" stroke="@K" stroke-width="2.5"/><circle cx="60" cy="28" r="5" fill="#fff"/></g>`,
    // Babylonia
    `<g ${ST}><path d="M46 40 L60 8 L74 40Z" fill="#ffd45a"/><path d="M48 32 H72 M52 22 H68" stroke="#4B2E83" stroke-width="2.5"/></g>`,
    // Anemone
    `<g ${ST}><path d="M44 40 Q36 16 44 12 M54 38 Q52 10 58 8 M66 38 Q68 10 62 8 M76 40 Q84 16 76 12" fill="none" stroke="#ff7bb5" stroke-width="6"/><circle cx="44" cy="12" r="4" fill="#fff"/><circle cx="58" cy="8" r="4" fill="#fff"/><circle cx="76" cy="12" r="4" fill="#fff"/></g>`,
    // Oranda
    `<g ${ST}><circle cx="48" cy="26" r="10" fill="#ff5a5a"/><circle cx="72" cy="26" r="10" fill="#ff5a5a"/><circle cx="60" cy="22" r="11" fill="#ff8a5a"/></g>`,
    // Long Snout
    `<g ${ST}><path d="M52 40 L56 4 L64 4 L68 40Z" fill="@L"/><path d="M55 24 H65 M56 14 H64" stroke="@K" stroke-width="2.5"/></g>`,
  ],
  bug: [
    // Antenna
    `<g ${ST} fill="none"><path d="M48 40 Q34 18 22 14"/><path d="M72 40 Q86 18 98 14"/></g><circle cx="22" cy="14" r="6" fill="@K" ${S2}/><circle cx="98" cy="14" r="6" fill="@K" ${S2}/>`,
    // Parasite
    `<g ${ST}><ellipse cx="60" cy="24" rx="14" ry="12" fill="#b46bff"/><circle cx="55" cy="22" r="3" fill="#ffd43b"/><circle cx="65" cy="22" r="3" fill="#ffd43b"/></g>`,
    // Caterpillar
    `<g ${ST}><circle cx="46" cy="30" r="8" fill="@L"/><circle cx="60" cy="22" r="9" fill="@K"/><circle cx="74" cy="30" r="8" fill="@L"/></g>`,
    // Pliers
    `<g ${ST}><path d="M44 40 Q28 18 48 8 Q44 24 54 36Z" fill="#ffd43b"/><path d="M76 40 Q92 18 72 8 Q76 24 66 36Z" fill="#ffd43b"/></g>`,
    // Beetle Horn
    `<g ${ST}><path d="M54 40 L52 14 L44 6 L60 12 L76 6 L68 14 L66 40Z" fill="@K"/></g>`,
    // Lagoon
    `<g ${ST}><path d="M44 40 Q34 14 52 10 Q56 26 54 40Z" fill="@L"/><path d="M76 40 Q86 14 68 10 Q64 26 66 40Z" fill="@L"/><circle cx="60" cy="24" r="5" fill="#3EC9E8"/></g>`,
  ],
  beast: [
    // Pocky
    `<g ${ST}><path d="M52 40 L60 6 L68 40Z" fill="#ffe8b3"/><path d="M55 28 H65 M57 18 H63" stroke="#d9822b" stroke-width="2.5"/></g>`,
    // Imp
    `<g ${ST}><path d="M42 42 Q26 22 36 10 Q46 22 54 38Z" fill="#ff5a5a"/><path d="M78 42 Q94 22 84 10 Q74 22 66 38Z" fill="#ff5a5a"/></g>`,
    // Merry
    `<g ${ST}><path d="M36 42 L30 14 L48 34 L60 10 L72 34 L90 14 L84 42Z" fill="#ffd43b"/></g>`,
    // Little Branch
    `<g ${ST}><path d="M46 40 L38 14 M42 26 L30 20 M74 40 L82 14 M78 26 L90 20" fill="none" stroke="#8b5a2b" stroke-width="5"/><circle cx="38" cy="14" r="4" fill="#7BE0A4"/><circle cx="82" cy="14" r="4" fill="#7BE0A4"/></g>`,
    // Dual Blade
    `<g ${ST}><path d="M44 42 L34 8 L54 34Z M76 42 L86 8 L66 34Z" fill="#dce4f2"/></g>`,
    // Arco
    `<g ${ST}><path d="M44 40 Q60 8 76 40Z" fill="@K"/><path d="M48 34 Q60 20 72 34" fill="#fff"/></g>`,
  ],
};

// 4 Mouth variants per class (24 distinct mouth designs)
export const MOUTH_ART: Record<BiboClass, string[]> = {
  plant: [
    `<path d="M52 83 Q60 92 68 83Z" fill="#e8365d" ${S2}/><path d="M46 80 Q50 85 52 83 M74 80 Q70 85 68 83" fill="none" stroke="#2d6e43" stroke-width="2.5"/>`,
    `<path d="M50 84 L55 88 L60 83 L65 88 L70 84" fill="none" stroke="#4B2E83" stroke-width="3.2" stroke-linecap="round"/>`,
    `<ellipse cx="60" cy="86" rx="9" ry="5.5" fill="#e8365d" ${S2}/><path d="M54 83 L56 87 L58 83 M62 83 L64 87 L66 83" fill="#fff"/>`,
    `<path d="M53 84 Q60 80 67 84 Q60 94 53 84Z" fill="#7BE0A4" ${S2}/>`,
  ],
  bird: [
    `<path d="M51 81 Q60 75 69 81 Q60 93 51 81Z" fill="#FFB347" ${S2}/>`,
    `<path d="M53 80 L67 80 L60 92Z" fill="#ffd43b" ${S2}/>`,
    `<path d="M49 82 Q60 76 71 82 Q65 92 60 88 Q55 92 49 82Z" fill="#ff8c38" ${S2}/>`,
    `<path d="M54 82 L60 77 L66 82 L60 90Z" fill="#ffe066" ${S2}/>`,
  ],
  reptile: [
    `<path d="M50 83 H70" stroke="#4B2E83" stroke-width="3.2" stroke-linecap="round"/><path d="M52 83 L55 91 L58 83 M62 83 L65 91 L68 83" fill="#fff" stroke="#4B2E83" stroke-width="2"/>`,
    `<path d="M48 84 Q60 78 72 84 Q60 93 48 84Z" fill="#a8e86b" ${S2}/>`,
    `<path d="M51 82 Q60 92 69 82" fill="#e8365d" ${S2}/><path d="M53 83 L55 88 L57 83 M63 83 L65 88 L67 83" fill="#fff"/>`,
    `<path d="M52 84 Q60 88 68 84" fill="none" stroke="#4B2E83" stroke-width="3.5" stroke-linecap="round"/>`,
  ],
  aquatic: [
    `<path d="M49 84 Q60 78 71 84 Q60 94 49 84Z" fill="#e8365d" ${S2}/><path d="M52 83 L55 88 L58 83 M62 83 L65 88 L68 83" fill="#fff"/>`,
    `<ellipse cx="60" cy="86" rx="6" ry="5" fill="#e8365d" ${S2}/><ellipse cx="60" cy="88" rx="3" ry="2" fill="#FF9EC8"/>`,
    `<path d="M50 85 L55 81 L60 86 L65 81 L70 85" fill="#fff" ${S2}/>`,
    `<path d="M52 84 Q60 91 68 84" fill="none" stroke="#4B2E83" stroke-width="3.2" stroke-linecap="round"/><path d="M48 84 Q42 88 40 92 M72 84 Q78 88 80 92" fill="none" stroke="#2aa7c8" stroke-width="2.5" stroke-linecap="round"/>`,
  ],
  bug: [
    `<path d="M52 80 L48 91 M68 80 L72 91" stroke="#4B2E83" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="85" r="4" fill="#e8365d" ${S2}/>`,
    `<path d="M46 82 Q52 92 58 84 M74 82 Q68 92 62 84" fill="none" stroke="#4B2E83" stroke-width="3.2" stroke-linecap="round"/>`,
    `<rect x="53" y="81" width="6" height="8" rx="1.5" fill="#fff" ${S2}/><rect x="61" y="81" width="6" height="8" rx="1.5" fill="#fff" ${S2}/>`,
    `<path d="M52 82 H68 V89 H52Z" fill="#fff" ${S2}/><path d="M57 82 V89 M63 82 V89" stroke="#4B2E83" stroke-width="2"/>`,
  ],
  beast: [
    `<rect x="52" y="82" width="16" height="8" rx="3" fill="#d9822b" ${S2}/><path d="M56 82 V90 M64 82 V90" stroke="#4B2E83" stroke-width="2"/>`,
    `<path d="M52 83 Q60 94 68 83Z" fill="#e8365d" ${S2}/><path d="M55 84 L57 89 L59 84 M61 84 L63 89 L65 84" fill="#fff"/>`,
    `<path d="M57 78 L63 78 L60 82Z" fill="#FF7BB5"/><path d="M52 84 Q56 89 60 83 Q64 89 68 84" fill="none" stroke="#4B2E83" stroke-width="3" stroke-linecap="round"/>`,
    `<path d="M53 84 Q60 79 67 84" fill="none" stroke="#4B2E83" stroke-width="3.2" stroke-linecap="round"/><path d="M36 81 L24 79 M36 86 L24 89 M84 81 L96 79 M84 86 L96 89" stroke="#4B2E83" stroke-width="2" stroke-linecap="round"/>`,
  ],
};

// 6 Back variants per class (36 distinct back designs)
export const BACK_ART: Record<BiboClass, string[]> = {
  plant: [
    // Turnip
    `<g ${ST}><circle cx="14" cy="64" r="12" fill="#FFF6E5"/><circle cx="106" cy="64" r="12" fill="#FFF6E5"/><path d="M10 52 L14 42 L18 52 M102 52 L106 42 L110 52" stroke="@K" stroke-width="3" fill="none"/></g>`,
    // Shiitake
    `<g ${ST}><path d="M4 66 Q12 42 26 58Z M116 66 Q108 42 94 58Z" fill="#a8683a"/><circle cx="14" cy="56" r="2.5" fill="#FFF6E5"/><circle cx="106" cy="56" r="2.5" fill="#FFF6E5"/></g>`,
    // Bidens
    `<g ${ST}><path d="M22 72 Q2 60 8 44 Q24 48 28 66Z M98 72 Q118 60 112 44 Q96 48 92 66Z" fill="@L"/><circle cx="12" cy="52" r="5" fill="#ffd43b"/><circle cx="108" cy="52" r="5" fill="#ffd43b"/></g>`,
    // Watering Can
    `<g ${ST}><rect x="4" y="54" width="20" height="22" rx="4" fill="#3EC9E8"/><rect x="96" y="54" width="20" height="22" rx="4" fill="#3EC9E8"/><path d="M6 58 L2 52 M114 58 L118 52" stroke="#2aa7c8" stroke-width="3"/></g>`,
    // Mint
    `<g ${ST}><path d="M22 74 Q0 62 8 46 Q24 52 28 68Z M98 74 Q120 62 112 46 Q96 52 92 68Z" fill="#7be0d0"/><path d="M10 54 L22 66 M110 54 L98 66" stroke="#fff" stroke-width="2.5"/></g>`,
    // Pumpkin
    `<g ${ST}><ellipse cx="14" cy="68" rx="12" ry="15" fill="#FFA630"/><ellipse cx="106" cy="68" rx="12" ry="15" fill="#FFA630"/><path d="M14 53 V48 M106 53 V48" stroke="#3FA66A" stroke-width="4"/></g>`,
  ],
  bird: [
    // Balloon
    `<g ${ST}><circle cx="12" cy="52" r="12" fill="#FF7BB5"/><circle cx="108" cy="52" r="12" fill="#FF7BB5"/><path d="M16 64 L24 76 M104 64 L96 76" stroke="#4B2E83" stroke-width="2.5"/></g>`,
    // Cupid
    `<g ${ST}><path d="M24 62 Q4 44 12 70 Q20 76 26 68Z M96 62 Q116 44 108 70 Q100 76 94 68Z" fill="#FF9EC8"/></g>`,
    // Raven
    `<g ${ST}><path d="M24 60 L2 50 L6 78 L26 78Z M96 60 L118 50 L114 78 L94 78Z" fill="#4B2E83"/></g>`,
    // Pigeon Post
    `<g ${ST}><path d="M24 62 Q2 56 4 86 Q16 90 26 78Z M96 62 Q118 56 116 86 Q104 90 94 78Z" fill="#dce4f2"/></g>`,
    // Kingfisher
    `<g ${ST}><path d="M24 58 L2 64 L10 86 L26 78Z M96 58 L118 64 L110 86 L94 78Z" fill="#3EC9E8"/></g>`,
    // Tri Feather
    `<g ${ST}><path d="M24 60 L4 46 L14 66 L2 74 L24 82Z M96 60 L116 46 L106 66 L118 74 L96 82Z" fill="@K"/></g>`,
  ],
  reptile: [
    // Snake Jar
    `<g ${ST}><rect x="4" y="54" width="18" height="24" rx="5" fill="#b46bff"/><rect x="98" y="54" width="18" height="24" rx="5" fill="#b46bff"/><path d="M6 54 H20 M100 54 H114" stroke="#ffd43b" stroke-width="3.5"/></g>`,
    // Gila
    `<g ${ST}><path d="M24 60 L4 52 L16 68 L4 78 L24 84Z M96 60 L116 52 L104 68 L116 78 L96 84Z" fill="#ff8c38"/></g>`,
    // Grass Snake
    `<g ${ST}><path d="M24 66 Q4 52 12 42 Q22 48 26 62Z M96 66 Q116 52 108 42 Q98 48 94 62Z" fill="#7BE0A4"/></g>`,
    // Indian Star
    `<g ${ST}><circle cx="14" cy="68" r="12" fill="#3b2468"/><circle cx="106" cy="68" r="12" fill="#3b2468"/><path d="M14 58 L17 65 L24 68 L17 71 L14 78 L11 71 L4 68 L11 65Z" fill="#ffd43b"/><path d="M106 58 L109 65 L116 68 L109 71 L106 78 L103 71 L96 68 L103 65Z" fill="#ffd43b"/></g>`,
    // Red Ear
    `<g ${ST}><path d="M24 64 Q4 52 8 82 Q20 84 26 74Z M96 64 Q116 52 112 82 Q100 84 94 74Z" fill="#e84d4d"/></g>`,
    // Croc Back
    `<g ${ST}><path d="M24 58 L8 52 L16 66 L4 72 L18 82 L8 90 L26 88Z M96 58 L112 52 L104 66 L116 72 L102 82 L112 90 L94 88Z" fill="@K"/></g>`,
  ],
  aquatic: [
    // Goldfish
    `<g ${ST}><path d="M22 58 Q0 46 6 80 Q20 82 28 70Z M98 58 Q120 46 114 80 Q100 82 92 70Z" fill="#FFA630"/></g>`,
    // Hermit
    `<g ${ST}><path d="M4 76 Q6 44 26 58 L24 80Z M116 76 Q114 44 94 58 L96 80Z" fill="#e8b8ff"/></g>`,
    // Blue Moon
    `<g ${ST}><path d="M24 52 Q2 64 18 86 Q10 68 24 64Z M96 52 Q118 64 102 86 Q110 68 96 64Z" fill="#3EC9E8"/></g>`,
    // Sponge
    `<g ${ST}><rect x="4" y="54" width="20" height="26" rx="7" fill="#ffd43b"/><rect x="96" y="54" width="20" height="26" rx="7" fill="#ffd43b"/><circle cx="14" cy="64" r="2.5" fill="#d9822b"/><circle cx="106" cy="64" r="2.5" fill="#d9822b"/></g>`,
    // Shoal Star
    `<g ${ST}><polygon points="14,50 18,62 28,64 20,72 22,82 14,76 6,82 8,72 0,64 10,62" fill="#ffd43b"/><polygon points="106,50 110,62 120,64 112,72 114,82 106,76 98,82 100,72 92,64 102,62" fill="#ffd43b"/></g>`,
    // Anemone Back
    `<g ${ST}><path d="M24 62 Q4 44 10 82 Q22 80 28 70Z M96 62 Q116 44 110 82 Q98 80 92 70Z" fill="#ff7bb5"/></g>`,
  ],
  bug: [
    // Sandal
    `<g ${ST}><ellipse cx="14" cy="66" rx="10" ry="16" fill="#d9822b"/><ellipse cx="106" cy="66" rx="10" ry="16" fill="#d9822b"/></g>`,
    // Snail Shell
    `<g ${ST}><circle cx="14" cy="68" r="13" fill="#ffd45a"/><path d="M14 68 m-6 0 a6 6 0 1 0 12 0 a4 4 0 1 0 -8 0" fill="none" stroke="#4B2E83" stroke-width="2.5"/><circle cx="106" cy="68" r="13" fill="#ffd45a"/><path d="M106 68 m-6 0 a6 6 0 1 0 12 0 a4 4 0 1 0 -8 0" fill="none" stroke="#4B2E83" stroke-width="2.5"/></g>`,
    // Garish Worm
    `<g ${ST}><path d="M24 62 L6 50 L12 66 L4 74 L24 80Z M96 62 L114 50 L108 66 L116 74 L96 80Z" fill="#b46bff"/></g>`,
    // Buzzing Wings
    `<g ${ST} opacity=".88"><ellipse cx="18" cy="56" rx="15" ry="20" fill="#bfefff" transform="rotate(-25 18 56)"/><ellipse cx="102" cy="56" rx="15" ry="20" fill="#bfefff" transform="rotate(25 102 56)"/></g>`,
    // Scarab
    `<g ${ST}><path d="M24 58 L6 52 L10 80 L26 78Z M96 58 L114 52 L110 80 L94 78Z" fill="#ffd43b"/></g>`,
    // Spiky Wing
    `<g ${ST}><path d="M24 58 L2 42 L14 66 L2 82 L26 78Z M96 58 L118 42 L106 66 L118 82 L94 78Z" fill="@K"/></g>`,
  ],
  beast: [
    // Ronin
    `<g ${ST}><path d="M24 62 L4 52 L16 68 L2 76 L24 84Z M96 62 L116 52 L104 68 L118 76 L96 84Z" fill="#dce4f2"/></g>`,
    // Hero
    `<g ${ST}><path d="M24 58 L2 46 L14 78 L26 78Z M96 58 L118 46 L106 78 L94 78Z" fill="#ff5a5a"/></g>`,
    // Jaguar
    `<g ${ST}><path d="M24 60 L6 56 L16 70 L6 82 L26 82Z M96 60 L114 56 L104 70 L114 82 L94 82Z" fill="#FFA630"/><circle cx="14" cy="68" r="2.5" fill="#4B2E83"/><circle cx="106" cy="68" r="2.5" fill="#4B2E83"/></g>`,
    // Risky Beast
    `<g ${ST}><path d="M24 60 L4 56 L14 68 L4 80 L24 86Z M96 60 L116 56 L106 68 L116 80 L96 86Z" fill="@K"/></g>`,
    // Timber
    `<g ${ST}><rect x="4" y="54" width="18" height="26" rx="4" fill="#8b5a2b"/><rect x="98" y="54" width="18" height="26" rx="4" fill="#8b5a2b"/></g>`,
    // Furball
    `<g ${ST}><circle cx="14" cy="66" r="13" fill="#FFF6E5"/><circle cx="106" cy="66" r="13" fill="#FFF6E5"/></g>`,
  ],
};

// 6 Tail variants per class (36 distinct tail designs)
export const TAIL_ART: Record<BiboClass, string[]> = {
  plant: [
    `<g ${ST}><path d="M28 96 L4 84 L10 70 L28 84Z" fill="#FFA630"/></g>`,
    `<g ${ST}><path d="M28 96 Q8 96 6 70" fill="none" stroke="#3FA66A" stroke-width="5"/><ellipse cx="6" cy="70" rx="5" ry="10" fill="#8b5a2b"/></g>`,
    `<g ${ST}><path d="M26 96 Q0 104 4 74 Q22 78 26 96Z" fill="@K"/></g>`,
    `<g ${ST}><ellipse cx="14" cy="88" rx="12" ry="9" fill="#c77dff"/></g>`,
    `<g ${ST}><path d="M26 94 Q4 100 6 72 Q22 80 28 90Z" fill="#7BE0A4"/></g>`,
    `<g ${ST}><path d="M28 96 Q10 98 8 76" fill="none" stroke="@K" stroke-width="5"/><circle cx="8" cy="74" r="7" fill="#ff4d4d"/></g>`,
  ],
  bird: [
    `<g ${ST}><path d="M28 92 L2 74 L12 94 L2 104 L28 98Z" fill="@K"/></g>`,
    `<g ${ST}><path d="M28 92 Q6 96 2 76Z M28 94 Q10 108 0 94Z M28 90 Q14 80 8 66Z" fill="@L"/></g>`,
    `<g ${ST}><circle cx="14" cy="88" r="10" fill="#FFF6E5"/><circle cx="6" cy="92" r="7" fill="#FFF6E5"/></g>`,
    `<g ${ST}><path d="M28 92 Q4 88 4 70 Q18 76 28 88Z" fill="#ff7bb5"/></g>`,
    `<g ${ST}><path d="M28 94 L4 80 L10 98Z M28 90 L10 68 L16 88Z" fill="#dce4f2"/></g>`,
    `<g ${ST}><path d="M28 94 L2 74 L16 92 L4 106Z" fill="#4B2E83"/></g>`,
  ],
  reptile: [
    `<g ${ST}><path d="M28 92 Q2 100 6 70 Q16 86 28 82Z" fill="@K"/></g>`,
    `<g ${ST}><path d="M28 92 L4 82 L12 96Z" fill="#7BE0A4"/><path d="M12 82 L8 72 M18 85 L14 75" stroke="#ffd43b" stroke-width="3"/></g>`,
    `<g ${ST}><path d="M28 94 L2 84 L8 96 L4 104 L28 98Z" fill="#3FA66A"/></g>`,
    `<g ${ST}><path d="M28 94 Q4 104 4 74 Q18 78 28 90Z" fill="#FFA630"/></g>`,
    `<g ${ST}><path d="M28 94 L2 72 L12 98Z" fill="#dce4f2"/></g>`,
    `<g ${ST}><path d="M28 94 Q2 96 6 68 Q16 82 28 86Z" fill="#b46bff"/><circle cx="6" cy="68" r="4" fill="#ffd43b"/></g>`,
  ],
  aquatic: [
    `<g ${ST}><path d="M28 94 Q6 104 2 84 Q12 80 4 70 Q22 70 30 84Z" fill="#FFA630"/></g>`,
    `<g ${ST}><path d="M28 92 Q4 98 6 78 Q18 82 28 88Z" fill="#2d1b55"/></g>`,
    `<g ${ST}><path d="M28 94 Q6 102 2 76 Q16 80 28 88Z" fill="#ffd43b"/></g>`,
    `<g ${ST}><circle cx="12" cy="88" r="10" fill="#ff7bb5"/><path d="M28 94 L12 88" stroke="@K" stroke-width="5"/></g>`,
    `<g ${ST}><path d="M28 92 L2 78 L10 92 L4 104Z" fill="@K"/></g>`,
    `<g ${ST}><path d="M28 94 Q4 102 6 72 Q18 84 28 90Z" fill="#ff5a5a"/></g>`,
  ],
  bug: [
    `<g ${ST}><ellipse cx="14" cy="90" rx="11" ry="8" fill="#a8a090"/></g>`,
    `<g ${ST}><circle cx="14" cy="90" r="10" fill="@L"/><path d="M14 80 V100" stroke="#4B2E83" stroke-width="2.5"/></g>`,
    `<g ${ST}><path d="M28 94 L4 78 L12 98Z" fill="@K"/><path d="M14 82 L10 74 M20 86 L16 78" stroke="#ffd43b" stroke-width="3"/></g>`,
    `<g ${ST}><circle cx="14" cy="92" r="9" fill="#e84d4d"/><path d="M8 86 L-2 80 L6 94Z" fill="#ffd43b"/></g>`,
    `<g ${ST}><ellipse cx="12" cy="88" rx="10" ry="7" fill="#3EC9E8"/></g>`,
    `<g ${ST}><path d="M28 94 L4 74 L14 92Z M28 96 L4 96 L14 102Z" fill="#ffd43b"/></g>`,
  ],
  beast: [
    `<g ${ST}><path d="M28 94 Q6 98 8 76 Q20 82 28 90Z" fill="#d9822b"/></g>`,
    `<g ${ST}><circle cx="14" cy="88" r="11" fill="#FFF6E5"/></g>`,
    `<g ${ST}><path d="M28 94 Q4 98 6 74 Q22 76 28 90Z" fill="#ffe6b3"/></g>`,
    `<g ${ST}><path d="M28 94 L4 76 L14 98Z" fill="#dce4f2"/></g>`,
    `<g ${ST}><path d="M28 96 Q2 104 4 74 Q22 82 28 94Z" fill="@K"/></g>`,
    `<g ${ST}><path d="M28 96 Q0 106 4 74 Q22 82 28 96Z" fill="#ff8c38"/><circle cx="6" cy="76" r="5" fill="#FFF6E5"/></g>`,
  ],
};

// 4 Eye accents per class (24 distinct eye styles)
export const EYE_ACCENTS: Record<BiboClass, ((e: number) => string)[]> = {
  plant: [
    (e) => `<path d="M${e - 10} 60 Q${e - 17} 51 ${e - 8} 54Z" fill="#4BB878" stroke="#4B2E83" stroke-width="2"/>`,
    (e) => `<circle cx="${e}" cy="68" r="11.5" fill="none" stroke="#ff7bb5" stroke-width="2.5"/>`,
    (e) => `<path d="M${e - 10} 68 H${e + 10}" stroke="#3FA66A" stroke-width="2.5"/>`,
    (e) => `<circle cx="${e + 8}" cy="58" r="3" fill="#ffd43b"/>`,
  ],
  reptile: [
    (e) => `<path d="M${e - 11} 65 H${e + 11}" stroke="#7b4fd1" stroke-width="4" stroke-linecap="round"/>`,
    (e) => `<circle cx="${e}" cy="68" r="11" fill="none" stroke="#f2c230" stroke-width="3"/>`,
    (e) => `<rect x="${e - 11}" y="61" width="22" height="14" rx="4" fill="none" stroke="#3EC9E8" stroke-width="2.5"/>`,
    (e) => `<circle cx="${e}" cy="68" r="10.5" fill="none" stroke="#7BE0A4" stroke-width="2.5"/>`,
  ],
  aquatic: [
    (e) => `<circle cx="${e}" cy="68" r="12" fill="none" stroke="#bfefff" stroke-width="2.5"/>`,
    (e) => `<circle cx="${e + 9}" cy="57" r="3.5" fill="#bfefff"/>`,
    (e) => `<circle cx="${e}" cy="68" r="11" fill="none" stroke="#ffd43b" stroke-width="2.5"/>`,
    (e) => `<path d="M${e - 10} 72 Q${e} 82 ${e + 10} 72" fill="none" stroke="#bfefff" stroke-width="2.5"/>`,
  ],
  bird: [
    (e) => `<circle cx="${e}" cy="68" r="12" fill="none" stroke="#FFF6E5" stroke-width="3"/>`,
    (e) => `<path d="M${e - 9} 60 L${e - 13} 55 M${e + 9} 60 L${e + 13} 55" stroke="#4B2E83" stroke-width="2.5" stroke-linecap="round"/>`,
    (e) => `<path d="M${e - 9} 56 Q${e} 52 ${e + 9} 56" fill="none" stroke="#ffd43b" stroke-width="3"/>`,
    (e) => `<circle cx="${e}" cy="68" r="11" fill="none" stroke="#FFA630" stroke-width="2.5"/>`,
  ],
  bug: [
    (e) => `<g fill="#fff" opacity=".7"><circle cx="${e - 4}" cy="68" r="1.8"/><circle cx="${e + 4}" cy="68" r="1.8"/><circle cx="${e}" cy="73" r="1.8"/></g>`,
    (e) => `<polygon points="${e},57 ${e + 10},68 ${e},79 ${e - 10},68" fill="none" stroke="#ffd43b" stroke-width="2.2"/>`,
    (e) => `<circle cx="${e}" cy="68" r="11" fill="none" stroke="#ff7a7a" stroke-width="2.5"/>`,
    (e) => `<polygon points="${e},58 ${e + 9},68 ${e},78 ${e - 9},68" fill="none" stroke="#3EC9E8" stroke-width="2.5"/>`,
  ],
  beast: [
    (e) => `<path d="M${e - 10} 58 L${e + 8} 60" stroke="#4B2E83" stroke-width="3" stroke-linecap="round"/>`,
    (e) => `<path d="M${e - 9} 56 L${e + 9} 61" stroke="#e84d4d" stroke-width="3" stroke-linecap="round"/>`,
    (e) => `<path d="M${e - 9} 60 Q${e} 54 ${e + 9} 60" fill="none" stroke="#FF9EC8" stroke-width="2.5"/>`,
    (e) => `<path d="M${e - 10} 56 L${e + 10} 62" stroke="#2d1b55" stroke-width="4" stroke-linecap="round"/>`,
  ],
};

// 4 Ear variants per class (24 distinct ear designs)
export const EAR_ART: Record<BiboClass, string[]> = {
  plant: [
    `<g ${ST}><path d="M24 66 Q10 58 16 48 Q28 52 30 62Z M96 66 Q110 58 104 48 Q92 52 90 62Z" fill="@K"/></g>`,
    `<g ${ST}><circle cx="20" cy="60" r="6" fill="@L"/><circle cx="100" cy="60" r="6" fill="@L"/></g>`,
    `<g ${ST}><path d="M24 62 L10 50 L20 68Z M96 62 L110 50 L100 68Z" fill="@K"/></g>`,
    `<g ${ST}><ellipse cx="18" cy="60" rx="8" ry="6" fill="#ffd43b"/><ellipse cx="102" cy="60" rx="8" ry="6" fill="#ffd43b"/></g>`,
  ],
  reptile: [
    `<g ${ST}><path d="M24 62 L10 54 L16 66 L8 70 L24 74Z M96 62 L110 54 L104 66 L112 70 L96 74Z" fill="@K"/></g>`,
    `<g ${ST}><circle cx="18" cy="62" r="7" fill="@L"/><path d="M18 62 m-3 0 a3 3 0 1 0 6 0" fill="none" stroke="#4B2E83" stroke-width="2"/><circle cx="102" cy="62" r="7" fill="@L"/><path d="M102 62 m-3 0 a3 3 0 1 0 6 0" fill="none" stroke="#4B2E83" stroke-width="2"/></g>`,
    `<g ${ST}><path d="M24 60 L10 48 L22 70Z M96 60 L110 48 L98 70Z" fill="#FFA630"/></g>`,
    `<g ${ST}><path d="M24 62 Q10 60 12 72 Q20 74 26 70Z M96 62 Q110 60 108 72 Q100 74 94 70Z" fill="@K"/></g>`,
  ],
  aquatic: [
    `<g ${ST}><path d="M24 64 Q8 56 10 72 Q18 76 26 72Z M96 64 Q112 56 110 72 Q102 76 94 72Z" fill="@K"/></g>`,
    `<g ${ST}><path d="M24 60 Q10 48 12 68 Q20 72 26 68Z M96 60 Q110 48 108 68 Q100 72 94 68Z" fill="#ffd6e8"/></g>`,
    `<g ${ST}><path d="M24 60 L8 50 L14 68Z M96 60 L112 50 L106 68Z" fill="#FFA630"/></g>`,
    `<g ${ST}><circle cx="17" cy="62" r="8" fill="@L"/><circle cx="103" cy="62" r="8" fill="@L"/></g>`,
  ],
  bird: [
    `<g ${ST}><path d="M24 60 Q10 54 12 66 Q18 66 26 66Z M96 60 Q110 54 108 66 Q102 66 94 66Z" fill="@K"/></g>`,
    `<g ${ST}><path d="M24 58 L10 46 L16 66Z M96 58 L110 46 L104 66Z" fill="@L"/></g>`,
    `<g ${ST}><circle cx="18" cy="60" r="8" fill="#FFF6E5"/><circle cx="102" cy="60" r="8" fill="#FFF6E5"/></g>`,
    `<g ${ST}><path d="M24 60 L6 52 L14 70Z M96 60 L114 52 L106 70Z" fill="@K"/></g>`,
  ],
  bug: [
    `<g ${ST}><path d="M22 60 Q12 46 8 44 M98 60 Q108 46 112 44" fill="none"/><circle cx="18" cy="60" r="6" fill="@K"/><circle cx="102" cy="60" r="6" fill="@K"/></g>`,
    `<g ${ST}><ellipse cx="18" cy="60" rx="8" ry="6" fill="#ffd43b"/><ellipse cx="102" cy="60" rx="8" ry="6" fill="#ffd43b"/></g>`,
    `<g ${ST}><circle cx="20" cy="62" r="7" fill="@K"/><circle cx="100" cy="62" r="7" fill="@K"/></g>`,
    `<g ${ST}><circle cx="19" cy="62" r="6" fill="@L"/><circle cx="101" cy="62" r="6" fill="@L"/></g>`,
  ],
  beast: [
    `<g ${ST}><path d="M24 62 Q10 70 14 54 Q22 52 26 60Z M96 62 Q110 70 106 54 Q98 52 94 60Z" fill="@K"/></g>`,
    `<g ${ST}><path d="M24 60 L10 46 L20 66Z M96 60 L110 46 L100 66Z" fill="#FFA630"/></g>`,
    `<g ${ST}><circle cx="20" cy="56" r="9" fill="@K"/><circle cx="100" cy="56" r="9" fill="@K"/></g><circle cx="20" cy="56" r="4" fill="#FF9EC8"/><circle cx="100" cy="56" r="4" fill="#FF9EC8"/>`,
    `<g ${ST}><ellipse cx="18" cy="48" rx="6" ry="13" fill="@K" transform="rotate(-18 18 48)"/><ellipse cx="102" cy="48" rx="6" ry="13" fill="@K" transform="rotate(18 102 48)"/></g>`,
  ],
};

export function pickVariant<T>(list: T[], idx: number): T {
  const safe = ((idx | 0) % list.length + list.length) % list.length;
  return list[safe];
}

export function getPartHighlightColor(cl: BiboClass): string {
  return CLASSES[cl].c;
}
