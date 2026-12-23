// --- 18 SUB-RANKS (6 MAJOR LEAGUES × 3 DIVISIONS) ---
const RANK_TIERS = [
  {
    id: "rookie_1",
    league: "rookie",
    name: "Rookie I",
    minXp: 0,
    div: 1,
    medalRate: 0,
    color: "#cd7f32",
  },
  {
    id: "rookie_2",
    league: "rookie",
    name: "Rookie II",
    minXp: 150,
    div: 2,
    medalRate: 0,
    color: "#cd7f32",
  },
  {
    id: "rookie_3",
    league: "rookie",
    name: "Rookie III",
    minXp: 300,
    div: 3,
    medalRate: 0,
    color: "#cd7f32",
  },

  {
    id: "veteran_1",
    league: "veteran",
    name: "Veteran I",
    minXp: 500,
    div: 1,
    medalRate: 25,
    color: "#94a3b8",
  },
  {
    id: "veteran_2",
    league: "veteran",
    name: "Veteran II",
    minXp: 750,
    div: 2,
    medalRate: 25,
    color: "#94a3b8",
  },
  {
    id: "veteran_3",
    league: "veteran",
    name: "Veteran III",
    minXp: 1000,
    div: 3,
    medalRate: 25,
    color: "#94a3b8",
  },

  {
    id: "pro_1",
    league: "pro",
    name: "Pro I",
    minXp: 1300,
    div: 1,
    medalRate: 50,
    color: "#fbbf24",
  },
  {
    id: "pro_2",
    league: "pro",
    name: "Pro II",
    minXp: 1650,
    div: 2,
    medalRate: 50,
    color: "#fbbf24",
  },
  {
    id: "pro_3",
    league: "pro",
    name: "Pro III",
    minXp: 2000,
    div: 3,
    medalRate: 50,
    color: "#fbbf24",
  },

  {
    id: "master_1",
    league: "master",
    name: "Master I",
    minXp: 2400,
    div: 1,
    medalRate: 100,
    color: "#22d3ee",
  },
  {
    id: "master_2",
    league: "master",
    name: "Master II",
    minXp: 2900,
    div: 2,
    medalRate: 100,
    color: "#22d3ee",
  },
  {
    id: "master_3",
    league: "master",
    name: "Master III",
    minXp: 3400,
    div: 3,
    medalRate: 100,
    color: "#22d3ee",
  },

  {
    id: "legend_1",
    league: "legend",
    name: "Legend I",
    minXp: 4000,
    div: 1,
    medalRate: 200,
    color: "#f87171",
  },
  {
    id: "legend_2",
    league: "legend",
    name: "Legend II",
    minXp: 4700,
    div: 2,
    medalRate: 200,
    color: "#f87171",
  },
  {
    id: "legend_3",
    league: "legend",
    name: "Legend III",
    minXp: 5500,
    div: 3,
    medalRate: 200,
    color: "#f87171",
  },

  {
    id: "gm_1",
    league: "gm",
    name: "Grand Master I",
    minXp: 6500,
    div: 1,
    medalRate: 400,
    color: "#c084fc",
  },
  {
    id: "gm_2",
    league: "gm",
    name: "Grand Master II",
    minXp: 8000,
    div: 2,
    medalRate: 400,
    color: "#c084fc",
  },
  {
    id: "gm_3",
    league: "gm",
    name: "Grand Master III",
    minXp: 10000,
    div: 3,
    medalRate: 400,
    color: "#e879f9",
  },
];

// --- CUSTOM VECTOR SVG RANK EMBLEM GENERATOR ---
function getRankSVG(league, div = 1, size = 56) {
  const stars = "★".repeat(div);
  const gid = "gmG_" + Math.random().toString(36).slice(2, 7);
  const designs = {
    rookie: `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><polygon points="32,4 56,16 52,46 32,60 12,46 8,16" fill="#451a03" stroke="#cd7f32" stroke-width="3"/><text x="32" y="36" text-anchor="middle" fill="#fbbf24" font-size="20" font-weight="bold">Σ</text><text x="32" y="50" text-anchor="middle" fill="#fed7aa" font-size="9">${stars}</text></svg>`,
    veteran: `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><path d="M6,20 L18,26 L18,40 L6,34 Z M58,20 L46,26 L46,40 L58,34 Z" fill="#64748b"/><polygon points="32,4 52,16 48,46 32,60 16,46 12,16" fill="#1e293b" stroke="#cbd5e1" stroke-width="3"/><text x="32" y="36" text-anchor="middle" fill="#f8fafc" font-size="20" font-weight="bold">π</text><text x="32" y="50" text-anchor="middle" fill="#cbd5e1" font-size="9">${stars}</text></svg>`,
    pro: `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><polygon points="32,3 55,14 58,42 32,61 6,42 9,14" fill="#422006" stroke="#fbbf24" stroke-width="3.5"/><circle cx="32" cy="31" r="16" fill="none" stroke="#fde047" stroke-width="1.5" stroke-dasharray="3,2"/><text x="32" y="37" text-anchor="middle" fill="#fef08a" font-size="20" font-weight="bold">∫</text><text x="32" y="53" text-anchor="middle" fill="#fbbf24" font-size="10">${stars}</text></svg>`,
    master: `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><polygon points="32,2 58,17 58,47 32,62 6,47 6,17" fill="#083344" stroke="#22d3ee" stroke-width="3.5"/><polygon points="32,10 50,21 50,43 32,54 14,43 14,21" fill="none" stroke="#67e8f9" stroke-width="1.5"/><text x="32" y="37" text-anchor="middle" fill="#a5f3fc" font-size="19" font-weight="bold">Δ</text><text x="32" y="51" text-anchor="middle" fill="#22d3ee" font-size="10">${stars}</text></svg>`,
    legend: `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><path d="M16,12 L24,4 L32,11 L40,4 L48,12 L46,18 L18,18 Z" fill="#ef4444"/><polygon points="32,16 56,24 50,50 32,62 14,50 8,24" fill="#450a0a" stroke="#f87171" stroke-width="3.5"/><text x="32" y="42" text-anchor="middle" fill="#fecaca" font-size="20" font-weight="bold">Ω</text><text x="32" y="55" text-anchor="middle" fill="#fca5a5" font-size="10">${stars}</text></svg>`,
    gm: `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><path d="M4,18 L18,24 L18,44 L4,36 Z M60,18 L46,24 L46,44 L60,36 Z" fill="#c084fc"/><path d="M18,12 L25,3 L32,10 L39,3 L46,12 Z" fill="#fde047"/><polygon points="32,12 54,22 48,50 32,62 16,50 10,22" fill="#1e1b4b" stroke="#38bdf8" stroke-width="4"/><text x="32" y="41" text-anchor="middle" fill="#f5d0fe" font-size="21" font-weight="bold">∞</text><text x="32" y="55" text-anchor="middle" fill="#fde047" font-size="10">${stars}</text></svg>`,
  };
  return designs[league] || designs.rookie;
}

// --- SHOP CATALOG (AVATARS, EMBLEM AURAS, THEMES, FONTS, TEXT EFFECTS) ---
const SHOP_ITEMS = {
  avatars: [
    {
      id: "av_sigma",
      label: "Σ",
      name: "Sigma Symbol",
      cost: 0,
      reqLeague: "rookie",
    },
    {
      id: "av_pi",
      label: "π",
      name: "Pi Constant",
      cost: 50,
      reqLeague: "rookie",
    },
    {
      id: "av_inf",
      label: "∞",
      name: "Infinity",
      cost: 100,
      reqLeague: "veteran",
    },
    {
      id: "av_delta",
      label: "Δ",
      name: "Discriminant Δ",
      cost: 100,
      reqLeague: "veteran",
    },
    {
      id: "av_theta",
      label: "θ",
      name: "Angle θ",
      cost: 120,
      reqLeague: "veteran",
    },
    { id: "av_int", label: "∫", name: "Integral", cost: 200, reqLeague: "pro" },
    {
      id: "av_omega",
      label: "Ω",
      name: "Omega Crest",
      cost: 250,
      reqLeague: "pro",
    },
    {
      id: "av_100",
      label: "100",
      name: "Century 100",
      cost: 300,
      reqLeague: "pro",
    },
    {
      id: "av_314",
      label: "3.14",
      name: "Pi Digits",
      cost: 350,
      reqLeague: "master",
    },
    {
      id: "av_dragon",
      label: "🐉",
      name: "Cyber Dragon",
      cost: 800,
      reqLeague: "legend",
    },
    {
      id: "av_crown",
      label: "👑",
      name: "Sovereign Crown",
      cost: 1500,
      reqLeague: "gm",
    },
    ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((ch) => ({
      id: "av_let_" + ch,
      label: ch,
      name: "Monogram " + ch,
      cost: 75,
      reqLeague: "rookie",
    })),
  ],
  auras: [
    {
      id: "aura_none",
      name: "Standard Shield",
      cssClass: "",
      cost: 0,
      reqLeague: "rookie",
    },
    {
      id: "aura_frost",
      name: "❄️ Frost Ice Aura",
      cssClass: "aura-frost",
      cost: 200,
      reqLeague: "veteran",
    },
    {
      id: "aura_fire",
      name: "🔥 Inferno Flame",
      cssClass: "aura-fire",
      cost: 450,
      reqLeague: "pro",
    },
    {
      id: "aura_plasma",
      name: "⚡ Blue Plasma Flame",
      cssClass: "aura-plasma",
      cost: 900,
      reqLeague: "master",
    },
    {
      id: "aura_glitch",
      name: "👾 Quantum Glitch",
      cssClass: "aura-glitch",
      cost: 1800,
      reqLeague: "legend",
    },
  ],
  themes: [
    {
      id: "theme_emerald",
      name: "Emerald Matrix (Default)",
      accent: "#10b981",
      cost: 0,
      reqLeague: "rookie",
    },
    {
      id: "theme_cyan",
      name: "Cyber Cyan",
      accent: "#06b6d4",
      cost: 150,
      reqLeague: "veteran",
    },
    {
      id: "theme_gold",
      name: "Royal Gold",
      accent: "#f59e0b",
      cost: 350,
      reqLeague: "pro",
    },
    {
      id: "theme_amethyst",
      name: "Amethyst Void",
      accent: "#a855f7",
      cost: 700,
      reqLeague: "master",
    },
    {
      id: "theme_sapphire",
      name: "Royal Sapphire",
      accent: "#3b82f6",
      cost: 1600,
      reqLeague: "legend",
    },

    {
      id: "theme_rgb",
      name: "🌈 Custom RGB Picker",
      accent: "#ec4899",
      cost: 2500,
      reqLeague: "gm",
    },
  ],
  fonts: [
    {
      id: "default",
      name: "System Clean",
      family: "'Inter', system-ui, sans-serif",
      cost: 0,
      reqLeague: "rookie",
    },
    {
      id: "orbitron",
      name: "Orbitron Cyber",
      family: "'Orbitron', sans-serif",
      cost: 150,
      reqLeague: "rookie",
    },
    {
      id: "mono",
      name: "Hacker Mono",
      family: "'JetBrains Mono', monospace",
      cost: 200,
      reqLeague: "rookie",
    },
    {
      id: "serif_bold",
      name: "Imperial Georgia",
      family: "Georgia, 'Times New Roman', serif",
      cost: 160,
      reqLeague: "rookie",
    },
    {
      id: "rajdhani",
      name: "Rajdhani Tactical",
      family: "'Rajdhani', sans-serif",
      cost: 180,
      reqLeague: "veteran",
    },
    {
      id: "space",
      name: "Space Grotesk",
      family: "'Space Grotesk', sans-serif",
      cost: 210,
      reqLeague: "veteran",
    },
    {
      id: "chakra",
      name: "Chakra Mecha",
      family: "'Chakra Petch', sans-serif",
      cost: 220,
      reqLeague: "veteran",
    },
    {
      id: "exo2",
      name: "Exo-2 Velocity",
      family: "'Exo 2', sans-serif",
      cost: 240,
      reqLeague: "pro",
    },
    {
      id: "righteous",
      name: "Righteous Neon",
      family: "'Righteous', sans-serif",
      cost: 250,
      reqLeague: "pro",
    },
    {
      id: "audiowide",
      name: "Audiowide Synth",
      family: "'Audiowide', sans-serif",
      cost: 260,
      reqLeague: "pro",
    },
    {
      id: "bebas",
      name: "Bebas Titan",
      family: "'Bebas Neue', sans-serif",
      cost: 270,
      reqLeague: "master",
    },
    {
      id: "russo",
      name: "Russo Heavy",
      family: "'Russo One', sans-serif",
      cost: 280,
      reqLeague: "master",
    },
    {
      id: "cinzel",
      name: "Royal Serif",
      family: "'Cinzel', serif",
      cost: 300,
      reqLeague: "master",
    },
    {
      id: "marker",
      name: "Street Marker",
      family: "'Permanent Marker', cursive",
      cost: 320,
      reqLeague: "legend",
    },
    {
      id: "cyber_italic",
      name: "Hyper Slant",
      family: "'Exo 2', sans-serif",
      cost: 350,
      reqLeague: "legend",
    },
    {
      id: "michroma",
      name: "Special Elite",
      family: "'Special Elite', monospace",
      cost: 400,
      reqLeague: "gm",
    },
  ],
  textEffects: [
    {
      id: "fx_none",
      name: "Clean White (Default)",
      cssClass: "",
      cost: 0,
      reqLeague: "rookie",
    },
    {
      id: "fx_cyan",
      name: "Neon Cyan Glow",
      cssClass: "fx-neon-cyan",
      cost: 150,
      reqLeague: "veteran",
    },
    {
      id: "fx_gold",
      name: "Solar Gold Shine",
      cssClass: "fx-gold-shine",
      cost: 350,
      reqLeague: "pro",
    },
    {
      id: "fx_aurora",
      name: "Aurora Multi-Gradient",
      cssClass: "fx-aurora",
      cost: 750,
      reqLeague: "master",
    },
    {
      id: "fx_glitch",
      name: "Cyber Glitch Split",
      cssClass: "fx-glitch",
      cost: 1400,
      reqLeague: "legend",
    },
    {
      id: "fx_cosmic",
      name: "👑 Cosmic Rainbow",
      cssClass: "fx-cosmic",
      cost: 2500,
      reqLeague: "gm",
    },
  ],
  emblems: [
    {
      id: "emb_default",
      name: "Auto Rank Shield (Default)",
      sym: "RANK",
      bg: "#1e293b",
      stroke: "#10b981",
      cost: 0,
      reqLeague: "rookie",
    },
    {
      id: "emb_euclid",
      name: "Euclid's Compass",
      sym: "📐",
      bg: "#1e293b",
      stroke: "#cd7f32",
      cost: 200,
      reqLeague: "rookie",
    },
    {
      id: "emb_golden",
      name: "Golden Ratio φ",
      sym: "φ",
      bg: "#422006",
      stroke: "#fbbf24",
      cost: 300,
      reqLeague: "rookie",
    },
    {
      id: "emb_fib",
      name: "Fibonacci Spiral",
      sym: "🌀",
      bg: "#0f172a",
      stroke: "#38bdf8",
      cost: 400,
      reqLeague: "veteran",
    },
    {
      id: "emb_euler",
      name: "Euler's Identity eⁱπ",
      sym: "eⁱπ",
      bg: "#1e1b4b",
      stroke: "#818cf8",
      cost: 500,
      reqLeague: "veteran",
    },
    {
      id: "emb_matrix",
      name: "Matrix Core",
      sym: "[M]",
      bg: "#064e3b",
      stroke: "#34d399",
      cost: 600,
      reqLeague: "veteran",
    },
    {
      id: "emb_atom",
      name: "Quantum Atom",
      sym: "⚛️",
      bg: "#083344",
      stroke: "#22d3ee",
      cost: 750,
      reqLeague: "pro",
    },
    {
      id: "emb_trident",
      name: "Poseidon Vector",
      sym: "🔱",
      bg: "#0c4a6e",
      stroke: "#38bdf8",
      cost: 900,
      reqLeague: "pro",
    },
    {
      id: "emb_dragon",
      name: "Cyber Dragon",
      sym: "🐉",
      bg: "#450a0a",
      stroke: "#f87171",
      cost: 1100,
      reqLeague: "pro",
    },
    {
      id: "emb_prism",
      name: "All-Seeing Prism",
      sym: "👁️",
      bg: "#312e81",
      stroke: "#a78bfa",
      cost: 1300,
      reqLeague: "master",
    },
    {
      id: "emb_tesla",
      name: "Tesla Arc Core",
      sym: "⚡",
      bg: "#172554",
      stroke: "#60a5fa",
      cost: 1500,
      reqLeague: "master",
    },
    {
      id: "emb_hourglass",
      name: "Chronos Timekeeper",
      sym: "⏳",
      bg: "#3f2e18",
      stroke: "#f59e0b",
      cost: 1700,
      reqLeague: "master",
    },
    {
      id: "emb_phoenix",
      name: "Phoenix Sovereign",
      sym: "🔥",
      bg: "#431407",
      stroke: "#fb923c",
      cost: 2000,
      reqLeague: "legend",
    },
    {
      id: "emb_reaper",
      name: "Calculus Reaper",
      sym: "💀",
      bg: "#18181b",
      stroke: "#e4e4e7",
      cost: 2300,
      reqLeague: "legend",
    },
    {
      id: "emb_samurai",
      name: "Ronin Katana",
      sym: "⚔️",
      bg: "#4c0519",
      stroke: "#fb7185",
      cost: 2600,
      reqLeague: "legend",
    },
    {
      id: "emb_nova",
      name: "Supernova Star",
      sym: "🌟",
      bg: "#3b0764",
      stroke: "#e879f9",
      cost: 3000,
      reqLeague: "gm",
    },
    {
      id: "emb_blackhole",
      name: "Event Horizon",
      sym: "🌌",
      bg: "#090d16",
      stroke: "#c084fc",
      cost: 3400,
      reqLeague: "gm",
    },
    {
      id: "emb_infinity",
      name: "Aleph-Null ℵ₀",
      sym: "ℵ₀",
      bg: "#1e1b4b",
      stroke: "#38bdf8",
      cost: 3800,
      reqLeague: "gm",
    },
    {
      id: "emb_crown",
      name: "Sovereign Crown",
      sym: "👑",
      bg: "#422006",
      stroke: "#fde047",
      cost: 4200,
      reqLeague: "gm",
    },
    {
      id: "emb_god",
      name: "God of Pure Maths",
      sym: "✨∞✨",
      bg: "#2e1065",
      stroke: "#f472b6",
      cost: 5000,
      reqLeague: "gm",
    },
  ],
  backgrounds: [
    {
      id: "bg_void",
      name: "Deep Space Void (Default)",
      mode: "none",
      cost: 0,
      reqLeague: "rookie",
    },
    {
      id: "bg_waterstrip",
      name: "Ocean Water Neon Strip 💧",
      mode: "waterstrip",
      cost: 250,
      reqLeague: "rookie",
    },
    {
      id: "bg_grid",
      name: "Ascending Cyber Grid",
      mode: "grid",
      cost: 450,
      reqLeague: "veteran",
    },
    {
      id: "bg_milkyway",
      name: "Midnight Milky Way ✨",
      mode: "milkyway",
      cost: 650,
      reqLeague: "veteran",
    },
    {
      id: "bg_prism",
      name: "Quantum Nexus Web 🌌",
      mode: "prism",
      cost: 900,
      reqLeague: "pro",
    },
    {
      id: "bg_bokeh",
      name: "Festive Bokeh Lights ✨",
      mode: "bokeh",
      cost: 1200,
      reqLeague: "pro",
    },
    {
      id: "bg_matrix",
      name: "3D Math Symbol Rain ∑",
      mode: "matrix",
      cost: 1600,
      reqLeague: "master",
    },
    {
      id: "bg_firestrip",
      name: "Inferno Fire Neon Strip 🔥",
      mode: "firestrip",
      cost: 2000,
      reqLeague: "master",
    },
    {
      id: "bg_hslprism",
      name: "Cosmic HSL Prism 🌈",
      mode: "hslprism",
      cost: 2600,
      reqLeague: "legend",
    },
    {
      id: "bg_snow",
      name: "Arctic Snowfall Live ❄️",
      mode: "snow",
      cost: 3200,
      reqLeague: "legend",
    },
    {
      id: "bg_rgbring",
      name: "Rotating RGB Neon Strip 🌈",
      mode: "rgbring",
      cost: 4000,
      reqLeague: "gm",
    },
    {
      id: "bg_spectrum",
      name: "Cinema Spectrum Bars 🎬",
      mode: "spectrum",
      cost: 5000,
      reqLeague: "gm",
    },
  ],
};

function getCustomEmblemSVG(embId, league, div, size = 46) {
  if (!embId || embId === "emb_default") return getRankSVG(league, div, size);
  const item = SHOP_ITEMS.emblems.find((e) => e.id === embId);
  if (!item) return getRankSVG(league, div, size);
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><polygon points="32,3 57,16 53,47 32,61 11,47 7,16" fill="${item.bg}" stroke="${item.stroke}" stroke-width="3.5"/><polygon points="32,9 51,20 48,43 32,54 16,43 13,20" fill="none" stroke="${item.stroke}" stroke-width="1" stroke-dasharray="3,2"/><text x="32" y="39" text-anchor="middle" fill="#f8fafc" font-size="18" font-weight="bold">${item.sym}</text></svg>`;
}

// --- 25 REGULAR ACHIEVEMENTS + 6 LEAGUE MILESTONES ---
const REGULAR_ACHIEVEMENTS = [
  {
    id: "ach_google_login",
    name: "Growing Seed",
    desc: "Link your Google account and set your Player Names.",
    get title() {
      return typeof playerProfile !== "undefined" && playerProfile.freeNameUsed
        ? playerProfile.name
        : "Rising Sapling";
    },
    medals: 1500,
    req: (p) =>
      typeof currentCloudUser !== "undefined" &&
      !!currentCloudUser &&
      !!p.freeNameUsed,
  },

  {
    id: "ach_first_blood",
    name: "First Step",
    desc: "Complete your very first quiz wave.",
    title: "Math Initiate",
    medals: 50,
    req: (p, r) => p.totalWaves >= 1,
  },
  {
    id: "ach_100_solved",
    name: "Century Solver",
    desc: "Solve 100 questions correctly in total.",
    title: "Century Solver",
    medals: 100,
    req: (p) => p.totalCorrect >= 100,
  },
  {
    id: "ach_500_solved",
    name: "Equation Warrior",
    desc: "Solve 500 questions correctly in total.",
    title: "Maths Warrior",
    medals: 250,
    req: (p) => p.totalCorrect >= 500,
  },
  {
    id: "ach_1000_solved",
    name: "1K Problem Titan",
    desc: "Solve 1,000 questions correctly in total.",
    title: "1K Problem Titan",
    medals: 500,
    req: (p) => p.totalCorrect >= 1000,
  },
  {
    id: "ach_5000_solved",
    name: "5K Immortal Mind",
    desc: "Solve 5,000 questions correctly in total.",
    title: "5K Immortal Mind",
    medals: 1500,
    req: (p) => p.totalCorrect >= 5000,
  },

  {
    id: "ach_ve_10",
    name: "Flawless Sprinter",
    desc: "Finish 10+ waves in Very Easy with 90%+ accuracy & no lifelines.",
    title: "Flawless Sprinter",
    medals: 150,
    req: (p, r) =>
      r &&
      r.preset === "veryeasy" &&
      r.wavesCompleted >= 10 &&
      r.accuracy >= 90 &&
      r.lifelinesUsed === 0,
  },
  {
    id: "ach_easy_5",
    name: "Steady Climber",
    desc: "Finish 5+ waves in Easy with 90%+ accuracy & no lifelines.",
    title: "Steady Climber",
    medals: 150,
    req: (p, r) =>
      r &&
      r.preset === "easy" &&
      r.wavesCompleted >= 5 &&
      r.accuracy >= 90 &&
      r.lifelinesUsed === 0,
  },
  {
    id: "ach_med_5",
    name: "Tactical Mind",
    desc: "Finish 5+ waves in Medium with 90%+ accuracy & no lifelines.",
    title: "Tactical Mind",
    medals: 250,
    req: (p, r) =>
      r &&
      r.preset === "medium" &&
      r.wavesCompleted >= 5 &&
      r.accuracy >= 90 &&
      r.lifelinesUsed === 0,
  },
  {
    id: "ach_hard_3",
    name: "Pressure Proof",
    desc: "Finish 3+ waves in Hard with 85%+ accuracy & no lifelines.",
    title: "Pressure Proof",
    medals: 350,
    req: (p, r) =>
      r &&
      r.preset === "hard" &&
      r.wavesCompleted >= 3 &&
      r.accuracy >= 85 &&
      r.lifelinesUsed === 0,
  },
  {
    id: "ach_vhard_1",
    name: "Sudden Death Survivor",
    desc: "Clear at least 1 full wave in Very Hard with no lifelines.",
    title: "Sudden Death Survivor",
    medals: 500,
    req: (p, r) =>
      r &&
      r.preset === "veryhard" &&
      r.wavesCompleted >= 1 &&
      r.lifelinesUsed === 0,
  },

  {
    id: "ach_all_20",
    name: "All-Rounder Genius",
    desc: "Complete a wave with all 20 topics active and 100% accuracy.",
    title: "All-Rounder Genius",
    medals: 400,
    req: (p, r) =>
      r && r.topicCount === 20 && r.wavesCompleted >= 1 && r.accuracy === 100,
  },
  {
    id: "ach_speed_demon",
    name: "Lightning Calculator",
    desc: "Average under 6s per question across 10+ questions with 90%+ accuracy.",
    title: "Lightning Calculator",
    medals: 300,
    req: (p, r) =>
      r && r.totalAttempted >= 10 && r.avgPace < 6 && r.accuracy >= 90,
  },
  {
    id: "ach_untouchable",
    name: "Untouchable",
    desc: "Solve 30+ questions in a single run with 100% accuracy.",
    title: "Untouchable",
    medals: 450,
    req: (p, r) => r && r.totalAttempted >= 30 && r.accuracy === 100,
  },
  {
    id: "ach_marathon_10",
    name: "Wave Marathoner",
    desc: "Complete 10 waves in a single run.",
    title: "Wave Marathoner",
    medals: 300,
    req: (p, r) => r && r.wavesCompleted >= 10,
  },
  {
    id: "ach_marathon_20",
    name: "20-Wave Conqueror",
    desc: "Conquer all 20 waves in a single run.",
    title: "20-Wave Conqueror",
    medals: 800,
    req: (p, r) => r && r.wavesCompleted >= 20,
  },

  {
    id: "ach_purist",
    name: "Pure Skill",
    desc: "Complete 5+ waves in Medium or Hard without using any lifelines.",
    title: "Pure Skill",
    medals: 250,
    req: (p, r) =>
      r &&
      (r.preset === "medium" || r.preset === "hard") &&
      r.wavesCompleted >= 5 &&
      r.lifelinesUsed === 0,
  },
  {
    id: "ach_time_hoarder",
    name: "Time Lord",
    desc: "Finish a run with 300+ seconds remaining on the clock.",
    title: "Time Lord",
    medals: 200,
    req: (p, r) => r && r.timeLeft >= 300,
  },
  {
    id: "ach_medal_collector",
    name: "Medal Hunter",
    desc: "Accumulate 1,000 Rank Medals in your bank.",
    title: "Medal Hunter",
    medals: 200,
    req: (p) => p.rankMedals >= 1000,
  },
  {
    id: "ach_wave_hoarder",
    name: "Lifeline Ready",
    desc: "Hold the maximum 10 Wave Medals at once.",
    title: "Lifeline Master",
    medals: 150,
    req: (p) => p.waveMedals >= 10,
  },
  {
    id: "ach_fashionista",
    name: "Style Icon",
    desc: "Own at least 5 items from the Rank Medals Shop.",
    title: "Style Icon",
    medals: 150,
    req: (p) =>
      p.ownedAvatars.length +
        p.ownedAuras.length +
        p.ownedThemes.length +
        p.ownedFonts.length +
        p.ownedEffects.length >=
      10,
  },

  {
    id: "ach_waves_25",
    name: "Seasoned Challenger",
    desc: "Complete 25 total waves across your career.",
    title: "Seasoned Challenger",
    medals: 150,
    req: (p) => p.totalWaves >= 25,
  },
  {
    id: "ach_waves_100",
    name: "Centurion",
    desc: "Complete 100 total waves across your career.",
    title: "Centurion",
    medals: 500,
    req: (p) => p.totalWaves >= 100,
  },
  {
    id: "ach_blitz_king",
    name: "Blitz Specialist",
    desc: "Complete 3+ waves in Custom Pure Blitz mode (0 bonus / 0 penalty) with 85%+ accuracy.",
    title: "Blitz Specialist",
    medals: 300,
    req: (p, r) => r && r.isBlitz && r.wavesCompleted >= 3 && r.accuracy >= 85,
  },
  {
    id: "ach_vhard_5",
    name: "Nightmare Walker",
    desc: "Complete 5+ waves in Very Hard mode in a single run.",
    title: "Nightmare Walker",
    medals: 1000,
    req: (p, r) => r && r.preset === "veryhard" && r.wavesCompleted >= 5,
  },
  {
    id: "ach_perfectionist",
    name: "Grand Perfectionist",
    desc: "Complete 10+ waves with 20 topics active and 100% accuracy.",
    title: "Grand Perfectionist",
    medals: 1200,
    req: (p, r) =>
      r && r.topicCount === 20 && r.wavesCompleted >= 10 && r.accuracy === 100,
  },

  // 6 Major League Milestone Achievements
  {
    id: "league_rookie",
    name: "Bronze Beginnings",
    desc: "Enter the Rookie League.",
    title: "Rookie Challenger",
    medals: 25,
    req: (p) => p.xp >= 0,
  },
  {
    id: "league_veteran",
    name: "Silver Ascension",
    desc: "Reach Veteran I Rank.",
    title: "Veteran Strategist",
    medals: 100,
    req: (p) => p.xp >= 500,
  },
  {
    id: "league_pro",
    name: "Golden Standard",
    desc: "Reach Pro I Rank.",
    title: "Pro Contender",
    medals: 200,
    req: (p) => p.xp >= 1300,
  },
  {
    id: "league_master",
    name: "Crystal Intelligence",
    desc: "Reach Master I Rank.",
    title: "Master Tactician",
    medals: 400,
    req: (p) => p.xp >= 2400,
  },
  {
    id: "league_legend",
    name: "Crimson Myth",
    desc: "Reach Legend I Rank.",
    title: "Living Legend",
    medals: 750,
    req: (p) => p.xp >= 4000,
  },
  {
    id: "league_gm",
    name: "Cosmic Sovereign",
    desc: "Reach Grand Master I Rank.",
    title: "Grand Master Sovereign",
    medals: 1500,
    req: (p) => p.xp >= 6500,
  },
];

// --- 10 CRYPTIC HIDDEN ACHIEVEMENTS (HILL CLIMB STYLE — CONDITIONS HIDDEN UNTIL UNLOCKED!) ---
const HIDDEN_ACHIEVEMENTS = [
  {
    id: "hid_one_sec",
    name: "One-Second Miracle",
    clue: "Beat the reaper by a single heartbeat.",
    title: "Heartbeat Survivor",
    medals: 400,
    req: (p, r) => r && r.wavesCompleted >= 1 && r.timeLeft === 1,
  },
  {
    id: "hid_night_owl",
    name: "Nocturnal Mathematician",
    clue: "Numbers never sleep after midnight.",
    title: "Night Owl",
    medals: 300,
    req: () => {
      const h = new Date().getHours();
      return h >= 0 && h < 4;
    },
  },
  {
    id: "hid_mirror_fall",
    name: "Icarus Fall",
    clue: "Flew too low on the easiest wings.",
    title: "Fallen Icarus",
    medals: 150,
    req: (p, r) =>
      r && r.preset === "veryeasy" && r.wavesCompleted >= 1 && r.accuracy <= 30,
  },
  {
    id: "hid_lucky_7",
    name: "Jackpot 777",
    clue: "Seven waves, seventy-seven solves, or pure luck.",
    title: "Lucky Seven",
    medals: 350,
    req: (p, r) =>
      r &&
      (r.totalCorrect === 7 || r.totalCorrect === 77 || p.totalCorrect === 777),
  },
  {
    id: "hid_comeback",
    name: "Phoenix Rising",
    clue: "Rose from the ashes when almost out of time.",
    title: "Phoenix Rising",
    medals: 450,
    req: (p, r) => r && r.hadClutchRecovery && r.wavesCompleted >= 2,
  },
  {
    id: "hid_minimalist",
    name: "One-Trick Pony",
    clue: "Mastered a single path to perfection.",
    title: "Lone Wolf",
    medals: 250,
    req: (p, r) =>
      r && r.topicCount === 1 && r.wavesCompleted >= 3 && r.accuracy === 100,
  },
  {
    id: "hid_zero_clutch",
    name: "Buzzer Beater",
    clue: "Finished the final wave right as the clock hit zero.",
    title: "Buzzer Beater",
    medals: 500,
    req: (p, r) =>
      r && r.wavesCompleted >= 1 && r.timeLeft === 0 && r.accuracy >= 80,
  },
  {
    id: "hid_triple_lifeline",
    name: "Full Arsenal",
    clue: "Used every trick in the bag in a single run.",
    title: "Master Tactician",
    medals: 250,
    req: (p, r) => r && r.usedBoost && r.used5050 && r.usedSwitch,
  },
  {
    id: "hid_code_breaker",
    name: "Vault Cracker",
    clue: "Unlocked a mystery gift from the beyond.",
    title: "Vault Cracker",
    medals: 300,
    req: (p) => p.giftCodesClaimed >= 1,
  },
];

// --- 3 EXCLUSIVE Creator SECRET CODES ---
// --- 3 EXCLUSIVE Creator SECRET CODES (COSMETICS ONLY — ZERO FREE MEDALS/XP!) ---
const CREATOR_CODES = {
  AKDRAGON: {
    label: "Creator Dragon Vault",
    xp: 0,
    rankMedals: 0,
    waveMedals: 0,
    unlockAllCosmetics: false,
    grantItems: {
      aura: "aura_fire",
      theme: "theme_sapphire",
      bg: "bg_firestrip",
      title: "Dragon Architect",
    },
  },
  INFINITE: {
    label: "Creator Sovereign Vault",
    xp: 0,
    rankMedals: 0,
    waveMedals: 0,
    unlockAllCosmetics: false,
    grantItems: {
      aura: "aura_glitch",
      theme: "theme_amethyst",
      bg: "bg_spectrum",
      title: "Cosmic Creator",
    },
  },
  COOLFIRE: {
    label: "Creator Plasma Vault",
    xp: 0,
    rankMedals: 0,
    waveMedals: 0,
    unlockAllCosmetics: false,
    grantItems: {
      aura: "aura_plasma",
      theme: "theme_cyan",
      bg: "bg_waterstrip",
      title: "Blue Flame Master",
    },
  },
};

function getRankPenaltyThreshold(xp) {
  const ranks = [
    { min: 10000, thresh: 85 },
    { min: 8000, thresh: 80 },
    { min: 6500, thresh: 75 },
    { min: 5500, thresh: 70 },
    { min: 4700, thresh: 65 },
    { min: 4000, thresh: 60 },
    { min: 3400, thresh: 55 },
    { min: 2900, thresh: 50 },
    { min: 2400, thresh: 45 },
    { min: 2000, thresh: 40 },
    { min: 1650, thresh: 35 },
    { min: 1300, thresh: 30 },
    { min: 500, thresh: 25 },
    { min: 0, thresh: 20 },
  ];
  const found = ranks.find((r) => (xp || 0) >= r.min);
  return found ? found.thresh : 20;
}

function calculateRunXP(stats) {
  const gainMults = {
    veryeasy: 0.4,
    easy: 0.7,
    medium: 1.0,
    hard: 1.6,
    veryhard: 2.5,
    custom: 1.0,
  };
  const lossMults = {
    veryeasy: 2.5,
    easy: 1.8,
    medium: 1.2,
    hard: 0.8,
    veryhard: 0.4,
    custom: 1.2,
  };

  const preset = stats.preset || "medium";
  const mult = gainMults[preset] || 1.0;
  const currentXp =
    typeof playerProfile !== "undefined" ? playerProfile.xp || 0 : 0;
  const penaltyThreshold = getRankPenaltyThreshold(currentXp);

  // Exam Paper Mode Stopwatch Speed Multiplier
  let speedMult = 1.0;
  if (stats.gameMode === "exam") {
    const pace = stats.avgPace || 30;
    if (pace <= 15) speedMult = 1.5;
    else if (pace <= 30) speedMult = 1.2;
    else if (pace > 60) speedMult = 0.7;
  }

  // Unanswered Question Penalty (-4 XP * mult per skipped/timed-out question)
  const unansweredPenalty = Math.round((stats.unansweredCount || 0) * 8 * mult);

  // 1. Dynamic Rank Penalty Check (Rookie <20% up to GM III <85%)
  if (
    (stats.wavesCompleted >= 1 || (stats.totalAttempted || 0) >= 5) &&
    stats.accuracy < penaltyThreshold
  ) {
    const lMult = lossMults[preset] || 1.2;
    const rawLoss =
      ((stats.totalAttempted || 1) * 8 +
        (stats.wavesCompleted || 0) * 10 +
        (stats.unansweredCount || 0) * 4) *
      lMult;
    return -Math.max(10, Math.round(rawLoss));
  }

  // 2. Grand Master III (10,000+ XP) Endgame Gate: Need >= 95% Accuracy to gain XP!
  if (currentXp >= 10000 && stats.accuracy < 95) {
    return 0;
  }

  const base = stats.correctCount * 10 + (stats.wavesCompleted || 0) * 15;
  const rawGain = Math.round(base * mult * speedMult) - unansweredPenalty;
  return stats.wavesCompleted >= 1 ? rawGain : Math.round(rawGain * 0.5);
}

// --- TITLE RARITY & TRUE LEAGUE COLOR MAPPER ---
function getTitleMeta(title) {
  const palette = {
    creator: {
      color: "#f472b6",
      tier: "👑 Creator",
      order: 1,
      cls: "tier-badge-creator",
    },
    gm: {
      color: "#c084fc",
      tier: "🔴 Grand Master",
      order: 2,
      cls: "tier-badge-gm",
    },
    legend: {
      color: "#fbbf24",
      tier: "🟡 Legend",
      order: 3,
      cls: "tier-badge-legend",
    },
    master: {
      color: "#22d3ee",
      tier: "🟣 Master",
      order: 4,
      cls: "tier-badge-master",
    },
    pro: { color: "#60a5fa", tier: "🔵 Pro", order: 5, cls: "tier-badge-pro" },
    veteran: {
      color: "#cbd5e1",
      tier: "⚪ Veteran",
      order: 6,
      cls: "tier-badge-veteran",
    },
    rookie: {
      color: "#d97706",
      tier: "🟤 Rookie",
      order: 7,
      cls: "tier-badge-rookie",
    },
  };

  const map = {
    // Rank Tier Titles
    "Rookie I": palette.rookie,
    "Rookie II": palette.rookie,
    "Rookie III": palette.rookie,
    "Veteran I": palette.veteran,
    "Veteran II": palette.veteran,
    "Veteran III": palette.veteran,
    "Pro I": palette.pro,
    "Pro II": palette.pro,
    "Pro III": palette.pro,
    "Master I": palette.master,
    "Master II": palette.master,
    "Master III": palette.master,
    "Legend I": palette.legend,
    "Legend II": palette.legend,
    "Legend III": palette.legend,
    "Grand Master I": palette.gm,
    "Grand Master II": palette.gm,
    "Grand Master III": palette.gm,

    // League Milestone & Regular Achievements
    "Growing Seed": palette.pro,
    "Math Initiate": palette.rookie,
    "Rookie Challenger": palette.rookie,
    "Fallen Icarus": palette.rookie,
    "Century Solver": palette.veteran,
    "Flawless Sprinter": palette.veteran,
    "Steady Climber": palette.veteran,
    "Seasoned Challenger": palette.veteran,
    "Veteran Strategist": palette.veteran,
    "Dedicated Scholar": palette.veteran,
    "Maths Warrior": palette.pro,
    "Tactical Mind": palette.pro,
    "Pure Skill": palette.pro,
    "Time Lord": palette.pro,
    "Medal Hunter": palette.pro,
    "Lifeline Master": palette.pro,
    "Style Icon": palette.pro,
    "Pro Contender": palette.pro,
    "Lone Wolf": palette.pro,
    "1K Problem Titan": palette.master,
    "Pressure Proof": palette.master,
    "All-Rounder Genius": palette.master,
    "Lightning Calculator": palette.master,
    "Wave Marathoner": palette.master,
    "Blitz Specialist": palette.master,
    "Master Tactician": palette.master,
    "Unbroken Will": palette.master,
    "Night Owl": palette.master,
    "Quantum Reflex": palette.master,
    "Vault Cracker": palette.master,
    Untouchable: palette.legend,
    "20-Wave Conqueror": palette.legend,
    Centurion: palette.legend,
    "Living Legend": palette.legend,
    "Heartbeat Survivor": palette.legend,
    "Lucky Seven": palette.legend,
    "Phoenix Rising": palette.legend,
    "5K Immortal Mind": palette.gm,
    "Sudden Death Survivor": palette.gm,
    "Nightmare Walker": palette.gm,
    "Grand Perfectionist": palette.gm,
    "Grand Master Sovereign": palette.gm,
    "Buzzer Beater": palette.gm,
    "30-Day Immortal": palette.gm,

    // Creator Exclusive Titles
    "Dragon Architect": palette.creator,
    "Blue Flame Master": palette.creator,
    "Cosmic Creator": palette.creator,
  };

  const cTitles = (typeof playerProfile !== "undefined" &&
    playerProfile.customCreatorTitles) || ["FAST RUNNER"];
  if (cTitles.includes(title)) {
    return palette.creator;
  }

  return map[title] || palette.creator;
}
