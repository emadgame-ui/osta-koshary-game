/**
 * features.js
 * Extra polish systems for Osta Koshary!:
 *  - Daily Missions & instant cash rewards
 *  - Weather System (sunny / rain with animated drops & +20% hot bonus / lanternNight)
 *  - Cosmetic Cart Skins (classic / ramadan / neon)
 *  - Lightweight non-blocking Quick Change bonus tip
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.ShopFeatures = class ShopFeatures {
  constructor() {
    this.weather = "sunny"; // "sunny" | "rain" | "lanternNight"
    this.raindrops = [];
    for (let i = 0; i < 42; i++) {
      this.raindrops.push({
        x: Math.random() * 1024,
        y: Math.random() * 600,
        len: 10 + Math.random() * 12,
        speed: 360 + Math.random() * 180,
      });
    }

    this.ownedSkins = ["classic", "christmas"];
    this.activeSkin = "classic";
    this.snowflakes = [];
    for (let i = 0; i < 48; i++) {
      this.snowflakes.push({
        x: Math.random() * 1024,
        y: Math.random() * 600,
        r: 2 + Math.random() * 3.2,
        speed: 45 + Math.random() * 55,
        drift: Math.random() * Math.PI * 2,
      });
    }
    this.missions = []; // [{ id, progress, target, reward, icon, claimed }]
    this.quickChange = null; // { paid, change, bonus, timer }
    this.deliveryOrder = null; // { total, done, timer, maxTimer, reward }
    this.deliveryCooldown = 22;
    this.appNotification = null; // { title, body, timer, maxTimer }
    this.dailySpecial = "salsa";
    this.cartName = "";
    this.catCameo = { active: false, x: 92, y: 288, timer: 0, cooldown: 20 };
    this.teaBoyCameo = { active: false, x: 932, y: 288, timer: 0, cooldown: 28 };
    this.newsIndex = 0;
    this.newsTimer = 14;
    this.achievements = { unlocked: [], progress: {} };
    this.stats = { bestCombo: 0, totalBowls: 0, bestDayCash: 0, noMistakeStreak: 0 };
  }

  resetForDay(day = 1) {
    const types = window.KosharyShop.CONFIG.WEATHER_TYPES || ["sunny", "rain", "lanternNight"];
    this.weather = types[(Math.max(1, day) - 1) % types.length];
    this.quickChange = null;
    this.deliveryOrder = null;
    this.deliveryCooldown = day === 1 ? 30 : 18;
    this.catCameo = { active: false, x: 92, y: 288, timer: 0, cooldown: 18 };
    this.teaBoyCameo = { active: false, x: 932, y: 288, timer: 0, cooldown: 26 };
    const specialPool = ["salsa", "shatta", "takleya", "tagen", "pepsi", "hommos"];
    this.dailySpecial = specialPool[(Math.max(1, day) - 1) % specialPool.length];

    const pool = (window.KosharyShop.CONFIG.DAILY_MISSIONS || []).slice();
    // Pick 3 missions deterministically rotated by day
    this.missions = [];
    for (let i = 0; i < Math.min(3, pool.length); i++) {
      const m = pool[(day - 1 + i) % pool.length];
      this.missions.push({
        id: m.id,
        progress: 0,
        target: m.target,
        reward: m.reward,
        icon: m.icon,
        claimed: false,
      });
    }
  }

  getWeatherBonusMult() {
    return this.weather === "rain" ? 1.2 : 1.0;
  }

  getStripeColors(fallbackTier = 1) {
    const skins = window.KosharyShop.CONFIG.SKINS || [];
    const found = skins.find((s) => s.id === this.activeSkin);
    if (found && this.activeSkin !== "classic") return found.stripes;
    if (fallbackTier >= 3) return ["#ffca3a", "#9b2226", "#1d2d50", "#fff6e5"];
    if (fallbackTier === 2) return ["#1b9aaa", "#ffca3a", "#fff6e5", "#ff595e"];
    return found ? found.stripes : ["#d9362b", "#ffca3a", "#1b9aaa", "#fff6e5"];
  }

  buyOrEquipSkin(skinId, game, soundFX) {
    const skins = window.KosharyShop.CONFIG.SKINS || [];
    const skin = skins.find((s) => s.id === skinId);
    if (!skin) return false;

    if (this.ownedSkins.includes(skinId)) {
      this.activeSkin = skinId;
      if (soundFX && typeof soundFX.playBowlPlace === "function") soundFX.playBowlPlace();
      return true;
    }

    if (game.wallet < skin.cost) return false;
    game.wallet -= skin.cost;
    game.daySpent = (game.daySpent || 0) + skin.cost;
    this.ownedSkins.push(skinId);
    this.activeSkin = skinId;
    if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
    return true;
  }

  recordMission(missionId, amount, game, soundFX, particles, isPortrait = false) {
    const I18n = window.KosharyShop.I18n;
    let earned = 0;
    for (const m of this.missions) {
      if (m.id !== missionId || m.claimed) continue;
      m.progress = Math.min(m.target, m.progress + amount);
      if (m.progress >= m.target) {
        m.claimed = true;
        game.wallet += m.reward;
        game.totalCash += m.reward;
        game.dayCash += m.reward;
        earned += m.reward;
        if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
        if (particles && typeof particles.addReaction === "function") {
          const cx = isPortrait ? 270 : 512;
          const cy = isPortrait ? 210 : 165;
          particles.addReaction(cx, cy, I18n.t("missions.rewardToast", { reward: m.reward }), "#ffca3a", 1.15);
        }
      }
    }
    return earned;
  }

  maybeTriggerQuickChange(orderTotal) {
    if (this.quickChange || Math.random() > 0.35) return null;
    const paid = orderTotal >= 55 ? 100 : 50;
    if (paid <= orderTotal) return null;
    this.quickChange = {
      paid,
      change: paid - orderTotal,
      bonus: 15,
      timer: 7.5,
    };
    return this.quickChange;
  }

  claimQuickChange(game, soundFX, particles, isPortrait = false) {
    if (!this.quickChange) return false;
    const bonus = this.quickChange.bonus;
    this.quickChange = null;
    game.wallet += bonus;
    game.totalCash += bonus;
    game.dayCash += bonus;
    if (soundFX && typeof soundFX.playCheckout === "function") soundFX.playCheckout();
    if (particles && typeof particles.addReaction === "function") {
      const cx = isPortrait ? 270 : 512;
      const cy = isPortrait ? 215 : 175;
      particles.addReaction(
        cx,
        cy,
        window.KosharyShop.I18n.t("quickChange.done", { bonus }),
        "#38d399",
        1.1
      );
    }
    return true;
  }

  recordAchievement(id, amountOrValue, isAbsolute, game, soundFX, particles, isPortrait = false) {
    const list = window.KosharyShop.CONFIG.ACHIEVEMENTS || [];
    const def = list.find((a) => a.id === id);
    if (!def || this.achievements.unlocked.includes(id)) return false;

    const prev = this.achievements.progress[id] || 0;
    const next = isAbsolute ? Math.max(prev, amountOrValue) : prev + amountOrValue;
    this.achievements.progress[id] = Math.min(def.target, next);

    if (this.achievements.progress[id] >= def.target) {
      this.achievements.unlocked.push(id);
      if (game) {
        game.wallet += def.reward;
        game.totalCash += def.reward;
        game.dayCash += def.reward;
      }
      if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
      if (particles && typeof particles.addReaction === "function") {
        const I18n = window.KosharyShop.I18n;
        const cx = isPortrait ? 270 : 512;
        const cy = isPortrait ? 190 : 145;
        particles.addReaction(
          cx,
          cy,
          I18n.t("achievements.unlockedToast", {
            name: I18n.t(`achievements.${id}.name`),
            reward: def.reward,
          }),
          "#ffca3a",
          1.18
        );
      }
      return true;
    }
    return false;
  }

  serveDeliveryBowl(game, soundFX, particles, isPortrait = false) {
    if (!this.deliveryOrder) return false;
    this.deliveryOrder.done += 1;
    if (soundFX && typeof soundFX.playCheckout === "function") soundFX.playCheckout();
    if (this.deliveryOrder.done >= this.deliveryOrder.total) {
      const bonus = this.deliveryOrder.reward;
      this.deliveryOrder = null;
      this.deliveryCooldown = 26;
      if (game) {
        game.wallet += bonus;
        game.totalCash += bonus;
        game.dayCash += bonus;
      }
      if (soundFX && typeof soundFX.playCashRegister === "function") soundFX.playCashRegister();
      if (particles && typeof particles.addReaction === "function") {
        const cx = isPortrait ? 270 : 512;
        const cy = isPortrait ? 210 : 165;
        particles.addReaction(
          cx,
          cy,
          window.KosharyShop.I18n.t("delivery.completed", { bonus }),
          "#38d399",
          1.15
        );
      }
      this.recordAchievement("deliveryPro", 1, false, game, soundFX, particles, isPortrait);
      return true;
    }
    return true;
  }

  update(dt, game = null, soundFX = null, particles = null, isPortrait = false) {
    if (this.quickChange) {
      this.quickChange.timer -= dt;
      if (this.quickChange.timer <= 0) this.quickChange = null;
    }

    this.newsTimer -= dt;
    if (this.newsTimer <= 0) {
      this.newsTimer = 14;
      this.newsIndex = (this.newsIndex + 1) % 5;
    }

    // Periodic Delivery Rider bulk order
    if (game && game.mode === "playing") {
      if (this.appNotification) {
        this.appNotification.timer -= dt;
        if (this.appNotification.timer <= 0) {
          this.appNotification = null;
        }
      }
      if (this.deliveryOrder) {
        this.deliveryOrder.timer -= dt;
        if (this.deliveryOrder.timer <= 0) {
          this.deliveryOrder = null;
          this.deliveryCooldown = (game.upgrades && (game.upgrades.foodApp || 0) > 0) ? 16 : 26;
          if (particles) {
            const cx = isPortrait ? 270 : 512;
            const cy = isPortrait ? 210 : 165;
            particles.addReaction(cx, cy, window.KosharyShop.I18n.t("delivery.missed"), "#ff595e", 1.0);
          }
        }
      } else {
        this.deliveryCooldown -= dt;
        if (this.deliveryCooldown <= 0) {
          const riderLv = (game.upgrades && game.upgrades.deliveryRider) || 0;
          const appLv = (game.upgrades && game.upgrades.foodApp) || 0;
          const vanLv = (game.upgrades && game.upgrades.cateringVan) || 0;
          const expressLv = (game.upgrades && game.upgrades.autoCashierServe) || 0;
          const isCatering = (game.day || 1) >= 3 && Math.random() < 0.25;
          const totalBowls = isCatering ? 5 : riderLv >= 2 ? 3 : 2;
          const maxTimer = (isCatering ? 68 : riderLv >= 1 ? 42 : 35) + (expressLv > 0 ? 10 : 0);
          const baseReward = (isCatering ? 300 : totalBowls * 25 + riderLv * 18) + (expressLv > 0 ? 20 : 0);
          const qMult = (game.upgrades && (game.upgrades.quantumKitchen || 0) > 0) ? 1.0 : 0;
          const reward = Math.round(baseReward * (1 + appLv * 0.4 + vanLv * 0.65 + qMult));
          const I18n = window.KosharyShop.I18n;
          const senders = I18n.t("delivery.senders");
          const customerName = Array.isArray(senders)
            ? senders[Math.floor(Math.random() * senders.length)]
            : "Karim";
          const order = ["rice", "pasta", "salsa"];
          const extras = ["hommos", "daa", "shatta", "takleya", "pepsi"].sort(() => Math.random() - 0.5);
          for (let k = 0; k < 2; k++) order.push(extras[k]);
          const itemsText = order.map((id) => I18n.t(`ingredients.${id}.short`)).join(" + ");

          this.deliveryOrder = {
            total: totalBowls,
            done: 0,
            timer: maxTimer,
            maxTimer,
            reward,
            isCatering,
            customerName,
            order,
            itemsText,
          };
          this.appNotification = {
            title: appLv > 0 ? I18n.t("delivery.appNotifTitle") : I18n.t("delivery.msgTitle", { name: customerName }),
            body: I18n.t("delivery.msgBody", { total: totalBowls, items: itemsText, reward }),
            timer: 6.0,
            maxTimer: 6.0,
          };
          if (soundFX && typeof soundFX.playImpatientBell === "function") soundFX.playImpatientBell();
        }
      }

      // Street Cat Cameo
      if (this.catCameo.active) {
        this.catCameo.timer -= dt;
        if (this.catCameo.timer <= 0) {
          this.catCameo.active = false;
          this.catCameo.cooldown = 26;
        }
      } else {
        this.catCameo.cooldown -= dt;
        if (this.catCameo.cooldown <= 0) {
          this.catCameo.active = true;
          this.catCameo.timer = 11;
          this.catCameo.x = isPortrait ? 68 : 92;
          this.catCameo.y = isPortrait ? 286 : 284;
        }
      }

      // Tea Boy Cameo
      if (this.teaBoyCameo.active) {
        this.teaBoyCameo.timer -= dt;
        if (this.teaBoyCameo.timer <= 0) {
          this.teaBoyCameo.active = false;
          this.teaBoyCameo.cooldown = 30;
        }
      } else {
        this.teaBoyCameo.cooldown -= dt;
        if (this.teaBoyCameo.cooldown <= 0) {
          this.teaBoyCameo.active = true;
          this.teaBoyCameo.timer = 12;
          this.teaBoyCameo.x = isPortrait ? 472 : 932;
          this.teaBoyCameo.y = isPortrait ? 286 : 284;
        }
      }
    }

    if (this.activeSkin === "christmas") {
      for (const s of this.snowflakes) {
        s.y += s.speed * dt;
        s.drift += dt * 1.4;
        s.x += Math.sin(s.drift) * 18 * dt;
        if (s.y > 620) {
          s.y = -12;
          s.x = Math.random() * 1024;
        }
      }
    }

    if (this.weather === "rain") {
      for (const r of this.raindrops) {
        r.y += r.speed * dt;
        r.x -= r.speed * 0.18 * dt;
        if (r.y > 620) {
          r.y = -20;
          r.x = Math.random() * 1120;
        }
      }
    }
  }

  hitTestCameos(x, y) {
    if (this.catCameo.active) {
      if ((x - this.catCameo.x) ** 2 + (y - this.catCameo.y) ** 2 <= 32 * 32) {
        return "cat";
      }
    }
    if (this.teaBoyCameo.active) {
      if ((x - this.teaBoyCameo.x) ** 2 + (y - this.teaBoyCameo.y) ** 2 <= 34 * 34) {
        return "teaBoy";
      }
    }
    return null;
  }

  drawCameos(ctx) {
    const I18n = window.KosharyShop.I18n;
    if (this.appNotification && this.appNotification.timer > 0) {
      const n = this.appNotification;
      const alpha = Math.min(1, n.timer * 1.6);
      const nw = 280;
      const nh = 52;
      const nx = ctx.canvas && ctx.canvas.width < 700 ? 130 : 372;
      const ny = 68;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = "#38d399";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(nx, ny, nw, nh, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38d399";
      ctx.font = I18n.getFont(900, 12);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(n.title, nx + nw / 2, ny + 16);
      ctx.fillStyle = "#fef08a";
      ctx.font = I18n.getFont(800, 11);
      ctx.fillText(n.body, nx + nw / 2, ny + 35);
      // Timer bar at bottom
      const frac = Math.max(0, Math.min(1, n.timer / (n.maxTimer || 5)));
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(nx + 10, ny + nh - 4, (nw - 20) * frac, 2.5);
      ctx.restore();
    }
    if (this.catCameo.active) {
      ctx.save();
      ctx.translate(this.catCameo.x, this.catCameo.y);
      ctx.font = '900 28px sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🐈", 0, 0);
      ctx.restore();
    }
    if (this.teaBoyCameo.active) {
      ctx.save();
      ctx.translate(this.teaBoyCameo.x, this.teaBoyCameo.y);
      ctx.fillStyle = "rgba(26, 17, 13, 0.88)";
      ctx.strokeStyle = "#ffca3a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-52, -16, 104, 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffca3a";
      ctx.font = I18n.getFont(900, 10.5);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(I18n.t("gameplayPlus.teaBoyOffer"), 0, -1);
      ctx.restore();
    }
  }

  spinLuckyWheel(game, counter, soundFX) {
    const I18n = window.KosharyShop.I18n;
    const roll = Math.floor(Math.random() * 4);
    if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
    if (roll === 0) {
      game.wallet += 75;
      game.totalCash += 75;
      return I18n.t("gameplayPlus.wheelCash");
    }
    if (roll === 1) {
      game.charityBlessingNextDay = true;
      return I18n.t("gameplayPlus.wheelBlessing");
    }
    if (roll === 2) {
      for (const ing of window.KosharyShop.CONFIG.INGREDIENTS || []) {
        counter.restockItemToFull(ing.id);
      }
      return I18n.t("gameplayPlus.wheelRestock");
    }
    game.rating = Math.min(5.0, Number((game.rating + 0.3).toFixed(2)));
    return I18n.t("gameplayPlus.wheelRating");
  }

  drawWeather(ctx, bounds, time = 0) {
    if (this.activeSkin === "christmas") {
      // Soft falling snowflakes
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      for (const s of this.snowflakes) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twinkling Christmas string lights along the awning
      const colors = ["#ff3b30", "#34c759", "#ffcc00", "#5ac8fa"];
      const startX = bounds ? bounds.left + 32 : 32;
      const endX = bounds ? bounds.right - 32 : 992;
      const topY = (bounds ? bounds.top : 0) + 34;
      ctx.strokeStyle = "#14532d";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(startX, topY);
      ctx.lineTo(endX, topY);
      ctx.stroke();

      let idx = 0;
      for (let x = startX + 20; x < endX; x += 56) {
        const c = colors[idx % colors.length];
        const pulse = 0.65 + 0.35 * Math.sin(time * 4.5 + idx * 0.9);
        const by = topY + 6 + Math.sin(idx * 0.7) * 2;
        const glow = ctx.createRadialGradient(x, by, 1, x, by, 18);
        glow.addColorStop(0, c);
        glow.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = pulse * 0.65;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, by, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = c;
        ctx.strokeStyle = "#1a110d";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(x, by, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        idx++;
      }
      ctx.restore();
    }

    if (this.weather === "rain") {
      ctx.save();
      ctx.strokeStyle = "rgba(180, 224, 255, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const r of this.raindrops) {
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.2, r.y + r.len);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (this.weather === "lanternNight" || this.activeSkin === "ramadan") {
      // Glowing hanging lanterns under the awning
      const baseW = bounds ? bounds.right - bounds.left : 1024;
      const startX = bounds ? bounds.left + 80 : 80;
      const step = Math.max(150, Math.floor(baseW / 6));
      ctx.save();
      for (let x = startX; x < (bounds ? bounds.right - 40 : 980); x += step) {
        const sway = Math.sin(time * 2.2 + x * 0.02) * 3;
        const ly = (bounds ? bounds.top : 0) + 46;
        ctx.strokeStyle = "#1a110d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, (bounds ? bounds.top : 0) + 18);
        ctx.lineTo(x + sway, ly);
        ctx.stroke();

        // Glow halo
        const glow = ctx.createRadialGradient(x + sway, ly + 10, 2, x + sway, ly + 10, 32);
        glow.addColorStop(0, "rgba(255, 214, 102, 0.65)");
        glow.addColorStop(1, "rgba(255, 214, 102, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x + sway, ly + 10, 32, 0, Math.PI * 2);
        ctx.fill();

        // Lantern body
        ctx.fillStyle = "#ffca3a";
        ctx.beginPath();
        ctx.roundRect(x + sway - 8, ly, 16, 22, 6);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  renderDrawer(skinsEl, missionsEl, wallet, onPickSkin, achievementsEl = null) {
    const I18n = window.KosharyShop.I18n;
    if (missionsEl) {
      missionsEl.innerHTML = "";
      const hdr = document.createElement("div");
      hdr.className = "shop-category-header";
      hdr.textContent = I18n.t("missions.title");
      missionsEl.appendChild(hdr);

      for (const m of this.missions) {
        const row = document.createElement("div");
        row.className = `supply-card${m.claimed ? " status-ok" : ""}`;
        const info = document.createElement("div");
        info.className = "supply-card-info";
        const title = document.createElement("strong");
        title.textContent = `${m.icon} ${I18n.t(`missions.${m.id}`)}`;
        const prog = document.createElement("span");
        prog.textContent = `${m.progress}/${m.target} • +${m.reward} ${I18n.t("currency")}`;
        info.appendChild(title);
        info.appendChild(prog);

        const badge = document.createElement("span");
        badge.className = `stock-pill ${m.claimed ? "pill-ok" : "pill-low"}`;
        badge.textContent = m.claimed ? I18n.t("missions.done") : `${m.progress}/${m.target}`;
        row.appendChild(info);
        row.appendChild(badge);
        missionsEl.appendChild(row);
      }
    }

    if (skinsEl) {
      skinsEl.innerHTML = "";
      for (const skin of window.KosharyShop.CONFIG.SKINS || []) {
        const owned = this.ownedSkins.includes(skin.id);
        const equipped = this.activeSkin === skin.id;
        const canAfford = wallet >= skin.cost;

        const row = document.createElement("div");
        row.className = `supply-card${equipped ? " needs-restock" : ""}`;
        const info = document.createElement("div");
        info.className = "supply-card-info";
        const name = document.createElement("strong");
        name.textContent = `${skin.icon} ${I18n.t(`skins.${skin.id}`)}`;
        info.appendChild(name);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "buy-btn supply-order-btn";
        if (equipped) {
          btn.textContent = I18n.t("skins.owned");
          btn.disabled = true;
        } else if (owned) {
          btn.textContent = I18n.t("skins.equip");
          btn.addEventListener("click", () => onPickSkin(skin.id));
        } else {
          btn.textContent = I18n.t("skins.buy", { cost: skin.cost });
          btn.disabled = !canAfford;
          btn.addEventListener("click", () => onPickSkin(skin.id));
        }

        row.appendChild(info);
        row.appendChild(btn);
        skinsEl.appendChild(row);
      }
    }

    if (achievementsEl) {
      achievementsEl.innerHTML = "";
      const hdr = document.createElement("div");
      hdr.className = "shop-category-header";
      hdr.textContent = I18n.t("achievements.title");
      achievementsEl.appendChild(hdr);

      const statsRow = document.createElement("div");
      statsRow.className = "supply-card";
      statsRow.innerHTML = `
        <div class="supply-card-info">
          <strong>📊 ${I18n.t("achievements.bestComboLabel")}: ×${this.stats.bestCombo} • ${I18n.t("achievements.totalBowlsLabel")}: ${this.stats.totalBowls}</strong>
          <span>${I18n.t("achievements.bestDayLabel")}: ${this.stats.bestDayCash} ${I18n.t("currency")}</span>
        </div>
      `;
      achievementsEl.appendChild(statsRow);

      for (const a of window.KosharyShop.CONFIG.ACHIEVEMENTS || []) {
        const unlocked = this.achievements.unlocked.includes(a.id);
        const progVal = unlocked ? a.target : (this.achievements.progress[a.id] || 0);
        const row = document.createElement("div");
        row.className = `supply-card${unlocked ? " status-ok" : ""}`;
        const info = document.createElement("div");
        info.className = "supply-card-info";
        const title = document.createElement("strong");
        title.textContent = `${a.icon} ${I18n.t(`achievements.${a.id}.name`)}`;
        const desc = document.createElement("span");
        desc.textContent = `${I18n.t(`achievements.${a.id}.desc`)} (+${a.reward} ${I18n.t("currency")})`;
        info.appendChild(title);
        info.appendChild(desc);

        const badge = document.createElement("span");
        badge.className = `stock-pill ${unlocked ? "pill-ok" : "pill-low"}`;
        badge.textContent = unlocked ? I18n.t("missions.done") : `${progVal}/${a.target}`;
        row.appendChild(info);
        row.appendChild(badge);
        achievementsEl.appendChild(row);
      }
    }
  }

  serializeSave() {
    return {
      ownedSkins: this.ownedSkins.slice(),
      activeSkin: this.activeSkin,
      cartName: this.cartName || "",
      achievements: {
        unlocked: this.achievements.unlocked.slice(),
        progress: { ...this.achievements.progress },
      },
      stats: { ...this.stats },
    };
  }

  hydrateSave(data) {
    if (!data || typeof data !== "object") return;
    if (typeof data.cartName === "string") {
      this.cartName = data.cartName.slice(0, 22);
    }
    if (Array.isArray(data.ownedSkins) && data.ownedSkins.length > 0) {
      const merged = new Set(["classic", "christmas", ...data.ownedSkins]);
      this.ownedSkins = [...merged];
    }
    if (typeof data.activeSkin === "string" && this.ownedSkins.includes(data.activeSkin)) {
      this.activeSkin = data.activeSkin;
    }
    if (data.achievements && typeof data.achievements === "object") {
      if (Array.isArray(data.achievements.unlocked)) {
        this.achievements.unlocked = data.achievements.unlocked.slice();
      }
      if (data.achievements.progress && typeof data.achievements.progress === "object") {
        this.achievements.progress = { ...data.achievements.progress };
      }
    }
    if (data.stats && typeof data.stats === "object") {
      this.stats.bestCombo = Number(data.stats.bestCombo) || 0;
      this.stats.totalBowls = Number(data.stats.totalBowls) || 0;
      this.stats.bestDayCash = Number(data.stats.bestDayCash) || 0;
      this.stats.noMistakeStreak = Number(data.stats.noMistakeStreak) || 0;
    }
  }
};
