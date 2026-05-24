import React from 'react';

/**
 * Hand-crafted dark-fantasy vector art for the bestiary, NPCs, loot and biomes.
 *
 * Everything here is self-contained inline SVG — no external images, no API
 * calls — so the art never breaks and always matches the grimdark realm of the
 * four hero portraits (fire-red, void-blue, moonlit-crimson, holy-gold).
 *
 * Each creature is a `Spec`: a colour theme + a body renderer. A shared frame
 * supplies the vignette, aura glow, rim-light gradients and drifting particles
 * so the whole roster reads as one cohesive set.
 */

export type ArtKey =
  // monsters
  | 'wraith' | 'ghoul' | 'beast' | 'cultist' | 'vampire' | 'revenant' | 'shade'
  // bosses
  | 'lich' | 'hellknight' | 'behemoth'
  // npcs
  | 'seer' | 'merchant' | 'wanderer';

type Effect = 'ember' | 'void' | 'holy' | 'ash' | 'spore';

interface Spec {
  accent: string;   // primary glow / theme colour
  accent2: string;  // rim-light secondary
  eye: string;      // eye glow
  effect: Effect;
  /** Body art. Receives the unique id prefix so it can reference gradients/filters. */
  body: (uid: string, s: Spec) => React.ReactNode;
}

/* ----------------------------- shared helpers ----------------------------- */

const Eyes: React.FC<{ uid: string; cx1: number; cx2: number; cy: number; r?: number; color: string; }> =
({ uid, cx1, cx2, cy, r = 1.7, color }) => (
  <g filter={`url(#glow${uid})`}>
    <ellipse cx={cx1} cy={cy} rx={r} ry={r * 1.25} fill={color}>
      <animate attributeName="opacity" values="1;0.5;1" dur="3.5s" repeatCount="indefinite" />
    </ellipse>
    <ellipse cx={cx2} cy={cy} rx={r} ry={r * 1.25} fill={color}>
      <animate attributeName="opacity" values="1;0.5;1" dur="3.5s" begin="0.4s" repeatCount="indefinite" />
    </ellipse>
  </g>
);

const PARTICLE_COLOR: Record<Effect, string> = {
  ember: '#fb923c', void: '#60a5fa', holy: '#fcd34d', ash: '#94a3b8', spore: '#86efac',
};

const Particles: React.FC<{ uid: string; effect: Effect }> = ({ uid, effect }) => {
  const color = PARTICLE_COLOR[effect];
  const rises = effect === 'ember' || effect === 'holy' || effect === 'spore';
  const seeds = [
    { x: 24, d: '7s', delay: '0s', r: 0.8 },
    { x: 50, d: '9s', delay: '1.5s', r: 1.1 },
    { x: 72, d: '6s', delay: '0.8s', r: 0.7 },
    { x: 38, d: '8s', delay: '3s', r: 0.6 },
    { x: 63, d: '10s', delay: '2.2s', r: 0.9 },
  ];
  return (
    <g filter={`url(#glow${uid})`}>
      {seeds.map((s, i) => (
        <circle key={i} cx={s.x} cy={rises ? 92 : 10} r={s.r} fill={color} opacity="0">
          <animate attributeName="cy" values={rises ? '92;14' : '10;90'} dur={s.d} begin={s.delay} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0.9;0" dur={s.d} begin={s.delay} repeatCount="indefinite" />
          <animate attributeName="cx" values={`${s.x};${s.x + 6};${s.x - 4};${s.x}`} dur={s.d} begin={s.delay} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  );
};

const Defs: React.FC<{ uid: string; s: Spec }> = ({ uid, s }) => (
  <defs>
    <radialGradient id={`bg${uid}`} cx="50%" cy="40%" r="78%">
      <stop offset="0%" stopColor={s.accent} stopOpacity="0.28" />
      <stop offset="42%" stopColor="#0a0911" />
      <stop offset="100%" stopColor="#030305" />
    </radialGradient>
    <radialGradient id={`aura${uid}`} cx="50%" cy="38%" r="42%">
      <stop offset="0%" stopColor={s.accent} stopOpacity="0.5" />
      <stop offset="100%" stopColor={s.accent} stopOpacity="0" />
    </radialGradient>
    <linearGradient id={`body${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#16161e" />
      <stop offset="60%" stopColor="#0a0a0f" />
      <stop offset="100%" stopColor="#050506" />
    </linearGradient>
    <linearGradient id={`rim${uid}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor={s.accent2} stopOpacity="0.95" />
      <stop offset="55%" stopColor={s.accent} stopOpacity="0.4" />
      <stop offset="100%" stopColor={s.accent} stopOpacity="0.05" />
    </linearGradient>
    <linearGradient id={`flame${uid}`} x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stopColor={s.accent} stopOpacity="0.1" />
      <stop offset="60%" stopColor={s.accent} stopOpacity="0.85" />
      <stop offset="100%" stopColor="#fff7ed" stopOpacity="0.95" />
    </linearGradient>
    <filter id={`glow${uid}`} x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="1.3" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

/* --------------------------------- bodies --------------------------------- */

const wraith = (uid: string, s: Spec) => (
  <g>
    {/* tattered shroud */}
    <path d="M50 20 C39 20 32 28 31 40 C30 54 27 68 25 84 C29 79 33 86 37 81 C41 87 45 80 50 87 C55 80 59 87 63 81 C67 86 71 79 75 84 C73 68 70 54 69 40 C68 28 61 20 50 20 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.9" />
    {/* hood void */}
    <ellipse cx="50" cy="36" rx="11" ry="13" fill="#020203" />
    <path d="M39 33 C42 22 58 22 61 33 C58 27 42 27 39 33 Z" fill={`url(#rim${uid})`} opacity="0.7" />
    {/* drifting wisps */}
    <path d="M31 46 C22 50 20 60 26 66" fill="none" stroke={s.accent} strokeWidth="0.7" opacity="0.5">
      <animate attributeName="opacity" values="0.2;0.6;0.2" dur="4s" repeatCount="indefinite" />
    </path>
    <path d="M69 46 C78 50 80 60 74 66" fill="none" stroke={s.accent} strokeWidth="0.7" opacity="0.5">
      <animate attributeName="opacity" values="0.6;0.2;0.6" dur="4s" repeatCount="indefinite" />
    </path>
    <Eyes uid={uid} cx1={46} cx2={54} cy={36} color={s.eye} />
  </g>
);

const ghoul = (uid: string, s: Spec) => (
  <g>
    {/* hunched gaunt torso */}
    <path d="M50 34 C41 34 36 41 36 50 C32 56 30 70 33 86 C40 80 44 88 50 82 C56 88 60 80 67 86 C70 70 68 56 64 50 C64 41 59 34 50 34 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    {/* ribs */}
    <path d="M44 54 H56 M43 60 H57 M44 66 H56" stroke={s.accent} strokeWidth="0.5" opacity="0.4" />
    {/* clawed arms */}
    <path d="M36 50 C26 56 23 66 25 76 M25 76 l-2 4 M27 75 l-1 5 M29 74 l0 5" fill="none" stroke={`url(#rim${uid})`} strokeWidth="1" />
    <path d="M64 50 C74 56 77 66 75 76 M75 76 l2 4 M73 75 l1 5 M71 74 l0 5" fill="none" stroke={`url(#rim${uid})`} strokeWidth="1" />
    {/* skull head */}
    <path d="M50 18 C43 18 39 24 39 31 C39 37 44 41 50 41 C56 41 61 37 61 31 C61 24 57 18 50 18 Z" fill="#0d0d10" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    {/* gaping maw */}
    <path d="M45 35 L50 40 L55 35 Z" fill="#020203" />
    <Eyes uid={uid} cx1={46} cx2={54} cy={29} r={1.4} color={s.eye} />
  </g>
);

const beast = (uid: string, s: Spec) => (
  <g>
    {/* hulking shoulders */}
    <path d="M50 40 C36 40 27 48 26 62 C25 74 30 84 38 86 C44 80 56 80 62 86 C70 84 75 74 74 62 C73 48 64 40 50 40 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    {/* bestial head */}
    <path d="M50 24 C43 24 38 30 38 38 C38 45 43 49 50 49 C57 49 62 45 62 38 C62 30 57 24 50 24 Z" fill="#101015" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    {/* curved horns */}
    <path d="M40 28 C30 22 27 12 32 6 C33 14 38 20 44 24" fill="#15110a" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    <path d="M60 28 C70 22 73 12 68 6 C67 14 62 20 56 24" fill="#15110a" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    {/* fanged snout */}
    <path d="M44 43 L50 50 L56 43 Z" fill="#020203" />
    <path d="M46 43 l1 4 M50 43 l0 5 M54 43 l-1 4" stroke="#e7e5e4" strokeWidth="0.5" />
    <Eyes uid={uid} cx1={45} cx2={55} cy={36} color={s.eye} />
  </g>
);

const cultist = (uid: string, s: Spec) => (
  <g>
    {/* robe */}
    <path d="M50 26 C40 26 34 33 33 44 C31 58 28 72 27 86 H73 C72 72 69 58 67 44 C66 33 60 26 50 26 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    <path d="M50 30 V86" stroke={s.accent} strokeWidth="0.4" opacity="0.3" />
    {/* peaked hood */}
    <path d="M50 14 C42 16 37 24 38 34 C42 30 46 29 50 29 C54 29 58 30 62 34 C63 24 58 16 50 14 Z" fill="#0c0c12" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    <ellipse cx="50" cy="30" rx="7" ry="6" fill="#020203" />
    {/* sigil candle */}
    <circle cx="50" cy="62" r="5" fill="none" stroke={s.accent} strokeWidth="0.6" opacity="0.7">
      <animate attributeName="opacity" values="0.3;0.8;0.3" dur="3s" repeatCount="indefinite" />
    </circle>
    <path d="M50 59 L52 62 L50 65 L48 62 Z" fill={s.accent} opacity="0.8" />
    <Eyes uid={uid} cx1={47} cx2={53} cy={30} r={1.3} color={s.eye} />
  </g>
);

const vampire = (uid: string, s: Spec) => (
  <g>
    {/* sweeping cape */}
    <path d="M50 30 C38 30 30 26 22 34 C28 40 30 64 26 86 C40 78 60 78 74 86 C70 64 72 40 78 34 C70 26 62 30 50 30 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    {/* high collar */}
    <path d="M40 34 L50 28 L60 34 L56 44 L44 44 Z" fill="#0e0e14" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    {/* pale face */}
    <ellipse cx="50" cy="26" rx="8" ry="9" fill="#d6d3d1" opacity="0.85" />
    <path d="M46 31 q4 4 8 0" fill="none" stroke="#7f1d1d" strokeWidth="0.6" />
    <path d="M47 31 l0 2 M53 31 l0 2" stroke="#fff" strokeWidth="0.6" />
    <Eyes uid={uid} cx1={47} cx2={53} cy={25} r={1.3} color={s.eye} />
  </g>
);

const revenant = (uid: string, s: Spec) => (
  <g>
    {/* battered armour */}
    <path d="M50 32 C40 32 33 39 33 50 C30 58 30 74 34 86 H66 C70 74 70 58 67 50 C67 39 60 32 50 32 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.9" />
    <path d="M50 40 V82 M40 52 H60 M42 64 H58" stroke={s.accent} strokeWidth="0.4" opacity="0.4" />
    {/* spiked pauldrons */}
    <path d="M33 44 l-7 -4 5 9 Z M67 44 l7 -4 -5 9 Z" fill="#101015" stroke={`url(#rim${uid})`} strokeWidth="0.6" />
    {/* helm */}
    <path d="M50 16 C44 16 40 22 40 30 C40 36 44 40 50 40 C56 40 60 36 60 30 C60 22 56 16 50 16 Z" fill="#101015" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    <path d="M50 24 V40" stroke="#020203" strokeWidth="1.2" />
    {/* broken blade */}
    <path d="M72 78 L70 50 L74 50 L75 70 L73 72 L74 76 Z" fill={`url(#rim${uid})`} opacity="0.8" />
    <Eyes uid={uid} cx1={46} cx2={54} cy={28} r={1.4} color={s.eye} />
  </g>
);

const shade = (uid: string, s: Spec) => (
  <g>
    <path d="M50 24 C36 26 30 42 32 60 C33 74 30 82 27 88 C40 82 44 88 50 84 C56 88 60 82 73 88 C70 82 67 74 68 60 C70 42 64 26 50 24 Z"
      fill="#050507" stroke={`url(#rim${uid})`} strokeWidth="0.8" opacity="0.95">
      <animate attributeName="d"
        values="M50 24 C36 26 30 42 32 60 C33 74 30 82 27 88 C40 82 44 88 50 84 C56 88 60 82 73 88 C70 82 67 74 68 60 C70 42 64 26 50 24 Z;M50 26 C37 27 29 43 33 61 C34 73 31 83 28 88 C41 81 45 87 50 85 C55 87 59 81 72 88 C69 83 66 73 67 61 C71 43 63 27 50 26 Z;M50 24 C36 26 30 42 32 60 C33 74 30 82 27 88 C40 82 44 88 50 84 C56 88 60 82 73 88 C70 82 67 74 68 60 C70 42 64 26 50 24 Z"
        dur="6s" repeatCount="indefinite" />
    </path>
    <Eyes uid={uid} cx1={45} cx2={55} cy={40} r={2} color={s.eye} />
  </g>
);

/* ---- bosses (larger, crowned, more ornate) ---- */

const lich = (uid: string, s: Spec) => (
  <g>
    {/* ragged sorcerer robe */}
    <path d="M50 28 C37 28 30 36 29 48 C26 62 23 76 22 88 H78 C77 76 74 62 71 48 C70 36 63 28 50 28 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.9" />
    {/* floating skull head */}
    <path d="M50 14 C42 14 37 21 37 30 C37 35 40 39 44 41 L44 46 L48 43 L52 43 L56 46 L56 41 C60 39 63 35 63 30 C63 21 58 14 50 14 Z" fill="#e7e5e4" opacity="0.9" />
    <ellipse cx="45" cy="29" rx="3" ry="3.4" fill="#020203" />
    <ellipse cx="55" cy="29" rx="3" ry="3.4" fill="#020203" />
    <Eyes uid={uid} cx1={45} cx2={55} cy={29} r={1.5} color={s.eye} />
    <path d="M46 37 l1 4 M50 37 l0 4 M54 37 l-1 4" stroke="#020203" strokeWidth="0.7" />
    {/* jagged crown */}
    <path d="M40 16 L42 8 L46 14 L50 6 L54 14 L58 8 L60 16 Z" fill="#1a1407" stroke={s.accent} strokeWidth="0.6" />
    {/* conjured flame */}
    <path d="M26 56 C20 50 22 42 28 40 C26 46 30 50 33 52 Z" fill={`url(#flame${uid})`}>
      <animate attributeName="opacity" values="0.6;1;0.6" dur="1.6s" repeatCount="indefinite" />
    </path>
    <path d="M74 56 C80 50 78 42 72 40 C74 46 70 50 67 52 Z" fill={`url(#flame${uid})`}>
      <animate attributeName="opacity" values="1;0.6;1" dur="1.6s" repeatCount="indefinite" />
    </path>
  </g>
);

const hellknight = (uid: string, s: Spec) => (
  <g>
    {/* massive plated body */}
    <path d="M50 34 C36 34 26 42 25 56 C24 70 28 84 36 88 C42 82 58 82 64 88 C72 84 76 70 75 56 C74 42 64 34 50 34 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="1" />
    <path d="M50 42 V86 M38 56 H62 M40 70 H60" stroke={s.accent} strokeWidth="0.5" opacity="0.5" />
    {/* spiked pauldrons */}
    <path d="M25 50 l-9 -6 3 8 -6 1 8 6 Z" fill="#120c0c" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    <path d="M75 50 l9 -6 -3 8 6 1 -8 6 Z" fill="#120c0c" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    {/* horned great helm */}
    <path d="M50 14 C43 14 39 21 39 30 C39 37 44 41 50 41 C56 41 61 37 61 30 C61 21 57 14 50 14 Z" fill="#100b0b" stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    <path d="M41 24 C31 18 28 8 33 3 C34 12 39 18 45 22 Z" fill="#15100a" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    <path d="M59 24 C69 18 72 8 67 3 C66 12 61 18 55 22 Z" fill="#15100a" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    <path d="M44 32 L50 36 L56 32" fill="none" stroke="#020203" strokeWidth="1" />
    <Eyes uid={uid} cx1={45} cx2={55} cy={28} r={1.7} color={s.eye} />
    {/* flaming greatsword */}
    <path d="M82 86 L80 44 L84 44 L82 86 Z" fill="#3f3f46" stroke={`url(#rim${uid})`} strokeWidth="0.5" />
    <rect x="78" y="44" width="8" height="2.5" fill="#3f3f46" />
    <path d="M82 44 C77 38 79 30 84 28 C82 34 86 38 82 44 Z" fill={`url(#flame${uid})`}>
      <animate attributeName="opacity" values="0.7;1;0.7" dur="1.3s" repeatCount="indefinite" />
    </path>
  </g>
);

const behemoth = (uid: string, s: Spec) => (
  <g>
    {/* outstretched wings */}
    <path d="M30 44 C14 36 4 42 6 56 C16 52 22 56 30 60 Z" fill="#0c0a0a" stroke={`url(#rim${uid})`} strokeWidth="0.7" opacity="0.9" />
    <path d="M70 44 C86 36 96 42 94 56 C84 52 78 56 70 60 Z" fill="#0c0a0a" stroke={`url(#rim${uid})`} strokeWidth="0.7" opacity="0.9" />
    <path d="M14 40 l-3 18 M22 42 l-2 18 M86 40 l3 18 M78 42 l2 18" stroke={`url(#rim${uid})`} strokeWidth="0.5" opacity="0.6" />
    {/* molten hulk */}
    <path d="M50 36 C36 36 27 45 27 58 C26 72 31 86 39 90 C44 84 56 84 61 90 C69 86 74 72 73 58 C73 45 64 36 50 36 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="1" />
    {/* lava cracks */}
    <path d="M50 46 L46 58 L52 66 L48 80 M50 46 L56 58 L50 66 L54 80" fill="none" stroke={s.accent} strokeWidth="0.9" opacity="0.85">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="2.4s" repeatCount="indefinite" />
    </path>
    {/* horned maw head */}
    <path d="M50 16 C42 16 37 23 37 32 C37 40 43 45 50 45 C57 45 63 40 63 32 C63 23 58 16 50 16 Z" fill="#0f0a0a" stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    <path d="M40 22 C30 14 28 6 34 2 C35 10 40 16 46 20 Z" fill="#16100a" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    <path d="M60 22 C70 14 72 6 66 2 C65 10 60 16 54 20 Z" fill="#16100a" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    <path d="M43 38 L50 44 L57 38 Z" fill="#020203" />
    <path d="M45 38 l1 4 M50 38 l0 5 M55 38 l-1 4" stroke="#fdba74" strokeWidth="0.6" />
    <Eyes uid={uid} cx1={45} cx2={55} cy={31} r={1.9} color={s.eye} />
  </g>
);

/* ---- npcs ---- */

const seer = (uid: string, s: Spec) => (
  <g>
    {/* mystic robe */}
    <path d="M50 30 C41 30 35 37 34 47 C32 60 30 74 29 86 H71 C70 74 68 60 66 47 C65 37 59 30 50 30 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    {/* draped hood */}
    <path d="M50 14 C41 16 35 25 37 36 C41 31 46 30 50 30 C54 30 59 31 63 36 C65 25 59 16 50 14 Z" fill="#0d0d13" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    {/* shadowed face + blindfold */}
    <ellipse cx="50" cy="29" rx="7" ry="7.5" fill="#1c1b22" />
    <rect x="42" y="26" width="16" height="4" rx="2" fill="#0a0a0f" />
    {/* glowing third eye */}
    <g filter={`url(#glow${uid})`}>
      <path d="M44 22 Q50 18 56 22 Q50 26 44 22 Z" fill={s.eye}>
        <animate attributeName="opacity" values="0.6;1;0.6" dur="3s" repeatCount="indefinite" />
      </path>
      <circle cx="50" cy="22" r="1.3" fill="#fff" />
    </g>
    {/* divining orbs */}
    <circle cx="34" cy="60" r="3" fill={s.accent} opacity="0.6">
      <animate attributeName="cy" values="60;56;60" dur="4s" repeatCount="indefinite" />
    </circle>
    <circle cx="66" cy="64" r="2.4" fill={s.accent} opacity="0.5">
      <animate attributeName="cy" values="64;60;64" dur="5s" repeatCount="indefinite" />
    </circle>
  </g>
);

const merchant = (uid: string, s: Spec) => (
  <g>
    {/* heavy travel cloak */}
    <path d="M50 30 C39 30 32 37 31 48 C29 62 27 75 26 86 H74 C73 75 71 62 69 48 C68 37 61 30 50 30 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    {/* wide-brimmed hat */}
    <path d="M30 26 Q50 30 70 26 Q60 24 60 20 Q50 12 40 20 Q40 24 30 26 Z" fill="#0e0c14" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    {/* shadowed grin */}
    <ellipse cx="50" cy="27" rx="6" ry="5" fill="#16141c" />
    <path d="M46 28 q4 3 8 0" fill="none" stroke={s.accent2} strokeWidth="0.6" />
    <Eyes uid={uid} cx1={47} cx2={53} cy={26} r={1.2} color={s.eye} />
    {/* glowing wares */}
    <circle cx="36" cy="58" r="3.4" fill="none" stroke={s.accent} strokeWidth="0.7" opacity="0.8" />
    <circle cx="36" cy="58" r="1.4" fill={s.accent} opacity="0.7">
      <animate attributeName="opacity" values="0.4;1;0.4" dur="2.6s" repeatCount="indefinite" />
    </circle>
    <path d="M62 54 l3 4 -3 4 -3 -4 Z" fill={s.accent2} opacity="0.8" />
    <path d="M50 64 l1.5 3 3 .4 -2 2 .6 3 -3 -1.6 -3 1.6 .6 -3 -2 -2 3 -.4 Z" fill="#fcd34d" opacity="0.55" />
  </g>
);

const wanderer = (uid: string, s: Spec) => (
  <g>
    {/* travel-worn cloak */}
    <path d="M50 28 C40 28 34 35 33 46 C31 60 29 74 28 86 H72 C71 74 69 60 67 46 C66 35 60 28 50 28 Z"
      fill={`url(#body${uid})`} stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    <path d="M50 32 V86" stroke={s.accent} strokeWidth="0.3" opacity="0.25" />
    {/* hood */}
    <path d="M50 14 C42 16 37 24 38 34 C42 29 46 28 50 28 C54 28 58 29 62 34 C63 24 58 16 50 14 Z" fill="#0d0d12" stroke={`url(#rim${uid})`} strokeWidth="0.7" />
    <ellipse cx="50" cy="28" rx="6" ry="6" fill="#15141b" />
    <Eyes uid={uid} cx1={47} cx2={53} cy={28} r={1.2} color={s.eye} />
    {/* raised lantern */}
    <line x1="24" y1="40" x2="24" y2="64" stroke={`url(#rim${uid})`} strokeWidth="0.8" />
    <rect x="20" y="64" width="8" height="9" rx="1.5" fill="#0c0c10" stroke={`url(#rim${uid})`} strokeWidth="0.6" />
    <circle cx="24" cy="68.5" r="2.4" fill={s.accent}>
      <animate attributeName="opacity" values="0.5;1;0.5" dur="2.2s" repeatCount="indefinite" />
    </circle>
  </g>
);

/* ------------------------------- registry --------------------------------- */

const SPECS: Record<string, Spec> = {
  // monsters
  wraith:   { accent: '#60a5fa', accent2: '#a5b4fc', eye: '#bae6fd', effect: 'void',  body: wraith },
  ghoul:    { accent: '#4ade80', accent2: '#bbf7d0', eye: '#a3e635', effect: 'spore', body: ghoul },
  beast:    { accent: '#f59e0b', accent2: '#fcd34d', eye: '#fde047', effect: 'ash',   body: beast },
  cultist:  { accent: '#dc2626', accent2: '#fca5a5', eye: '#f87171', effect: 'ember', body: cultist },
  vampire:  { accent: '#ef4444', accent2: '#fda4af', eye: '#f43f5e', effect: 'ember', body: vampire },
  revenant: { accent: '#94a3b8', accent2: '#e2e8f0', eye: '#67e8f9', effect: 'ash',   body: revenant },
  shade:    { accent: '#7c3aed', accent2: '#c4b5fd', eye: '#a78bfa', effect: 'void',  body: shade },
  // bosses
  lich:       { accent: '#38bdf8', accent2: '#e0f2fe', eye: '#7dd3fc', effect: 'void',  body: lich },
  hellknight: { accent: '#f97316', accent2: '#fca5a5', eye: '#ef4444', effect: 'ember', body: hellknight },
  behemoth:   { accent: '#f97316', accent2: '#fb7185', eye: '#fde047', effect: 'ember', body: behemoth },
  // npcs
  seer:     { accent: '#22d3ee', accent2: '#a5f3fc', eye: '#67e8f9', effect: 'void',  body: seer },
  merchant: { accent: '#a855f7', accent2: '#fcd34d', eye: '#d8b4fe', effect: 'holy',  body: merchant },
  wanderer: { accent: '#fbbf24', accent2: '#fde68a', eye: '#fcd34d', effect: 'holy',  body: wanderer },
};

interface CreatureArtProps {
  art: string;
  className?: string;
  /** Disables drifting particles for tiny grid tokens where they'd be invisible/costly. */
  minimal?: boolean;
}

const CreatureArt: React.FC<CreatureArtProps> = ({ art, className, minimal }) => {
  const spec = SPECS[art] ?? SPECS.shade;
  const rawId = React.useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={className}
      xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`${art} portrait`}>
      <Defs uid={uid} s={spec} />
      <rect x="0" y="0" width="100" height="100" fill={`url(#bg${uid})`} />
      <ellipse cx="50" cy="40" rx="36" ry="36" fill={`url(#aura${uid})`}>
        <animate attributeName="opacity" values="0.7;1;0.7" dur="4.5s" repeatCount="indefinite" />
      </ellipse>
      {spec.body(uid, spec)}
      {!minimal && <Particles uid={uid} effect={spec.effect} />}
      {/* ground shadow */}
      <ellipse cx="50" cy="92" rx="26" ry="4" fill="#000" opacity="0.55" />
    </svg>
  );
};

export default CreatureArt;

/* ------------------------------ loot icons -------------------------------- */

export const ItemArt: React.FC<{ art: string; className?: string }> = ({ art, className }) => {
  const rawId = React.useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const map: Record<string, { glow: string; el: React.ReactNode }> = {
    potion: {
      glow: '#ef4444',
      el: (
        <g>
          <path d="M44 24 H56 V32 L62 44 C66 54 62 78 50 78 C38 78 34 54 38 44 L44 32 Z" fill="#1a1a22" stroke="#ef4444" strokeWidth="1.5" />
          <path d="M40 52 C44 50 56 50 60 52 C62 66 58 74 50 74 C42 74 38 66 40 52 Z" fill="#ef4444" opacity="0.7" />
          <rect x="42" y="18" width="16" height="7" rx="2" fill="#3f3f46" />
          <circle cx="46" cy="60" r="1.4" fill="#fff" opacity="0.8" />
        </g>
      ),
    },
    whetstone: {
      glow: '#94a3b8',
      el: (
        <g>
          <path d="M28 56 L60 30 L74 40 L42 70 Z" fill="#2a2a33" stroke="#cbd5e1" strokeWidth="1.5" />
          <path d="M34 54 L60 34" stroke="#e2e8f0" strokeWidth="1" opacity="0.7" />
          <path d="M60 30 l4 -6 4 10 -6 6 Z" fill="#cbd5e1" opacity="0.6" />
        </g>
      ),
    },
    eclipse: {
      glow: '#a855f7',
      el: (
        <g>
          <path d="M50 14 L54 56 L50 78 L46 56 Z" fill="#18181f" stroke="#a855f7" strokeWidth="1.5" />
          <path d="M50 16 L52 56 L50 74 Z" fill="#c084fc" opacity="0.6" />
          <rect x="40" y="56" width="20" height="4" rx="1.5" fill="#3f3f46" />
          <rect x="47" y="60" width="6" height="14" rx="1.5" fill="#3f3f46" />
          <circle cx="50" cy="40" r="20" fill="none" stroke="#a855f7" strokeWidth="0.6" opacity="0.4">
            <animate attributeName="opacity" values="0.2;0.6;0.2" dur="3s" repeatCount="indefinite" />
          </circle>
        </g>
      ),
    },
    ring: {
      glow: '#f43f5e',
      el: (
        <g>
          <circle cx="50" cy="54" r="18" fill="none" stroke="#3f3f46" strokeWidth="5" />
          <circle cx="50" cy="54" r="18" fill="none" stroke="#7f1d1d" strokeWidth="2" />
          <path d="M50 24 l6 10 -6 8 -6 -8 Z" fill="#f43f5e">
            <animate attributeName="opacity" values="0.6;1;0.6" dur="2.4s" repeatCount="indefinite" />
          </path>
          <circle cx="50" cy="32" r="2" fill="#fff" opacity="0.8" />
        </g>
      ),
    },
  };
  const item = map[art] ?? map.potion;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className={className}
      xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`${art} icon`}>
      <defs>
        <radialGradient id={`ig${uid}`} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor={item.glow} stopOpacity="0.35" />
          <stop offset="100%" stopColor={item.glow} stopOpacity="0" />
        </radialGradient>
        <filter id={`if${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.1" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect x="0" y="0" width="100" height="100" fill={`url(#ig${uid})`} />
      <g filter={`url(#if${uid})`}>{item.el}</g>
    </svg>
  );
};

/* ----------------------------- biome backdrops ---------------------------- */

const BACKDROPS: Record<string, (uid: string, accent: string) => React.ReactNode> = {
  forest: (uid, accent) => (
    <g>
      <circle cx="78" cy="22" r="13" fill="#cbd5e1" opacity="0.12" />
      <circle cx="78" cy="22" r="9" fill="#e2e8f0" opacity="0.08" />
      {/* gnarled trees */}
      {[8, 24, 40, 60, 78, 92].map((x, i) => (
        <g key={i} opacity={0.8 - i * 0.04}>
          <path d={`M${x} 100 L${x} ${40 + (i % 3) * 6} C${x - 5} ${30 + (i % 2) * 5} ${x - 9} ${28} ${x - 12} ${24}`}
            fill="none" stroke="#0a0d0a" strokeWidth={2 + (i % 2)} />
          <path d={`M${x} ${55 - (i % 3) * 4} C${x + 5} ${45} ${x + 9} ${42} ${x + 13} ${38}`} fill="none" stroke="#0a0d0a" strokeWidth="1.5" />
          <path d={`M${x} ${68} C${x - 4} ${60} ${x - 8} ${58} ${x - 11} ${54}`} fill="none" stroke="#0a0d0a" strokeWidth="1.2" />
        </g>
      ))}
    </g>
  ),
  caves: (uid, accent) => (
    <g>
      {/* stalactites */}
      {[6, 18, 30, 44, 58, 72, 86, 96].map((x, i) => (
        <path key={i} d={`M${x - 4} 0 L${x + 4} 0 L${x} ${14 + (i % 4) * 8} Z`} fill="#0c0c14" opacity="0.85" />
      ))}
      {/* stalagmites */}
      {[12, 36, 64, 88].map((x, i) => (
        <path key={i} d={`M${x - 6} 100 L${x + 6} 100 L${x} ${74 - (i % 3) * 8} Z`} fill="#0a0a10" />
      ))}
      {/* glow pools */}
      <ellipse cx="50" cy="96" rx="40" ry="5" fill={accent} opacity="0.12" />
      <ellipse cx="26" cy="92" rx="10" ry="3" fill={accent} opacity="0.18" />
      <ellipse cx="74" cy="94" rx="12" ry="3" fill={accent} opacity="0.16" />
    </g>
  ),
  castle: (uid, accent) => (
    <g>
      <circle cx="50" cy="20" r="16" fill={accent} opacity="0.16" />
      <circle cx="50" cy="20" r="11" fill={accent} opacity="0.12" />
      {/* broken spires */}
      {[10, 26, 50, 74, 90].map((x, i) => {
        const h = 44 + (i % 3) * 10;
        return (
          <g key={i}>
            <rect x={x - 6} y={100 - h} width="12" height={h} fill="#0b0a10" />
            <path d={`M${x - 6} ${100 - h} L${x - 6} ${100 - h - 8} L${x - 3} ${100 - h - 3} L${x} ${100 - h - 9} L${x + 3} ${100 - h - 3} L${x + 6} ${100 - h - 8} L${x + 6} ${100 - h} Z`} fill="#0b0a10" />
            <rect x={x - 1.5} y={100 - h + 8} width="3" height="7" rx="1.5" fill={accent} opacity="0.4" />
          </g>
        );
      })}
    </g>
  ),
};

export const BiomeBackdrop: React.FC<{ variant: string; accent: string; className?: string }> =
({ variant, accent, className }) => {
  const rawId = React.useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const draw = BACKDROPS[variant] ?? BACKDROPS.forest;
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className={className}
      xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id={`sky${uid}`} cx="50%" cy="20%" r="90%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.18" />
          <stop offset="45%" stopColor="#07060b" />
          <stop offset="100%" stopColor="#020203" />
        </radialGradient>
        <linearGradient id={`fog${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={accent} stopOpacity="0.14" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="100" height="100" fill={`url(#sky${uid})`} />
      {draw(uid, accent)}
      <rect x="0" y="55" width="100" height="45" fill={`url(#fog${uid})`} />
    </svg>
  );
};
