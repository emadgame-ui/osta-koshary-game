/**
 * events.js
 * Dynamic Cairo Street Events for Osta Koshary!
 * Triggers fun mid-shift twists:
 *  - matchOver:   Crowd rush with 2x tips!
 *  - powerOut:    Warm lantern lighting overlay & slower patience drain
 *  - baladeya:    Patrol passing by — serve fast to clear & earn bonus or pay a fine
 *  - healthCheck: Food blogger spot-check — accurate serve gives huge rating & cash boost
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.StreetEventManager = class StreetEventManager {
  constructor() {
    this.activeEvent = null; // { id, icon, timer, duration, tipMult, patienceMult, fine, cleared }
    this.cooldown = 16;
  }

  reset(isRushMode = false) {
    const cfg = window.KosharyShop.CONFIG.STREET_EVENTS || {};
    this.activeEvent = null;
    this.cooldown = isRushMode ? 11 : (cfg.FIRST_EVENT_DELAY ?? 16);
  }

  getTipMultiplier() {
    return this.activeEvent ? (this.activeEvent.tipMult || 1.0) : 1.0;
  }

  getPatienceDrainMultiplier() {
    return this.activeEvent ? (this.activeEvent.patienceMult || 1.0) : 1.0;
  }

  isMatchRush() {
    return Boolean(this.activeEvent && this.activeEvent.id === "matchOver");
  }

  isPowerOut() {
    return Boolean(this.activeEvent && this.activeEvent.id === "powerOut");
  }

  triggerRandom(soundFX, particles, isPortrait = false) {
    const cfg = window.KosharyShop.CONFIG.STREET_EVENTS || {};
    const list = cfg.LIST || [];
    if (list.length === 0) return null;

    const pick = list[Math.floor(Math.random() * list.length)];
    this.activeEvent = {
      id: pick.id,
      icon: pick.icon,
      timer: pick.duration,
      duration: pick.duration,
      tipMult: pick.tipMult ?? 1.0,
      patienceMult: pick.patienceMult ?? 1.0,
      fine: pick.fine ?? 0,
      targetServes: pick.targetServes || 0,
      servesDone: 0,
      reward: pick.reward || 0,
      cleared: false,
    };

    const I18n = window.KosharyShop.I18n;
    if (pick.id === "baladeya" && soundFX && typeof soundFX.playPoliceSiren === "function") {
      soundFX.playPoliceSiren();
    } else if (soundFX && typeof soundFX.playImpatientBell === "function") {
      soundFX.playImpatientBell();
    }
    if (particles && typeof particles.addReaction === "function") {
      const cx = isPortrait ? 270 : 512;
      const cy = isPortrait ? 168 : 138;
      particles.addReaction(cx, cy, I18n.t(`streetEvents.${pick.id}.title`), "#ffca3a", 1.2);
    }
    return this.activeEvent;
  }

  /** Called on accurate order serve to clear Baladeya/HealthCheck events for a reward! */
  onAccurateServe(game, soundFX, particles, isPortrait = false) {
    if (!this.activeEvent || this.activeEvent.cleared) return null;
    const I18n = window.KosharyShop.I18n;
    const cx = isPortrait ? 270 : 512;
    const cy = isPortrait ? 172 : 138;

    if (this.activeEvent.id === "baladeya") {
      this.activeEvent.cleared = true;
      this.activeEvent = null;
      this._scheduleNextCooldown();
      game.wallet += 20;
      game.totalCash += 20;
      game.dayCash += 20;
      if (particles) particles.addReaction(cx, cy, I18n.t("streetEvents.baladeya.cleared"), "#38d399", 1.15);
      if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
      return { bonus: 20, ratingGain: 0.1 };
    }

    if (this.activeEvent.id === "healthCheck") {
      this.activeEvent.cleared = true;
      this.activeEvent = null;
      this._scheduleNextCooldown();
      game.wallet += 30;
      game.totalCash += 30;
      game.dayCash += 30;
      if (particles) particles.addReaction(cx, cy, I18n.t("streetEvents.healthCheck.cleared"), "#38d399", 1.15);
      if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
      return { bonus: 30, ratingGain: 0.25 };
    }

    if (this.activeEvent.id === "rivalCart" || this.activeEvent.id === "eatingContest") {
      this.activeEvent.servesDone = (this.activeEvent.servesDone || 0) + 1;
      if (this.activeEvent.servesDone >= (this.activeEvent.targetServes || 3)) {
        const reward = this.activeEvent.reward || 80;
        const evId = this.activeEvent.id;
        this.activeEvent.cleared = true;
        this.activeEvent = null;
        this._scheduleNextCooldown();
        game.wallet += reward;
        game.totalCash += reward;
        game.dayCash += reward;
        if (particles) particles.addReaction(cx, cy, I18n.t(`streetEvents.${evId}.cleared`), "#38d399", 1.18);
        if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
        return { bonus: reward, ratingGain: 0.25 };
      }
      return null;
    }

    return null;
  }

  _scheduleNextCooldown() {
    const cfg = window.KosharyShop.CONFIG.STREET_EVENTS || {};
    const min = cfg.COOLDOWN_MIN ?? 20;
    const max = cfg.COOLDOWN_MAX ?? 34;
    this.cooldown = min + Math.random() * (max - min);
  }

  update(dt, game, soundFX, particles, isPortrait = false) {
    if (this.activeEvent) {
      this.activeEvent.timer -= dt;
      if (this.activeEvent.timer <= 0) {
        const expired = this.activeEvent;
        this.activeEvent = null;
        this._scheduleNextCooldown();

        if (expired.id === "baladeya" && !expired.cleared && expired.fine > 0) {
          const I18n = window.KosharyShop.I18n;
          const cx = isPortrait ? 270 : 512;
          const cy = isPortrait ? 172 : 138;
          if (game.upgrades && (game.upgrades.ownPlace || 0) > 0) {
            if (particles) particles.addReaction(cx, cy, I18n.t("rent.licenseImmune"), "#38d399", 1.1);
            return { cleared: true };
          }
          const fee = Math.min(expired.fine, game.wallet);
          game.wallet -= fee;
          if (particles) {
            particles.addReaction(
              cx,
              cy,
              I18n.t("streetEvents.baladeya.fined", { fee }),
              "#ff595e",
              1.12
            );
          }
          if (soundFX && typeof soundFX.playWrongOrder === "function") soundFX.playWrongOrder();
          return { fined: fee };
        }
      }
      if (this.activeEvent.id === "rivalCart" || this.activeEvent.id === "eatingContest") {
      this.activeEvent.servesDone = (this.activeEvent.servesDone || 0) + 1;
      if (this.activeEvent.servesDone >= (this.activeEvent.targetServes || 3)) {
        const reward = this.activeEvent.reward || 80;
        const evId = this.activeEvent.id;
        this.activeEvent.cleared = true;
        this.activeEvent = null;
        this._scheduleNextCooldown();
        game.wallet += reward;
        game.totalCash += reward;
        game.dayCash += reward;
        if (particles) particles.addReaction(cx, cy, I18n.t(`streetEvents.${evId}.cleared`), "#38d399", 1.18);
        if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
        return { bonus: reward, ratingGain: 0.25 };
      }
      return null;
    }

    return null;
    }

    this.cooldown -= dt;
    if (this.cooldown <= 0) {
      const started = this.triggerRandom(soundFX, particles, isPortrait);
      return started ? { started: true, id: started.id } : null;
    }
    if (this.activeEvent.id === "rivalCart" || this.activeEvent.id === "eatingContest") {
      this.activeEvent.servesDone = (this.activeEvent.servesDone || 0) + 1;
      if (this.activeEvent.servesDone >= (this.activeEvent.targetServes || 3)) {
        const reward = this.activeEvent.reward || 80;
        const evId = this.activeEvent.id;
        this.activeEvent.cleared = true;
        this.activeEvent = null;
        this._scheduleNextCooldown();
        game.wallet += reward;
        game.totalCash += reward;
        game.dayCash += reward;
        if (particles) particles.addReaction(cx, cy, I18n.t(`streetEvents.${evId}.cleared`), "#38d399", 1.18);
        if (soundFX && typeof soundFX.playUpgrade === "function") soundFX.playUpgrade();
        return { bonus: reward, ratingGain: 0.25 };
      }
      return null;
    }

    return null;
  }

  serialize() {
    if (!this.activeEvent) return null;
    return {
      ...this.activeEvent,
      timer: Number(Math.max(0, this.activeEvent.timer).toFixed(2)),
    };
  }

  hydrate(data) {
    if (!data || typeof data !== "object") {
      this.activeEvent = null;
      return;
    }
    this.activeEvent = { ...data };
  }

  /** Draws warm gas-lamp lantern darkness overlay during Power Outage events. */
  drawAtmosphere(ctx, bounds) {
    if (!this.isPowerOut()) return;
    const x = bounds ? bounds.left : 0;
    const y = bounds ? bounds.top : 0;
    const w = bounds ? bounds.right - bounds.left : 1024;
    const h = bounds ? bounds.bottom - bounds.top : 600;
    const cx = x + w / 2;
    const cy = y + h * 0.52;

    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, 120, cx, cy, Math.max(w, h) * 0.72);
    grad.addColorStop(0, "rgba(255, 194, 71, 0.14)");
    grad.addColorStop(0.55, "rgba(38, 18, 8, 0.34)");
    grad.addColorStop(1, "rgba(18, 8, 4, 0.62)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /** Draws compact active event alert banner with countdown progress bar. */
  drawBanner(ctx, cx, y) {
    if (!this.activeEvent) return;
    const I18n = window.KosharyShop.I18n;
    const ev = this.activeEvent;
    const title = I18n.t(`streetEvents.${ev.id}.title`);
    const desc = I18n.t(`streetEvents.${ev.id}.desc`);
    const frac = Math.max(0, Math.min(1, ev.timer / Math.max(0.1, ev.duration)));

    const bgMap = {
      matchOver: "#ffca3a",
      powerOut: "#f4a261",
      baladeya: "#ff595e",
      healthCheck: "#38d399",
    };
    const fg = ev.id === "baladeya" ? "#fff" : "#1a110d";

    ctx.save();
    const bw = 278;
    const bh = 42;
    const bx = cx - bw / 2;

    ctx.fillStyle = bgMap[ev.id] || "#ffca3a";
    ctx.strokeStyle = window.KosharyShop.CONFIG.OUTLINE;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(bx, y, bw, bh, 11);
    ctx.fill();
    ctx.stroke();

    ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fg;
    ctx.font = I18n.getFont(900, 11.5);
    ctx.fillText(title, cx, y + 13);

    ctx.font = I18n.getFont(800, 9.8);
    ctx.fillText(desc, cx, y + 26);

    ctx.fillStyle = "rgba(26, 17, 13, 0.35)";
    ctx.fillRect(bx + 12, y + bh - 8, bw - 24, 5);
    ctx.fillStyle = ev.id === "baladeya" ? "#ffca3a" : "#1a110d";
    ctx.fillRect(bx + 12, y + bh - 8, (bw - 24) * frac, 5);
    ctx.restore();
  }
};
