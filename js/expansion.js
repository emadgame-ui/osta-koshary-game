/**
 * expansion.js
 * Implements the 20-feature Osta Koshary Expansion:
 *  - Bowl Sizes (small/medium/jumbo), Takeaway Foil, Lemon Daqqa & Spicy Mix
 *  - Mint Tea calm button, Counter Spills & Cleaning, Health Inspector
 *  - Haggler, Match/Cinema Wave, Regulars, Blessing Customer
 *  - Branch Evolution, Happy Hour, Rival Cart Duel, Menu Pricing Slider
 *  - Blind Chef & Endless Challenge Modes, Combo Frenzy (10+),
 *    Secret Recipes Album, and Local Leaderboard.
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.Expansion = (function () {
  const LEADERBOARD_KEY = "ostaKosharyLeaderboard_v1";
  const RECIPES_KEY = "ostaKosharySecretRecipes_v1";

  const SECRET_RECIPES = [
    {
      id: "iskandarani",
      icon: "⚓",
      nameAr: "كشري اسكندراني أصلي",
      nameEn: "Alexandrian Special",
      req: ["rice", "pasta", "hommos", "daa"],
      bonus: 14,
    },
    {
      id: "super_shatta",
      icon: "🌋",
      nameAr: "بركان الشطة",
      nameEn: "Shatta Volcano",
      req: ["rice", "salsa", "shatta", "takleya"],
      bonus: 16,
    },
    {
      id: "malaki",
      icon: "👑",
      nameAr: "الكشري الملكي",
      nameEn: "Royal Koshary",
      req: ["rice", "pasta", "hommos", "salsa", "daa", "takleya"],
      bonus: 22,
    },
    {
      id: "takleya_lover",
      icon: "🧅",
      nameAr: "عشاق التقلية",
      nameEn: "Crispy Onion Feast",
      req: ["rice", "pasta", "salsa", "takleya"],
      bonus: 12,
    },
    {
      id: "classic_cairo",
      icon: "🏙️",
      nameAr: "كشري التحرير الكلاسيك",
      nameEn: "Tahrir Classic",
      req: ["rice", "pasta", "salsa", "daa"],
      bonus: 12,
    },
  ];

  const BRANCH_TIERS = [
    { level: 0, icon: "🛒", nameAr: "عربية الشارع", nameEn: "Street Cart", mult: 1.0 },
    { level: 1, icon: "🏪", nameAr: "دكان كشري", nameEn: "Corner Shop", mult: 1.15 },
    { level: 2, icon: "🏢", nameAr: "محل دورين", nameEn: "2-Floor Restaurant", mult: 1.32 },
    { level: 3, icon: "👑", nameAr: "سلسلة مطاعم أسطى كشري", nameEn: "Koshary Chain", mult: 1.55 },
  ];

  class ExpansionManager {
    constructor() {
      this.spills = []; // { x, y, r, color }
      this.spillTimer = 0;
      this.bowlsSinceSpill = 0;

      this.teaCooldown = 0;
      this.happyHourTimer = 0;
      this.happyHourCooldown = 0;
      this.blessingActive = false;

      this.menuPriceMult = 1.0; // 0.8 .. 1.3
      this.challengeType = "none"; // "none" | "rush" | "blind" | "endless"

      this.rivalBowls = 0;
      this.rivalRate = 0.085; // bowls per second
      this.rivalActive = false;
      this.rivalSettled = false;

      this.inspectorTimer = 42;
      this.inspectorBanner = null; // { text, color, timer }
      this.hagglePrompt = null; // { custIndex, discountPct, timer }

      this.unlockedRecipes = this._loadRecipes();
      this.leaderboard = this._loadLeaderboard();
    }

    _loadRecipes() {
      try {
        const raw = localStorage.getItem(RECIPES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }

    _saveRecipes() {
      try {
        localStorage.setItem(RECIPES_KEY, JSON.stringify(this.unlockedRecipes));
      } catch (_) {}
    }

    _loadLeaderboard() {
      try {
        const raw = localStorage.getItem(LEADERBOARD_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }

    _saveLeaderboard() {
      try {
        localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(this.leaderboard));
      } catch (_) {}
    }

    serialize() {
      return {
        menuPriceMult: this.menuPriceMult || 1.0,
        unlockedRecipes: Array.isArray(this.unlockedRecipes) ? [...this.unlockedRecipes] : [],
        leaderboard: Array.isArray(this.leaderboard) ? this.leaderboard.slice(0, 12) : [],
      };
    }

    hydrate(data) {
      if (!data || typeof data !== "object") return;
      if (typeof data.menuPriceMult === "number") {
        this.menuPriceMult = Math.max(0.8, Math.min(1.3, data.menuPriceMult));
      }
      if (Array.isArray(data.unlockedRecipes)) {
        this.unlockedRecipes = [...data.unlockedRecipes];
      }
      if (Array.isArray(data.leaderboard)) {
        this.leaderboard = data.leaderboard.slice(0, 12);
      }
    }

    recordScore(mode, cash, bowls, day) {
      const entry = {
        mode: mode || "normal",
        cash: Math.round(cash || 0),
        bowls: Math.round(bowls || 0),
        day: Math.round(day || 1),
        ts: Date.now(),
      };
      this.leaderboard.push(entry);
      this.leaderboard.sort((a, b) => b.cash - a.cash || b.bowls - a.bowls);
      if (this.leaderboard.length > 12) this.leaderboard.length = 12;
      this._saveLeaderboard();
    }

    getTopLeaderboard(limit = 5) {
      return this.leaderboard.slice(0, limit);
    }

    getBranchTier(upgrades) {
      const lvl = Math.max(0, Math.min(BRANCH_TIERS.length - 1, (upgrades && upgrades.restaurantSize) || 0));
      return BRANCH_TIERS[lvl];
    }

    getBranchPriceMult(upgrades) {
      return this.getBranchTier(upgrades).mult || 1.0;
    }

    isChallengeActive(game) {
      return Boolean((game && game.rushMode) || this.challengeType !== "none");
    }

    resetForShift(day, challengeType = "none") {
      this.spills = [];
      this.spillTimer = 0;
      this.bowlsSinceSpill = 0;
      this.teaCooldown = 0;
      this.happyHourTimer = 0;
      this.happyHourCooldown = 0;
      this.blessingActive = false;
      this.challengeType = challengeType || "none";
      this.rivalBowls = 0;
      this.rivalActive = challengeType === "none" && day >= 2;
      this.rivalSettled = false;
      this.rivalRate = 0.055 + Math.min(0.09, day * 0.006);
      this.inspectorTimer = 38 + Math.random() * 25;
      this.inspectorBanner = null;
      this.hagglePrompt = null;
    }

    onBowlServed(ingredients, counter) {
      this.bowlsSinceSpill += 1;
      if (this.bowlsSinceSpill >= 5 && this.spills.length < 3) {
        this.bowlsSinceSpill = 0;
        const isPortrait = counter && counter.isPortrait;
        const x = isPortrait ? 140 + Math.random() * 260 : 260 + Math.random() * 480;
        const y = isPortrait ? (counter.portraitCounterY || 500) + 18 : 370 + Math.random() * 22;
        this.spills.push({
          x,
          y,
          r: 18 + Math.random() * 8,
          color: Math.random() < 0.65 ? "#c92a2a" : "#e67700",
        });
      }

      // Check secret recipe match
      const set = new Set(ingredients || []);
      for (const rec of SECRET_RECIPES) {
        if (rec.req.every((id) => set.has(id))) {
          const isNew = !this.unlockedRecipes.includes(rec.id);
          if (isNew) {
            this.unlockedRecipes.push(rec.id);
            this._saveRecipes();
          }
          return { recipe: rec, isNew };
        }
      }
      return null;
    }

    tryCleanSpillAt(x, y) {
      for (let i = this.spills.length - 1; i >= 0; i--) {
        const s = this.spills[i];
        const dx = x - s.x;
        const dy = y - s.y;
        if (dx * dx + dy * dy <= (s.r + 18) * (s.r + 18)) {
          this.spills.splice(i, 1);
          return s;
        }
      }
      return null;
    }

    cleanOneSpill() {
      if (this.spills.length === 0) return null;
      return this.spills.pop();
    }

    update(dt, game, customers, counter, particles, soundFX, isArabic) {
      if (this.teaCooldown > 0) this.teaCooldown = Math.max(0, this.teaCooldown - dt);
      if (this.happyHourTimer > 0) this.happyHourTimer = Math.max(0, this.happyHourTimer - dt);
      if (this.happyHourCooldown > 0) this.happyHourCooldown = Math.max(0, this.happyHourCooldown - dt);
      if (this.inspectorBanner) {
        this.inspectorBanner.timer -= dt;
        if (this.inspectorBanner.timer <= 0) this.inspectorBanner = null;
      }
      if (this.hagglePrompt) {
        this.hagglePrompt.timer -= dt;
        if (this.hagglePrompt.timer <= 0) this.hagglePrompt = null;
      }

      // Rival cart progress
      if (this.rivalActive) {
        this.rivalBowls += this.rivalRate * dt;
      }

      // Health inspector visit (normal mode, day >= 2)
      if (this.challengeType === "none" && !game.rushMode && game.day >= 2) {
        this.inspectorTimer -= dt;
        if (this.inspectorTimer <= 0) {
          this.inspectorTimer = 55 + Math.random() * 25;
          const clean = this.spills.length === 0;
          if (clean) {
            game.wallet += 40;
            game.dayCash += 40;
            game.rating = Math.min(5, (game.rating || 4.2) + 0.15);
            this.inspectorBanner = {
              text: isArabic
                ? "🕵️ مفتش الصحة: العربية زي الفل! شهادة جودة +40 ج.م"
                : "🕵️ Health Inspector: Spotless cart! +40 EGP Quality Bonus",
              color: "#10b981",
              timer: 4.5,
            };
            if (soundFX) soundFX.playCash();
          } else {
            const fine = Math.min(15, game.wallet);
            game.wallet = Math.max(0, game.wallet - fine);
            this.inspectorBanner = {
              text: isArabic
                ? `🕵️ مفتش الصحة: فيه بقع على الرخامة! غرامة -${fine} ج.م`
                : `🕵️ Health Inspector: Clean your spills! -${fine} EGP fine`,
              color: "#ef4444",
              timer: 4.5,
            };
            if (soundFX) soundFX.playMistake();
          }
        }
      }

      // Endless mode: speed up patience drain gradually over time
      if (this.challengeType === "endless") {
        // Handled via getPatienceMult
      }
    }

    getPriceMultiplier() {
      let mult = this.menuPriceMult || 1.0;
      if (this.happyHourTimer > 0) mult *= 0.8;
      return mult;
    }

    getSpawnRateMultiplier() {
      // Lower menu price attracts more customers; happy hour boosts traffic
      let mult = 1 + (1 - (this.menuPriceMult || 1.0)) * 0.9;
      if (this.happyHourTimer > 0) mult *= 1.45;
      if (this.blessingActive) mult *= 1.15;
      return Math.max(0.65, Math.min(1.85, mult));
    }

    getTipMultiplier(game) {
      let mult = 1.0;
      if (this.blessingActive) mult *= 1.25;
      if ((game && game.combo >= 10)) mult *= 1.35; // Combo Frenzy
      if (this.spills.length >= 2) mult *= 0.75; // Dirty counter penalty
      return mult;
    }

    draw(ctx, game, isArabic) {
      // Draw spills on counter
      for (const s of this.spills) {
        ctx.save();
        ctx.fillStyle = s.color;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.ellipse(s.x, s.y, s.r, s.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🧽", s.x, s.y + 4);
        ctx.restore();
      }

      // Combo Frenzy banner (combo >= 10)
      if (game && game.combo >= 10) {
        ctx.save();
        ctx.fillStyle = "rgba(245, 158, 11, 0.92)";
        ctx.beginPath();
        ctx.roundRect(382, 54, 260, 26, 13);
        ctx.fill();
        ctx.fillStyle = "#1a110d";
        ctx.font = "900 13px Cairo, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
          isArabic ? `🔥 كومبو جنوني ×${game.combo}! (+35% بقشيش)` : `🔥 COMBO FRENZY ×${game.combo}! (+35% Tips)`,
          512,
          71
        );
        ctx.restore();
      }

      // Inspector banner
      if (this.inspectorBanner) {
        ctx.save();
        ctx.fillStyle = this.inspectorBanner.color;
        ctx.beginPath();
        ctx.roundRect(232, 86, 560, 32, 12);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 14px Cairo, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(this.inspectorBanner.text, 512, 107);
        ctx.restore();
      }
    }
  }

  return {
    ExpansionManager,
    SECRET_RECIPES,
    BRANCH_TIERS,
  };
})();
