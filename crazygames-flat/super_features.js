/**
 * super_features.js
 * High-engagement systems for Osta Koshary!:
 *  - Legendary Timing Bar (الضربة الأسطورية)
 *  - Osta Live Stream & Follower Challenges (بث مباشر وتحديات المتابعين)
 *  - Basboosa the Alley Cat (قطة الحارة بسبوسة)
 *  - Chaos Wheel Mode (عجلة الكوارث والمفاجآت)
 *  - Golden Rush Hour (تحدي الساعة الذهبية)
 *  - 1v1 Live Battle (تحدي 1 ضد 1 أونلاين أو ضد المعلم AI)
 *  - End-of-Shift Highlight Card (بطاقة الإنجاز)
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.SuperFeatures = (function () {
  const GOLDEN_BEST_KEY = "ostaKosharyGoldenRushBest_v1";
  const KEYS_STORAGE_KEY = "ostaKosharyKeys_v1";
  const RANK_RP_KEY = "ostaKosharyRankRP_v1";
  const XP_STORAGE_KEY = "ostaKosharyXP_v1";
  const QUESTS_KEY = "ostaKosharyQuestsClaimed_v1";
  const DAILY_LOGIN_KEY = "ostaKosharyDailyLogin_v1";

  const DAILY_LOGIN_REWARDS = [
    { day: 1, cash: 50, keys: 0, rp: 0, ar: "50 ج.م", en: "50 EGP" },
    { day: 2, cash: 0, keys: 1, rp: 0, ar: "1 🔑 مفتاح", en: "1 🔑 Key" },
    { day: 3, cash: 100, keys: 0, rp: 10, ar: "100 ج.م + 10 RP", en: "100 EGP + 10 RP" },
    { day: 4, cash: 0, keys: 2, rp: 0, ar: "2 🔑 مفتاح", en: "2 🔑 Keys" },
    { day: 5, cash: 150, keys: 0, rp: 15, ar: "150 ج.م + 15 RP", en: "150 EGP + 15 RP" },
    { day: 6, cash: 0, keys: 3, rp: 0, ar: "3 🔑 مفتاح", en: "3 🔑 Keys" },
    { day: 7, cash: 300, keys: 2, rp: 25, ar: "300 ج.م + 2 🔑 + 25 RP", en: "300 EGP + 2 🔑 + 25 RP" },
  ];

  const CAREER_QUESTS = [
    { id: "q_bowls25", icon: "🥣", ar: "قدّم 25 طبق كشري", en: "Serve 25 Bowls", target: 25, cash: 100, keys: 1, rp: 10 },
    { id: "q_bowls100", icon: "👑", ar: "قدّم 100 طبق كشري", en: "Serve 100 Bowls", target: 100, cash: 300, keys: 2, rp: 30 },
    { id: "q_combo10", icon: "🔥", ar: "اوصل كومبو ×10", en: "Reach 10x Combo", target: 10, cash: 120, keys: 1, rp: 10 },
    { id: "q_legendary3", icon: "🎯", ar: "اعمل 3 ضربات أسطورية", en: "Land 3 Legendary Hits", target: 3, cash: 150, keys: 1, rp: 10 },
    { id: "q_recipes3", icon: "📜", ar: "افتح 3 وصفات سرية", en: "Unlock 3 Secret Recipes", target: 3, cash: 180, keys: 2, rp: 10 },
    { id: "q_shop2", icon: "🏢", ar: "طوّر المطعم لمستوى 2", en: "Upgrade Restaurant to Lv 2", target: 2, cash: 400, keys: 3, rp: 30 },
  ];

  const RANK_TIERS = [
    { min: 0, icon: "🥉", ar: "مبتدئ الشارع", en: "Street Rookie", color: "#cd7f32" },
    { min: 100, icon: "🥈", ar: "صبي شاطر", en: "Rising Helper", color: "#94a3b8" },
    { min: 250, icon: "🥇", ar: "أسطى كشري", en: "Osta Koshary", color: "#fbbf24" },
    { min: 500, icon: "🔥", ar: "معلم الحارة", en: "District Boss", color: "#f97316" },
    { min: 900, icon: "💎", ar: "أسطورة القاهرة", en: "Cairo Legend", color: "#38bdf8" },
    { min: 1500, icon: "👑", ar: "إمبراطور الكشري", en: "Koshary Emperor", color: "#a855f7" },
  ];

  const CHAOS_EFFECTS = [
    { id: "x15Cash", icon: "💰", ar: "💰 أرباح ×1.5 لمدة 20ث!", en: "💰 1.5× Cash for 20s!" },
    { id: "freezePatience", icon: "🧊", ar: "🧊 تجميد صبر الزباين 15ث!", en: "🧊 Patience Frozen 15s!" },
    { id: "speedRush", icon: "⚡", ar: "⚡ موجة سرعة + بقشيش ×2!", en: "⚡ Speed Wave + 2× Tips!" },
    { id: "freeTakleya", icon: "🧅", ar: "🧅 تقلية دهبية مجانية!", en: "🧅 Free Golden Takleya!" },
  ];

  const LIVE_COMMENTS_AR = [
    "أبو حميد: عاش يا أسطى 🔥🔥",
    "سارة: ريحة التقلية واصلة عندي 😍",
    "كريم: أسرع إيد في مصر ⚡",
    "نور: يا جدعان الطبق شكله تحفة 🥣",
    "ميدو: عايز طبق بالشطة نار 🌶️",
    "منى: استمر يا بطل مصر 👑",
  ];
  const LIVE_COMMENTS_EN = [
    "Ahmed: Let's go Osta!! 🔥🔥",
    "Sara: That Takleya looks crispy 😍",
    "Kareem: Fastest hands in Cairo ⚡",
    "Nour: Best Koshary stream ever 🥣",
    "Mido: Extra shatta please!! 🌶️",
    "Mona: Road to #1 Trending 👑",
  ];

  class SuperManager {
    constructor() {
      // 1. Legendary Timing Bar
      this.timing = { active: false, pos: 0, dir: 1, speed: 0.95, timer: 0, resultTimer: 0, resultText: "", resultColor: "#ffca3a" };
      this.legendaryReady = false;
      this.legendaryHits = 0;

      // 2. Osta Live Stream
      this.liveEnabled = true;
      this.viewers = 42;
      this.peakViewers = 42;
      this.comments = [];
      this.commentTimer = 3.5;
      this.liveChallenge = null; // { target, progress, timer, reward, text }
      this.liveChallengeCooldown = 16;

      // 3. Alley Cat (Basboosa)
      this.cat = { x: 88, y: 530, purrTimer: 0, buffTimer: 0, cooldown: 0 };

      // 4. Chaos Mode & Golden Rush
      this.specialMode = "none"; // "none" | "chaos" | "golden" | "versus"
      this.chaosTimer = 30;
      this.activeChaos = null; // { id, timer, text }
      this.goldenBest = this._loadGoldenBest();
      this.keys = this._loadKeys();
      this.rankRP = this._loadRankRP();
      const xpData = this._loadXP();
      this.xp = xpData.xp;
      this.level = xpData.level;
      this.friendRank = null; // { name, rp }
      this.claimedQuests = this._loadQuests();
      this.totalLegendary = 0;
      this.dailyLogin = this._loadDailyLogin();

      // 5. 1v1 Battle
      this.versus = {
        active: false,
        isP2P: false,
        opponentName: "المعلم أبو طارق 🤖",
        opponentCash: 0,
        opponentRate: 3.4,
        sabotageCharge: 0, // fills 0..5 on serves
        incomingSabotageText: "",
        incomingTimer: 0,
      };
    }

    _loadGoldenBest() {
      try {
        return parseInt(localStorage.getItem(GOLDEN_BEST_KEY) || "0", 10) || 0;
      } catch (_) {
        return 0;
      }
    }

    _saveGoldenBest(val) {
      try {
        localStorage.setItem(GOLDEN_BEST_KEY, String(Math.round(val)));
      } catch (_) {}
    }

    _loadKeys() {
      try {
        return parseInt(localStorage.getItem(KEYS_STORAGE_KEY) || "0", 10) || 0;
      } catch (_) {
        return 0;
      }
    }

    _saveKeys() {
      try {
        localStorage.setItem(KEYS_STORAGE_KEY, String(this.keys));
      } catch (_) {}
    }

    _loadRankRP() {
      try {
        return parseInt(localStorage.getItem(RANK_RP_KEY) || "0", 10) || 0;
      } catch (_) {
        return 0;
      }
    }

    _saveRankRP() {
      try {
        localStorage.setItem(RANK_RP_KEY, String(Math.max(0, Math.round(this.rankRP))));
      } catch (_) {}
    }

    addRankRP(delta) {
      this.rankRP = Math.max(0, Math.round((this.rankRP || 0) + delta));
      this._saveRankRP();
      return this.rankRP;
    }

    _loadXP() {
      try {
        const raw = localStorage.getItem(XP_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed === "object") {
          return {
            level: Math.max(1, Number(parsed.level) || 1),
            xp: Math.max(0, Number(parsed.xp) || 0),
          };
        }
      } catch (_) {}
      return { level: 1, xp: 0 };
    }

    _saveXP() {
      try {
        localStorage.setItem(XP_STORAGE_KEY, JSON.stringify({ level: this.level, xp: this.xp }));
      } catch (_) {}
    }

    serializeXP() {
      return { level: this.level || 1, xp: this.xp || 0 };
    }

    hydrateXP(data) {
      if (!data || typeof data !== "object") return;
      const inLvl = Math.max(1, Number(data.level) || 1);
      const inXp = Math.max(0, Number(data.xp) || 0);
      if (inLvl > this.level || (inLvl === this.level && inXp > this.xp)) {
        this.level = inLvl;
        this.xp = inXp;
        this._saveXP();
      }
    }

    getXpNeeded(lvl = this.level) {
      return 100 + Math.max(0, lvl - 1) * 60;
    }

    addXP(amount, game = null, particles = null, soundFX = null, isPortrait = false) {
      if (!amount || amount <= 0) return false;
      this.xp = Math.max(0, (this.xp || 0) + Math.round(amount));
      let leveledUp = false;
      while (this.xp >= this.getXpNeeded(this.level)) {
        this.xp -= this.getXpNeeded(this.level);
        this.level += 1;
        leveledUp = true;
        const cashReward = 50 * this.level;
        if (game) {
          game.wallet += cashReward;
          game.totalCash += cashReward;
        }
        if (this.level % 3 === 0) {
          this.awardKey(1);
        }
        if (soundFX && typeof soundFX.playUpgrade === "function") {
          soundFX.playUpgrade();
        }
        if (particles && typeof particles.addReaction === "function") {
          const isAr = (window.KosharyShop.I18n && window.KosharyShop.I18n.isRTL());
          particles.addReaction(
            isPortrait ? 270 : 512,
            isPortrait ? 170 : 130,
            isAr ? `⭐ ليفل أب! مستوى ${this.level} (+${cashReward} ج.م)` : `⭐ LEVEL UP! Lv.${this.level} (+${cashReward} EGP)`,
            "#fbbf24",
            1.3
          );
        }
      }
      this._saveXP();
      return leveledUp;
    }

    getRankInfo(rp = null) {
      const val = rp === null ? this.rankRP : rp;
      let tier = RANK_TIERS[0];
      for (const t of RANK_TIERS) {
        if (val >= t.min) tier = t;
      }
      return { ...tier, rp: val };
    }

    _loadDailyLogin() {
      try {
        const raw = localStorage.getItem(DAILY_LOGIN_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed === "object") {
          return { lastDate: parsed.lastDate || "", streak: Math.max(0, Number(parsed.streak) || 0) };
        }
      } catch (_) {}
      return { lastDate: "", streak: 0 };
    }

    _saveDailyLogin() {
      try {
        localStorage.setItem(DAILY_LOGIN_KEY, JSON.stringify(this.dailyLogin));
      } catch (_) {}
    }

    serializeDailyLogin() {
      return {
        lastDate: (this.dailyLogin && this.dailyLogin.lastDate) || "",
        streak: Math.max(0, Number(this.dailyLogin && this.dailyLogin.streak) || 0),
      };
    }

    hydrateDailyLogin(data) {
      if (!data || typeof data !== "object") return;
      const incomingStreak = Math.max(0, Number(data.streak) || 0);
      const incomingDate = typeof data.lastDate === "string" ? data.lastDate : "";
      const curStreak = Math.max(0, Number(this.dailyLogin && this.dailyLogin.streak) || 0);
      const curDate = (this.dailyLogin && this.dailyLogin.lastDate) || "";
      if (incomingStreak > curStreak || (incomingStreak === curStreak && incomingDate > curDate)) {
        this.dailyLogin = { lastDate: incomingDate, streak: incomingStreak };
        this._saveDailyLogin();
      }
    }

    _todayKey() {
      const d = new Date();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${d.getFullYear()}-${m}-${day}`;
    }

    canClaimDailyLogin() {
      return this.dailyLogin.lastDate !== this._todayKey();
    }

    getNextDailyLoginDay() {
      const s = this.dailyLogin.streak || 0;
      return (s % 7) + 1;
    }

    claimDailyLogin(game) {
      if (!this.canClaimDailyLogin()) return null;
      const today = this._todayKey();
      const nextStreak = (this.dailyLogin.streak || 0) + 1;
      const reward = DAILY_LOGIN_REWARDS[(nextStreak - 1) % 7];
      this.dailyLogin = { lastDate: today, streak: nextStreak };
      this._saveDailyLogin();
      if (reward.cash) {
        game.wallet += reward.cash;
        game.totalCash += reward.cash;
      }
      if (reward.keys) this.awardKey(reward.keys);
      if (reward.rp) this.addRankRP(reward.rp);
      return { streak: nextStreak, reward };
    }

    _loadQuests() {
      try {
        const raw = localStorage.getItem(QUESTS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }

    _saveQuests() {
      try {
        localStorage.setItem(QUESTS_KEY, JSON.stringify(this.claimedQuests));
      } catch (_) {}
    }

    getQuestProgress(qId, game, features, expansion) {
      if (qId === "q_bowls25" || qId === "q_bowls100") return (features && features.stats && features.stats.totalBowls) || 0;
      if (qId === "q_combo10") return Math.max((features && features.stats && features.stats.bestCombo) || 0, (game && game.combo) || 0);
      if (qId === "q_legendary3") return Math.max(this.totalLegendary || 0, this.legendaryHits || 0);
      if (qId === "q_recipes3") return (expansion && expansion.unlockedRecipes && expansion.unlockedRecipes.length) || 0;
      if (qId === "q_shop2") return (game && game.upgrades && game.upgrades.restaurantSize) || 0;
      return 0;
    }

    claimQuest(qId, game, features, expansion) {
      const q = CAREER_QUESTS.find((x) => x.id === qId);
      if (!q || this.claimedQuests.includes(qId)) return null;
      const prog = this.getQuestProgress(qId, game, features, expansion);
      if (prog < q.target) return null;
      this.claimedQuests.push(qId);
      this._saveQuests();
      game.wallet += q.cash;
      game.totalCash += q.cash;
      this.awardKey(q.keys);
      this.addRankRP(q.rp);
      return q;
    }

    awardKey(amount = 1) {
      this.keys += amount;
      this._saveKeys();
      return this.keys;
    }

    openKeyChest(game, features, expansion, isArabic) {
      if (this.keys < 3) return null;
      this.keys -= 3;
      this._saveKeys();

      const roll = Math.random();
      if (roll < 0.35) {
        game.wallet += 200;
        game.totalCash += 200;
        return isArabic ? "💰 صندوق أسطوري: كسبت +200 ج.م كاش!" : "💰 Mystery Chest: Won +200 EGP!";
      }
      if (roll < 0.68 && features && Array.isArray(features.ownedSkins)) {
        const locked = ["ramadan", "neon"].filter((s) => !features.ownedSkins.includes(s));
        if (locked.length > 0) {
          const picked = locked[Math.floor(Math.random() * locked.length)];
          features.ownedSkins.push(picked);
          features.activeSkin = picked;
          game.wallet += 100;
          return isArabic
            ? `🎨 مبروك! فتحت سكين "${picked}" + 100 ج.م!`
            : `🎨 Unlocked "${picked}" skin + 100 EGP!`;
        }
      }
      if (roll < 0.9 && expansion && window.KosharyShop.Expansion) {
        const lockedRecs = window.KosharyShop.Expansion.SECRET_RECIPES.filter(
          (r) => !expansion.unlockedRecipes.includes(r.id)
        );
        if (lockedRecs.length > 0) {
          const rec = lockedRecs[Math.floor(Math.random() * lockedRecs.length)];
          expansion.unlockedRecipes.push(rec.id);
          expansion._saveRecipes();
          game.wallet += 80;
          return isArabic
            ? `📜 فتحت وصفة سرية: ${rec.nameAr} + 80 ج.م!`
            : `📜 Unlocked Recipe: ${rec.nameEn} + 80 EGP!`;
        }
      }
      game.wallet += 150;
      game.totalCash += 150;
      return isArabic ? "🔥 جائزة الصندوق: +150 ج.م!" : "🔥 Chest Reward: +150 EGP!";
    }

    resetForShift(specialMode = "none", opponentName = null, isP2P = false) {
      this.specialMode = specialMode || "none";
      this.timing.active = false;
      this.timing.resultTimer = 0;
      this.legendaryReady = false;
      this.legendaryHits = 0;

      this.viewers = 35 + Math.floor(Math.random() * 25);
      this.peakViewers = this.viewers;
      this.comments = [];
      this.commentTimer = 2.5;
      this.liveChallenge = null;
      this.liveChallengeCooldown = 14;

      this.cat.purrTimer = 0;
      this.cat.buffTimer = 0;
      this.cat.cooldown = 0;

      this.chaosTimer = 28;
      this.activeChaos = null;

      this.versus.active = this.specialMode === "versus";
      this.versus.isP2P = Boolean(isP2P && this.versus.active);
      this.versus.opponentName = opponentName || "المعلم أبو طارق 🤖";
      this.versus.opponentCash = 0;
      this.versus.sabotageCharge = 0;
      this.versus.incomingSabotageText = "";
      this.versus.incomingTimer = 0;
    }

    triggerTimingBar(isArabic = true) {
      if (this.timing.active) {
        return this.resolveTimingBar(isArabic);
      }
      this.timing.active = true;
      this.timing.pos = 0.05;
      this.timing.dir = 1;
      this.timing.timer = 8.0;
      return null;
    }

    tryHitTimingBar(x, y, isPortrait, isArabic = true) {
      if (!this.timing.active) return null;
      const bw = 280;
      const bh = 36;
      const bx = (isPortrait ? 270 : 512) - bw / 2;
      const by = (isPortrait ? 210 : 240) - 8;
      if (x >= bx - 16 && x <= bx + bw + 16 && y >= by - 16 && y <= by + bh + 16) {
        return this.resolveTimingBar(isArabic);
      }
      return null;
    }

    resolveTimingBar(isArabic = true) {
      if (!this.timing.active) return null;
      this.timing.active = false;
      const p = this.timing.pos;
      if (p >= 0.38 && p <= 0.62) {
        this.legendaryReady = true;
        this.legendaryHits += 1;
        this.totalLegendary = (this.totalLegendary || 0) + 1;
        this.timing.resultText = isArabic ? "🔥 ضربة أسطورية! (×1.85 أرباح)" : "🔥 Legendary Hit! (1.85× Cash)";
        this.timing.resultColor = "#ffca3a";
        this.timing.resultTimer = 1.6;
        this.viewers += 120;
        return "legendary";
      }
      if (p >= 0.22 && p <= 0.78) {
        this.timing.resultText = isArabic ? "✨ توقيت حلو! (+20%)" : "✨ Nice Timing! (+20%)";
        this.timing.resultColor = "#38d399";
        this.timing.resultTimer = 1.2;
        this.viewers += 35;
        return "good";
      }
      this.timing.resultText = isArabic ? "😅 راحت عليك!" : "😅 Missed!";
      this.timing.resultColor = "#ff9f1c";
      this.timing.resultTimer = 1.0;
      return "miss";
    }

    tryPetCat(x, y, isPortrait, portraitCounterY) {
      const cx = isPortrait ? 64 : 88;
      const cy = isPortrait ? (portraitCounterY || 500) + 52 : 532;
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= 42 * 42) {
        if (this.cat.cooldown > 0) return false;
        this.cat.purrTimer = 2.0;
        this.cat.buffTimer = 22;
        this.cat.cooldown = 25;
        return true;
      }
      return false;
    }

    onServe(isArabic, game, particles, soundFX) {
      // Live viewers boost
      this.viewers += 25 + Math.min(150, (game.combo || 0) * 12);
      if (this.viewers > this.peakViewers) this.peakViewers = this.viewers;

      // Key Chests: every 5-combo streak grants +1 Key!
      if ((game.combo || 0) > 0 && game.combo % 5 === 0) {
        this.awardKey(1);
        if (particles) {
          particles.addReaction(
            512,
            180,
            isArabic ? `🔑 مفتاح جديد! (${this.keys}/3)` : `🔑 +1 Key! (${this.keys}/3)`,
            "#fbbf24",
            1.08
          );
        }
      }

      // Live Challenge progress
      if (this.liveChallenge) {
        this.liveChallenge.progress += 1;
        if (this.liveChallenge.progress >= this.liveChallenge.target) {
          const rew = this.liveChallenge.reward;
          game.wallet += rew;
          game.dayCash += rew;
          this.viewers += 400;
          if (this.viewers > this.peakViewers) this.peakViewers = this.viewers;
          if (particles) {
            particles.addReaction(
              512,
              150,
              isArabic ? `🦁 تحدي اللايف نجح! +${rew} ج.م` : `🦁 Live Challenge Won! +${rew} EGP`,
              "#fbbf24",
              1.18
            );
          }
          if (soundFX) soundFX.playUpgrade();
          this.liveChallenge = null;
        }
      }

      // 1v1 Sabotage charge
      if (this.versus.active) {
        this.versus.sabotageCharge = Math.min(5, this.versus.sabotageCharge + 1);
      }
    }

    addComment(text) {
      this.comments.unshift({ text, timer: 5.5 });
      if (this.comments.length > 3) this.comments.length = 3;
    }

    update(dt, game, customers, counter, expansion, isArabic, soundFX, particles) {
      // Timing bar oscillation
      if (this.timing.active) {
        this.timing.timer -= dt;
        if (this.timing.timer <= 0) {
          this.timing.active = false;
        }
        this.timing.pos += this.timing.dir * this.timing.speed * dt;
        if (this.timing.pos >= 1) {
          this.timing.pos = 1;
          this.timing.dir = -1;
        } else if (this.timing.pos <= 0) {
          this.timing.pos = 0;
          this.timing.dir = 1;
        }
      }
      if (this.timing.resultTimer > 0) this.timing.resultTimer = Math.max(0, this.timing.resultTimer - dt);

      // Cat timers
      if (this.cat.purrTimer > 0) this.cat.purrTimer = Math.max(0, this.cat.purrTimer - dt);
      if (this.cat.buffTimer > 0) this.cat.buffTimer = Math.max(0, this.cat.buffTimer - dt);
      if (this.cat.cooldown > 0) this.cat.cooldown = Math.max(0, this.cat.cooldown - dt);

      // Live comments & challenges
      if (this.liveEnabled) {
        this.commentTimer -= dt;
        if (this.commentTimer <= 0) {
          this.commentTimer = 4.0 + Math.random() * 3.5;
          const pool = isArabic ? LIVE_COMMENTS_AR : LIVE_COMMENTS_EN;
          this.addComment(pool[Math.floor(Math.random() * pool.length)]);
        }
        for (let i = this.comments.length - 1; i >= 0; i--) {
          this.comments[i].timer -= dt;
          if (this.comments[i].timer <= 0) this.comments.splice(i, 1);
        }

        if (this.liveChallenge) {
          this.liveChallenge.timer -= dt;
          if (this.liveChallenge.timer <= 0) {
            this.liveChallenge = null;
          }
        } else {
          this.liveChallengeCooldown -= dt;
          if (this.liveChallengeCooldown <= 0) {
            this.liveChallengeCooldown = 28 + Math.random() * 14;
            const target = 3;
            const reward = 65;
            this.liveChallenge = {
              target,
              progress: 0,
              timer: 24,
              reward,
              text: isArabic
                ? `🦁 تحدي اللايف: قدّم ${target} أطباق في 24ث (+${reward} ج.م)`
                : `🦁 Live Challenge: Serve ${target} bowls in 24s (+${reward} EGP)`,
            };
          }
        }
      }

      // Chaos Wheel Mode
      if (this.specialMode === "chaos") {
        if (this.activeChaos) {
          this.activeChaos.timer -= dt;
          if (this.activeChaos.id === "freezePatience" && customers) {
            for (const c of customers.slots) {
              if (c && c.mood === "waiting") c.patience = Math.min(c.maxPatience, c.patience + dt * 0.9);
            }
          }
          if (this.activeChaos.timer <= 0) this.activeChaos = null;
        }
        this.chaosTimer -= dt;
        if (this.chaosTimer <= 0) {
          this.chaosTimer = 32;
          const pick = CHAOS_EFFECTS[Math.floor(Math.random() * CHAOS_EFFECTS.length)];
          this.activeChaos = { id: pick.id, timer: 18, text: isArabic ? pick.ar : pick.en };
          if (pick.id === "freeTakleya" && counter) {
            counter.hasGoldenTakleya = true;
          }
          if (soundFX) soundFX.playUpgrade();
          if (particles) particles.addReaction(512, 130, `🎲 ${this.activeChaos.text}`, "#a855f7", 1.15);
        }
      }

      // 1v1 AI Opponent simulation (when not using live P2P opponent)
      if (this.versus.active) {
        if (!this.versus.isP2P) {
          this.versus.opponentCash += this.versus.opponentRate * dt;
        }
        if (this.versus.incomingTimer > 0) this.versus.incomingTimer = Math.max(0, this.versus.incomingTimer - dt);
      }
    }

    getEarnedMultiplier() {
      let mult = 1.0;
      if (this.legendaryReady) {
        mult *= 1.85;
      }
      if (this.cat.buffTimer > 0) mult *= 1.12;
      if (this.activeChaos && this.activeChaos.id === "x15Cash") mult *= 1.5;
      if (this.specialMode === "golden") mult *= 1.4;
      return mult;
    }

    consumeLegendary() {
      const was = this.legendaryReady;
      this.legendaryReady = false;
      return was;
    }

    draw(ctx, game, isPortrait, portraitCounterY, isArabic) {
      // 1. Draw Basboosa the Alley Cat
      const cx = isPortrait ? 64 : 88;
      const cy = isPortrait ? (portraitCounterY || 500) + 52 : 532;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = this.cat.buffTimer > 0 ? "#fbbf24" : "#f59e0b";
      ctx.strokeStyle = "#1a110d";
      ctx.lineWidth = 2.5;
      // Cat body & ears
      ctx.beginPath();
      ctx.ellipse(0, 8, 16, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -6, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Ears
      ctx.beginPath();
      ctx.moveTo(-9, -13); ctx.lineTo(-11, -22); ctx.lineTo(-3, -15);
      ctx.moveTo(9, -13); ctx.lineTo(11, -22); ctx.lineTo(3, -15);
      ctx.fill();
      ctx.stroke();
      // Eyes
      ctx.fillStyle = "#1a110d";
      ctx.beginPath();
      ctx.arc(-4, -7, 1.8, 0, Math.PI * 2);
      ctx.arc(4, -7, 1.8, 0, Math.PI * 2);
      ctx.fill();
      // Label
      ctx.font = "900 10px Cairo, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.fillText(
        this.cat.buffTimer > 0 ? "😻 +12%" : this.cat.cooldown > 0 ? "🐈 ..." : (isArabic ? "🐈 بسبوسة" : "🐈 Basboosa"),
        0,
        28
      );
      ctx.restore();

      // 2. Draw Legendary Timing Bar (when active)
      if (this.timing.active) {
        const bw = 260;
        const bh = 22;
        const bx = (isPortrait ? 270 : 512) - bw / 2;
        const by = isPortrait ? 210 : 240;
        ctx.save();
        ctx.fillStyle = "#1a110d";
        ctx.beginPath();
        ctx.roundRect(bx - 4, by - 4, bw + 8, bh + 8, 12);
        ctx.fill();
        // Track
        ctx.fillStyle = "#334155";
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 8);
        ctx.fill();
        // Good zone (22%..78%)
        ctx.fillStyle = "#10b981";
        ctx.fillRect(bx + bw * 0.22, by, bw * 0.56, bh);
        // Gold sweet spot (38%..62%)
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(bx + bw * 0.38, by, bw * 0.24, bh);
        // Moving needle
        const nx = bx + bw * this.timing.pos;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(nx - 3, by - 3, 6, bh + 6);
        ctx.restore();
      } else if (this.timing.resultTimer > 0) {
        ctx.save();
        ctx.font = "900 15px Cairo, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = this.timing.resultColor;
        ctx.fillText(this.timing.resultText, isPortrait ? 270 : 512, isPortrait ? 225 : 252);
        ctx.restore();
      }

      // 3. Chaos / Versus / Live HUD overlays on canvas
      if (this.activeChaos) {
        ctx.save();
        ctx.fillStyle = "rgba(168, 85, 247, 0.92)";
        ctx.beginPath();
        ctx.roundRect((isPortrait ? 270 : 512) - 150, 12, 300, 26, 13);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "900 12px Cairo, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${this.activeChaos.text} (${Math.ceil(this.activeChaos.timer)}s)`, isPortrait ? 270 : 512, 29);
        ctx.restore();
      }

      if (this.versus.active) {
        const vx = isPortrait ? 270 : 512;
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.beginPath();
        ctx.roundRect(vx - 170, 12, 340, 28, 12);
        ctx.fill();
        ctx.fillStyle = "#ffca3a";
        ctx.font = "900 12px Cairo, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
          `⚔️ ${isArabic ? "أنت" : "You"}: ${Math.round(game.dayCash)} ${isArabic ? "ج.م" : "EGP"}  |  ${this.versus.opponentName}: ${Math.round(this.versus.opponentCash)} ${isArabic ? "ج.م" : "EGP"}`,
          vx,
          30
        );
        ctx.restore();
      }
    }
  }

  return { SuperManager, CAREER_QUESTS, DAILY_LOGIN_REWARDS };
})();
