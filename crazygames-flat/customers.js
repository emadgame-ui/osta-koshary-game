/**
 * customers.js
 * Cartoon Cairo street customers with sequential order numbers (#101, #102...),
 * visual order speech bubbles (Koshary + unlocked Desserts), patience meters,
 * Egyptian street looks, and accuracy/speed/dessert payout evaluation.
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.CustomerManager = class CustomerManager {
  constructor() {
    this.slots = [null, null, null, null];
    this.spawnTimer = 1.8;
    this.time = 0;
    this.isPortrait = false;
    this.portraitCustY = 350;
    this.nextOrderNum = 101;
    this.paceState = "calm"; // "calm" | "warming" | "rush" | "breather" | "closing" | "restockWait"
    this.breatherTimer = 0;
    this.lastSpawnInterval = 5.4;
    this.hypeTimer = 0;
    this.blessingTimer = 0;
    this.nextGroupId = 1;
    this.activeGroups = {}; // groupId -> { total, served }

    this.archetypes = [
      { name: "Uncle Samir", skin: "#cf8e63", shirt: "#2b6cb0", hair: "#dcdcdc", hat: "tarboosh", mustache: true, glasses: false },
      { name: "Nour", skin: "#dfa57c", shirt: "#d53f8c", hair: "#1f1a24", hat: "hijab", hijabColor: "#38b2ac", mustache: false, glasses: false },
      { name: "Karim", skin: "#b8764c", shirt: "#2f855a", hair: "#1b1820", hat: "cap", mustache: false, glasses: true },
      { name: "Tanta Nadia", skin: "#e0a984", shirt: "#805ad5", hair: "#2b2129", hat: "hijab", hijabColor: "#ed8936", mustache: false, glasses: true },
      { name: "Mido", skin: "#d4946a", shirt: "#e53e3e", hair: "#1c1922", hat: "none", mustache: false, glasses: false },
      { name: "Osta Hassan", skin: "#a96942", shirt: "#4a5568", hair: "#222222", hat: "taqiya", mustache: true, glasses: false },
      { name: "Mr. Atef", skin: "#c98b63", shirt: "#1e3a8a", hair: "#333333", hat: "none", mustache: true, glasses: true, vipType: "teacher", cashBonus: 18, patienceScale: 0.8 },
      { name: "Salma VIP", skin: "#e3aa86", shirt: "#db2777", hair: "#1f1a24", hat: "hijab", hijabColor: "#ffca3a", mustache: false, glasses: true, vipType: "blogger", cashBonus: 35, patienceScale: 0.92 },
      { name: "Youssef", skin: "#d1936a", shirt: "#059669", hair: "#1b1820", hat: "cap", mustache: false, glasses: false, vipType: "kindYouth", cashBonus: 8, patienceScale: 1.15 },
      { name: "Tarek", skin: "#c4845a", shirt: "#f97316", hair: "#1c1922", hat: "none", mustache: false, glasses: true, vipType: "rushed", cashBonus: 16, patienceScale: 0.68 },
      { name: "Laila", skin: "#e2ac87", shirt: "#0891b2", hair: "#1f1a24", hat: "hijab", hijabColor: "#f43f5e", mustache: false, glasses: false, canModify: true, cashBonus: 10, patienceScale: 1.05 },
      { name: "Alex", skin: "#f4c7a1", shirt: "#eab308", hair: "#92400e", hat: "cap", mustache: false, glasses: true, vipType: "tourist", cashBonus: 32, patienceScale: 1.15 },
    ];
  }

  resetDay() {
    const pacing = window.KosharyShop.CONFIG.CUSTOMER_PACING || {};
    this.slots = [null, null, null, null];
    this.spawnTimer = pacing.FIRST_SPAWN_DELAY ?? 1.8;
    this.time = 0;
    this.paceState = "calm";
    this.breatherTimer = 0;
    this.lastSpawnInterval = pacing.MAX_INTERVAL ?? 7.6;
    this.hypeTimer = 0;
    this.blessingTimer = 0;
    this.activeGroups = {};
  }

  /** Computes a smooth staged arrival interval (~30s in calm times, fast during Rush Hour!). */
  getNextSpawnInterval(day, shiftProgress = 0, activeCount = 0, maxCustomers = 3, isRush = false) {
    const p = window.KosharyShop.CONFIG.CUSTOMER_PACING || {};
    const minInt = isRush ? (p.RUSH_MIN_INTERVAL ?? 3.5) : (p.MIN_INTERVAL ?? 30.0);
    const maxInt = isRush ? (p.RUSH_MAX_INTERVAL ?? 6.0) : (p.MAX_INTERVAL ?? 36.0);
    const jitter = isRush ? 0.6 : (p.JITTER ?? 2.0);
    const rushStart = p.RUSH_START ?? 0.42;
    const rushEnd = p.RUSH_END ?? 0.78;
    const closingStart = p.CLOSING_START ?? 0.88;

    const prog = Math.max(0, Math.min(1, shiftProgress));
    const dayEase = Math.min(0.4, (Math.max(1, day) - 1) * 0.07);

    let intensity = 0.2;
    if (isRush || (prog >= rushStart && prog <= rushEnd)) {
      intensity = 0.85 + Math.sin(((prog - rushStart) / Math.max(0.01, rushEnd - rushStart)) * Math.PI) * 0.15;
      this.paceState = "rush";
    } else if (prog < 0.25) {
      intensity = 0.1 + (prog / 0.25) * 0.2;
      this.paceState = "calm";
    } else if (prog < rushStart) {
      intensity = 0.3 + ((prog - 0.25) / Math.max(0.01, rushStart - 0.25)) * 0.35;
      this.paceState = "warming";
    } else if (prog >= closingStart) {
      intensity = 0.2;
      this.paceState = "closing";
    } else {
      intensity = 0.5;
      this.paceState = "warming";
    }

    const effectiveIntensity = Math.min(1, intensity + dayEase);
    let interval = maxInt - (maxInt - minInt) * effectiveIntensity;
    interval += (Math.random() * 2 - 1) * jitter;

    if (!isRush && activeCount >= Math.max(1, maxCustomers - 1) && prog < closingStart && Math.random() < (p.BREATHER_CHANCE ?? 0.22)) {
      const breather = p.BREATHER_DURATION ?? 4.5;
      interval += breather;
      this.breatherTimer = breather;
      this.paceState = "breather";
    }

    this.lastSpawnInterval = Math.max(minInt, Math.min(maxInt + (isRush ? 1.0 : (p.BREATHER_DURATION ?? 4.5)), interval));
    return this.lastSpawnInterval;
  }

  allocateOrderNumber() {
    const num = this.nextOrderNum;
    this.nextOrderNum += 1;
    return num;
  }

  setLayout(isPortrait, worldH = 600, upgrades = {}) {
    this.isPortrait = Boolean(isPortrait);
    const hasDesserts =
      window.KosharyShop._hasDessertsUnlocked && window.KosharyShop._hasDessertsUnlocked();
    this.portraitCustY = Math.round(Math.max(308, worldH * (hasDesserts ? 0.32 : 0.35))) - 6;
    const positions = this._getSlotPositions(2, upgrades);
    for (const p of positions) {
      const c = this.slots[p.slotIdx];
      if (c) {
        c.x = p.x;
        c.y = p.y;
      }
    }
    if (this.isPortrait && this.slots[1]) {
      if (!this.slots[0]) {
        this.slots[0] = this.slots[1];
        this.slots[0].slotIdx = 0;
        this.slots[0].x = 140;
        this.slots[0].y = this.portraitCustY;
      } else if (!this.slots[2]) {
        this.slots[2] = this.slots[1];
        this.slots[2].slotIdx = 2;
        this.slots[2].x = 400;
        this.slots[2].y = this.portraitCustY;
      }
      this.slots[1] = null;
    }
  }

  _getSlotPositions(day, upgrades = {}) {
    if (this.isPortrait) {
      return [
        { slotIdx: 0, x: 140, y: this.portraitCustY },
        { slotIdx: 2, x: 400, y: this.portraitCustY },
      ];
    }
    if ((upgrades.streetSeating || 0) > 0) {
      return [
        { slotIdx: 0, x: 138, y: 274 },
        { slotIdx: 1, x: 386, y: 274 },
        { slotIdx: 2, x: 638, y: 274 },
        { slotIdx: 3, x: 886, y: 274 },
      ];
    }
    if (day === 1) {
      return [
        { slotIdx: 0, x: 310, y: 274 },
        { slotIdx: 2, x: 714, y: 274 },
      ];
    }
    return [
      { slotIdx: 0, x: 196, y: 274 },
      { slotIdx: 1, x: 512, y: 274 },
      { slotIdx: 2, x: 828, y: 274 },
    ];
  }

  _generateOrder(day, upgrades = {}, counter = null) {
    // Customers can still request any Koshary/unlocked item even if out of stock
    const canUse = () => true;
    const order = [];

    // Core base items (include only if in stock)
    if (canUse("rice")) order.push("rice");
    if (canUse("pasta")) order.push("pasta");

    const extrasPool = (
      day === 1
        ? ["hommos", "salsa", "daa", "takleya"]
        : ["hommos", "salsa", "daa", "shatta", "takleya"]
    ).filter(canUse);

    if (extrasPool.includes("salsa") && Math.random() < 0.85) {
      order.push("salsa");
    }

    const extraCount =
      day === 1 ? 1 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 3);
    const maxItems = order.length + extraCount;

    const shuffled = extrasPool.slice().sort(() => Math.random() - 0.5);
    for (const item of shuffled) {
      if (order.length >= maxItems) break;
      if (!order.includes(item)) order.push(item);
    }

    // Add unlocked & in-stock dessert ~60% of the time for higher-value orders
    const unlockedDesserts = (window.KosharyShop.CONFIG.DESSERTS || []).filter(
      (d) => (upgrades[d.id] || 0) > 0 && canUse(d.id)
    );
    if (unlockedDesserts.length > 0 && Math.random() < 0.6) {
      const picked = unlockedDesserts[Math.floor(Math.random() * unlockedDesserts.length)];
      order.push(picked.id);
    }

    // Add quick side item (Tagine or Cold Pepsi) ~28% of the time
    const availableSides = (window.KosharyShop.CONFIG.SIDES || []).filter((s) => canUse(s.id));
    if (availableSides.length > 0 && Math.random() < 0.28) {
      const pickedSide = availableSides[Math.floor(Math.random() * availableSides.length)];
      order.push(pickedSide.id);
    }

    // Spice / Sauce modifiers (Day 2+ or 30% chance): Extra Shatta, Extra Salsa, or No Da'a
    let modifier = null;
    if (day >= 2 || Math.random() < 0.28) {
      const roll = Math.random();
      if (roll < 0.22 && order.includes("shatta")) {
        order.push("shatta");
        modifier = "extraShatta";
      } else if (roll < 0.4 && order.includes("salsa")) {
        order.push("salsa");
        modifier = "extraSalsa";
      } else if (roll < 0.54 && order.includes("daa")) {
        const idx = order.indexOf("daa");
        if (idx !== -1) order.splice(idx, 1);
        modifier = "noDaa";
      }
    }

    // Safety fallback: if core items were depleted, allow any single available item
    if (order.length === 0) {
      const fallback = (window.KosharyShop.CONFIG.INGREDIENTS || [])
        .map((i) => i.id)
        .filter(canUse);
      if (fallback.length > 0) {
        order.push(fallback[Math.floor(Math.random() * fallback.length)]);
      } else if (unlockedDesserts.length > 0) {
        order.push(unlockedDesserts[0].id);
      } else {
        // Everything is truly out of stock — avoid generating an impossible order
        return null;
      }
    }

    const canonical = [
      ...window.KosharyShop.CONFIG.INGREDIENTS.map((i) => i.id),
      ...(window.KosharyShop.CONFIG.DESSERTS || []).map((d) => d.id),
      ...(window.KosharyShop.CONFIG.SIDES || []).map((s) => s.id),
    ];
    order.sort((a, b) => canonical.indexOf(a) - canonical.indexOf(b));
    return { order, modifier };
  }

  spawnCustomer(day, upgrades = {}, counter = null, groupId = null) {
    const positions = this._getSlotPositions(day, upgrades);
    const open = positions.filter((p) => !this.slots[p.slotIdx]);
    if (open.length === 0) return null;

    const gen = this._generateOrder(day, upgrades, counter);
    if (!gen || !gen.order) {
      this.paceState = "restockWait";
      return null;
    }
    let { order, modifier } = gen;

    const chosenPos = open[Math.floor(Math.random() * open.length)];
    let arch = this.archetypes[Math.floor(Math.random() * this.archetypes.length)];
    const vipRollChance = 0.18 * (upgrades.viralAds || 0) + 0.22 * (upgrades.tvCommercial || 0) + 0.15 * (upgrades.vipMagnet || 0);
    if (vipRollChance > 0 && Math.random() < vipRollChance) {
      const vips = this.archetypes.filter((a) => a.vipType === "blogger" || a.vipType === "teacher");
      if (vips.length > 0) arch = vips[Math.floor(Math.random() * vips.length)];
    }

    const patienceMult =
      1 +
      (upgrades.patience || 0) * 0.2 +
      (upgrades.heavySalsa || 0) * 0.12 +
      (upgrades.teaMaker || 0) * 0.25 +
      (upgrades.musicSpeaker || 0) * 0.22;
    const vipPatience = arch.patienceScale || 1.0;
    const basePatience = (Math.max(17, 25 - (day - 1) * 1.4) + order.length * 1.7) * vipPatience * (1 + 0.15 * (upgrades.waitingBenches || 0));
    const maxPatience = basePatience * patienceMult;
    const orderNum = this.allocateOrderNumber();
    const sizeRoll = Math.random();
    const size = sizeRoll < 0.25 ? "S" : sizeRoll < 0.72 ? "M" : "L";
    const isMysteryCritic = !arch.vipType && Math.random() < 0.1;
    const regularChance = 0.18 + (upgrades.loyaltyCards || 0) * 0.22;
    const isRegular = !arch.vipType && !isMysteryCritic && day >= 2 && Math.random() < regularChance;
    const isHaggler = !arch.vipType && !isMysteryCritic && !isRegular && day >= 2 && Math.random() < 0.1;
    const isBlessing = !arch.vipType && !isMysteryCritic && !isRegular && !isHaggler && day >= 2 && Math.random() < 0.07;
    const isVisa = !arch.vipType && !isBlessing && Math.random() < 0.45;
    const isTakeaway = Math.random() < 0.22;

    // Tourists prefer mild Koshary (no shatta)
    if (arch.vipType === "tourist") {
      for (let i = order.length - 1; i >= 0; i--) {
        if (order[i] === "shatta") order.splice(i, 1);
      }
      if (modifier === "extraShatta") modifier = null;
    }

    const customer = {
      orderNum,
      slotIdx: chosenPos.slotIdx,
      x: chosenPos.x,
      y: chosenPos.y,
      arch,
      vipType: arch.vipType || null,
      order,
      size,
      isMysteryCritic,
      isRegular,
      isHaggler,
      isBlessing,
      isVisa,
      isTakeaway,
      blindTimer: 3.8,
      modifier: modifier || null,
      groupId: groupId || null,
      modifiedOnce: false,
      patience: maxPatience,
      maxPatience,
      warned: false,
      enterAnim: 0,
      mood: "waiting",
      exitTimer: 0,
    };
    this.slots[chosenPos.slotIdx] = customer;
    return customer;
  }

  update(dt, day, upgrades, soundFX, particles, onPatienceExpired, counter = null, shiftProgress = 0, extra = {}) {
    this.time += dt;
    if (this.hypeTimer > 0) this.hypeTimer = Math.max(0, this.hypeTimer - dt);
    if (this.blessingTimer > 0) this.blessingTimer = Math.max(0, this.blessingTimer - dt);
    const p = window.KosharyShop.CONFIG.CUSTOMER_PACING || {};
    const prog = Math.max(0, Math.min(1, shiftProgress));
    const rushStart = p.RUSH_START ?? 0.45;
    const rushEnd = p.RUSH_END ?? 0.84;
    const closingStart = p.CLOSING_START ?? 0.88;

    if (this.breatherTimer > 0) {
      this.breatherTimer = Math.max(0, this.breatherTimer - dt);
      this.paceState = "breather";
    } else if (counter && typeof counter.hasAnyAvailable === "function" && !counter.hasAnyAvailable(upgrades)) {
      this.paceState = "restockWait";
    } else if (extra.matchRush) {
      this.paceState = "rush";
    } else if (prog < 0.25) {
      this.paceState = "calm";
    } else if (prog < rushStart) {
      this.paceState = "warming";
    } else if (prog <= rushEnd) {
      this.paceState = "rush";
    } else if (prog >= closingStart) {
      this.paceState = "closing";
    } else {
      this.paceState = "warming";
    }

    const activeCount = this.slots.filter((c) => c !== null).length;
    const baseMax = this.isPortrait ? 2 : (upgrades.streetSeating || 0) > 0 ? 4 : day === 1 ? 2 : 3;
    // During opening calm phase on Day 2+, stage arrival cap gradually before opening 3rd slot
    const maxCustomers = prog < 0.22 && !extra.matchRush && !extra.isRushMode ? Math.min(baseMax, 2) : baseMax;
    const isInRushWindow = prog >= rushStart && prog <= rushEnd;
    const isRushNow = Boolean(extra.matchRush || extra.isRushMode || isInRushWindow);
    const minInt = isRushNow ? (p.RUSH_MIN_INTERVAL ?? 3.5) : (p.MIN_INTERVAL ?? 30.0);
    const eventPatienceDrain = extra.eventPatienceMult ?? 1.0;
    const spawnRateMult = extra.spawnRateMult ?? 1.0;
    this.blindMode = Boolean(extra.blindMode);

    // If entering Rush Hour while a long 30s calm timer was ticking, bring the next wave smoothly!
    if (isRushNow && this.spawnTimer > 5.0) {
      this.spawnTimer = 2.0;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && activeCount < maxCustomers) {
      // Occasionally spawn a 2-person Group Order when 2+ slots are open
      const freeSlots = maxCustomers - activeCount;
      let spawned = null;
      if (freeSlots >= 2 && Math.random() < 0.18) {
        const gId = this.nextGroupId++;
        const c1 = this.spawnCustomer(day, upgrades, counter, gId);
        const c2 = this.spawnCustomer(day, upgrades, counter, gId);
        if (c1 && c2) {
          this.activeGroups[gId] = { total: 2, served: 0 };
          spawned = c1;
        } else if (c1) {
          c1.groupId = null;
          spawned = c1;
        }
      } else {
        spawned = this.spawnCustomer(day, upgrades, counter);
      }

      if (spawned) {
        const rawNext = this.getNextSpawnInterval(
          day,
          shiftProgress,
          this.slots.filter((c) => c !== null).length,
          maxCustomers,
          isRushNow || this.hypeTimer > 0
        );
        const signMult =
          1 /
          (1 +
            (upgrades.solarSign || 0) * 0.18 +
            (upgrades.streetBarker || 0) * 0.25 +
            (upgrades.tvCommercial || 0) * 0.4);
        this.spawnTimer = Math.max(
          1.4,
          (Math.max(minInt, rawNext * (this.hypeTimer > 0 ? 0.72 : 1)) * signMult) / spawnRateMult
        );
      } else {
        // Retry gently while waiting for supplies to arrive
        this.spawnTimer = 1.6;
      }
    }

    for (let i = 0; i < this.slots.length; i++) {
      const c = this.slots[i];
      if (!c) continue;

      c.enterAnim = Math.min(1, c.enterAnim + dt * 4.5);

      if (c.mood !== "waiting") {
        c.exitTimer -= dt;
        if (c.exitTimer <= 0) {
          this.slots[i] = null;
        }
        continue;
      }

      const acScale = Math.max(0.55, 1 - (upgrades.shopAc || 0) * 0.18);
      const shadeScale = Math.max(
        0.35,
        1 -
          (upgrades.umbrellaAwning || 0) * 0.22 -
          (upgrades.crispyLentils || 0) * 0.12 -
          (upgrades.vipSecurity || 0) * 0.25
      );
      if (this.blindMode && c.blindTimer > 0) {
        c.blindTimer = Math.max(0, c.blindTimer - dt);
      }
      const torshiScale = Math.max(0.55, 1 - (upgrades.torshiBuffet || 0) * 0.16);
      const empScale = (upgrades.cairoMegaCorp || 0) > 0 ? 0.05 : (upgrades.goldenEmperor || 0) > 0 ? 0.2 : 1.0;
      const drainScale =
        Math.max(0.55, 1 - (upgrades.cashierHelper || 0) * 0.14) * eventPatienceDrain * acScale * shadeScale * empScale * torshiScale;
      c.patience -= dt * drainScale;
      const frac = c.patience / c.maxPatience;

      // Order-changer customer modifies order once mid-wait!
      if (c.arch && c.arch.canModify && !c.modifiedOnce && frac <= 0.62 && frac >= 0.42) {
        c.modifiedOnce = true;
        const I18n = window.KosharyShop.I18n;
        if (!c.order.includes("pepsi") && (!counter || counter.isAvailable("pepsi", upgrades))) {
          c.order.push("pepsi");
          particles.addReaction(c.x, c.y - 105, I18n.t("modifiers.orderChanged", { mod: I18n.t("ingredients.pepsi.short") }), "#38bdf8", 0.92);
        } else if (!c.order.includes("hommos") && (!counter || counter.isAvailable("hommos", upgrades))) {
          c.order.push("hommos");
          particles.addReaction(c.x, c.y - 105, I18n.t("modifiers.orderChanged", { mod: I18n.t("ingredients.hommos.short") }), "#ffca3a", 0.92);
        }
      }

      if (frac <= 0.3 && !c.warned) {
        c.warned = true;
        const msg = window.KosharyShop.I18n.t("reactions.impatient");
        particles.addReaction(c.x, c.y - 102, msg, "#ffca3a", 0.9);
        soundFX.playImpatientBell();
      }

      if (c.patience <= 0) {
        c.mood = "angry";
        c.exitTimer = 0.7;
        particles.addReaction(
          c.x,
          c.y - 105,
          window.KosharyShop.I18n.t("reactions.impatient"),
          "#ff595e",
          1.05
        );
        soundFX.playWrongOrder();
        onPatienceExpired(c);
      }
    }
  }

  /** Evaluates a served bowl/tray against customer order; includes dessert, sides, modifiers, VIP, group, rating, tier & event bonuses. */
  serveCustomer(slotIdx, bowlIngredients, upgrades, soundFX, particles, multipliers = {}) {
    const c = this.slots[slotIdx];
    if (!c || c.mood !== "waiting") return null;

    const reqCounts = {};
    for (const id of c.order) reqCounts[id] = (reqCounts[id] || 0) + 1;
    const gotCounts = {};
    for (const id of bowlIngredients) gotCounts[id] = (gotCounts[id] || 0) + 1;

    const reqKeys = Object.keys(reqCounts);
    const gotKeys = Object.keys(gotCounts);
    const exactMatch =
      reqKeys.every((id) => (gotCounts[id] || 0) >= reqCounts[id]) &&
      gotKeys.every((id) => Boolean(reqCounts[id]));

    if (exactMatch) {
      const patienceRatio = Math.max(0, c.patience / c.maxPatience);
      let dessertBonus = 0;
      for (const d of window.KosharyShop.CONFIG.DESSERTS || []) {
        if (reqCounts[d.id]) {
          const lvl = upgrades[d.id] || 1;
          dessertBonus += Math.round(d.basePrice * (lvl >= 2 ? 1.35 : 1));
        }
      }

      let sideBonus = 0;
      const sideSpiceMult = 1 + (upgrades.specialTagine || 0) * 0.25 + (upgrades.butterGhee || 0) * 0.35;
      const drinkCoolerMult = (upgrades.selfServeDrinks || 0) > 0 ? 1.25 : 1.0;
      for (const s of window.KosharyShop.CONFIG.SIDES || []) {
        if (reqCounts[s.id]) {
          const isColdDrink = s.id === "pepsi" || s.id === "asab";
          sideBonus += Math.round(s.basePrice * sideSpiceMult * (isColdDrink ? drinkCoolerMult : 1));
        }
      }

      const vipLoungeMult = 1 + (upgrades.vipLounge || 0) * 0.35 + (upgrades.tvCommercial || 0) * 0.4;
      const vipCashBonus = Math.round(((c.arch && c.arch.cashBonus) || 0) * vipLoungeMult);
      const recipeMult =
        1 +
        (upgrades.secretDaa || 0) * 0.18 +
        (upgrades.viralAds || 0) * 0.15 +
        (upgrades.garlicVinegar || 0) * 0.3 +
        (upgrades.butterGhee || 0) * 0.35 +
        (upgrades.truffleTakleya || 0) * 0.45;
      const sizeMult = c.size === "XL" ? 1.85 : c.size === "L" ? 1.4 : 1.0;
      const specialMult =
        multipliers.dailySpecial && reqCounts[multipliers.dailySpecial] ? 1.35 : 1.0;
      const baseCash =
        Math.round((20 + c.order.length * 6) * recipeMult * sizeMult * specialMult) +
        dessertBonus +
        sideBonus +
        vipCashBonus;
      const hypeMult = this.hypeTimer > 0 ? 1.35 : 1.0;
      const blessingMult = this.blessingTimer > 0 ? 2.0 : 1.0;
      const queueMult = 1 + (upgrades.digitalQueue || 0) * 0.15;
      const tipMult =
        (1 +
          (upgrades.bigTips || 0) * 0.25 +
          (upgrades.cashierHelper || 0) * 0.18 +
          (upgrades.heavySalsa || 0) * 0.12 +
          (upgrades.smartPos || 0) * 0.3 +
          (upgrades.freshLemon || 0) * 0.35 +
          (upgrades.musicSpeaker || 0) * 0.25 +
          (upgrades.nightLights || 0) * 0.35 +
          (upgrades.vipSecurity || 0) * 0.4 +
          (upgrades.secretChili || 0) * 0.45 +
          ((upgrades.aiRoboChef || 0) > 0 ? 0.6 : 0)) *
        (multipliers.eventTipMult || 1.0) *
        hypeMult *
        blessingMult *
        queueMult;
      const trophyMult =
        ((upgrades.goldenTrophy || 0) > 0 ? 1.2 : 1.0) *
        ((upgrades.diamondTrophy || 0) > 0 ? 1.5 : 1.0) *
        ((upgrades.goldenEmperor || 0) > 0 ? 2.0 : 1.0) *
        ((upgrades.aiRoboChef || 0) > 0 ? 1.75 : 1.0) *
        ((upgrades.quantumKitchen || 0) > 0 ? 3.0 : 1.0) *
        ((upgrades.cairoMegaCorp || 0) > 0 ? 5.0 : 1.0);
      const feverMult = multipliers.feverActive ? 2.0 : 1.0;
      const revMult =
        (1 +
          (upgrades.bigTips || 0) * 0.12 +
          (upgrades.cashierHelper || 0) * 0.08 +
          (upgrades.goldPlating || 0) * 0.3 +
          (upgrades.nightLights || 0) * 0.25 +
          (upgrades.vipSkyline || 0) * 0.4) *
        (multipliers.ratingMult || 1.0) *
        (multipliers.tierMult || 1.0) *
        (multipliers.districtMult || 1.0) *
        (multipliers.fridayMult || 1.0) *
        trophyMult *
        feverMult;
      const speedTip = Math.round(patienceRatio * 18 * tipMult);
      let total = Math.round((baseCash + speedTip) * revMult);
      if (multipliers.goldenTakleya) total += 12;
      if (multipliers.freshPotBonus) total += 5;
      if (c.isMysteryCritic) total += 60;
      if (c.isRegular) total += 20 + (upgrades.loyaltyCards || 0) * 55;
      if (c.isTakeaway) total += (upgrades.autoCashierServe || 0) > 0 ? 30 : 10;
      total +=
        (upgrades.teaMaker || 0) * 25 +
        (upgrades.crispyLentils || 0) * 22 +
        (upgrades.heatLamps || 0) * 25 +
        (upgrades.masterKitchen || 0) * 35 +
        (reqCounts.shatta ? (upgrades.secretChili || 0) * 40 : 0);

      c.mood = "happy";
      c.exitTimer = 0.65;
      const I18n = window.KosharyShop.I18n;
      const praise = I18n.t("reactions.serveGreat");
      const curr = I18n.t("currency");
      particles.emitCoins(c.x, c.y - 45, c.vipType === "blogger" ? 20 : 14);
      particles.addReaction(c.x, c.y - 130, `${praise}`, "#38d399", 1.02);

      // Group Order Combo check
      let groupCompleted = false;
      if (c.groupId && this.activeGroups[c.groupId]) {
        const g = this.activeGroups[c.groupId];
        g.served += 1;
        if (g.served >= g.total) {
          groupCompleted = true;
          total += 25;
          particles.addReaction(c.x, c.y - 134, I18n.t("customerTypes.groupCombo"), "#ffca3a", 1.05);
          delete this.activeGroups[c.groupId];
        }
      }

      // Kind local restores patience to other waiting customers; Blogger triggers Hype Mode!
      if (c.vipType === "kindYouth") {
        for (const other of this.slots) {
          if (other && other !== c && other.mood === "waiting") {
            other.patience = Math.min(other.maxPatience, other.patience + other.maxPatience * 0.22);
          }
        }
        particles.addReaction(c.x, c.y - 130, I18n.t("vip.kindBoost"), "#8ecae6", 0.96);
      } else if (c.vipType === "blogger") {
        this.hypeTimer = 18;
        particles.addReaction(c.x, c.y - 130, I18n.t("vip.bloggerBoost"), "#ffca3a", 1.05);
      } else if (c.isMysteryCritic) {
        particles.addReaction(c.x, c.y - 132, I18n.t("gameplayPlus.criticReveal"), "#ffca3a", 1.12);
      }

      soundFX.playCashRegister();
      return {
        accurate: true,
        earned: Math.min(100, Math.max(5, total)),
        tip: speedTip,
        orderNum: c.orderNum,
        vipType: c.isMysteryCritic ? "critic" : (c.vipType || null),
        groupCompleted,
      };
    }

    c.mood = "angry";
    c.exitTimer = 0.75;
    const I18n = window.KosharyShop.I18n;
    const accidentalShatta = (gotCounts.shatta || 0) > (reqCounts.shatta || 0);
    const gripe = accidentalShatta ? I18n.t("modifiers.fireMouth") : I18n.t("reactions.serveWrong");
    if (accidentalShatta) {
      particles.emitSplash(c.x, c.y - 60, "#ff3326", 14);
    }
    particles.addReaction(c.x, c.y - 105, gripe, "#ff595e", 1.05);
    soundFX.playWrongOrder();
    return { accurate: false, earned: 0, tip: 0, orderNum: c.orderNum, vipType: c.vipType || null };
  }

  hitTest(x, y) {
    for (let i = 0; i < this.slots.length; i++) {
      const c = this.slots[i];
      if (!c || c.mood !== "waiting") continue;
      const bubbleTop = c.y - 216;
      const bubbleBot = c.y - 102;
      const inBubble = Math.abs(x - c.x) <= 126 && y >= bubbleTop && y <= bubbleBot;
      const inBody = Math.abs(x - c.x) <= 58 && y >= bubbleBot && y <= c.y + 34;
      if (inBubble || inBody) {
        return i;
      }
    }
    return -1;
  }

  hitTestBubble(x, y) {
    for (let i = 0; i < this.slots.length; i++) {
      const c = this.slots[i];
      if (!c || c.mood !== "waiting") continue;
      const bubbleTop = c.y - 216;
      const bubbleBot = c.y - 102;
      if (Math.abs(x - c.x) <= 126 && y >= bubbleTop && y <= bubbleBot) {
        return i;
      }
    }
    return -1;
  }

  draw(ctx, activeBowlIngredients = []) {
    for (const c of this.slots) {
      if (!c) continue;
      this._drawCustomer(ctx, c);
      if (c.mood === "waiting") {
        this._drawOrderBubble(ctx, c, activeBowlIngredients);
      }
    }
  }

  _drawCustomer(ctx, c) {
    const outline = window.KosharyShop.CONFIG.OUTLINE;
    const a = c.arch;
    const popY = (1 - c.enterAnim) * 45;
    const exitFade = c.mood === "waiting" ? 1 : Math.max(0.2, c.exitTimer / 0.75);
    const bob =
      c.mood === "happy"
        ? Math.abs(Math.sin(this.time * 14)) * -10
        : Math.sin(this.time * 3 + c.slotIdx) * 2.5;

    ctx.save();
    ctx.globalAlpha = exitFade;
    ctx.translate(c.x, c.y + popY + bob);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;

    ctx.fillStyle = a.shirt;
    ctx.beginPath();
    ctx.roundRect(-42, -32, 84, 65, 22);
    ctx.fill();
    ctx.stroke();

    if (a.hat === "hijab") {
      ctx.fillStyle = a.hijabColor;
      ctx.beginPath();
      ctx.arc(0, -64, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = a.skin;
    ctx.beginPath();
    ctx.arc(0, -62, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (a.hat === "none" || a.hat === "cap") {
      ctx.fillStyle = a.hair;
      ctx.beginPath();
      ctx.arc(0, -72, 26, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (a.hat === "cap") {
      ctx.fillStyle = "#ffca3a";
      ctx.beginPath();
      ctx.arc(0, -74, 27, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(0, -76, 34, 7);
      ctx.strokeRect(0, -76, 34, 7);
    } else if (a.hat === "tarboosh") {
      ctx.fillStyle = "#c92a2a";
      ctx.beginPath();
      ctx.moveTo(-18, -82);
      ctx.lineTo(18, -82);
      ctx.lineTo(14, -106);
      ctx.lineTo(-14, -106);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (a.hat === "taqiya") {
      ctx.fillStyle = "#fff6e5";
      ctx.beginPath();
      ctx.arc(0, -75, 25, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.arc(-9, -64, 3, 0, Math.PI * 2);
    ctx.arc(9, -64, 3, 0, Math.PI * 2);
    ctx.fill();

    if (a.glasses) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(-18, -71, 16, 13);
      ctx.strokeRect(2, -71, 16, 13);
      ctx.beginPath();
      ctx.moveTo(-2, -65);
      ctx.lineTo(2, -65);
      ctx.stroke();
    }

    if (a.mustache) {
      ctx.fillStyle = a.hair;
      ctx.beginPath();
      ctx.ellipse(-6, -53, 8, 3.5, -0.2, 0, Math.PI * 2);
      ctx.ellipse(6, -53, 8, 3.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (c.mood === "happy") {
      ctx.arc(0, -51, 8, 0.1, Math.PI - 0.1);
    } else if (c.mood === "angry" || c.patience / c.maxPatience < 0.3) {
      ctx.arc(0, -44, 7, Math.PI + 0.2, -0.2);
    } else {
      ctx.moveTo(-6, -50);
      ctx.lineTo(6, -50);
    }
    ctx.stroke();

    ctx.restore();
  }

  _drawOrderBubble(ctx, c, activeBowlIngredients) {
    const outline = window.KosharyShop.CONFIG.OUTLINE;
    const I18n = window.KosharyShop.I18n;

    const bw = this.isPortrait ? 236 : 256;
    const bh = 114;
    const bx = c.x - bw / 2;
    const by = c.y - 222;

    ctx.save();
    ctx.fillStyle = "#fff9ec";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 14);
    ctx.fill();
    ctx.stroke();

    // Speech pointer triangle
    ctx.beginPath();
    ctx.moveTo(c.x - 10, by + bh);
    ctx.lineTo(c.x, by + bh + 12);
    ctx.lineTo(c.x + 10, by + bh);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Order Number pill (#101, #102...) + clear Size label (صغير / وسط / كبير)
    const sizeLabel =
      c.size === "S"
        ? (I18n.isRTL() ? "صغير" : "Small")
        : c.size === "L" || c.size === "XL"
          ? (I18n.isRTL() ? "كبير" : "Large")
          : (I18n.isRTL() ? "وسط" : "Med");
    const numTxt = `#${c.orderNum} • ${sizeLabel}`;
    ctx.fillStyle = c.size === "L" || c.size === "XL" ? "#f97316" : c.size === "S" ? "#60a5fa" : "#ffca3a";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.font = I18n.getFont(900, 10.5);
    const numW = Math.max(66, ctx.measureText(numTxt).width + 14);
    ctx.beginPath();
    ctx.roundRect(bx + 8, by - 11, numW, 19, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.size === "L" || c.size === "XL" ? "#fff" : "#1a110d";
    ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(numTxt, bx + 8 + numW / 2, by - 1);

    // Clear Size Banner inside the top of the bubble so it's always visible
    const insideSizeTxt =
      c.size === "S"
        ? (I18n.isRTL() ? "🥣 الحجم المطلوب: صغير" : "🥣 Size: Small")
        : c.size === "L" || c.size === "XL"
          ? (I18n.isRTL() ? "🥣 الحجم المطلوب: كبير" : "🥣 Size: Large")
          : (I18n.isRTL() ? "🥣 الحجم المطلوب: وسط" : "🥣 Size: Medium");
    ctx.fillStyle = c.size === "L" || c.size === "XL" ? "#ea580c" : c.size === "S" ? "#2563eb" : "#b45309";
    ctx.font = I18n.getFont(900, 10.5);
    ctx.fillText(insideSizeTxt, c.x, by + 16);

    // Optional VIP / Special archetype / Group / Regular / Takeaway / Modifier pill on top-right corner of bubble
    const badgeLabel = c.groupId
      ? I18n.t("customerTypes.group")
      : c.vipType === "tourist"
        ? I18n.t("gameplayPlus.tourist")
        : c.vipType === "rushed"
          ? I18n.t("customerTypes.rushed")
          : c.vipType
            ? I18n.t(`vip.${c.vipType}`)
            : c.isBlessing
              ? (I18n.isRTL() ? "🤲 على باب الله" : "🤲 Blessing")
              : c.isHaggler
                ? (I18n.isRTL() ? "💬 مفاصل" : "💬 Haggler")
                : c.isVisa
                  ? (I18n.isRTL() ? "💳 فيزا" : "💳 Visa")
                  : c.isRegular
                  ? I18n.t("gameplayPlus.regular")
                  : c.isTakeaway
                    ? I18n.t("gameplayPlus.takeaway")
                    : c.modifier
                      ? I18n.t(`modifiers.${c.modifier}`)
                      : null;

    if (badgeLabel) {
      const vbg =
        c.vipType === "blogger"
          ? "#db2777"
          : c.vipType === "teacher"
            ? "#1e3a8a"
            : c.vipType === "rushed"
              ? "#ea580c"
              : c.groupId
                ? "#7c3aed"
                : c.modifier
                  ? "#b91c1c"
                  : "#059669";
      ctx.font = I18n.getFont(900, 9.5);
      const vw = Math.max(54, ctx.measureText(badgeLabel).width + 14);
      ctx.fillStyle = vbg;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx + bw - vw - 8, by - 16, vw, 19, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.fillText(badgeLabel, bx + bw - vw / 2 - 8, by - 6);
    }

    // Blind Chef Mode: hide order icons after 3.8s!
    if (this.blindMode && c.blindTimer <= 0) {
      ctx.fillStyle = "#1a110d";
      ctx.font = I18n.getFont(900, 14);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(I18n.isRTL() ? "🧠 ؟؟ افتكر الطلب!" : "🧠 ?? Remember Order!", c.x, by + bh / 2 - 4);
    } else {
    // Ingredient & Dessert icons + labels inside bubble (deduped with x2 indicator)
    const displayIds = [];
    const reqCounts = {};
    for (const id of c.order) {
      reqCounts[id] = (reqCounts[id] || 0) + 1;
      if (!displayIds.includes(id)) displayIds.push(id);
    }
    const gotCounts = {};
    for (const id of activeBowlIngredients) gotCounts[id] = (gotCounts[id] || 0) + 1;

    const count = displayIds.length;
    const cols = Math.min(4, count);
    const cellW = (bw - 20) / Math.max(1, cols);

    displayIds.forEach((id, idx) => {
      const row = Math.floor(idx / 4);
      const col = idx % 4;
      const itemsInRow = row === 0 ? Math.min(4, count) : count - 4;
      const rowStartX = c.x - ((itemsInRow - 1) * cellW) / 2;
      const ix = rowStartX + col * cellW;
      const iy = count > 4 ? by + 39 + row * 34 : by + 51;

      const hasIt = (gotCounts[id] || 0) >= reqCounts[id];
      if (hasIt) {
        ctx.fillStyle = "rgba(56, 211, 153, 0.28)";
        ctx.beginPath();
        ctx.roundRect(ix - 24, iy - 14, 48, 32, 7);
        ctx.fill();
      }

      window.KosharyShop.drawIngredientIcon(ctx, id, ix, iy - 2, 10.5);
      ctx.fillStyle = hasIt ? "#157f57" : "#1a110d";
      ctx.font = I18n.getFont(900, 9.8);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "center";
      const labelTxt =
        reqCounts[id] > 1
          ? `${I18n.t(`ingredients.${id}.short`)} ×${reqCounts[id]}`
          : I18n.t(`ingredients.${id}.short`);
      ctx.fillText(labelTxt, ix, iy + 16);
    });
    }

    // Patience meter bar at bottom of bubble
    const frac = Math.max(0, Math.min(1, c.patience / c.maxPatience));
    const barColor = frac > 0.55 ? "#38d399" : frac > 0.28 ? "#ffca3a" : "#ff595e";
    ctx.fillStyle = "#2b1b14";
    ctx.fillRect(bx + 12, by + bh - 14, bw - 24, 8);
    ctx.fillStyle = barColor;
    ctx.fillRect(bx + 13, by + bh - 13, (bw - 26) * frac, 6);

    ctx.restore();
  }
};
