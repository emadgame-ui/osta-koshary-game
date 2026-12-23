/**
 * counter.js
 * 2.5D First-Person Koshary Cart Counter:
 *  - Stack of empty bowls (click or drag to prep mat)
 *  - 1 or 2 Prep Slots (with layered visual bowl assembly + sauce pour bar)
 *  - 7 Interactive Ingredient Pots/Containers with hotkeys, steam & bounce
 *  - Trash Bin for discarding mistakes
 *  - Shared cartoon ingredient icon renderer (also used by customer bubbles)
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.drawIngredientIcon = function drawIngredientIcon(ctx, id, x, y, r = 14) {
  const outline = window.KosharyShop.CONFIG.OUTLINE;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.2;

  if (id === "rice") {
    ctx.fillStyle = "#f4ebd0";
    ctx.beginPath();
    ctx.arc(0, 1, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#6e472b";
    for (const [dx, dy] of [[-4, -3], [4, 2], [-2, 5], [5, -4], [0, 0]]) {
      ctx.beginPath();
      ctx.ellipse(dx * (r / 14), dy * (r / 14), 2.3, 1.4, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === "pasta") {
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#b87414";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-3, -1, r * 0.4, 0.2, Math.PI + 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4, 2, r * 0.35, -0.4, Math.PI - 0.3);
    ctx.stroke();
  } else if (id === "hommos") {
    ctx.fillStyle = "#f2c166";
    for (const [dx, dy] of [[-5, -3], [5, -3], [0, 4], [-5, 5], [5, 5]]) {
      ctx.beginPath();
      ctx.arc(dx * (r / 14), dy * (r / 14), r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (id === "salsa") {
    ctx.fillStyle = "#e03429";
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.95, 2, 0, r);
    ctx.quadraticCurveTo(-r * 0.95, 2, 0, -r);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff8a80";
    ctx.beginPath();
    ctx.arc(-3, 2, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === "daa") {
    ctx.fillStyle = "#f4e698";
    ctx.beginPath();
    ctx.roundRect(-r * 0.48, -r * 0.45, r * 0.96, r * 1.25, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#c8b24b";
    ctx.fillRect(-r * 0.24, -r * 0.9, r * 0.48, r * 0.45);
    ctx.strokeRect(-r * 0.24, -r * 0.9, r * 0.48, r * 0.45);
  } else if (id === "shatta") {
    ctx.fillStyle = "#ff3326";
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.4);
    ctx.quadraticCurveTo(r * 0.85, -r * 0.2, r * 0.35, r * 0.9);
    ctx.quadraticCurveTo(-r * 0.65, r * 0.3, -r * 0.55, -r * 0.4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#38b000";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.4);
    ctx.lineTo(-r * 0.75, -r * 0.85);
    ctx.stroke();
  } else if (id === "takleya") {
    ctx.strokeStyle = "#6e3512";
    ctx.lineWidth = 3.5;
    for (const [dx, dy] of [[-4, -2], [4, 0], [-1, 4]]) {
      ctx.beginPath();
      ctx.ellipse(dx * (r / 14), dy * (r / 14), r * 0.42, r * 0.24, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#d18442";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = "#6e3512";
      ctx.lineWidth = 3.5;
    }
  } else if (id === "rozBelLaban") {
    // Creamy rice pudding cup with cinnamon & pistachio
    ctx.fillStyle = "#8ecae6";
    ctx.beginPath();
    ctx.roundRect(-r * 0.65, -r * 0.25, r * 1.3, r * 0.95, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fffdf5";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.25, r * 0.72, r * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#c77d3e";
    ctx.beginPath();
    ctx.arc(-2, -r * 0.26, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#52b788";
    ctx.beginPath();
    ctx.arc(3, -r * 0.24, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === "omAli") {
    // Warm golden clay tagine of Om Ali with toasted nuts
    ctx.fillStyle = "#b55228";
    ctx.beginPath();
    ctx.ellipse(0, r * 0.25, r * 0.72, r * 0.48, 0, 0, Math.PI);
    ctx.lineTo(-r * 0.78, -r * 0.18);
    ctx.lineTo(r * 0.78, -r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f2b866";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.18, r * 0.78, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff6e5";
    for (const [dx, dy] of [[-4, -3], [4, -1], [0, 2]]) {
      ctx.beginPath();
      ctx.ellipse(dx * (r / 14), dy * (r / 14), 2.5, 1.4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === "qashouta") {
    // Rich layered Qashouta cup with cream & mango/berry topping
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(-r * 0.58, -r * 0.2);
    ctx.lineTo(r * 0.58, -r * 0.2);
    ctx.lineTo(r * 0.42, r * 0.78);
    ctx.lineTo(-r * 0.42, r * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff9ec";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.24, r * 0.66, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e63946";
    ctx.beginPath();
    ctx.arc(0, -r * 0.35, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (id === "tagen") {
    // Clay meat pasta tagine
    ctx.fillStyle = "#92400e";
    ctx.beginPath();
    ctx.ellipse(0, r * 0.22, r * 0.78, r * 0.48, 0, 0, Math.PI);
    ctx.lineTo(-r * 0.84, -r * 0.2);
    ctx.lineTo(r * 0.84, -r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d97706";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.2, r * 0.82, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#b91c1c";
    ctx.beginPath();
    ctx.arc(-3, -r * 0.2, r * 0.18, 0, Math.PI * 2);
    ctx.arc(4, -r * 0.16, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === "pepsi") {
    // Cold soda can
    ctx.fillStyle = "#1d4ed8";
    ctx.beginPath();
    ctx.roundRect(-r * 0.45, -r * 0.75, r * 0.9, r * 1.5, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(0, -r * 0.05, r * 0.28, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-r * 0.42, -r * 0.05, r * 0.84, r * 0.14);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(-r * 0.38, -r * 0.85, r * 0.76, r * 0.16);
    ctx.strokeRect(-r * 0.38, -r * 0.85, r * 0.76, r * 0.16);
  } else if (id === "torshi") {
    // Baladi pickles bowl
    ctx.fillStyle = "#f472b6";
    ctx.beginPath();
    ctx.ellipse(0, r * 0.2, r * 0.72, r * 0.42, 0, 0, Math.PI);
    ctx.lineTo(-r * 0.78, -r * 0.18);
    ctx.lineTo(r * 0.78, -r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.18, r * 0.76, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(-4, -r * 0.2, 3, 0, Math.PI * 2);
    ctx.arc(4, -r * 0.16, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === "asab") {
    // Frothy sugarcane juice cup
    ctx.fillStyle = "#84cc16";
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.6);
    ctx.lineTo(r * 0.45, -r * 0.6);
    ctx.lineTo(r * 0.34, r * 0.75);
    ctx.lineTo(-r * 0.34, r * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.6, r * 0.46, r * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
};

window.KosharyShop.CounterStation = class CounterStation {
  constructor() {
    this.time = 0;
    this.steamTimer = 0;
    this.isPortrait = false;
    this.counterTopY = 312;

    // Empty bowl stack & Trash bin hitboxes
    this.bowlStack = { x: 86, y: 410, w: 96, h: 78, bounce: 0 };
    this.trashBin = { x: 86, y: 525, w: 88, h: 86, wobble: 0 };
    this.sink = { x: 258, y: 566, w: 92, h: 46, bounce: 0, washProgress: 0 };
    this.maxBowls = 6;
    this.cleanBowls = 6;
    this.dirtyBowls = 0;

    // Prep slots (1 unlocked by default, up to 3 with upgrades; 2 in Co-op)
    this.slots = [
      this._createSlot(0, 265, 488),
      this._createSlot(1, 395, 488),
      this._createSlot(2, 431, 488),
    ];
    this.activeSlotIndex = 0;
    this.unlockedSlotCount = 1;
    this.extraSlotUnlocked = false;

    // Takleya finite stock (unless Auto-Refill upgrade is owned)
    this.takleyaStock = 6;
    this.takleyaMax = 6;
    this.autoRefillTakleya = false;

    // Full per-ingredient & dessert stock map (initialized from CONFIG.STOCK)
    this.stock = this._createDefaultStock();

    // Pot heat/freshness (0..100) for hot Koshary pots
    this.potHeat = { rice: 100, pasta: 100, hommos: 100, salsa: 100 };

    this.pots = window.KosharyShop.CONFIG.INGREDIENTS.map((ing) => ({
      ...ing,
      x: 525,
      y: 356,
      r: 44,
      bounce: 0,
    }));
    this.desserts = (window.KosharyShop.CONFIG.DESSERTS || []).map((d) => ({
      ...d,
      x: 200,
      y: 365,
      r: 36,
      bounce: 0,
    }));
    this.sides = (window.KosharyShop.CONFIG.SIDES || []).map((s) => ({
      ...s,
      x: 960,
      y: 356,
      r: 34,
      bounce: 0,
    }));
    this.takleyaPan = {
      x: 952,
      y: 486,
      r: 36,
      state: "idle", // "idle" | "frying" | "golden" | "burnt"
      timer: 0,
      fryTime: 3.6,
      burnTime: 8.2,
      bounce: 0,
    };
    this.hasGoldenTakleya = false;
    this.bigStorageLevel = 0;
    this.thermalPotsLevel = 0;
    this.quickBaseUnlocked = false;
    this.tipJar = { x: 162, y: 410, r: 26, coins: 0, maxCoins: 20, bounce: 0 };
    this.quickBaseBtn = { x: 330, y: 410, w: 96, h: 26 };
    this.cartBroken = false;
    this.cartFixTimer = 28;
    this.cartFixSpot = { x: 512, y: 325, r: 26 };
    this.unlockedDesserts = { rozBelLaban: 0, omAli: 0, qashouta: 0 };
    this.setLayout(false, 1024, 600);
  }

  hasAnyDessertUnlocked() {
    return this.desserts.some((d) => (this.unlockedDesserts[d.id] || 0) > 0);
  }

  /** Switches counter positions cleanly between widescreen (1024x600) and portrait mobile (540xH). */
  setLayout(isPortrait, worldW = 1024, worldH = 600) {
    this.isPortrait = Boolean(isPortrait);
    if (!this.isPortrait) {
      this.counterTopY = 312;
      this.bowlStack.x = 68;
      this.bowlStack.y = 392;
      this.trashBin.x = 68;
      this.trashBin.y = 518;
      this.sink.x = 158;
      this.sink.y = 548;
      this.sink.w = 86;
      this.sink.h = 42;
      if (this.unlockedSlotCount >= 3) {
        this.slots[0].x = 226;
        this.slots[0].y = 478;
        this.slots[1].x = 324;
        this.slots[1].y = 478;
        this.slots[2].x = 422;
        this.slots[2].y = 478;
      } else {
        this.slots[0].x = 260;
        this.slots[0].y = 478;
        this.slots[1].x = 382;
        this.slots[1].y = 478;
        this.slots[2].x = 422;
        this.slots[2].y = 478;
      }

      const coords = {
        rice: { x: 525, y: 356, r: 44 },
        pasta: { x: 638, y: 356, r: 44 },
        hommos: { x: 752, y: 356, r: 42 },
        salsa: { x: 868, y: 356, r: 44 },
        daa: { x: 575, y: 486, r: 44 },
        shatta: { x: 710, y: 486, r: 44 },
        takleya: { x: 852, y: 486, r: 48 },
      };
      for (const p of this.pots) Object.assign(p, coords[p.id]);

      const dCoords = {
        rozBelLaban: { x: 224, y: 354, r: 32 },
        omAli: { x: 316, y: 354, r: 32 },
        qashouta: { x: 408, y: 354, r: 32 },
      };
      for (const d of this.desserts) Object.assign(d, dCoords[d.id]);

      const sCoords = {
        tagen: { x: 954, y: 348, r: 28 },
        pepsi: { x: 954, y: 414, r: 26 },
        torshi: { x: 496, y: 548, r: 26 },
        asab: { x: 148, y: 455, r: 26 },
      };
      for (const s of this.sides) if (sCoords[s.id]) Object.assign(s, sCoords[s.id]);
      this.takleyaPan.x = 954;
      this.takleyaPan.y = 490;
      this.takleyaPan.r = 33;
      this.tipJar.x = 148;
      this.tipJar.y = 370;
      this.quickBaseBtn.x = 316;
      this.quickBaseBtn.y = 408;
      this.cartFixSpot.x = 512;
      this.cartFixSpot.y = 324;
      return;
    }

    // Portrait mobile (540px wide): full-width 3-row counter (or 4-row when desserts unlocked)
    const hasDesserts = this.hasAnyDessertUnlocked();
    const custY = Math.round(Math.max(308, worldH * (hasDesserts ? 0.32 : 0.35)));
    this.counterTopY = custY + 30;
    const row0Y = this.counterTopY + 72;
    const row1Y = row0Y + 120;
    const row2Y = row1Y + 120;
    const row3Y = row2Y + 110;

    this.bowlStack.x = 76;
    this.bowlStack.y = row0Y;
    if (this.unlockedSlotCount >= 3) {
      this.slots[0].x = 165;
      this.slots[0].y = row0Y + 4;
      this.slots[1].x = 265;
      this.slots[1].y = row0Y + 4;
      this.slots[2].x = 365;
      this.slots[2].y = row0Y + 4;
    } else {
      this.slots[0].x = this.extraSlotUnlocked ? 206 : 262;
      this.slots[0].y = row0Y + 4;
      this.slots[1].x = 338;
      this.slots[1].y = row0Y + 4;
      this.slots[2].x = 365;
      this.slots[2].y = row0Y + 4;
    }
    this.trashBin.x = 464;
    this.trashBin.y = row0Y + 2;
    this.sink.x = 270;
    this.sink.y = row0Y + 58;
    this.sink.w = 92;
    this.sink.h = 44;

    const pCoords = {
      rice: { x: 82, y: row1Y, r: 42 },
      pasta: { x: 202, y: row1Y, r: 42 },
      hommos: { x: 322, y: row1Y, r: 41 },
      salsa: { x: 446, y: row1Y, r: 42 },
      daa: { x: 136, y: row2Y, r: 43 },
      shatta: { x: 270, y: row2Y, r: 43 },
      takleya: { x: 404, y: row2Y, r: 45 },
    };
    for (const p of this.pots) Object.assign(p, pCoords[p.id]);

    const dCoords = {
      rozBelLaban: { x: 136, y: row3Y, r: 36 },
      omAli: { x: 270, y: row3Y, r: 36 },
      qashouta: { x: 404, y: row3Y, r: 36 },
    };
    for (const d of this.desserts) Object.assign(d, dCoords[d.id]);

    const sCoords = {
      tagen: { x: 54, y: row2Y, r: 30 },
      pepsi: { x: 486, y: row2Y, r: 29 },
      torshi: { x: 54, y: row3Y, r: 28 },
      asab: { x: 486, y: row2Y - 58, r: 26 },
    };
    for (const s of this.sides) if (sCoords[s.id]) Object.assign(s, sCoords[s.id]);
    this.takleyaPan.x = 486;
    this.takleyaPan.y = row3Y;
    this.takleyaPan.r = 32;
    this.tipJar.x = 464;
    this.tipJar.y = row0Y - 52;
    this.quickBaseBtn.x = 270;
    this.quickBaseBtn.y = row0Y + 58;
    this.cartFixSpot.x = 270;
    this.cartFixSpot.y = this.counterTopY + 14;
  }

  _createSlot(index, x, y) {
    return {
      index,
      x,
      y,
      r: 56,
      hasBowl: false,
      ingredients: [], // ordered list of added ingredient IDs
      bowlSize: "medium", // "small" | "medium" | "jumbo"
      takeaway: false,
      bounce: 0,
      pouring: null,   // { id, timer, total, color }
    };
  }

  toggleActiveBowlSize() {
    const slot = this.getActiveSlot();
    if (!slot || !slot.hasBowl) return null;
    const order = ["small", "medium", "jumbo"];
    const next = order[(order.indexOf(slot.bowlSize || "medium") + 1) % order.length];
    slot.bowlSize = next;
    slot.bounce = 0.7;
    return next;
  }

  toggleActiveTakeaway() {
    const slot = this.getActiveSlot();
    if (!slot || !slot.hasBowl) return null;
    slot.takeaway = !slot.takeaway;
    slot.bounce = 0.7;
    return slot.takeaway;
  }

  _createDefaultStock() {
    const cfgStock = window.KosharyShop.CONFIG.STOCK || {};
    const out = {};
    for (const [id, info] of Object.entries(cfgStock)) {
      out[id] = info.start ?? info.max ?? 10;
    }
    return out;
  }

  getMaxStock(id) {
    const info = (window.KosharyShop.CONFIG.STOCK || {})[id];
    const base = info ? info.max : 10;
    return Math.round(base * (1 + (this.bigStorageLevel || 0) * 0.5));
  }

  getLowThreshold(id) {
    const info = (window.KosharyShop.CONFIG.STOCK || {})[id];
    return info ? info.lowThreshold : 3;
  }

  isInfinite(id, upgrades = null) {
    const emp = upgrades ? (upgrades.goldenEmperor || 0) > 0 : this.goldenEmperorUnlocked;
    if (emp) return true;
    const autoTak = upgrades ? (upgrades.autoTakleya || 0) > 0 : this.autoRefillTakleya;
    if (id === "takleya" && autoTak) return true;
    const autoSauces = upgrades ? (upgrades.autoSauces || 0) : (this.autoSaucesLevel || 0);
    if (id === "daa" && autoSauces >= 1) return true;
    if (id === "shatta" && autoSauces >= 2) return true;
    return false;
  }

  getStock(id) {
    if (typeof this.stock[id] === "number") return this.stock[id];
    return this.getMaxStock(id);
  }

  isAvailable(id, upgrades = null) {
    if (this.isInfinite(id, upgrades)) return true;
    const isDessert = (window.KosharyShop.CONFIG.DESSERTS || []).some((d) => d.id === id);
    if (isDessert) {
      const lvl = upgrades ? (upgrades[id] || 0) : (this.unlockedDesserts[id] || 0);
      if (lvl <= 0) return false;
    }
    return this.getStock(id) > 0;
  }

  isOutOfStock(id, upgrades = null) {
    if (this.isInfinite(id, upgrades)) return false;
    const isDessert = (window.KosharyShop.CONFIG.DESSERTS || []).some((d) => d.id === id);
    if (isDessert) {
      const lvl = upgrades ? (upgrades[id] || 0) : (this.unlockedDesserts[id] || 0);
      if (lvl <= 0) return false;
    }
    return this.getStock(id) <= 0;
  }

  isLowStock(id, upgrades = null) {
    if (this.isInfinite(id, upgrades)) return false;
    const isDessert = (window.KosharyShop.CONFIG.DESSERTS || []).some((d) => d.id === id);
    if (isDessert) {
      const lvl = upgrades ? (upgrades[id] || 0) : (this.unlockedDesserts[id] || 0);
      if (lvl <= 0) return false;
    }
    return this.getStock(id) <= this.getLowThreshold(id);
  }

  hasAnyAvailable(upgrades = null) {
    const cfg = window.KosharyShop.CONFIG;
    for (const ing of cfg.INGREDIENTS || []) {
      if (this.isAvailable(ing.id, upgrades)) return true;
    }
    for (const d of cfg.DESSERTS || []) {
      if (this.isAvailable(d.id, upgrades)) return true;
    }
    return false;
  }

  getLowStockCount(upgrades = null) {
    const cfg = window.KosharyShop.CONFIG;
    let count = 0;
    for (const ing of cfg.INGREDIENTS || []) {
      if (this.isLowStock(ing.id, upgrades)) count++;
    }
    for (const d of cfg.DESSERTS || []) {
      if (this.isLowStock(d.id, upgrades)) count++;
    }
    for (const s of cfg.SIDES || []) {
      if (this.isLowStock(s.id, upgrades)) count++;
    }
    return count;
  }

  addStock(id, qty) {
    const max = this.getMaxStock(id);
    const next = Math.min(max, Math.max(0, this.getStock(id) + qty));
    this.stock[id] = next;
    if (id === "takleya") {
      this.takleyaStock = Math.min(this.takleyaMax, next);
    }
    return next;
  }

  restockItemToFull(id) {
    const max = this.getMaxStock(id);
    this.stock[id] = max;
    if (id === "takleya") {
      this.takleyaStock = this.takleyaMax;
    }
    return max;
  }

  getStockSnapshot() {
    return { ...this.stock };
  }

  applyStockSnapshot(snapStock) {
    if (!snapStock || typeof snapStock !== "object") return;
    const cfgStock = window.KosharyShop.CONFIG.STOCK || {};
    for (const id of Object.keys(cfgStock)) {
      if (typeof snapStock[id] === "number" && Number.isFinite(snapStock[id])) {
        this.stock[id] = Math.max(0, Math.min(this.getMaxStock(id), Math.floor(snapStock[id])));
      }
    }
    this.takleyaStock = Math.min(this.takleyaMax, this.stock.takleya ?? this.takleyaMax);
  }

  syncUpgradeLevels(upgrades = {}) {
    this.unlockedSlotCount = Math.min(this.slots.length, 1 + Math.max(0, upgrades.extraSlot || 0));
    this.extraSlotUnlocked = this.unlockedSlotCount >= 2;
    this.autoRefillTakleya = (upgrades.autoTakleya || 0) > 0;
    this.autoSaucesLevel = upgrades.autoSauces || 0;
    this.doubleFryerLevel = upgrades.doubleFryer || 0;
    this.bigStorageLevel = upgrades.bigStorage || 0;
    this.thermalPotsLevel = upgrades.thermalPots || 0;
    this.quickBaseUnlocked = (upgrades.quickBase || 0) > 0;
    this.quickCleanUnlocked = (upgrades.quickClean || 0) > 0;
    this.goldenEmperorUnlocked = (upgrades.goldenEmperor || 0) > 0;
    this.dishwasherLevel = upgrades.dishwasher || 0;
    this.maxBowls = this.dishwasherLevel >= 2 ? 8 : 6;
    if (this.cleanBowls + this.dirtyBowls + this.slots.filter((s) => s.hasBowl).length < this.maxBowls) {
      this.cleanBowls = this.maxBowls - this.dirtyBowls - this.slots.filter((s) => s.hasBowl).length;
    }
    if (this.quickCleanUnlocked) this.cartBroken = false;
    this.unlockedDesserts = {
      rozBelLaban: upgrades.rozBelLaban || 0,
      omAli: upgrades.omAli || 0,
      qashouta: upgrades.qashouta || 0,
    };
  }

  resetDay(upgrades, preserveStock = false) {
    this.syncUpgradeLevels(upgrades || {});
    if (!preserveStock) {
      this.stock = this._createDefaultStock();
    }
    this.potHeat = { rice: 100, pasta: 100, hommos: 100, salsa: 100 };
    this.takleyaStock = Math.min(this.takleyaMax, this.getStock("takleya"));
    this.takleyaPan.state = "idle";
    this.takleyaPan.timer = 0;
    this.hasGoldenTakleya = false;
    this.cartBroken = false;
    this.cartFixTimer = 28;
    this.cleanBowls = this.maxBowls;
    this.dirtyBowls = 0;
    this.sink.washProgress = 0;
    this.sink.bounce = 0;
    this.activeSlotIndex = 0;
    this.slots.forEach((s) => {
      s.hasBowl = false;
      s.ingredients = [];
      s.bowlSize = "medium";
      s.takeaway = false;
      s.goldenTakleya = false;
      s.freshPotBonus = false;
      s.bounce = 0;
      s.pouring = null;
    });
  }

  getActiveSlot() {
    const unlockedCount = this.unlockedSlotCount || (this.extraSlotUnlocked ? 2 : 1);
    if (this.activeSlotIndex >= unlockedCount) this.activeSlotIndex = 0;
    return this.slots[this.activeSlotIndex];
  }

  getUnlockedSlots() {
    const unlockedCount = this.unlockedSlotCount || (this.extraSlotUnlocked ? 2 : 1);
    return this.slots.slice(0, unlockedCount);
  }

  /** Places an empty bowl into a specific slot or first free unlocked slot. */
  grabEmptyBowl(soundFX, targetSlotIndex = null) {
    if (this.cleanBowls <= 0) {
      this.sink.bounce = 1;
      if (soundFX && typeof soundFX.playMistake === "function") soundFX.playMistake();
      return null;
    }
    const unlocked = this.getUnlockedSlots();
    let slot = targetSlotIndex !== null ? unlocked[targetSlotIndex] : null;
    if (!slot || slot.hasBowl) {
      slot = unlocked.find((s) => !s.hasBowl);
    }
    if (!slot) return null;

    this.cleanBowls = Math.max(0, this.cleanBowls - 1);
    slot.hasBowl = true;
    slot.ingredients = [];
    slot.goldenTakleya = false;
    slot.freshPotBonus = false;
    slot.pouring = null;
    slot.bounce = 1;
    this.bowlStack.bounce = 1;
    this.activeSlotIndex = slot.index;
    soundFX.playBowlPlace();
    return slot;
  }

  /** Adds Rice + Pasta + Hommos to active bowl in 1 click! */
  applyQuickBase(upgrades, soundFX, particles, game = null) {
    let addedAny = false;
    for (const id of ["rice", "pasta", "hommos"]) {
      const slot = this.getActiveSlot();
      if (!slot || !slot.hasBowl) break;
      if (!slot.ingredients.includes(id)) {
        const res = this.usePot(id, upgrades, soundFX, particles, slot.index, game);
        if (res && res.ok) addedAny = true;
      }
    }
    return addedAny;
  }

  /** Collects Tip Jar anytime coins > 0 (+15 EGP per tip coin). */
  collectTipJar(game, soundFX, particles) {
    if (this.tipJar.coins <= 0) return false;
    const payout = this.tipJar.coins * 15;
    this.tipJar.coins = 0;
    this.tipJar.bounce = 1;
    if (game) {
      game.wallet += payout;
      game.dayCash += payout;
      game.totalCash += payout;
    }
    if (soundFX && typeof soundFX.playCashRegister === "function") soundFX.playCashRegister();
    if (particles) {
      particles.emitCoins(this.tipJar.x, this.tipJar.y - 20, 12);
      const isAr = (window.KosharyShop.I18n && window.KosharyShop.I18n.isRTL());
      particles.addReaction(this.tipJar.x, this.tipJar.y - 45, isAr ? `🪙 بقشيش +${payout} ج.م!` : `🪙 Tips +${payout} EGP!`, "#ffca3a", 1.05);
    }
    return true;
  }

  /** Fixes sudden cart maintenance issue (+25 EGP). */
  fixCartMaintenance(game, soundFX, particles) {
    if (!this.cartBroken) return false;
    this.cartBroken = false;
    this.cartFixTimer = 34;
    if (game) {
      game.wallet += 25;
      game.dayCash += 25;
      game.totalCash += 25;
    }
    if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
    if (particles) {
      particles.addReaction(this.cartFixSpot.x, this.cartFixSpot.y - 30, window.KosharyShop.I18n.t("gameplayPlus.cartFixed"), "#38d399", 1.05);
    }
    return true;
  }

  /** Interacts with the Takleya frying pan (start, harvest golden, or clear burnt). */
  useTakleyaPan(upgrades, soundFX, particles, game = null) {
    const pan = this.takleyaPan;
    const I18n = window.KosharyShop.I18n;
    pan.bounce = 1;

    if (pan.state === "idle") {
      pan.state = "frying";
      pan.timer = 0;
      if (soundFX && typeof soundFX.playPourSauce === "function") soundFX.playPourSauce();
      particles.emitSplash(pan.x, pan.y - 10, "#d18442", 8);
      return { ok: true, state: "frying" };
    }

    if (pan.state === "golden") {
      pan.state = "idle";
      pan.timer = 0;
      this.addStock("takleya", 5);
      this.hasGoldenTakleya = true;
      const slot = this.getActiveSlot();
      if (slot && slot.hasBowl) slot.goldenTakleya = true;
      if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
      particles.emitSplash(pan.x, pan.y - 12, "#ffca3a", 14);
      particles.addReaction(pan.x, pan.y - 46, I18n.t("takleyaPan.goldenBonus"), "#ffca3a", 1.0);
      return { ok: true, state: "harvested" };
    }

    if (pan.state === "burnt") {
      pan.state = "idle";
      pan.timer = 0;
      if (soundFX && typeof soundFX.playTrash === "function") soundFX.playTrash();
      particles.emitSplash(pan.x, pan.y - 10, "#4b5563", 10);
      if (game && game.wallet >= 5) {
        game.wallet -= 5;
        game.daySpent = (game.daySpent || 0) + 5;
      }
      return { ok: true, state: "cleared" };
    }

    return { ok: false, state: "frying" };
  }

  /** Stirs a cool hot pot back to 100% heat and awards a +5 EGP fresh-pot bonus. */
  stirPot(potId, soundFX, particles, game = null) {
    if (typeof this.potHeat[potId] !== "number") return false;
    const pot = this.pots.find((p) => p.id === potId);
    const wasCool = this.potHeat[potId] < 55;
    this.potHeat[potId] = 100;
    if (pot) pot.bounce = 1;
    if (soundFX && typeof soundFX.playScoop === "function") soundFX.playScoop();
    if (pot && particles) {
      particles.emitSteam(pot.x, pot.y - 26);
      if (wasCool) {
        particles.addReaction(pot.x, pot.y - 48, window.KosharyShop.I18n.t("potStir.stirredBonus"), "#ff9f1c", 0.95);
        if (game) {
          game.wallet += 5;
          game.dayCash += 5;
          game.totalCash += 5;
        }
      }
    }
    return true;
  }

  /** Adds an ingredient, unlocked dessert, or side item to a prep bowl. */
  usePot(potId, upgrades, soundFX, particles, targetSlotIndex = null, game = null) {
    const pot =
      this.pots.find((p) => p.id === potId) ||
      this.desserts.find((d) => d.id === potId && (upgrades[d.id] || 0) > 0) ||
      this.sides.find((s) => s.id === potId);
    if (!pot) return { ok: false };
    pot.bounce = 1;

    const I18n = window.KosharyShop.I18n;

    // Prevent prepping depleted ingredients/desserts until restocked via Supply Phone
    if (this.isOutOfStock(pot.id, upgrades)) {
      particles.addReaction(pot.x, pot.y - 45, I18n.t("stockEmpty"), "#ff595e", 1.0);
      soundFX.playTrash();
      return { ok: false, reason: "out_of_stock" };
    }

    const slot =
      targetSlotIndex !== null ? this.slots[targetSlotIndex] : this.getActiveSlot();
    if (!slot || !slot.hasBowl) {
      // If clicking a cool hot pot with no bowl, stir it!
      if (typeof this.potHeat[pot.id] === "number" && this.potHeat[pot.id] < 55) {
        this.stirPot(pot.id, soundFX, particles, game);
        return { ok: true, stirred: true };
      }
      const fx = slot ? slot.x : this.getActiveSlot().x;
      const fy = slot ? slot.y : this.getActiveSlot().y;
      particles.addReaction(fx, fy - 50, I18n.t("grabBowlFirst"), "#ff595e", 0.9);
      return { ok: false, reason: "no_bowl" };
    }

    if (slot.pouring) {
      return { ok: false, reason: "busy" };
    }

    // Allow salsa and shatta up to 2x for Extra Sauce / Extra Shatta modifiers!
    const currentCount = slot.ingredients.filter((id) => id === pot.id).length;
    const maxAllowed = pot.id === "salsa" || pot.id === "shatta" ? 2 : 1;
    if (currentCount >= maxAllowed) {
      particles.addReaction(slot.x, slot.y - 55, I18n.t("alreadyAdded"), "#ffd166", 0.85);
      return { ok: false, reason: "duplicate" };
    }

    // Decrement stock on use/prep (except auto-refill Takleya) & stir hot pots to warm them slightly
    if (!this.isInfinite(pot.id, upgrades)) {
      const nextVal = Math.max(0, this.getStock(pot.id) - 1);
      this.stock[pot.id] = nextVal;
      if (pot.id === "takleya") {
        this.takleyaStock = nextVal;
      }
    }
    if (pot.id === "takleya" && this.hasGoldenTakleya) {
      slot.goldenTakleya = true;
      this.hasGoldenTakleya = false;
    }
    if (typeof this.potHeat[pot.id] === "number") {
      if (this.potHeat[pot.id] < 45) slot.freshPotBonus = true;
      this.potHeat[pot.id] = Math.min(100, this.potHeat[pot.id] + 28);
    }

    // Sauce pouring animation vs instant scoop/sprinkle/dessert
    if (pot.type === "pour") {
      const speedMult =
        1 +
        (upgrades.pourSpeed || 0) * 0.35 +
        (upgrades.steelLadles || 0) * 0.5 +
        (upgrades.hyperPour || 0) * 0.85 +
        (upgrades.prepAssistant || 0) * 0.25 +
        (upgrades.masterChef || 0) * 0.35;
      const dur = this.feverActive || this.goldenEmperorUnlocked || (upgrades.goldenEmperor || 0) > 0
        ? 0.05
        : pot.pourTime / speedMult;
      slot.pouring = {
        id: pot.id,
        timer: dur,
        total: dur,
        color: pot.color,
      };
      soundFX.playPourSauce();
      particles.emitSplash(slot.x, slot.y - 15, pot.color, 8);
      return { ok: true, startedPour: true };
    }

    this._commitIngredient(slot, pot, soundFX, particles);
    return { ok: true };
  }

  _commitIngredient(slot, pot, soundFX, particles) {
    slot.ingredients.push(pot.id);
    slot.bounce = 1;
    particles.emitSplash(slot.x, slot.y - 12, pot.color, 10);

    const I18n = window.KosharyShop.I18n;
    if (pot.type === "dessert") {
      particles.addReaction(slot.x, slot.y - 58, I18n.t("reactions.dessert"), "#ffca3a", 0.95);
      if (typeof soundFX.playDessert === "function") soundFX.playDessert();
    } else if (pot.id === "shatta") {
      particles.addReaction(slot.x, slot.y - 58, I18n.t("reactions.shatta"), "#ff595e", 0.95);
      soundFX.playSprinkle();
    } else if (pot.id === "takleya") {
      particles.addReaction(slot.x, slot.y - 58, I18n.t("reactions.takleya"), "#ffca3a", 0.95);
      soundFX.playSprinkle();
    } else if (pot.type === "pour") {
      particles.addReaction(slot.x, slot.y - 58, I18n.t("reactions.add"), "#fff6e5", 0.88);
    } else {
      particles.addReaction(slot.x, slot.y - 58, I18n.t("reactions.add"), "#fff6e5", 0.88);
      soundFX.playScoop();
    }
  }

  /** Adds a dirty bowl to the sink (from dine-in serve or discarding a dirty bowl). */
  addDirtyBowl() {
    const activeBowls = this.slots.filter((s) => s.hasBowl).length;
    if (this.cleanBowls + this.dirtyBowls + activeBowls < this.maxBowls) {
      this.dirtyBowls += 1;
      this.sink.bounce = 0.7;
    }
  }

  /** Returns a clean bowl to the stack (e.g., takeaway/delivery served in disposable box). */
  returnCleanBowl() {
    const activeBowls = this.slots.filter((s) => s.hasBowl).length;
    if (this.cleanBowls + this.dirtyBowls + activeBowls < this.maxBowls) {
      this.cleanBowls += 1;
    }
  }

  /** Scrubs & washes a dirty bowl in the sink (2 taps default, 1 tap with Dishwasher). */
  washDirtyBowl(soundFX, particles, forceInstant = false) {
    if (this.dirtyBowls <= 0) return false;
    this.sink.bounce = 1;
    this.sink.washProgress += (forceInstant || (this.dishwasherLevel || 0) >= 1) ? 1.0 : 0.5;
    if (particles) {
      particles.emitSplash(this.sink.x, this.sink.y - 10, "#38bdf8", 8);
    }
    if (this.sink.washProgress >= 1) {
      this.sink.washProgress = 0;
      this.dirtyBowls = Math.max(0, this.dirtyBowls - 1);
      this.cleanBowls = Math.min(this.maxBowls, this.cleanBowls + 1);
      if (soundFX && typeof soundFX.playBowlPlace === "function") soundFX.playBowlPlace();
      if (particles) {
        const isAr = (window.KosharyShop.I18n && window.KosharyShop.I18n.isRTL());
        particles.addReaction(this.sink.x, this.sink.y - 34, isAr ? "✨ طبق نضيف!" : "✨ Clean Bowl!", "#38bdf8", 0.95);
      }
      return "completed";
    }
    if (soundFX && typeof soundFX.playPourSauce === "function") soundFX.playPourSauce();
    else if (soundFX && typeof soundFX.playClick === "function") soundFX.playClick();
    return "scrubbed";
  }

  discardSlot(slotIndex, soundFX, particles) {
    const slot = this.slots[slotIndex];
    if (!slot || !slot.hasBowl) return false;
    slot.hasBowl = false;
    slot.ingredients = [];
    slot.bowlSize = "medium";
    slot.takeaway = false;
    slot.pouring = null;
    this.addDirtyBowl();
    this.trashBin.wobble = 1;
    particles.emitSplash(this.trashBin.x, this.trashBin.y - 25, "#9e8e7b", 9);
    particles.addReaction(
      this.trashBin.x,
      this.trashBin.y - 52,
      window.KosharyShop.I18n.t("dumped"),
      "#ffd166",
      0.85
    );
    soundFX.playTrash();
    return true;
  }

  isBowlHot() {
    const vals = Object.values(this.potHeat);
    if (vals.length === 0) return true;
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return avg >= 55;
  }

  update(dt, soundFX, particles) {
    this.time += dt;
    // Gently cool hot pots over time (Thermal Pots slows or prevents cooling!)
    const coolRate = this.thermalPotsLevel >= 2 ? 0.2 : this.thermalPotsLevel === 1 ? 0.48 : 1.15;
    const minHeat = this.thermalPotsLevel >= 2 ? 65 : 20;
    for (const key of Object.keys(this.potHeat)) {
      this.potHeat[key] = Math.max(minHeat, this.potHeat[key] - dt * coolRate);
    }
    this.steamTimer -= dt;
    if (this.steamTimer <= 0) {
      this.steamTimer = 0.24;
      // Steam from hot rice, pasta, hommos & salsa pots
      const hotPots = this.pots.slice(0, 4);
      const pick = hotPots[Math.floor(Math.random() * hotPots.length)];
      particles.emitSteam(pick.x, pick.y - 28);
    }

    if (this.bowlStack.bounce > 0) this.bowlStack.bounce = Math.max(0, this.bowlStack.bounce - dt * 5);
    if (this.trashBin.wobble > 0) this.trashBin.wobble = Math.max(0, this.trashBin.wobble - dt * 4);
    if (this.sink.bounce > 0) this.sink.bounce = Math.max(0, this.sink.bounce - dt * 5);

    for (const p of this.pots) {
      if (p.bounce > 0) p.bounce = Math.max(0, p.bounce - dt * 5);
    }
    for (const d of this.desserts) {
      if (d.bounce > 0) d.bounce = Math.max(0, d.bounce - dt * 5);
    }
    for (const s of this.sides) {
      if (s.bounce > 0) s.bounce = Math.max(0, s.bounce - dt * 5);
    }
    if (this.tipJar.bounce > 0) this.tipJar.bounce = Math.max(0, this.tipJar.bounce - dt * 5);

    if (!this.cartBroken && !this.quickCleanUnlocked) {
      this.cartFixTimer -= dt;
      if (this.cartFixTimer <= 0) {
        this.cartBroken = true;
      }
    }

    // Takleya Frying Pan progression (Double Fryer speeds frying 2x and slows burn!)
    const pan = this.takleyaPan;
    if (pan.bounce > 0) pan.bounce = Math.max(0, pan.bounce - dt * 5);
    if (pan.state === "frying" || pan.state === "golden") {
      const fryerLv = this.doubleFryerLevel || 0;
      const rate =
        pan.state === "frying"
          ? 1 + fryerLv * 0.75
          : fryerLv >= 2
            ? 0.35
            : fryerLv === 1
              ? 0.55
              : 1.0;
      pan.timer += dt * rate;
      if (pan.state === "frying" && pan.timer >= pan.fryTime) {
        pan.state = "golden";
        if (this.autoRefillTakleya) {
          pan.state = "idle";
          pan.timer = 0;
          this.hasGoldenTakleya = true;
        }
      } else if (pan.state === "golden" && pan.timer >= pan.burnTime) {
        pan.state = "burnt";
        if (soundFX && typeof soundFX.playTrash === "function") soundFX.playTrash();
        if (particles) particles.emitSplash(pan.x, pan.y - 10, "#374151", 10);
      }
    }

    for (const slot of this.slots) {
      if (slot.bounce > 0) slot.bounce = Math.max(0, slot.bounce - dt * 5);
      if (slot.pouring) {
        slot.pouring.timer -= dt;
        if (slot.pouring.timer <= 0) {
          const pot = this.pots.find((p) => p.id === slot.pouring.id);
          slot.pouring = null;
          if (pot) this._commitIngredient(slot, pot, soundFX, particles);
        }
      }
    }
  }

  /** Hit-test counter interactables at canvas coordinates (x, y). */
  hitTest(x, y) {
    // 1. Bowl stack
    const bs = this.bowlStack;
    if (Math.abs(x - bs.x) <= bs.w / 2 && Math.abs(y - bs.y) <= bs.h / 2) {
      return { type: "bowl_stack" };
    }

    // 2. Trash bin
    const tb = this.trashBin;
    if (Math.abs(x - tb.x) <= tb.w / 2 && Math.abs(y - tb.y) <= tb.h / 2) {
      return { type: "trash" };
    }

    // 2b. Dishwashing Sink
    const sk = this.sink;
    if (Math.abs(x - sk.x) <= sk.w / 2 && Math.abs(y - sk.y) <= sk.h / 2) {
      return { type: "sink" };
    }

    // 3. Prep slots
    for (const slot of this.getUnlockedSlots()) {
      const dx = x - slot.x;
      const dy = y - slot.y;
      if (dx * dx + dy * dy <= (slot.r + 6) * (slot.r + 6)) {
        return { type: "slot", index: slot.index, slot };
      }
    }

    // 4. Pots
    for (const pot of this.pots) {
      const dx = x - pot.x;
      const dy = y - pot.y;
      if (dx * dx + dy * dy <= (pot.r + 4) * (pot.r + 4)) {
        return { type: "pot", id: pot.id, pot };
      }
    }

    // 5. Unlocked Dessert trays
    for (const d of this.desserts) {
      if ((this.unlockedDesserts[d.id] || 0) <= 0) continue;
      const dx = x - d.x;
      const dy = y - d.y;
      if (dx * dx + dy * dy <= (d.r + 4) * (d.r + 4)) {
        return { type: "pot", id: d.id, pot: d };
      }
    }

    // 6. Quick Side Items (Tagine & Pepsi)
    for (const s of this.sides) {
      const dx = x - s.x;
      const dy = y - s.y;
      if (dx * dx + dy * dy <= (s.r + 4) * (s.r + 4)) {
        return { type: "pot", id: s.id, pot: s };
      }
    }

    // 7. Takleya Frying Pan
    const pan = this.takleyaPan;
    const pdx = x - pan.x;
    const pdy = y - pan.y;
    if (pdx * pdx + pdy * pdy <= (pan.r + 5) * (pan.r + 5)) {
      return { type: "takleya_pan", pan };
    }

    // 8. Tip Jar
    const tj = this.tipJar;
    if ((x - tj.x) ** 2 + (y - tj.y) ** 2 <= (tj.r + 6) ** 2) {
      return { type: "tip_jar" };
    }

    // 9. Quick Base button
    if (this.quickBaseUnlocked) {
      const qb = this.quickBaseBtn;
      if (Math.abs(x - qb.x) <= qb.w / 2 + 4 && Math.abs(y - qb.y) <= qb.h / 2 + 4) {
        return { type: "quick_base" };
      }
    }

    // 10. Cart Maintenance Fix spot
    if (this.cartBroken) {
      const cf = this.cartFixSpot;
      if ((x - cf.x) ** 2 + (y - cf.y) ** 2 <= (cf.r + 12) ** 2) {
        return { type: "cart_fix" };
      }
    }

    return null;
  }

  draw(ctx, draggingBowlSlot, bounds = null) {
    const outline = window.KosharyShop.CONFIG.OUTLINE;
    const baseW = this.isPortrait ? 540 : 1024;
    const topY = this.counterTopY;
    const leftX = bounds ? Math.min(0, bounds.left) : 0;
    const rightX = bounds ? Math.max(baseW, bounds.right) : baseW;
    const botY = bounds ? Math.max(this.isPortrait ? 900 : 600, bounds.bottom) : (this.isPortrait ? 900 : 600);
    const spanW = rightX - leftX;

    // 1. 2.5D Angled Stainless & Wood Countertop
    ctx.save();
    const grad = ctx.createLinearGradient(0, topY - 7, 0, botY);
    grad.addColorStop(0, "#d8dee8");
    grad.addColorStop(0.55, "#aeb8c7");
    grad.addColorStop(1, "#8d98ab");
    ctx.fillStyle = grad;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(leftX, topY);
    ctx.lineTo(rightX, topY);
    ctx.lineTo(rightX, botY);
    ctx.lineTo(leftX, botY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm brass front counter edge trim
    ctx.fillStyle = "#c9853b";
    ctx.fillRect(leftX, topY - 8, spanW, 14);
    ctx.strokeRect(leftX, topY - 8, spanW, 14);

    // Subtle tile lines on stainless counter for 2.5D depth
    const midX = baseW / 2;
    ctx.strokeStyle = "rgba(26, 17, 13, 0.14)";
    ctx.lineWidth = 2;
    for (let i = -2; i <= 8; i++) {
      const tileTopX = i * 170;
      const tileBotX = midX + (tileTopX - midX) * (1 + (botY - topY) / 1000);
      ctx.beginPath();
      ctx.moveTo(tileTopX, topY + 6);
      ctx.lineTo(tileBotX, botY);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Empty Bowl Stack
    this._drawBowlStack(ctx, outline);

    // 3. Trash Bin
    this._drawTrashBin(ctx, outline);

    // 3b. Dishwashing Sink
    this._drawSink(ctx, outline);

    // 4. Prep Mats & Bowls
    for (const slot of this.getUnlockedSlots()) {
      this._drawPrepSlot(ctx, slot, outline, draggingBowlSlot === slot.index);
    }

    // 5. 7 Ingredient Pots
    for (const pot of this.pots) {
      this._drawPot(ctx, pot, outline);
    }

    // 6. Unlocked Dessert Display Trays
    for (const d of this.desserts) {
      if ((this.unlockedDesserts[d.id] || 0) > 0) {
        this._drawDessertTray(ctx, d, outline);
      }
    }

    // 7. Quick Side Items (Tagine & Cold Drink)
    for (const s of this.sides) {
      this._drawDessertTray(ctx, s, outline);
    }

    // 8. Takleya Frying Pan
    this._drawTakleyaPan(ctx, outline);

    // 9. Tip Jar
    this._drawTipJar(ctx, outline);

    // 10. Quick Base Button
    if (this.quickBaseUnlocked) {
      this._drawLabelPill(
        ctx,
        this.quickBaseBtn.x,
        this.quickBaseBtn.y,
        window.KosharyShop.I18n.t("gameplayPlus.quickBaseBtn"),
        "#38bdf8",
        "#1a110d"
      );
    }

    // 11. Cart Maintenance Warning
    if (this.cartBroken) {
      const pulse = 1 + Math.sin(this.time * 9) * 0.08;
      ctx.save();
      ctx.translate(this.cartFixSpot.x, this.cartFixSpot.y);
      ctx.scale(pulse, pulse);
      this._drawLabelPill(ctx, 0, 0, window.KosharyShop.I18n.t("gameplayPlus.cartBreak"), "#ff595e", "#fff");
      ctx.restore();
    }
  }

  _drawTipJar(ctx, outline) {
    const tj = this.tipJar;
    const I18n = window.KosharyShop.I18n;
    const isFull = tj.coins >= tj.maxCoins;
    const pop = Math.sin(tj.bounce * Math.PI) * 0.14;
    ctx.save();
    ctx.translate(tj.x, tj.y);
    ctx.scale(1 + pop, 1 - pop * 0.5);
    ctx.fillStyle = isFull ? "rgba(255, 202, 58, 0.9)" : "rgba(224, 242, 254, 0.85)";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-22, -20, 44, 36, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#c9853b";
    ctx.fillRect(-17, -24, 34, 6);
    ctx.strokeRect(-17, -24, 34, 6);

    ctx.fillStyle = "#1a110d";
    ctx.font = '900 10.5px "Cairo", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`🪙${tj.coins}/${tj.maxCoins}`, 0, -1);

    this._drawLabelPill(
      ctx,
      0,
      26,
      I18n.t("gameplayPlus.tipJarLabel"),
      isFull ? "#38d399" : "#fff6e5",
      "#1a110d"
    );
    ctx.restore();
  }

  _drawTakleyaPan(ctx, outline) {
    const pan = this.takleyaPan;
    const I18n = window.KosharyShop.I18n;
    const pop = Math.sin(pan.bounce * Math.PI) * 0.12;
    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(1 + pop, 1 - pop * 0.5);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;

    // Pan handle (commercial dual-grip when Double Fryer is owned)
    const fryerLv = this.doubleFryerLevel || 0;
    ctx.fillStyle = fryerLv >= 1 ? "#b45309" : "#1f2937";
    ctx.beginPath();
    ctx.roundRect(pan.r * 0.6, -4, 24, 9, 4);
    ctx.fill();
    ctx.stroke();

    if (fryerLv >= 1) {
      // Commercial stainless fryer base & heat glow
      ctx.fillStyle = fryerLv >= 2 ? "#facc15" : "#cbd5e1";
      ctx.beginPath();
      ctx.roundRect(-pan.r * 0.96, -pan.r * 0.96, pan.r * 1.92, pan.r * 1.92, 12);
      ctx.fill();
      ctx.stroke();
    }

    // Pan body
    ctx.fillStyle = fryerLv >= 2 ? "#94a3b8" : fryerLv === 1 ? "#64748b" : "#374151";
    ctx.beginPath();
    ctx.arc(0, 0, pan.r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Oil / Onions inside
    if (pan.state === "idle") {
      ctx.fillStyle = "#78350f";
    } else if (pan.state === "frying") {
      ctx.fillStyle = "#d97706";
    } else if (pan.state === "golden") {
      ctx.fillStyle = "#fbbf24";
    } else {
      ctx.fillStyle = "#111827";
    }
    ctx.beginPath();
    ctx.arc(0, 0, pan.r * 0.64, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Progress ring when frying or golden
    if (pan.state === "frying" || pan.state === "golden") {
      const frac =
        pan.state === "frying"
          ? Math.min(1, pan.timer / pan.fryTime)
          : Math.max(0, 1 - (pan.timer - pan.fryTime) / (pan.burnTime - pan.fryTime));
      ctx.strokeStyle = pan.state === "golden" ? "#38d399" : "#ffca3a";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, pan.r * 0.96, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
      ctx.stroke();
    }

    if (pan.state !== "idle") {
      window.KosharyShop.drawIngredientIcon(ctx, "takleya", 0, 0, 11);
    }

    const labelKey =
      pan.state === "idle"
        ? "takleyaPan.startFry"
        : pan.state === "frying"
          ? "takleyaPan.frying"
          : pan.state === "golden"
            ? "takleyaPan.goldenReady"
            : "takleyaPan.burnt";
    const bg =
      pan.state === "golden"
        ? "#38d399"
        : pan.state === "burnt"
          ? "#ff595e"
          : pan.state === "frying"
            ? "#ffca3a"
            : "#fff6e5";
    const fg = pan.state === "burnt" ? "#fff" : "#1a110d";
    this._drawLabelPill(ctx, 0, pan.r + 10, I18n.t(labelKey), bg, fg);
    ctx.restore();
  }

  _drawDessertTray(ctx, d, outline) {
    const I18n = window.KosharyShop.I18n;
    const pop = Math.sin(d.bounce * Math.PI) * 0.13;
    const stockVal = this.getStock(d.id);
    const maxVal = this.getMaxStock(d.id);
    const isOut = stockVal <= 0;
    const isLow = !isOut && stockVal <= this.getLowThreshold(d.id);

    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.scale(1 + pop, 1 - pop * 0.5);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;
    if (isOut) ctx.globalAlpha = 0.72;

    ctx.fillStyle = isOut ? "#6b5a52" : d.trayColor;
    ctx.beginPath();
    ctx.ellipse(0, 8, d.r * 0.96, d.r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isOut ? "#3c322e" : "#fff9ec";
    ctx.beginPath();
    ctx.ellipse(0, 4, d.r * 0.82, d.r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!isOut) {
      window.KosharyShop.drawIngredientIcon(ctx, d.id, 0, -2, 13.5);
    } else {
      ctx.fillStyle = "#ff595e";
      ctx.font = I18n.getFont(900, 11);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(I18n.t("outOfStockShort"), 0, 2);
    }

    ctx.globalAlpha = 1;
    this._drawStockBadge(ctx, d.r * 0.74, -18, `${stockVal}/${maxVal}`, isOut, isLow);
    this._drawLabelPill(
      ctx,
      0,
      34,
      `[${d.hotkey}] ${I18n.t(`ingredients.${d.id}.short`)}`,
      isOut ? "#ff595e" : isLow ? "#ffca3a" : "#ffe8a3",
      isOut ? "#fff" : "#1a110d"
    );
    ctx.restore();
  }

  _drawBowlStack(ctx, outline) {
    const b = this.bowlStack;
    const pop = Math.sin(b.bounce * Math.PI) * 0.12;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(1 + pop, 1 - pop * 0.6);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;

    // 4 stacked bowls
    for (let i = 0; i < 4; i++) {
      const yOff = 18 - i * 10;
      ctx.fillStyle = i % 2 === 0 ? "#fff6e5" : "#ffe2b0";
      ctx.beginPath();
      ctx.ellipse(0, yOff, 36, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Top bowl interior
    ctx.fillStyle = "#e8d1aa";
    ctx.beginPath();
    ctx.ellipse(0, -12, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    this._drawLabelPill(ctx, 0, 42, window.KosharyShop.I18n.t("bowlsLabel"), "#ffca3a");

    // Clean bowls count pill
    ctx.fillStyle = this.cleanBowls > 0 ? "#10b981" : "#ef4444";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-22, 12, 44, 17, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "900 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`🍽️ ${this.cleanBowls}`, 0, 24);
    ctx.restore();
  }

  _drawSink(ctx, outline) {
    const sk = this.sink;
    const pop = Math.sin(sk.bounce * Math.PI) * 0.08;
    const isAr = window.KosharyShop.I18n && window.KosharyShop.I18n.isRTL();
    ctx.save();
    ctx.translate(sk.x, sk.y);
    ctx.scale(1 + pop, 1 - pop * 0.5);

    // Stainless-steel sink basin
    ctx.fillStyle = "#cbd5e1";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-sk.w / 2, -sk.h / 2, sk.w, sk.h, 10);
    ctx.fill();
    ctx.stroke();

    // Soapy water inside
    ctx.fillStyle = this.dirtyBowls > 0 ? "#7dd3fc" : "#bae6fd";
    ctx.beginPath();
    ctx.roundRect(-sk.w / 2 + 6, -sk.h / 2 + 6, sk.w - 12, sk.h - 14, 6);
    ctx.fill();

    // Faucet tap at top center
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -sk.h / 2 + 2);
    ctx.lineTo(0, -sk.h / 2 - 7);
    ctx.lineTo(8, -sk.h / 2 - 7);
    ctx.stroke();

    // Dirty bowls stack in sink
    const stackCount = Math.min(3, this.dirtyBowls);
    for (let i = 0; i < stackCount; i++) {
      const oy = 4 - i * 5;
      ctx.fillStyle = "#fde68a";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(-10, oy, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Sauce stain spot
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(-12 + i * 3, oy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Yellow sponge
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(14, -4, 16, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Wash progress bar if scrubbing
    if (sk.washProgress > 0) {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-26, sk.h / 2 - 8, 52, 5);
      ctx.fillStyle = "#10b981";
      ctx.fillRect(-25, sk.h / 2 - 7, Math.round(50 * sk.washProgress), 3);
    }

    // Label + dirty count badge
    ctx.fillStyle = outline;
    ctx.font = "900 10.5px 'Cairo', sans-serif";
    ctx.textAlign = "center";
    const autoTag = this.dishwasherLevel >= 2 ? " ⚡" : this.dishwasherLevel === 1 ? " 🧽" : "";
    ctx.fillText(
      this.dirtyBowls > 0
        ? (isAr ? `🧽 غسيل (${this.dirtyBowls})${autoTag}` : `🧽 Wash (${this.dirtyBowls})${autoTag}`)
        : (isAr ? `🧽 الحوض${autoTag}` : `🧽 Sink${autoTag}`),
      0,
      -sk.h / 2 - 9
    );
    ctx.restore();
  }

  _drawTrashBin(ctx, outline) {
    const t = this.trashBin;
    const rot = Math.sin(t.wobble * Math.PI * 3) * 0.15;
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.rotate(rot);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;

    // Bin body
    ctx.fillStyle = "#5c6473";
    ctx.beginPath();
    ctx.moveTo(-28, -14);
    ctx.lineTo(28, -14);
    ctx.lineTo(22, 32);
    ctx.lineTo(-22, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rim
    ctx.fillStyle = "#8590a3";
    ctx.beginPath();
    ctx.ellipse(0, -14, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#2b2f38";
    ctx.beginPath();
    ctx.ellipse(0, -14, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    this._drawLabelPill(ctx, 0, 48, window.KosharyShop.I18n.t("trashLabel"), "#ff595e", "#fff");
    ctx.restore();
  }

  _drawPrepSlot(ctx, slot, outline, isBeingDragged) {
    const I18n = window.KosharyShop.I18n;
    const isActive = slot.index === this.activeSlotIndex;
    ctx.save();
    ctx.translate(slot.x, slot.y);

    // Colorful Egyptian khayamiya prep mat
    ctx.fillStyle = isActive ? "#fff1c7" : "#e3d4b7";
    ctx.strokeStyle = isActive ? "#ff9f1c" : outline;
    ctx.lineWidth = isActive ? 4 : 3;
    ctx.beginPath();
    ctx.roundRect(-58, -46, 116, 92, 16);
    ctx.fill();
    ctx.stroke();

    if (slot.hasBowl && !isBeingDragged) {
      const pop = Math.sin(slot.bounce * Math.PI) * 0.14;
      const sizeScale = slot.bowlSize === "small" ? 0.84 : slot.bowlSize === "jumbo" ? 1.16 : 1.0;
      ctx.save();
      ctx.scale((1 + pop) * sizeScale, (1 - pop * 0.5) * sizeScale);
      this.drawKosharyBowl(ctx, 0, -2, 42, slot.ingredients, slot.takeaway);
      ctx.restore();

      // Size / Takeaway mini badge on slot
      if (slot.bowlSize !== "medium" || slot.takeaway) {
        const tag = `${slot.bowlSize === "jumbo" ? "XL" : slot.bowlSize === "small" ? "S" : ""}${slot.takeaway ? " 🥡" : ""}`.trim();
        this._drawLabelPill(ctx, 0, -40, tag, slot.takeaway ? "#cbd5e1" : "#ffca3a");
      }

      // Pouring progress bar
      if (slot.pouring) {
        const frac = 1 - slot.pouring.timer / slot.pouring.total;
        ctx.fillStyle = "#1a110d";
        ctx.fillRect(-38, -56, 76, 10);
        ctx.fillStyle = slot.pouring.color;
        ctx.fillRect(-36, -54, 72 * frac, 6);
      }
    } else if (!slot.hasBowl) {
      ctx.fillStyle = "rgba(26,17,13,0.45)";
      ctx.font = I18n.getFont(800, 12);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.fillText(I18n.t("placeBowl"), 0, 4);
    }

    const badgeText =
      isActive && this.extraSlotUnlocked
        ? I18n.t("activeMat")
        : I18n.t("matLabel", { n: slot.index + 1 });
    this._drawLabelPill(ctx, 0, 56, badgeText, isActive ? "#38d399" : "#e6d7be");
    ctx.restore();
  }

  /** Draws a layered 2.5D bowl of Koshary (also reusable during drag). */
  drawKosharyBowl(ctx, x, y, r, ingredients, takeaway = false) {
    const outline = window.KosharyShop.CONFIG.OUTLINE;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;

    // Bowl outer cup (foil silver if takeaway, golden yellow if dine-in)
    ctx.fillStyle = takeaway ? "#cbd5e1" : "#ffca3a";
    ctx.beginPath();
    ctx.ellipse(0, 12, r * 0.85, r * 0.42, 0, 0, Math.PI);
    ctx.lineTo(-r, -2);
    ctx.lineTo(r, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bowl rim & interior
    ctx.fillStyle = takeaway ? "#e2e8f0" : "#fff6e5";
    ctx.beginPath();
    ctx.ellipse(0, -2, r, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ead3ad";
    ctx.beginPath();
    ctx.ellipse(0, -2, r * 0.86, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Layered ingredients
    if (ingredients.includes("rice")) {
      ctx.fillStyle = "#f4ebd0";
      ctx.beginPath();
      ctx.ellipse(0, -3, r * 0.78, r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7b5333";
      for (const [dx, dy] of [[-14, -5], [10, 2], [-4, 4], [15, -7], [-10, 6], [2, -9]]) {
        ctx.beginPath();
        ctx.ellipse(dx, dy, 3.2, 1.8, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (ingredients.includes("pasta")) {
      ctx.strokeStyle = "#d98f1e";
      ctx.lineWidth = 4;
      for (const [dx, dy, rot] of [[-12, -6, 0.4], [8, -8, -0.3], [12, 3, 0.8], [-6, 4, -0.5], [0, -2, 0.1]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 7, rot, rot + Math.PI * 1.1);
        ctx.stroke();
      }
    }

    if (ingredients.includes("hommos")) {
      ctx.fillStyle = "#f2c166";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.8;
      for (const [dx, dy] of [[-18, -2], [17, -3], [-10, 7], [11, 7], [0, -11]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    if (ingredients.includes("salsa")) {
      ctx.fillStyle = "rgba(217, 54, 43, 0.9)";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -3, r * 0.56, r * 0.28, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (ingredients.includes("daa")) {
      ctx.fillStyle = "rgba(244, 230, 152, 0.78)";
      ctx.beginPath();
      ctx.ellipse(-6, -4, r * 0.34, r * 0.16, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (ingredients.includes("shatta")) {
      ctx.fillStyle = "#ff3326";
      for (const [dx, dy] of [[-8, -5], [6, -2], [-2, 3], [9, -8]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (ingredients.includes("takleya")) {
      ctx.strokeStyle = "#5c2b0d";
      ctx.lineWidth = 4;
      for (const [dx, dy] of [[-9, -6], [7, -4], [0, 1], [-4, -10]]) {
        ctx.beginPath();
        ctx.ellipse(dx, dy, 8, 4.2, 0.3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#d18442";
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.strokeStyle = "#5c2b0d";
        ctx.lineWidth = 4;
      }
    }

    // Side dessert cups & quick sides rendered cleanly next to the Koshary bowl
    const sideDesserts = ingredients.filter(
      (id) =>
        id === "rozBelLaban" ||
        id === "omAli" ||
        id === "qashouta" ||
        id === "tagen" ||
        id === "pepsi" ||
        id === "torshi" ||
        id === "asab"
    );
    sideDesserts.forEach((dId, idx) => {
      const sx = idx % 2 === 0 ? r * 0.92 : -r * 0.92;
      const sy = idx >= 2 ? -r * 0.52 : -r * 0.12;
      window.KosharyShop.drawIngredientIcon(ctx, dId, sx, sy, 13);
    });

    // Show x2 badge if double salsa or double shatta was added
    const salsaCount = ingredients.filter((id) => id === "salsa").length;
    const shattaCount = ingredients.filter((id) => id === "shatta").length;
    if (salsaCount >= 2 || shattaCount >= 2) {
      ctx.font = '900 11px "Cairo", sans-serif';
      ctx.fillStyle = "#ff595e";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      const tag = `${salsaCount >= 2 ? "🍅×2 " : ""}${shattaCount >= 2 ? "🔥×2" : ""}`.trim();
      ctx.strokeText(tag, 0, -r * 0.85);
      ctx.fillText(tag, 0, -r * 0.85);
    }

    ctx.restore();
  }

  _drawPot(ctx, pot, outline) {
    const pop = Math.sin(pot.bounce * Math.PI) * 0.13;
    const isInf = this.isInfinite(pot.id);
    const stockVal = this.getStock(pot.id);
    const maxVal = this.getMaxStock(pot.id);
    const isOut = !isInf && stockVal <= 0;
    const isLow = !isInf && !isOut && stockVal <= this.getLowThreshold(pot.id);

    ctx.save();
    ctx.translate(pot.x, pot.y);
    ctx.scale(1 + pop, 1 - pop * 0.5);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    if (isOut) ctx.globalAlpha = 0.78;

    // 2.5D Pot / Container cylinder base (deeper & thermal-banded when upgraded)
    const isHotPot = typeof this.potHeat[pot.id] === "number";
    const hasThermal = isHotPot && (this.thermalPotsLevel || 0) > 0;
    const hasBig = (this.bigStorageLevel || 0) > 0;
    const potDepth = hasBig ? 23 : 18;
    ctx.fillStyle = isOut ? "#5a4942" : hasThermal ? "#cbd5e1" : pot.potColor;
    ctx.beginPath();
    ctx.ellipse(0, potDepth, pot.r * 0.92, pot.r * 0.42, 0, 0, Math.PI);
    ctx.lineTo(-pot.r * 0.92, -4);
    ctx.lineTo(pot.r * 0.92, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thermal copper/gold heat band
    if (hasThermal && !isOut) {
      ctx.fillStyle = this.thermalPotsLevel >= 2 ? "#f59e0b" : "#d97706";
      ctx.fillRect(-pot.r * 0.88, 5, pot.r * 1.76, 5);
    }

    // Metallic rim
    ctx.fillStyle = hasThermal ? "#f8fafc" : "#e8edf5";
    ctx.beginPath();
    ctx.ellipse(0, -4, pot.r, pot.r * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pot contents
    ctx.fillStyle = isOut ? "#3f2e25" : pot.color;
    ctx.beginPath();
    ctx.ellipse(0, -4, pot.r * 0.82, pot.r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ingredient icon inside pot
    const I18n = window.KosharyShop.I18n;
    if (!isOut) {
      window.KosharyShop.drawIngredientIcon(ctx, pot.id, 0, -5, 13);
      if (typeof this.potHeat[pot.id] === "number") {
        if (this.potHeat[pot.id] >= 55) {
          ctx.font = '900 10px sans-serif';
          ctx.fillText("🔥", -pot.r * 0.65, -20);
        } else if (this.potHeat[pot.id] < 45) {
          const pulse = 1 + Math.sin(this.time * 8) * 0.08;
          ctx.save();
          ctx.scale(pulse, pulse);
          this._drawStockBadge(ctx, -pot.r * 0.62, -22, I18n.t("potStir.stirPrompt"), false, true, "#ff9f1c");
          ctx.restore();
        }
      }
    } else {
      ctx.fillStyle = "#ff595e";
      ctx.font = I18n.getFont(900, 11.5);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(I18n.t("outOfStockShort"), 0, -4);
    }

    ctx.globalAlpha = 1;
    // Compact stock badge pill on top-right corner of pot
    if (!isInf) {
      this._drawStockBadge(ctx, pot.r * 0.68, -22, `${stockVal}`, isOut, isLow);
    } else {
      this._drawStockBadge(ctx, pot.r * 0.68, -22, "∞", false, false, "#38d399");
    }

    const shortLabel = I18n.t(`ingredients.${pot.id}.short`);
    this._drawLabelPill(
      ctx,
      0,
      42,
      `[${pot.hotkey}] ${shortLabel}`,
      isOut ? "#ff595e" : isLow ? "#ffca3a" : "#fff6e5",
      isOut ? "#fff" : "#1a110d"
    );
    ctx.restore();
  }

  _drawStockBadge(ctx, x, y, text, isOut, isLow, customBg = null) {
    ctx.save();
    ctx.font = '900 10px "Cairo", "Trebuchet MS", sans-serif';
    ctx.direction = "ltr";
    const w = Math.max(24, ctx.measureText(text).width + 10);
    const bg = customBg || (isOut ? "#ff595e" : isLow ? "#ffca3a" : "#1a110d");
    const fg = customBg ? "#1a110d" : isOut ? "#fff" : isLow ? "#1a110d" : "#fff6e5";
    ctx.fillStyle = bg;
    ctx.strokeStyle = window.KosharyShop.CONFIG.OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 9, w, 18, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  _drawLabelPill(ctx, x, y, text, bg = "#fff6e5", fg = "#1a110d") {
    const I18n = window.KosharyShop.I18n;
    ctx.save();
    ctx.font = I18n.getFont(900, 11.5);
    ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
    const w = Math.max(46, ctx.measureText(text).width + 16);
    ctx.fillStyle = bg;
    ctx.strokeStyle = window.KosharyShop.CONFIG.OUTLINE;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 10, w, 21, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }
};
