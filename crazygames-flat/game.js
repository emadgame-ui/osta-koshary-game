/**
 * game.js
 * Main simulation loop, Egyptian street backdrop, mouse/touch click & drag
 * controls with HiDPI scaling, collapsible live Side Upgrades Panel,
 * localStorage auto-save, Day Timer, Combo Streak, and endless Shift flow.
 */
window.KosharyShop = window.KosharyShop || {};

(function () {
  const { CONFIG, I18n, SoundFX, ParticleSystem, CounterStation, CustomerManager, HelperCrew, SupplyPhone, StreetEventManager, ShopFeatures, UpgradeShop, CoopManager, Ads } =
    window.KosharyShop;

  const PLAYER_ID = CoopManager.getOrCreatePlayerId();
  const SAVE_KEY = `ostaKosharySave_${PLAYER_ID}`;
  const CARTS_KEY = `ostaKosharyCarts_${PLAYER_ID}`;
  const COOP_SAVE_KEY = `ostaKosharyCoopSave_${PLAYER_ID}`;
  const BEST_KEY = `ostaKosharyBestCash_${PLAYER_ID}`;
  const DEVICE_KEY = "ostaKosharyDeviceMode";
  const shopShell = document.getElementById("shopShell");
  const stageWrapper = document.getElementById("stageWrapper");
  const stagePauseBtn = document.getElementById("stagePauseBtn");
  const stageExitFsBtn = document.getElementById("stageExitFsBtn");
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // Overlays & DOM refs
  const startOverlay = document.getElementById("startOverlay");
  const pauseOverlay = document.getElementById("pauseOverlay");
  const dayCompleteOverlay = document.getElementById("dayCompleteOverlay");
  const shopOverlay = document.getElementById("shopOverlay");
  const coopOverlay = document.getElementById("coopOverlay");
  const supplyPhoneOverlay = document.getElementById("supplyPhoneOverlay");
  const featuresOverlay = document.getElementById("featuresOverlay");
  const cartsOverlay = document.getElementById("cartsOverlay");
  const heartRecoveryOverlay = document.getElementById("heartRecoveryOverlay");
  const heartPromptHearts = document.getElementById("heartPromptHearts");
  const heartPromptDesc = document.getElementById("heartPromptDesc");
  const heartPromptStatus = document.getElementById("heartPromptStatus");
  const heartPromptCoopNotice = document.getElementById("heartPromptCoopNotice");
  const watchAdHeartBtn = document.getElementById("watchAdHeartBtn");
  const continueNoAdBtn = document.getElementById("continueNoAdBtn");
  const doubleDayEarningsBtn = document.getElementById("doubleDayEarningsBtn");
  const rentRefundAdBtn = document.getElementById("rentRefundAdBtn");
  const wheelExtraAdBtn = document.getElementById("wheelExtraAdBtn");
  const instantDeliveryAdBtn = document.getElementById("instantDeliveryAdBtn");
  const supplyFreeAdBtn = document.getElementById("supplyFreeAdBtn");
  const pauseFeverAdBtn = document.getElementById("pauseFeverAdBtn");
  const shopBonusAdBtn = document.getElementById("shopBonusAdBtn");
  const sideAdBoostsBox = document.getElementById("sideAdBoostsBox");
  const sidePatienceFreezeAdBtn = document.getElementById("sidePatienceFreezeAdBtn");
  const sideTipBoostAdBtn = document.getElementById("sideTipBoostAdBtn");
  const sideFeverAdBtn = document.getElementById("sideFeverAdBtn");
  const sideVipWaveAdBtn = document.getElementById("sideVipWaveAdBtn");
  const startBoostAdBtn = document.getElementById("startBoostAdBtn");
  const mockRewardedAdOverlay = document.getElementById("mockRewardedAdOverlay");
  const adBannerSlot = document.getElementById("adBannerSlot");
  const adRewardsOverlay = document.getElementById("adRewardsOverlay");
  const adRewardsBtn = document.getElementById("adRewardsBtn");
  const adRewardsBadge = document.getElementById("adRewardsBadge");
  const adRewardsCloseBtn = document.getElementById("adRewardsCloseBtn");
  const adRewardsDailyPill = document.getElementById("adRewardsDailyPill");
  const adRewardsGuestNotice = document.getElementById("adRewardsGuestNotice");
  const adRewardsGrid = document.getElementById("adRewardsGrid");
  const luckyAdOfferPill = document.getElementById("luckyAdOfferPill");
  const luckyAdOfferText = document.getElementById("luckyAdOfferText");
  const luckyAdOfferClaimBtn = document.getElementById("luckyAdOfferClaimBtn");
  const luckyAdOfferCloseBtn = document.getElementById("luckyAdOfferCloseBtn");
  const radioBtn = document.getElementById("radioBtn");
  const themesBtn = document.getElementById("themesBtn");
  const featuresCloseBtn = document.getElementById("featuresCloseBtn");
  const missionsListEl = document.getElementById("missionsListEl");
  const skinsListEl = document.getElementById("skinsListEl");
  const achievementsListEl = document.getElementById("achievementsListEl");
  const cartNameInput = document.getElementById("cartNameInput");
  const quickChangeBtn = document.getElementById("quickChangeBtn");

  const phoneToggleBtn = document.getElementById("phoneToggleBtn");
  const phoneAlertBadge = document.getElementById("phoneAlertBadge");
  const phoneEtaChip = document.getElementById("phoneEtaChip");
  const supplyPhoneCloseBtn = document.getElementById("supplyPhoneCloseBtn");
  const supplyPhoneEls = {
    walletEl: document.getElementById("supplyPhoneWallet"),
    speedEl: document.getElementById("supplyPhoneSpeedTag"),
    deliveriesEl: document.getElementById("supplyPhoneDeliveries"),
    tabItemsBtn: document.getElementById("supplyTabItems"),
    tabBundlesBtn: document.getElementById("supplyTabBundles"),
    listEl: document.getElementById("supplyPhoneList"),
  };

  const coopTopBtn = document.getElementById("coopTopBtn");
  const coopStatusChip = document.getElementById("coopStatusChip");
  const startCoopBtn = document.getElementById("startCoopBtn");
  const pauseCoopBtn = document.getElementById("pauseCoopBtn");
  const coopModalStatusPill = document.getElementById("coopModalStatusPill");
  const coopErrorText = document.getElementById("coopErrorText");

  const coopTabs = document.getElementById("coopTabs");
  const coopViewHub = document.getElementById("coopViewHub");
  const coopViewHost = document.getElementById("coopViewHost");
  const coopViewJoin = document.getElementById("coopViewJoin");
  const coopViewRoster = document.getElementById("coopViewRoster");

  const coopNicknameInput = document.getElementById("coopNicknameInput");
  const coopStationSelect = document.getElementById("coopStationSelect");
  const hubHostBtn = document.getElementById("hubHostBtn");
  const hubJoinBtn = document.getElementById("hubJoinBtn");
  const hubQuickCopyBtn = document.getElementById("hubQuickCopyBtn");
  const hubFriendNameInput = document.getElementById("hubFriendNameInput");
  const hubFriendCodeInput = document.getElementById("hubFriendCodeInput");
  const hubAddFriendBtn = document.getElementById("hubAddFriendBtn");
  const savedFriendsList = document.getElementById("savedFriendsList");

  const hostRoomBtn = document.getElementById("hostRoomBtn");
  const hostCodeArea = document.getElementById("hostCodeArea");
  const coopRoomCodeText = document.getElementById("coopRoomCodeText");
  const copyCodeBtn = document.getElementById("copyCodeBtn");
  const copyInviteBtn = document.getElementById("copyInviteBtn");
  const hostRosterPreview = document.getElementById("hostRosterPreview");

  const joinCodeInput = document.getElementById("joinCodeInput");
  const joinRoomBtn = document.getElementById("joinRoomBtn");
  const saveFriendNameInput = document.getElementById("saveFriendNameInput");
  const saveFriendBtn = document.getElementById("saveFriendBtn");

  const coopSyncBanner = document.getElementById("coopSyncBanner");
  const inGameRosterList = document.getElementById("inGameRosterList");

  const coopStartShiftBtn = document.getElementById("coopStartShiftBtn");
  const coopNewCartBtn = document.getElementById("coopNewCartBtn");
  const coopResumeBtn = document.getElementById("coopResumeBtn");
  const activeCartLabel = document.getElementById("activeCartLabel");
  const cartsManageBtn = document.getElementById("cartsManageBtn");
  const newCartNameInput = document.getElementById("newCartNameInput");
  const newCartModeSelect = document.getElementById("newCartModeSelect");
  const createNewCartBtn = document.getElementById("createNewCartBtn");
  const cartsListEl = document.getElementById("cartsListEl");
  const cartsCloseBtn = document.getElementById("cartsCloseBtn");
  const coopReconnectBtn = document.getElementById("coopReconnectBtn");
  const coopLeaveBtn = document.getElementById("coopLeaveBtn");
  const coopBackBtn = document.getElementById("coopBackBtn");

  const hudSummaryChip = document.getElementById("hudSummaryChip");
  const sideShopToggleBtn = document.getElementById("sideShopToggleBtn");
  const affordableCountBadge = document.getElementById("affordableCountBadge");
  const sideUpgradesPanel = document.getElementById("sideUpgradesPanel");
  const sideShopList = document.getElementById("sideShopList");
  const sideShopWallet = document.getElementById("sideShopWallet");
  const sideShopCloseBtn = document.getElementById("sideShopCloseBtn");
  const sideResetBtn = document.getElementById("sideResetBtn");

  const deviceModeBtn = document.getElementById("deviceModeBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const devicePickerStart = document.getElementById("devicePickerStart");
  const langBtn = document.getElementById("langBtn");
  const startLangBtn = document.getElementById("startLangBtn");
  const startResetBtn = document.getElementById("startResetBtn");
  const muteBtn = document.getElementById("muteBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const startBtn = document.getElementById("startBtn");
  const startRushBtn = document.getElementById("startRushBtn");
  const resumeBtn = document.getElementById("resumeBtn");
  const pauseUpgradesBtn = document.getElementById("pauseUpgradesBtn");
  const pauseDeviceBtn = document.getElementById("pauseDeviceBtn");
  const restartPauseBtn = document.getElementById("restartPauseBtn");
  const quickNextDayBtn = document.getElementById("quickNextDayBtn");
  const luckyWheelBtn = document.getElementById("luckyWheelBtn");
  const charityBtn = document.getElementById("charityBtn");
  const openShopBtn = document.getElementById("openShopBtn");
  const nextDayBtn = document.getElementById("nextDayBtn");

  const dayCompleteTitle = document.getElementById("dayCompleteTitle");
  const dayCompleteSubtitle = document.getElementById("dayCompleteSubtitle");
  const dayEarnedVal = document.getElementById("dayEarnedVal");
  const dayBowlsVal = document.getElementById("dayBowlsVal");
  const dayWalletVal = document.getElementById("dayWalletVal");

  const soundFX = new SoundFX();
  const particles = new ParticleSystem();
  const counter = new CounterStation();
  const customers = new CustomerManager();
  const helpers = new HelperCrew();
  const supply = new SupplyPhone();
  const events = new StreetEventManager();
  const features = new ShopFeatures();
  window.KosharyShop._hasDessertsUnlocked = () => counter.hasAnyDessertUnlocked();
  const shop = new UpgradeShop(
    document.getElementById("shopGrid"),
    document.getElementById("shopWallet"),
    soundFX
  );

  // --- Online Co-op & Friends Hub Manager (PeerJS P2P) ---
  let coop = null;
  let activeCoopTab = "hub";

  function getStationLabel(station) {
    if (station === "prep") return I18n.t("stationPrep");
    if (station === "serve") return I18n.t("stationServe");
    return I18n.t("stationAll");
  }

  function setCoopTab(tabName) {
    activeCoopTab = ["hub", "host", "join", "roster"].includes(tabName) ? tabName : "hub";
    const map = {
      hub: coopViewHub,
      host: coopViewHost,
      join: coopViewJoin,
      roster: coopViewRoster,
    };
    Object.entries(map).forEach(([k, el]) => {
      if (el) el.classList.toggle("active", k === activeCoopTab);
    });
    if (coopTabs && typeof coopTabs.querySelectorAll === "function") {
      coopTabs.querySelectorAll("[data-coop-tab]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-coop-tab") === activeCoopTab);
      });
    }
    renderSavedFriends();
    renderCoopRosters();
  }

  let editingFriendCode = null;

  function renderSavedFriends() {
    if (!savedFriendsList) return;
    const friends = CoopManager.getSavedFriends();
    savedFriendsList.innerHTML = "";
    if (friends.length === 0) {
      const empty = document.createElement("div");
      empty.className = "saved-friend-row";
      empty.textContent = I18n.t("coopNoSavedFriends");
      savedFriendsList.appendChild(empty);
      return;
    }

    for (const f of friends) {
      const row = document.createElement("div");
      row.className = "saved-friend-row";

      const meta = document.createElement("div");
      meta.className = "saved-friend-meta";

      const favBtn = document.createElement("button");
      favBtn.type = "button";
      favBtn.className = `ui-btn fav-btn${f.favorite ? " is-fav" : ""}`;
      favBtn.title = I18n.t("coopFavoriteToggle");
      favBtn.textContent = f.favorite ? "★" : "☆";
      favBtn.addEventListener("click", () => {
        CoopManager.toggleFavoriteFriend(f.code);
        renderSavedFriends();
      });
      meta.appendChild(favBtn);

      if (editingFriendCode === f.code) {
        const renameInput = document.createElement("input");
        renameInput.type = "text";
        renameInput.maxLength = 20;
        renameInput.className = "friend-rename-input";
        renameInput.value = f.name;
        const saveRenameBtn = document.createElement("button");
        saveRenameBtn.type = "button";
        saveRenameBtn.className = "ui-btn";
        saveRenameBtn.textContent = "✓";
        saveRenameBtn.addEventListener("click", () => {
          CoopManager.renameFriend(f.code, renameInput.value);
          editingFriendCode = null;
          renderSavedFriends();
        });
        meta.appendChild(renameInput);
        meta.appendChild(saveRenameBtn);
      } else {
        const nameEl = document.createElement("strong");
        nameEl.textContent = f.name;
        meta.appendChild(nameEl);
      }

      const codeEl = document.createElement("span");
      codeEl.className = "friend-code-tag";
      codeEl.textContent = f.code;
      meta.appendChild(codeEl);

      const btns = document.createElement("div");
      btns.className = "saved-friend-btns";

      const joinBtn = document.createElement("button");
      joinBtn.type = "button";
      joinBtn.className = "ui-btn";
      joinBtn.textContent = I18n.t("coopQuickJoin");
      joinBtn.addEventListener("click", () => {
        soundFX.unlock();
        if (joinCodeInput) joinCodeInput.value = f.code;
        setCoopTab("join");
        coop.joinRoom(f.code);
      });

      const renameBtn = document.createElement("button");
      renameBtn.type = "button";
      renameBtn.className = "ui-btn";
      renameBtn.title = I18n.t("coopRenameFriend");
      renameBtn.textContent = "✏️";
      renameBtn.addEventListener("click", () => {
        editingFriendCode = editingFriendCode === f.code ? null : f.code;
        renderSavedFriends();
      });

      const copyFBtn = document.createElement("button");
      copyFBtn.type = "button";
      copyFBtn.className = "ui-btn";
      copyFBtn.title = I18n.t("coopCopyCode");
      copyFBtn.textContent = "📋";
      copyFBtn.addEventListener("click", () => {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(f.code).catch(() => {});
        }
        copyFBtn.textContent = "✓";
        setTimeout(() => { copyFBtn.textContent = "📋"; }, 1200);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "danger-btn small-btn";
      delBtn.textContent = I18n.t("coopRemoveFriend");
      delBtn.addEventListener("click", () => {
        if (editingFriendCode === f.code) editingFriendCode = null;
        CoopManager.removeFriend(f.code);
        renderSavedFriends();
      });

      btns.appendChild(joinBtn);
      btns.appendChild(renameBtn);
      btns.appendChild(copyFBtn);
      btns.appendChild(delBtn);
      row.appendChild(meta);
      row.appendChild(btns);
      savedFriendsList.appendChild(row);
    }
  }

  function renderCoopRosters() {
    if (!coop) return;
    const myRoleLabel =
      coop.role === "guest" ? I18n.t("coopRoleGuest") : I18n.t("coopRoleHost");
    const myName =
      coop.localProfile.name ||
      (coop.role === "guest" ? I18n.t("coopDefaultGuestName") : I18n.t("coopDefaultHostName"));

    const entries = [
      {
        name: myName,
        roleLabel: myRoleLabel,
        station: coop.localProfile.station,
        online: true,
      },
    ];

    if (coop.isConnected()) {
      const pRole =
        coop.role === "host" ? I18n.t("coopRoleGuest") : I18n.t("coopRoleHost");
      const pName =
        (coop.partnerProfile && coop.partnerProfile.name) ||
        (coop.role === "host" ? I18n.t("coopDefaultGuestName") : I18n.t("coopDefaultHostName"));
      entries.push({
        name: pName,
        roleLabel: pRole,
        station: (coop.partnerProfile && coop.partnerProfile.station) || "all",
        online: true,
        isPartner: true,
      });
    }

    const fillRoster = (container) => {
      if (!container) return;
      container.innerHTML = "";
      for (const item of entries) {
        const row = document.createElement("div");
        row.className = "roster-row";

        const meta = document.createElement("div");
        meta.className = "roster-meta";
        const strong = document.createElement("strong");
        strong.textContent = item.name;
        const rTag = document.createElement("span");
        rTag.className = "role-tag";
        rTag.textContent = item.roleLabel;
        meta.appendChild(strong);
        meta.appendChild(rTag);

        const rightBox = document.createElement("div");
        rightBox.className = "saved-friend-btns";

        const stTag = document.createElement("span");
        stTag.className = "role-tag";
        stTag.textContent = getStationLabel(item.station);
        rightBox.appendChild(stTag);

        if (item.isPartner && coop.roomCode) {
          const alreadySaved = CoopManager.getSavedFriends().some((f) => f.code === coop.roomCode);
          const addBtn = document.createElement("button");
          addBtn.type = "button";
          addBtn.className = alreadySaved ? "ui-btn" : "primary-btn";
          addBtn.textContent = alreadySaved ? I18n.t("carts.partnerAddedBadge") : I18n.t("carts.addPartnerBtn");
          addBtn.disabled = alreadySaved;
          addBtn.addEventListener("click", () => {
            CoopManager.saveFriend(item.name, coop.roomCode);
            renderSavedFriends();
            renderCoopRosters();
          });
          rightBox.appendChild(addBtn);
        }

        row.appendChild(meta);
        row.appendChild(rightBox);
        container.appendChild(row);
      }
    };

    fillRoster(hostRosterPreview);
    fillRoster(inGameRosterList);

    if (coopSyncBanner) {
      coopSyncBanner.textContent = coop.isConnected()
        ? I18n.t("coopSyncLive", { day: game.day, wallet: game.wallet })
        : I18n.t("coopSyncWaiting");
    }

    if (typeof document !== "undefined" && typeof document.querySelectorAll === "function") {
      document.querySelectorAll("[data-station-choice]").forEach((btn) => {
        btn.classList.toggle(
          "active",
          btn.getAttribute("data-station-choice") === coop.localProfile.station
        );
      });
    }
  }

  function updateCoopUI(status, role, code, detail = "") {
    const label = I18n.t(`coopStatus.${status || "off"}`);
    if (coopStatusChip) {
      coopStatusChip.hidden = role === "solo" && status === "off";
      coopStatusChip.textContent =
        code && role !== "solo" ? `${label} (${code})` : label;
      coopStatusChip.className = `coop-status-chip status-${status || "off"}`;
    }
    if (coopModalStatusPill) {
      coopModalStatusPill.textContent =
        code && role !== "solo" ? `${label} • ${code}` : label;
      coopModalStatusPill.className = `coop-status-pill status-${status || "off"}`;
    }
    if (coopErrorText) {
      coopErrorText.hidden = !detail;
      if (detail) {
        const errKey = `coopErrors.${detail}`;
        const translated = I18n.t(errKey);
        coopErrorText.textContent = translated === errKey ? I18n.t("coopErrors.network") : translated;
      } else {
        coopErrorText.textContent = "";
      }
    }
    if (hostCodeArea) {
      hostCodeArea.hidden = !(role === "host" && code);
    }
    if (hubQuickCopyBtn) {
      hubQuickCopyBtn.hidden = !(role === "host" && code);
    }
    if (coopRoomCodeText && code) {
      coopRoomCodeText.textContent = code;
    }
    if (coopNewCartBtn) {
    coopNewCartBtn.addEventListener("click", () => {
      initCoopRoomState(true);
      if (coop && coop.role === "host" && coop.isConnected()) {
        coop.maybeSendSnapshot(buildSnapshot(), true);
      }
    });
  }

  if (cartsManageBtn) {
    cartsManageBtn.addEventListener("click", () => {
      renderCartsUI();
      showOverlay(cartsOverlay);
    });
  }
  if (cartsCloseBtn) {
    cartsCloseBtn.addEventListener("click", () => showOverlay(startOverlay));
  }
  if (createNewCartBtn) {
    const triggerNewCart = () => {
      const name = newCartNameInput ? newCartNameInput.value : "";
      const mode = newCartModeSelect ? newCartModeSelect.value : "solo";
      createNewSoloCart(name, mode);
      if (newCartNameInput) newCartNameInput.value = "";
      if (mode === "coop") {
        const st = loadCartStore();
        const active = getActiveCartMeta(st);
        const targetCode = (active && active.roomCode) || CoopManager.generateCode();
        if (coop && coop.isConnected()) {
          initCoopRoomState(false);
          coop.maybeSendSnapshot(buildSnapshot(), true);
          openCoopModal("roster");
        } else {
          initCoopRoomState(false);
          coop.hostRoom(targetCode);
          openCoopModal("host");
        }
      } else {
        showOverlay(startOverlay);
      }
    };
    createNewCartBtn.addEventListener("click", triggerNewCart);
    if (newCartNameInput) {
      newCartNameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          triggerNewCart();
        }
      });
    }
  }

  if (coopStartShiftBtn) {
      coopStartShiftBtn.hidden = !(role === "host" && (status === "connected" || status === "waiting"));
    }
    if (coopResumeBtn) {
      coopResumeBtn.hidden = game.state !== STATE.PLAYING;
    }
    if (coopReconnectBtn) {
      coopReconnectBtn.hidden = !(role !== "solo" && (status === "disconnected" || status === "error"));
    }
    if (coopLeaveBtn) {
      coopLeaveBtn.hidden = role === "solo";
    }
    renderCoopRosters();
  }

  coop = new CoopManager({
    onStatusChange: updateCoopUI,
    onRosterChange: renderCoopRosters,
    onPeerConnected: (role) => {
      if (role === "host") {
        coop.maybeSendSnapshot(buildSnapshot(), true);
      }
      if (coopOverlay && coopOverlay.classList.contains("active")) {
        setCoopTab("roster");
      }
    },
    onMessage: (msg) => {
      if (coop.role === "host" && msg.type === "action" && msg.action) {
        executeAction(msg.action, true);
      } else if (coop.role === "guest" && msg.type === "snapshot" && msg.snapshot) {
        applySnapshot(msg.snapshot);
      } else if (coop.role === "guest" && msg.type === "sfx" && msg.method) {
        if (typeof soundFX[msg.method] === "function") soundFX[msg.method]();
      } else if (msg.type === "heart_recovered") {
        const cx = view.isPortrait ? 270 : 512;
        const cy = view.isPortrait ? 190 : 150;
        particles.addReaction(cx, cy, I18n.t("ads.recoveredCoopToast", { name: msg.by || "Partner" }), "#38d399", 1.15);
        soundFX.playUpgrade();
      } else if (coop.role === "guest" && msg.type === "heart_recovery_denied") {
        const cx = view.isPortrait ? 270 : 512;
        const cy = view.isPortrait ? 190 : 150;
        particles.addReaction(cx, cy, I18n.t("ads.coopDeniedToast"), "#ff9f1c", 1.0);
      }
    },
  });

  const STATE = {
    MENU: "MENU",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    DAY_COMPLETE: "DAY_COMPLETE",
    SHOP: "SHOP",
  };

  function defaultUpgrades() {
    const map = {};
    for (const u of CONFIG.UPGRADES || []) {
      map[u.id] = 0;
    }
    return map;
  }

  const game = {
    state: STATE.MENU,
    day: 1,
    dayTimeLeft: CONFIG.DAY_DURATION,
    dayCash: 0,
    dayGoal: CONFIG.getDayGoal(1),
    dayBowls: 0,
    wallet: 0,
    totalCash: 0,
    bestCash: 0,
    bestRushScore: 0,
    rating: (CONFIG.RATING && CONFIG.RATING.START) || 3.0,
    shopTier: 1,
    rushMode: false,
    rushStrikes: 0,
    rushRecoveriesUsed: 0,
    heartRecoveryOffer: null,
    coopAllowHeartRecovery: true,
    combo: 0,
    goalBonusClaimed: false,
    hasSavedRun: false,
    deviceMode: "laptop",
    shopOpenedFromPause: false,
    coopReturnOverlay: null,
    upgrades: defaultUpgrades(),
    shakeTimer: 0,
    bgTime: 0,
  };

  // Drag-and-drop state
  const drag = {
    active: false,
    kind: null,
    slotIndex: -1,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
  };

  // --- Device Mode & Safe Fullscreen ---
  const DEVICE_MODES = ["laptop", "tablet", "mobile"];

  function detectDefaultDevice() {
    const w = typeof window !== "undefined" ? window.innerWidth || 1024 : 1024;
    if (w <= 640) return "mobile";
    if (w <= 1024) return "tablet";
    return "laptop";
  }

  function loadDeviceMode() {
    try {
      const saved = localStorage.getItem(DEVICE_KEY);
      if (DEVICE_MODES.includes(saved)) return saved;
    } catch (_) {}
    return detectDefaultDevice();
  }

  function getDeviceLabel(mode) {
    if (mode === "mobile") return I18n.t("deviceMobile");
    if (mode === "tablet") return I18n.t("deviceTablet");
    return I18n.t("deviceLaptop");
  }

  function applyDeviceMode(mode) {
    if (!DEVICE_MODES.includes(mode)) mode = "laptop";
    game.deviceMode = mode;
    try {
      localStorage.setItem(DEVICE_KEY, mode);
    } catch (_) {}

    if (typeof document !== "undefined" && document.documentElement && document.documentElement.setAttribute) {
      document.documentElement.setAttribute("data-device", mode);
    }
    if (deviceModeBtn) {
      deviceModeBtn.textContent = getDeviceLabel(mode);
    }
    if (pauseDeviceBtn) {
      pauseDeviceBtn.textContent = getDeviceLabel(mode);
    }
    if (devicePickerStart && typeof devicePickerStart.querySelectorAll === "function") {
      devicePickerStart.querySelectorAll("[data-device-choice]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-device-choice") === mode);
      });
    }
    syncStageControls();
    syncCanvasResolution();
  }

  function isFullscreenActive() {
    if (typeof document === "undefined") return false;
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  // Viewport & DPR mapping state (adapts seamlessly to Portrait 540xH & Landscape 1024x600)
  const view = {
    vw: CONFIG.CANVAS_WIDTH,
    vh: CONFIG.CANVAS_HEIGHT,
    dpr: 1,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    isPortrait: false,
    worldW: CONFIG.CANVAS_WIDTH,
    worldH: CONFIG.CANVAS_HEIGHT,
    left: 0,
    right: CONFIG.CANVAS_WIDTH,
    top: 0,
    bottom: CONFIG.CANVAS_HEIGHT,
  };

  function syncStageControls() {
    const isFs = isFullscreenActive();
    const showPurePause =
      game.state === STATE.PLAYING && (game.deviceMode === "mobile" || isFs);
    if (stagePauseBtn) {
      stagePauseBtn.hidden = !showPurePause;
    }
    if (stageExitFsBtn) {
      stageExitFsBtn.hidden = !isFs;
    }
    if (phoneToggleBtn) {
      phoneToggleBtn.hidden = game.state !== STATE.PLAYING;
    }
  }

  function enterFullscreenSafe() {
    try {
      // Fullscreen ONLY the game stage so no top bar, side upgrades panel, or footer appear
      toggleSidePanel(false);
      const target = stageWrapper || shopShell || document.documentElement;
      if (!target || isFullscreenActive()) return;
      const req = target.requestFullscreen || target.webkitRequestFullscreen;
      if (typeof req === "function") {
        const res = req.call(target);
        if (res && typeof res.then === "function") {
          res
            .then(() => {
              if (
                game.deviceMode === "mobile" &&
                typeof screen !== "undefined" &&
                screen.orientation &&
                typeof screen.orientation.lock === "function"
              ) {
                screen.orientation.lock("landscape").catch(() => {});
              }
            })
            .catch(() => {});
        }
      }
    } catch (_) {}
  }

  function exitFullscreenSafe() {
    try {
      if (!isFullscreenActive()) return;
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (typeof exit === "function") {
        const res = exit.call(document);
        if (res && typeof res.catch === "function") res.catch(() => {});
      }
    } catch (_) {}
  }

  function toggleFullscreen() {
    if (isFullscreenActive()) {
      exitFullscreenSafe();
    } else {
      enterFullscreenSafe();
    }
  }

  function syncFullscreenState() {
    const active = isFullscreenActive();
    if (stageWrapper) {
      stageWrapper.classList.toggle("is-fullscreen", active);
    }
    if (shopShell) {
      shopShell.classList.toggle("is-fullscreen", active);
    }
    if (fullscreenBtn) {
      fullscreenBtn.textContent = active ? I18n.t("fullscreenExit") : I18n.t("fullscreenEnter");
    }
    if (Ads) {
      if (active) Ads.hideBanner();
      else Ads.showBanner();
    }
    syncStageControls();
    syncCanvasResolution();
  }

  // --- HiDPI / Retina + Portrait/Landscape Native Mobile Canvas Scaling ---
  function syncCanvasResolution() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect =
      typeof canvas.getBoundingClientRect === "function"
        ? canvas.getBoundingClientRect()
        : null;
    const vw = rect && rect.width > 0 ? rect.width : CONFIG.CANVAS_WIDTH;
    const vh = rect && rect.height > 0 ? rect.height : CONFIG.CANVAS_HEIGHT;

    const targetW = Math.round(vw * dpr);
    const targetH = Math.round(vh * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const isPortrait = vh > vw * 1.05;
    const worldW = isPortrait ? 540 : CONFIG.CANVAS_WIDTH;
    const scale = isPortrait ? vw / 540 : Math.min(vw / CONFIG.CANVAS_WIDTH, vh / CONFIG.CANVAS_HEIGHT);
    const worldH = Math.max(isPortrait ? 820 : CONFIG.CANVAS_HEIGHT, Math.round(vh / scale));

    view.vw = vw;
    view.vh = vh;
    view.dpr = dpr;
    view.isPortrait = isPortrait;
    view.worldW = worldW;
    view.worldH = worldH;
    view.scale = scale;
    view.offsetX = (vw - worldW * scale) / 2;
    view.offsetY = isPortrait ? 0 : (vh - CONFIG.CANVAS_HEIGHT * scale) / 2;
    view.left = -view.offsetX / scale;
    view.right = (vw - view.offsetX) / scale;
    view.top = -view.offsetY / scale;
    view.bottom = (vh - view.offsetY) / scale;

    counter.setLayout(isPortrait, worldW, worldH);
    customers.setLayout(isPortrait, worldH, game ? game.upgrades : {});
    helpers.setLayout(isPortrait, worldH);

    if (typeof ctx.setTransform === "function") {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  // --- Safe Auto-Save & Multi-Cart Persistence (Solo carts & Co-op cart strictly isolated) ---
  function buildSavePayload() {
    return {
      playerId: PLAYER_ID,
      day: game.day,
      wallet: game.wallet,
      totalCash: game.totalCash,
      bestCash: game.bestCash,
      bestRushScore: game.bestRushScore,
      rating: Number(game.rating.toFixed(2)),
      combo: game.combo,
      upgrades: { ...game.upgrades },
      muted: soundFX.muted,
      stock: counter.getStockSnapshot(),
      deliveries: supply.serialize(),
      features: features.serializeSave(),
      ads: Ads ? Ads.serialize() : undefined,
    };
  }

  function applySavePayload(data) {
    game.day = Math.max(1, Number(data.day) || 1);
    game.wallet = Math.max(0, Number(data.wallet) || 0);
    game.totalCash = Math.max(0, Number(data.totalCash) || 0);
    game.bestCash = Math.max(game.bestCash, Number(data.bestCash) || 0);
    game.bestRushScore = Math.max(0, Number(data.bestRushScore) || 0);
    game.rating = Math.max(
      1.0,
      Math.min(5.0, Number(data.rating) || ((CONFIG.RATING && CONFIG.RATING.START) || 3.0))
    );
    game.shopTier = CONFIG.getShopTier(game.totalCash).tier;
    game.combo = Math.max(0, Number(data.combo) || 0);
    game.upgrades = { ...defaultUpgrades(), ...(data.upgrades || {}) };
    counter.syncUpgradeLevels(game.upgrades);
    if (data.stock && typeof data.stock === "object") {
      counter.applyStockSnapshot(data.stock);
    }
    if (Array.isArray(data.deliveries)) {
      supply.hydrate(data.deliveries);
    }
    if (data.features) {
      features.hydrateSave(data.features);
    }
    if (data.ads && Ads) {
      Ads.hydrate(data.ads);
    }
    if (data.muted) {
      soundFX.muted = true;
    }
    game.dayGoal = CONFIG.getDayGoal(game.day);
    game.hasSavedRun =
      game.day > 1 ||
      game.wallet > 0 ||
      game.totalCash > 0 ||
      Object.values(game.upgrades).some((v) => v > 0);
  }

  function loadCartStore() {
    try {
      const raw = localStorage.getItem(CARTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.carts) && parsed.carts.length > 0) {
          return parsed;
        }
      }
    } catch (_) {}
    let legacyData = null;
    try {
      const rawSave = localStorage.getItem(SAVE_KEY) || localStorage.getItem("ostaKosharySaveV1");
      if (rawSave) legacyData = JSON.parse(rawSave);
    } catch (_) {}
    const initialCart = {
      id: "cart_1",
      name: (legacyData && legacyData.features && legacyData.features.cartName) || "",
      day: (legacyData && Number(legacyData.day)) || 1,
      wallet: (legacyData && Number(legacyData.wallet)) || 0,
      updatedAt: Date.now(),
      data: legacyData || null,
    };
    const store = { activeId: initialCart.id, carts: [initialCart] };
    try {
      localStorage.setItem(CARTS_KEY, JSON.stringify(store));
    } catch (_) {}
    return store;
  }

  function saveCartStore(store) {
    try {
      localStorage.setItem(CARTS_KEY, JSON.stringify(store));
    } catch (_) {}
  }

  function getActiveCartMeta(store) {
    return store.carts.find((c) => c.id === store.activeId) || store.carts[0];
  }

  function hasSavedCoopCart() {
    try {
      const raw = localStorage.getItem(COOP_SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw);
      return Boolean(d && (d.day > 1 || d.wallet > 0 || d.totalCash > 0));
    } catch (_) {
      return false;
    }
  }

  function renderCartsUI() {
    const store = loadCartStore();
    const active = getActiveCartMeta(store);
    const activeIdx = Math.max(0, store.carts.indexOf(active)) + 1;
    const activeName =
      (features.cartName && features.cartName.trim()) ||
      (active && active.name) ||
      I18n.t("carts.defaultName", { n: activeIdx });
    const activeMode = (active && active.mode) === "coop" ? "coop" : "solo";
    const modeIcon = activeMode === "coop" ? "🤝" : "👤";
    if (activeCartLabel) {
      activeCartLabel.textContent = `${modeIcon} ${activeName} • ${I18n.t("carts.meta", {
        day: game.day,
        wallet: game.wallet,
      })}`;
    }
    if (coopNewCartBtn) {
      coopNewCartBtn.hidden = !(coop && coop.role === "host" && hasSavedCoopCart());
    }
    if (!cartsListEl) return;
    cartsListEl.innerHTML = "";
    store.carts.forEach((cart, idx) => {
      const isCurrent = cart.id === store.activeId;
      const cMode = cart.mode === "coop" ? "coop" : "solo";
      const row = document.createElement("div");
      row.className = "saved-friend-row";

      const meta = document.createElement("div");
      meta.className = "saved-friend-meta";
      const cName =
        (isCurrent && features.cartName && features.cartName.trim()) ||
        (cart.data && cart.data.features && cart.data.features.cartName && cart.data.features.cartName.trim()) ||
        cart.name ||
        I18n.t("carts.defaultName", { n: idx + 1 });
      const cDay = isCurrent ? game.day : (cart.data && cart.data.day) || cart.day || 1;
      const cWallet = isCurrent ? game.wallet : (cart.data && cart.data.wallet) || cart.wallet || 0;
      const modeLabel = cMode === "coop" ? I18n.t("carts.modeCoop") : I18n.t("carts.modeSolo");
      const strong = document.createElement("strong");
      strong.textContent = `${cName} (${modeLabel})`;
      const sub = document.createElement("span");
      sub.className = "saved-friend-code";
      sub.textContent = I18n.t("carts.meta", { day: cDay, wallet: cWallet });
      meta.appendChild(strong);
      meta.appendChild(sub);

      const btns = document.createElement("div");
      btns.className = "saved-friend-btns";
      if (cMode === "coop") {
        const hostBtn = document.createElement("button");
        hostBtn.type = "button";
        hostBtn.className = "primary-btn";
        hostBtn.textContent = I18n.t("carts.coopPlayBtn");
        hostBtn.addEventListener("click", () => {
          switchSoloCart(cart.id);
          try {
            if (cart.data) localStorage.setItem(COOP_SAVE_KEY, JSON.stringify(cart.data));
          } catch (_) {}
          if (coop && coop.isConnected()) {
            initCoopRoomState(false);
            coop.maybeSendSnapshot(buildSnapshot(), true);
            openCoopModal("roster");
          } else {
            const targetCode = cart.roomCode || CoopManager.generateCode();
            if (!cart.roomCode) {
              const st = loadCartStore();
              const target = st.carts.find((c) => c.id === cart.id);
              if (target) {
                target.roomCode = targetCode;
                saveCartStore(st);
              }
            }
            initCoopRoomState(false);
            coop.hostRoom(targetCode);
            openCoopModal("host");
          }
        });
        btns.appendChild(hostBtn);
      }
      const selBtn = document.createElement("button");
      selBtn.type = "button";
      selBtn.className = isCurrent ? "primary-btn" : "ui-btn";
      selBtn.textContent = isCurrent ? I18n.t("carts.activeBadge") : I18n.t("carts.selectBtn");
      selBtn.disabled = isCurrent;
      selBtn.addEventListener("click", () => switchSoloCart(cart.id));
      btns.appendChild(selBtn);

      if (store.carts.length > 1) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "danger-btn small-btn";
        delBtn.textContent = I18n.t("carts.deleteBtn");
        delBtn.addEventListener("click", () => deleteSoloCart(cart.id));
        btns.appendChild(delBtn);
      }

      row.appendChild(meta);
      row.appendChild(btns);
      cartsListEl.appendChild(row);
    });
  }

  function switchSoloCart(cartId) {
    if (coop && coop.isActive()) return;
    saveProgress();
    const store = loadCartStore();
    if (!store.carts.some((c) => c.id === cartId)) return;
    store.activeId = cartId;
    saveCartStore(store);
    loadProgress();
    counter.resetDay(game.upgrades, true);
    counter.setLayout(view.isPortrait, view.worldW, view.worldH);
    refreshAllTexts();
    renderCartsUI();
  }

  function createNewSoloCart(customName = "", mode = "solo") {
    if (coop && coop.isActive()) return;
    saveProgress();
    const store = loadCartStore();
    const cleanMode = mode === "coop" ? "coop" : "solo";
    const cleanName = String(customName || "").trim().slice(0, 22);
    const newId = `cart_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const upgrades = defaultUpgrades();
    if (cleanMode === "coop") upgrades.extraSlot = 1;
    const newCart = {
      id: newId,
      mode: cleanMode,
      roomCode: cleanMode === "coop" ? CoopManager.generateCode() : "",
      name: cleanName,
      day: 1,
      wallet: 0,
      updatedAt: Date.now(),
      data: {
        playerId: PLAYER_ID,
        day: 1,
        wallet: 0,
        totalCash: 0,
        bestCash: game.bestCash,
        bestRushScore: game.bestRushScore,
        rating: (CONFIG.RATING && CONFIG.RATING.START) || 3.0,
        combo: 0,
        upgrades,
        muted: soundFX.muted,
        features: { cartName: cleanName },
      },
    };
    store.carts.push(newCart);
    if (store.carts.length > 8) store.carts.shift();
    store.activeId = newId;
    saveCartStore(store);
    if (cleanMode === "coop") {
      try {
        localStorage.setItem(COOP_SAVE_KEY, JSON.stringify(newCart.data));
      } catch (_) {}
    }
    loadProgress();
    counter.resetDay(game.upgrades, false);
    counter.setLayout(view.isPortrait, view.worldW, view.worldH);
    refreshAllTexts();
    renderCartsUI();
  }

  function deleteSoloCart(cartId) {
    if (coop && coop.isActive()) return;
    const store = loadCartStore();
    if (store.carts.length <= 1) return;
    store.carts = store.carts.filter((c) => c.id !== cartId);
    if (store.activeId === cartId) {
      store.activeId = store.carts[0].id;
    }
    saveCartStore(store);
    loadProgress();
    counter.resetDay(game.upgrades, true);
    counter.setLayout(view.isPortrait, view.worldW, view.worldH);
    refreshAllTexts();
    renderCartsUI();
  }

  function saveProgress() {
    if (coop && coop.role === "guest") return;
    try {
      const payload = buildSavePayload();
      if (coop && coop.role === "host") {
        localStorage.setItem(COOP_SAVE_KEY, JSON.stringify(payload));
        const store = loadCartStore();
        const active = getActiveCartMeta(store);
        if (active && active.mode === "coop") {
          active.name = (features.cartName && features.cartName.trim()) || active.name || "";
          active.day = game.day;
          active.wallet = game.wallet;
          active.updatedAt = Date.now();
          active.data = payload;
          saveCartStore(store);
        }
        return;
      }
      const store = loadCartStore();
      const active = getActiveCartMeta(store);
      if (active) {
        active.name = (features.cartName && features.cartName.trim()) || active.name || "";
        active.day = game.day;
        active.wallet = game.wallet;
        active.updatedAt = Date.now();
        active.data = payload;
      }
      saveCartStore(store);
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      localStorage.setItem(BEST_KEY, String(game.bestCash));
      game.hasSavedRun =
        game.day > 1 ||
        game.wallet > 0 ||
        game.totalCash > 0 ||
        Object.values(game.upgrades).some((v) => v > 0);
    } catch (_) {
      // Ignore storage quota/privacy-mode errors gracefully
    }
  }

  function loadProgress() {
    game.day = 1;
    game.dayTimeLeft = CONFIG.DAY_DURATION;
    game.dayCash = 0;
    game.dayGoal = CONFIG.getDayGoal(1);
    game.dayBowls = 0;
    game.wallet = 0;
    game.totalCash = 0;
    game.bestCash = 0;
    game.combo = 0;
    game.feverTimer = 0;
    counter.feverActive = false;
    game.upgrades = defaultUpgrades();
    game.hasSavedRun = false;
    supply.reset();
    features.cartName = "";

    try {
      const scopedBest = Number(localStorage.getItem(BEST_KEY) || 0);
      const legacyBest = Number(localStorage.getItem("ostaKosharyBestCash") || 0);
      game.bestCash = Math.max(scopedBest, legacyBest);

      const store = loadCartStore();
      const active = getActiveCartMeta(store);
      const data = active && active.data;
      if (!data || typeof data !== "object") {
        counter.syncUpgradeLevels(game.upgrades);
        return;
      }
      applySavePayload(data);
    } catch (_) {
      // Corrupt save fallback
    }
  }

  /** Initializes a Co-op room session (loads separate Co-op save or starts fresh) without touching Solo carts. */
  function initCoopRoomState(forceFresh = false) {
    game.day = 1;
    game.dayTimeLeft = CONFIG.DAY_DURATION;
    game.dayCash = 0;
    game.dayGoal = CONFIG.getDayGoal(1);
    game.dayBowls = 0;
    game.wallet = 0;
    game.totalCash = 0;
    game.rating = (CONFIG.RATING && CONFIG.RATING.START) || 3.0;
    game.shopTier = 1;
    game.rushMode = false;
    game.rushStrikes = 0;
    game.rushRecoveriesUsed = 0;
    game.heartRecoveryOffer = null;
    game.coopAllowHeartRecovery = true;
    game.combo = 0;
    game.feverTimer = 0;
    counter.feverActive = false;
    game.goalBonusClaimed = false;
    game.upgrades = defaultUpgrades();
    supply.reset();

    let loadedCoop = false;
    if (!forceFresh) {
      try {
        const rawCoop = localStorage.getItem(COOP_SAVE_KEY);
        if (rawCoop) {
          const data = JSON.parse(rawCoop);
          if (data && typeof data === "object") {
            applySavePayload(data);
            loadedCoop = true;
          }
        }
      } catch (_) {}
    }

    if ((game.upgrades.extraSlot || 0) < 1) {
      game.upgrades.extraSlot = 1; // Co-op always has at least 2 prep bowls (upgradeable to 3)
    }
    counter.resetDay(game.upgrades, loadedCoop);
    counter.setLayout(view.isPortrait, view.worldW, view.worldH);
    customers.resetDay();
    helpers.resetDay();
    events.reset(false);
    particles.clear();
    if (forceFresh) {
      try {
        localStorage.setItem(COOP_SAVE_KEY, JSON.stringify(buildSavePayload()));
      } catch (_) {}
    }
    updateSummaryChip();
    renderSidePanel();
    renderCartsUI();
  }

  function resetAllProgress(stayInMenu = false) {
    game.day = 1;
    game.wallet = 0;
    game.totalCash = 0;
    game.combo = 0;
    game.feverTimer = 0;
    counter.feverActive = false;
    game.upgrades = defaultUpgrades();
    game.hasSavedRun = false;
    saveProgress();
    if (stayInMenu) {
      game.dayGoal = CONFIG.getDayGoal(1);
      game.dayCash = 0;
      counter.resetDay(game.upgrades, false);
      customers.resetDay();
      helpers.resetDay();
      supply.reset();
      refreshAllTexts();
      game.state = STATE.MENU;
      showOverlay(startOverlay);
    } else {
      startDay(1);
    }
  }

  function showOverlay(target) {
    [startOverlay, pauseOverlay, dayCompleteOverlay, shopOverlay, coopOverlay, supplyPhoneOverlay, featuresOverlay, heartRecoveryOverlay, adRewardsOverlay, cartsOverlay].forEach(
      (ov) => ov && ov.classList.toggle("active", ov === target)
    );
    if (target) hideLuckyOfferPill();
    syncStageControls();
  }

  function renderFeaturesDrawer() {
    if (cartNameInput) cartNameInput.value = features.cartName || "";
    features.renderDrawer(skinsListEl, missionsListEl, game.wallet, (skinId) => {
      if (features.buyOrEquipSkin(skinId, game, soundFX)) {
        saveProgress();
        renderFeaturesDrawer();
        renderSidePanel();
      }
    }, achievementsListEl);
  }

  function syncRadioLabel() {
    if (radioBtn) radioBtn.textContent = I18n.t(`radio.${soundFX.radioMode || "off"}`);
  }

  function syncQuickChangeBtn() {
    if (!quickChangeBtn) return;
    if (features.quickChange && game.state === STATE.PLAYING) {
      quickChangeBtn.hidden = false;
      quickChangeBtn.textContent = I18n.t("quickChange.prompt", {
        paid: features.quickChange.paid,
        change: features.quickChange.change,
      });
    } else {
      quickChangeBtn.hidden = true;
    }
  }

  function isSupplyPhoneOpen() {
    return Boolean(supplyPhoneOverlay && supplyPhoneOverlay.classList.contains("active"));
  }

  function updateInstantDeliveryAdBtn() {
    if (!instantDeliveryAdBtn) return;
    const isGuest = Boolean(coop && coop.role === "guest");
    const canShow =
      !isGuest &&
      supply.deliveries.length > 0 &&
      Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded());
    instantDeliveryAdBtn.hidden = !canShow;
    instantDeliveryAdBtn.disabled = !canShow;
    instantDeliveryAdBtn.textContent = I18n.t("ads.instantDeliveryBtn");
  }

  function updateSupplyFreeAdBtn() {
    if (!supplyFreeAdBtn) return;
    const isGuest = Boolean(coop && coop.role === "guest");
    const canShow =
      !isGuest &&
      !game.supplyAdUsedToday &&
      Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded());
    supplyFreeAdBtn.hidden = !canShow;
    supplyFreeAdBtn.disabled = !canShow;
    supplyFreeAdBtn.textContent = I18n.t("ads.supplyFreeBtn");
  }

  function updatePauseFeverAdBtn() {
    if (!pauseFeverAdBtn) return;
    const isGuest = Boolean(coop && coop.role === "guest");
    const canShow =
      !isGuest &&
      !game.feverAdUsedToday &&
      Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded());
    pauseFeverAdBtn.hidden = !canShow;
    pauseFeverAdBtn.disabled = !canShow;
    pauseFeverAdBtn.textContent = I18n.t("ads.pauseFeverBtn");
    updateSideAdBoosts();
  }

  function updateSideAdBoosts() {
    if (!sideAdBoostsBox) return;
    const isGuest = Boolean(coop && coop.role === "guest");
    const canWatch = Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded());
    if (isGuest) {
      sideAdBoostsBox.hidden = true;
      return;
    }

    const showFreeze = Boolean(game.patienceFreezeAdUsedToday) || canWatch;
    const showTips = Boolean(game.tipBoostAdUsedToday) || canWatch;
    const showFever = Boolean(game.feverAdUsedToday) || canWatch;
    const showVip = Boolean(game.vipWaveAdUsedToday) || canWatch;

    if (sidePatienceFreezeAdBtn) {
      sidePatienceFreezeAdBtn.hidden = !showFreeze;
      sidePatienceFreezeAdBtn.disabled = Boolean(game.patienceFreezeAdUsedToday) || !canWatch;
      sidePatienceFreezeAdBtn.textContent = game.patienceFreezeAdUsedToday
        ? I18n.t("ads.patienceFreezeDone")
        : I18n.t("ads.patienceFreezeBtn");
    }
    if (sideTipBoostAdBtn) {
      sideTipBoostAdBtn.hidden = !showTips;
      sideTipBoostAdBtn.disabled = Boolean(game.tipBoostAdUsedToday) || !canWatch;
      sideTipBoostAdBtn.textContent = game.tipBoostAdUsedToday
        ? I18n.t("ads.tipBoostDone")
        : I18n.t("ads.tipBoostBtn");
    }
    if (sideFeverAdBtn) {
      sideFeverAdBtn.hidden = !showFever;
      sideFeverAdBtn.disabled = Boolean(game.feverAdUsedToday) || !canWatch;
      sideFeverAdBtn.textContent = I18n.t("ads.pauseFeverBtn");
    }
    if (sideVipWaveAdBtn) {
      sideVipWaveAdBtn.hidden = !showVip;
      sideVipWaveAdBtn.disabled = Boolean(game.vipWaveAdUsedToday) || !canWatch;
      sideVipWaveAdBtn.textContent = game.vipWaveAdUsedToday
        ? I18n.t("ads.vipWaveDone")
        : I18n.t("ads.vipWaveBtn");
    }

    sideAdBoostsBox.hidden = !(showFreeze || showTips || showFever || showVip);
  }

  function updateShopBonusAdBtn() {
    if (!shopBonusAdBtn) return;
    const isGuest = Boolean(coop && coop.role === "guest");
    const canShow =
      !isGuest &&
      !game.shopBonusAdUsedToday &&
      Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded());
    shopBonusAdBtn.hidden = !canShow;
    shopBonusAdBtn.disabled = !canShow;
    shopBonusAdBtn.textContent = I18n.t("ads.shopBonusBtn");
  }

  function renderSupplyPhone() {
    supply.updateBadge(phoneAlertBadge, phoneEtaChip, counter, game.upgrades);
    if (!isSupplyPhoneOpen()) return;
    supply.renderModal(
      supplyPhoneEls,
      counter,
      game.wallet,
      game.upgrades,
      (itemId) => dispatchAction({ type: "order_supply_item", itemId }),
      (bundleId) => dispatchAction({ type: "order_supply_bundle", bundleId }),
      () => dispatchAction({ type: "order_supply_emergency" })
    );
    updateInstantDeliveryAdBtn();
    updateSupplyFreeAdBtn();
  }

  function toggleSupplyPhone(forceOpen = null) {
    if (game.state !== STATE.PLAYING) return;
    const shouldOpen = forceOpen === null ? !isSupplyPhoneOpen() : Boolean(forceOpen);
    if (shouldOpen) {
      soundFX.unlock();
      if (typeof soundFX.playPhoneOpen === "function") soundFX.playPhoneOpen();
      showOverlay(supplyPhoneOverlay);
      renderSupplyPhone();
    } else if (isSupplyPhoneOpen()) {
      showOverlay(null);
    }
  }

  function updateSummaryChip() {
    hudSummaryChip.textContent = I18n.t("hudChip", {
      day: game.day,
      cash: game.dayCash,
      goal: game.dayGoal,
    });
  }

  function updateMuteLabel() {
    muteBtn.textContent = soundFX.muted ? I18n.t("soundOff") : I18n.t("soundOn");
  }

  function updateStartScreenActions() {
    if (game.hasSavedRun) {
      startBtn.textContent = I18n.t("continueBtn", { day: game.day });
      if (startResetBtn) startResetBtn.hidden = false;
    } else {
      startBtn.textContent = I18n.t("startBtn");
      if (startResetBtn) startResetBtn.hidden = true;
    }
  }

  function updateAffordableBadge() {
    const count = shop.countAffordable(game.wallet, game.upgrades);
    if (affordableCountBadge) {
      affordableCountBadge.hidden = count === 0;
      affordableCountBadge.textContent = String(count);
    }
  }

  /** Purchases an upgrade from either Side Panel or Shop with instant live effect. */
  function handlePurchaseUpgrade(upgradeId, cost) {
    if (coop && coop.role === "guest") {
      coop.sendAction({ type: "buy_upgrade", upgradeId });
      return true;
    }
    return applyUpgradePurchase(upgradeId, cost, false);
  }

  function applyUpgradePurchase(upgradeId, cost, fromPartner = false) {
    const item = CONFIG.UPGRADES.find((u) => u.id === upgradeId);
    if (!item) return false;
    const lvl = game.upgrades[upgradeId] || 0;
    if (lvl >= item.maxLevel) return false;
    const actualCost = cost !== undefined ? cost : item.costs[lvl];
    if (game.wallet < actualCost) return false;

    game.wallet -= actualCost;
    game.upgrades[upgradeId] = lvl + 1;
    counter.syncUpgradeLevels(game.upgrades);

    if (upgradeId === "extraSlot") {
      counter.extraSlotUnlocked = true;
      counter.setLayout(view.isPortrait, view.worldW, view.worldH);
      particles.addReaction(counter.slots[1].x, counter.slots[1].y - 50, I18n.t("upgrades.extraSlot.name"), "#38d399", 0.95);
    } else if (upgradeId === "autoTakleya") {
      counter.autoRefillTakleya = true;
      counter.restockItemToFull("takleya");
    } else if (upgradeId === "supplierSpeed") {
      const sx = view.isPortrait ? 270 : 512;
      const sy = view.isPortrait ? 210 : 185;
      particles.addReaction(sx, sy, I18n.t("upgrades.supplierSpeed.name"), "#38d399", 0.95);
    } else if (upgradeId === "prepAssistant") {
      const px = view.isPortrait ? 470 : 942;
      const py = view.isPortrait ? counter.counterTopY - 85 : 195;
      particles.emitCoins(px, py + 30, 10);
      particles.addReaction(px, py, I18n.t("upgrades.prepAssistant.name"), "#38d399", 0.95);
    } else if (upgradeId === "cashierHelper") {
      const cx = view.isPortrait ? 60 : 80;
      const cy = view.isPortrait ? counter.counterTopY - 85 : 195;
      particles.emitCoins(cx, cy + 30, 10);
      particles.addReaction(cx, cy, I18n.t("upgrades.cashierHelper.name"), "#38d399", 0.95);
    } else if (upgradeId === "deliveryRider") {
      helpers.riderSpawnTimer = Math.min(helpers.riderSpawnTimer, 2.0);
    } else if (upgradeId === "rozBelLaban" || upgradeId === "omAli" || upgradeId === "qashouta") {
      counter.unlockedDesserts[upgradeId] = game.upgrades[upgradeId];
      if (lvl === 0) counter.restockItemToFull(upgradeId);
      counter.setLayout(view.isPortrait, view.worldW, view.worldH);
      customers.setLayout(view.isPortrait, view.worldH, game.upgrades);
      helpers.setLayout(view.isPortrait, view.worldH);
      if (typeof soundFX.playDessert === "function") soundFX.playDessert();
      particles.addReaction(counter.slots[0].x, counter.slots[0].y - 60, I18n.t(`upgrades.${upgradeId}.name`), "#ffca3a", 0.98);
    } else if (upgradeId === "autoSauces") {
      counter.restockItemToFull("daa");
      if (game.upgrades.autoSauces >= 2) counter.restockItemToFull("shatta");
      particles.addReaction(counter.slots[0].x, counter.slots[0].y - 55, I18n.t("upgrades.autoSauces.name"), "#38d399", 0.98);
    } else if (upgradeId === "bigStorage") {
      for (const ing of CONFIG.INGREDIENTS || []) {
        counter.addStock(ing.id, 4);
      }
      particles.addReaction(counter.slots[0].x, counter.slots[0].y - 55, I18n.t("upgrades.bigStorage.name"), "#38bdf8", 0.98);
    } else if (upgradeId === "thermalPots") {
      for (const k of Object.keys(counter.potHeat)) counter.potHeat[k] = 100;
      particles.addReaction(counter.slots[0].x, counter.slots[0].y - 55, I18n.t("upgrades.thermalPots.name"), "#ff9f1c", 0.98);
    } else if (upgradeId === "streetSeating") {
      customers.setLayout(view.isPortrait, view.worldH, game.upgrades);
      particles.addReaction(view.isPortrait ? 270 : 780, 220, I18n.t("upgrades.streetSeating.name"), "#38d399", 1.0);
    } else if (upgradeId === "foodApp") {
      features.deliveryCooldown = Math.min(features.deliveryCooldown || 0, 0.1);
      particles.addReaction(view.isPortrait ? 270 : 512, 165, I18n.t("upgrades.foodApp.name"), "#38d399", 1.0);
    } else if (upgradeId === "selfServeDrinks") {
      counter.addStock("pepsi", 6);
      counter.addStock("asab", 6);
      particles.addReaction(counter.slots[0].x, counter.slots[0].y - 55, I18n.t("upgrades.selfServeDrinks.name"), "#38bdf8", 1.0);
    } else if (upgradeId === "goldenEmperor") {
      for (const ing of CONFIG.INGREDIENTS || []) counter.restockItemToFull(ing.id);
      const cx = view.isPortrait ? 270 : 512;
      particles.emitCoins(cx, 200, 25);
      particles.addReaction(cx, 175, I18n.t("upgrades.goldenEmperor.name"), "#facc15", 1.25);
    } else if (upgradeId === "aiRoboChef") {
      const cx = view.isPortrait ? 270 : 512;
      particles.emitSplash(cx, 195, "#38bdf8", 18);
      particles.addReaction(cx, 170, I18n.t("upgrades.aiRoboChef.name"), "#38bdf8", 1.25);
    } else if (upgradeId === "quantumKitchen") {
      const cx = view.isPortrait ? 270 : 512;
      particles.emitSplash(cx, 185, "#c084fc", 22);
      particles.addReaction(cx, 165, I18n.t("upgrades.quantumKitchen.name"), "#c084fc", 1.3);
    } else if (upgradeId === "cairoMegaCorp") {
      const cx = view.isPortrait ? 270 : 512;
      particles.emitCoins(cx, 190, 35);
      particles.addReaction(cx, 160, I18n.t("upgrades.cairoMegaCorp.name"), "#facc15", 1.35);
    } else {
      const fx = view.isPortrait ? 270 : 512;
      const fy = view.isPortrait ? 230 : 210;
      particles.emitCoins(fx, fy + 20, 8);
      particles.addReaction(fx, fy, I18n.t(`upgrades.${upgradeId}.name`), "#ffca3a", 0.98);
    }

    if (fromPartner) {
      particles.addReaction(
        view.isPortrait ? 270 : 512,
        view.isPortrait ? 180 : 120,
        I18n.t("coopPartnerAction", { msg: I18n.t(`upgrades.${upgradeId}.name`) }),
        "#38d399",
        0.95
      );
      soundFX.playUpgrade();
    }

    saveProgress();
    renderSidePanel();
    renderSupplyPhone();
    if (game.state === STATE.SHOP) renderShopOverlay();
    if (game.state === STATE.DAY_COMPLETE) renderDayCompleteText();
    updateAffordableBadge();
    if (coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
    return true;
  }

  function renderSidePanel() {
    shop.renderInto(sideShopList, sideShopWallet, game.wallet, game.upgrades, handlePurchaseUpgrade);
    updateSideAdBoosts();
    updateAffordableBadge();
  }

  function refreshAllTexts() {
    I18n.applyDomTranslations();
    updateMuteLabel();
    updateSummaryChip();
    updateStartScreenActions();
    applyDeviceMode(game.deviceMode);
    syncFullscreenState();
    renderSidePanel();
    renderSupplyPhone();
    syncRadioLabel();
    updateAdRewardsBadge();
    if (adRewardsOverlay && adRewardsOverlay.classList.contains("active")) {
      renderAdRewardsHub();
    }
    if (Ads) Ads.refreshTranslations();
    if (game.heartRecoveryOffer) renderHeartRecoveryPrompt();
    renderCartsUI();
    if (coop) updateCoopUI(coop.status, coop.role, coop.roomCode);
    if (game.state === STATE.DAY_COMPLETE) renderDayCompleteText();
    if (game.state === STATE.SHOP) renderShopOverlay();
  }

  function startOrContinueRun() {
    soundFX.unlock();
    if (!coop.isActive()) {
      const store = loadCartStore();
      const active = getActiveCartMeta(store);
      if (active && active.mode === "coop") {
        try {
          if (active.data) localStorage.setItem(COOP_SAVE_KEY, JSON.stringify(active.data));
        } catch (_) {}
        const targetCode = active.roomCode || CoopManager.generateCode();
        if (!active.roomCode) {
          active.roomCode = targetCode;
          saveCartStore(store);
        }
        initCoopRoomState(false);
        coop.hostRoom(targetCode);
        openCoopModal("host");
        return;
      }
    }
    enterFullscreenSafe();
    startDay(game.day);
  }

  /** Serializes authoritative Host state for WebRTC Co-op sync. */
  function buildSnapshot() {
    return {
      state: game.state,
      day: game.day,
      dayTimeLeft: Number(game.dayTimeLeft.toFixed(2)),
      dayCash: game.dayCash,
      dayGoal: game.dayGoal,
      dayBowls: game.dayBowls,
      wallet: game.wallet,
      totalCash: game.totalCash,
      bestCash: game.bestCash,
      rating: Number(game.rating.toFixed(2)),
      shopTier: game.shopTier,
      rushMode: game.rushMode,
      rushStrikes: game.rushStrikes,
      rushRecoveriesUsed: game.rushRecoveriesUsed,
      heartRecoveryOffer: game.heartRecoveryOffer,
      coopAllowHeartRecovery: game.coopAllowHeartRecovery,
      combo: game.combo,
      upgrades: { ...game.upgrades },
      activeSlotIndex: counter.activeSlotIndex,
      takleyaStock: counter.takleyaStock,
      hasGoldenTakleya: Boolean(counter.hasGoldenTakleya),
      takleyaPan: {
        state: counter.takleyaPan.state,
        timer: Number((counter.takleyaPan.timer || 0).toFixed(2)),
        fryTime: counter.takleyaPan.fryTime,
        burnTime: counter.takleyaPan.burnTime,
      },
      potHeat: { ...counter.potHeat },
      cartBroken: Boolean(counter.cartBroken),
      tipJarCoins: counter.tipJar ? counter.tipJar.coins : 0,
      feverActive: Boolean(counter.feverActive),
      cartName: features.cartName || "",
      dailySpecial: features.dailySpecial || null,
      stock: counter.getStockSnapshot(),
      deliveries: supply.serialize(),
      activeEvent: events.serialize(),
      paceState: customers.paceState,
      breatherTimer: Number((customers.breatherTimer || 0).toFixed(2)),
      slots: counter.slots.map((s) => ({
        hasBowl: s.hasBowl,
        ingredients: s.ingredients.slice(),
        pouring: s.pouring
          ? { id: s.pouring.id, timer: s.pouring.timer, total: s.pouring.total, color: s.pouring.color }
          : null,
      })),
      nextOrderNum: customers.nextOrderNum,
      customers: customers.slots.map((c) =>
        c
          ? {
              orderNum: c.orderNum,
              slotIdx: c.slotIdx,
              archIdx: Math.max(0, customers.archetypes.indexOf(c.arch)),
              order: c.order.slice(),
              patience: Number(c.patience.toFixed(2)),
              maxPatience: c.maxPatience,
              warned: c.warned,
              mood: c.mood,
              exitTimer: c.exitTimer,
            }
          : null
      ),
      riderOrder: helpers.riderOrder
        ? {
            orderNum: helpers.riderOrder.orderNum,
            order: helpers.riderOrder.order.slice(),
            timer: helpers.riderOrder.timer,
            maxTime: helpers.riderOrder.maxTime,
            mood: helpers.riderOrder.mood,
            exitTimer: helpers.riderOrder.exitTimer,
          }
        : null,
      paidTickets: helpers.paidTickets.map((t) => ({
        orderNum: t.orderNum,
        earned: t.earned,
        status: t.status,
        timer: t.timer,
        total: t.total,
      })),
      cashierQuote: helpers.cashierQuote,
      cashierQuoteTimer: helpers.cashierQuoteTimer,
    };
  }

  /** Hydrates Guest view from Host snapshot while preserving Guest's own responsive screen layout. */
  function applySnapshot(snap) {
    if (!snap || typeof snap !== "object") return;
    const prevUpgrades = JSON.stringify(game.upgrades);

    game.day = snap.day;
    game.dayTimeLeft = snap.dayTimeLeft;
    game.dayCash = snap.dayCash;
    game.dayGoal = snap.dayGoal;
    game.dayBowls = snap.dayBowls;
    game.wallet = snap.wallet;
    game.totalCash = snap.totalCash;
    game.bestCash = snap.bestCash;
    if (typeof snap.rating === "number") game.rating = snap.rating;
    if (typeof snap.shopTier === "number") game.shopTier = snap.shopTier;
    if (typeof snap.rushMode === "boolean") game.rushMode = snap.rushMode;
    if (typeof snap.rushStrikes === "number") game.rushStrikes = snap.rushStrikes;
    if (typeof snap.rushRecoveriesUsed === "number") game.rushRecoveriesUsed = snap.rushRecoveriesUsed;
    if (typeof snap.coopAllowHeartRecovery === "boolean") game.coopAllowHeartRecovery = snap.coopAllowHeartRecovery;
    game.heartRecoveryOffer = snap.heartRecoveryOffer || null;
    game.combo = snap.combo;
    game.upgrades = { ...defaultUpgrades(), ...(snap.upgrades || {}) };
    counter.syncUpgradeLevels(game.upgrades);
    counter.takleyaStock = snap.takleyaStock;
    if (snap.stock) {
      counter.applyStockSnapshot(snap.stock);
    }
    if (Array.isArray(snap.deliveries)) {
      supply.hydrate(snap.deliveries);
    }
    if ("activeEvent" in snap) {
      events.hydrate(snap.activeEvent);
    }
    if (typeof snap.paceState === "string") {
      customers.paceState = snap.paceState;
    }
    if (typeof snap.breatherTimer === "number") {
      customers.breatherTimer = snap.breatherTimer;
    }
    // Keep Guest's activeSlotIndex local so Host & Guest can work on different bowls simultaneously
    if (counter.activeSlotIndex >= (counter.unlockedSlotCount || 1)) {
      counter.activeSlotIndex = 0;
    }
    if (typeof snap.hasGoldenTakleya === "boolean") {
      counter.hasGoldenTakleya = snap.hasGoldenTakleya;
    }
    if (snap.takleyaPan && typeof snap.takleyaPan === "object") {
      counter.takleyaPan.state = snap.takleyaPan.state || "idle";
      counter.takleyaPan.timer = Number(snap.takleyaPan.timer) || 0;
    }
    if (snap.potHeat && typeof snap.potHeat === "object") {
      Object.assign(counter.potHeat, snap.potHeat);
    }
    if (typeof snap.cartBroken === "boolean") {
      counter.cartBroken = snap.cartBroken;
    }
    if (typeof snap.tipJarCoins === "number" && counter.tipJar) {
      counter.tipJar.coins = snap.tipJarCoins;
    }
    if (typeof snap.feverActive === "boolean") {
      counter.feverActive = snap.feverActive;
    }
    if (typeof snap.cartName === "string") {
      features.cartName = snap.cartName;
    }
    if ("dailySpecial" in snap) {
      features.dailySpecial = snap.dailySpecial;
    }

    if (prevUpgrades !== JSON.stringify(game.upgrades)) {
      counter.setLayout(view.isPortrait, view.worldW, view.worldH);
      customers.setLayout(view.isPortrait, view.worldH, game.upgrades);
      helpers.setLayout(view.isPortrait, view.worldH);
    }

    (snap.slots || []).forEach((sData, idx) => {
      const target = counter.slots[idx];
      if (!target) return;
      if (sData.ingredients.length > target.ingredients.length || (!target.hasBowl && sData.hasBowl)) {
        target.bounce = 1;
      }
      target.hasBowl = Boolean(sData.hasBowl);
      target.ingredients = (sData.ingredients || []).slice();
      target.pouring = sData.pouring ? { ...sData.pouring } : null;
    });

    customers.nextOrderNum = snap.nextOrderNum || 101;
    const posMap = Object.fromEntries(
      customers._getSlotPositions(snap.day).map((p) => [p.slotIdx, p])
    );
    (snap.customers || []).forEach((cData, idx) => {
      if (!cData) {
        customers.slots[idx] = null;
        return;
      }
      const pos = posMap[cData.slotIdx] || { x: 270, y: 274 };
      const existing = customers.slots[idx];
      const justServed = existing && existing.mood === "waiting" && cData.mood === "happy";
      if (justServed) {
        particles.emitCoins(pos.x, pos.y - 45, 14);
        soundFX.playCashRegister();
      }
      customers.slots[idx] = {
        orderNum: cData.orderNum,
        slotIdx: cData.slotIdx,
        x: pos.x,
        y: pos.y,
        arch: customers.archetypes[cData.archIdx] || customers.archetypes[0],
        order: cData.order.slice(),
        patience: cData.patience,
        maxPatience: cData.maxPatience,
        warned: cData.warned,
        enterAnim: existing ? existing.enterAnim : 1,
        mood: cData.mood,
        exitTimer: cData.exitTimer,
      };
    });

    if (snap.riderOrder) {
      const rx = helpers._getRiderX(snap.day);
      const ry = view.isPortrait ? helpers.portraitCounterY - 20 : 288;
      helpers.riderOrder = {
        ...snap.riderOrder,
        x: rx,
        y: ry,
        enterAnim: 1,
      };
    } else {
      helpers.riderOrder = null;
    }
    helpers.paidTickets = (snap.paidTickets || []).map((t) => ({ ...t }));
    helpers.cashierQuote = snap.cashierQuote || "";
    helpers.cashierQuoteTimer = snap.cashierQuoteTimer || 0;

    // Sync state & overlays cleanly (don't close Coop modal if Guest just opened it mid-shift)
    const coopOpen = coopOverlay && coopOverlay.classList.contains("active");
    if (game.heartRecoveryOffer && !coopOpen) {
      renderHeartRecoveryPrompt();
      showOverlay(heartRecoveryOverlay);
    } else if (game.state !== snap.state || (heartRecoveryOverlay && heartRecoveryOverlay.classList.contains("active") && !game.heartRecoveryOffer)) {
      const prevState = game.state;
      game.state = snap.state;
      if (snap.state === STATE.PLAYING) {
        game.coopReturnOverlay = null;
      }
      if (!coopOpen || (prevState === STATE.MENU && snap.state === STATE.PLAYING)) {
        if (snap.state === STATE.PLAYING) {
          const guestPausedLocally = coop && coop.role === "guest" && pauseOverlay && pauseOverlay.classList.contains("active");
          if (!guestPausedLocally) showOverlay(null);
        } else if (snap.state === STATE.PAUSED || snap.state === STATE.SHOP) {
          // Keep Host's pause/upgrades menus local — never pop them up on Guest's screen
        } else if (snap.state === STATE.DAY_COMPLETE) {
          renderDayCompleteText();
          showOverlay(dayCompleteOverlay);
          soundFX.playDayComplete();
        } else if (snap.state === STATE.MENU) {
          showOverlay(startOverlay);
        }
      } else {
        updateCoopUI(coop.status, coop.role, coop.roomCode);
      }
    }

    updateSummaryChip();
    renderSidePanel();
    renderSupplyPhone();
    if (game.state === STATE.SHOP) renderShopOverlay();
    if (game.state === STATE.DAY_COMPLETE) renderDayCompleteText();
  }

  /** Routes local/Guest gameplay actions through Host-authoritative execution. */
  function dispatchAction(action) {
    if (coop && coop.role === "guest") {
      coop.sendAction(action);
      return true;
    }
    return executeAction(action, false);
  }

  function executeAction(action, fromGuest = false) {
    if (!action || typeof action !== "object") return false;
    let changed = false;

    if (action.type === "grab_bowl") {
      const slot = counter.grabEmptyBowl(soundFX, action.slotIndex ?? null);
      changed = Boolean(slot);
      if (changed && coop.role === "host") coop.send({ type: "sfx", method: "playBowlPlace" });
    } else if (action.type === "select_slot") {
      if (action.slotIndex >= 0 && action.slotIndex < counter.slots.length) {
        counter.activeSlotIndex = action.slotIndex;
        changed = true;
      }
    } else if (action.type === "use_pot") {
      const res = counter.usePot(
        action.potId,
        game.upgrades,
        soundFX,
        particles,
        action.slotIndex ?? null,
        game
      );
      changed = Boolean(res && res.ok);
      if (changed) {
        saveProgress();
        renderSupplyPhone();
      } else if (res && res.reason === "out_of_stock" && coop && coop.role === "host") {
        coop.send({ type: "sfx", method: "playOutOfStock" });
      }
    } else if (action.type === "use_takleya_pan") {
      const res = counter.useTakleyaPan(game.upgrades, soundFX, particles, game);
      changed = Boolean(res && res.ok);
      if (changed) {
        saveProgress();
        renderSupplyPhone();
      }
    } else if (action.type === "stir_all_pots") {
      let stirredAny = false;
      for (const id of Object.keys(counter.potHeat || {})) {
        if (counter.potHeat[id] < 85) {
          counter.stirPot(id, soundFX, particles, game);
          stirredAny = true;
        }
      }
      changed = stirredAny;
      if (changed) saveProgress();
    } else if (action.type === "collect_tip_jar") {
      changed = counter.collectTipJar(game, soundFX, particles);
      if (changed) saveProgress();
    } else if (action.type === "quick_base") {
      changed = counter.applyQuickBase(game.upgrades, soundFX, particles, game);
      if (changed) { saveProgress(); renderSupplyPhone(); }
    } else if (action.type === "fix_cart") {
      changed = counter.fixCartMaintenance(game, soundFX, particles);
      if (changed) saveProgress();
    } else if (action.type === "pet_cat") {
      if (features.catCameo.active) {
        features.catCameo.active = false;
        features.catCameo.cooldown = 28;
        game.wallet += 10;
        game.dayCash += 10;
        game.totalCash += 10;
        for (const c of customers.slots) {
          if (c && c.mood === "waiting") {
            c.patience = Math.min(c.maxPatience, c.patience + c.maxPatience * 0.12);
          }
        }
        particles.addReaction(features.catCameo.x, features.catCameo.y - 30, I18n.t("gameplayPlus.catPet"), "#ffca3a", 1.0);
        soundFX.playUpgrade();
        changed = true;
        saveProgress();
      }
    } else if (action.type === "buy_tea") {
      if (features.teaBoyCameo.active && game.wallet >= 10) {
        features.teaBoyCameo.active = false;
        features.teaBoyCameo.cooldown = 32;
        game.wallet -= 10;
        game.teaBoostTimer = 20;
        particles.addReaction(features.teaBoyCameo.x, features.teaBoyCameo.y - 35, I18n.t("gameplayPlus.teaBoostActive"), "#38d399", 1.05);
        soundFX.playCheckout();
        changed = true;
        saveProgress();
      }
    } else if (action.type === "discard_slot") {
      changed = counter.discardSlot(
        action.slotIndex ?? counter.activeSlotIndex,
        soundFX,
        particles
      );
      if (changed && coop.role === "host") coop.send({ type: "sfx", method: "playTrash" });
    } else if (action.type === "serve_customer") {
      changed = attemptServe(action.slotIndex ?? counter.activeSlotIndex, action.customerIdx);
    } else if (action.type === "serve_delivery") {
      changed = attemptServeDelivery(action.slotIndex ?? counter.activeSlotIndex);
    } else if (action.type === "buy_upgrade") {
      changed = applyUpgradePurchase(action.upgradeId, undefined, fromGuest);
    } else if (action.type === "order_supply_item") {
      changed = supply.orderItem(action.itemId, counter, game, soundFX);
      if (changed) {
        features.recordMission("supply1", 1, game, soundFX, particles, view.isPortrait);
        saveProgress();
        renderSidePanel();
        renderSupplyPhone();
        if (coop && coop.role === "host") coop.send({ type: "sfx", method: "playOrderPlaced" });
      }
    } else if (action.type === "order_supply_bundle") {
      changed = supply.orderBundle(action.bundleId, counter, game, soundFX);
      if (changed) {
        features.recordMission("supply1", 1, game, soundFX, particles, view.isPortrait);
        saveProgress();
        renderSidePanel();
        renderSupplyPhone();
        if (coop && coop.role === "host") coop.send({ type: "sfx", method: "playOrderPlaced" });
      }
    } else if (action.type === "order_supply_emergency") {
      changed = supply.orderEmergency(counter, game, soundFX);
      if (changed) {
        saveProgress();
        renderSupplyPhone();
        if (coop && coop.role === "host") coop.send({ type: "sfx", method: "playOrderPlaced" });
      }
    } else if (action.type === "start_next_day") {
      startDay(game.day + 1);
      changed = true;
    } else if (action.type === "toggle_pause") {
      togglePause();
      changed = true;
    } else if (action.type === "recover_heart") {
      const allowed =
        game.rushMode &&
        game.rushStrikes > 0 &&
        game.coopAllowHeartRecovery !== false &&
        (!Ads || game.rushRecoveriesUsed < Ads.getChallengeRecoveryLimit());
      if (allowed) {
        applyHeartRecovery(action.by || "Partner");
        return true;
      }
      if (fromGuest && coop && coop.role === "host") {
        coop.send({ type: "heart_recovery_denied" });
      }
    } else if (action.type === "decline_heart_recovery") {
      declineHeartRecovery();
      return true;
    }

    if (changed && coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
    return changed;
  }

  function adjustRating(delta) {
    const rCfg = CONFIG.RATING || {};
    const minR = rCfg.MIN ?? 1.0;
    const maxR = rCfg.MAX ?? 5.0;
    const cleanBoost = delta > 0 && (game.upgrades.quickClean || 0) > 0 ? 1.5 : 1.0;
    game.rating = Math.max(minR, Math.min(maxR, Number((game.rating + delta * cleanBoost).toFixed(2))));
  }

  function checkShopEvolution() {
    const nextTier = CONFIG.getShopTier(game.totalCash);
    if (nextTier.tier > game.shopTier) {
      game.shopTier = nextTier.tier;
      const tierName = I18n.t(`shopTiers.t${nextTier.tier}`);
      const cx = view.isPortrait ? 270 : 512;
      const cy = view.isPortrait ? 190 : 140;
      particles.emitCoins(cx, cy + 30, 26);
      particles.addReaction(cx, cy, I18n.t("shopTiers.evolvedToast", { name: tierName }), "#ffca3a", 1.25);
      if (typeof soundFX.playDayComplete === "function") soundFX.playDayComplete();
    }
  }

  function startRushMode() {
    if (coop && coop.role === "guest") return;
    soundFX.unlock();
    enterFullscreenSafe();
    game.rushMode = true;
    game.rushStrikes = 0;
    game.rushRecoveriesUsed = 0;
    game.heartRecoveryOffer = null;
    game.dayTimeLeft = (CONFIG.RUSH_MODE && CONFIG.RUSH_MODE.DURATION) || 180;
    game.dayCash = 0;
    game.dayBowls = 0;
    game.dayGoal = Math.max(250, game.bestRushScore);
    game.goalBonusClaimed = false;
    game.combo = 0;
    game.feverTimer = 0;
    counter.feverActive = false;

    counter.resetDay(game.upgrades, false);
    customers.resetDay();
    helpers.resetDay();
    supply.reset();
    events.reset(true);
    features.resetForDay(Math.max(2, game.day));
    particles.clear();
    customers.spawnCustomer(Math.max(2, game.day), game.upgrades, counter);

    game.state = STATE.PLAYING;
    showOverlay(null);
    updateSummaryChip();
    renderSidePanel();
    renderSupplyPhone();
  }

  function startDay(dayNum) {
    if (coop && coop.role === "guest") {
      coop.sendAction({ type: "start_next_day" });
      return;
    }
    game.rushMode = false;
    game.rushStrikes = 0;
    game.rushRecoveriesUsed = 0;
    game.heartRecoveryOffer = null;
    game.day = dayNum;
    game.dayTimeLeft = CONFIG.DAY_DURATION;
    game.dayCash = 0;
    game.dayBowls = 0;
    game.dayGoal = CONFIG.getDayGoal(dayNum);
    game.goalBonusClaimed = false;
    game.dayMistakes = 0;
    game.teaBoostTimer = 0;
    game.patienceFreezeTimer = 0;
    game.tipBoostTimer = 0;
    game.wheelSpunToday = false;
    game.patienceFreezeAdUsedToday = false;
    game.tipBoostAdUsedToday = false;
    game.extraWheelAdUsedToday = false;
    game.rentRefundAdUsedToday = false;
    game.cashGiftAdUsedToday = false;
    game.luckyBoxAdUsedToday = false;
    updateAdRewardsBadge();

    // Preserve stock between days (or resumed saved runs) for realism, while preventing broke soft-locks
    const preserveStock = dayNum > 1 || game.hasSavedRun;
    counter.resetDay(game.upgrades, preserveStock);
    if (preserveStock && supply.deliveries.length === 0) {
      const riceCfg = CONFIG.STOCK && CONFIG.STOCK.rice;
      const pastaCfg = CONFIG.STOCK && CONFIG.STOCK.pasta;
      if (counter.getStock("rice") <= 0 && game.wallet < (riceCfg ? riceCfg.restockCost : 22)) {
        counter.addStock("rice", 4);
      }
      if (counter.getStock("pasta") <= 0 && game.wallet < (pastaCfg ? pastaCfg.restockCost : 22)) {
        counter.addStock("pasta", 4);
      }
    }
    customers.resetDay();
    helpers.resetDay();
    events.reset(false);
    features.resetForDay(dayNum);
    particles.clear();

    game.state = STATE.PLAYING;
    showOverlay(null);
    const cx = view.isPortrait ? 270 : 512;
    const cy = view.isPortrait ? 185 : 150;
    if (dayNum > 0 && dayNum % 7 === 0) {
      particles.addReaction(cx, cy, I18n.t("fridayRush.title"), "#ffca3a", 1.25);
    } else if (features.dailySpecial) {
      particles.addReaction(
        cx,
        cy,
        I18n.t("gameplayPlus.specialToday", { item: I18n.t(`ingredients.${features.dailySpecial}.short`) }),
        "#ffca3a",
        1.08
      );
    }
    if (game.charityBlessingNextDay) {
      customers.blessingTimer = (CONFIG.CHARITY && CONFIG.CHARITY.blessingDuration) || 90;
      game.charityBlessingNextDay = false;
      const cx = view.isPortrait ? 270 : 512;
      const cy = view.isPortrait ? 215 : 175;
      particles.addReaction(cx, cy, I18n.t("rent.blessingBadge"), "#38d399", 1.15);
    }
    saveProgress();
    updateSummaryChip();
    renderSidePanel();
    renderSupplyPhone();
    if (coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
  }

  function togglePause() {
    if (coop && coop.role === "guest") {
      // Guest pause menu is strictly local and never pops up on Host's screen
      const isOpen = pauseOverlay && pauseOverlay.classList.contains("active");
      showOverlay(isOpen ? null : pauseOverlay);
      return;
    }
    if (game.state === STATE.PLAYING) {
      game.state = STATE.PAUSED;
      updatePauseFeverAdBtn();
      showOverlay(pauseOverlay);
    } else if (game.state === STATE.PAUSED) {
      game.state = STATE.PLAYING;
      showOverlay(null);
    }
    if (coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
  }

  function toggleSidePanel(forceOpen = null) {
    const shouldCollapse =
      forceOpen === null
        ? !sideUpgradesPanel.classList.contains("collapsed")
        : !forceOpen;
    sideUpgradesPanel.classList.toggle("collapsed", shouldCollapse);
    if (!shouldCollapse) renderSidePanel();
  }

  function renderHeartRecoveryPrompt() {
    const maxStrikes = (CONFIG.RUSH_MODE && CONFIG.RUSH_MODE.MAX_STRIKES) || 3;
    const heartsLeft = Math.max(0, maxStrikes - game.rushStrikes);
    const maxRec = Ads ? Ads.getChallengeRecoveryLimit() : 2;
    const remRec = Math.max(0, maxRec - (game.rushRecoveriesUsed || 0));
    const isFatal = Boolean(game.heartRecoveryOffer && game.heartRecoveryOffer.isFatal);

    if (heartPromptHearts) {
      heartPromptHearts.textContent = `${"❤️".repeat(heartsLeft)}${"🖤".repeat(Math.min(maxStrikes, game.rushStrikes))}`;
    }
    if (heartPromptDesc) {
      heartPromptDesc.textContent = I18n.t(isFatal ? "ads.heartPromptDescFatal" : "ads.heartPromptDesc");
    }
    if (heartPromptStatus) {
      heartPromptStatus.textContent = I18n.t("ads.heartPromptStatus", {
        left: heartsLeft,
        max: maxStrikes,
        rem: remRec,
      });
    }
    if (heartPromptCoopNotice) {
      heartPromptCoopNotice.hidden = !(coop && coop.isActive());
    }
    if (watchAdHeartBtn) {
      watchAdHeartBtn.disabled = false;
      watchAdHeartBtn.textContent = I18n.t("ads.watchAdBtn");
    }
    if (continueNoAdBtn) {
      continueNoAdBtn.disabled = false;
      continueNoAdBtn.textContent = I18n.t("ads.continueNoAdBtn");
    }
  }

  function openHeartRecoveryOffer(isFatal) {
    game.heartRecoveryOffer = {
      isFatal: Boolean(isFatal),
      strikes: game.rushStrikes,
      recoveriesUsed: game.rushRecoveriesUsed,
    };
    game.state = STATE.PAUSED;
    if (Ads) Ads.recordHeartRecoveryOffer();
    renderHeartRecoveryPrompt();
    showOverlay(heartRecoveryOverlay);
    if (coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
  }

  function applyHeartRecovery(triggeredByName) {
    game.rushStrikes = Math.max(0, game.rushStrikes - 1);
    game.rushRecoveriesUsed = (game.rushRecoveriesUsed || 0) + 1;
    game.heartRecoveryOffer = null;
    if (Ads) Ads.recordHeartRecovery();

    const cx = view.isPortrait ? 270 : 512;
    const cy = view.isPortrait ? 190 : 150;
    const isCoop = Boolean(coop && coop.isActive());
    const toast = isCoop
      ? I18n.t("ads.recoveredCoopToast", { name: triggeredByName || "Partner" })
      : I18n.t("ads.recoveredToast");
    particles.addReaction(cx, cy, toast, "#38d399", 1.15);
    soundFX.playUpgrade();

    game.state = STATE.PLAYING;
    showOverlay(null);
    saveProgress();
    updateSummaryChip();

    if (coop && coop.role === "host") {
      coop.send({ type: "heart_recovered", by: triggeredByName || "Host" });
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
  }

  function declineHeartRecovery() {
    const maxStrikes = (CONFIG.RUSH_MODE && CONFIG.RUSH_MODE.MAX_STRIKES) || 3;
    game.heartRecoveryOffer = null;
    if (game.rushStrikes >= maxStrikes) {
      endDay();
      return;
    }
    game.state = STATE.PLAYING;
    showOverlay(null);
    if (coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
  }

  function updateMuteButton() {
    if (muteBtn) {
      muteBtn.textContent = soundFX.muted ? I18n.t("soundOff") : I18n.t("soundOn");
    }
  }

  function runRewardedWithAudioMute(reason, context) {
    const wasMuted = Boolean(soundFX.muted);
    if (!wasMuted) {
      soundFX.muted = true;
      updateMuteButton();
    }
    return Ads.showRewarded(reason, context).finally(() => {
      if (!wasMuted) {
        soundFX.muted = false;
        updateMuteButton();
      }
    });
  }

  function handleWatchAdForHeart() {
    if (!Ads || !game.heartRecoveryOffer) return;
    if (watchAdHeartBtn) watchAdHeartBtn.disabled = true;
    if (continueNoAdBtn) continueNoAdBtn.disabled = true;

    runRewardedWithAudioMute("heart_recovery", {
      day: game.day,
      strikes: game.rushStrikes,
      isCoop: Boolean(coop && coop.isActive()),
    })
      .then((res) => {
        if (res && res.rewarded) {
          const localName =
            (coop && coop.localProfile && coop.localProfile.name) ||
            (coop && coop.role === "guest" ? "Guest" : "Host");
          if (coop && coop.role === "guest") {
            coop.sendAction({ type: "recover_heart", by: localName });
            return;
          }
          applyHeartRecovery(localName);
          return;
        }

        const cx = view.isPortrait ? 270 : 512;
        const cy = view.isPortrait ? 190 : 150;
        const msgKey = res && res.reason === "cancelled" ? "ads.adCancelledToast" : "ads.adFailedToast";
        particles.addReaction(cx, cy, I18n.t(msgKey), "#ff9f1c", 1.0);

        if (coop && coop.role === "guest") {
          coop.sendAction({ type: "decline_heart_recovery" });
          return;
        }
        declineHeartRecovery();
      })
      .catch(() => {
        if (watchAdHeartBtn) watchAdHeartBtn.disabled = false;
        if (continueNoAdBtn) continueNoAdBtn.disabled = false;
      });
  }

  /** Light, fun penalty on wrong order or impatient customer — Sobey Lv2/3 reduces errors & preserves combo! */
  function applyMistakePenalty(fx, fy, isImpatient = false) {
    game.dayMistakes = (game.dayMistakes || 0) + 1;
    features.stats.noMistakeStreak = 0;
    const rCfg = CONFIG.RATING || {};
    const queueSave = Math.max(0.4, 1 - (game.upgrades.digitalQueue || 0) * 0.25);
    adjustRating(-(isImpatient ? (rCfg.IMPATIENT_LOSS ?? 0.24) : (rCfg.MISTAKE_LOSS ?? 0.18)) * queueSave);

    const sobeyLvl = game.upgrades.prepAssistant || 0;
    game.combo = sobeyLvl >= 3 ? Math.floor(game.combo / 2) : 0;
    game.shakeTimer = 0.22;

    if (game.rushMode) {
      game.rushStrikes += 1;
      const maxStrikes = (CONFIG.RUSH_MODE && CONFIG.RUSH_MODE.MAX_STRIKES) || 3;
      const isFatal = game.rushStrikes >= maxStrikes;
      const canOffer =
        Ads &&
        Ads.canOfferHeartRecovery({
          rushMode: true,
          rushStrikes: game.rushStrikes,
          rushRecoveriesUsed: game.rushRecoveriesUsed,
          isCoop: Boolean(coop && coop.isActive()),
          coopAllowRecovery: game.coopAllowHeartRecovery !== false,
        });

      if (canOffer) {
        saveProgress();
        openHeartRecoveryOffer(isFatal);
        return;
      }
      if (isFatal) {
        endDay();
        return;
      }
    }

    const hasInsurance = (game.upgrades.shopInsurance || 0) > 0;
    const maxFee = hasInsurance || sobeyLvl >= 3 ? 0 : sobeyLvl === 2 ? 2 : 5;
    const fee = Math.min(maxFee, game.wallet);
    if (fee > 0) {
      game.wallet -= fee;
      particles.addReaction(fx, fy, I18n.t("mistakeFee", { fee }), "#ff9f1c", 0.92);
    } else {
      particles.addReaction(fx, fy, I18n.t("mistakeNotice"), "#ff9f1c", 0.92);
    }
    saveProgress();
    renderSidePanel();
  }

  function renderDayCompleteText() {
    const curr = I18n.t("currency");
    if (game.rushMode) {
      const maxStrikes = (CONFIG.RUSH_MODE && CONFIG.RUSH_MODE.MAX_STRIKES) || 3;
      const survived = game.rushStrikes < maxStrikes;
      dayCompleteTitle.textContent = I18n.t("rushMode.title");
      dayCompleteSubtitle.textContent = survived
        ? I18n.t("rushMode.subtitleWin", { cash: game.dayCash })
        : I18n.t("rushMode.subtitleLose", { cash: game.dayCash });
      dayEarnedVal.textContent = `${game.dayCash} ${curr}`;
      dayBowlsVal.textContent = String(game.dayBowls);
      dayWalletVal.textContent = `${game.bestRushScore} ${curr}`;
      if (quickNextDayBtn) quickNextDayBtn.textContent = I18n.t("rushMode.retryBtn");
      return;
    }

    const metGoal = game.dayCash >= game.dayGoal;
    dayCompleteTitle.textContent = I18n.t("dayTitle", { day: game.day });
    const baseSub = metGoal
      ? I18n.t("daySubtitleMet", { goal: game.dayGoal })
      : I18n.t("daySubtitleKeepGoing", { cash: game.dayCash });
    const rentLine =
      (game.upgrades.ownPlace || 0) > 0
        ? I18n.t("rent.rentOwnedLine")
        : I18n.t("rent.rentLine", { rent: game.lastRentPaid || 0 });
    const branchLine =
      (game.lastBranchIncome || 0) > 0
        ? ` • ${I18n.t("rent.branchLine", { income: game.lastBranchIncome })}`
        : "";
    dayCompleteSubtitle.textContent = `${baseSub} | ${rentLine}${branchLine}`;
    dayEarnedVal.textContent = `${game.dayCash} ${curr}`;
    dayBowlsVal.textContent = String(game.dayBowls);
    dayWalletVal.textContent = `${game.wallet} ${curr}`;
    if (quickNextDayBtn) quickNextDayBtn.textContent = I18n.t("quickNextDayBtn");
    if (charityBtn) {
      const cCost = (CONFIG.CHARITY && CONFIG.CHARITY.cost) || 150;
      charityBtn.hidden = false;
      charityBtn.disabled = Boolean(game.charityDonatedToday) || game.wallet < cCost;
      charityBtn.textContent = game.charityDonatedToday
        ? I18n.t("rent.charityDone")
        : I18n.t("rent.charityBtn");
    }
    if (luckyWheelBtn) {
      const canSpin = !game.rushMode && game.dayCash >= game.dayGoal && !game.wheelSpunToday;
      luckyWheelBtn.hidden = game.rushMode || game.dayCash < game.dayGoal;
      luckyWheelBtn.disabled = !canSpin;
      luckyWheelBtn.textContent = game.wheelPrizeText || I18n.t("gameplayPlus.wheelBtn");
    }
    if (wheelExtraAdBtn) {
      const canExtraWheel =
        !game.rushMode &&
        game.dayCash >= game.dayGoal &&
        Boolean(game.wheelSpunToday) &&
        !game.extraWheelAdUsedToday &&
        Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded());
      wheelExtraAdBtn.hidden = !canExtraWheel;
      wheelExtraAdBtn.disabled = !canExtraWheel;
      wheelExtraAdBtn.textContent = I18n.t("ads.wheelExtraBtn");
    }
    if (rentRefundAdBtn) {
      const hasRent = (game.lastRentPaid || 0) > 0;
      const canOfferRent =
        !game.rushMode &&
        hasRent &&
        (Boolean(game.rentRefundAdUsedToday) ||
          Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded()));
      rentRefundAdBtn.hidden = !canOfferRent;
      rentRefundAdBtn.disabled = Boolean(game.rentRefundAdUsedToday);
      rentRefundAdBtn.textContent = game.rentRefundAdUsedToday
        ? I18n.t("ads.rentRefundDone")
        : I18n.t("ads.rentRefundBtn", { rent: game.lastRentPaid || 0 });
    }
    if (doubleDayEarningsBtn) {
      const canOffer =
        !game.rushMode &&
        game.dayCash > 0 &&
        (Boolean(game.dayDoubledToday) || Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded()));
      doubleDayEarningsBtn.hidden = !canOffer;
      doubleDayEarningsBtn.disabled = Boolean(game.dayDoubledToday);
      doubleDayEarningsBtn.textContent = game.dayDoubledToday
        ? I18n.t("ads.doubleDayDone")
        : I18n.t("ads.doubleDayBtn");
    }
  }

  function endDay() {
    // Commit any paid in-flight supply deliveries so players never lose shipments at shift end
    supply.completeAllNow(counter);

    if (game.rushMode) {
      if (game.dayCash > game.bestRushScore) {
        game.bestRushScore = game.dayCash;
      }
      if (charityBtn) charityBtn.hidden = true;
    } else {
      if (game.dayCash >= game.dayGoal && !game.goalBonusClaimed) {
        game.wallet += 25;
        game.totalCash += 25;
        game.dayCash += 25;
        game.goalBonusClaimed = true;
      }

      // Daily Cart/Shop Rent & Utilities (waived if Own the Shop is purchased)
      const rCfg = CONFIG.RENT || {};
      const tierKey = `tier${game.shopTier || 1}`;
      const rentCost =
        (game.upgrades.ownPlace || 0) > 0
          ? 0
          : (rCfg[tierKey] || 35) + (rCfg.utilitiesPerDay || 10);
      const actualRent = Math.min(game.wallet, rentCost);
      game.wallet -= actualRent;
      game.lastRentPaid = actualRent;

      // 2nd Branch & All-Egypt Franchise Passive Income
      const bTable = CONFIG.BRANCH_INCOME || [0, 180, 420, 750];
      const fTable = [0, 1200, 2800];
      const branchIncome =
        (bTable[Math.min(bTable.length - 1, game.upgrades.secondBranch || 0)] || 0) +
        (fTable[Math.min(fTable.length - 1, game.upgrades.egyptFranchise || 0)] || 0) +
        ((game.upgrades.goldenEmperor || 0) > 0 ? 3000 : 0) +
        ((game.upgrades.aiRoboChef || 0) > 0 ? 2500 : 0) +
        ((game.upgrades.quantumKitchen || 0) > 0 ? 5000 : 0) +
        ((game.upgrades.cairoMegaCorp || 0) > 0 ? 10000 : 0);
      if (branchIncome > 0) {
        game.wallet += branchIncome;
        game.totalCash += branchIncome;
      }
      game.lastBranchIncome = branchIncome;
      game.charityDonatedToday = false;
      game.wheelPrizeText = null;
      game.dayDoubledToday = false;
      game.supplyAdUsedToday = false;
      game.feverAdUsedToday = false;
      game.shopBonusAdUsedToday = false;
      game.vipWaveAdUsedToday = false;
      game.startBoostAdUsedToday = false;
      game.patienceFreezeAdUsedToday = false;
      game.tipBoostAdUsedToday = false;
      game.extraWheelAdUsedToday = false;
      game.rentRefundAdUsedToday = false;
      game.cashGiftAdUsedToday = false;
      game.luckyBoxAdUsedToday = false;
      updateAdRewardsBadge();

      // Perfect Shift Bonus
      if ((game.dayMistakes || 0) === 0 && game.dayBowls >= 3) {
        game.wallet += 100;
        game.totalCash += 100;
        game.dayCash += 100;
        adjustRating(0.25);
      }
      checkShopEvolution();
    }
    if (game.totalCash > game.bestCash) {
      game.bestCash = game.totalCash;
    }

    game.state = STATE.DAY_COMPLETE;
    saveProgress();
    renderDayCompleteText();
    renderSidePanel();
    showOverlay(dayCompleteOverlay);
    soundFX.playDayComplete();
    if (coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
  }

  function renderShopOverlay() {
    shop.render(game.wallet, game.upgrades, handlePurchaseUpgrade);
    updateShopBonusAdBtn();
  }

  function openShop(fromPause = false) {
    game.shopOpenedFromPause = Boolean(fromPause);
    game.state = STATE.SHOP;
    if (nextDayBtn) {
      nextDayBtn.textContent = fromPause ? I18n.t("resumeBtn") : I18n.t("nextDayBtn");
    }
    renderShopOverlay();
    showOverlay(shopOverlay);
    if (coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
  }

  function awardSuccessfulServe(baseEarned) {
    game.combo += 1;
    const baseComboBonus = Math.min(18, (game.combo - 1) * 3);
    const queueMult =
      1 +
      (game.upgrades.digitalQueue || 0) * 0.15 +
      (game.upgrades.streetBarker || 0) * 0.3 +
      ((game.upgrades.diamondTrophy || 0) > 0 ? 0.5 : 0) +
      ((game.upgrades.cairoMegaCorp || 0) > 0 ? 1.0 : 0);
    const comboBonus = Math.round(baseComboBonus * queueMult);
    const total = baseEarned + comboBonus;
    game.dayCash += total;
    game.wallet += total;
    game.totalCash += total;
    if (game.totalCash > game.bestCash) game.bestCash = game.totalCash;
    game.dayBowls += 1;
    checkShopEvolution();
    saveProgress();
    updateSummaryChip();
    renderSidePanel();
    return total;
  }

  function attemptServe(slotIndex, customerIdx) {
    const slot = counter.slots[slotIndex];
    if (!slot || !slot.hasBowl || slot.pouring) return false;
    if (slot.ingredients.length === 0) {
      particles.addReaction(slot.x, slot.y - 52, I18n.t("bowlEmpty"), "#ff595e", 0.9);
      return false;
    }

    const tierInfo = CONFIG.getShopTier(game.totalCash);
    const distInfo = CONFIG.getDistrict ? CONFIG.getDistrict(game.totalCash) : { mult: 1.0 };
    const hadGoldenTakleya = Boolean(slot.goldenTakleya);
    const hadFreshPot = Boolean(slot.freshPotBonus);
    const servedIngs = slot.ingredients.slice();
    const isFridayRush = !game.rushMode && game.day % 7 === 0;
    const result = customers.serveCustomer(
      customerIdx,
      servedIngs,
      game.upgrades,
      soundFX,
      particles,
      {
        ratingMult: CONFIG.getRatingMultiplier(game.rating),
        tierMult: tierInfo.priceMult || 1.0,
        districtMult: distInfo.mult || 1.0,
        eventTipMult: events.getTipMultiplier() * ((game.tipBoostTimer || 0) > 0 ? 2 : 1),
        goldenTakleya: hadGoldenTakleya,
        freshPotBonus: hadFreshPot,
        fridayMult: isFridayRush ? 1.5 : 1.0,
        dailySpecial: features.dailySpecial,
        feverActive: (game.feverTimer || 0) > 0 || (game.teaBoostTimer || 0) > 0,
      }
    );
    if (!result) return false;

    slot.hasBowl = false;
    slot.ingredients = [];
    slot.goldenTakleya = false;
    slot.freshPotBonus = false;
    slot.pouring = null;

    if (result.accurate) {
      const rCfg = CONFIG.RATING || {};
      adjustRating(
        result.vipType === "blogger"
          ? (rCfg.BLOGGER_BONUS_GAIN ?? 0.35)
          : (rCfg.GOOD_SERVE_GAIN ?? 0.08)
      );
      const evRes = events.onAccurateServe(game, soundFX, particles, view.isPortrait);
      if (evRes && evRes.ratingGain) {
        adjustRating(evRes.ratingGain);
        features.recordMission("event1", 1, game, soundFX, particles, view.isPortrait);
      }
      const hotMult = counter.isBowlHot() ? 1.15 : 1.0;
      const weatherMult = features.getWeatherBonusMult();
      const adjustedEarned = Math.round(result.earned * hotMult * weatherMult);
      if (counter.isBowlHot()) {
        particles.addReaction(slot.x, slot.y - 82, I18n.t("potHeat.hotBonus"), "#ff9f1c", 0.9);
      }
      const earned = awardSuccessfulServe(adjustedEarned);
      counter.tipJar.coins = Math.min(counter.tipJar.maxCoins, counter.tipJar.coins + 1);
      if (game.combo >= 8 && game.combo % 8 === 0) {
        game.feverTimer = 15;
        counter.feverActive = true;
        particles.addReaction(
          view.isPortrait ? 270 : 512,
          view.isPortrait ? 175 : 140,
          I18n.t("gameplayPlus.feverMode"),
          "#ff595e",
          1.22
        );
      }
      features.stats.totalBowls += 1;
      features.stats.bestCombo = Math.max(features.stats.bestCombo, game.combo);
      features.stats.bestDayCash = Math.max(features.stats.bestDayCash, game.dayCash);
      features.stats.noMistakeStreak += 1;

      if (hadGoldenTakleya) {
        features.recordAchievement("takleyaKing", 1, false, game, soundFX, particles, view.isPortrait);
      }
      features.recordAchievement("speedDemon", game.combo, true, game, soundFX, particles, view.isPortrait);
      features.recordAchievement("noMistake", features.stats.noMistakeStreak, true, game, soundFX, particles, view.isPortrait);
      if (result.vipType) {
        features.recordAchievement("vipHost", 1, false, game, soundFX, particles, view.isPortrait);
      }
      if (result.groupCompleted) {
        features.recordAchievement("groupMaster", 1, false, game, soundFX, particles, view.isPortrait);
      }
      features.recordAchievement("tycoon", game.totalCash, true, game, soundFX, particles, view.isPortrait);

      if (features.deliveryOrder) {
        features.serveDeliveryBowl(game, soundFX, particles, view.isPortrait);
      }

      features.recordMission("serve3", 1, game, soundFX, particles, view.isPortrait);
      if (servedIngs.includes("shatta")) {
        features.recordMission("shatta1", 1, game, soundFX, particles, view.isPortrait);
      }
      features.maybeTriggerQuickChange(earned);
      syncQuickChangeBtn();
      helpers.recordPaidOrder(result.orderNum, earned, game.upgrades, soundFX, particles);
    } else {
      const cust = customers.slots[customerIdx];
      applyMistakePenalty(cust ? cust.x : slot.x, cust ? cust.y - 120 : 150, false);
    }
    return true;
  }

  function attemptServeDelivery(slotIndex) {
    const slot = counter.slots[slotIndex];
    if (!slot || !slot.hasBowl || slot.pouring) return false;
    if (slot.ingredients.length === 0) {
      particles.addReaction(slot.x, slot.y - 52, I18n.t("bowlEmpty"), "#ff595e", 0.9);
      return false;
    }

    const result = helpers.serveDelivery(
      slot.ingredients,
      game.upgrades,
      soundFX,
      particles
    );
    if (!result) return false;

    slot.hasBowl = false;
    slot.ingredients = [];
    slot.pouring = null;

    if (result.accurate) {
      const earned = awardSuccessfulServe(result.earned);
      helpers.recordPaidOrder(result.orderNum, earned, game.upgrades, soundFX, particles);
    } else {
      game.combo = 0;
    game.feverTimer = 0;
    counter.feverActive = false;
      game.shakeTimer = 0.2;
      saveProgress();
    }
    return true;
  }

  // --- Safe 2-click Reset Confirmation ---
  function bindSafeReset(btn, stayInMenu) {
    if (!btn) return;
    let confirmTimer = null;
    btn.addEventListener("click", () => {
      if (!btn.classList.contains("confirming")) {
        btn.classList.add("confirming");
        btn.textContent = I18n.t("resetConfirmBtn");
        clearTimeout(confirmTimer);
        confirmTimer = setTimeout(() => {
          btn.classList.remove("confirming");
          btn.textContent = I18n.t("resetBtn");
        }, 3500);
        return;
      }
      clearTimeout(confirmTimer);
      btn.classList.remove("confirming");
      btn.textContent = I18n.t("resetBtn");
      resetAllProgress(stayInMenu);
    });
  }

  // --- Pointer (Mouse + Touch) Conversion & Handlers ---
  function getCanvasPos(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0, y: 0 };
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    return {
      x: (cssX - view.offsetX) / view.scale,
      y: (cssY - view.offsetY) / view.scale,
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (game.state !== STATE.PLAYING) return;
    soundFX.unlock();
    const { x, y } = getCanvasPos(e.clientX, e.clientY);

    const hit = counter.hitTest(x, y);
    if (hit) {
      if (hit.type === "bowl_stack") {
        drag.active = true;
        drag.kind = "empty_bowl";
        drag.x = x;
        drag.y = y;
        drag.startX = x;
        drag.startY = y;
        return;
      }

      if (hit.type === "slot") {
        dispatchAction({ type: "select_slot", slotIndex: hit.index });
        if (hit.slot.hasBowl && !hit.slot.pouring) {
          drag.active = true;
          drag.kind = "prep_bowl";
          drag.slotIndex = hit.index;
          drag.x = x;
          drag.y = y;
          drag.startX = x;
          drag.startY = y;
        }
        return;
      }

      if (hit.type === "pot") {
        dispatchAction({ type: "use_pot", potId: hit.id, slotIndex: counter.activeSlotIndex });
        return;
      }

      if (hit.type === "takleya_pan") {
        dispatchAction({ type: "use_takleya_pan" });
        return;
      }

      if (hit.type === "tip_jar") {
        dispatchAction({ type: "collect_tip_jar" });
        return;
      }

      if (hit.type === "quick_base") {
        dispatchAction({ type: "quick_base" });
        return;
      }

      if (hit.type === "cart_fix") {
        dispatchAction({ type: "fix_cart" });
        return;
      }

      if (hit.type === "trash") {
        dispatchAction({ type: "discard_slot", slotIndex: counter.activeSlotIndex });
        return;
      }
    }

    const cameoHit = features.hitTestCameos(x, y);
    if (cameoHit === "cat") {
      dispatchAction({ type: "pet_cat" });
      return;
    }
    if (cameoHit === "teaBoy") {
      dispatchAction({ type: "buy_tea" });
      return;
    }

    if (helpers.hitTestDelivery(x, y)) {
      dispatchAction({ type: "serve_delivery", slotIndex: counter.activeSlotIndex });
      return;
    }

    const custIdx = customers.hitTest(x, y);
    if (custIdx !== -1) {
      dispatchAction({ type: "serve_customer", slotIndex: counter.activeSlotIndex, customerIdx: custIdx });
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drag.active) return;
    const pos = getCanvasPos(e.clientX, e.clientY);
    drag.x = pos.x;
    drag.y = pos.y;
  });

  function finishPointerDrag(e) {
    if (!drag.active) return;
    const pos = getCanvasPos(e.clientX, e.clientY);
    const movedDist = Math.hypot(pos.x - drag.startX, pos.y - drag.startY);

    if (drag.kind === "empty_bowl") {
      const hit = counter.hitTest(pos.x, pos.y);
      if (movedDist < 16) {
        dispatchAction({ type: "grab_bowl" });
      } else if (hit && hit.type === "slot") {
        dispatchAction({ type: "grab_bowl", slotIndex: hit.index });
      } else if (pos.y > counter.counterTopY - 2) {
        dispatchAction({ type: "grab_bowl" });
      }
    } else if (drag.kind === "prep_bowl") {
      const hit = counter.hitTest(pos.x, pos.y);
      if (hit && hit.type === "trash") {
        dispatchAction({ type: "discard_slot", slotIndex: drag.slotIndex });
      } else if (helpers.hitTestDelivery(pos.x, pos.y)) {
        dispatchAction({ type: "serve_delivery", slotIndex: drag.slotIndex });
      } else {
        const custIdx = customers.hitTest(pos.x, pos.y);
        if (custIdx !== -1) {
          dispatchAction({ type: "serve_customer", slotIndex: drag.slotIndex, customerIdx: custIdx });
        }
      }
    }

    drag.active = false;
    drag.kind = null;
    drag.slotIndex = -1;
  }

  window.addEventListener("pointerup", finishPointerDrag);
  window.addEventListener("pointercancel", () => {
    drag.active = false;
    drag.kind = null;
    drag.slotIndex = -1;
  });
  window.addEventListener("resize", syncCanvasResolution);
  window.addEventListener("orientationchange", () => {
    setTimeout(syncCanvasResolution, 80);
  });
  if (typeof ResizeObserver === "function" && stageWrapper) {
    const ro = new ResizeObserver(() => syncCanvasResolution());
    ro.observe(stageWrapper);
  }
  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("fullscreenchange", syncFullscreenState);
    document.addEventListener("webkitfullscreenchange", syncFullscreenState);
  }

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      if (e.code === "Escape" && isSupplyPhoneOpen()) toggleSupplyPhone(false);
      return;
    }
    soundFX.unlock();
    if (e.code === "KeyM") {
      soundFX.toggleMute();
      saveProgress();
      updateMuteLabel();
      return;
    }
    if (e.code === "KeyP" || e.code === "Escape") {
      if (isSupplyPhoneOpen()) {
        toggleSupplyPhone(false);
        return;
      }
      if (game.state === STATE.PLAYING || game.state === STATE.PAUSED) togglePause();
      return;
    }
    if (game.state !== STATE.PLAYING) return;

    if (e.code === "KeyO") {
      e.preventDefault();
      toggleSupplyPhone();
      return;
    }

    if (e.code === "Space") {
      e.preventDefault();
      dispatchAction({ type: "grab_bowl" });
      return;
    }

    if (e.code === "KeyT") {
      dispatchAction({ type: "use_pot", potId: "tagen", slotIndex: counter.activeSlotIndex });
      return;
    }
    if (e.code === "KeyB") {
      dispatchAction({ type: "use_pot", potId: "pepsi", slotIndex: counter.activeSlotIndex });
      return;
    }
    if (e.code === "KeyF") {
      dispatchAction({ type: "use_takleya_pan" });
      return;
    }
    if (e.code === "KeyR") {
      dispatchAction({ type: "stir_all_pots" });
      return;
    }
    if (e.code === "KeyG") {
      dispatchAction({ type: "use_pot", potId: "torshi", slotIndex: counter.activeSlotIndex });
      return;
    }
    if (e.code === "KeyC") {
      dispatchAction({ type: "use_pot", potId: "asab", slotIndex: counter.activeSlotIndex });
      return;
    }
    if (e.code === "KeyQ" && (game.upgrades.quickBase || 0) > 0) {
      dispatchAction({ type: "quick_base" });
      return;
    }

    const potIndex = Number(e.key) - 1;
    if (potIndex >= 0 && potIndex < CONFIG.INGREDIENTS.length) {
      dispatchAction({ type: "use_pot", potId: CONFIG.INGREDIENTS[potIndex].id, slotIndex: counter.activeSlotIndex });
      return;
    }

    // Keys 8, 9, 0 for unlocked Desserts
    const dessertMatch = (CONFIG.DESSERTS || []).find((d) => d.hotkey === e.key);
    if (dessertMatch && (game.upgrades[dessertMatch.id] || 0) > 0) {
      dispatchAction({ type: "use_pot", potId: dessertMatch.id, slotIndex: counter.activeSlotIndex });
    }
  });

  // UI Buttons
  const handleLangToggle = () => {
    I18n.toggleLang();
    refreshAllTexts();
  };
  langBtn.addEventListener("click", handleLangToggle);
  if (startLangBtn) startLangBtn.addEventListener("click", handleLangToggle);

  sideShopToggleBtn.addEventListener("click", () => toggleSidePanel());
  sideShopCloseBtn.addEventListener("click", () => toggleSidePanel(false));

  if (phoneToggleBtn) phoneToggleBtn.addEventListener("click", () => toggleSupplyPhone());
  if (supplyPhoneCloseBtn) supplyPhoneCloseBtn.addEventListener("click", () => toggleSupplyPhone(false));
  if (supplyPhoneOverlay) {
    supplyPhoneOverlay.addEventListener("click", (e) => {
      if (e.target === supplyPhoneOverlay) toggleSupplyPhone(false);
    });
  }
  if (supplyPhoneEls.tabItemsBtn) {
    supplyPhoneEls.tabItemsBtn.addEventListener("click", () => {
      supply.activeTab = "items";
      renderSupplyPhone();
    });
  }
  if (supplyPhoneEls.tabBundlesBtn) {
    supplyPhoneEls.tabBundlesBtn.addEventListener("click", () => {
      supply.activeTab = "bundles";
      renderSupplyPhone();
    });
  }

  if (deviceModeBtn) {
    deviceModeBtn.addEventListener("click", () => {
      const nextIdx = (DEVICE_MODES.indexOf(game.deviceMode) + 1) % DEVICE_MODES.length;
      applyDeviceMode(DEVICE_MODES[nextIdx]);
    });
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", toggleFullscreen);
  }
  if (stageExitFsBtn) {
    stageExitFsBtn.addEventListener("click", exitFullscreenSafe);
  }

  if (devicePickerStart && typeof devicePickerStart.querySelectorAll === "function") {
    devicePickerStart.querySelectorAll("[data-device-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.getAttribute("data-device-choice");
        applyDeviceMode(chosen);
        enterFullscreenSafe();
      });
    });
  }

  // Friends & Co-op Menus (Hub, Host, Join, In-Game Roster)
  function openCoopModal(preferredTab = null) {
    game.coopReturnOverlay =
      game.state === STATE.MENU
        ? startOverlay
        : game.state === STATE.PAUSED
        ? pauseOverlay
        : game.state === STATE.DAY_COMPLETE
        ? dayCompleteOverlay
        : game.state === STATE.SHOP
        ? shopOverlay
        : null;

    if (coopNicknameInput) coopNicknameInput.value = coop.localProfile.name || "";
    if (coopStationSelect) coopStationSelect.value = coop.localProfile.station || "all";

    const defaultTab =
      preferredTab ||
      (coop.isActive() && game.state === STATE.PLAYING
        ? "roster"
        : coop.role === "host"
        ? "host"
        : "hub");
    setCoopTab(defaultTab);
    updateCoopUI(coop.status, coop.role, coop.roomCode);
    showOverlay(coopOverlay);
  }

  function closeCoopModal() {
    showOverlay(game.coopReturnOverlay);
  }

  function copyWithFeedback(btn, text, origKey) {
    if (text && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    if (!btn) return;
    btn.textContent = I18n.t("coopCopied");
    setTimeout(() => {
      btn.textContent = I18n.t(origKey);
    }, 2000);
  }

  if (coopTopBtn) coopTopBtn.addEventListener("click", () => openCoopModal());
  if (coopStatusChip) coopStatusChip.addEventListener("click", () => openCoopModal(coop.isActive() ? "roster" : "hub"));
  if (startCoopBtn) startCoopBtn.addEventListener("click", () => openCoopModal("hub"));
  if (pauseCoopBtn) pauseCoopBtn.addEventListener("click", () => openCoopModal(coop.isActive() ? "roster" : "hub"));
  if (coopBackBtn) coopBackBtn.addEventListener("click", closeCoopModal);
  if (coopResumeBtn) coopResumeBtn.addEventListener("click", () => showOverlay(null));

  if (coopTabs && typeof coopTabs.querySelectorAll === "function") {
    coopTabs.querySelectorAll("[data-coop-tab]").forEach((btn) => {
      btn.addEventListener("click", () => setCoopTab(btn.getAttribute("data-coop-tab")));
    });
  }

  if (coopNicknameInput) {
    coopNicknameInput.addEventListener("input", () => {
      coop.setProfile(coopNicknameInput.value, undefined);
    });
  }
  if (coopStationSelect) {
    coopStationSelect.addEventListener("change", () => {
      coop.setProfile(undefined, coopStationSelect.value);
    });
  }
  if (typeof document !== "undefined" && typeof document.querySelectorAll === "function") {
    document.querySelectorAll("[data-station-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const st = btn.getAttribute("data-station-choice");
        coop.setProfile(undefined, st);
        if (coopStationSelect) coopStationSelect.value = st;
      });
    });
  }

  if (hubHostBtn) {
    hubHostBtn.addEventListener("click", () => {
      soundFX.unlock();
      if (!coop.roomCode || coop.role !== "host") {
        initCoopRoomState();
        coop.hostRoom();
      }
      setCoopTab("host");
    });
  }
  if (hubJoinBtn) {
    hubJoinBtn.addEventListener("click", () => setCoopTab("join"));
  }
  if (hubQuickCopyBtn) {
    hubQuickCopyBtn.addEventListener("click", () => {
      copyWithFeedback(hubQuickCopyBtn, coop.getShareURL(), "coopCopyLink");
    });
  }
  if (hubAddFriendBtn) {
    const addFriendFromHub = () => {
      const rawCode = hubFriendCodeInput ? hubFriendCodeInput.value : "";
      const code = CoopManager.extractCode(rawCode) || coop.roomCode || "";
      if (!code) {
        if (coopErrorText) {
          coopErrorText.hidden = false;
          coopErrorText.textContent = I18n.t("coopFriendCodeRequired");
        }
        if (hubFriendCodeInput) hubFriendCodeInput.focus();
        return;
      }
      if (coopErrorText) coopErrorText.hidden = true;
      const name = hubFriendNameInput && hubFriendNameInput.value.trim() ? hubFriendNameInput.value.trim() : code;
      CoopManager.saveFriend(name, code);
      if (hubFriendNameInput) hubFriendNameInput.value = "";
      if (hubFriendCodeInput) hubFriendCodeInput.value = "";
      renderSavedFriends();
      const orig = hubAddFriendBtn.textContent;
      hubAddFriendBtn.textContent = "✓";
      setTimeout(() => {
        hubAddFriendBtn.textContent = I18n.t("coopAddFriendBtn") || orig;
      }, 1200);
    };
    hubAddFriendBtn.addEventListener("click", addFriendFromHub);
    if (hubFriendCodeInput) {
      hubFriendCodeInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addFriendFromHub();
        }
      });
    }
    if (hubFriendNameInput) {
      hubFriendNameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          addFriendFromHub();
        }
      });
    }
  }

  if (hostRoomBtn) {
    hostRoomBtn.addEventListener("click", () => {
      soundFX.unlock();
      initCoopRoomState();
      coop.hostRoom();
      setCoopTab("host");
    });
  }

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener("click", () => {
      copyWithFeedback(copyCodeBtn, coop.roomCode, "coopCopyCode");
    });
  }

  if (copyInviteBtn) {
    copyInviteBtn.addEventListener("click", () => {
      copyWithFeedback(copyInviteBtn, coop.getShareURL(), "coopCopyLink");
    });
  }

  if (joinRoomBtn) {
    const triggerJoin = () => {
      soundFX.unlock();
      const raw = joinCodeInput ? joinCodeInput.value : "";
      const extracted = CoopManager.extractCode(raw);
      if (joinCodeInput && extracted) joinCodeInput.value = extracted;
      coop.joinRoom(extracted || raw);
    };
    joinRoomBtn.addEventListener("click", triggerJoin);
    if (joinCodeInput) {
      joinCodeInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          triggerJoin();
        }
      });
    }
  }

  if (saveFriendBtn) {
    saveFriendBtn.addEventListener("click", () => {
      const code = CoopManager.extractCode(joinCodeInput ? joinCodeInput.value : "") || coop.roomCode || "";
      if (!code) {
        if (coopErrorText) {
          coopErrorText.hidden = false;
          coopErrorText.textContent = I18n.t("coopFriendCodeRequired");
        }
        if (joinCodeInput) joinCodeInput.focus();
        return;
      }
      if (coopErrorText) coopErrorText.hidden = true;
      const name = saveFriendNameInput && saveFriendNameInput.value.trim() ? saveFriendNameInput.value.trim() : code;
      CoopManager.saveFriend(name, code);
      renderSavedFriends();
      if (saveFriendNameInput) saveFriendNameInput.value = "";
      setCoopTab("hub");
    });
  }

  if (coopNewCartBtn) {
    coopNewCartBtn.addEventListener("click", () => {
      initCoopRoomState(true);
      if (coop && coop.role === "host" && coop.isConnected()) {
        coop.maybeSendSnapshot(buildSnapshot(), true);
      }
    });
  }

  if (cartsManageBtn) {
    cartsManageBtn.addEventListener("click", () => {
      renderCartsUI();
      showOverlay(cartsOverlay);
    });
  }
  if (cartsCloseBtn) {
    cartsCloseBtn.addEventListener("click", () => showOverlay(startOverlay));
  }
  if (createNewCartBtn) {
    const triggerNewCart = () => {
      const name = newCartNameInput ? newCartNameInput.value : "";
      const mode = newCartModeSelect ? newCartModeSelect.value : "solo";
      createNewSoloCart(name, mode);
      if (newCartNameInput) newCartNameInput.value = "";
      if (mode === "coop") {
        const st = loadCartStore();
        const active = getActiveCartMeta(st);
        const targetCode = (active && active.roomCode) || CoopManager.generateCode();
        if (coop && coop.isConnected()) {
          initCoopRoomState(false);
          coop.maybeSendSnapshot(buildSnapshot(), true);
          openCoopModal("roster");
        } else {
          initCoopRoomState(false);
          coop.hostRoom(targetCode);
          openCoopModal("host");
        }
      } else {
        showOverlay(startOverlay);
      }
    };
    createNewCartBtn.addEventListener("click", triggerNewCart);
    if (newCartNameInput) {
      newCartNameInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          triggerNewCart();
        }
      });
    }
  }

  if (coopStartShiftBtn) {
    coopStartShiftBtn.addEventListener("click", () => {
      soundFX.unlock();
      enterFullscreenSafe();
      startDay(game.day);
    });
  }

  if (coopReconnectBtn) {
    coopReconnectBtn.addEventListener("click", () => coop.reconnectNow());
  }

  if (coopLeaveBtn) {
    coopLeaveBtn.addEventListener("click", () => {
      coop.leaveRoom();
      supply.reset();
      loadProgress();
      counter.resetDay(game.upgrades, true);
      refreshAllTexts();
      game.state = STATE.MENU;
      showOverlay(startOverlay);
    });
  }

  startBtn.addEventListener("click", startOrContinueRun);
  if (startRushBtn) startRushBtn.addEventListener("click", startRushMode);
  resumeBtn.addEventListener("click", togglePause);
  if (stagePauseBtn) {
    stagePauseBtn.addEventListener("click", togglePause);
  }
  if (pauseUpgradesBtn) {
    pauseUpgradesBtn.addEventListener("click", () => openShop(true));
  }
  if (pauseDeviceBtn) {
    pauseDeviceBtn.addEventListener("click", () => {
      const nextIdx = (DEVICE_MODES.indexOf(game.deviceMode) + 1) % DEVICE_MODES.length;
      applyDeviceMode(DEVICE_MODES[nextIdx]);
    });
  }
  openShopBtn.addEventListener("click", () => openShop(false));
  quickNextDayBtn.addEventListener("click", () => {
    if (game.rushMode) startRushMode();
    else startDay(game.day + 1);
  });
  if (luckyWheelBtn) {
    luckyWheelBtn.addEventListener("click", () => {
      if (game.wheelSpunToday || game.dayCash < game.dayGoal) return;
      game.wheelSpunToday = true;
      game.wheelPrizeText = features.spinLuckyWheel(game, counter, soundFX);
      saveProgress();
      renderDayCompleteText();
      renderSidePanel();
    });
  }
  if (cartNameInput) {
    cartNameInput.addEventListener("input", () => {
      features.cartName = cartNameInput.value.slice(0, 22);
      saveProgress();
    });
  }
  if (charityBtn) {
    charityBtn.addEventListener("click", () => {
      const cCfg = CONFIG.CHARITY || {};
      const cCost = cCfg.cost || 150;
      if (game.charityDonatedToday || game.wallet < cCost) return;
      game.wallet -= cCost;
      game.charityDonatedToday = true;
      game.charityBlessingNextDay = true;
      adjustRating(cCfg.ratingGain || 0.45);
      soundFX.playUpgrade();
      saveProgress();
      renderDayCompleteText();
      renderSidePanel();
    });
  }
  nextDayBtn.addEventListener("click", () => {
    if (game.shopOpenedFromPause) {
      game.shopOpenedFromPause = false;
      game.state = STATE.PLAYING;
      showOverlay(null);
    } else {
      startDay(game.day + 1);
    }
  });
  pauseBtn.addEventListener("click", togglePause);
  if (radioBtn) {
    radioBtn.addEventListener("click", () => {
      soundFX.cycleRadio();
      syncRadioLabel();
    });
  }
  if (themesBtn) {
    themesBtn.addEventListener("click", () => {
      renderFeaturesDrawer();
      showOverlay(featuresOverlay);
    });
  }
  if (featuresCloseBtn) {
    featuresCloseBtn.addEventListener("click", () => showOverlay(null));
  }
  if (quickChangeBtn) {
    quickChangeBtn.addEventListener("click", () => {
      if (features.claimQuickChange(game, soundFX, particles, view.isPortrait)) {
        saveProgress();
        renderSidePanel();
        syncQuickChangeBtn();
      }
    });
  }
  muteBtn.addEventListener("click", () => {
    soundFX.unlock();
    soundFX.toggleMute();
    saveProgress();
    updateMuteLabel();
  });

  bindSafeReset(startResetBtn, true);
  bindSafeReset(restartPauseBtn, false);
  bindSafeReset(sideResetBtn, true);

  // --- Update Loop ---
  let supplyUiTimer = 0;
  function update(dt) {
    game.bgTime += dt;
    if (game.shakeTimer > 0) game.shakeTimer = Math.max(0, game.shakeTimer - dt);

    if (game.state !== STATE.PLAYING) return;

    // Guest only animates local particles & visual timers; Host drives simulation
    if (coop && coop.role === "guest") {
      counter.time += dt;
      customers.time += dt;
      helpers.time += dt;
      if (counter.bowlStack.bounce > 0) counter.bowlStack.bounce = Math.max(0, counter.bowlStack.bounce - dt * 5);
      if (counter.trashBin.bounce > 0) counter.trashBin.bounce = Math.max(0, counter.trashBin.bounce - dt * 5);
      for (const p of counter.pots) {
        if (p.bounce > 0) p.bounce = Math.max(0, p.bounce - dt * 6);
      }
      for (const slot of counter.slots) {
        if (slot.bounce > 0) slot.bounce = Math.max(0, slot.bounce - dt * 5);
        if (slot.pouring && slot.pouring.timer > 0) {
          slot.pouring.timer = Math.max(0, slot.pouring.timer - dt);
        }
      }
      for (const c of customers.slots) {
        if (!c) continue;
        c.enterAnim = Math.min(1, (c.enterAnim || 0) + dt * 4.5);
        if (c.mood === "waiting" && c.patience > 0) {
          c.patience = Math.max(0, c.patience - dt * 0.85);
        }
      }
      for (const d of supply.deliveries) {
        d.remaining = Math.max(0, d.remaining - dt);
      }
      particles.update(dt);
      supplyUiTimer += dt;
      if (supplyUiTimer >= 0.2) {
        supplyUiTimer = 0;
        renderSupplyPhone();
      }
      return;
    }

    game.dayTimeLeft -= dt;
    const totalDur = game.rushMode
      ? ((CONFIG.RUSH_MODE && CONFIG.RUSH_MODE.DURATION) || 180)
      : CONFIG.DAY_DURATION;
    const shiftProgress = Math.max(
      0,
      Math.min(1, 1 - game.dayTimeLeft / Math.max(1, totalDur))
    );

    counter.update(dt, soundFX, particles);
    supply.update(dt, counter, soundFX, particles, () => {
      saveProgress();
      renderSupplyPhone();
      if (coop && coop.role === "host") {
        coop.send({ type: "sfx", method: "playDeliveryArrived" });
        coop.maybeSendSnapshot(buildSnapshot(), true);
      }
    });
    const evUpdate = events.update(dt, game, soundFX, particles, view.isPortrait);
    if (evUpdate && evUpdate.started && evUpdate.id === "baladeya" && coop && coop.role === "host") {
      coop.send({ type: "sfx", method: "playPoliceSiren" });
    }
    features.update(dt, game, soundFX, particles, view.isPortrait);
    syncQuickChangeBtn();
    helpers.update(dt, game.day, game.upgrades, counter, customers, soundFX, particles, (slotIdx, custIdx) =>
      attemptServe(slotIdx, custIdx)
    );
    particles.update(dt);

    customers.update(
      dt,
      game.rushMode ? Math.max(2, game.day) : game.day,
      game.upgrades,
      soundFX,
      particles,
      (cust) => {
        applyMistakePenalty(cust.x, cust.y - 120, true);
      },
      counter,
      shiftProgress,
      {
        matchRush: events.isMatchRush(),
        isRushMode: game.rushMode,
        eventPatienceMult: (game.patienceFreezeTimer || 0) > 0 ? 0 : events.getPatienceDrainMultiplier(),
      }
    );

    if (game.feverTimer > 0) {
      game.feverTimer = Math.max(0, game.feverTimer - dt);
    }
    if (game.teaBoostTimer > 0) {
      game.teaBoostTimer = Math.max(0, game.teaBoostTimer - dt);
    }
    if (game.patienceFreezeTimer > 0) {
      game.patienceFreezeTimer = Math.max(0, game.patienceFreezeTimer - dt);
    }
    if (game.tipBoostTimer > 0) {
      game.tipBoostTimer = Math.max(0, game.tipBoostTimer - dt);
    }
    updateLuckyOfferSystem(dt);
    counter.feverActive = (game.feverTimer || 0) > 0 || (game.teaBoostTimer || 0) > 0;

    supplyUiTimer += dt;
    if (supplyUiTimer >= 0.2) {
      supplyUiTimer = 0;
      supply.updateBadge(phoneAlertBadge, phoneEtaChip, counter, game.upgrades);
      if (isSupplyPhoneOpen()) {
        supply.renderDeliveriesOnly(supplyPhoneEls);
        updateInstantDeliveryAdBtn();
      }
    }

    if (game.state === STATE.PLAYING && game.dayTimeLeft <= 0) {
      game.dayTimeLeft = 0;
      endDay();
      return;
    }

    if (coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), false);
    }
  }

  // --- Render Scene ---
  function render() {
    ctx.save();
    if (typeof ctx.setTransform === "function") {
      ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    }
    ctx.translate(view.offsetX, view.offsetY);
    ctx.scale(view.scale, view.scale);

    if (game.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    }

    const bounds = { left: view.left, right: view.right, top: view.top, bottom: view.bottom };
    drawEgyptianStreetBackdrop(bounds);
    const activeSlot = counter.getActiveSlot();
    const activeIngs = activeSlot && activeSlot.hasBowl ? activeSlot.ingredients : [];

    helpers.draw(ctx, game.upgrades, activeIngs);
    customers.draw(ctx, activeIngs);
    features.drawCameos(ctx);
    counter.draw(ctx, drag.active && drag.kind === "prep_bowl" ? drag.slotIndex : -1, bounds);
    features.drawWeather(ctx, bounds, game.bgTime);
    events.drawAtmosphere(ctx, bounds);
    particles.draw(ctx);

    if (drag.active) {
      if (drag.kind === "empty_bowl") {
        counter.drawKosharyBowl(ctx, drag.x, drag.y, 40, []);
      } else if (drag.kind === "prep_bowl") {
        const s = counter.slots[drag.slotIndex];
        if (s) counter.drawKosharyBowl(ctx, drag.x, drag.y, 44, s.ingredients);
      }
    }

    if (game.state !== STATE.MENU) {
      drawTopHUD();
    }

    ctx.restore();
  }

  function drawEgyptianStreetBackdrop(bounds) {
    const baseW = view.isPortrait ? 540 : CONFIG.CANVAS_WIDTH;
    const skyBotY = counter.counterTopY + 8;
    const leftX = Math.min(0, bounds.left);
    const rightX = Math.max(baseW, bounds.right);
    const topY = Math.min(0, bounds.top);
    const spanW = rightX - leftX;
    const outline = CONFIG.OUTLINE;

    const shiftProg = game.rushMode ? 0.5 : Math.max(0, Math.min(1, 1 - game.dayTimeLeft / CONFIG.DAY_DURATION));
    const sky = ctx.createLinearGradient(0, topY, 0, skyBotY);
    if (game.shopTier >= 3 || shiftProg >= 0.78) {
      // Night / Downtown Empire twilight
      sky.addColorStop(0, "#1d2d50");
      sky.addColorStop(0.55, "#5b21b6");
      sky.addColorStop(1, "#ff9f1c");
    } else if (game.shopTier === 2 || shiftProg >= 0.48) {
      // Golden Sunset
      sky.addColorStop(0, "#1b9aaa");
      sky.addColorStop(0.6, "#fb923c");
      sky.addColorStop(1, "#fde047");
    } else {
      // Classic Cairo Street Cart daylight
      sky.addColorStop(0, "#5cb8ff");
      sky.addColorStop(0.6, "#ffd28f");
      sky.addColorStop(1, "#ffae63");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(leftX, topY, spanW, skyBotY - topY);

    const buildings = [
      { x: -320, w: 170, h: 190, c: "#d89868" },
      { x: -160, w: 170, h: 205, c: "#eab683" },
      { x: 0, w: 155, h: 175, c: "#e6b88a" },
      { x: 145, w: 180, h: 215, c: "#d99b6c" },
      { x: 320, w: 160, h: 160, c: "#f0c89c" },
      { x: 475, w: 200, h: 205, c: "#cf8b5d" },
      { x: 670, w: 170, h: 185, c: "#eab683" },
      { x: 835, w: 195, h: 220, c: "#d89868" },
      { x: 1020, w: 180, h: 185, c: "#f0c89c" },
      { x: 1190, w: 180, h: 210, c: "#cf8b5d" },
    ];
    for (const b of buildings) {
      if (b.x + b.w < leftX || b.x > rightX) continue;
      ctx.fillStyle = b.c;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.fillRect(b.x, skyBotY - 10 - b.h, b.w, b.h + 10);
      ctx.strokeRect(b.x, skyBotY - 10 - b.h, b.w, b.h + 10);

      ctx.fillStyle = "#5c3b28";
      for (let wx = b.x + 24; wx < b.x + b.w - 30; wx += 48) {
        ctx.beginPath();
        ctx.roundRect(wx, skyBotY - 10 - b.h + 34, 22, 34, [11, 11, 0, 0]);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#d99b26";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.fillRect(6, topY, 16, skyBotY - topY);
    ctx.strokeRect(6, topY, 16, skyBotY - topY);
    ctx.fillRect(baseW - 22, topY, 16, skyBotY - topY);
    ctx.strokeRect(baseW - 22, topY, 16, skyBotY - topY);

    // Colorful Khayamiya awning spanning full screen top (supports Skins & Shop Tiers!)
    const stripeColors = features.getStripeColors(game.shopTier);
    const scallopW = 64;
    const startI = Math.floor(leftX / scallopW) - 1;
    const endI = Math.ceil(rightX / scallopW) + 1;
    const awningH = Math.max(22, 22 - topY);
    for (let i = startI; i <= endI; i++) {
      ctx.fillStyle = stripeColors[((i % 4) + 4) % 4];
      ctx.beginPath();
      ctx.moveTo(i * scallopW, topY);
      ctx.lineTo((i + 1) * scallopW, topY);
      ctx.lineTo((i + 1) * scallopW, topY + awningH);
      ctx.arc(i * scallopW + scallopW / 2, topY + awningH, scallopW / 2, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Custom Neon Cart Name Sign on top of the awning
    if (features.cartName && features.cartName.trim()) {
      const signText = features.cartName.trim();
      const cx = baseW / 2;
      const sy = topY + awningH + 14;
      ctx.save();
      ctx.font = I18n.getFont(900, 13);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      const sw = Math.max(120, ctx.measureText(signText).width + 26);
      ctx.fillStyle = "rgba(17, 24, 39, 0.92)";
      ctx.strokeStyle = "#ec4899";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(cx - sw / 2, sy - 11, sw, 22, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(signText, cx, sy);
      ctx.restore();
    }

    drawUpgradeProps(baseW, skyBotY, outline);
  }

  function drawUpgradeProps(baseW, skyBotY, outline) {
    const up = game.upgrades || {};
    const yBase = skyBotY - 12;

    if ((up.shopAc || 0) > 0) {
      const acX = view.isPortrait ? baseW - 92 : baseW - 128;
      const acY = view.isPortrait ? 128 : 108;
      const acW = 80;
      const acH = 28;
      ctx.save();
      const bodyGrad = ctx.createLinearGradient(acX, acY, acX, acY + acH);
      bodyGrad.addColorStop(0, "#ffffff");
      bodyGrad.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(acX, acY, acW, acH, 7);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(100,116,139,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(acX + 8, acY + 5);
      ctx.lineTo(acX + acW - 8, acY + 5);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(acX + acW - 24, acY + 8, 18, 9, 2);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.font = "800 7px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(up.shopAc >= 2 ? "18°C" : "22°C", acX + acW - 15, acY + 12.5);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(acX + 7, acY + 19, acW - 14, 5);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(acX + 9, acY + 21, acW - 18, 2);
      const wave = (game.bgTime * 1.8) % 1;
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.75 - wave * 0.6})`;
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 4; i++) {
        const lx = acX + 12 + i * 18;
        const ly = acY + acH + 2 + wave * 14;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.quadraticCurveTo(lx - 4, ly + 5, lx + 1, ly + 10);
        ctx.stroke();
      }
      ctx.restore();
    }

    if ((up.digitalQueue || 0) > 0) {
      const qx = view.isPortrait ? 14 : 22;
      const qy = view.isPortrait ? 126 : 106;
      const qw = 84;
      const qh = 34;
      ctx.save();
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(qx, qy, qw, qh, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#090d16";
      ctx.fillRect(qx + 4, qy + 4, qw - 8, qh - 8);
      ctx.fillStyle = "#38bdf8";
      ctx.font = "800 7.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("ORDER / COMBO", qx + qw / 2, qy + 11);
      ctx.fillStyle = "#22c55e";
      ctx.font = "900 11px sans-serif";
      ctx.fillText(`#${customers.nextOrderNum - 1}  🔥x${game.combo}`, qx + qw / 2, qy + 23);
      ctx.restore();
    }

    if ((up.goldenTrophy || 0) > 0) {
      const tx = view.isPortrait ? baseW - 34 : baseW - 44;
      const ty = yBase - 8;
      ctx.save();
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(tx - 9, ty - 14, 5, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx + 9, ty - 14, 5, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      const cupGrad = ctx.createLinearGradient(tx - 10, ty - 22, tx + 10, ty);
      cupGrad.addColorStop(0, "#fef08a");
      cupGrad.addColorStop(0.5, "#facc15");
      cupGrad.addColorStop(1, "#ca8a04");
      ctx.fillStyle = cupGrad;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tx - 10, ty - 22);
      ctx.lineTo(tx + 10, ty - 22);
      ctx.quadraticCurveTo(tx + 8, ty - 8, tx + 3, ty - 6);
      ctx.lineTo(tx - 3, ty - 6);
      ctx.quadraticCurveTo(tx - 8, ty - 8, tx - 10, ty - 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#eab308";
      ctx.fillRect(tx - 3, ty - 6, 6, 5);
      ctx.fillStyle = "#78350f";
      ctx.strokeRect(tx - 9, ty - 1, 18, 7);
      ctx.fillRect(tx - 9, ty - 1, 18, 7);
      const glint = 0.5 + 0.5 * Math.sin(game.bgTime * 4);
      ctx.fillStyle = `rgba(255,255,255,${0.4 + glint * 0.6})`;
      ctx.beginPath();
      ctx.arc(tx - 4, ty - 17, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if ((up.ownPlace || 0) > 0) {
      const ox = view.isPortrait ? baseW - 142 : baseW - 184;
      const oy = view.isPortrait ? 128 : 108;
      ctx.save();
      ctx.fillStyle = "#78350f";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(ox, oy, 44, 30, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fef3c7";
      ctx.fillRect(ox + 4, oy + 4, 36, 22);
      ctx.fillStyle = "#92400e";
      ctx.fillRect(ox + 8, oy + 8, 20, 2);
      ctx.fillRect(ox + 8, oy + 12, 16, 2);
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(ox + 31, oy + 19, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(ox + 31, oy + 19, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if ((up.smartPos || 0) > 0) {
      const px = view.isPortrait ? 22 : 30;
      const py = yBase - 8;
      ctx.save();
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.5;
      ctx.fillRect(px + 5, py - 24, 14, 10);
      ctx.strokeRect(px + 5, py - 24, 14, 10);
      ctx.fillStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py - 16, 24, 26, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(px + 3, py - 13, 18, 10);
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "900 6.5px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PAY", px + 12, py - 6);
      ctx.fillStyle = "#94a3b8";
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillRect(px + 4 + c * 6, py + r * 4, 4, 2.5);
        }
      }
      ctx.restore();
    }

    if ((up.streetSeating || 0) > 0 && !view.isPortrait) {
      const sx = baseW - 58;
      const sy = yBase + 6;
      ctx.save();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.fillStyle = "#475569";
      ctx.fillRect(sx - 2, sy - 14, 4, 16);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.ellipse(sx, sy - 14, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.ellipse(sx - 22, sy - 6, 8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if ((up.viralAds || 0) > 0) {
      const vx = view.isPortrait ? 104 : 116;
      const vy = view.isPortrait ? 128 : 108;
      ctx.save();
      ctx.fillStyle = "#111827";
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(vx, vy, 58, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.font = "900 9px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`★ 5.0 VIRAL`, vx + 29, vy + 11);
      ctx.restore();
    }

    if ((up.secondBranch || 0) > 0) {
      const bx = view.isPortrait ? baseW / 2 : baseW / 2 + 165;
      const by = view.isPortrait ? 128 : 110;
      ctx.save();
      ctx.fillStyle = "#92400e";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx - 36, by, 72, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.font = "900 8.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`🏢 +${up.secondBranch} BRANCH`, bx, by + 10);
      ctx.restore();
    }

    if ((up.solarSign || 0) > 0) {
      const nx = baseW / 2;
      const ny = view.isPortrait ? 104 : 88;
      const pulse = 0.75 + 0.25 * Math.sin(game.bgTime * 5);
      ctx.save();
      ctx.fillStyle = "#090d16";
      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(nx - 66, ny - 11, 132, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = up.solarSign >= 2 ? "#38bdf8" : "#fde047";
      ctx.font = "900 10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✨ KOSHARY ★ كشري ✨", nx, ny);
      ctx.restore();
    }

    if ((up.selfServeDrinks || 0) > 0 && !view.isPortrait) {
      const fx = baseW - 30;
      const fy = yBase - 36;
      ctx.save();
      ctx.fillStyle = "#0ea5e9";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(fx - 12, fy, 24, 38, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(fx - 8, fy + 4, 16, 26);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(fx - 6, fy + 8, 5, 7);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(fx + 1, fy + 8, 5, 7);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(fx - 6, fy + 19, 5, 7);
      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(fx + 1, fy + 19, 5, 7);
      ctx.restore();
    }

    if ((up.vipLounge || 0) > 0) {
      const vx = view.isPortrait ? 18 : 112;
      const vy = yBase - 4;
      ctx.save();
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.8;
      ctx.fillRect(vx, vy - 18, 4, 18);
      ctx.fillRect(vx + 28, vy - 18, 4, 18);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(vx + 2, vy - 14);
      ctx.quadraticCurveTo(vx + 16, vy - 6, vx + 30, vy - 14);
      ctx.stroke();
      ctx.restore();
    }

    if ((up.autoCashierServe || 0) > 0) {
      const bx = view.isPortrait ? 52 : 62;
      const by = yBase - 8;
      ctx.save();
      ctx.fillStyle = "#fef3c7";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.8;
      ctx.fillRect(bx, by - 10, 18, 10);
      ctx.strokeRect(bx, by - 10, 18, 10);
      ctx.fillRect(bx + 2, by - 19, 14, 9);
      ctx.strokeRect(bx + 2, by - 19, 14, 9);
      ctx.restore();
    }

    if ((up.heatLamps || 0) > 0) {
      const lx1 = view.isPortrait ? 190 : 410;
      const lx2 = view.isPortrait ? 350 : 614;
      const ly = view.isPortrait ? 160 : 140;
      ctx.save();
      for (const lx of [lx1, lx2]) {
        const glow = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 26);
        glow.addColorStop(0, "rgba(251, 146, 60, 0.55)");
        glow.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, ly + 8, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ea580c";
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(lx - 9, ly + 6);
        ctx.lineTo(lx + 9, ly + 6);
        ctx.lineTo(lx + 4, ly - 3);
        ctx.lineTo(lx - 4, ly - 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    if ((up.musicSpeaker || 0) > 0) {
      const sx = view.isPortrait ? 16 : 24;
      const sy = view.isPortrait ? 166 : 148;
      const bounce = Math.sin(game.bgTime * 10) * 1.2;
      ctx.save();
      ctx.fillStyle = "#111827";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(sx, sy, 22, 28, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(sx + 11, sy + 17, 6 + bounce * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.font = "900 10px sans-serif";
      ctx.fillText("🎵", sx + 26, sy + 10 + bounce);
      ctx.restore();
    }

    if ((up.nightLights || 0) > 0) {
      ctx.save();
      const colors = ["#fde047", "#fb7185", "#38bdf8", "#34d399"];
      const step = view.isPortrait ? 54 : 74;
      for (let x = 36; x < baseW - 24; x += step) {
        const c = colors[Math.floor(x / step) % colors.length];
        const glow = 0.55 + 0.45 * Math.sin(game.bgTime * 4 + x);
        ctx.globalAlpha = glow;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x, 62, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if ((up.diamondTrophy || 0) > 0) {
      const dx = view.isPortrait ? baseW - 72 : baseW - 86;
      const dy = yBase - 14;
      ctx.save();
      ctx.fillStyle = "#38bdf8";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 12);
      ctx.lineTo(dx + 10, dy - 2);
      ctx.lineTo(dx, dy + 8);
      ctx.lineTo(dx - 10, dy - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if ((up.goldenEmperor || 0) > 0) {
      const ex = baseW / 2;
      const ey = view.isPortrait ? 80 : 66;
      const glow = 0.7 + 0.3 * Math.sin(game.bgTime * 4);
      ctx.save();
      ctx.fillStyle = "rgba(120, 53, 15, 0.92)";
      ctx.strokeStyle = `rgba(250, 204, 21, ${glow})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(ex - 96, ey - 12, 192, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.font = "900 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("👑 GOLDEN EMPEROR PALACE 👑", ex, ey);
      ctx.restore();
    }

    if ((up.aiRoboChef || 0) > 0) {
      const rx = view.isPortrait ? 16 : 128;
      const ry = view.isPortrait ? 196 : 148;
      const scan = (game.bgTime * 2.5) % 1;
      ctx.save();
      ctx.fillStyle = "rgba(8, 47, 73, 0.9)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(rx, ry, 86, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.fillRect(rx + 4, ry + 4 + scan * 20, 78, 3);
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "900 9.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🦾 AI ROBO-CHEF", rx + 43, ry + 15);
      ctx.restore();
    }

    if ((up.quantumKitchen || 0) > 0) {
      const dx = (view.isPortrait ? 380 : 790) + Math.sin(game.bgTime * 2.5) * 18;
      const dy = (view.isPortrait ? 190 : 148) + Math.cos(game.bgTime * 3.5) * 5;
      ctx.save();
      ctx.fillStyle = "rgba(88, 28, 135, 0.9)";
      ctx.strokeStyle = "#c084fc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(dx - 38, dy - 12, 76, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f3e8ff";
      ctx.font = "900 9.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🛸 DRONE 30K", dx, dy);
      ctx.restore();
    }

    if ((up.cairoMegaCorp || 0) > 0) {
      const mx = baseW / 2;
      const my = view.isPortrait ? 52 : 42;
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(mx - 88, my - 11, 176, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#38bdf8";
      ctx.font = "900 10px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🌐 OSTA MEGA-CORP 40K", mx, my);
      ctx.restore();
    }
  }

  function drawTopHUD() {
    const outline = CONFIG.OUTLINE;
    const rtl = I18n.isRTL();
    const secs = Math.ceil(game.dayTimeLeft);
    const timeText = I18n.t("hudTime", { secs });
    const cashText = I18n.t("hudCash", { cash: game.dayCash, goal: game.dayGoal });
    const walletText = I18n.t("hudWallet", { wallet: game.wallet });
    const goalMet = game.dayCash >= game.dayGoal;
    const statusText = goalMet
      ? I18n.t("goalMetBadge")
      : `🔥 ${I18n.t("comboLabel", { n: game.combo })}`;

    ctx.save();
    ctx.direction = rtl ? "rtl" : "ltr";

    if (view.isPortrait) {
      // Compact 2-row Portrait HUD + Order Ticket strip (y=12..118)
      ctx.font = I18n.getFont(900, 14.5);
      ctx.fillStyle = "rgba(26, 17, 13, 0.86)";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(14, 12, 512, 70, 12);
      ctx.fill();
      ctx.stroke();

      if (rtl) {
        ctx.textAlign = "right";
        ctx.fillStyle = secs <= 12 ? "#ff595e" : "#ffca3a";
        ctx.fillText(timeText, 508, 36);
        ctx.fillStyle = goalMet ? "#38d399" : "#fff6e5";
        ctx.fillText(cashText, 385, 36);
        ctx.fillStyle = "#ffca3a";
        ctx.fillText(walletText, 508, 66);
        ctx.textAlign = "left";
        ctx.fillStyle = goalMet ? "#38d399" : game.combo > 0 ? "#ff9f1c" : "#cad3f5";
        ctx.fillText(statusText, 32, 66);
      } else {
        ctx.textAlign = "left";
        ctx.fillStyle = secs <= 12 ? "#ff595e" : "#ffca3a";
        ctx.fillText(timeText, 32, 36);
        ctx.fillStyle = goalMet ? "#38d399" : "#fff6e5";
        ctx.fillText(cashText, 145, 36);
        ctx.fillStyle = "#ffca3a";
        ctx.fillText(walletText, 32, 66);
        ctx.textAlign = "right";
        ctx.fillStyle = goalMet ? "#38d399" : game.combo > 0 ? "#ff9f1c" : "#cad3f5";
        ctx.fillText(statusText, 508, 66);
      }

      drawOrderTicketBoard(14, 88, 512, 28);
      drawPacingBadge(270, 128);
      ctx.restore();
      return;
    }

    const hudY = 12;
    ctx.font = I18n.getFont(900, 14.5);

    // Left HUD pill: Day Timer & Cash Target (x=24..348)
    ctx.fillStyle = "rgba(26, 17, 13, 0.84)";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(24, hudY, 326, 44, 12);
    ctx.fill();
    ctx.stroke();

    if (rtl) {
      ctx.textAlign = "right";
      ctx.fillStyle = secs <= 12 ? "#ff595e" : "#ffca3a";
      ctx.fillText(timeText, 336, hudY + 27);
      ctx.fillStyle = goalMet ? "#38d399" : "#fff6e5";
      ctx.fillText(cashText, 232, hudY + 27);
    } else {
      ctx.textAlign = "left";
      ctx.fillStyle = secs <= 12 ? "#ff595e" : "#ffca3a";
      ctx.fillText(timeText, 38, hudY + 27);
      ctx.fillStyle = goalMet ? "#38d399" : "#fff6e5";
      ctx.fillText(cashText, 132, hudY + 27);
    }

    // Center Cashier Order Ticket Board (x=358..666)
    drawOrderTicketBoard(358, hudY, 308, 44);

    // Right HUD pill: Wallet + Combo / Goal Met badge (x=674..1000)
    ctx.fillStyle = "rgba(26, 17, 13, 0.84)";
    ctx.beginPath();
    ctx.roundRect(674, hudY, 326, 44, 12);
    ctx.fill();
    ctx.stroke();

    if (rtl) {
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffca3a";
      ctx.fillText(walletText, 986, hudY + 27);
      ctx.textAlign = "left";
      ctx.fillStyle = goalMet ? "#38d399" : game.combo > 0 ? "#ff9f1c" : "#cad3f5";
      ctx.fillText(statusText, 690, hudY + 27);
    } else {
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffca3a";
      ctx.fillText(walletText, 690, hudY + 27);
      ctx.textAlign = "right";
      ctx.fillStyle = goalMet ? "#38d399" : game.combo > 0 ? "#ff9f1c" : "#cad3f5";
      ctx.fillText(statusText, 986, hudY + 27);
    }

    drawPacingBadge(512, hudY + 58);

    // Compact Shop Rating ★ & Tier / District / Rush Strikes pill
    const tierInfo = CONFIG.getShopTier(game.totalCash);
    const distInfo = CONFIG.getDistrict ? CONFIG.getDistrict(game.totalCash) : { id: "sayeda", icon: "🏘️" };
    const metaLabel = game.rushMode
      ? `⚡ ${"❤️".repeat(Math.max(0, 3 - game.rushStrikes))}${"🖤".repeat(Math.min(3, game.rushStrikes))}`
      : `${distInfo.icon} ${I18n.t(`districts.${distInfo.id}`)} • ${tierInfo.icon} ★ ${game.rating.toFixed(1)}`;
    ctx.font = I18n.getFont(900, 11);
    ctx.direction = "ltr";
    const mw = Math.max(82, ctx.measureText(metaLabel).width + 18);
    ctx.fillStyle = "rgba(26, 17, 13, 0.88)";
    ctx.strokeStyle = "#ffca3a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(24, hudY + 48, mw, 22, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffca3a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(metaLabel, 24 + mw / 2, hudY + 59.5);

    // Active Dynamic Cairo Street Event banner
    events.drawBanner(ctx, 512, hudY + 76);

    // Delivery / Catering Order pill (right side under HUD)
    if (features.deliveryOrder) {
      const d = features.deliveryOrder;
      const dTitle = d.isCatering ? I18n.t("gameplayPlus.cateringTitle") : I18n.t("delivery.title");
      const dLabel = `${dTitle} ${I18n.t("delivery.progress", { done: d.done, total: d.total })} (${Math.ceil(d.timer)}s)`;
      ctx.font = I18n.getFont(900, 10.5);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      const dw = Math.max(140, ctx.measureText(dLabel).width + 20);
      const dx = view.isPortrait ? 526 - dw : 1000 - dw;
      const dy = hudY + 48;
      ctx.fillStyle = "rgba(14, 165, 233, 0.94)";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(dx, dy, dw, 22, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(dLabel, dx + dw / 2, dy + 11.5);

      if (d.customerName && d.itemsText) {
        const msgLine = I18n.t("delivery.chatBubble", { name: d.customerName, items: d.itemsText });
        ctx.font = I18n.getFont(800, 9.5);
        const mw2 = Math.max(160, ctx.measureText(msgLine).width + 18);
        const mx2 = view.isPortrait ? 526 - mw2 : 1000 - mw2;
        const my2 = dy + 25;
        ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
        ctx.strokeStyle = "#38d399";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(mx2, my2, mw2, 20, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef08a";
        ctx.fillText(msgLine, mx2 + mw2 / 2, my2 + 10.5);
      }
    }

    // Hype Mode / Friday Rush / Cairo Street News Ticker pill
    const newsList = I18n.t("newsTicker");
    const newsLine = Array.isArray(newsList) ? newsList[features.newsIndex % newsList.length] : "";
    const statusPillText =
      (game.patienceFreezeTimer || 0) > 0
        ? `${I18n.t("ads.patienceFreezeHud")} (${Math.ceil(game.patienceFreezeTimer)}s)`
        : (game.tipBoostTimer || 0) > 0
          ? `${I18n.t("ads.tipBoostHud")} (${Math.ceil(game.tipBoostTimer)}s)`
          : (game.feverTimer || 0) > 0
            ? `${I18n.t("gameplayPlus.feverMode")} (${Math.ceil(game.feverTimer)}s)`
            : customers.blessingTimer > 0
              ? `${I18n.t("rent.blessingBadge")} (${Math.ceil(customers.blessingTimer)}s)`
              : customers.hypeTimer > 0
                ? `${I18n.t("customerTypes.hypeMode")} (${Math.ceil(customers.hypeTimer)}s)`
                : !game.rushMode && game.day % 7 === 0
                  ? I18n.t("fridayRush.title")
                  : newsLine;

    if (statusPillText && !view.isPortrait) {
      ctx.font = I18n.getFont(800, 10.5);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      const nw = Math.min(340, Math.max(160, ctx.measureText(statusPillText).width + 20));
      ctx.fillStyle = customers.hypeTimer > 0 ? "rgba(219, 39, 119, 0.92)" : "rgba(26, 17, 13, 0.78)";
      ctx.strokeStyle = customers.hypeTimer > 0 ? "#ffca3a" : "rgba(255, 202, 58, 0.45)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(24, hudY + 76, nw, 20, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff6e5";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(statusPillText, 24 + nw / 2, hudY + 86.5);
    }

    ctx.restore();
  }

  /** Draws subtle customer pacing indicator (calm / warming / rush / breather / restockWait). */
  function drawPacingBadge(cx, cy) {
    const state = customers.paceState || "calm";
    const label = I18n.t(`pacing.${state}`);
    const bgMap = {
      calm: "rgba(56, 211, 153, 0.9)",
      warming: "rgba(255, 202, 58, 0.92)",
      rush: "rgba(255, 89, 94, 0.95)",
      breather: "rgba(142, 202, 230, 0.92)",
      closing: "rgba(199, 179, 255, 0.92)",
      restockWait: "rgba(255, 123, 0, 0.95)",
    };
    const fg = state === "rush" || state === "restockWait" ? "#fff" : "#1a110d";

    ctx.save();
    ctx.font = I18n.getFont(900, 11);
    ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
    const w = Math.max(96, ctx.measureText(label).width + 20);
    ctx.fillStyle = bgMap[state] || bgMap.calm;
    ctx.strokeStyle = CONFIG.OUTLINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 11, w, 22, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, cx, cy + 0.5);
    ctx.restore();
  }

  /** Renders Cashier's live Order Ticket Board (#101 preparing / ready / paid). */
  function drawOrderTicketBoard(bx, by, bw, bh) {
    const outline = CONFIG.OUTLINE;
    const tickets = helpers.getOrderTickets(customers, counter);
    ctx.save();
    ctx.fillStyle = "rgba(26, 17, 13, 0.84)";
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 11);
    ctx.fill();
    ctx.stroke();

    if (tickets.length === 0) {
      ctx.fillStyle = "#cad3f5";
      ctx.font = I18n.getFont(800, 11.5);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(I18n.t("ordersBoard.title"), bx + bw / 2, by + bh / 2);
      ctx.restore();
      return;
    }

    const maxShow = Math.min(3, tickets.length);
    const slice = tickets.slice(-maxShow);
    const gap = 6;
    const pillW = (bw - 14 - gap * (maxShow - 1)) / maxShow;

    slice.forEach((tk, idx) => {
      const px = bx + 7 + idx * (pillW + gap);
      const py = by + 4;
      const ph = bh - 8;

      const bg =
        tk.status === "paid"
          ? "#38d399"
          : tk.status === "ready"
          ? "#ffca3a"
          : "#fff6e5";
      ctx.fillStyle = bg;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, ph, 7);
      ctx.fill();
      ctx.stroke();

      const statusLabel = I18n.t(`ordersBoard.${tk.status}`);
      ctx.fillStyle = "#1a110d";
      ctx.font = I18n.getFont(900, bh >= 40 ? 11 : 10);
      ctx.direction = I18n.isRTL() ? "rtl" : "ltr";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`#${tk.orderNum} ${statusLabel}`, px + pillW / 2, py + ph / 2 + 0.5);
    });

    ctx.restore();
  }

  function handleWatchAdDoubleDay() {
    if (!Ads || game.rushMode || game.dayDoubledToday || game.dayCash <= 0) return;
    if (doubleDayEarningsBtn) doubleDayEarningsBtn.disabled = true;

    runRewardedWithAudioMute("double_day_earnings", {
      day: game.day,
      dayCash: game.dayCash,
    })
      .then((res) => {
        if (res && res.rewarded && !game.dayDoubledToday) {
          const bonus = game.dayCash;
          game.wallet += bonus;
          game.totalCash += bonus;
          game.dayCash += bonus;
          game.dayDoubledToday = true;
          if (game.totalCash > game.bestCash) {
            game.bestCash = game.totalCash;
          }
          checkShopEvolution();
          saveProgress();
          renderDayCompleteText();
          renderSidePanel();
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.doubleDayToast", { bonus }), "#ffd166", 1.15);
          return;
        }
        renderDayCompleteText();
      })
      .catch(() => {
        renderDayCompleteText();
      });
  }

  function handleWatchAdInstantDelivery() {
    if (!Ads || supply.deliveries.length === 0 || (coop && coop.role === "guest")) return;
    if (instantDeliveryAdBtn) instantDeliveryAdBtn.disabled = true;
    const prevState = game.state;
    if (game.state === STATE.PLAYING) {
      game.state = STATE.PAUSED;
    }

    runRewardedWithAudioMute("instant_delivery", { day: game.day })
      .then((res) => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        if (res && res.rewarded) {
          supply.completeAllNow(counter);
          saveProgress();
          renderSupplyPhone();
          renderSidePanel();
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.instantDeliveryToast"), "#2ec4b6", 1.1);
          return;
        }
        updateInstantDeliveryAdBtn();
      })
      .catch(() => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        updateInstantDeliveryAdBtn();
      });
  }

  function handleWatchAdSupplyFree() {
    if (!Ads || game.supplyAdUsedToday || (coop && coop.role === "guest")) return;
    if (supplyFreeAdBtn) supplyFreeAdBtn.disabled = true;
    const prevState = game.state;
    if (game.state === STATE.PLAYING) {
      game.state = STATE.PAUSED;
    }

    runRewardedWithAudioMute("supply_refill", { day: game.day })
      .then((res) => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        if (res && res.rewarded && !game.supplyAdUsedToday) {
          const qty = (CONFIG.ADS && CONFIG.ADS.SUPPLY_REFILL_AMOUNT) || 8;
          Object.keys(CONFIG.STOCK || {}).forEach((id) => {
            counter.addStock(id, qty);
          });
          game.supplyAdUsedToday = true;
          if (typeof soundFX.playDeliveryArrived === "function") soundFX.playDeliveryArrived();
          else soundFX.playUpgrade();
          saveProgress();
          renderSupplyPhone();
          renderSidePanel();
          if (coop && coop.role === "host") {
            coop.maybeSendSnapshot(buildSnapshot(), true);
          }
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.perkSupplyToast"), "#2ec4b6", 1.15);
          return;
        }
        updateSupplyFreeAdBtn();
      })
      .catch(() => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        updateSupplyFreeAdBtn();
      });
  }

  function handleWatchAdPauseFever() {
    if (!Ads || game.feverAdUsedToday || (coop && coop.role === "guest")) return;
    if (pauseFeverAdBtn) pauseFeverAdBtn.disabled = true;
    if (sideFeverAdBtn) sideFeverAdBtn.disabled = true;
    const prevState = game.state;
    if (game.state === STATE.PLAYING) {
      game.state = STATE.PAUSED;
    }

    runRewardedWithAudioMute("fever_boost", { day: game.day })
      .then((res) => {
        if (res && res.rewarded && !game.feverAdUsedToday) {
          const dur = (CONFIG.ADS && CONFIG.ADS.FEVER_DURATION) || 20;
          game.feverTimer = Math.max(game.feverTimer || 0, dur);
          counter.feverActive = true;
          game.feverAdUsedToday = true;
          game.state = STATE.PLAYING;
          showOverlay(null);
          soundFX.playUpgrade();
          saveProgress();
          updatePauseFeverAdBtn();
          if (coop && coop.role === "host") {
            coop.maybeSendSnapshot(buildSnapshot(), true);
          }
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.perkFeverToast"), "#ffca3a", 1.2);
          return;
        }
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        updatePauseFeverAdBtn();
      })
      .catch(() => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        updatePauseFeverAdBtn();
      });
  }

  function handleWatchAdShopBonus() {
    if (!Ads || game.shopBonusAdUsedToday || (coop && coop.role === "guest")) return;
    if (shopBonusAdBtn) shopBonusAdBtn.disabled = true;

    runRewardedWithAudioMute("shop_cash_bonus", { day: game.day })
      .then((res) => {
        if (res && res.rewarded && !game.shopBonusAdUsedToday) {
          const bonus = 75;
          game.wallet += bonus;
          game.totalCash += bonus;
          if (game.totalCash > game.bestCash) {
            game.bestCash = game.totalCash;
          }
          game.shopBonusAdUsedToday = true;
          checkShopEvolution();
          soundFX.playUpgrade();
          saveProgress();
          renderShopOverlay();
          renderSidePanel();
          if (coop && coop.role === "host") {
            coop.maybeSendSnapshot(buildSnapshot(), true);
          }
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.shopBonusToast"), "#38d399", 1.15);
          return;
        }
        updateShopBonusAdBtn();
      })
      .catch(() => {
        updateShopBonusAdBtn();
      });
  }

  function handleWatchAdPatienceFreeze() {
    if (!Ads || game.patienceFreezeAdUsedToday || (coop && coop.role === "guest")) return;
    if (sidePatienceFreezeAdBtn) sidePatienceFreezeAdBtn.disabled = true;
    const prevState = game.state;
    if (game.state === STATE.PLAYING) {
      game.state = STATE.PAUSED;
    }

    runRewardedWithAudioMute("patience_freeze", { day: game.day })
      .then((res) => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        if (res && res.rewarded && !game.patienceFreezeAdUsedToday) {
          const dur = (CONFIG.ADS && CONFIG.ADS.PATIENCE_FREEZE_DURATION) || 25;
          game.patienceFreezeTimer = Math.max(game.patienceFreezeTimer || 0, dur);
          game.patienceFreezeAdUsedToday = true;
          if (customers && Array.isArray(customers.slots)) {
            customers.slots.forEach((c) => {
              if (c && c.mood === "waiting") {
                c.patience = Math.max(c.patience, c.maxPatience * 0.45);
              }
            });
          }
          soundFX.playUpgrade();
          saveProgress();
          updateSideAdBoosts();
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.patienceFreezeToast"), "#38bdf8", 1.2);
          return;
        }
        updateSideAdBoosts();
      })
      .catch(() => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        updateSideAdBoosts();
      });
  }

  function handleWatchAdTipBoost() {
    if (!Ads || game.tipBoostAdUsedToday || (coop && coop.role === "guest")) return;
    if (sideTipBoostAdBtn) sideTipBoostAdBtn.disabled = true;
    const prevState = game.state;
    if (game.state === STATE.PLAYING) {
      game.state = STATE.PAUSED;
    }

    runRewardedWithAudioMute("tip_boost", { day: game.day })
      .then((res) => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        if (res && res.rewarded && !game.tipBoostAdUsedToday) {
          const dur = (CONFIG.ADS && CONFIG.ADS.TIP_BOOST_DURATION) || 30;
          game.tipBoostTimer = Math.max(game.tipBoostTimer || 0, dur);
          game.tipBoostAdUsedToday = true;
          soundFX.playUpgrade();
          saveProgress();
          updateSideAdBoosts();
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.tipBoostToast"), "#ffd166", 1.2);
          return;
        }
        updateSideAdBoosts();
      })
      .catch(() => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
          game.state = STATE.PLAYING;
        }
        updateSideAdBoosts();
      });
  }

  function handleWatchAdExtraWheel() {
    if (!Ads || game.rushMode || !game.wheelSpunToday || game.extraWheelAdUsedToday || game.dayCash < game.dayGoal) return;
    if (wheelExtraAdBtn) wheelExtraAdBtn.disabled = true;

    runRewardedWithAudioMute("extra_lucky_wheel", { day: game.day })
      .then((res) => {
        if (res && res.rewarded && !game.extraWheelAdUsedToday) {
          game.extraWheelAdUsedToday = true;
          const prize = features.spinLuckyWheel(game, counter, soundFX);
          game.wheelPrizeText = prize;
          saveProgress();
          renderDayCompleteText();
          renderSidePanel();
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.wheelExtraToast", { prize }), "#ffca3a", 1.15);
          return;
        }
        renderDayCompleteText();
      })
      .catch(() => {
        renderDayCompleteText();
      });
  }

  function handleWatchAdRentRefund() {
    if (!Ads || game.rushMode || game.rentRefundAdUsedToday || (game.lastRentPaid || 0) <= 0) return;
    if (rentRefundAdBtn) rentRefundAdBtn.disabled = true;

    runRewardedWithAudioMute("rent_refund", { day: game.day, rent: game.lastRentPaid })
      .then((res) => {
        if (res && res.rewarded && !game.rentRefundAdUsedToday) {
          const rent = game.lastRentPaid || 0;
          game.wallet += rent;
          game.rentRefundAdUsedToday = true;
          soundFX.playUpgrade();
          saveProgress();
          renderDayCompleteText();
          renderSidePanel();
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.rentRefundToast", { rent }), "#38d399", 1.15);
          return;
        }
        renderDayCompleteText();
      })
      .catch(() => {
        renderDayCompleteText();
      });
  }

  let luckyOfferCooldown = 28;
  let luckyOfferVisibleLeft = 0;
  let activeLuckyOffer = null;
  let adHubPrevState = null;

  function hideLuckyOfferPill() {
    luckyOfferVisibleLeft = 0;
    activeLuckyOffer = null;
    if (luckyAdOfferPill) luckyAdOfferPill.hidden = true;
  }

  function getOptionalAdRewardsCatalog() {
    const hasDeliveries = supply.deliveries.length > 0;
    return [
      {
        id: "cash_gift",
        icon: "💰",
        title: I18n.t("ads.hubCashTitle"),
        desc: I18n.t("ads.hubCashDesc"),
        used: Boolean(game.cashGiftAdUsedToday),
        available: !game.cashGiftAdUsedToday,
        onClaim: handleWatchAdCashGift,
      },
      {
        id: "lucky_box",
        icon: "🎁",
        title: I18n.t("ads.hubLuckyTitle"),
        desc: I18n.t("ads.hubLuckyDesc"),
        used: Boolean(game.luckyBoxAdUsedToday),
        available: !game.luckyBoxAdUsedToday,
        onClaim: handleWatchAdLuckyBox,
      },
      {
        id: "patience_freeze",
        icon: "❄️",
        title: I18n.t("ads.hubFreezeTitle"),
        desc: I18n.t("ads.hubFreezeDesc"),
        used: Boolean(game.patienceFreezeAdUsedToday),
        available: !game.patienceFreezeAdUsedToday,
        onClaim: handleWatchAdPatienceFreeze,
      },
      {
        id: "tip_boost",
        icon: "💸",
        title: I18n.t("ads.hubTipsTitle"),
        desc: I18n.t("ads.hubTipsDesc"),
        used: Boolean(game.tipBoostAdUsedToday),
        available: !game.tipBoostAdUsedToday,
        onClaim: handleWatchAdTipBoost,
      },
      {
        id: "fever_boost",
        icon: "🔥",
        title: I18n.t("ads.hubFeverTitle"),
        desc: I18n.t("ads.hubFeverDesc"),
        used: Boolean(game.feverAdUsedToday),
        available: !game.feverAdUsedToday,
        onClaim: handleWatchAdPauseFever,
      },
      {
        id: "supply_refill",
        icon: "📦",
        title: I18n.t("ads.hubSupplyTitle"),
        desc: I18n.t("ads.hubSupplyDesc"),
        used: Boolean(game.supplyAdUsedToday),
        available: !game.supplyAdUsedToday,
        onClaim: handleWatchAdSupplyFree,
      },
      {
        id: "instant_delivery",
        icon: "🚚",
        title: I18n.t("ads.hubInstantTitle"),
        desc: I18n.t("ads.hubInstantDesc"),
        used: false,
        available: hasDeliveries,
        onClaim: handleWatchAdInstantDelivery,
      },
    ];
  }

  function updateAdRewardsBadge() {
    if (!adRewardsBtn) return;
    const isGuest = Boolean(coop && coop.role === "guest");
    const canWatch = Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded());
    const readyCount = isGuest || !canWatch
      ? 0
      : getOptionalAdRewardsCatalog().filter((item) => item.available).length;
    if (adRewardsBadge) {
      adRewardsBadge.textContent = String(readyCount);
      adRewardsBadge.hidden = readyCount <= 0;
    }
  }

  function renderAdRewardsHub() {
    if (!adRewardsGrid) return;
    const isGuest = Boolean(coop && coop.role === "guest");
    const canWatch = Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded());
    const cap = Ads && typeof Ads.getDailyRewardedCap === "function" ? Ads.getDailyRewardedCap() : 10;
    const left = Ads && typeof Ads.getRemainingDailyRewarded === "function" ? Ads.getRemainingDailyRewarded() : cap;

    if (adRewardsDailyPill) {
      adRewardsDailyPill.textContent = left > 0
        ? I18n.t("ads.hubDailyLeft", { left, cap })
        : I18n.t("ads.hubCapReached");
    }
    if (adRewardsGuestNotice) {
      adRewardsGuestNotice.hidden = !isGuest;
    }

    adRewardsGrid.innerHTML = "";
    const items = getOptionalAdRewardsCatalog();
    items.forEach((item) => {
      const card = document.createElement("div");
      const disabled = isGuest || !canWatch || !item.available;
      card.className = `ad-reward-item${item.used ? " is-used" : ""}`;

      const top = document.createElement("div");
      top.className = "ad-reward-item-top";
      const icon = document.createElement("span");
      icon.className = "ad-reward-icon";
      icon.textContent = item.icon;
      const status = document.createElement("span");
      status.className = "ad-reward-status";
      status.textContent = item.used
        ? I18n.t("ads.hubUsed")
        : item.available
          ? I18n.t("ads.hubReady")
          : I18n.t("ads.hubUnavailable");
      top.appendChild(icon);
      top.appendChild(status);

      const title = document.createElement("h4");
      title.textContent = item.title;
      const desc = document.createElement("p");
      desc.textContent = item.desc;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ad-reward-btn ad-reward-watch-btn";
      btn.textContent = item.used ? I18n.t("ads.hubUsed") : I18n.t("ads.hubWatchBtn");
      btn.disabled = disabled;
      btn.addEventListener("click", () => {
        closeAdRewardsHub(false);
        item.onClaim();
      });

      card.appendChild(top);
      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(btn);
      adRewardsGrid.appendChild(card);
    });
    updateAdRewardsBadge();
  }

  function openAdRewardsHub() {
    adHubPrevState = game.state;
    if (game.state === STATE.PLAYING) {
      game.state = STATE.PAUSED;
    }
    renderAdRewardsHub();
    showOverlay(adRewardsOverlay);
  }

  function closeAdRewardsHub(resumeIfPaused = true) {
    showOverlay(null);
    if (resumeIfPaused && adHubPrevState === STATE.PLAYING && game.state === STATE.PAUSED) {
      game.state = STATE.PLAYING;
    }
    adHubPrevState = null;
  }

  function handleWatchAdCashGift() {
    if (!Ads || game.cashGiftAdUsedToday || (coop && coop.role === "guest")) return;
    const prevState = game.state;
    if (game.state === STATE.PLAYING) game.state = STATE.PAUSED;

    runRewardedWithAudioMute("cash_gift", { day: game.day })
      .then((res) => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) game.state = STATE.PLAYING;
        if (res && res.rewarded && !game.cashGiftAdUsedToday) {
          const bonus = 100;
          game.wallet += bonus;
          game.totalCash += bonus;
          if (game.totalCash > game.bestCash) game.bestCash = game.totalCash;
          game.cashGiftAdUsedToday = true;
          checkShopEvolution();
          soundFX.playUpgrade();
          saveProgress();
          renderSidePanel();
          updateAdRewardsBadge();
          if (coop && coop.role === "host") coop.maybeSendSnapshot(buildSnapshot(), true);
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.hubCashToast"), "#38d399", 1.2);
        }
      })
      .catch(() => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) game.state = STATE.PLAYING;
      });
  }

  function handleWatchAdLuckyBox() {
    if (!Ads || game.luckyBoxAdUsedToday || (coop && coop.role === "guest")) return;
    const prevState = game.state;
    if (game.state === STATE.PLAYING) game.state = STATE.PAUSED;

    runRewardedWithAudioMute("lucky_box", { day: game.day })
      .then((res) => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) game.state = STATE.PLAYING;
        if (res && res.rewarded && !game.luckyBoxAdUsedToday) {
          game.luckyBoxAdUsedToday = true;
          const roll = Math.random();
          let toastKey = "ads.hubLuckyToastCash";
          if (roll < 0.36) {
            game.wallet += 150;
            game.totalCash += 150;
            if (game.totalCash > game.bestCash) game.bestCash = game.totalCash;
            checkShopEvolution();
            toastKey = "ads.hubLuckyToastCash";
          } else if (roll < 0.70) {
            Object.keys(CONFIG.STOCK || {}).forEach((id) => counter.addStock(id, 6));
            toastKey = "ads.hubLuckyToastStock";
          } else {
            game.tipBoostTimer = Math.max(game.tipBoostTimer || 0, 35);
            toastKey = "ads.hubLuckyToastTips";
          }
          soundFX.playUpgrade();
          saveProgress();
          renderSidePanel();
          updateAdRewardsBadge();
          if (coop && coop.role === "host") coop.maybeSendSnapshot(buildSnapshot(), true);
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t(toastKey), "#ffd166", 1.25);
        }
      })
      .catch(() => {
        if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) game.state = STATE.PLAYING;
      });
  }

  function pickSmartLuckyOffer() {
    if (supply.deliveries.length > 0) {
      return { text: I18n.t("ads.offerInstantTitle"), action: handleWatchAdInstantDelivery };
    }
    const lowPatience = customers && Array.isArray(customers.slots) && customers.slots.some(
      (c) => c && c.mood === "waiting" && c.maxPatience > 0 && (c.patience / c.maxPatience) < 0.45
    );
    if (lowPatience && !game.patienceFreezeAdUsedToday) {
      return { text: I18n.t("ads.offerFreezeTitle"), action: handleWatchAdPatienceFreeze };
    }
    const lowStock = Object.keys(CONFIG.STOCK || {}).some((id) => counter.getStock(id) <= 3);
    if (lowStock && !game.supplyAdUsedToday) {
      return { text: I18n.t("ads.offerSupplyTitle"), action: handleWatchAdSupplyFree };
    }
    const pool = [];
    if (!game.tipBoostAdUsedToday) pool.push({ text: I18n.t("ads.offerTipsTitle"), action: handleWatchAdTipBoost });
    if (!game.luckyBoxAdUsedToday) pool.push({ text: I18n.t("ads.offerLuckyTitle"), action: handleWatchAdLuckyBox });
    if (!game.cashGiftAdUsedToday) pool.push({ text: I18n.t("ads.offerCashTitle"), action: handleWatchAdCashGift });
    if (pool.length === 0) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function updateLuckyOfferSystem(dt) {
    if (!luckyAdOfferPill) return;
    const isGuest = Boolean(coop && coop.role === "guest");
    const canWatch = Boolean(Ads && typeof Ads.canWatchRewarded === "function" && Ads.canWatchRewarded());
    if (game.state !== STATE.PLAYING || isGuest || !canWatch) {
      if (luckyOfferVisibleLeft > 0) hideLuckyOfferPill();
      return;
    }

    if (luckyOfferVisibleLeft > 0) {
      luckyOfferVisibleLeft = Math.max(0, luckyOfferVisibleLeft - dt);
      if (luckyOfferVisibleLeft <= 0) {
        hideLuckyOfferPill();
        luckyOfferCooldown = 65;
      }
      return;
    }

    luckyOfferCooldown -= dt;
    if (luckyOfferCooldown <= 0) {
      const offer = pickSmartLuckyOffer();
      if (offer && luckyAdOfferText) {
        activeLuckyOffer = offer;
        luckyAdOfferText.textContent = offer.text;
        luckyAdOfferPill.hidden = false;
        luckyOfferVisibleLeft = 15;
      } else {
        luckyOfferCooldown = 35;
      }
    }
  }

  if (adRewardsBtn) {
    adRewardsBtn.addEventListener("click", openAdRewardsHub);
  }
  if (adRewardsCloseBtn) {
    adRewardsCloseBtn.addEventListener("click", () => closeAdRewardsHub(true));
  }
  if (luckyAdOfferClaimBtn) {
    luckyAdOfferClaimBtn.addEventListener("click", () => {
      const offer = activeLuckyOffer;
      hideLuckyOfferPill();
      luckyOfferCooldown = 70;
      if (offer && typeof offer.action === "function") {
        offer.action();
      }
    });
  }
  if (luckyAdOfferCloseBtn) {
    luckyAdOfferCloseBtn.addEventListener("click", () => {
      hideLuckyOfferPill();
      luckyOfferCooldown = 75;
    });
  }

  if (watchAdHeartBtn) {
    watchAdHeartBtn.addEventListener("click", handleWatchAdForHeart);
  }
  if (doubleDayEarningsBtn) {
    doubleDayEarningsBtn.addEventListener("click", handleWatchAdDoubleDay);
  }
  if (rentRefundAdBtn) {
    rentRefundAdBtn.addEventListener("click", handleWatchAdRentRefund);
  }
  if (wheelExtraAdBtn) {
    wheelExtraAdBtn.addEventListener("click", handleWatchAdExtraWheel);
  }
  if (instantDeliveryAdBtn) {
    instantDeliveryAdBtn.addEventListener("click", handleWatchAdInstantDelivery);
  }
  if (supplyFreeAdBtn) {
    supplyFreeAdBtn.addEventListener("click", handleWatchAdSupplyFree);
  }
  if (pauseFeverAdBtn) {
    pauseFeverAdBtn.addEventListener("click", handleWatchAdPauseFever);
  }
  if (sideFeverAdBtn) {
    sideFeverAdBtn.addEventListener("click", handleWatchAdPauseFever);
  }
  if (sidePatienceFreezeAdBtn) {
    sidePatienceFreezeAdBtn.addEventListener("click", handleWatchAdPatienceFreeze);
  }
  if (sideTipBoostAdBtn) {
    sideTipBoostAdBtn.addEventListener("click", handleWatchAdTipBoost);
  }
  if (shopBonusAdBtn) {
    shopBonusAdBtn.addEventListener("click", handleWatchAdShopBonus);
  }
  if (sideVipWaveAdBtn) {
    sideVipWaveAdBtn.addEventListener("click", () => {
      if (!Ads || game.vipWaveAdUsedToday || (coop && coop.role === "guest")) return;
      sideVipWaveAdBtn.disabled = true;
      const prevState = game.state;
      if (game.state === STATE.PLAYING) {
        game.state = STATE.PAUSED;
      }
      runRewardedWithAudioMute("vip_wave", { day: game.day })
        .then((res) => {
          if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
            game.state = STATE.PLAYING;
          }
          if (res && res.rewarded && !game.vipWaveAdUsedToday) {
            game.vipWaveAdUsedToday = true;
            if (customers && typeof customers.spawnCustomer === "function") {
              customers.spawnCustomer(Math.max(3, game.day + 1), game.upgrades, counter);
              customers.spawnCustomer(Math.max(3, game.day + 1), game.upgrades, counter);
            }
            game.tipBoostTimer = Math.max(game.tipBoostTimer || 0, 20);
            soundFX.playUpgrade();
            saveProgress();
            updateSideAdBoosts();
            const cx = view.isPortrait ? 270 : 512;
            const cy = view.isPortrait ? 190 : 150;
            particles.addReaction(cx, cy, I18n.t("ads.vipWaveToast"), "#ffd166", 1.2);
            return;
          }
          updateSideAdBoosts();
        })
        .catch(() => {
          if (prevState === STATE.PLAYING && game.state === STATE.PAUSED) {
            game.state = STATE.PLAYING;
          }
          updateSideAdBoosts();
        });
    });
  }
  if (startBoostAdBtn) {
    startBoostAdBtn.addEventListener("click", () => {
      if (!Ads || game.startBoostAdUsedToday) return;
      startBoostAdBtn.disabled = true;
      runRewardedWithAudioMute("start_bonus", { day: game.day })
        .then((res) => {
          if (res && res.rewarded && !game.startBoostAdUsedToday) {
            game.wallet += 100;
            game.totalCash += 100;
            if (game.totalCash > game.bestCash) {
              game.bestCash = game.totalCash;
            }
            game.startBoostAdUsedToday = true;
            checkShopEvolution();
            soundFX.playUpgrade();
            saveProgress();
            startOrContinueRun();
            const cx = view.isPortrait ? 270 : 512;
            const cy = view.isPortrait ? 190 : 150;
            particles.addReaction(cx, cy, I18n.t("ads.startBoostToast"), "#38d399", 1.2);
            return;
          }
          startBoostAdBtn.disabled = false;
        })
        .catch(() => {
          startBoostAdBtn.disabled = false;
        });
    });
  }
  if (continueNoAdBtn) {
    continueNoAdBtn.addEventListener("click", () => {
      if (coop && coop.role === "guest") {
        coop.sendAction({ type: "decline_heart_recovery" });
        return;
      }
      declineHeartRecovery();
    });
  }

  // Initialize DPR canvas, restore device mode & saved progress, and check URL Co-op invite
  syncCanvasResolution();
  loadProgress();
  if (Ads) {
    Ads.init({
      bannerContainer: adBannerSlot,
      mockOverlay: mockRewardedAdOverlay,
    });
    if (!isFullscreenActive()) {
      Ads.showBanner();
    }
  }
  game.deviceMode = loadDeviceMode();
  counter.resetDay(game.upgrades, true);
  refreshAllTexts();

  const urlRoomCode = CoopManager.getCodeFromURL();
  if (urlRoomCode && joinCodeInput) {
    joinCodeInput.value = urlRoomCode;
    openCoopModal("join");
  }

  // Expose debug/verification helpers
  window.KosharyShop._coopTest = {
    coop,
    CoopManager,
    game,
    counter,
    customers,
    helpers,
    supply,
    events,
    features,
    buildSnapshot,
    applySnapshot,
    dispatchAction,
    executeAction,
    openCoopModal,
    setCoopTab,
  };

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
