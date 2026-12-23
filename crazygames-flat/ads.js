/**
 * ads.js
 * Pluggable Ad Provider abstraction for Osta Koshary!
 * - Supports registering an external Ad SDK provider (AdSense/IMA, Poki, CrazyGames, etc.)
 * - Safely falls back to a built-in MockAdProvider for local / GitHub Pages testing
 * - Handles ad-blocker / failed-load states gracefully with zero layout shift or console errors
 * - Persists basic ad stats and heart-recovery cooldowns
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.Ads = (function () {
  const STANDALONE_STORAGE_KEY = "ostaKosharyAdsV1";

  const DEFAULTS = {
    MAX_HEART_RECOVERIES_PER_CHALLENGE: 2,
    HEART_RECOVERY_COOLDOWN_MS: 35000,
    DAILY_REWARDED_CAP: 6,
    MOCK_REWARDED_DURATION_SEC: 3,
  };

  function getTodayKey() {
    try {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    } catch (_) {
      return "day";
    }
  }

  function defaultState() {
    return {
      stats: {
        bannerImpressions: 0,
        rewardedOffered: 0,
        rewardedStarted: 0,
        rewardedCompleted: 0,
        rewardedFailed: 0,
        heartsRecovered: 0,
        lastRewardedAt: 0,
      },
      cooldowns: {
        lastHeartRecoveryAt: 0,
        dayKey: getTodayKey(),
        dailyRewardedCount: 0,
      },
    };
  }

  let state = defaultState();
  let bannerEl = null;
  let mockOverlayEl = null;
  let externalProvider = null;
  let activeProvider = null;
  let initialized = false;
  let bannerVisible = false;
  let bannerBlocked = false;
  let rewardedInFlight = false;
  let mockTimerId = null;

  function t(key, params) {
    const i18n = window.KosharyShop && window.KosharyShop.I18n;
    if (i18n && typeof i18n.t === "function") {
      return i18n.t(key, params);
    }
    return key;
  }

  function normalizeDailyCounter() {
    const today = getTodayKey();
    if (state.cooldowns.dayKey !== today) {
      state.cooldowns.dayKey = today;
      state.cooldowns.dailyRewardedCount = 0;
    }
  }

  function saveStandalone() {
    try {
      localStorage.setItem(STANDALONE_STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota or privacy-mode errors
    }
  }

  function loadStandalone() {
    try {
      const raw = localStorage.getItem(STANDALONE_STORAGE_KEY);
      if (!raw) return;
      hydrate(JSON.parse(raw));
    } catch (_) {
      // Ignore corrupt storage
    }
  }

  function setBannerState(adState) {
    if (!bannerEl) return;
    bannerEl.setAttribute("data-ad-state", adState);
    bannerEl.hidden = adState === "hidden" || adState === "blocked";
  }

  function detectLikelyAdBlocker() {
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return false; // Offline still allows local mock testing
      }
      if (typeof window !== "undefined" && window.__OSTA_SIMULATE_ADBLOCK__ === true) {
        return true;
      }
    } catch (_) {
      // Ignore
    }
    return false;
  }

  function renderMockBanner(container) {
    if (!container) return;
    container.innerHTML = "";

    const inner = document.createElement("div");
    inner.className = "ad-banner-inner";

    const badge = document.createElement("span");
    badge.className = "ad-badge";
    badge.textContent = t("ads.adBadge");

    const textWrap = document.createElement("div");
    textWrap.className = "ad-banner-copy";

    const title = document.createElement("strong");
    title.className = "ad-banner-title";
    title.textContent = t("ads.bannerMockTitle");

    const sub = document.createElement("span");
    sub.className = "ad-banner-sub";
    sub.textContent = t("ads.bannerMockSub");

    textWrap.appendChild(title);
    textWrap.appendChild(sub);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ad-banner-close";
    closeBtn.setAttribute("aria-label", t("ads.bannerCloseAria"));
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", () => {
      hideBanner();
    });

    inner.appendChild(badge);
    inner.appendChild(textWrap);
    inner.appendChild(closeBtn);
    container.appendChild(inner);
  }

  function runMockRewardedPlayer(reason) {
    return new Promise((resolve) => {
      if (!mockOverlayEl) {
        // Headless/fallback if overlay element is missing
        resolve({ ok: true, rewarded: true, reason });
        return;
      }

      if (mockTimerId) {
        clearInterval(mockTimerId);
        mockTimerId = null;
      }

      const totalSec = DEFAULTS.MOCK_REWARDED_DURATION_SEC;
      let remaining = totalSec;
      const isHeart = reason === "heart_recovery";
      const claimText = t(isHeart ? "ads.mockRewardedClaimBtn" : "ads.mockRewardedClaimGeneric");
      const readyText = t(isHeart ? "ads.mockRewardedReady" : "ads.mockRewardedReadyGeneric");

      const adsterraCfg = getAdsterraConfig();
      const bdvCfg = getBidVertiserConfig();
      const hilltopCfg = getHilltopAdsConfig();
      const hasHilltopBanner = Boolean(hilltopCfg && hilltopCfg.SCRIPT_SRC && !detectLikelyAdBlocker());
      const hasAdsterraBanner = Boolean(adsterraCfg && adsterraCfg.BANNER_KEY && adsterraCfg.BANNER_SCRIPT && !detectLikelyAdBlocker());
      const hasBdvBanner = Boolean(bdvCfg && bdvCfg.PID && bdvCfg.BID && !detectLikelyAdBlocker());
      const adSlotHtml = (hasHilltopBanner || hasAdsterraBanner || hasBdvBanner)
        ? `<div id="inModalAdFrameHost" style="position:relative;width:fit-content;max-width:100%;margin:8px auto;display:flex;justify-content:center;align-items:center;overflow:hidden;border-radius:10px;background:rgba(0,0,0,0.12);line-height:0;"></div>`
        : "";

      mockOverlayEl.innerHTML = `
        <div class="card mock-ad-card" role="dialog" aria-modal="true">
          <div class="card-tag">${t("ads.mockRewardedTag")}</div>
          <h3>${t("ads.mockRewardedTitle")}</h3>
          <p class="subtitle">${t("ads.mockRewardedDesc")}</p>
          ${adSlotHtml}
          <div class="mock-ad-progress-track">
            <div id="mockAdProgressBar" class="mock-ad-progress-bar" style="width: 0%"></div>
          </div>
          <p id="mockAdStatusText" class="mock-ad-status">${t("ads.mockRewardedWait", { sec: remaining })}</p>
          <div class="card-actions">
            <button id="mockAdClaimBtn" type="button" class="primary-btn" disabled>${claimText}</button>
            <button id="mockAdCancelBtn" type="button" class="secondary-btn">${t("ads.mockRewardedCancelBtn")}</button>
          </div>
        </div>
      `;
      mockOverlayEl.classList.add("active");
      if (hasHilltopBanner || hasAdsterraBanner || hasBdvBanner) {
        const host = mockOverlayEl.querySelector("#inModalAdFrameHost");
        if (host) {
          const iframe = document.createElement("iframe");
          const w = Number(hasHilltopBanner ? hilltopCfg.WIDTH : hasBdvBanner ? bdvCfg.WIDTH : adsterraCfg.BANNER_WIDTH) || 300;
          const h = Number(hasHilltopBanner ? hilltopCfg.HEIGHT : hasBdvBanner ? bdvCfg.HEIGHT : adsterraCfg.BANNER_HEIGHT) || 250;
          iframe.style.width = `${w}px`;
          iframe.style.maxWidth = "100%";
          iframe.style.height = `${h}px`;
          iframe.style.display = "block";
          iframe.style.border = "0";
          iframe.style.overflow = "hidden";
          iframe.setAttribute("scrolling", "no");
          iframe.setAttribute("title", "Sponsored Ad");
          if (hasHilltopBanner) {
            iframe.srcdoc = `<!doctype html><html><body style="margin:0;padding:0;display:flex;justify-content:center;align-items:center;background:transparent;overflow:hidden;"><script>(function(dqhpbu){var d=document,s=d.createElement('script'),l=d.currentScript||d.scripts[d.scripts.length-1];s.settings=dqhpbu||{};s.src=${JSON.stringify(hilltopCfg.SCRIPT_SRC)};s.async=true;s.referrerPolicy='no-referrer-when-downgrade';l.parentNode.insertBefore(s,l);})({});<\/script></body></html>`;
          } else if (hasBdvBanner) {
            iframe.srcdoc = `<!doctype html><html><body style="margin:0;padding:0;display:flex;justify-content:center;align-items:center;background:transparent;overflow:hidden;"><script data-cfasync="false" src="https://bdv.bidvertiser.com/BidVertiser.dbm?pid=${bdvCfg.PID}&bid=${bdvCfg.BID}" type="text/javascript"><\/script></body></html>`;
          } else {
            iframe.srcdoc = `<!doctype html><html><body style="margin:0;padding:0;display:flex;justify-content:center;align-items:center;background:transparent;overflow:hidden;"><script>atOptions={'key':'${adsterraCfg.BANNER_KEY}','format':'iframe','height':${h},'width':${w},'params':{}};<\/script><script data-cfasync="false" src="${adsterraCfg.BANNER_SCRIPT}"><\/script></body></html>`;
          }
          host.appendChild(iframe);
          if (hasHilltopBanner && hilltopCfg.VIDEO_SCRIPT_SRC) {
            const vFrame = document.createElement("iframe");
            vFrame.style.position = "absolute";
            vFrame.style.inset = "0";
            vFrame.style.width = "100%";
            vFrame.style.height = "100%";
            vFrame.style.border = "0";
            vFrame.style.background = "transparent";
            vFrame.style.overflow = "hidden";
            vFrame.setAttribute("scrolling", "no");
            vFrame.setAttribute("title", "Video Ad");
            vFrame.srcdoc = `<!doctype html><html><body style="margin:0;padding:0;width:100vw;height:100vh;background:transparent;overflow:hidden;"><script>(function(gupz){var d=document,s=d.createElement('script'),l=d.currentScript||d.scripts[d.scripts.length-1];s.settings=gupz||{};s.src=${JSON.stringify(hilltopCfg.VIDEO_SCRIPT_SRC)};s.async=true;s.referrerPolicy='no-referrer-when-downgrade';l.parentNode.insertBefore(s,l);})({});<\/script></body></html>`;
            host.appendChild(vFrame);
          }
        }
      }

      const barEl = mockOverlayEl.querySelector("#mockAdProgressBar");
      const statusEl = mockOverlayEl.querySelector("#mockAdStatusText");
      const claimBtn = mockOverlayEl.querySelector("#mockAdClaimBtn");
      const cancelBtn = mockOverlayEl.querySelector("#mockAdCancelBtn");

      const cleanup = () => {
        if (mockTimerId) {
          clearInterval(mockTimerId);
          mockTimerId = null;
        }
        mockOverlayEl.classList.remove("active");
        mockOverlayEl.innerHTML = "";
      };

      const finish = (rewarded, cancelReason) => {
        cleanup();
        resolve({
          ok: rewarded,
          rewarded,
          reason: rewarded ? reason : cancelReason || "cancelled",
        });
      };

      if (cancelBtn) {
        cancelBtn.addEventListener("click", () => finish(false, "cancelled"));
      }
      if (claimBtn) {
        claimBtn.addEventListener("click", () => {
          if (!claimBtn.disabled) finish(true, reason);
        });
      }

      mockTimerId = setInterval(() => {
        remaining = Math.max(0, remaining - 1);
        const pct = Math.min(100, Math.round(((totalSec - remaining) / totalSec) * 100));
        if (barEl) barEl.style.width = `${pct}%`;

        if (remaining <= 0) {
          clearInterval(mockTimerId);
          mockTimerId = null;
          if (statusEl) statusEl.textContent = readyText;
          if (claimBtn) claimBtn.disabled = false;
        } else if (statusEl) {
          statusEl.textContent = t("ads.mockRewardedWait", { sec: remaining });
        }
      }, 1000);
    });
  }

  /** Built-in safe fallback provider for local dev & GitHub Pages. */
  const MockAdProvider = {
    name: "mock",
    init() {
      return Promise.resolve(true);
    },
    showBanner(container) {
      if (detectLikelyAdBlocker()) {
        return Promise.resolve(false);
      }
      renderMockBanner(container);
      return Promise.resolve(true);
    },
    hideBanner(container) {
      if (container) container.innerHTML = "";
    },
    showRewarded(reason) {
      if (detectLikelyAdBlocker()) {
        return Promise.resolve({ ok: false, rewarded: false, reason: "blocked" });
      }
      return runMockRewardedPlayer(reason);
    },
  };

  function getAdSenseConfig() {
    const cfg = window.KosharyShop && window.KosharyShop.CONFIG && window.KosharyShop.CONFIG.ADS;
    return (cfg && cfg.ADSENSE) || { PUBLISHER_ID: "", BANNER_SLOT_ID: "", TEST_MODE: true };
  }

  function isLocalTestingEnvironment() {
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        return true;
      }
      if (typeof window !== "undefined" && window.location) {
        const proto = window.location.protocol || "";
        const host = window.location.hostname || "";
        if (proto === "file:" || host === "localhost" || host === "127.0.0.1" || host === "") {
          return true;
        }
      }
    } catch (_) {
      // Ignore
    }
    return false;
  }

  /**
   * Google AdSense + H5 Games Ads (Ad Placement API: adConfig / adBreak) provider.
   * Automatically loads adsbygoogle.js when PUBLISHER_ID is configured,
   * and falls back cleanly if blocked by an ad-blocker or offline.
   */
  const AdSenseH5Provider = (function () {
    let sdkLoaded = false;
    let sdkFailed = false;
    let loadPromise = null;

    function ensureScript(pubId, testMode) {
      if (sdkLoaded) return Promise.resolve(true);
      if (sdkFailed || !pubId || isLocalTestingEnvironment()) return Promise.resolve(false);
      if (loadPromise) return loadPromise;

      loadPromise = new Promise((resolve) => {
        let settled = false;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          clearTimeout(loadTimer);
          resolve(ok);
        };
        const loadTimer = setTimeout(() => {
          sdkFailed = true;
          done(false);
        }, 3000);

        try {
          window.adsbygoogle = window.adsbygoogle || [];
          window.adBreak = window.adBreak || function (o) { window.adsbygoogle.push(o); };
          window.adConfig = window.adConfig || function (o) { window.adsbygoogle.push(o); };

          const existing = document.querySelector('script[src*="adsbygoogle.js"]');
          if (existing) {
            sdkLoaded = true;
            try {
              window.adConfig({ preloadAdBreaks: "on", sound: "on" });
            } catch (_) {}
            done(true);
            return;
          }

          const script = document.createElement("script");
          script.async = true;
          script.crossOrigin = "anonymous";
          script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
          if (testMode) {
            script.setAttribute("data-adbreak-test", "on");
          }
          script.onload = () => {
            sdkLoaded = true;
            try {
              window.adConfig({ preloadAdBreaks: "on", sound: "on" });
            } catch (_) {}
            done(true);
          };
          script.onerror = () => {
            sdkFailed = true;
            done(false);
          };
          document.head.appendChild(script);
        } catch (_) {
          sdkFailed = true;
          done(false);
        }
      });
      return loadPromise;
    }

    return {
      name: "adsense-h5",
      init() {
        const { PUBLISHER_ID, TEST_MODE } = getAdSenseConfig();
        return ensureScript(PUBLISHER_ID, TEST_MODE);
      },
      showBanner(container) {
        const { PUBLISHER_ID, BANNER_SLOT_ID, TEST_MODE } = getAdSenseConfig();
        if (!PUBLISHER_ID || !BANNER_SLOT_ID || detectLikelyAdBlocker()) {
          return Promise.resolve(false);
        }
        return ensureScript(PUBLISHER_ID, TEST_MODE).then((ok) => {
          if (!ok || !container) return false;
          try {
            container.innerHTML = "";
            const ins = document.createElement("ins");
            ins.className = "adsbygoogle";
            ins.style.display = "inline-block";
            ins.style.width = "100%";
            ins.style.height = "44px";
            ins.setAttribute("data-ad-client", PUBLISHER_ID);
            ins.setAttribute("data-ad-slot", BANNER_SLOT_ID);
            if (TEST_MODE) ins.setAttribute("data-adtest", "on");
            container.appendChild(ins);
            (window.adsbygoogle = window.adsbygoogle || []).push({});
            return true;
          } catch (_) {
            return false;
          }
        });
      },
      hideBanner(container) {
        if (container) container.innerHTML = "";
      },
      showRewarded(reason) {
        const { PUBLISHER_ID, TEST_MODE } = getAdSenseConfig();
        if (TEST_MODE || !PUBLISHER_ID || detectLikelyAdBlocker() || isLocalTestingEnvironment()) {
          return MockAdProvider.showRewarded(reason);
        }
        return ensureScript(PUBLISHER_ID, TEST_MODE).then((ok) => {
          if (!ok || typeof window.adBreak !== "function") {
            return MockAdProvider.showRewarded(reason);
          }
          return new Promise((resolve) => {
            let settled = false;
            let guardTimer = null;
            const finish = (rewarded, outReason) => {
              if (settled) return;
              settled = true;
              clearTimeout(guardTimer);
              if (!rewarded && TEST_MODE && outReason !== "cancelled") {
                MockAdProvider.showRewarded(reason).then(resolve);
                return;
              }
              resolve({ ok: rewarded, rewarded, reason: outReason });
            };
            guardTimer = setTimeout(() => finish(false, "timeout"), 1500);
            try {
              window.adBreak({
                type: "reward",
                name: reason || "heart_recovery",
                beforeReward(showAdFn) {
                  clearTimeout(guardTimer);
                  if (typeof showAdFn === "function") {
                    guardTimer = setTimeout(() => finish(false, "timeout"), 35000);
                    showAdFn();
                  } else {
                    finish(false, "unavailable");
                  }
                },
                adDismissed() {
                  finish(false, "cancelled");
                },
                adViewed() {
                  finish(true, reason);
                },
                adBreakDone(info) {
                  if (!settled) {
                    const status = info && info.breakStatus;
                    const viewed = status === "viewed";
                    finish(viewed, viewed ? reason : status || "unavailable");
                  }
                },
              });
            } catch (_) {
              finish(false, "failed");
            }
          });
        });
      },
    };
  })();

  /**
   * CrazyGames HTML5 SDK v3 Provider.
   * Automatically loads crazygames-sdk-v3.js when running on CrazyGames or when PROVIDER === "crazygames".
   */
  const CrazyGamesProvider = (function () {
    let sdkReady = false;
    let sdkFailed = false;
    let loadPromise = null;

    function ensureSdk() {
      if (sdkReady && window.CrazyGames && window.CrazyGames.SDK) {
        return Promise.resolve(true);
      }
      if (sdkFailed) return Promise.resolve(false);
      if (loadPromise) return loadPromise;

      const initSdk = () => {
        const sdk = window.CrazyGames && window.CrazyGames.SDK;
        if (!sdk) {
          sdkFailed = true;
          return Promise.resolve(false);
        }
        return Promise.resolve(typeof sdk.init === "function" ? sdk.init() : true)
          .then(() => {
            sdkReady = true;
            try {
              if (sdk.game && typeof sdk.game.loadingStop === "function") {
                sdk.game.loadingStop();
              }
              if (sdk.game && typeof sdk.game.gameplayStart === "function") {
                sdk.game.gameplayStart();
              }
            } catch (_) {}
            return true;
          })
          .catch(() => {
            sdkFailed = true;
            return false;
          });
      };

      if (window.CrazyGames && window.CrazyGames.SDK) {
        loadPromise = initSdk();
        return loadPromise;
      }

      loadPromise = new Promise((resolve) => {
        let settled = false;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          clearTimeout(loadTimer);
          resolve(ok);
        };
        const loadTimer = setTimeout(() => {
          sdkFailed = true;
          done(false);
        }, 5000);

        if (isLocalTestingEnvironment()) {
          sdkFailed = true;
          done(false);
          return;
        }

        try {
          const script = document.createElement("script");
          script.async = true;
          script.src = "https://sdk.crazygames.com/crazygames-sdk-v3.js";
          script.onload = () => initSdk().then(done);
          script.onerror = () => {
            sdkFailed = true;
            done(false);
          };
          document.head.appendChild(script);
        } catch (_) {
          sdkFailed = true;
          done(false);
        }
      });
      return loadPromise;
    }

    return {
      name: "crazygames",
      init() {
        return ensureSdk();
      },
      showBanner() {
        // CrazyGames handles surrounding page ads natively; keep game viewport clean.
        return Promise.resolve(false);
      },
      hideBanner() {},
      showRewarded(reason) {
        if (isLocalTestingEnvironment()) {
          return MockAdProvider.showRewarded(reason);
        }
        return ensureSdk().then((ok) => {
          const sdk = window.CrazyGames && window.CrazyGames.SDK;
          if (!ok || !sdk || sdk.environment === "disabled" || !sdk.ad || typeof sdk.ad.requestAd !== "function") {
            return MockAdProvider.showRewarded(reason);
          }
          return new Promise((resolve) => {
            let settled = false;
            let guardTimer = null;
            const finish = (rewarded, outReason) => {
              if (settled) return;
              settled = true;
              clearTimeout(guardTimer);
              resolve({ ok: rewarded, rewarded, reason: outReason });
            };
            guardTimer = setTimeout(() => finish(false, "timeout"), 35000);
            try {
              sdk.ad.requestAd("rewarded", {
                adStarted() {},
                adFinished() {
                  finish(true, reason);
                },
                adError() {
                  finish(false, "failed");
                },
              });
            } catch (_) {
              finish(false, "failed");
            }
          });
        });
      },
    };
  })();

  function getAdsterraConfig() {
    const cfg = window.KosharyShop && window.KosharyShop.CONFIG && window.KosharyShop.CONFIG.ADS;
    return (cfg && cfg.ADSTERRA) || { BANNER_KEY: "", BANNER_SCRIPT: "", BANNER_WIDTH: 728, BANNER_HEIGHT: 90, SMARTLINK_URL: "" };
  }

  const AdsterraProvider = {
    name: "adsterra",
    init() {
      return Promise.resolve(true);
    },
    showBanner(container) {
      const cfg = getAdsterraConfig();
      if (!container || !cfg.BANNER_KEY || !cfg.BANNER_SCRIPT || detectLikelyAdBlocker()) {
        return Promise.resolve(false);
      }
      try {
        container.classList.add("is-adsterra");
        container.innerHTML = "";
        const iframe = document.createElement("iframe");
        const w = Number(cfg.BANNER_WIDTH) || 728;
        const h = Number(cfg.BANNER_HEIGHT) || 90;
        iframe.style.width = `${w}px`;
        iframe.style.maxWidth = "100%";
        iframe.style.height = `${h}px`;
        iframe.style.border = "0";
        iframe.style.overflow = "hidden";
        iframe.setAttribute("scrolling", "no");
        iframe.setAttribute("title", "Advertisement");
        iframe.srcdoc = `<!doctype html><html><body style="margin:0;padding:0;display:flex;justify-content:center;align-items:center;background:transparent;overflow:hidden;"><script>atOptions={'key':'${cfg.BANNER_KEY}','format':'iframe','height':${h},'width':${w},'params':{}};<\/script><script data-cfasync="false" src="${cfg.BANNER_SCRIPT}"><\/script></body></html>`;
        container.appendChild(iframe);
        return Promise.resolve(true);
      } catch (_) {
        return Promise.resolve(false);
      }
    },
    hideBanner(container) {
      if (container) {
        container.classList.remove("is-adsterra");
        container.innerHTML = "";
      }
    },
    showRewarded(reason) {
      const cfg = getAdsterraConfig();
      if (cfg.SMARTLINK_URL && !detectLikelyAdBlocker()) {
        try {
          window.open(cfg.SMARTLINK_URL, "_blank", "noopener");
        } catch (_) {}
      }
      return MockAdProvider.showRewarded(reason);
    },
  };

  function getBidVertiserConfig() {
    const cfg = window.KosharyShop && window.KosharyShop.CONFIG && window.KosharyShop.CONFIG.ADS;
    return (cfg && cfg.BIDVERTISER) || { PID: "", BID: "", WIDTH: 728, HEIGHT: 90 };
  }

  const BidVertiserProvider = {
    name: "bidvertiser",
    init() {
      return Promise.resolve(true);
    },
    showBanner(container) {
      const cfg = getBidVertiserConfig();
      if (!container || !cfg.PID || !cfg.BID || detectLikelyAdBlocker()) {
        return Promise.resolve(false);
      }
      try {
        container.classList.add("is-adsterra");
        container.innerHTML = "";
        const iframe = document.createElement("iframe");
        const w = Number(cfg.WIDTH) || 728;
        const h = Number(cfg.HEIGHT) || 90;
        iframe.style.width = `${w}px`;
        iframe.style.maxWidth = "100%";
        iframe.style.height = `${h}px`;
        iframe.style.border = "0";
        iframe.style.overflow = "hidden";
        iframe.setAttribute("scrolling", "no");
        iframe.setAttribute("title", "Advertisement");
        iframe.srcdoc = `<!doctype html><html><body style="margin:0;padding:0;display:flex;justify-content:center;align-items:center;background:transparent;overflow:hidden;"><script data-cfasync="false" src="https://bdv.bidvertiser.com/BidVertiser.dbm?pid=${cfg.PID}&bid=${cfg.BID}" type="text/javascript"><\/script></body></html>`;
        container.appendChild(iframe);
        return Promise.resolve(true);
      } catch (_) {
        return Promise.resolve(false);
      }
    },
    hideBanner(container) {
      if (container) {
        container.classList.remove("is-adsterra");
        container.innerHTML = "";
      }
    },
    showRewarded(reason) {
      return MockAdProvider.showRewarded(reason);
    },
  };

  function getHilltopAdsConfig() {
    const cfg = window.KosharyShop && window.KosharyShop.CONFIG && window.KosharyShop.CONFIG.ADS;
    return (cfg && cfg.HILLTOPADS) || { SCRIPT_SRC: "", WIDTH: 300, HEIGHT: 250 };
  }

  const HilltopAdsProvider = {
    name: "hilltopads",
    init() {
      return Promise.resolve(true);
    },
    showBanner(container) {
      const cfg = getHilltopAdsConfig();
      if (!container || !cfg.SCRIPT_SRC || detectLikelyAdBlocker()) {
        return Promise.resolve(false);
      }
      try {
        container.classList.add("is-adsterra");
        container.innerHTML = "";
        const iframe = document.createElement("iframe");
        const w = Number(cfg.WIDTH) || 300;
        const h = Number(cfg.HEIGHT) || 250;
        iframe.style.width = `${w}px`;
        iframe.style.maxWidth = "100%";
        iframe.style.height = `${h}px`;
        iframe.style.display = "block";
        iframe.style.border = "0";
        iframe.style.overflow = "hidden";
        iframe.setAttribute("scrolling", "no");
        iframe.setAttribute("title", "Advertisement");
        iframe.srcdoc = `<!doctype html><html><body style="margin:0;padding:0;display:flex;justify-content:center;align-items:center;background:transparent;overflow:hidden;"><script>(function(dqhpbu){var d=document,s=d.createElement('script'),l=d.currentScript||d.scripts[d.scripts.length-1];s.settings=dqhpbu||{};s.src=${JSON.stringify(cfg.SCRIPT_SRC)};s.async=true;s.referrerPolicy='no-referrer-when-downgrade';l.parentNode.insertBefore(s,l);})({});<\/script></body></html>`;
        container.appendChild(iframe);
        return Promise.resolve(true);
      } catch (_) {
        return Promise.resolve(false);
      }
    },
    hideBanner(container) {
      if (container) {
        container.classList.remove("is-adsterra");
        container.innerHTML = "";
      }
    },
    showRewarded(reason) {
      return MockAdProvider.showRewarded(reason);
    },
  };

  function isCrazyGamesHost() {
    try {
      const host = (window.location && window.location.hostname) || "";
      return /crazygames|1001juegos|speelspelletjes/i.test(host) || Boolean(window.CrazyGames);
    } catch (_) {
      return false;
    }
  }

  function selectProvider() {
    if (externalProvider) return externalProvider;
    const cfg = window.KosharyShop && window.KosharyShop.CONFIG && window.KosharyShop.CONFIG.ADS;
    const mode = (cfg && cfg.PROVIDER) || "auto";
    if (mode === "mock") return MockAdProvider;
    if (mode === "crazygames") return CrazyGamesProvider;
    if (mode === "adsense") return AdSenseH5Provider;
    if (mode === "adsterra") return AdsterraProvider;
    if (mode === "bidvertiser") return BidVertiserProvider;
    if (mode === "hilltopads") return HilltopAdsProvider;

    if (isCrazyGamesHost()) return CrazyGamesProvider;
    const hilltopCfg = getHilltopAdsConfig();
    if (hilltopCfg && hilltopCfg.SCRIPT_SRC) {
      return HilltopAdsProvider;
    }
    const bdvCfg = getBidVertiserConfig();
    if (bdvCfg && bdvCfg.PID && bdvCfg.BID) {
      return BidVertiserProvider;
    }
    const adsterraCfg = getAdsterraConfig();
    if (adsterraCfg && adsterraCfg.BANNER_KEY && adsterraCfg.BANNER_SCRIPT) {
      return AdsterraProvider;
    }
    const adSenseCfg = getAdSenseConfig();
    if (adSenseCfg && adSenseCfg.PUBLISHER_ID && adSenseCfg.PUBLISHER_ID.trim()) {
      return AdSenseH5Provider;
    }
    return MockAdProvider;
  }

  function registerProvider(provider) {
    if (provider && typeof provider === "object") {
      externalProvider = provider;
      if (initialized) {
        activeProvider = externalProvider;
      }
    }
  }

  function init(options = {}) {
    bannerEl = options.bannerContainer || document.getElementById("adBannerSlot");
    mockOverlayEl = options.mockOverlay || document.getElementById("mockRewardedAdOverlay");
    if (options.provider) {
      externalProvider = options.provider;
    }

    loadStandalone();
    normalizeDailyCounter();

    activeProvider = selectProvider();
    initialized = true;
    bannerBlocked = false;

    try {
      if (typeof activeProvider.init === "function") {
        const res = activeProvider.init(options);
        if (res && typeof res.catch === "function") {
          res.catch(() => {
            // Silently fall back to MockAdProvider if external SDK fails/is blocked
            activeProvider = MockAdProvider;
          });
        }
      }
    } catch (_) {
      activeProvider = MockAdProvider;
    }

    setBannerState("hidden");
    return true;
  }

  function showBanner() {
    if (!initialized) init();
    if (!bannerEl || bannerBlocked) {
      setBannerState("blocked");
      return Promise.resolve(false);
    }

    const provider = activeProvider || MockAdProvider;
    try {
      const res =
        typeof provider.showBanner === "function"
          ? provider.showBanner(bannerEl)
          : false;

      return Promise.resolve(res)
        .then((shown) => {
          if (shown === false) {
            bannerVisible = false;
            bannerBlocked = true;
            setBannerState("blocked");
            return false;
          }
          bannerVisible = true;
          state.stats.bannerImpressions += 1;
          saveStandalone();
          setBannerState("visible");
          return true;
        })
        .catch(() => {
          bannerVisible = false;
          bannerBlocked = true;
          setBannerState("blocked");
          return false;
        });
    } catch (_) {
      bannerVisible = false;
      bannerBlocked = true;
      setBannerState("blocked");
      return Promise.resolve(false);
    }
  }

  function hideBanner() {
    bannerVisible = false;
    setBannerState("hidden");
    const provider = activeProvider || MockAdProvider;
    try {
      if (provider && typeof provider.hideBanner === "function") {
        provider.hideBanner(bannerEl);
      }
    } catch (_) {
      // Ignore provider hide errors
    }
  }

  function showRewarded(reason = "heart_recovery", context = {}) {
    if (!initialized) init();
    if (rewardedInFlight) {
      return Promise.resolve({ ok: false, rewarded: false, reason: "busy" });
    }

    rewardedInFlight = true;
    state.stats.rewardedStarted += 1;
    saveStandalone();

    const provider = activeProvider || MockAdProvider;
    try {
      const providerPromise =
        typeof provider.showRewarded === "function"
          ? Promise.resolve(provider.showRewarded(reason, context))
          : Promise.resolve({ ok: false, rewarded: false, reason: "unsupported" });

      const safetyTimeoutPromise = new Promise((resolve) => {
        setTimeout(() => resolve({ ok: false, rewarded: false, reason: "timeout" }), 45000);
      });

      return Promise.race([providerPromise, safetyTimeoutPromise])
        .then((result) => {
          rewardedInFlight = false;
          const rewarded = Boolean(result && result.rewarded);
          if (rewarded) {
            state.stats.rewardedCompleted += 1;
            state.stats.lastRewardedAt = Date.now();
            normalizeDailyCounter();
            state.cooldowns.dailyRewardedCount += 1;
          } else {
            state.stats.rewardedFailed += 1;
          }
          saveStandalone();
          return {
            ok: rewarded,
            rewarded,
            reason: (result && result.reason) || reason,
          };
        })
        .catch(() => {
          rewardedInFlight = false;
          state.stats.rewardedFailed += 1;
          saveStandalone();
          return { ok: false, rewarded: false, reason: "failed" };
        });
    } catch (_) {
      rewardedInFlight = false;
      state.stats.rewardedFailed += 1;
      saveStandalone();
      return Promise.resolve({ ok: false, rewarded: false, reason: "failed" });
    }
  }

  function getChallengeRecoveryLimit() {
    const cfg = window.KosharyShop && window.KosharyShop.CONFIG && window.KosharyShop.CONFIG.ADS;
    return (cfg && cfg.MAX_HEART_RECOVERIES_PER_CHALLENGE) || DEFAULTS.MAX_HEART_RECOVERIES_PER_CHALLENGE;
  }

  function getHeartRecoveryCooldownMs() {
    const cfg = window.KosharyShop && window.KosharyShop.CONFIG && window.KosharyShop.CONFIG.ADS;
    return (cfg && cfg.HEART_RECOVERY_COOLDOWN_MS) || DEFAULTS.HEART_RECOVERY_COOLDOWN_MS;
  }

  function getDailyRewardedCap() {
    const cfg = window.KosharyShop && window.KosharyShop.CONFIG && window.KosharyShop.CONFIG.ADS;
    return (cfg && cfg.DAILY_REWARDED_CAP) || DEFAULTS.DAILY_REWARDED_CAP;
  }

  function getHeartRecoveryCooldownRemaining() {
    const elapsed = Date.now() - (state.cooldowns.lastHeartRecoveryAt || 0);
    const remainingMs = Math.max(0, getHeartRecoveryCooldownMs() - elapsed);
    return Math.ceil(remainingMs / 1000);
  }

  function canWatchRewarded() {
    return !rewardedInFlight;
  }

  function canOfferHeartRecovery(opts = {}) {
    if (!opts.rushMode) return false;
    if ((opts.rushStrikes || 0) <= 0) return false;
    if (opts.isCoop && opts.coopAllowRecovery === false) return false;

    const usedInChallenge = opts.rushRecoveriesUsed || 0;
    if (usedInChallenge >= getChallengeRecoveryLimit()) return false;

    if (getHeartRecoveryCooldownRemaining() > 0) return false;

    return true;
  }

  function canOfferPerk(perkId, opts = {}) {
    if (!canWatchRewarded()) return false;
    if (perkId === "day_bonus") {
      return !opts.rushMode && !opts.dayAdBonusClaimed && (opts.dayCash || 0) > 0;
    }
    if (perkId === "supply_refill") {
      return true;
    }
    if (perkId === "fever_boost") {
      return !opts.feverAdUsedToday;
    }
    return true;
  }

  function recordHeartRecoveryOffer() {
    state.stats.rewardedOffered += 1;
    saveStandalone();
  }

  function recordHeartRecovery() {
    state.stats.heartsRecovered += 1;
    state.cooldowns.lastHeartRecoveryAt = Date.now();
    saveStandalone();
  }

  function refreshTranslations() {
    if (bannerVisible && !bannerBlocked && activeProvider === MockAdProvider) {
      renderMockBanner(bannerEl);
    }
  }

  function getStats() {
    normalizeDailyCounter();
    return {
      stats: { ...state.stats },
      cooldowns: { ...state.cooldowns },
    };
  }

  function serialize() {
    normalizeDailyCounter();
    return {
      stats: { ...state.stats },
      cooldowns: { ...state.cooldowns },
    };
  }

  function hydrate(data) {
    if (!data || typeof data !== "object") return;
    const def = defaultState();
    state = {
      stats: { ...def.stats, ...(data.stats || {}) },
      cooldowns: { ...def.cooldowns, ...(data.cooldowns || {}) },
    };
    normalizeDailyCounter();
  }

  return {
    init,
    registerProvider,
    showBanner,
    hideBanner,
    showRewarded,
    canWatchRewarded,
    canOfferHeartRecovery,
    canOfferPerk,
    getHeartRecoveryCooldownRemaining,
    getChallengeRecoveryLimit,
    recordHeartRecoveryOffer,
    recordHeartRecovery,
    refreshTranslations,
    getStats,
    serialize,
    hydrate,
  };
})();
