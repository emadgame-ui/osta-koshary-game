/**
 * helpers.js
 * Unlockable animated 2D cartoon helpers behind/beside the Koshary counter:
 *  - Prep Assistant "Sobey" (صبي التجهيز): Refills Takleya, speeds prep/pouring,
 *    actively adds missing requested ingredients to bowls & lowers mistake penalties.
 *  - Cashier (الكاشير): Manages order tickets (#101..), speeds checkout collection,
 *    cheers customers to slow patience drain, and boosts revenue/tips.
 *  - Delivery Rider (طيار الدليفري): Brings high-value timed phone orders.
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.HelperCrew = class HelperCrew {
  constructor() {
    this.time = 0;
    this.isPortrait = false;
    this.portraitCounterY = 392;
    this.resetDay();
  }

  resetDay() {
    this.time = 0;
    this.prepTimer = 0;
    this.prepAssistTimer = 1.6;
    this.prepActionAnim = 0;

    this.cashierCooldown = 5.5;
    this.cashierQuote = "";
    this.cashierQuoteTimer = 0;
    this.cashierWaveAnim = 0;
    this.paidTickets = []; // recently paid tickets shown on Order Board

    this.riderOrder = null;
    this.riderSpawnTimer = 9.0;
  }

  setLayout(isPortrait, worldH = 600) {
    this.isPortrait = Boolean(isPortrait);
    const hasDesserts =
      window.KosharyShop._hasDessertsUnlocked && window.KosharyShop._hasDessertsUnlocked();
    const custY = Math.round(Math.max(308, worldH * (hasDesserts ? 0.32 : 0.35)));
    this.portraitCounterY = custY + 30;
    if (this.riderOrder) {
      this.riderOrder.x = this._getRiderX(2);
      this.riderOrder.y = this.isPortrait ? this.portraitCounterY - 20 : 288;
    }
  }

  _getRiderX(day) {
    if (this.isPortrait) return 360;
    return day === 1 ? 680 : 432;
  }

  _generatePhoneOrder(day, upgrades = {}, counter = null) {
    const canUse = (id) => (!counter ? true : counter.isAvailable(id, upgrades));
    const order = [];
    for (const base of ["rice", "pasta", "salsa"]) {
      if (canUse(base)) order.push(base);
    }

    const extras = ["hommos", "daa", "shatta", "takleya"]
      .filter(canUse)
      .sort(() => Math.random() - 0.5);
    const extraCount = day === 1 ? 1 : 2;
    for (let i = 0; i < extras.length && i < extraCount; i++) {
      order.push(extras[i]);
    }

    const unlockedDesserts = (window.KosharyShop.CONFIG.DESSERTS || []).filter(
      (d) => (upgrades[d.id] || 0) > 0 && canUse(d.id)
    );
    if (unlockedDesserts.length > 0 && Math.random() < 0.55) {
      order.push(unlockedDesserts[Math.floor(Math.random() * unlockedDesserts.length)].id);
    }

    if (order.length === 0) return null;

    const canonical = [
      ...window.KosharyShop.CONFIG.INGREDIENTS.map((i) => i.id),
      ...(window.KosharyShop.CONFIG.DESSERTS || []).map((d) => d.id),
    ];
    order.sort((a, b) => canonical.indexOf(a) - canonical.indexOf(b));
    return order;
  }

  /** Records a completed & paid order ticket for the Cashier Checkout Board. */
  recordPaidOrder(orderNum, earned, upgrades, soundFX, particles) {
    const cashierLvl = upgrades.cashierHelper || 0;
    const checkoutDur = [1.8, 1.25, 0.85, 0.5][Math.min(3, cashierLvl)];
    this.paidTickets.unshift({
      orderNum,
      earned,
      status: "paid",
      timer: checkoutDur,
      total: checkoutDur,
    });
    if (this.paidTickets.length > 3) this.paidTickets.length = 3;

    if (cashierLvl > 0) {
      this.cashierWaveAnim = 1;
      const cx = this.isPortrait ? 44 : 80;
      const cy = this.isPortrait ? this.portraitCounterY - 90 : 196;
      const msg = window.KosharyShop.I18n.t("helpers.cashierCollect", {
        num: orderNum,
        cash: earned,
      });
      particles.addReaction(cx + 35, cy, msg, "#38d399", 0.92);
      if (typeof soundFX.playCheckout === "function") soundFX.playCheckout();
    }
  }

  /** Builds live Order Ticket list (#101, #102...) for the Order Status Board. */
  getOrderTickets(customers, counter) {
    const unlockedSlots = counter.getUnlockedSlots();
    const activeBowls = unlockedSlots
      .filter((s) => s.hasBowl && !s.pouring)
      .map((s) => new Set(s.ingredients));

    const isOrderReady = (order) => {
      const req = new Set(order);
      return activeBowls.some(
        (got) => got.size === req.size && [...req].every((id) => got.has(id))
      );
    };

    const tickets = [];
    for (const c of customers.slots) {
      if (!c || c.mood !== "waiting") continue;
      tickets.push({
        orderNum: c.orderNum,
        status: isOrderReady(c.order) ? "ready" : "preparing",
      });
    }
    if (this.riderOrder && this.riderOrder.mood === "waiting") {
      tickets.push({
        orderNum: this.riderOrder.orderNum,
        status: isOrderReady(this.riderOrder.order) ? "ready" : "preparing",
        isDelivery: true,
      });
    }
    for (const p of this.paidTickets) {
      tickets.push({ orderNum: p.orderNum, status: "paid", earned: p.earned });
    }

    tickets.sort((a, b) => a.orderNum - b.orderNum);
    return tickets.slice(-4);
  }

  /** Sobey picks a compatible waiting order for an active prep bowl and adds 1 missing item
   *  (including extra shatta/salsa counts), refills low Takleya, places bowls & auto-serves at Lv2+. */
  _runSobeyAssist(prepLvl, upgrades, counter, customers, soundFX, particles, onAutoServe = null) {
    // Refill low Takleya stock automatically when Sobey is hired
    if (!counter.autoRefillTakleya && counter.getStock("takleya") <= counter.getLowThreshold("takleya")) {
      counter.addStock("takleya", prepLvl >= 2 ? 3 : 2);
      this.prepActionAnim = 1;
      const I18n = window.KosharyShop.I18n;
      const px = this.isPortrait ? 450 : 910;
      const py = this.isPortrait ? this.portraitCounterY - 82 : 205;
      particles.addReaction(
        px,
        py,
        I18n.t("helpers.prepAssist", { item: I18n.t("ingredients.takleya.short") }),
        "#ffca3a",
        0.9
      );
      return true;
    }

    const countMap = (arr) => {
      const m = {};
      for (const id of arr) m[id] = (m[id] || 0) + 1;
      return m;
    };

    const targets = [];
    for (let i = 0; i < customers.slots.length; i++) {
      const c = customers.slots[i];
      if (c && c.mood === "waiting") targets.push({ order: c.order, custIdx: i });
    }
    if (this.riderOrder && this.riderOrder.mood === "waiting") {
      targets.push({ order: this.riderOrder.order, custIdx: -1 });
    }
    if (targets.length === 0) return false;

    const unlocked = counter.getUnlockedSlots();
    const slotsToCheck = unlocked.length > 0 ? unlocked : [counter.getActiveSlot()];

    // Auto-wash dirty bowls if clean bowls run out
    if (prepLvl >= 2 && counter.cleanBowls <= 0 && counter.dirtyBowls > 0 && typeof counter.washDirtyBowl === "function") {
      counter.washDirtyBowl(soundFX, particles);
      this.prepActionAnim = 1;
      return true;
    }

    // At Lv2+, if any finished bowl exactly matches a waiting customer, Sobey serves it!
    if (prepLvl >= 2 && typeof onAutoServe === "function") {
      for (const slot of slotsToCheck) {
        if (!slot || !slot.hasBowl || slot.pouring || slot.ingredients.length === 0) continue;
        const gotCounts = countMap(slot.ingredients);
        const gotKeys = Object.keys(gotCounts);
        for (const t of targets) {
          const reqCounts = countMap(t.order);
          const reqKeys = Object.keys(reqCounts);
          if (
            reqKeys.length === gotKeys.length &&
            reqKeys.every((id) => reqCounts[id] === gotCounts[id])
          ) {
            if (onAutoServe(slot.index, t.custIdx)) {
              this.prepActionAnim = 1;
              const I18n = window.KosharyShop.I18n;
              const px = this.isPortrait ? 450 : 910;
              const py = this.isPortrait ? this.portraitCounterY - 82 : 205;
              particles.addReaction(px, py, I18n.t("helpers.prepServe"), "#38d399", 0.92);
              return true;
            }
          }
        }
      }
    }

    // At Lv2+, if no unlocked slot has a bowl yet, Sobey places an empty bowl to start prepping
    if (prepLvl >= 2 && slotsToCheck.every((s) => s && !s.hasBowl)) {
      const emptySlot = slotsToCheck.find((s) => s && !s.hasBowl);
      if (emptySlot && counter.grabEmptyBowl(soundFX, emptySlot.index)) {
        this.prepActionAnim = 1;
        return true;
      }
    }

    for (const slot of slotsToCheck) {
      if (!slot || !slot.hasBowl || slot.pouring) continue;
      const gotCounts = countMap(slot.ingredients);

      // Find an order that has >= count of everything already in the bowl (supports extra shatta/salsa!)
      const matchTarget = targets.find(({ order }) => {
        const reqCounts = countMap(order);
        const noWrong = Object.keys(gotCounts).every((id) => (reqCounts[id] || 0) >= gotCounts[id]);
        const hasMissing = Object.keys(reqCounts).some((id) => reqCounts[id] > (gotCounts[id] || 0));
        return noWrong && hasMissing;
      });
      if (!matchTarget) continue;

      const reqCounts = countMap(matchTarget.order);
      const missing = [];
      for (const id of matchTarget.order) {
        const need = reqCounts[id] - (gotCounts[id] || 0);
        if (need > 0 && counter.isAvailable(id, upgrades) && !missing.includes(id)) {
          missing.push(id);
        }
      }
      if (missing.length === 0) continue;

      const nextItem = missing[0];
      const res = counter.usePot(nextItem, upgrades, soundFX, particles, slot.index);
      if (res && res.ok) {
        this.prepActionAnim = 1;
        const I18n = window.KosharyShop.I18n;
        const px = this.isPortrait ? 450 : 910;
        const py = this.isPortrait ? this.portraitCounterY - 82 : 205;
        particles.addReaction(
          px,
          py,
          I18n.t("helpers.prepAssist", { item: I18n.t(`ingredients.${nextItem}.short`) }),
          "#38d399",
          0.9
        );
        return true;
      }
    }
    return false;
  }

  update(dt, day, upgrades, counter, customers, soundFX, particles, onAutoServe = null, options = {}) {
    this.time += dt;
    const I18n = window.KosharyShop.I18n;

    // Self-Serve Drinks Cooler: periodically chills & tops up Pepsi & Asab
    if ((upgrades.selfServeDrinks || 0) > 0) {
      if (counter.getStock("pepsi") <= counter.getLowThreshold("pepsi")) {
        counter.addStock("pepsi", 4);
      }
      if (counter.getStock("asab") <= counter.getLowThreshold("asab")) {
        counter.addStock("asab", 4);
      }
    }

    // Auto-Refilling Magic Pots: keeps base ingredients stocked automatically
    if ((upgrades.infinitePot || 0) > 0) {
      for (const id of ["rice", "pasta", "hommos", "salsa"]) {
        if (counter.getStock(id) <= counter.getLowThreshold(id)) {
          counter.restockItemToFull(id);
        }
      }
    }

    // Fade paid checkout tickets
    for (let i = this.paidTickets.length - 1; i >= 0; i--) {
      this.paidTickets[i].timer -= dt;
      if (this.paidTickets[i].timer <= 0) {
        this.paidTickets.splice(i, 1);
      }
    }

    // 1. Auto-prep & auto-serve for Master Kitchen / AI Robo-Chef / Quantum Kitchen
    const hasRobo = (upgrades.aiRoboChef || 0) > 0;
    const hasQuantum = (upgrades.quantumKitchen || 0) > 0;
    const chefLvl = upgrades.masterKitchen || 0;
    const effectivePrep = hasRobo || hasQuantum ? 3 : chefLvl > 0 ? Math.min(3, chefLvl + 1) : 0;
    if (effectivePrep > 0) {
      if (this.prepActionAnim > 0) this.prepActionAnim = Math.max(0, this.prepActionAnim - dt * 2.4);

      this.prepAssistTimer -= dt;
      if (this.prepAssistTimer <= 0) {
        const baseInterval = hasQuantum ? 0.2 : hasRobo ? 0.35 : 0.75;
        const interval = Math.max(0.15, baseInterval / (1 + chefLvl * 0.6));
        const assisted = this._runSobeyAssist(
          effectivePrep,
          upgrades,
          counter,
          customers,
          soundFX,
          particles,
          onAutoServe
        );
        this.prepAssistTimer = assisted ? interval : 0.45;
      }
    }

    // 2. Cashier: cheers waiting customers & boosts patience/tips
    const cashierLvl = upgrades.cashierHelper || 0;
    if (cashierLvl > 0) {
      if (this.cashierQuoteTimer > 0) this.cashierQuoteTimer = Math.max(0, this.cashierQuoteTimer - dt);
      if (this.cashierWaveAnim > 0) this.cashierWaveAnim = Math.max(0, this.cashierWaveAnim - dt * 2);

      const waitingCustomers = customers.slots.filter((c) => c && c.mood === "waiting");
      if (waitingCustomers.length > 0) {
        this.cashierCooldown -= dt;
        if (this.cashierCooldown <= 0) {
          this.cashierCooldown = cashierLvl >= 2 ? 6.0 : 8.5;
          this.cashierQuote = I18n.t("helpers.cashierLines");
          this.cashierQuoteTimer = 3.1;
          this.cashierWaveAnim = 1;

          const boostFrac = cashierLvl >= 3 ? 0.28 : cashierLvl >= 2 ? 0.22 : 0.14;
          for (const c of waitingCustomers) {
            c.patience = Math.min(c.maxPatience, c.patience + c.maxPatience * boostFrac);
            if (c.patience / c.maxPatience > 0.32) c.warned = false;
            particles.emitSplash(c.x, c.y - 68, "#38d399", 5);
          }
        }
      }
    }

    // 3. Delivery Rider: periodic high-value phone/app order
    const riderLvl = Math.max(upgrades.deliveryRider || 0, upgrades.foodApp || 0);
    if (riderLvl > 0) {
      if (!this.riderOrder) {
        this.riderSpawnTimer -= dt;
        if (this.riderSpawnTimer <= 0) {
          const order = this._generatePhoneOrder(day, upgrades, counter);
          if (!order) {
            this.riderSpawnTimer = 2.0;
          } else {
            const maxTime = (riderLvl >= 2 ? 22 : 18) + order.length * 1.4;
            this.riderOrder = {
              orderNum: customers.allocateOrderNumber(),
              x: this._getRiderX(day),
              y: this.isPortrait ? this.portraitCounterY - 20 : 288,
              order,
              timer: maxTime,
              maxTime,
              enterAnim: 0,
              mood: "waiting",
              exitTimer: 0,
            };
            soundFX.playImpatientBell();
          }
        }
      } else {
        const r = this.riderOrder;
        r.enterAnim = Math.min(1, r.enterAnim + dt * 5);

        if (r.mood !== "waiting") {
          r.exitTimer -= dt;
          if (r.exitTimer <= 0) {
            this.riderOrder = null;
            this.riderSpawnTimer = riderLvl >= 2 ? 12 : 16;
          }
        } else {
          r.timer -= dt;
          if (r.timer <= 0) {
            r.mood = "missed";
            r.exitTimer = 0.65;
            particles.addReaction(r.x, r.y - 135, I18n.t("helpers.deliveryMissed"), "#ff9f1c", 0.95);
            soundFX.playWrongOrder();
          }
        }
      }
    }
  }

  /** Serves a completed bowl/tray to the Delivery Rider if active. */
  serveDelivery(bowlIngredients, upgrades, soundFX, particles) {
    const r = this.riderOrder;
    if (!r || r.mood !== "waiting") return null;

    const reqSet = new Set(r.order);
    const gotSet = new Set(bowlIngredients);
    const exactMatch =
      reqSet.size === gotSet.size && [...reqSet].every((id) => gotSet.has(id));

    if (exactMatch) {
      const riderLvl = upgrades.deliveryRider || 1;
      let dessertBonus = 0;
      for (const d of window.KosharyShop.CONFIG.DESSERTS || []) {
        if (reqSet.has(d.id)) {
          const lvl = upgrades[d.id] || 1;
          dessertBonus += Math.round(d.basePrice * (lvl >= 2 ? 1.35 : 1));
        }
      }
      const tipMult = 1 + (upgrades.bigTips || 0) * 0.25 + (upgrades.cashierHelper || 0) * 0.18;
      const speedBonus = Math.round((r.timer / r.maxTime) * 26);
      const baseValue = 44 + r.order.length * 10 + dessertBonus;
      const earned = Math.round((baseValue + speedBonus) * tipMult * (riderLvl >= 2 ? 1.25 : 1));

      r.mood = "done";
      r.exitTimer = 0.6;
      particles.emitCoins(r.x, r.y - 60, 18);
      soundFX.playCashRegister();
      return { accurate: true, earned, orderNum: r.orderNum, x: r.x, y: r.y };
    }

    particles.addReaction(r.x, r.y - 135, window.KosharyShop.I18n.t("reactions.serveWrong"), "#ff595e", 0.95);
    soundFX.playWrongOrder();
    return { accurate: false, earned: 0, orderNum: r.orderNum };
  }

  /** Click/drop hitbox strictly above the counter so counter pots are never blocked. */
  hitTestDelivery(x, y) {
    const r = this.riderOrder;
    if (!r || r.mood !== "waiting") return false;
    return Math.abs(x - r.x) <= 86 && y >= r.y - 128 && y <= r.y + 18;
  }

  draw(ctx, upgrades, activeBowlIngredients = [], options = {}) {
    const isChallenge = Boolean(options && options.isChallenge);
    if ((upgrades.masterKitchen || 0) > 0 || (upgrades.aiRoboChef || 0) > 0 || (upgrades.quantumKitchen || 0) > 0) {
      this._drawPrepAssistant(ctx);
    }
    if ((upgrades.cashierHelper || 0) > 0) {
      this._drawCashier(ctx);
    }
    if (Math.max(upgrades.deliveryRider || 0, upgrades.foodApp || 0) > 0 && this.riderOrder) {
      this._drawDeliveryRider(ctx, this.riderOrder, activeBowlIngredients);
    }
  }

  _drawCashier(ctx) {
    const outline = window.KosharyShop.CONFIG.OUTLINE;
    const I18n = window.KosharyShop.I18n;
    const x = this.isPortrait ? 44 : 80;
    const y = this.isPortrait ? this.portraitCounterY - 22 : 286;
    const bob = Math.sin(this.time * 3.6) * 2.5 - Math.sin(this.cashierWaveAnim * Math.PI) * 6;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;

    ctx.fillStyle = "#fff6e5";
    ctx.beginPath();
    ctx.roundRect(-28, -28, 56, 48, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#9b2226";
    ctx.beginPath();
    ctx.roundRect(-26, -24, 52, 42, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffca3a";
    ctx.beginPath();
    ctx.moveTo(-10, -24);
    ctx.lineTo(0, -19);
    ctx.lineTo(10, -24);
    ctx.lineTo(10, -14);
    ctx.lineTo(0, -19);
    ctx.lineTo(-10, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const waveRot = -0.3 + Math.sin(this.time * 8) * (this.cashierWaveAnim > 0 ? 0.45 : 0.08);
    ctx.save();
    ctx.translate(28, -14);
    ctx.rotate(waveRot);
    ctx.fillStyle = "#cf8e63";
    ctx.beginPath();
    ctx.arc(4, -10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#cf8e63";
    ctx.beginPath();
    ctx.arc(0, -52, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1b1820";
    ctx.beginPath();
    ctx.arc(0, -61, 21, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1a110d";
    ctx.fillRect(-16, -59, 14, 9);
    ctx.fillRect(2, -59, 14, 9);
    ctx.beginPath();
    ctx.moveTo(-2, -55);
    ctx.lineTo(2, -55);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -45, 7, 0.1, Math.PI - 0.1);
    ctx.stroke();

    ctx.restore();

    if (this.cashierQuoteTimer > 0 && this.cashierQuote) {
      ctx.save();
      ctx.font = I18n.getFont(800, 11.5);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      const tw = Math.min(205, Math.max(115, ctx.measureText(this.cashierQuote).width + 22));
      const bx = Math.max(16, x - 14);
      const by = y - 106;

      ctx.fillStyle = "#fff6e5";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 30, 11);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#9b2226";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.cashierQuote, bx + tw / 2, by + 15);
      ctx.restore();
    }
  }

  _drawPrepAssistant(ctx) {
    const outline = window.KosharyShop.CONFIG.OUTLINE;
    const x = this.isPortrait ? 496 : 942;
    const y = this.isPortrait ? this.portraitCounterY - 22 : 286;
    const jump = Math.sin(this.prepActionAnim * Math.PI) * 10;
    const sway = Math.sin(this.time * 4.8) * 2.5;
    const pulse = 0.65 + Math.sin(this.time * 6) * 0.35;

    ctx.save();
    ctx.translate(x + sway, y - jump);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;

    // Robot metallic torso
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.roundRect(-27, -28, 54, 48, 12);
    ctx.fill();
    ctx.stroke();

    // Chest screen & glowing power core
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(-17, -20, 34, 30, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
    ctx.beginPath();
    ctx.arc(0, -5, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Robotic arm holding ladle / spoon (مغرفة)
    const stir = Math.sin(this.time * 8) * 0.28 - this.prepActionAnim * 0.65;
    ctx.save();
    ctx.translate(-27, -12);
    ctx.rotate(stir);
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -10);
    ctx.stroke();
    // Ladle handle + bowl
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(-18, -24);
    ctx.stroke();
    ctx.fillStyle = "#fbbf24";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-20, -26, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Antenna on top
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -72);
    ctx.lineTo(0, -83);
    ctx.stroke();
    ctx.fillStyle = this.prepActionAnim > 0.1 ? "#34d399" : "#fbbf24";
    ctx.beginPath();
    ctx.arc(0, -86, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ear bolts
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-26, -59, 6, 14);
    ctx.strokeRect(-26, -59, 6, 14);
    ctx.fillRect(20, -59, 6, 14);
    ctx.strokeRect(20, -59, 6, 14);

    // Robot head
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.roundRect(-21, -72, 42, 38, 10);
    ctx.fill();
    ctx.stroke();

    // Dark LED visor
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(-16, -65, 32, 23, 6);
    ctx.fill();

    // Glowing cyan LED eyes + smile
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(-7, -56, 3.3, 0, Math.PI * 2);
    ctx.arc(7, -56, 3.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -50, 5.5, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.restore();
  }

  _drawDeliveryRider(ctx, r, activeBowlIngredients) {
    const outline = window.KosharyShop.CONFIG.OUTLINE;
    const I18n = window.KosharyShop.I18n;
    const popY = (1 - r.enterAnim) * 35;
    const bob = Math.sin(this.time * 7) * 2;
    const fade = r.mood === "waiting" ? 1 : Math.max(0.2, r.exitTimer / 0.65);

    ctx.save();
    ctx.globalAlpha = fade;

    ctx.save();
    ctx.translate(r.x, r.y + popY + bob);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;

    ctx.fillStyle = "#ff7b00";
    ctx.beginPath();
    ctx.roundRect(-30, -28, 60, 48, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffca3a";
    ctx.fillRect(-26, -12, 52, 7);

    ctx.fillStyle = "#cfa078";
    ctx.beginPath();
    ctx.arc(0, -50, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1b9aaa";
    ctx.beginPath();
    ctx.arc(0, -55, 22, Math.PI * 0.92, Math.PI * 2.08);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#90e0ef";
    ctx.fillRect(-15, -62, 30, 8);
    ctx.strokeRect(-15, -62, 30, 8);

    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.arc(-6, -49, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -49, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -43, 6, 0.1, Math.PI - 0.1);
    ctx.stroke();

    ctx.fillStyle = "#222533";
    ctx.fillRect(22, -40, 12, 19);
    ctx.strokeRect(22, -40, 12, 19);
    ctx.fillStyle = "#38d399";
    ctx.fillRect(24, -37, 8, 13);

    ctx.restore();

    if (r.mood === "waiting") {
      const cw = 186;
      const ch = 68;
      const cx = r.x - cw / 2;
      const cy = r.y - 122;

      ctx.fillStyle = "#fff9ec";
      ctx.strokeStyle = "#ff7b00";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, ch, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = I18n.getFont(900, 10.5);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.fillStyle = "#ff7b00";
      ctx.textAlign = "center";
      ctx.fillText(`#${r.orderNum} • 🛵 ${I18n.t("helpers.deliveryBadge")}`, r.x, cy + 14);

      const count = r.order.length;
      const spacing = Math.min(30, (cw - 24) / count);
      const startX = r.x - ((count - 1) * spacing) / 2;
      r.order.forEach((id, idx) => {
        const ix = startX + idx * spacing;
        const iy = cy + 36;
        if (activeBowlIngredients.includes(id)) {
          ctx.fillStyle = "rgba(56, 211, 153, 0.32)";
          ctx.beginPath();
          ctx.arc(ix, iy, 12, 0, Math.PI * 2);
          ctx.fill();
        }
        window.KosharyShop.drawIngredientIcon(ctx, id, ix, iy, 9.5);
      });

      const frac = Math.max(0, Math.min(1, r.timer / r.maxTime));
      ctx.fillStyle = "#2b1b14";
      ctx.fillRect(cx + 12, cy + ch - 11, cw - 24, 6);
      ctx.fillStyle = frac > 0.35 ? "#ff7b00" : "#ff595e";
      ctx.fillRect(cx + 13, cy + ch - 10, (cw - 26) * frac, 4);
    }

    ctx.restore();
  }
};
