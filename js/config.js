/**
 * config.js
 * Central tuning for Koshary ingredients, Desserts, Egyptian street reactions,
 * day goals, customer pacing, and categorized shop upgrades.
 */
window.KosharyShop = window.KosharyShop || {};

// Cross-browser CanvasRenderingContext2D.roundRect fallback (e.g., older Safari)
if (
  typeof CanvasRenderingContext2D !== "undefined" &&
  !CanvasRenderingContext2D.prototype.roundRect
) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const rad = Array.isArray(r) ? r[0] : (r || 0);
    const rr = Math.min(rad, Math.abs(w) / 2, Math.abs(h) / 2);
    this.moveTo(x + rr, y);
    this.arcTo(x + w, y, x + w, y + h, rr);
    this.arcTo(x + w, y + h, x, y + h, rr);
    this.arcTo(x, y + h, x, y, rr);
    this.arcTo(x, y, x + w, y, rr);
    this.closePath();
    return this;
  };
}

window.KosharyShop.CONFIG = {
  CANVAS_WIDTH: 1024,
  CANVAS_HEIGHT: 600,
  CLOUD: {
    SUPABASE_URL: "https://ptkitxwahwvzmdwhvwur.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_ecGMScmxuHgX4zMXU8gAYg_lSd5MpsI",
  },
  OUTLINE: "#1a110d",

  DAY_DURATION: 150, // seconds per shift (allows calm 30s gaps + fast rush waves!)
  STARTING_LIVES: 4,

  // Ordered counter Koshary ingredients (keys 1-7)
  INGREDIENTS: [
    {
      id: "rice",
      label: "Rice & Lentils",
      short: "Rice",
      hotkey: "1",
      type: "scoop",
      pourTime: 0,
      color: "#f4ebd0",
      accent: "#7b5333",
      potColor: "#c87d4b",
    },
    {
      id: "pasta",
      label: "Pasta",
      short: "Pasta",
      hotkey: "2",
      type: "scoop",
      pourTime: 0,
      color: "#ffd166",
      accent: "#e39c28",
      potColor: "#9ea8b8",
    },
    {
      id: "hommos",
      label: "Chickpeas",
      short: "Hommos",
      hotkey: "3",
      type: "scoop",
      pourTime: 0,
      color: "#f2c166",
      accent: "#c98b32",
      potColor: "#d98d4e",
    },
    {
      id: "salsa",
      label: "Tomato Sauce",
      short: "Salsa",
      hotkey: "4",
      type: "pour",
      pourTime: 0.65,
      color: "#d9362b",
      accent: "#9c1d15",
      potColor: "#b84435",
    },
    {
      id: "daa",
      label: "Garlic Da'a",
      short: "Da'a",
      hotkey: "5",
      type: "pour",
      pourTime: 0.5,
      color: "#f2e59f",
      accent: "#c7b152",
      potColor: "#78c2ad",
    },
    {
      id: "shatta",
      label: "Hot Shatta",
      short: "Shatta",
      hotkey: "6",
      type: "spice",
      pourTime: 0,
      color: "#ff3326",
      accent: "#ff8826",
      potColor: "#a62921",
    },
    {
      id: "takleya",
      label: "Fried Onions",
      short: "Takleya",
      hotkey: "7",
      type: "crispy",
      pourTime: 0,
      maxStock: 6,
      color: "#9e5524",
      accent: "#d18442",
      potColor: "#e6b85c",
    },
  ],

  // Unlockable Desserts menu items (keys 8-0 when unlocked)
  DESSERTS: [
    {
      id: "rozBelLaban",
      upgradeId: "rozBelLaban",
      hotkey: "8",
      type: "dessert",
      basePrice: 45,
      color: "#fffdf5",
      accent: "#c77d3e",
      trayColor: "#8ecae6",
    },
    {
      id: "omAli",
      upgradeId: "omAli",
      hotkey: "9",
      type: "dessert",
      basePrice: 65,
      color: "#f2b866",
      accent: "#8d4d1e",
      trayColor: "#e07a5f",
    },
    {
      id: "qashouta",
      upgradeId: "qashouta",
      hotkey: "0",
      type: "dessert",
      basePrice: 85,
      color: "#ffe8a3",
      accent: "#d62828",
      trayColor: "#f4a261",
    },
  ],

  // Floating Egyptian-style comic reactions
  REACTIONS: {
    add: ["Tamam!", "Yalla!", "Helw!", "Zay El Fol!", "Ayooon!"],
    shatta: ["Shattaaa!", "Nar Ya Osta!", "Spicy!!"],
    takleya: ["Armasha!", "Crispy!", "Takleya!"],
    serveGreat: ["Meya Meya!", "Alf Hana!", "Osta Kbeer!", "Gamed Gedan!"],
    serveWrong: ["Msh Keda!", "La Ya Osta!", "Feen El Salsa?!"],
    impatient: ["Yalla Bsor'a!", "Ana Ga'an!", "Et'akhart!"],
  },

  // Quick Side Upsells (always available on counter)
  SIDES: [
    {
      id: "tagen",
      hotkey: "T",
      type: "side",
      basePrice: 30,
      color: "#d97706",
      accent: "#92400e",
      trayColor: "#b45309",
    },
    {
      id: "pepsi",
      hotkey: "B",
      type: "side",
      basePrice: 10,
      color: "#1d4ed8",
      accent: "#ef4444",
      trayColor: "#38bdf8",
    },
    {
      id: "torshi",
      hotkey: "G",
      type: "side",
      basePrice: 10,
      color: "#ec4899",
      accent: "#be185d",
      trayColor: "#f472b6",
    },
    {
      id: "asab",
      hotkey: "C",
      type: "side",
      basePrice: 15,
      color: "#84cc16",
      accent: "#4d7c0f",
      trayColor: "#bef264",
    },
  ],

  UPGRADE_CATEGORIES: ["helpers", "desserts", "recipes", "cart", "empire"],

  // Categorized shop upgrades (available anytime in Side Panel or End-of-Day Shop)
  UPGRADES: [
    // Helpers
    {
      id: "cashierHelper",
      category: "helpers",
      icon: "😎",
      name: "Cashier",
      desc: "Manages order tickets, speeds checkout, slows patience drain & boosts tips.",
      maxLevel: 3,
      costs: [95, 170, 260],
    },
    {
      id: "deliveryRider",
      category: "helpers",
      icon: "🛵",
      name: "Delivery Rider",
      desc: "Brings high-value phone orders with huge cash bonuses!",
      maxLevel: 2,
      costs: [120, 210],
    },
    {
      id: "dishwasher",
      category: "helpers",
      icon: "🧽",
      name: "Dishwasher Boy & Machine",
      desc: "Lv1: Auto-washes bowls & 1-tap scrub! Lv2: Fast auto-washer + 8 bowl capacity!",
      maxLevel: 2,
      costs: [140, 360],
    },

    // Desserts Section
    {
      id: "rozBelLaban",
      category: "desserts",
      icon: "🍚",
      name: "Roz Bel Laban (Rice Pudding)",
      desc: "Unlocks creamy Rice Pudding orders (+32 EGP base, Lv2 +35% profit).",
      maxLevel: 2,
      costs: [80, 150],
    },
    {
      id: "omAli",
      category: "desserts",
      icon: "🥧",
      name: "Om Ali",
      desc: "Unlocks warm baked Om Ali with nuts (+44 EGP base, Lv2 +35% profit).",
      maxLevel: 2,
      costs: [115, 195],
    },
    {
      id: "qashouta",
      category: "desserts",
      icon: "🍨",
      name: "Qashouta",
      desc: "Unlocks loaded Qashouta dessert cups (+56 EGP base, Lv2 +35% profit).",
      maxLevel: 2,
      costs: [150, 245],
    },

    // Secret Recipes & Spices
    {
      id: "secretDaa",
      category: "recipes",
      icon: "🍋",
      name: "Secret Lemon-Cumin Da'a",
      desc: "Boosts base Koshary bowl price by +18% per level.",
      maxLevel: 2,
      costs: [90, 165],
    },
    {
      id: "heavySalsa",
      category: "recipes",
      icon: "🍅",
      name: "Rich Homemade Salsa",
      desc: "Customers wait +12% longer and tip +12% more per level.",
      maxLevel: 2,
      costs: [95, 175],
    },
    {
      id: "specialTagine",
      category: "recipes",
      icon: "🥘",
      name: "Special Tagine & Sides Spice",
      desc: "Boosts Tagine & Cold Drink profit by +25% per level.",
      maxLevel: 2,
      costs: [85, 155],
    },

    // Cart Upgrades
    {
      id: "pourSpeed",
      category: "cart",
      icon: "🥄",
      name: "Turbo Ladle",
      desc: "Pours Salsa & Da'a 30% faster per level.",
      maxLevel: 3,
      costs: [65, 115, 180],
    },
    {
      id: "extraSlot",
      category: "cart",
      icon: "🍽️",
      name: "Extra Prep Slot",
      desc: "Adds an extra prep mat to build more bowls at once (up to 3).",
      maxLevel: 2,
      costs: [110, 260],
    },
    {
      id: "patience",
      category: "cart",
      icon: "🎵",
      name: "Street Oud Vibes",
      desc: "Customers wait +20% longer per level.",
      maxLevel: 3,
      costs: [60, 110, 175],
    },
    {
      id: "bigTips",
      category: "cart",
      icon: "💰",
      name: "Generous Tips",
      desc: "Boosts customer cash & speed tips by +25% per level.",
      maxLevel: 3,
      costs: [75, 130, 200],
    },
    {
      id: "autoTakleya",
      category: "cart",
      icon: "🧅",
      name: "Takleya Auto-Refill",
      desc: "Crispy Fried Onions never run empty!",
      maxLevel: 1,
      costs: [95],
    },
    {
      id: "supplierSpeed",
      category: "cart",
      icon: "📦",
      name: "Express Supplier",
      desc: "Speeds up Supply Phone deliveries by 22% per level.",
      maxLevel: 3,
      costs: [70, 125, 195],
    },
    {
      id: "doubleFryer",
      category: "cart",
      icon: "🍳",
      name: "Double Takleya Fryer",
      desc: "Fries Takleya 2x faster and doubles burn safety window.",
      maxLevel: 2,
      costs: [180, 340],
    },
    {
      id: "autoSauces",
      category: "cart",
      icon: "🌶️",
      name: "Auto Spice Grinder",
      desc: "Lv1: Infinite Da'a. Lv2: Infinite Shatta too!",
      maxLevel: 2,
      costs: [320, 620],
    },
    {
      id: "quickBase",
      category: "cart",
      icon: "⚡",
      name: "Quick Base Combo [Q]",
      desc: "Press Q (or button) to add Rice + Pasta + Hommos in 1 click!",
      maxLevel: 1,
      costs: [280],
    },

    // Empire & Rich-Player Endgame Upgrades
    {
      id: "bigStorage",
      category: "empire",
      icon: "🏪",
      name: "Big Storage Fridge",
      desc: "Expands max pot & fridge stock capacity by +50% per level.",
      maxLevel: 2,
      costs: [350, 700],
    },
    {
      id: "smartPos",
      category: "empire",
      icon: "💳",
      name: "Smart POS & Cashier",
      desc: "Boosts customer tips by +30% per level.",
      maxLevel: 3,
      costs: [400, 780, 1300],
    },
    {
      id: "thermalPots",
      category: "empire",
      icon: "♨️",
      name: "Thermal Stainless Pots",
      desc: "Keeps pots piping hot much longer (Lv2 never cools below hot!).",
      maxLevel: 2,
      costs: [420, 820],
    },
    {
      id: "viralAds",
      category: "empire",
      icon: "📱",
      name: "TikTok & Maps Viral Ads",
      desc: "More VIPs & +15% menu prices per level.",
      maxLevel: 3,
      costs: [450, 850, 1400],
    },
    {
      id: "masterChef",
      category: "empire",
      icon: "🧑‍🍳",
      name: "Master Koshary Chef",
      desc: "Supercharges helper prep speed & pour speed.",
      maxLevel: 3,
      costs: [500, 950, 1600],
    },
    {
      id: "shopAc",
      category: "empire",
      icon: "❄️",
      name: "Shop Air Conditioning",
      desc: "Slows customer patience drain by 18% per level.",
      maxLevel: 2,
      costs: [600, 1100],
    },
    {
      id: "goldenTrophy",
      category: "empire",
      icon: "🏆",
      name: "Best in Egypt Trophy",
      desc: "Permanent +20% boost to all shop earnings!",
      maxLevel: 1,
      costs: [1200],
    },
    {
      id: "ownPlace",
      category: "empire",
      icon: "🔑",
      name: "Own the Shop (No Rent!)",
      desc: "Eliminates daily cart rent forever & grants Patrol fine immunity!",
      maxLevel: 1,
      costs: [1500],
    },
    {
      id: "secondBranch",
      category: "empire",
      icon: "🏢",
      name: "Downtown & Maadi Branches",
      desc: "Generates +180 / +420 / +750 EGP passive income every shift!",
      maxLevel: 3,
      costs: [1000, 2000, 3500],
    },
    {
      id: "foodApp",
      category: "empire",
      icon: "📲",
      name: "Koshary Online App",
      desc: "Boosts Delivery Order cash rewards by +40% per level!",
      maxLevel: 2,
      costs: [480, 900],
    },
    {
      id: "waitingBenches",
      category: "cart",
      icon: "🪑",
      name: "Waiting Benches",
      desc: "Slows customer patience drain by 15% per level.",
      maxLevel: 2,
      costs: [260, 520],
    },
    {
      id: "goldenLadle",
      category: "cart",
      icon: "🥄",
      name: "Golden Ladle",
      desc: "Adds +12% cash profit to every bowl served per level.",
      maxLevel: 2,
      costs: [320, 640],
    },
    {
      id: "vipMagnet",
      category: "empire",
      icon: "🌟",
      name: "VIP & Blogger Magnet",
      desc: "Increases VIP & Food Blogger customer chance by +15% per level.",
      maxLevel: 2,
      costs: [420, 820],
    },
    {
      id: "teaCart",
      category: "cart",
      icon: "🍵",
      name: "Tea & Cane Juice",
      desc: "Boosts customer tips by +10% per level with refreshing drinks.",
      maxLevel: 2,
      costs: [240, 480],
    },
    {
      id: "neonSign",
      category: "empire",
      icon: "💡",
      name: "Neon Shop Sign",
      desc: "Attracts more customers and boosts all cash earned by +10% per level.",
      maxLevel: 2,
      costs: [350, 700],
    },
    {
      id: "digitalQueue",
      category: "empire",
      icon: "📺",
      name: "Digital Queue Screen",
      desc: "Boosts combo streak bonus +15% per level & reduces delay rating loss.",
      maxLevel: 2,
      costs: [380, 740],
    },
    {
      id: "shopInsurance",
      category: "empire",
      icon: "🛡️",
      name: "Full Shop Insurance",
      desc: "Covers all mistake fees so your wallet never drops on errors!",
      maxLevel: 1,
      costs: [650],
    },
    {
      id: "streetSeating",
      category: "empire",
      icon: "🪑",
      name: "Street Sidewalk Seating",
      desc: "Opens a 4th customer slot on widescreen for bigger rushes!",
      maxLevel: 1,
      costs: [1100],
    },
    {
      id: "autoCashierServe",
      category: "helpers",
      icon: "🥡",
      name: "Express Takeaway Packing",
      desc: "Takeaway & Delivery orders pack faster & earn +20 EGP bonus!",
      maxLevel: 1,
      costs: [420],
    },
    {
      id: "solarSign",
      category: "cart",
      icon: "✨",
      name: "Giant Neon Koshary Sign",
      desc: "Attracts customers +18% faster per level with a glowing street sign!",
      maxLevel: 2,
      costs: [260, 520],
    },
    {
      id: "selfServeDrinks",
      category: "cart",
      icon: "🧊",
      name: "Self-Serve Drinks Cooler",
      desc: "Auto-chills Pepsi & Asab stock periodically & boosts drink tips +25%!",
      maxLevel: 1,
      costs: [340],
    },
    {
      id: "vipLounge",
      category: "empire",
      icon: "📸",
      name: "VIP Photo & Seating Corner",
      desc: "VIPs, Bloggers & Tourists leave +35% bigger cash bonuses per level!",
      maxLevel: 2,
      costs: [880, 1650],
    },
    {
      id: "teaMaker",
      category: "helpers",
      icon: "🍵",
      name: "Master Mint Tea Boy",
      desc: "Boosts customer patience +25% & adds +25 EGP hospitality tip per level!",
      maxLevel: 2,
      costs: [2200, 4200],
    },
    {
      id: "streetBarker",
      category: "helpers",
      icon: "📣",
      name: "Pro Street Hype Caller",
      desc: "Draws customers +25% faster & boosts combo bonus +30% per level!",
      maxLevel: 2,
      costs: [2400, 4600],
    },
    {
      id: "garlicVinegar",
      category: "recipes",
      icon: "🧄",
      name: "Royal Garlic-Vinegar Blend",
      desc: "Boosts base Koshary bowl price by +30% per level!",
      maxLevel: 2,
      costs: [2100, 4000],
    },
    {
      id: "crispyLentils",
      category: "recipes",
      icon: "🫘",
      name: "Gourmet Crispy Lentils",
      desc: "Adds +22 EGP per bowl & slows patience drain -12% per level!",
      maxLevel: 2,
      costs: [2300, 4400],
    },
    {
      id: "butterGhee",
      category: "recipes",
      icon: "🧈",
      name: "Pure Baladi Ghee",
      desc: "Boosts all Koshary & Tagine prices by +35% per level!",
      maxLevel: 2,
      costs: [2800, 5400],
    },
    {
      id: "freshLemon",
      category: "recipes",
      icon: "🍋",
      name: "Organic Pressed Lemon",
      desc: "Boosts speed tips by +35% per level!",
      maxLevel: 2,
      costs: [2050, 3900],
    },
    {
      id: "steelLadles",
      category: "cart",
      icon: "🥄",
      name: "Turbo Titanium Ladles",
      desc: "Boosts sauce pouring speed by +50% per level!",
      maxLevel: 2,
      costs: [2200, 4200],
    },
    {
      id: "heatLamps",
      category: "cart",
      icon: "💡",
      name: "Pro Infra-Red Heat Lamps",
      desc: "Adds +25 EGP hot-bowl bonus per served order (+50 at Lv2)!",
      maxLevel: 2,
      costs: [2600, 5000],
    },
    {
      id: "umbrellaAwning",
      category: "cart",
      icon: "⛱️",
      name: "Luxury Street Canopy",
      desc: "Slows customer patience drain by 22% per level!",
      maxLevel: 2,
      costs: [2500, 4800],
    },
    {
      id: "musicSpeaker",
      category: "cart",
      icon: "🔊",
      name: "Cairo Sound System",
      desc: "Customers wait +22% longer & tip +25% more per level!",
      maxLevel: 2,
      costs: [2350, 4500],
    },
    {
      id: "quickClean",
      category: "cart",
      icon: "🧼",
      name: "Auto-Sanitize Pro System",
      desc: "Prevents cart breakdowns forever & boosts rating gain +50%!",
      maxLevel: 1,
      costs: [3200],
    },
    {
      id: "loyaltyCards",
      category: "empire",
      icon: "🪪",
      name: "VIP Regulars Loyalty Club",
      desc: "More Regular customers & +55 EGP loyalty bonus per level!",
      maxLevel: 2,
      costs: [3500, 6800],
    },
    {
      id: "cateringVan",
      category: "empire",
      icon: "🚐",
      name: "Fleet Catering & Events Van",
      desc: "Boosts Delivery & Catering rewards by +65% per level!",
      maxLevel: 2,
      costs: [4500, 8800],
    },
    {
      id: "goldPlating",
      category: "empire",
      icon: "🥇",
      name: "24K Gold-Rim Serving Bowls",
      desc: "Boosts all order earnings by +30% per level!",
      maxLevel: 2,
      costs: [5000, 9800],
    },
    {
      id: "nightLights",
      category: "empire",
      icon: "🏮",
      name: "Grand Cairo Festival Lights",
      desc: "Boosts tips +35% & all earnings +25% per level!",
      maxLevel: 2,
      costs: [3800, 7400],
    },
    {
      id: "masterKitchen",
      category: "helpers",
      icon: "🤖",
      name: "Automated Central Kitchen",
      desc: "Supercharges Sobey speed +60% & adds +35 EGP kitchen bonus per order!",
      maxLevel: 2,
      costs: [3500, 6800],
    },
    {
      id: "vipSecurity",
      category: "helpers",
      icon: "🕶️",
      name: "VIP Crowd & Queue Control",
      desc: "Slows patience drain 25% & boosts tips +40% per level!",
      maxLevel: 2,
      costs: [3200, 6000],
    },
    {
      id: "truffleTakleya",
      category: "recipes",
      icon: "👑",
      name: "Saffron & Truffle Takleya",
      desc: "Boosts base Koshary bowl price by +45% per level!",
      maxLevel: 2,
      costs: [3800, 7200],
    },
    {
      id: "secretChili",
      category: "recipes",
      icon: "🌶️",
      name: "Royal Aswan Chili Reserve",
      desc: "Boosts tips +45% per level & adds +40 EGP on Shatta orders!",
      maxLevel: 2,
      costs: [3300, 6400],
    },
    {
      id: "infinitePot",
      category: "cart",
      icon: "♾️",
      name: "Auto-Refilling Magic Pots",
      desc: "Rice, Pasta, Hommos & Salsa auto-refill whenever low!",
      maxLevel: 1,
      costs: [5500],
    },
    {
      id: "hyperPour",
      category: "cart",
      icon: "🚀",
      name: "Hyper-Jet Sauce Dispensers",
      desc: "Pours Salsa & Da'a +85% faster per level!",
      maxLevel: 2,
      costs: [3400, 6500],
    },
    {
      id: "vipSkyline",
      category: "empire",
      icon: "🌆",
      name: "Rooftop Nile VIP Terrace",
      desc: "Boosts ALL shop earnings by +40% per level!",
      maxLevel: 2,
      costs: [6000, 11500],
    },
    {
      id: "egyptFranchise",
      category: "empire",
      icon: "🏛️",
      name: "All-Egypt Franchise Chain",
      desc: "Generates +1,200 / +2,800 EGP passive income every shift!",
      maxLevel: 2,
      costs: [7500, 14500],
    },
    {
      id: "tvCommercial",
      category: "empire",
      icon: "📺",
      name: "Prime-Time TV Commercial",
      desc: "Draws customers +40% faster, more VIPs & +40% VIP cash per level!",
      maxLevel: 2,
      costs: [4800, 9200],
    },
    {
      id: "diamondTrophy",
      category: "empire",
      icon: "💎",
      name: "Diamond King of Koshary Crown",
      desc: "Permanent +50% to ALL earnings & +50% combo streak bonus!",
      maxLevel: 1,
      costs: [9500],
    },
    {
      id: "goldenEmperor",
      category: "empire",
      icon: "👑",
      name: "Golden Koshary Emperor Palace",
      desc: "2x ALL earnings, infinite everything, instant pour & +3,000 EGP/shift!",
      maxLevel: 1,
      costs: [15000],
    },
    {
      id: "aiRoboChef",
      category: "empire",
      icon: "🦾",
      name: "AI Robo-Chef & Hologram System",
      desc: "Ultra-fast AI auto-prep & serve, 0.5s supply, +75% earnings & +2,500/shift!",
      maxLevel: 1,
      costs: [20000],
    },
    {
      id: "quantumKitchen",
      category: "empire",
      icon: "🛸",
      name: "Quantum Drone & Cyber Kitchen",
      desc: "3x ALL earnings, 2x delivery rewards, 0.2s drone prep & +5,000 EGP/shift!",
      maxLevel: 1,
      costs: [30000],
    },
    {
      id: "cairoMegaCorp",
      category: "empire",
      icon: "🌐",
      name: "Osta Koshary Global Mega-Corp",
      desc: "5x ALL earnings, +100% combo, near-infinite patience & +10,000 EGP/shift!",
      maxLevel: 1,
      costs: [40000],
    },
    {
      id: "torshiBuffet",
      category: "cart",
      icon: "🥒",
      name: "Self-Serve Torshi Buffet",
      desc: "Free pickles & torshi station keeps waiting customers 16% calmer per level!",
      maxLevel: 2,
      costs: [110, 220],
    },
    {
      id: "restaurantSize",
      category: "empire",
      icon: "🏢",
      name: "Expand Restaurant Size",
      desc: "Upgrade from Street Cart → Shop → 2-Floor Restaurant → Chain (+15%/+32%/+55% prices)!",
      maxLevel: 3,
      costs: [1200, 3500, 8000],
    },
  ],

  // Per-ingredient & dessert stock tuning (depletes on prep/use, restocked via Supply Phone)
  STOCK: {
    rice:        { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 22 },
    pasta:       { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 22 },
    hommos:      { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 18 },
    salsa:       { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 20 },
    daa:         { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 16 },
    shatta:      { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 14 },
    takleya:     { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 16 },
    rozBelLaban: { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 28 },
    omAli:       { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 36 },
    qashouta:    { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 44 },
    tagen:       { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 30 },
    pepsi:       { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 18 },
    torshi:      { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 16 },
    asab:        { max: 50, start: 50, lowThreshold: 8, restockQty: 25, restockCost: 18 },
  },

  // In-game Supply Phone ordering & delivery tuning
  SUPPLY_PHONE: {
    BASE_DELIVERY_TIME: 8.5, // seconds at level 0
    SPEED_STEP: 0.22,        // delivery speed multiplier gain per supplierSpeed level
    MIN_DELIVERY_TIME: 2.8,  // floor seconds
    BUNDLES: [
      {
        id: "baseBundle",
        icon: "🍚",
        items: ["rice", "pasta", "hommos"],
        cost: 48,
      },
      {
        id: "sauceBundle",
        icon: "🌶️",
        items: ["salsa", "daa", "shatta", "takleya"],
        cost: 52,
      },
      {
        id: "dessertBundle",
        icon: "🍮",
        items: ["rozBelLaban", "omAli", "qashouta"],
        requiresDessert: true,
        cost: 84,
      },
      {
        id: "fullBundle",
        icon: "📦",
        items: [
          "rice", "pasta", "hommos", "salsa", "daa", "shatta", "takleya",
          "rozBelLaban", "omAli", "qashouta",
        ],
        cost: 118,
      },
    ],
  },

  // Gradual staged customer arrival curve (calm ~30s gap, fast arrivals during Rush Hour!)
  CUSTOMER_PACING: {
    FIRST_SPAWN_DELAY: 2.5,   // calm start delay
    MIN_INTERVAL: 30.0,       // calm-time minimum gap between customers
    MAX_INTERVAL: 36.0,       // calm-time maximum gap
    RUSH_MIN_INTERVAL: 3.5,   // fast arrival floor during Rush Hour / Match event
    RUSH_MAX_INTERVAL: 6.0,   // fast arrival ceiling during Rush Hour
    JITTER: 2.0,              // +/- gentle variation
    BREATHER_CHANCE: 0.22,    // chance for a brief prep breather when busy
    BREATHER_DURATION: 4.5,   // extra calm pause seconds
    RUSH_START: 0.42,         // shift progress (0..1) where Rush Hour begins
    RUSH_END: 0.78,           // shift progress where Rush Hour eases back to calm
    CLOSING_START: 0.88,      // shift progress where arrivals wind down
  },

  // Cosmetic Cart Skins (purchasable & persistent)
  SKINS: [
    { id: "classic",   icon: "🎨", cost: 0,   stripes: ["#d9362b", "#ffca3a", "#1b9aaa", "#fff6e5"] },
    { id: "christmas", icon: "🎄", cost: 0,   stripes: ["#b91c1c", "#15803d", "#fef3c7", "#dc2626"] },
    { id: "ramadan",   icon: "🏮", cost: 160, stripes: ["#4c1d95", "#fbbf24", "#7c2d12", "#fef3c7"] },
    { id: "neon",      icon: "✨", cost: 260, stripes: ["#0ea5e9", "#ec4899", "#facc15", "#111827"] },
  ],

  // Weather types (auto-rotates by day, rain gives hot food bonus!)
  WEATHER_TYPES: ["sunny", "rain", "lanternNight"],

  // Daily Missions pool (3 active per shift)
  DAILY_MISSIONS: [
    { id: "serve3",  target: 3, reward: 35, icon: "🥣" },
    { id: "shatta1", target: 1, reward: 30, icon: "🌶️" },
    { id: "supply1", target: 1, reward: 35, icon: "📦" },
    { id: "event1",  target: 1, reward: 45, icon: "🚨" },
  ],

  // Dynamic Cairo Street Events (random fun twists mid-shift)
  STREET_EVENTS: {
    FIRST_EVENT_DELAY: 16,    // seconds into shift before first event can trigger
    COOLDOWN_MIN: 20,         // min seconds between events
    COOLDOWN_MAX: 34,         // max seconds between events
    LIST: [
      { id: "matchOver",     duration: 18, icon: "⚽", tipMult: 2.0, patienceMult: 1.0,  fine: 0 },
      { id: "powerOut",      duration: 15, icon: "🕯️", tipMult: 1.2, patienceMult: 0.78, fine: 0 },
      { id: "baladeya",      duration: 13, icon: "🚨", tipMult: 1.0, patienceMult: 1.0,  fine: 15 },
      { id: "healthCheck",   duration: 16, icon: "📸", tipMult: 1.5, patienceMult: 1.0,  fine: 0 },
      { id: "rivalCart",     duration: 24, icon: "🚚", tipMult: 1.15, patienceMult: 1.0, fine: 0, targetServes: 3, reward: 80 },
      { id: "eatingContest", duration: 25, icon: "🏆", tipMult: 1.3, patienceMult: 1.0,  fine: 0, targetServes: 3, reward: 150 },
    ],
  },

  // Daily Cart/Shop Rent, Passive Branch Income & Charity Blessing
  RENT: {
    tier1: 35,
    tier2: 85,
    tier3: 160,
    utilitiesPerDay: 10,
  },
  BRANCH_INCOME: [0, 180, 420, 750],
  CHARITY: {
    cost: 150,
    ratingGain: 0.45,
    blessingDuration: 90,
  },

  // Cairo Districts Progression
  DISTRICTS: [
    { id: "sayeda",   minTotalCash: 0,    mult: 1.0,  icon: "🏘️" },
    { id: "downtown", minTotalCash: 700,  mult: 1.1,  icon: "🏙️" },
    { id: "zamalek",  minTotalCash: 1800, mult: 1.22, icon: "🌴" },
    { id: "hussein",  minTotalCash: 3200, mult: 1.35, icon: "🕌" },
  ],

  getDistrict(totalCash = 0) {
    const list = this.DISTRICTS || [];
    let cur = list[0] || { id: "sayeda", minTotalCash: 0, mult: 1.0, icon: "🏘️" };
    for (const d of list) {
      if (totalCash >= d.minTotalCash) cur = d;
    }
    return cur;
  },

  // Shop Evolution Tiers (Street Cart -> Neon Kiosk -> Downtown Empire)
  SHOP_TIERS: [
    { tier: 1, minTotalCash: 0,    priceMult: 1.0,  icon: "🛒" },
    { tier: 2, minTotalCash: 450,  priceMult: 1.15, icon: "🏪" },
    { tier: 3, minTotalCash: 1100, priceMult: 1.32, icon: "🏛️" },
  ],

  // Shop Reputation / Rating (1.0 - 5.0 stars)
  RATING: {
    MIN: 1.0,
    MAX: 5.0,
    START: 3.0,
    GOOD_SERVE_GAIN: 0.08,
    BLOGGER_BONUS_GAIN: 0.35,
    EVENT_BONUS_GAIN: 0.15,
    MISTAKE_LOSS: 0.18,
    IMPATIENT_LOSS: 0.24,
  },

  // Achievements
  ACHIEVEMENTS: [
    { id: "takleyaKing", icon: "🧅", target: 10, reward: 50 },
    { id: "speedDemon",  icon: "⚡", target: 5,  reward: 45 },
    { id: "noMistake",   icon: "🎯", target: 10, reward: 55 },
    { id: "vipHost",     icon: "🌟", target: 3,  reward: 65 },
    { id: "groupMaster", icon: "👥", target: 3,  reward: 60 },
    { id: "deliveryPro", icon: "🛵", target: 3,  reward: 70 },
    { id: "tycoon",      icon: "👑", target: 1500, reward: 100 },
  ],

  // Crazy Shift Challenge Mode (3-minute high-score sprint with 3 strikes)
  RUSH_MODE: {
    DURATION: 180,
    MAX_STRIKES: 3,
  },

  // Optional Rewarded Ads & Compact Banner limits
  ADS: {
    // "auto" | "crazygames" | "adsense" | "mock"
    PROVIDER: "auto",
    MAX_HEART_RECOVERIES_PER_CHALLENGE: 2,
    HEART_RECOVERY_COOLDOWN_MS: 35000,
    DAILY_REWARDED_CAP: 20,
    DAY_BONUS_PCT: 0.5,
    DAY_BONUS_MIN: 40,
    DAY_BONUS_MAX: 150,
    FEVER_DURATION: 20,
    SUPPLY_REFILL_AMOUNT: 8,
    ADSENSE: {
      // Set PUBLISHER_ID (e.g. "ca-pub-1234567890123456") and BANNER_SLOT_ID from your Google AdSense account.
      // Leave empty ("") to use the built-in MockAdProvider for local/GitHub Pages testing.
      PUBLISHER_ID: "",
      BANNER_SLOT_ID: "",
      TEST_MODE: true,
    },
    ADSTERRA: {
      BANNER_KEY: "",
      BANNER_SCRIPT: "",
      BANNER_WIDTH: 728,
      BANNER_HEIGHT: 90,
      SMARTLINK_URL: "",
    },
    BIDVERTISER: {
      PID: "947346",
      BID: "2109546",
      WIDTH: 728,
      HEIGHT: 90,
    },
    HILLTOPADS: {
      SCRIPT_SRC: "//quarrelsomebitter.com/bXX.VMs-dmG/lq0/YoWvcl/ueymK9pu/ZSUjl-kvPMTPcg3gNNzyAOzzNzjnUgtSNRzQca3dMpD/Mb2/OPQD",
      VIDEO_SCRIPT_SRC: "//quarrelsomebitter.com/b/XrV/shd.Gqls0kYGWvca/Zeim/9/uhZmU/l/kgPLTvce3LNqzCA/4zMBjdkEtINTz_cY3HMADhgizpMswE",
      WIDTH: 300,
      HEIGHT: 250,
    },
  },

  getShopTier(totalCash = 0) {
    const tiers = this.SHOP_TIERS || [];
    let current = tiers[0] || { tier: 1, minTotalCash: 0, priceMult: 1.0, icon: "🛒" };
    for (const t of tiers) {
      if (totalCash >= t.minTotalCash) current = t;
    }
    return current;
  },

  getRatingMultiplier(rating = 3.0) {
    const clamped = Math.max(1, Math.min(5, rating));
    return Number((0.8 + (clamped - 1) * 0.14).toFixed(2));
  },

  getDayGoal(day) {
    return 110 + (day - 1) * 75;
  },
};
