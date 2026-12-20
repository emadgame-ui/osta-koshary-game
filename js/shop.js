/**
 * shop.js
 * Renders both the collapsible Side Upgrades Panel and the End-of-Day Upgrade Shop,
 * organized into clean categories: Helper Crew, Desserts Menu, and Cart Upgrades.
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.UpgradeShop = class UpgradeShop {
  constructor(gridEl, walletEl, soundFX) {
    this.gridEl = gridEl;
    this.walletEl = walletEl;
    this.soundFX = soundFX;
  }

  getMinDayForCost(cost) {
    if (!cost || cost < 1000) return 1;
    if (cost < 2500) return 5;
    if (cost < 6000) return 7;
    if (cost < 15000) return 10;
    return 14;
  }

  countAffordable(wallet, upgrades, currentDay = null) {
    const day = currentDay ?? window.KosharyShop._currentDay ?? 1;
    let count = 0;
    for (const item of window.KosharyShop.CONFIG.UPGRADES) {
      const level = upgrades[item.id] || 0;
      if (level < item.maxLevel) {
        const nextCost = item.costs[level];
        const minDay = this.getMinDayForCost(nextCost);
        if (day >= minDay && wallet >= nextCost) {
          count++;
        }
      }
    }
    return count;
  }

  render(wallet, upgrades, onBuy, currentDay = null) {
    this.renderInto(this.gridEl, this.walletEl, wallet, upgrades, onBuy, currentDay);
  }

  renderInto(containerEl, walletEl, wallet, upgrades, onBuy, currentDay = null) {
    if (!containerEl) return;
    const day = currentDay ?? window.KosharyShop._currentDay ?? 1;
    const I18n = window.KosharyShop.I18n;
    const cfg = window.KosharyShop.CONFIG;
    const curr = I18n.t("currency");
    if (walletEl) walletEl.textContent = `${wallet} ${curr}`;
    containerEl.innerHTML = "";

    const categories = cfg.UPGRADE_CATEGORIES || ["helpers", "desserts", "cart"];

    for (const cat of categories) {
      const items = cfg.UPGRADES.filter((u) => u.category === cat);
      if (items.length === 0) continue;

      const header = document.createElement("div");
      header.className = `shop-category-header cat-${cat}`;
      header.textContent = I18n.t(`upgradeCategories.${cat}`);
      containerEl.appendChild(header);

      for (const item of items) {
        const level = upgrades[item.id] || 0;
        const maxed = level >= item.maxLevel;
        const nextCost = maxed ? 0 : item.costs[level];
        const minDay = maxed ? 1 : this.getMinDayForCost(nextCost);
        const dayLocked = !maxed && day < minDay;
        const canAfford = !maxed && !dayLocked && wallet >= nextCost;

        const card = document.createElement("div");
        card.className = `shop-item${canAfford ? " affordable" : ""}${dayLocked ? " day-locked" : ""}`;

        const left = document.createElement("div");
        left.className = "shop-item-left";

        const iconBox = document.createElement("div");
        iconBox.className = "shop-icon";
        iconBox.textContent = item.icon || "⭐";

        const info = document.createElement("div");
        info.className = "shop-item-info";
        info.innerHTML = `
          <h3>${I18n.t(`upgrades.${item.id}.name`)}</h3>
          <p>${I18n.t(`upgrades.${item.id}.desc`)}</p>
          <span class="shop-level">${I18n.t("levelLabel", { level, max: item.maxLevel })}</span>
        `;

        left.appendChild(iconBox);
        left.appendChild(info);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "buy-btn";
        if (maxed) {
          btn.textContent = I18n.t("maxedBtn");
        } else if (dayLocked) {
          btn.textContent = I18n.isRTL() ? `🔒 يوم ${minDay}` : `🔒 Day ${minDay}`;
        } else {
          btn.textContent = I18n.t("buyBtn", { cost: nextCost });
        }
        btn.disabled = !canAfford;

        btn.addEventListener("click", () => {
          if (onBuy(item.id, nextCost)) {
            this.soundFX.playUpgrade();
          }
        });

        card.appendChild(left);
        card.appendChild(btn);
        containerEl.appendChild(card);
      }
    }
  }
};
