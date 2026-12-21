/**
 * supply.js
 * In-Game Supply Phone (Supplier Ordering UI) for Osta Koshary!
 * Handles single-item & bundle restocking, wallet deduction, delivery ETA queue,
 * upgradeable delivery speed, low/out-of-stock alert badges, and Co-op sync serialization.
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.SupplyPhone = class SupplyPhone {
  constructor() {
    this.deliveries = []; // [{ id, items: [{ id, qty, toFull }], remaining, total, label }]
    this.activeTab = "items"; // "items" | "bundles"
    this._nextDeliveryId = 1;
    this._lastUiTick = 0;
  }

  reset() {
    this.deliveries = [];
  }

  getDeliveryDuration(upgrades = {}) {
    if ((upgrades.aiRoboChef || 0) > 0) return 0.5;
    const cfg = window.KosharyShop.CONFIG.SUPPLY_PHONE || {};
    const base = cfg.BASE_DELIVERY_TIME ?? 8.5;
    const step = cfg.SPEED_STEP ?? 0.22;
    const floor = cfg.MIN_DELIVERY_TIME ?? 2.8;
    const lvl = upgrades.supplierSpeed || 0;
    const mult = 1 + lvl * step;
    return Math.max(floor, Number((base / mult).toFixed(1)));
  }

  getItemConfig(itemId) {
    const cfgStock = window.KosharyShop.CONFIG.STOCK || {};
    return cfgStock[itemId] || null;
  }

  isItemUnlocked(itemId, upgrades = {}) {
    const isDessert = (window.KosharyShop.CONFIG.DESSERTS || []).some((d) => d.id === itemId);
    if (!isDessert) return true;
    return (upgrades[itemId] || 0) > 0;
  }

  getOrderedItemIds(upgrades = {}) {
    const cfg = window.KosharyShop.CONFIG;
    const ids = (cfg.INGREDIENTS || []).map((i) => i.id);
    for (const d of cfg.DESSERTS || []) {
      if ((upgrades[d.id] || 0) > 0) ids.push(d.id);
    }
    for (const s of cfg.SIDES || []) {
      if (!ids.includes(s.id)) ids.push(s.id);
    }
    return ids;
  }

  /** Returns the nearest incoming ETA in seconds, or null if no active deliveries. */
  getNextEta() {
    if (this.deliveries.length === 0) return null;
    let minRem = Infinity;
    for (const d of this.deliveries) {
      if (d.remaining < minRem) minRem = d.remaining;
    }
    return Number.isFinite(minRem) ? Math.max(0, minRem) : null;
  }

  /** Authoritative order for a single ingredient/dessert. */
  orderItem(itemId, counter, game, soundFX) {
    const info = this.getItemConfig(itemId);
    if (!info) return false;
    if (!this.isItemUnlocked(itemId, game.upgrades)) return false;
    if (counter.isInfinite(itemId, game.upgrades)) return false;
    if (counter.getStock(itemId) >= info.max) return false;

    const cost = info.restockCost;
    if (game.wallet < cost) return false;

    game.wallet -= cost;
    game.daySpent = (game.daySpent || 0) + cost;
    game.daySpentSupply = (game.daySpentSupply || 0) + cost;
    const dur = this.getDeliveryDuration(game.upgrades);
    this.deliveries.push({
      id: this._nextDeliveryId++,
      kind: "item",
      refId: itemId,
      items: [{ id: itemId, qty: info.restockQty, toFull: false }],
      remaining: dur,
      total: dur,
    });
    if (soundFX && typeof soundFX.playOrderPlaced === "function") {
      soundFX.playOrderPlaced();
    } else if (soundFX && typeof soundFX.playBowlPlace === "function") {
      soundFX.playBowlPlace();
    }
    return true;
  }

  /** Authoritative order for a restock bundle (fills matching unlocked items to max). */
  orderBundle(bundleId, counter, game, soundFX) {
    const bundles = (window.KosharyShop.CONFIG.SUPPLY_PHONE || {}).BUNDLES || [];
    const bundle = bundles.find((b) => b.id === bundleId);
    if (!bundle) return false;

    const validIds = bundle.items.filter(
      (id) => this.isItemUnlocked(id, game.upgrades) && !counter.isInfinite(id, game.upgrades)
    );
    if (validIds.length === 0) return false;

    const needsAny = validIds.some((id) => counter.getStock(id) < counter.getMaxStock(id));
    if (!needsAny) return false;

    if (game.wallet < bundle.cost) return false;

    game.wallet -= bundle.cost;
    game.daySpent = (game.daySpent || 0) + bundle.cost;
    game.daySpentSupply = (game.daySpentSupply || 0) + bundle.cost;
    const dur = this.getDeliveryDuration(game.upgrades);
    this.deliveries.push({
      id: this._nextDeliveryId++,
      kind: "bundle",
      refId: bundleId,
      items: validIds.map((id) => ({ id, qty: counter.getMaxStock(id), toFull: true })),
      remaining: dur,
      total: dur,
    });
    if (soundFX && typeof soundFX.playOrderPlaced === "function") {
      soundFX.playOrderPlaced();
    } else if (soundFX && typeof soundFX.playUpgrade === "function") {
      soundFX.playUpgrade();
    }
    return true;
  }

  /** Anti-softlock check: true only when shop has 0 stock, 0 incoming deliveries, and can't afford cheapest item. */
  canUseEmergencyRestock(counter, wallet, upgrades = {}) {
    if (this.deliveries.length > 0) return false;
    if (counter.hasAnyAvailable(upgrades)) return false;
    const cfgStock = window.KosharyShop.CONFIG.STOCK || {};
    let minCost = Infinity;
    for (const id of this.getOrderedItemIds(upgrades)) {
      if (counter.isInfinite(id, upgrades)) continue;
      const c = cfgStock[id] ? cfgStock[id].restockCost : Infinity;
      if (c < minCost) minCost = c;
    }
    return wallet < minCost;
  }

  /** Free mini emergency drop (+4 Rice, Pasta & Salsa) so 0 EGP + 0 stock can never soft-lock. */
  orderEmergency(counter, game, soundFX) {
    if (!this.canUseEmergencyRestock(counter, game.wallet, game.upgrades)) return false;
    const dur = Math.min(3.5, this.getDeliveryDuration(game.upgrades));
    this.deliveries.push({
      id: this._nextDeliveryId++,
      kind: "emergency",
      refId: "emergency",
      items: [
        { id: "rice", qty: 4, toFull: false },
        { id: "pasta", qty: 4, toFull: false },
        { id: "salsa", qty: 4, toFull: false },
      ],
      remaining: dur,
      total: dur,
    });
    if (soundFX && typeof soundFX.playOrderPlaced === "function") {
      soundFX.playOrderPlaced();
    }
    return true;
  }

  /** Immediately delivers any paid in-flight shipments (e.g., at end of shift). */
  completeAllNow(counter) {
    if (this.deliveries.length === 0) return false;
    for (const d of this.deliveries) {
      for (const entry of d.items) {
        if (entry.toFull) counter.restockItemToFull(entry.id);
        else counter.addStock(entry.id, entry.qty);
      }
    }
    this.deliveries = [];
    return true;
  }

  /** Advances incoming delivery countdowns and commits stock upon arrival. */
  update(dt, counter, soundFX, particles, onDelivered = null) {
    if (this.deliveries.length === 0) return false;
    let arrivedAny = false;
    const I18n = window.KosharyShop.I18n;

    for (let i = this.deliveries.length - 1; i >= 0; i--) {
      const d = this.deliveries[i];
      d.remaining -= dt;
      if (d.remaining <= 0) {
        for (const entry of d.items) {
          if (entry.toFull) {
            counter.restockItemToFull(entry.id);
          } else {
            counter.addStock(entry.id, entry.qty);
          }
        }
        this.deliveries.splice(i, 1);
        arrivedAny = true;
      }
    }

    if (arrivedAny) {
      if (soundFX && typeof soundFX.playDeliveryArrived === "function") {
        soundFX.playDeliveryArrived();
      } else if (soundFX && typeof soundFX.playCashRegister === "function") {
        soundFX.playCashRegister();
      }
      if (particles && typeof particles.addReaction === "function") {
        const px = counter.isPortrait ? 270 : 512;
        const py = counter.isPortrait ? counter.counterTopY - 60 : 210;
        particles.addReaction(px, py, I18n.t("supply.deliveredToast"), "#38d399", 1.15);
      }
      if (typeof onDelivered === "function") onDelivered();
    }
    return arrivedAny;
  }

  serialize() {
    return this.deliveries.map((d) => ({
      id: d.id,
      kind: d.kind,
      refId: d.refId,
      items: d.items.map((it) => ({ ...it })),
      remaining: Number(Math.max(0, d.remaining).toFixed(2)),
      total: d.total,
    }));
  }

  hydrate(list) {
    if (!Array.isArray(list)) {
      this.deliveries = [];
      return;
    }
    this.deliveries = list.map((d) => ({
      id: d.id || this._nextDeliveryId++,
      kind: d.kind || "item",
      refId: d.refId || "",
      items: Array.isArray(d.items) ? d.items.map((it) => ({ ...it })) : [],
      remaining: Math.max(0, Number(d.remaining) || 0),
      total: Math.max(0.1, Number(d.total) || 1),
    }));
  }

  /** Lightweight HUD badge updater (safe to call every frame or throttled). */
  updateBadge(badgeEl, etaEl, counter, upgrades) {
    const lowCount = counter.getLowStockCount(upgrades);
    if (badgeEl) {
      badgeEl.hidden = lowCount === 0;
      badgeEl.textContent = String(lowCount);
    }
    if (etaEl) {
      const nextEta = this.getNextEta();
      if (nextEta !== null) {
        etaEl.hidden = false;
        etaEl.textContent = `${Math.ceil(nextEta)}s`;
      } else {
        etaEl.hidden = true;
      }
    }
  }

  /** Lightweight countdown-only updater (does NOT wipe listEl so mobile taps never drop!). */
  renderDeliveriesOnly(els) {
    if (!els || !els.deliveriesEl) return;
    const I18n = window.KosharyShop.I18n;
    els.deliveriesEl.innerHTML = "";
    if (this.deliveries.length === 0) return;

    const hdr = document.createElement("div");
    hdr.className = "supply-deliveries-title";
    hdr.textContent = I18n.t("supply.deliveriesTitle");
    els.deliveriesEl.appendChild(hdr);

    for (const d of this.deliveries) {
      const frac = Math.max(0, Math.min(1, 1 - d.remaining / d.total));
      const label =
        d.kind === "emergency"
          ? I18n.t("supply.emergencyTitle")
          : d.kind === "bundle"
          ? I18n.t(`supply.bundles.${d.refId}.name`)
          : I18n.t(`ingredients.${d.refId}.label`);

      const row = document.createElement("div");
      row.className = "delivery-row";

      const top = document.createElement("div");
      top.className = "delivery-row-top";
      const nameSpan = document.createElement("span");
      nameSpan.textContent = `🛵 ${label}`;
      const etaSpan = document.createElement("strong");
      etaSpan.textContent = I18n.t("supply.etaLabel", {
        secs: Math.ceil(Math.max(0, d.remaining)),
      });
      top.appendChild(nameSpan);
      top.appendChild(etaSpan);

      const track = document.createElement("div");
      track.className = "delivery-track";
      const fill = document.createElement("div");
      fill.className = "delivery-fill";
      fill.style.width = `${Math.round(frac * 100)}%`;
      track.appendChild(fill);

      row.appendChild(top);
      row.appendChild(track);
      els.deliveriesEl.appendChild(row);
    }
  }

  /** Renders the live Supply Phone modal contents cleanly. */
  renderModal(els, counter, wallet, upgrades, onOrderItem, onOrderBundle, onOrderEmergency = null) {
    if (!els || !els.listEl) return;
    const I18n = window.KosharyShop.I18n;
    const curr = I18n.t("currency");
    const etaDur = this.getDeliveryDuration(upgrades);

    if (els.walletEl) els.walletEl.textContent = `${wallet} ${curr}`;
    if (els.speedEl) {
      els.speedEl.textContent = I18n.t("supply.deliverySpeedInfo", { secs: etaDur });
    }

    // Active Deliveries progress bar strip
    if (els.deliveriesEl) {
      els.deliveriesEl.innerHTML = "";
      if (this.deliveries.length > 0) {
        const hdr = document.createElement("div");
        hdr.className = "supply-deliveries-title";
        hdr.textContent = I18n.t("supply.deliveriesTitle");
        els.deliveriesEl.appendChild(hdr);

        for (const d of this.deliveries) {
          const frac = Math.max(0, Math.min(1, 1 - d.remaining / d.total));
          const label =
            d.kind === "emergency"
              ? I18n.t("supply.emergencyTitle")
              : d.kind === "bundle"
              ? I18n.t(`supply.bundles.${d.refId}.name`)
              : I18n.t(`ingredients.${d.refId}.label`);

          const row = document.createElement("div");
          row.className = "delivery-row";

          const top = document.createElement("div");
          top.className = "delivery-row-top";
          const nameSpan = document.createElement("span");
          nameSpan.textContent = `🛵 ${label}`;
          const etaSpan = document.createElement("strong");
          etaSpan.textContent = I18n.t("supply.etaLabel", {
            secs: Math.ceil(Math.max(0, d.remaining)),
          });
          top.appendChild(nameSpan);
          top.appendChild(etaSpan);

          const track = document.createElement("div");
          track.className = "delivery-track";
          const fill = document.createElement("div");
          fill.className = "delivery-fill";
          fill.style.width = `${Math.round(frac * 100)}%`;
          track.appendChild(fill);

          row.appendChild(top);
          row.appendChild(track);
          els.deliveriesEl.appendChild(row);
        }
      }
    }

    // Tab active state
    if (els.tabItemsBtn) els.tabItemsBtn.classList.toggle("active", this.activeTab === "items");
    if (els.tabBundlesBtn) els.tabBundlesBtn.classList.toggle("active", this.activeTab === "bundles");

    els.listEl.innerHTML = "";

    // Anti-softlock Emergency Free Mini-Drop banner (only when 0 stock, 0 deliveries & low funds)
    if (onOrderEmergency && this.canUseEmergencyRestock(counter, wallet, upgrades)) {
      const emCard = document.createElement("div");
      emCard.className = "supply-card status-out";
      const emInfo = document.createElement("div");
      emInfo.className = "supply-card-info";
      const emTitle = document.createElement("strong");
      emTitle.textContent = I18n.t("supply.emergencyTitle");
      const emDesc = document.createElement("span");
      emDesc.textContent = I18n.t("supply.emergencyDesc");
      emInfo.appendChild(emTitle);
      emInfo.appendChild(emDesc);
      const emBtn = document.createElement("button");
      emBtn.type = "button";
      emBtn.className = "buy-btn supply-order-btn";
      emBtn.textContent = I18n.t("supply.emergencyBtn");
      emBtn.addEventListener("click", () => onOrderEmergency());
      emCard.appendChild(emInfo);
      emCard.appendChild(emBtn);
      els.listEl.appendChild(emCard);
    }

    if (this.activeTab === "bundles") {
      const bundles = (window.KosharyShop.CONFIG.SUPPLY_PHONE || {}).BUNDLES || [];
      for (const b of bundles) {
        const unlockedItems = b.items.filter(
          (id) => this.isItemUnlocked(id, upgrades) && !counter.isInfinite(id, upgrades)
        );
        const needsAny = unlockedItems.some(
          (id) => counter.getStock(id) < counter.getMaxStock(id)
        );
        const hasTarget = unlockedItems.length > 0;
        const canAfford = wallet >= b.cost;

        const card = document.createElement("div");
        card.className = `supply-card${needsAny && canAfford ? " needs-restock" : ""}`;

        const info = document.createElement("div");
        info.className = "supply-card-info";
        const title = document.createElement("strong");
        title.textContent = `${b.icon} ${I18n.t(`supply.bundles.${b.id}.name`)}`;
        const desc = document.createElement("span");
        desc.textContent = I18n.t(`supply.bundles.${b.id}.desc`);
        info.appendChild(title);
        info.appendChild(desc);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "buy-btn supply-order-btn";
        if (!hasTarget) {
          btn.textContent = I18n.t("supply.needsDessertUnlock");
          btn.disabled = true;
        } else if (!needsAny) {
          btn.textContent = I18n.t("supply.bundleReady");
          btn.disabled = true;
        } else if (!canAfford) {
          btn.textContent = I18n.t("supply.noFunds");
          btn.disabled = true;
        } else {
          btn.textContent = I18n.t("supply.bundleBtn", { cost: b.cost });
          btn.addEventListener("click", () => onOrderBundle(b.id));
        }

        card.appendChild(info);
        card.appendChild(btn);
        els.listEl.appendChild(card);
      }
      return;
    }

    // ITEMS TAB: sort Out-of-Stock first, then Low Stock, then In Stock
    const ids = this.getOrderedItemIds(upgrades);
    ids.sort((a, b) => {
      const rank = (id) => {
        if (counter.isInfinite(id, upgrades)) return 3;
        if (counter.isOutOfStock(id, upgrades)) return 0;
        if (counter.isLowStock(id, upgrades)) return 1;
        return 2;
      };
      return rank(a) - rank(b);
    });

    // Clear missing/low-stock summary banner so depleted items are immediately visible on mobile
    const missingNames = [];
    let hasAnyOut = false;
    for (const id of ids) {
      if (counter.isInfinite(id, upgrades)) continue;
      if (counter.isOutOfStock(id, upgrades)) {
        hasAnyOut = true;
        missingNames.push(`❌ ${I18n.t(`ingredients.${id}.label`)}`);
      } else if (counter.isLowStock(id, upgrades)) {
        missingNames.push(`⚠️ ${I18n.t(`ingredients.${id}.label`)}`);
      }
    }
    if (missingNames.length > 0) {
      const isAr = (I18n.getLang ? I18n.getLang() : "ar") === "ar";
      const banner = document.createElement("div");
      banner.className = `supply-missing-banner${hasAnyOut ? "" : " is-low-only"}`;
      banner.textContent = isAr
        ? `نواقص المخزون (${missingNames.length}): ${missingNames.join(" • ")}`
        : `Missing / Low (${missingNames.length}): ${missingNames.join(" • ")}`;
      els.listEl.appendChild(banner);
    }

    for (const id of ids) {
      const info = this.getItemConfig(id);
      if (!info) continue;
      const isInf = counter.isInfinite(id, upgrades);
      const val = counter.getStock(id);
      const max = info.max;
      const isOut = !isInf && val <= 0;
      const isLow = !isInf && !isOut && val <= info.lowThreshold;
      const isFull = isInf || val >= max;
      const canAfford = wallet >= info.restockCost;

      const card = document.createElement("div");
      card.className = `supply-card${isOut ? " status-out" : isLow ? " status-low" : ""}`;

      const left = document.createElement("div");
      left.className = "supply-card-info";

      const titleRow = document.createElement("div");
      titleRow.className = "supply-title-row";
      const nameEl = document.createElement("strong");
      nameEl.textContent = I18n.t(`ingredients.${id}.label`);

      const statusPill = document.createElement("span");
      statusPill.className = `stock-pill ${isInf ? "pill-inf" : isOut ? "pill-out" : isLow ? "pill-low" : "pill-ok"}`;
      statusPill.textContent = isInf
        ? I18n.t("supply.autoInf")
        : isOut
        ? I18n.t("supply.outOfStock")
        : isLow
        ? I18n.t("supply.lowStock")
        : I18n.t("supply.inStock");

      titleRow.appendChild(nameEl);
      titleRow.appendChild(statusPill);

      const barWrap = document.createElement("div");
      barWrap.className = "stock-bar-wrap";
      const barTrack = document.createElement("div");
      barTrack.className = "stock-bar-track";
      const barFill = document.createElement("div");
      barFill.className = `stock-bar-fill ${isOut ? "out" : isLow ? "low" : "ok"}`;
      barFill.style.width = `${isInf ? 100 : Math.round((val / max) * 100)}%`;
      barTrack.appendChild(barFill);

      const countText = document.createElement("span");
      countText.className = "stock-count-text";
      countText.textContent = isInf ? "∞" : `${val}/${max}`;

      barWrap.appendChild(barTrack);
      barWrap.appendChild(countText);
      left.appendChild(titleRow);
      left.appendChild(barWrap);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "buy-btn supply-order-btn";
      if (isFull) {
        btn.textContent = isInf ? I18n.t("supply.autoInf") : I18n.t("supply.fullStockBtn");
        btn.disabled = true;
      } else if (!canAfford) {
        btn.textContent = `${info.restockCost} ${curr}`;
        btn.disabled = true;
      } else {
        btn.textContent = I18n.t("supply.orderBtn", {
          qty: info.restockQty,
          cost: info.restockCost,
        });
        btn.addEventListener("click", () => onOrderItem(id));
      }

      card.appendChild(left);
      card.appendChild(btn);
      els.listEl.appendChild(card);
    }
  }
};
