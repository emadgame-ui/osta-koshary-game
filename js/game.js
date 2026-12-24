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
  const instantDeliveryAdBtn = document.getElementById("instantDeliveryAdBtn");
  const supplyFreeAdBtn = document.getElementById("supplyFreeAdBtn");
  const pauseFeverAdBtn = document.getElementById("pauseFeverAdBtn");
  const mockRewardedAdOverlay = document.getElementById("mockRewardedAdOverlay");
  const adBannerSlot = document.getElementById("adBannerSlot");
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
    tabAppBtn: document.getElementById("supplyTabApp"),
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
  const expansion = new window.KosharyShop.Expansion.ExpansionManager();
  const superFx = new window.KosharyShop.SuperFeatures.SuperManager();
  const cloudAccounts = window.KosharyShop.CloudAccounts
    ? new window.KosharyShop.CloudAccounts()
    : null;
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
      if (coop && coop.isActive()) {
        const myName = coop.localProfile && coop.localProfile.name ? coop.localProfile.name : (I18n.isRTL() ? "صاحبك" : "Friend");
        coop.send({ type: "rank_sync", rp: superFx.rankRP, name: myName });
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
      } else if (msg.type === "versus_start") {
        const rtl = I18n.isRTL();
        const opp = msg.by || (rtl ? "صاحبك 🤝" : "Friend 🤝");
        startRushMode();
        game.dayTimeLeft = msg.duration || 120;
        expansion.resetForShift(game.day, "versus");
        superFx.resetForShift("versus", opp, true);
        particles.addReaction(512, 140, rtl ? `⚔️ تحدي 1 ضد 1 مع ${opp}!` : `⚔️ 1v1 Battle vs ${opp}!`, "#f43f5e", 1.18);
      } else if (msg.type === "versus_score") {
        if (superFx.versus.active) {
          superFx.versus.opponentCash = Number(msg.cash) || 0;
        }
      } else if (msg.type === "versus_sabotage") {
        if (superFx.versus.active) {
          const rtl = I18n.isRTL();
          const byName = msg.by || (rtl ? "صاحبك" : "Friend");
          expansion.spills.push({ x: 320 + Math.random() * 340, y: 378, r: 22, color: "#c92a2a" });
          soundFX.playMistake();
          particles.addReaction(512, 140, rtl ? `💣 مقلب من ${byName}! بقعة صلصة!` : `💣 Prank from ${byName}! Salsa spill!`, "#ef4444", 1.15);
        }
      } else if (msg.type === "rank_sync") {
        superFx.friendRank = { name: msg.name || (I18n.isRTL() ? "صاحبك" : "Friend"), rp: Number(msg.rp) || 0 };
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
    daySpent: 0,
    daySpentUpgrades: 0,
    daySpentSupply: 0,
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
    supplyAdUsedToday: false,
    feverAdUsedToday: false,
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
    const dpr = Math.min(window.devicePixelRatio || 1, 1.15);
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
      dayCash: game.dayCash || 0,
      dayBowls: game.dayBowls || 0,
      dayTimeLeft: Number((game.dayTimeLeft || CONFIG.DAY_DURATION).toFixed(2)),
      daySpent: game.daySpent || 0,
      daySpentUpgrades: game.daySpentUpgrades || 0,
      daySpentSupply: game.daySpentSupply || 0,
      lastBranchIncome: game.lastBranchIncome || 0,
      lastRentPaid: game.lastRentPaid || 0,
      wallet: game.wallet,
      totalCash: game.totalCash,
      bestCash: game.bestCash,
      bestRushScore: game.bestRushScore,
      rating: Number(game.rating.toFixed(2)),
      combo: game.combo,
      upgrades: { ...game.upgrades },
      muted: soundFX.muted,
      radioMode: soundFX.radioMode || "off",
      cleanBowls: counter.cleanBowls,
      dirtyBowls: counter.dirtyBowls,
      stock: counter.getStockSnapshot(),
      deliveries: supply.serialize(),
      features: features.serializeSave(),
      expansion: expansion.serialize(),
      dailyLogin: superFx.serializeDailyLogin(),
      xpLevel: superFx.serializeXP(),
      superMeta: superFx.serializeMeta(),
      ads: Ads ? Ads.serialize() : undefined,
    };
  }

  function applySavePayload(data) {
    game.day = Math.max(1, Number(data.day) || 1);
    if (typeof data.dayCash === "number") game.dayCash = Math.max(0, data.dayCash);
    if (typeof data.dayBowls === "number") game.dayBowls = Math.max(0, data.dayBowls);
    if (typeof data.dayTimeLeft === "number") game.dayTimeLeft = Math.max(0, data.dayTimeLeft);
    game.daySpent = Math.max(0, Number(data.daySpent) || 0);
    game.daySpentUpgrades = Math.max(0, Number(data.daySpentUpgrades) || 0);
    game.daySpentSupply = Math.max(0, Number(data.daySpentSupply) || 0);
    game.lastBranchIncome = Math.max(0, Number(data.lastBranchIncome) || 0);
    game.lastRentPaid = Math.max(0, Number(data.lastRentPaid) || 0);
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
    if (typeof data.cleanBowls === "number") counter.cleanBowls = Math.max(0, data.cleanBowls);
    if (typeof data.dirtyBowls === "number") counter.dirtyBowls = Math.max(0, data.dirtyBowls);
    if (data.stock && typeof data.stock === "object") {
      counter.applyStockSnapshot(data.stock);
    }
    if (Array.isArray(data.deliveries)) {
      supply.hydrate(data.deliveries);
    }
    if (data.features) {
      features.hydrateSave(data.features);
    }
    if (data.expansion) {
      expansion.hydrate(data.expansion);
    }
    if (data.dailyLogin) {
      superFx.hydrateDailyLogin(data.dailyLogin);
    }
    if (data.xpLevel) {
      superFx.hydrateXP(data.xpLevel);
    }
    if (data.superMeta) {
      superFx.hydrateMeta(data.superMeta);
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
    if (coop && coop.isActive() && typeof coop.leave === "function") {
      coop.leave();
    }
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

  function clearLocalDeviceSaves() {
    try {
      const keep = new Set(["ostaKosharyCloudSession_v1", "ostaKosharyLang", DEVICE_KEY]);
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && k.startsWith("ostaKoshary") && !keep.has(k)) {
          localStorage.removeItem(k);
        }
      }
    } catch (_) {}
  }

  function saveProgress() {
    if (coop && coop.role === "guest") return;
    try {
      const payload = buildSavePayload();
      if (cloudAccounts && cloudAccounts.user) {
        cloudAccounts.saveToCloud(payload).catch(() => {});
      }
      game.hasSavedRun =
        game.day > 1 ||
        game.wallet > 0 ||
        game.totalCash > 0 ||
        Object.values(game.upgrades).some((v) => v > 0);
    } catch (_) {
      // Ignore storage errors gracefully
    }
  }

  function loadProgress() {
    clearLocalDeviceSaves();
    // Reset in-memory solo defaults; progress comes from Cloud Save when logged in
    game.day = 1;
    game.dayTimeLeft = CONFIG.DAY_DURATION;
    game.dayCash = 0;
    game.daySpent = 0;
    game.daySpentUpgrades = 0;
    game.daySpentSupply = 0;
    game.dayStartWallet = game.wallet;
    const reportBox = document.getElementById("dayReportBox");
    if (reportBox) reportBox.hidden = true;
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
    counter.syncUpgradeLevels(game.upgrades);
  }

  /** Initializes a Co-op room session (loads separate Co-op save or starts fresh) without touching Solo carts. */
  function initCoopRoomState(forceFresh = false) {
    game.day = 1;
    game.dayTimeLeft = CONFIG.DAY_DURATION;
    game.dayCash = 0;
    game.daySpent = 0;
    game.daySpentUpgrades = 0;
    game.daySpentSupply = 0;
    game.dayStartWallet = game.wallet;
    const reportBox = document.getElementById("dayReportBox");
    if (reportBox) reportBox.hidden = true;
    game.dayGoal = CONFIG.getDayGoal(1);
    game.dayBowls = 0;
    game.wallet = 0;
    game.totalCash = 0;
    game.rating = (CONFIG.RATING && CONFIG.RATING.START) || 3.0;
    game.shopTier = 1;
    game.rushMode = false;
    expansion.resetForShift(1, "none");
    superFx.resetForShift("none");
    window.KosharyShop._currentDay = 1;
    game.rushStrikes = 0;
    game.rushRecoveriesUsed = 0;
    game.heartRecoveryOffer = null;
    game.coopAllowHeartRecovery = true;
    game.supplyAdUsedToday = false;
    game.feverAdUsedToday = false;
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
    game.daySpent = 0;
    game.daySpentUpgrades = 0;
    game.daySpentSupply = 0;
    game.dayStartWallet = game.wallet;
    const reportBox = document.getElementById("dayReportBox");
    if (reportBox) reportBox.hidden = true;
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
    drag.active = false;
    drag.kind = null;
    drag.slotIndex = -1;
    document.querySelectorAll(".overlay").forEach((ov) => ov.classList.toggle("active", ov === target));
    syncStageControls();
  }

  function renderFeaturesDrawer() {
    if (cartNameInput) cartNameInput.value = features.cartName || "";
    features.renderDrawer(skinsListEl, null, game.wallet, (skinId) => {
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
    const canOffer =
      !isGuest &&
      Boolean(
        Ads &&
          typeof Ads.canOfferPerk === "function" &&
          Ads.canOfferPerk("supply_refill", { supplyAdUsedToday: false })
      );
    supplyFreeAdBtn.hidden = isGuest || !canOffer;
    supplyFreeAdBtn.disabled = !canOffer;
    supplyFreeAdBtn.textContent = I18n.t("ads.supplyFreeBtn");
  }

  function updatePauseFeverAdBtn() {
    if (!pauseFeverAdBtn) return;
    const isGuest = Boolean(coop && coop.role === "guest");
    const canOffer =
      !isGuest &&
      Boolean(
        Ads &&
          typeof Ads.canOfferPerk === "function" &&
          Ads.canOfferPerk("fever_boost", { feverAdUsedToday: game.feverAdUsedToday })
      );
    pauseFeverAdBtn.hidden = isGuest || (!canOffer && !game.feverAdUsedToday);
    pauseFeverAdBtn.disabled = !canOffer || Boolean(game.feverAdUsedToday);
    pauseFeverAdBtn.textContent = game.feverAdUsedToday
      ? I18n.t("ads.feverBoostDone")
      : I18n.t("ads.feverBoostBtn");
  }

  function renderSupplyPhone() {
    supply.updateBadge(phoneAlertBadge, phoneEtaChip, counter, game.upgrades);
    if (!isSupplyPhoneOpen()) return;
    if (supplyPhoneEls.tabAppBtn) {
      supplyPhoneEls.tabItemsBtn?.classList.toggle("active", supply.activeTab === "items");
      supplyPhoneEls.tabBundlesBtn?.classList.toggle("active", supply.activeTab === "bundles");
      supplyPhoneEls.tabAppBtn.classList.toggle("active", supply.activeTab === "app");
    }
    if (supply.activeTab === "app") {
      const hasApp = (game.upgrades.foodApp || 0) > 0 || (game.upgrades.deliveryRider || 0) > 0;
      const hasSobey = false;
      const r = helpers.riderOrder;
      const rtl = I18n.isRTL();
      let html = `<div style="padding:10px;display:flex;flex-direction:column;gap:8px;">`;
      if (!hasApp) {
        html += rtl
          ? `<div style="background:rgba(245,158,11,0.15);border:1px solid #f59e0b;border-radius:10px;padding:12px;text-align:center;color:#fde68a;">
          📲 <strong>أبلكيشن الكشري مقفول!</strong><br><small>اشتري تطوير "أبلكيشن الكشري" أو "مندوب الدليفري" من التطويرات عشان تستقبل أوردرات أونلاين.</small>
        </div>`
          : `<div style="background:rgba(245,158,11,0.15);border:1px solid #f59e0b;border-radius:10px;padding:12px;text-align:center;color:#fde68a;">
          📲 <strong>Koshary App is Locked!</strong><br><small>Buy "Koshary App" or "Delivery Rider" in Upgrades to receive online orders.</small>
        </div>`;
      } else if (r && r.mood === "waiting") {
        const pct = Math.max(0, Math.min(100, Math.round((r.timer / r.maxTime) * 100)));
        const senders = rtl
          ? ["أحمد محمد", "سارة علي", "محمود حسن", "نور الدين", "مريم طارق", "كريم عادل"]
          : ["Ahmed Mohamed", "Sara Ali", "Mahmoud Hassan", "Nour Eldin", "Mariam Tarek", "Kareem Adel"];
        const sender = senders[(r.orderNum || 0) % senders.length];
        const orderLabels = r.order.map((id) => {
          const ing = I18n.t(`ingredients.${id}.label`);
          if (ing && ing !== `ingredients.${id}.label`) return ing;
          const des = I18n.t(`desserts.${id}.label`);
          if (des && des !== `desserts.${id}.label`) return des;
          return id;
        });
        html += `<div style="background:rgba(16,185,129,0.15);border:1px solid #10b981;border-radius:10px;padding:10px;">
          <div style="font-weight:700;color:#34d399;margin-bottom:4px;">💬 ${rtl ? `رسالة من: ${sender} (أوردر #${r.orderNum})` : `Message from ${sender} (Order #${r.orderNum})`}</div>
          <div style="font-size:12px;color:#fff;background:rgba(0,0,0,0.28);padding:7px 9px;border-radius:8px;margin-bottom:6px;">"${rtl ? `السلام عليكم، لو سمحت عايز: ${orderLabels.join(" + ")}` : `Hi! I'd like to order: ${orderLabels.join(" + ")}`}"</div>
          <div style="background:rgba(0,0,0,0.4);border-radius:6px;height:8px;overflow:hidden;margin-bottom:6px;">
            <div style="background:#10b981;height:100%;width:${pct}%;transition:width 0.2s;"></div>
          </div>
          <div style="font-size:11px;color:#fbbf24;">⏱️ ${rtl ? `الوقت المتبقي: ${Math.ceil(r.timer)} ثانية` : `Time left: ${Math.ceil(r.timer)}s`}</div>
          <div style="font-size:11px;color:#93c5fd;margin-top:4px;">${hasSobey ? (rtl ? "👨‍🍳 الصبي بيجهز ويسلم الأوردر أوتوماتيك!" : "👨‍🍳 Sobey is preparing & delivering automatically!") : (rtl ? "💡 جهز الطبق على الكاونتر واضغط تسليم." : "💡 Prepare the bowl on the counter and tap Deliver.")}</div>
          <button id="appDeliverNowBtn" class="ui-btn primary" type="button" style="margin-top:8px;width:100%;padding:6px;font-size:12px;">${rtl ? "🛵 تسليم الأوردر للدليفري" : "🛵 Hand Order to Rider"}</button>
        </div>`;
      } else {
        html += `<div style="background:rgba(255,255,255,0.06);border-radius:10px;padding:14px;text-align:center;color:#d1d5db;">
          📭 <strong>${rtl ? "لا يوجد أوردر حالياً" : "No Active Order"}</strong><br><small>${rtl ? "في انتظار رسائل وطلبات الزباين..." : "Waiting for online customer orders..."}</small>
          ${hasSobey ? `<br><small style="color:#34d399;">${rtl ? "👨‍🍳 الصبي جاهز لتسليم المندوب أوتوماتيك" : "👨‍🍳 Sobey is ready for auto-delivery"}</small>` : ""}
        </div>`;
      }
      html += `</div>`;
      if (supplyPhoneEls.listEl) {
        supplyPhoneEls.listEl.innerHTML = html;
        const deliverBtn = document.getElementById("appDeliverNowBtn");
        if (deliverBtn) {
          deliverBtn.addEventListener("click", () => {
            attemptServeDelivery(counter.activeSlotIndex);
            renderSupplyPhone();
          });
        }
      }
      return;
    }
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
    const minDay = shop.getMinDayForCost(actualCost);
    if (game.day < minDay) return false;
    if (game.wallet < actualCost) return false;

    game.wallet -= actualCost;
    game.daySpent = (game.daySpent || 0) + actualCost;
    game.daySpentUpgrades = (game.daySpentUpgrades || 0) + actualCost;
    if (game.state === STATE.DAY_COMPLETE && typeof renderDayCompleteText === "function") {
      setTimeout(() => renderDayCompleteText(), 0);
    }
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
    window.KosharyShop._currentDay = game.day;
    updateAffordableBadge();
    if (sideUpgradesPanel && sideUpgradesPanel.classList.contains("collapsed")) return;
    shop.renderInto(sideShopList, sideShopWallet, game.wallet, game.upgrades, handlePurchaseUpgrade, game.day);
  }

  function refreshAllTexts() {
    I18n.applyDomTranslations();
    updateMuteLabel();
    updateSummaryChip();
    updateStartScreenActions();
    applyDeviceMode(game.deviceMode);
    syncFullscreenState();
    syncExtraTranslations();
    renderSidePanel();
    renderSupplyPhone();
    syncRadioLabel();
    if (Ads) Ads.refreshTranslations();
    if (game.heartRecoveryOffer) renderHeartRecoveryPrompt();
    updateInstantDeliveryAdBtn();
    updateSupplyFreeAdBtn();
    updatePauseFeverAdBtn();
    renderCartsUI();
    if (typeof renderAccountModal === "function") renderAccountModal();
    if (typeof syncRankBadge === "function") syncRankBadge();
    if (typeof syncXpPill === "function") syncXpPill();
    if (typeof syncChestBtn === "function") syncChestBtn();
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
      daySpent: game.daySpent || 0,
      daySpentUpgrades: game.daySpentUpgrades || 0,
      daySpentSupply: game.daySpentSupply || 0,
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
      cleanBowls: counter.cleanBowls,
      dirtyBowls: counter.dirtyBowls,
      washProgress: counter.sink ? counter.sink.washProgress : 0,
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
        bowlSize: s.bowlSize || "medium",
        takeaway: Boolean(s.takeaway),
        goldenTakleya: Boolean(s.goldenTakleya),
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
              size: c.size || "M",
              takeaway: Boolean(c.takeaway),
              isVisa: Boolean(c.isVisa),
              isMysteryCritic: Boolean(c.isMysteryCritic),
              isRegular: Boolean(c.isRegular),
              isHaggler: Boolean(c.isHaggler),
              isBlessing: Boolean(c.isBlessing),
              modifier: c.modifier || null,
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
    if (typeof snap.daySpent === "number") game.daySpent = snap.daySpent;
    if (typeof snap.daySpentUpgrades === "number") game.daySpentUpgrades = snap.daySpentUpgrades;
    if (typeof snap.daySpentSupply === "number") game.daySpentSupply = snap.daySpentSupply;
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
    if (typeof snap.cleanBowls === "number") counter.cleanBowls = snap.cleanBowls;
    if (typeof snap.dirtyBowls === "number") counter.dirtyBowls = snap.dirtyBowls;
    if (typeof snap.washProgress === "number" && counter.sink) counter.sink.washProgress = snap.washProgress;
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
      target.bowlSize = sData.bowlSize || "medium";
      target.takeaway = Boolean(sData.takeaway);
      target.goldenTakleya = Boolean(sData.goldenTakleya);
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
        size: cData.size || "M",
        takeaway: Boolean(cData.takeaway),
        isVisa: Boolean(cData.isVisa),
        isMysteryCritic: Boolean(cData.isMysteryCritic),
        isRegular: Boolean(cData.isRegular),
        isHaggler: Boolean(cData.isHaggler),
        isBlessing: Boolean(cData.isBlessing),
        modifier: cData.modifier || null,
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
          const hlBox = document.getElementById("highlightCardBox");
    if (hlBox) {
      const rtl = I18n.isRTL();
      const title =
        superFx.legendaryHits >= 3
          ? rtl ? "ملك الضربة الأسطورية ⚡" : "Legendary Master ⚡"
          : superFx.peakViewers >= 500
            ? rtl ? "تريند مصر #1 🔴" : "#1 Trending Streamer 🔴"
            : game.combo >= 8
              ? rtl ? "أسطى الكومبو 🔥" : "Combo King 🔥"
              : rtl ? "أسطى الشارع 🥣" : "Street Legend 🥣";
      hlBox.hidden = false;
      hlBox.innerHTML = `<strong>🎬 ${rtl ? "لقطة الوردية:" : "Shift Highlight:"} ${title}</strong><br>
        🔥 ${rtl ? "أعلى كومبو:" : "Best Combo:"} <strong>${features.stats.bestCombo}</strong> •
        🎯 ${rtl ? "ضربات أسطورية:" : "Legendary Hits:"} <strong>${superFx.legendaryHits}</strong> •
        👁️ ${rtl ? "ذروة اللايف:" : "Peak Viewers:"} <strong>${superFx.peakViewers}</strong>`;
    }

    syncRankBadge();
    if (coop && coop.isActive()) {
      const myName = coop.localProfile && coop.localProfile.name ? coop.localProfile.name : "صاحبك";
      coop.send({ type: "rank_sync", rp: superFx.rankRP, name: myName });
    }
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
      if (!slot && counter.cleanBowls <= 0) {
        particles.addReaction(
          counter.sink.x,
          counter.sink.y - 36,
          I18n.isRTL() ? "🧽 اغسل الأطباق في الحوض!" : "🧽 Wash bowls in the sink!",
          "#38bdf8",
          1.0
        );
      }
      if (changed && coop.role === "host") coop.send({ type: "sfx", method: "playBowlPlace" });
    } else if (action.type === "wash_bowl") {
      const washRes = counter.washDirtyBowl(soundFX, particles);
      changed = Boolean(washRes);
      if (washRes === "completed") {
        superFx.addXP(5, game, particles, soundFX, view.isPortrait);
        syncXpPill();
      }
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
        game.daySpent = (game.daySpent || 0) + 10;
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
    game.supplyAdUsedToday = false;
    game.feverAdUsedToday = false;
    game.dayTimeLeft = (CONFIG.RUSH_MODE && CONFIG.RUSH_MODE.DURATION) || 180;
    game.dayCash = 0;
    game.daySpent = 0;
    game.daySpentUpgrades = 0;
    game.daySpentSupply = 0;
    game.dayStartWallet = game.wallet;
    const reportBox = document.getElementById("dayReportBox");
    if (reportBox) reportBox.hidden = true;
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
    expansion.resetForShift(game.day, "rush");
    superFx.resetForShift("none");
    window.KosharyShop._currentDay = game.day;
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
    expansion.resetForShift(1, "none");
    superFx.resetForShift("none");
    window.KosharyShop._currentDay = 1;
    game.rushStrikes = 0;
    game.rushRecoveriesUsed = 0;
    game.heartRecoveryOffer = null;
    game.supplyAdUsedToday = false;
    game.feverAdUsedToday = false;
    game.day = dayNum;
    game.dayTimeLeft = CONFIG.DAY_DURATION;
    game.dayCash = 0;
    game.daySpent = 0;
    game.daySpentUpgrades = 0;
    game.daySpentSupply = 0;
    game.dayStartWallet = game.wallet;
    const reportBox = document.getElementById("dayReportBox");
    if (reportBox) reportBox.hidden = true;
    game.dayBowls = 0;
    game.dayGoal = CONFIG.getDayGoal(dayNum);
    game.goalBonusClaimed = false;
    game.dayMistakes = 0;
    game.teaBoostTimer = 0;
    game.wheelSpunToday = false;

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
      if (isOpen) {
        showOverlay(null);
      } else {
        updatePauseFeverAdBtn();
        showOverlay(pauseOverlay);
      }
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

    const hadCombo = (game.combo || 0) > 0;
    game.combo = 0;
    game.feverTimer = 0;
    counter.feverActive = false;
    game.shakeTimer = 0.22;
    if (hadCombo) {
      particles.addReaction(fx, fy - 24, I18n.t("mistakeNotice"), "#ff595e", 1.0);
    }
    saveProgress();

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
      game.daySpent = (game.daySpent || 0) + fee;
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
    const daySpent = Math.max(0, Math.round(game.daySpent || 0));
    const dayNet = game.dayCash - daySpent;
    const dayBranchValEl = document.getElementById("dayBranchVal");
    const daySpentValEl = document.getElementById("daySpentVal");
    const dayNetValEl = document.getElementById("dayNetVal");
    if (dayBranchValEl) dayBranchValEl.textContent = `+${game.lastBranchIncome || 0} ${curr}`;
    if (daySpentValEl) daySpentValEl.textContent = `${daySpent} ${curr}`;
    if (dayNetValEl) {
      dayNetValEl.textContent = `${dayNet >= 0 ? "+" : ""}${dayNet} ${curr}`;
      dayNetValEl.style.color = dayNet >= 0 ? "#047857" : "#b91c1c";
    }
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

    if (activeChallenge && !activeChallenge.beaten && !activeChallenge.failed) {
      checkActiveChallengeProgress();
      if (!activeChallenge.beaten) {
        activeChallenge.failed = true;
        if (superFx && typeof superFx.addRankRP === "function") superFx.addRankRP(-15);
        else if (superFx) superFx.rankRP = Math.max(0, (superFx.rankRP || 0) - 15);
        if (typeof syncRankBadge === "function") syncRankBadge();
        const rtlCh = I18n.isRTL();
        particles.addReaction(
          512,
          140,
          rtlCh ? `💔 خسرت تحدي ${activeChallenge.from}! (-15 RP)` : `💔 Lost ${activeChallenge.from}'s challenge! (-15 RP)`,
          "#ff595e",
          1.2
        );
      }
    }

    if (game.rushMode) {
      if (game.dayCash > game.bestRushScore) {
        game.bestRushScore = game.dayCash;
      }
      if (charityBtn) charityBtn.hidden = true;
      if (superFx.specialMode === "golden" && game.dayCash > superFx.goldenBest) {
        superFx.goldenBest = Math.round(game.dayCash);
        superFx._saveGoldenBest(superFx.goldenBest);
      }
      if (superFx.versus.active && game.dayCash >= superFx.versus.opponentCash) {
        game.wallet += 80;
        game.totalCash += 80;
        game.dayCash += 80;
        superFx.addRankRP(35);
      } else if (superFx.versus.active) {
        superFx.addRankRP(-10);
      } else {
        superFx.addRankRP(25);
      }
      expansion.recordScore(expansion.challengeType || "rush", game.dayCash, game.dayBowls, game.day);
    } else {
      if (game.dayCash >= game.dayGoal) superFx.addRankRP(15);
      if (expansion.rivalActive && !expansion.rivalSettled) {
        expansion.rivalSettled = true;
        if (game.dayBowls > Math.floor(expansion.rivalBowls)) {
          game.wallet += 60;
          game.totalCash += 60;
          game.dayCash += 60;
        }
      }
      expansion.recordScore("normal", game.dayCash, game.dayBowls, game.day);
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
      game.daySpent = (game.daySpent || 0) + actualRent;
      game.lastRentPaid = actualRent;

      // 2nd Branch & All-Egypt Franchise Passive Income (capped at 1,000 EGP/day)
      const bTable = [0, 150, 300, 450];
      const fTable = [0, 250, 500];
      const rawBranchIncome =
        (bTable[Math.min(bTable.length - 1, game.upgrades.secondBranch || 0)] || 0) +
        (fTable[Math.min(fTable.length - 1, game.upgrades.egyptFranchise || 0)] || 0) +
        ((game.upgrades.goldenEmperor || 0) > 0 ? 150 : 0) +
        ((game.upgrades.aiRoboChef || 0) > 0 ? 100 : 0) +
        ((game.upgrades.quantumKitchen || 0) > 0 ? 150 : 0) +
        ((game.upgrades.cairoMegaCorp || 0) > 0 ? 200 : 0);
      const branchIncome = Math.min(1000, rawBranchIncome);
      if (branchIncome > 0) {
        game.wallet += branchIncome;
        game.dayCash += branchIncome;
        game.totalCash += branchIncome;
        updateSummaryChip();
      }
      game.lastBranchIncome = branchIncome;
      game.charityDonatedToday = false;
      game.wheelPrizeText = null;
      game.dayDoubledToday = false;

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
    const hlBox = document.getElementById("highlightCardBox");
    if (hlBox) {
      const rtl = I18n.isRTL();
      const title =
        superFx.legendaryHits >= 3
          ? rtl ? "ملك الضربة الأسطورية ⚡" : "Legendary Master ⚡"
          : superFx.peakViewers >= 500
            ? rtl ? "تريند مصر #1 🔴" : "#1 Trending Streamer 🔴"
            : game.combo >= 8
              ? rtl ? "أسطى الكومبو 🔥" : "Combo King 🔥"
              : rtl ? "أسطى الشارع 🥣" : "Street Legend 🥣";
      hlBox.hidden = false;
      hlBox.innerHTML = `<strong>🎬 ${rtl ? "لقطة الوردية:" : "Shift Highlight:"} ${title}</strong><br>
        🔥 ${rtl ? "أعلى كومبو:" : "Best Combo:"} <strong>${features.stats.bestCombo}</strong> •
        🎯 ${rtl ? "ضربات أسطورية:" : "Legendary Hits:"} <strong>${superFx.legendaryHits}</strong> •
        👁️ ${rtl ? "ذروة اللايف:" : "Peak Viewers:"} <strong>${superFx.peakViewers}</strong>`;
    }

    syncRankBadge();
    if (coop && coop.isActive()) {
      const myName = coop.localProfile && coop.localProfile.name ? coop.localProfile.name : "صاحبك";
      coop.send({ type: "rank_sync", rp: superFx.rankRP, name: myName });
    }
    showOverlay(dayCompleteOverlay);
    soundFX.playDayComplete();
    if (coop && coop.role === "host") {
      coop.maybeSendSnapshot(buildSnapshot(), true);
    }
  }

  function renderShopOverlay() {
    shop.render(game.wallet, game.upgrades, handlePurchaseUpgrade);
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
    const total =
      baseEarned <= 0
        ? 0
        : Math.min(150, Math.max(5, Math.round((baseEarned + comboBonus) * 0.25)));
    game.dayCash += total;
    game.wallet += total;
    game.totalCash += total;
    if (game.totalCash > game.bestCash) game.bestCash = game.totalCash;
    checkActiveChallengeProgress();
    game.dayBowls += 1;
    checkShopEvolution();
    saveProgress();
    updateSummaryChip();
    renderSidePanel();
    if (superFx.versus.active && superFx.versus.isP2P && coop && coop.isActive()) {
      coop.send({ type: "versus_score", cash: game.dayCash, bowls: game.dayBowls });
    }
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
    const slotSize = slot.bowlSize || "medium";
    const slotTakeaway = Boolean(slot.takeaway);
    const servedCust = customers.slots[customerIdx];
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
        eventTipMult: events.getTipMultiplier() * expansion.getTipMultiplier(game),
        goldenTakleya: hadGoldenTakleya,
        freshPotBonus: hadFreshPot,
        fridayMult: isFridayRush ? 1.5 : 1.0,
        dailySpecial: features.dailySpecial,
        feverActive: (game.feverTimer || 0) > 0 || (game.teaBoostTimer || 0) > 0 || game.combo >= 10,
      }
    );
    if (!result) return false;

    const wasTakeaway = Boolean(slot.takeaway);
    slot.hasBowl = false;
    slot.ingredients = [];
    slot.bowlSize = "medium";
    slot.takeaway = false;
    slot.goldenTakleya = false;
    slot.freshPotBonus = false;
    slot.pouring = null;
    if (wasTakeaway) counter.returnCleanBowl();
    else counter.addDirtyBowl();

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
      const sizePriceMult = slotSize === "jumbo" ? 1.45 : slotSize === "small" ? 0.75 : 1.0;
      const takeawayBonus = slotTakeaway ? 8 : 0;
      const hagglerMult = servedCust && servedCust.isHaggler ? 0.8 : 1.0;
      let adjustedEarned =
        servedCust && servedCust.isBlessing
          ? 0
          : Math.round(
              result.earned *
                hotMult *
                weatherMult *
                sizePriceMult *
                expansion.getPriceMultiplier() *
                expansion.getBranchPriceMult(game.upgrades) *
                superFx.getEarnedMultiplier() *
                hagglerMult
            ) + takeawayBonus;
      const wasLegendary = superFx.consumeLegendary();
      if (wasLegendary && servedCust) {
        particles.addReaction(servedCust.x, servedCust.y - 140, I18n.isRTL() ? "🔥 أسطوري ×2!" : "🔥 Legendary ×2!", "#fbbf24", 1.15);
      }
      const sizeMatch =
        servedCust &&
        ((slotSize === "small" && servedCust.size === "S") ||
          (slotSize === "medium" && (!servedCust.size || servedCust.size === "M")) ||
          (slotSize === "jumbo" && (servedCust.size === "L" || servedCust.size === "XL")));
      if (sizeMatch && servedCust && !servedCust.isBlessing) {
        adjustedEarned += 8;
        particles.addReaction(slot.x, slot.y - 126, I18n.isRTL() ? "🎯 نفس الحجم! +8" : "🎯 Size Match! +8", "#38d399", 0.95);
      }
      if (servedCust && servedCust.isBlessing) {
        expansion.blessingActive = true;
        particles.addReaction(
          slot.x,
          slot.y - 95,
          I18n.isRTL() ? "🤲 البركة زادت (+25% بقشيش)!" : "🤲 Blessing Active (+25% Tips)!",
          "#10b981",
          1.1
        );
      } else if (servedCust && servedCust.isHaggler) {
        adjustRating(0.12);
      }
      const recipeMatch = expansion.onBowlServed(servedIngs, counter);
      if (recipeMatch && recipeMatch.recipe) {
        adjustedEarned += recipeMatch.recipe.bonus;
        const rName = I18n.isRTL() ? recipeMatch.recipe.nameAr : recipeMatch.recipe.nameEn;
        particles.addReaction(
          slot.x,
          slot.y - 110,
          `${recipeMatch.recipe.icon} ${rName} (+${recipeMatch.recipe.bonus})`,
          "#fbbf24",
          1.08
        );
      }
      if (counter.isBowlHot()) {
        particles.addReaction(slot.x, slot.y - 82, I18n.t("potHeat.hotBonus"), "#ff9f1c", 0.9);
      }
      let dessertExtra = 0;
      let sideExtra = 0;
      if (!servedCust || !servedCust.isBlessing) {
        if (servedIngs.includes("rozBelLaban")) dessertExtra += 25 * ((game.upgrades.rozBelLaban || 1) >= 2 ? 1.3 : 1);
        if (servedIngs.includes("omAli")) dessertExtra += 35 * ((game.upgrades.omAli || 1) >= 2 ? 1.3 : 1);
        if (servedIngs.includes("qashouta")) dessertExtra += 50 * ((game.upgrades.qashouta || 1) >= 2 ? 1.3 : 1);
        dessertExtra = Math.round(dessertExtra);

        if (servedIngs.includes("pepsi")) sideExtra += 10;
        if (servedIngs.includes("torshi")) sideExtra += 10;
        if (servedIngs.includes("asab")) sideExtra += 15;
        if (servedIngs.includes("tagen")) sideExtra += 30;
      }
      const totalExtra = (game.doubleCashTimer > 0 ? (dessertExtra + sideExtra) * 2 : dessertExtra + sideExtra);
      if (game.doubleCashTimer > 0) adjustedEarned *= 2;

      let earned = 0;
      if (servedCust && servedCust.isVisa && (!servedCust.isBlessing)) {
        // Compute what the order is worth, then let player swipe Visa & enter amount <= due!
        const baseAward = awardSuccessfulServe(adjustedEarned);
        const dueAmount = baseAward + totalExtra;
        // Hold payout until Visa POS confirms
        game.wallet -= baseAward;
        game.dayCash -= baseAward;
        game.totalCash -= baseAward;
        openVisaPosModal(dueAmount, servedCust);
        earned = 0;
      } else {
        earned = awardSuccessfulServe(adjustedEarned) + totalExtra;
        if (totalExtra > 0) {
          game.wallet += totalExtra;
          game.dayCash += totalExtra;
          game.totalCash += totalExtra;
          if (game.totalCash > game.bestCash) game.bestCash = game.totalCash;
    checkActiveChallengeProgress();
          updateSummaryChip();
        }
      }
      superFx.onServe(I18n.isRTL(), game, particles, soundFX);
      superFx.addXP(15, game, particles, soundFX, view.isPortrait);
      syncXpPill();
      if (game.combo > 0 && game.combo % 10 === 0) {
        superFx.addRankRP(5);
        syncRankBadge();
      }
      syncChestBtn();
      if (servedCust && earned > 0) {
        particles.addReaction(
          servedCust.x,
          servedCust.y - 105,
          `💵 +${earned} ${I18n.t("currency")}`,
          "#38d399",
          1.12
        );
      }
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
      if (earned > 0) {
        features.maybeTriggerQuickChange(earned);
        syncQuickChangeBtn();
      }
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
    counter.returnCleanBowl();

    if (result.accurate) {
      const earned = awardSuccessfulServe(result.earned);
      superFx.addXP(25, game, particles, soundFX, view.isPortrait);
      syncXpPill();
      helpers.recordPaidOrder(result.orderNum, earned, game.upgrades, soundFX, particles);
      const rx = result.x || 512;
      const ry = (result.y || 320) - 135;
      particles.addReaction(rx, ry, I18n.t("helpers.deliveryReward", { cash: earned }), "#38d399", 1.08);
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

  const orderZoomCard = document.getElementById("orderZoomCard");
  let zoomedCustomerIdx = -1;

  function closeOrderZoom() {
    zoomedCustomerIdx = -1;
    if (orderZoomCard) orderZoomCard.hidden = true;
  }

  function openOrderZoom(custIdx) {
    if (!orderZoomCard) return;
    const c = customers.slots[custIdx];
    if (!c || c.mood !== "waiting") {
      closeOrderZoom();
      return;
    }
    zoomedCustomerIdx = custIdx;
    const rtl = I18n.isRTL();
    const sizeTxt =
      c.size === "S" ? (rtl ? "صغير" : "Small") : c.size === "L" || c.size === "XL" ? (rtl ? "كبير" : "Large") : (rtl ? "وسط" : "Medium");
    const activeSlot = counter.getActiveSlot ? counter.getActiveSlot() : null;
    const activeIngs = activeSlot && activeSlot.hasBowl ? activeSlot.ingredients : [];
    const gotCounts = {};
    for (const id of activeIngs) gotCounts[id] = (gotCounts[id] || 0) + 1;
    const reqCounts = {};
    const orderIds = [];
    for (const id of c.order) {
      reqCounts[id] = (reqCounts[id] || 0) + 1;
      if (!orderIds.includes(id)) orderIds.push(id);
    }

    const itemsHtml = orderIds
      .map((id) => {
        const ingShort = I18n.t(`ingredients.${id}.short`);
        const ingName = ingShort !== `ingredients.${id}.short` ? ingShort : I18n.t(`ingredients.${id}.label`);
        const desShort = I18n.t(`desserts.${id}.short`);
        const desName = desShort !== `desserts.${id}.short` ? desShort : I18n.t(`desserts.${id}.label`);
        const sideCfg = (CONFIG.SIDES || []).find((s) => s.id === id);
        const label =
          ingName !== `ingredients.${id}.label`
            ? ingName
            : desName !== `desserts.${id}.label`
              ? desName
              : sideCfg
                ? (rtl ? sideCfg.nameAr : sideCfg.nameEn)
                : id;
        const done = (gotCounts[id] || 0) >= reqCounts[id];
        const qty = reqCounts[id] > 1 ? ` ×${reqCounts[id]}` : "";
        return `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:10px;background:${done ? "#d1fae5" : "#fde68a"};border:2px solid #1a110d;font-size:16px;font-weight:900;">
          <span>${done ? "✅" : "🥣"} ${label}${qty}</span>
        </div>`;
      })
      .join("");

    const extraBadges = [];
    if (c.isTakeaway) extraBadges.push(rtl ? "🥡 تيك أواي" : "🥡 Takeaway");
    if (c.isVisa) extraBadges.push(rtl ? "💳 فيزا" : "💳 Visa");
    if (c.isBlessing) extraBadges.push(rtl ? "🤲 على باب الله" : "🤲 Blessing");

    orderZoomCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <strong style="font-size:17px;">📋 ${rtl ? `طلب #${c.orderNum} • حجم: ${sizeTxt}` : `Order #${c.orderNum} • Size: ${sizeTxt}`}</strong>
        <span style="font-size:13px;font-weight:900;padding:3px 9px;border-radius:8px;background:#ef4444;color:#fff;">✕</span>
      </div>
      ${extraBadges.length ? `<div style="margin-bottom:8px;font-size:13px;font-weight:800;color:#b45309;">${extraBadges.join(" • ")}</div>` : ""}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">${itemsHtml}</div>
      <div style="margin-top:8px;font-size:12px;text-align:center;color:#5b3a22;font-weight:700;">${rtl ? "اضغط في أي مكان للإغلاق" : "Tap anywhere to close"}</div>
    `;
    orderZoomCard.hidden = false;
  }

  if (orderZoomCard) {
    orderZoomCard.addEventListener("click", closeOrderZoom);
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (game.state !== STATE.PLAYING) return;
    soundFX.unlock();
    const { x, y } = getCanvasPos(e.clientX, e.clientY);

    const barHit = superFx.tryHitTimingBar(x, y, view.isPortrait, I18n.isRTL());
    if (barHit) {
      if (barHit === "legendary") soundFX.playUpgrade();
      else if (barHit === "good") soundFX.playCash();
      else soundFX.playClick();
      return;
    }

    const cleanedSpill = expansion.tryCleanSpillAt(x, y);
    if (cleanedSpill) {
      game.wallet += 5;
      game.dayCash += 5;
      soundFX.playCash();
      particles.addReaction(x, y - 20, I18n.isRTL() ? "🧽 نضافة! +5 ج.م" : "🧽 Clean! +5 EGP", "#38d399", 0.95);
      updateSummaryChip();
      return;
    }

    if (superFx.tryPetCat(x, y, view.isPortrait, counter.portraitCounterY)) {
      soundFX.playUpgrade();
      particles.addReaction(x, y - 24, I18n.isRTL() ? "😻 بسبوسة بتدعيلك (+12% أرباح)!" : "😻 Basboosa Luck (+12% Cash)!", "#fbbf24", 0.98);
      return;
    }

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
      if (hit.type === "sink") {
        dispatchAction({ type: "wash_bowl" });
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

    const bubbleIdx = customers.hitTestBubble ? customers.hitTestBubble(x, y) : -1;
    if (bubbleIdx !== -1) {
      soundFX.playClick();
      openOrderZoom(bubbleIdx);
      return;
    }
    closeOrderZoom();

    const custIdx = customers.hitTest(x, y);
    if (custIdx !== -1) {
      dispatchAction({ type: "serve_customer", slotIndex: counter.activeSlotIndex, customerIdx: custIdx });
      return;
    }

    if (helpers.hitTestDelivery(x, y)) {
      dispatchAction({ type: "serve_delivery", slotIndex: counter.activeSlotIndex });
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!drag.active) return;
    const pos = getCanvasPos(e.clientX, e.clientY);
    drag.x = pos.x;
    drag.y = pos.y;
  });

  function clearDragState() {
    drag.active = false;
    drag.kind = null;
    drag.slotIndex = -1;
  }

  function finishPointerDrag(e) {
    if (!drag.active) return;
    const kind = drag.kind;
    const slotIndex = drag.slotIndex;
    clearDragState();
    const pos = getCanvasPos(e.clientX, e.clientY);
    const movedDist = Math.hypot(pos.x - drag.startX, pos.y - drag.startY);

    if (kind === "empty_bowl") {
      const hit = counter.hitTest(pos.x, pos.y);
      if (movedDist < 16) {
        dispatchAction({ type: "grab_bowl" });
      } else if (hit && hit.type === "slot") {
        dispatchAction({ type: "grab_bowl", slotIndex: hit.index });
      } else if (pos.y > counter.counterTopY - 2) {
        dispatchAction({ type: "grab_bowl" });
      }
    } else if (kind === "prep_bowl") {
      const hit = counter.hitTest(pos.x, pos.y);
      if (hit && hit.type === "trash") {
        dispatchAction({ type: "discard_slot", slotIndex });
      } else {
        const custIdx = customers.hitTest(pos.x, pos.y);
        if (custIdx !== -1) {
          dispatchAction({ type: "serve_customer", slotIndex, customerIdx: custIdx });
        } else if (helpers.hitTestDelivery(pos.x, pos.y)) {
          dispatchAction({ type: "serve_delivery", slotIndex });
        }
      }
    }
  }

  window.addEventListener("pointerup", finishPointerDrag);
  window.addEventListener("pointercancel", clearDragState);
  window.addEventListener("blur", clearDragState);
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
    if (e.code === "KeyZ") {
      const sz = counter.toggleActiveBowlSize();
      if (sz) {
        soundFX.playClick();
        const rtl = I18n.isRTL();
        const label = sz === "jumbo" ? (rtl ? "كبير" : "Large") : sz === "small" ? (rtl ? "صغير" : "Small") : (rtl ? "وسط" : "Med");
        const bBtn = document.getElementById("bowlSizeBtn");
        const mBtn = document.getElementById("mobSizeBtn");
        if (bBtn) bBtn.textContent = rtl ? `📏 حجم: ${label} (Z)` : `📏 Size: ${label} (Z)`;
        if (mBtn) mBtn.textContent = `📏 ${label}`;
      }
      return;
    }
    if (e.code === "KeyE") {
      const tw = counter.toggleActiveTakeaway();
      if (tw !== null) soundFX.playClick();
      return;
    }
    if (e.code === "KeyX") {
      const sp = expansion.cleanOneSpill();
      if (sp) {
        game.wallet += 5;
        game.dayCash += 5;
        soundFX.playCash();
        particles.addReaction(sp.x, sp.y - 20, I18n.isRTL() ? "🧽 نضافة! +5 ج.م" : "🧽 Clean! +5 EGP", "#38d399", 0.95);
        updateSummaryChip();
      }
      return;
    }
    if (e.code === "KeyV") {
      const res = superFx.triggerTimingBar(I18n.isRTL());
      if (res === "legendary") soundFX.playUpgrade();
      else if (res === "good") soundFX.playCash();
      else soundFX.playClick();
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
  if (supplyPhoneEls.tabAppBtn) {
    supplyPhoneEls.tabAppBtn.addEventListener("click", () => {
      supply.activeTab = "app";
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

  if (startBtn) startBtn.addEventListener("click", startOrContinueRun);
  const topAdRewardBtn = document.getElementById("topAdRewardBtn");
  const adRewardsOverlay = document.getElementById("adRewardsOverlay");
  const adRewardsCloseBtn = document.getElementById("adRewardsCloseBtn");
  const adRewardsList = document.getElementById("adRewardsList");
  const adRewardsTitle = document.getElementById("adRewardsTitle");
  const adRewardsSub = document.getElementById("adRewardsSub");
  const vipAdOfferBtn = document.getElementById("vipAdOfferBtn");

  const vipAdDeal = {
    progress: 0,
    target: 2,
    reward: 500,
    cooldown: 45,
    visible: false,
    hideTimer: 0,
  };

  function syncVipAdOfferBtn() {
    if (!vipAdOfferBtn) return;
    const show = vipAdDeal.visible && game.state === STATE.PLAYING && !vipAdOfferBtn.dataset.busy;
    vipAdOfferBtn.hidden = !show;
    if (show) {
      const rtl = I18n.isRTL();
      vipAdOfferBtn.textContent = rtl
        ? `🎁 عرض: شاهد إعلانين وخد +${vipAdDeal.reward} ج.م (${vipAdDeal.progress}/${vipAdDeal.target})`
        : `🎁 Deal: Watch 2 Ads for +${vipAdDeal.reward} EGP (${vipAdDeal.progress}/${vipAdDeal.target})`;
    }
  }

  function triggerVipAdStep(onDone) {
    if (!Ads) return;
    const rtl = I18n.isRTL();
    if (Ads.canWatchRewarded && !Ads.canWatchRewarded("vip_deal")) {
      particles.addReaction(512, 140, rtl ? "⏳ وصلت للحد اليومي للإعلانات!" : "⏳ Daily ad limit reached!", "#fbbf24", 1.0);
      return;
    }
    if (vipAdOfferBtn) vipAdOfferBtn.dataset.busy = "1";
    runRewardedWithAudioMute("vip_deal", { day: game.day, step: vipAdDeal.progress + 1 })
      .then((res) => {
        if (vipAdOfferBtn) delete vipAdOfferBtn.dataset.busy;
        if (!res || !res.rewarded) {
          const msgKey = res && res.reason === "cancelled" ? "ads.adCancelledToast" : "ads.adFailedToast";
          particles.addReaction(512, 140, I18n.t(msgKey), "#ff9f1c", 1.0);
          syncVipAdOfferBtn();
          if (onDone) onDone(false);
          return;
        }
        vipAdDeal.progress += 1;
        if (vipAdDeal.progress >= vipAdDeal.target) {
          vipAdDeal.progress = 0;
          vipAdDeal.visible = false;
          vipAdDeal.cooldown = 75;
          game.wallet += vipAdDeal.reward;
          game.totalCash += vipAdDeal.reward;
          soundFX.playCash();
          updateSummaryChip();
          renderSidePanel();
          saveProgress();
          particles.addReaction(
            512,
            140,
            rtl ? `🎉 مبروك! +${vipAdDeal.reward} ج.م!` : `🎉 Claimed +${vipAdDeal.reward} EGP!`,
            "#34d399",
            1.25
          );
        } else {
          soundFX.playUpgrade();
          particles.addReaction(
            512,
            140,
            rtl
              ? `✅ إعلان ${vipAdDeal.progress}/${vipAdDeal.target}! باقي إعلان واحد على +${vipAdDeal.reward} ج.م`
              : `✅ Ad ${vipAdDeal.progress}/${vipAdDeal.target}! 1 more for +${vipAdDeal.reward} EGP`,
            "#fbbf24",
            1.15
          );
        }
        syncVipAdOfferBtn();
        if (onDone) onDone(true);
      })
      .catch(() => {
        if (vipAdOfferBtn) delete vipAdOfferBtn.dataset.busy;
        syncVipAdOfferBtn();
        if (onDone) onDone(false);
      });
  }

  if (vipAdOfferBtn) {
    vipAdOfferBtn.addEventListener("click", () => triggerVipAdStep());
  }

  function renderAdRewardsModal() {
    if (!adRewardsList) return;
    const rtl = I18n.isRTL();
    if (adRewardsTitle) adRewardsTitle.textContent = rtl ? "🎁 مكافآت الإعلانات" : "🎁 Ad Rewards";
    if (adRewardsSub) {
      adRewardsSub.textContent = rtl
        ? "شاهد إعلان قصير واحصل على مكافأة فورية!"
        : "Watch a short ad and claim an instant reward!";
    }
    const items = [
      {
        id: "vip500",
        icon: "🏆",
        title: rtl
          ? `عرض الـ VIP: شاهد إعلانين = +${vipAdDeal.reward} ج.م (${vipAdDeal.progress}/${vipAdDeal.target})`
          : `VIP Deal: Watch 2 Ads = +${vipAdDeal.reward} EGP (${vipAdDeal.progress}/${vipAdDeal.target})`,
        desc: rtl ? "اتفرج على إعلانين وخد 500 ج.م دفعة واحدة!" : "Watch 2 ads to claim 500 EGP at once!",
      },
      {
        id: "doubleCash60",
        icon: "💸",
        title: rtl ? "مضاعفة الفلوس ×2 لمدة 60 ثانية" : "2× Double Money for 60s",
        desc: rtl ? "كل طبق تبيعه يكسبك ضعف الفلوس فوراً!" : "Earn double cash on every bowl for 60s!",
      },
      {
        id: "cash150",
        icon: "💰",
        title: rtl ? "كاش فوري +150 ج.م" : "Instant +150 EGP",
        desc: rtl ? "تضاف فوراً لمحفظتك لتطوير المحل" : "Added directly to your wallet",
      },
      {
        id: "keys2",
        icon: "🔑",
        title: rtl ? "مفتاحين للكنز (+2 🔑)" : "2 Treasure Keys (+2 🔑)",
        desc: rtl ? "اقترب فوراً من فتح صندوق الكنوز الأسطوري" : "Get closer to opening the Mystery Chest",
      },
      {
        id: "calmAll",
        icon: "😌",
        title: rtl ? "تهدئة كل الزباين (100% صبر)" : "Calm All Customers (100% Patience)",
        desc: rtl ? "يملي صبر كل الزباين في الطابور فوراً" : "Refills every waiting customer's patience",
      },
      {
        id: "xp60",
        icon: "⭐",
        title: rtl ? "+60 XP (رفع المستوى)" : "+60 XP (Level Up Faster)",
        desc: rtl ? "يزوّد مستواك ويفتحلك مكافآت الليفل" : "Boosts your XP level & level rewards",
      },
      {
        id: "rp15",
        icon: "🏅",
        title: rtl ? "+15 RP (رفع الرانك)" : "+15 Rank Points (RP)",
        desc: rtl ? "ارفع رانكك أسرع في لوحة الشرف" : "Climb ranks faster on the leaderboard",
      },
      {
        id: "fever30",
        icon: "🔥",
        title: rtl ? "نار ذهبية 30 ثانية (×2 بقشيش)" : "30s Golden Fever (2× Tips)",
        desc: rtl ? "مضاعفة البقشيش والأرباح أثناء الوردية" : "Double tips during your shift",
      },
      {
        id: "stock12",
        icon: "📦",
        title: rtl ? "تزويد كل المخزون (+12)" : "Refill All Stock (+12)",
        desc: rtl ? "يزوّد كل المكونات 12 وحدة فوراً" : "Adds +12 units to every ingredient",
      },
    ];
    adRewardsList.innerHTML = items
      .map(
        (it) => `
      <div class="supply-card status-ok" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div class="supply-card-info">
          <strong>${it.icon} ${it.title}</strong>
          <small style="opacity:0.85;">${it.desc}</small>
        </div>
        <button type="button" class="primary-btn" data-ad-reward="${it.id}" style="white-space:nowrap;">
          ${rtl ? "📺 شاهد إعلان" : "📺 Watch Ad"}
        </button>
      </div>`
      )
      .join("");

    adRewardsList.querySelectorAll("[data-ad-reward]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!Ads) return;
        if (Ads.canWatchRewarded && !Ads.canWatchRewarded("top_bonus")) {
          particles.addReaction(512, 140, rtl ? "⏳ وصلت للحد اليومي للإعلانات!" : "⏳ Daily ad limit reached!", "#fbbf24", 1.0);
          return;
        }
        const rewardId = btn.getAttribute("data-ad-reward");
        if (rewardId === "vip500") {
          btn.disabled = true;
          triggerVipAdStep(() => {
            btn.disabled = false;
            renderAdRewardsModal();
          });
          return;
        }
        btn.disabled = true;
        runRewardedWithAudioMute(`reward_${rewardId}`, { day: game.day })
          .then((res) => {
            btn.disabled = false;
            if (!res || !res.rewarded) {
              const msgKey = res && res.reason === "cancelled" ? "ads.adCancelledToast" : "ads.adFailedToast";
              particles.addReaction(512, 140, I18n.t(msgKey), "#ff9f1c", 1.0);
              return;
            }
            if (rewardId === "doubleCash60") {
              game.doubleCashTimer = Math.max(game.doubleCashTimer || 0, 60);
              particles.addReaction(512, 140, rtl ? "💸 الفلوس ×2 لمدة 60ث!" : "💸 2× Money for 60s!", "#34d399", 1.2);
            } else if (rewardId === "cash150") {
              game.wallet += 150;
              game.totalCash += 150;
              particles.addReaction(512, 140, rtl ? "💰 +150 ج.م!" : "💰 +150 EGP!", "#34d399", 1.15);
            } else if (rewardId === "keys2") {
              if (superFx) superFx.keys = Math.min(99, (superFx.keys || 0) + 2);
              if (typeof syncChestBtn === "function") syncChestBtn();
              particles.addReaction(512, 140, rtl ? "🔑 +2 مفتاح!" : "🔑 +2 Keys!", "#fbbf24", 1.15);
            } else if (rewardId === "calmAll") {
              if (customers && Array.isArray(customers.slots)) {
                customers.slots.forEach((c) => {
                  if (c && c.mood === "waiting") c.patience = c.maxPatience;
                });
              }
              particles.addReaction(512, 140, rtl ? "😌 كل الزباين رايقين!" : "😌 All Customers Calmed!", "#38bdf8", 1.15);
            } else if (rewardId === "xp60") {
              if (superFx && typeof superFx.addXP === "function") {
                superFx.addXP(60, game, particles, soundFX, rtl);
              }
              if (typeof syncXpPill === "function") syncXpPill();
              particles.addReaction(512, 140, "⭐ +60 XP!", "#38bdf8", 1.15);
            } else if (rewardId === "rp15") {
              if (superFx) superFx.rankRP = (superFx.rankRP || 0) + 15;
              if (typeof syncRankBadge === "function") syncRankBadge();
              particles.addReaction(512, 140, "🏅 +15 RP!", "#fbbf24", 1.15);
            } else if (rewardId === "fever30") {
              game.feverTimer = Math.max(game.feverTimer || 0, 30);
              particles.addReaction(512, 140, rtl ? "🔥 نار ذهبية 30ث!" : "🔥 30s Golden Fever!", "#f97316", 1.15);
            } else if (rewardId === "stock12") {
              Object.keys(CONFIG.STOCK || {}).forEach((k) => {
                counter.addStock(k, 12);
              });
              particles.addReaction(512, 140, rtl ? "📦 تم تزويد كل المخزون +12!" : "📦 All Stock +12!", "#38bdf8", 1.15);
            }
            soundFX.playCash();
            updateSummaryChip();
            renderSidePanel();
            saveProgress();
            showOverlay(game.state === STATE.PLAYING ? null : startOverlay);
          })
          .catch(() => {
            btn.disabled = false;
          });
      });
    });
  }

  if (topAdRewardBtn && adRewardsOverlay) {
    topAdRewardBtn.addEventListener("click", () => {
      renderAdRewardsModal();
      showOverlay(adRewardsOverlay);
    });
  }
  if (adRewardsCloseBtn && adRewardsOverlay) {
    adRewardsCloseBtn.addEventListener("click", () => {
      showOverlay(game.state === STATE.PLAYING ? null : startOverlay);
    });
  }
  if (startRushBtn) startRushBtn.addEventListener("click", startRushMode);

  const startBlindBtn = document.getElementById("startBlindBtn");
  const startEndlessBtn = document.getElementById("startEndlessBtn");
  if (startBlindBtn) {
    startBlindBtn.addEventListener("click", () => {
      startRushMode();
      expansion.resetForShift(game.day, "blind");
      particles.addReaction(512, 140, I18n.isRTL() ? "🧠 تحدي الشيف الأعمى!" : "🧠 Blind Chef Mode!", "#fbbf24", 1.15);
    });
  }
  if (startEndlessBtn) {
    startEndlessBtn.addEventListener("click", () => {
      startRushMode();
      expansion.resetForShift(game.day, "endless");
      particles.addReaction(512, 140, I18n.isRTL() ? "♾️ وضع إنفنتي!" : "♾️ Infinity Mode!", "#38d399", 1.15);
    });
  }

  const startGoldenBtn = document.getElementById("startGoldenBtn");
  const startChaosBtn = document.getElementById("startChaosBtn");
  const startVersusBtn = document.getElementById("startVersusBtn");
  const legendaryHitBtn = document.getElementById("legendaryHitBtn");
  const sabotageBtn = document.getElementById("sabotageBtn");

  if (startGoldenBtn) {
    startGoldenBtn.addEventListener("click", () => {
      startRushMode();
      game.dayTimeLeft = 90;
      expansion.resetForShift(game.day, "golden");
      superFx.resetForShift("golden");
      particles.addReaction(512, 140, I18n.isRTL() ? "🏆 الساعة الذهبية! (90ث)" : "🏆 Golden Rush Hour! (90s)", "#fbbf24", 1.18);
    });
  }
  if (startChaosBtn) {
    startChaosBtn.addEventListener("click", () => {
      startRushMode();
      game.dayTimeLeft = 150;
      expansion.resetForShift(game.day, "chaos");
      superFx.resetForShift("chaos");
      particles.addReaction(512, 140, I18n.isRTL() ? "🎲 يوم المجانين!" : "🎲 Chaos Wheel Mode!", "#a855f7", 1.18);
    });
  }
  const versusChoiceOverlay = document.getElementById("versusChoiceOverlay");
  const versusFriendBtn = document.getElementById("versusFriendBtn");
  const versusAiBtn = document.getElementById("versusAiBtn");
  const versusCancelBtn = document.getElementById("versusCancelBtn");

  function launchVersusMatch(isP2P) {
    const rtl = I18n.isRTL();
    const partnerName =
      isP2P && coop && coop.remoteProfile && coop.remoteProfile.name
        ? coop.remoteProfile.name
        : isP2P
          ? (rtl ? "صاحبك 🤝" : "Friend 🤝")
          : (rtl ? "المعلم أبو طارق 🤖" : "Master Abou Tarek 🤖");
    const localName =
      coop && coop.localProfile && coop.localProfile.name
        ? coop.localProfile.name
        : (rtl ? "صاحبك" : "Friend");
    startRushMode();
    game.dayTimeLeft = 120;
    expansion.resetForShift(game.day, "versus");
    superFx.resetForShift("versus", partnerName, isP2P);
    if (isP2P && coop) {
      coop.send({ type: "versus_start", duration: 120, by: localName });
    }
    particles.addReaction(
      512,
      140,
      isP2P
        ? (rtl ? `⚔️ تحدي 1 ضد 1 لايف مع ${partnerName}!` : `⚔️ Live 1v1 Battle vs ${partnerName}!`)
        : (rtl ? "⚔️ تحدي 1 ضد 1 ضد المعلم!" : "⚔️ 1v1 Battle vs Master!"),
      "#f43f5e",
      1.18
    );
  }

  if (startVersusBtn) {
    startVersusBtn.addEventListener("click", () => {
      if (versusChoiceOverlay) {
        showOverlay(versusChoiceOverlay);
      } else {
        launchVersusMatch(Boolean(coop && coop.isActive()));
      }
    });
  }
  if (versusFriendBtn) {
    versusFriendBtn.addEventListener("click", () => {
      if (coop && coop.isActive()) {
        launchVersusMatch(true);
      } else {
        openCoopModal("hub");
        if (coopErrorText) {
          coopErrorText.hidden = false;
          coopErrorText.textContent = I18n.isRTL()
            ? "اتصل بصاحبك الأول بالكود، وبعدها اضغط ⚔️ تحدي 1 ضد 1!"
            : "Connect with your friend first, then click ⚔️ 1v1 Battle!";
        }
      }
    });
  }
  if (versusAiBtn) {
    versusAiBtn.addEventListener("click", () => {
      launchVersusMatch(false);
    });
  }
  if (versusCancelBtn) {
    versusCancelBtn.addEventListener("click", () => {
      showOverlay(startOverlay);
    });
  }
  if (legendaryHitBtn) {
    legendaryHitBtn.addEventListener("click", () => {
      if (game.state !== STATE.PLAYING) return;
      const res = superFx.triggerTimingBar(I18n.isRTL());
      if (res === "legendary") soundFX.playUpgrade();
      else if (res === "good") soundFX.playCash();
      else soundFX.playClick();
    });
  }
  if (sabotageBtn) {
    sabotageBtn.addEventListener("click", () => {
      if (!superFx.versus.active || superFx.versus.sabotageCharge < 5) return;
      superFx.versus.sabotageCharge = 0;
      if (superFx.versus.isP2P && coop && coop.isActive()) {
        const localName =
          coop.localProfile && coop.localProfile.name ? coop.localProfile.name : "صاحبك";
        coop.send({ type: "versus_sabotage", by: localName });
        soundFX.playUpgrade();
        particles.addReaction(512, 140, I18n.isRTL() ? "💣 بعت مقلب لصاحبك!" : "💣 Sabotage sent!", "#ef4444", 1.12);
      } else {
        superFx.versus.opponentCash = Math.max(0, superFx.versus.opponentCash - 35);
        soundFX.playUpgrade();
        particles.addReaction(512, 140, I18n.isRTL() ? "💣 مقلب ناجح! المنافس خسر 35 ج.م" : "💣 Sabotage! Rival -35 EGP", "#ef4444", 1.12);
      }
    });
  }

  // --- Visa POS Terminal Logic ---
  const visaPosOverlay = document.getElementById("visaPosOverlay");
  const visaPosSub = document.getElementById("visaPosSub");
  const visaCardBtn = document.getElementById("visaCardBtn");
  const visaKeypadBox = document.getElementById("visaKeypadBox");
  const visaAmountInput = document.getElementById("visaAmountInput");
  const visaErrorMsg = document.getElementById("visaErrorMsg");
  const visaChargeBtn = document.getElementById("visaChargeBtn");
  let pendingVisa = null;

  function openVisaPosModal(dueAmount, cust) {
    if (!visaPosOverlay) return;
    pendingVisa = { due: Math.max(5, Math.round(dueAmount)), cust, cardInserted: false };
    const rtl = I18n.isRTL();
    game.state = STATE.PAUSED;
    if (visaPosSub) {
      visaPosSub.textContent = rtl
        ? `حساب الطلب: ${pendingVisa.due} ج.م — امسك الفيزا وحطها في الماكينة`
        : `Order Total: ${pendingVisa.due} EGP — Insert the Visa card into the terminal`;
    }
    if (visaCardBtn) {
      visaCardBtn.disabled = false;
      visaCardBtn.textContent = rtl ? "💳 امسك الفيزا واضغط لوضعها في الماكينة" : "💳 Tap to Insert Visa Card";
    }
    if (visaKeypadBox) {
      visaKeypadBox.hidden = true;
      visaKeypadBox.style.display = "none";
    }
    if (visaAmountInput) {
      visaAmountInput.value = "";
      visaAmountInput.max = String(pendingVisa.due);
    }
    if (visaErrorMsg) visaErrorMsg.hidden = true;
    showOverlay(visaPosOverlay);
  }

  function activateVisaCard(e) {
    if (e && e.type === "touchend") e.preventDefault();
    if (!pendingVisa || pendingVisa.cardInserted) return;
    pendingVisa.cardInserted = true;
    soundFX.playClick();
    const rtl = I18n.isRTL();
    if (visaCardBtn) {
      visaCardBtn.textContent = rtl ? "✅ الفيزا اتقرأت! اضغط خصم المبلغ" : "✅ Card Read! Tap Charge below";
      visaCardBtn.disabled = true;
    }
    if (visaKeypadBox) {
      visaKeypadBox.hidden = false;
      visaKeypadBox.style.display = "block";
    }
    if (visaAmountInput) {
      visaAmountInput.value = "";
      visaAmountInput.placeholder = `0 / ${pendingVisa.due}`;
    }
  }

  const visaNumpadGrid = document.getElementById("visaNumpadGrid");
  if (visaNumpadGrid && visaAmountInput) {
    visaNumpadGrid.querySelectorAll("[data-vkey]").forEach((btn) => {
      btn.style.touchAction = "manipulation";
      btn.addEventListener("click", () => {
        if (!pendingVisa || !pendingVisa.cardInserted) return;
        soundFX.playClick();
        const k = btn.getAttribute("data-vkey");
        let cur = String(visaAmountInput.value || "");
        if (k === "clear") {
          visaAmountInput.value = "";
        } else if (k === "back") {
          visaAmountInput.value = cur.slice(0, -1);
        } else if (cur.length < 5) {
          visaAmountInput.value = cur === "0" ? k : cur + k;
        }
        if (visaErrorMsg) visaErrorMsg.hidden = true;
      });
    });
  }

  function normalizeDigits(str) {
    return String(str || "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  }

  if (visaCardBtn) {
    visaCardBtn.style.touchAction = "manipulation";
    visaCardBtn.addEventListener("click", activateVisaCard);
  }
  if (visaAmountInput) {
    visaAmountInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && visaChargeBtn) visaChargeBtn.click();
    });
  }

  if (visaChargeBtn) {
    visaChargeBtn.style.touchAction = "manipulation";
    visaChargeBtn.addEventListener("click", () => {
      if (!pendingVisa || !pendingVisa.cardInserted) return;
      const rtl = I18n.isRTL();
      const rawVal = normalizeDigits(visaAmountInput ? visaAmountInput.value : "");
      const val = Math.round(Number(rawVal || pendingVisa.due));
      if (!Number.isFinite(val) || val <= 0 || val > pendingVisa.due) {
        if (visaErrorMsg) {
          visaErrorMsg.hidden = false;
          visaErrorMsg.textContent = rtl
            ? `❌ لازم تكتب مبلغ من 1 لحد ${pendingVisa.due} ج.م بالظبط أو أقل!`
            : `❌ Enter an amount between 1 and ${pendingVisa.due} EGP!`;
        }
        soundFX.playMistake();
        return;
      }
      const bonus = val === pendingVisa.due ? 5 : 0;
      const totalCredited = val + bonus;
      game.wallet += totalCredited;
      game.dayCash += totalCredited;
      game.totalCash += totalCredited;
      if (game.totalCash > game.bestCash) game.bestCash = game.totalCash;
    checkActiveChallengeProgress();
      soundFX.playCashRegister();
      if (pendingVisa.cust) {
        particles.addReaction(
          pendingVisa.cust.x,
          pendingVisa.cust.y - 105,
          bonus > 0 ? `💳 +${val} (+5 ${rtl ? "أمانة" : "Tip"})` : `💳 +${val} ${I18n.t("currency")}`,
          "#38d399",
          1.12
        );
      }
      pendingVisa = null;
      game.state = STATE.PLAYING;
      showOverlay(null);
      saveProgress();
      updateSummaryChip();
      renderSidePanel();
    });
  }

  const dailyLoginBtn = document.getElementById("dailyLoginBtn");
  const dailyLoginOverlay = document.getElementById("dailyLoginOverlay");
  const dailyLoginClaimBtn = document.getElementById("dailyLoginClaimBtn");
  const dailyLoginCloseBtn = document.getElementById("dailyLoginCloseBtn");

  function renderDailyLoginModal() {
    const rtl = I18n.isRTL();
    const grid = document.getElementById("dailyLoginGrid");
    const sub = document.getElementById("dailyLoginSub");
    const canClaim = superFx.canClaimDailyLogin();
    const nextDay = superFx.getNextDailyLoginDay();
    const streak = superFx.dailyLogin.streak || 0;
    if (sub) {
      sub.textContent = canClaim
        ? (rtl ? `سلسلة الدخول: ${streak} يوم — جاهز لاستلام مكافأة يوم ${nextDay}!` : `Login Streak: ${streak} days — Ready to claim Day ${nextDay}!`)
        : (rtl ? `استلمت مكافأة النهاردة (السلسلة: ${streak} يوم). ارجع بكرة!` : `Today's reward claimed (Streak: ${streak} days). Come back tomorrow!`);
    }
    if (grid) {
      const list = window.KosharyShop.SuperFeatures.DAILY_LOGIN_REWARDS || [];
      grid.innerHTML = list
        .map((r) => {
          const isCurrent = canClaim && r.day === nextDay;
          const isDone = !canClaim ? r.day <= ((streak - 1) % 7) + 1 : r.day < nextDay;
          return `<div style="padding:8px 4px;border-radius:10px;border:2px solid ${isCurrent ? "#fbbf24" : "rgba(255,255,255,0.15)"};background:${isDone ? "rgba(16,185,129,0.22)" : isCurrent ? "rgba(251,191,36,0.2)" : "rgba(255,255,255,0.05)"};font-size:11.5px;">
            <strong>${rtl ? "يوم" : "Day"} ${r.day}</strong><br>
            <span>${rtl ? r.ar : r.en}</span><br>
            <small>${isDone ? "✅" : isCurrent ? "🎁" : "🔒"}</small>
          </div>`;
        })
        .join("");
    }
    if (dailyLoginClaimBtn) {
      dailyLoginClaimBtn.disabled = !canClaim;
      dailyLoginClaimBtn.textContent = canClaim
        ? (rtl ? `استلم مكافأة يوم ${nextDay}! 🎁` : `Claim Day ${nextDay}! 🎁`)
        : (rtl ? "✅ تم الاستلام اليوم" : "✅ Claimed Today");
    }
  }

  if (dailyLoginBtn && dailyLoginOverlay) {
    dailyLoginBtn.addEventListener("click", () => {
      renderDailyLoginModal();
      showOverlay(dailyLoginOverlay);
    });
  }
  if (dailyLoginClaimBtn) {
    dailyLoginClaimBtn.addEventListener("click", () => {
      const res = superFx.claimDailyLogin(game);
      if (res) {
        soundFX.playUpgrade();
        saveProgress();
        if (cloudAccounts && cloudAccounts.user) {
          cloudAccounts.saveToCloud(buildSavePayload(), true).catch(() => {});
        }
        updateSummaryChip();
        renderSidePanel();
        syncChestBtn();
        syncRankBadge();
        renderDailyLoginModal();
        const rtl = I18n.isRTL();
        const label = res.reward ? (rtl ? res.reward.ar : res.reward.en) : "";
        particles.addReaction(
          view.isPortrait ? 270 : 512,
          view.isPortrait ? 190 : 150,
          rtl ? `🎁 تم استلام مكافأة يوم ${res.streak}: ${label}` : `🎁 Claimed Day ${res.streak}: ${label}`,
          "#34d399",
          1.15
        );
      }
    });
  }
  if (dailyLoginCloseBtn) {
    dailyLoginCloseBtn.addEventListener("click", () => {
      showOverlay(game.state === STATE.PLAYING ? null : startOverlay);
    });
  }
  if (dailyLoginOverlay && superFx.canClaimDailyLogin()) {
    setTimeout(() => {
      if (game.state === STATE.MENU && (!accountOverlay || !accountOverlay.classList.contains("active"))) {
        renderDailyLoginModal();
        showOverlay(dailyLoginOverlay);
      }
    }, 350);
  }

  const questsBtn = document.getElementById("questsBtn");
  const questsOverlay = document.getElementById("questsOverlay");
  const questsCloseBtn = document.getElementById("questsCloseBtn");

  function renderQuestsModal() {
    const rtl = I18n.isRTL();
    const careerEl = document.getElementById("careerQuestsList");
    const dailyEl = document.getElementById("quickDailyMissionsList");
    if (careerEl) {
      careerEl.innerHTML = "";
      for (const q of window.KosharyShop.SuperFeatures.CAREER_QUESTS || []) {
        const claimed = superFx.claimedQuests.includes(q.id);
        const prog = Math.min(q.target, superFx.getQuestProgress(q.id, game, features, expansion));
        const ready = !claimed && prog >= q.target;
        const row = document.createElement("div");
        row.style.cssText = `display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:${claimed ? "rgba(16,185,129,0.16)" : "rgba(255,255,255,0.06)"};`;
        const left = document.createElement("div");
        left.innerHTML = `<strong>${q.icon} ${rtl ? q.ar : q.en}</strong> <small>(${prog}/${q.target})</small><br><small>+${q.cash} ${rtl ? "ج.م" : "EGP"} • +${q.keys} 🔑 • +${q.rp} RP</small>`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = ready ? "primary-btn" : "ui-btn";
        btn.style.padding = "5px 10px";
        btn.disabled = !ready;
        btn.textContent = claimed ? (rtl ? "✅ تم" : "✅ Done") : ready ? (rtl ? "استلم 🎁" : "Claim 🎁") : `${prog}/${q.target}`;
        btn.addEventListener("click", () => {
          const res = superFx.claimQuest(q.id, game, features, expansion);
          if (res) {
            soundFX.playUpgrade();
            saveProgress();
            updateSummaryChip();
            renderSidePanel();
            syncChestBtn();
            syncRankBadge();
            renderQuestsModal();
          }
        });
        row.appendChild(left);
        row.appendChild(btn);
        careerEl.appendChild(row);
      }
    }
    if (dailyEl) {
      dailyEl.innerHTML = "";
      for (const m of features.missions || []) {
        const row = document.createElement("div");
        row.style.cssText = `display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:10px;background:${m.claimed ? "rgba(16,185,129,0.16)" : "rgba(255,255,255,0.06)"};`;
        row.innerHTML = `<span>${m.icon} ${I18n.t(`missions.${m.id}`)} (+${m.reward} ${rtl ? "ج.م" : "EGP"})</span><strong>${m.claimed ? "✅" : `${m.progress}/${m.target}`}</strong>`;
        dailyEl.appendChild(row);
      }
    }
  }

  if (questsBtn && questsOverlay) {
    questsBtn.addEventListener("click", () => {
      renderQuestsModal();
      showOverlay(questsOverlay);
    });
  }
  if (questsCloseBtn && questsOverlay) {
    questsCloseBtn.addEventListener("click", () => {
      showOverlay(game.state === STATE.PLAYING ? null : startOverlay);
    });
  }

  function syncExtraTranslations() {
    const rtl = I18n.isRTL();
    const setTxt = (id, ar, en) => {
      const el = document.getElementById(id);
      if (el) el.textContent = rtl ? ar : en;
    };
    setTxt("questsBtn", "📋 المهام", "📋 Quests");
    setTxt("dailyLoginBtn", "📅 يومية", "📅 Daily");
    setTxt("dailyLoginCloseBtn", "إغلاق", "Close");
    setTxt("expansionHubBtn", "📜 الوصفات والإدارة", "📜 Recipes & Shop");
    setTxt("startBlindBtn", "🧠 تحدي الشيف الأعمى", "🧠 Blind Chef");
    setTxt("startEndlessBtn", "♾️ وضع إنفنتي", "♾️ Infinity Mode");
    setTxt("startGoldenBtn", "🏆 الساعة الذهبية", "🏆 Golden Rush");
    setTxt("startChaosBtn", "🎲 يوم المجانين", "🎲 Chaos Mode");
    setTxt("startVersusBtn", "⚔️ تحدي 1 ضد 1", "⚔️ 1v1 Battle");
    setTxt("takeawayBtn", "🥡 تيك أواي (E)", "🥡 Takeaway (E)");
    setTxt("mintTeaBtn", "🍵 شاي بالنعناع", "🍵 Mint Tea");
    setTxt("happyHourBtn", "🏷️ ساعة السعادة", "🏷️ Happy Hour");
    setTxt("legendaryHitBtn", "🎯 ضربة أسطورية (V)", "🎯 Legendary Hit (V)");
    setTxt("versusFriendBtn", "🤝 ضد صاحبك (أونلاين لايف)", "🤝 vs Friend (Live P2P)");
    setTxt("versusAiBtn", "🤖 ضد المعلم أبو طارق (كمبيوتر)", "🤖 vs AI Rival");
    setTxt("versusCancelBtn", "إلغاء", "Cancel");
    setTxt("questsCloseBtn", "إغلاق", "Close");
    setTxt("expansionCloseBtn", "إغلاق", "Close");
    setTxt("bowlSizeBtn", "📏 حجم: وسط (Z)", "📏 Size: Med (Z)");
    setTxt("mobSizeBtn", "📏 وسط", "📏 Med");

    const vCard = document.getElementById("versusChoiceOverlay");
    if (vCard) {
      const h2 = vCard.querySelector("h2");
      const p = vCard.querySelector(".subtitle");
      const tag = vCard.querySelector(".card-tag");
      if (tag) tag.textContent = rtl ? "⚔️ تحدي 1 ضد 1" : "⚔️ 1v1 Battle";
      if (h2) h2.textContent = rtl ? "هتلعب ضد مين؟" : "Who will you battle?";
      if (p) p.textContent = rtl ? "اختار تلعب لايف ضد صاحبك أونلاين أو ضد المعلم أبو طارق!" : "Play live against your friend or challenge the AI Rival!";
    }

    const qCard = document.getElementById("questsOverlay");
    if (qCard) {
      const h2 = qCard.querySelector("h2");
      const h3s = qCard.querySelectorAll("h3");
      if (h2) h2.textContent = rtl ? "📋 المهام والجوائز" : "📋 Quests & Rewards";
      if (h3s[0]) h3s[0].textContent = rtl ? "🏆 مهام الإنجاز (كاش + مفاتيح + RP)" : "🏆 Career Quests (Cash + Keys + RP)";
      if (h3s[1]) h3s[1].textContent = rtl ? "☀️ مهام اليوم" : "☀️ Daily Missions";
    }

    const eCard = document.getElementById("expansionOverlay");
    if (eCard) {
      const h2 = eCard.querySelector("h2");
      const h3s = eCard.querySelectorAll("h3");
      if (h2) h2.textContent = rtl ? "📜 إدارة المحل والوصفات" : "📜 Shop & Recipes Hub";
      if (h3s[0]) h3s[0].textContent = rtl ? "🍳 ألبوم الوصفات السرية" : "🍳 Secret Recipes Album";
      if (h3s[1]) h3s[1].textContent = rtl ? "🏆 لوحة الشرف (أعلى 5)" : "🏆 Leaderboard (Top 5)";
    }

    const dlCard = document.getElementById("dailyLoginOverlay");
    if (dlCard) {
      const tag = dlCard.querySelector(".card-tag");
      const h2 = dlCard.querySelector("h2");
      if (tag) tag.textContent = rtl ? "📅 مكافأة الدخول اليومي" : "📅 Daily Login Reward";
      if (h2) h2.textContent = rtl ? "أهلاً بيك يا أسطى!" : "Welcome Back, Osta!";
    }

    const vpCard = document.getElementById("visaPosOverlay");
    if (vpCard) {
      const tag = vpCard.querySelector(".card-tag");
      const h2 = document.getElementById("visaPosTitle");
      const lbl = document.getElementById("visaInputLabel");
      const chBtn = document.getElementById("visaChargeBtn");
      if (tag) tag.textContent = rtl ? "💳 ماكينة الدفع بالفيزا" : "💳 Visa POS Terminal";
      if (h2) h2.textContent = rtl ? "الزبون هيدفع بالفيزا!" : "Customer Paying by Visa!";
      if (lbl) lbl.textContent = rtl ? "اكتب المبلغ المراد خصمه:" : "Enter amount to charge:";
      if (chBtn) chBtn.textContent = rtl ? "✅ خصم المبلغ" : "✅ Charge Card";
    }

    if (typeof syncRankBadge === "function") syncRankBadge();
    if (typeof syncChestBtn === "function") syncChestBtn();
  }

  const rankBadgePill = document.getElementById("rankBadgePill");
  function syncRankBadge() {
    if (!rankBadgePill) return;
    const info = superFx.getRankInfo();
    const rtl = I18n.isRTL();
    rankBadgePill.textContent = `${info.icon} ${rtl ? info.ar : info.en} (${info.rp} RP)`;
  }
  syncRankBadge();

  const xpLevelPill = document.getElementById("xpLevelPill");
  function syncXpPill() {
    if (!xpLevelPill) return;
    const lvl = superFx.level || 1;
    const xp = superFx.xp || 0;
    const need = superFx.getXpNeeded(lvl);
    const rtl = I18n.isRTL();
    xpLevelPill.textContent = rtl ? `⭐ مستوى ${lvl} (${xp}/${need} XP)` : `⭐ Lv.${lvl} (${xp}/${need} XP)`;
  }
  syncXpPill();

  const openChestBtn = document.getElementById("openChestBtn");
  function syncChestBtn() {
    if (!openChestBtn) return;
    const k = superFx.keys || 0;
    const rtl = I18n.isRTL();
    openChestBtn.textContent = rtl ? `🎁 صندوق (${k}/3 🔑)` : `🎁 Chest (${k}/3 🔑)`;
    openChestBtn.style.background = k >= 3 ? "#fbbf24" : "";
    openChestBtn.style.color = k >= 3 ? "#1a110d" : "";
  }
  syncChestBtn();

  const chestOverlay = document.getElementById("chestOverlay");
  const chestStage = document.getElementById("chestStage");
  const chestIcon = document.getElementById("chestIcon");
  const chestSub = document.getElementById("chestSub");
  const chestRewardBox = document.getElementById("chestRewardBox");
  const chestOpenActionBtn = document.getElementById("chestOpenActionBtn");
  const chestCloseBtn = document.getElementById("chestCloseBtn");
  let chestAnimating = false;

  function renderChestModal() {
    const rtl = I18n.isRTL();
    const k = superFx.keys || 0;
    if (chestStage) chestStage.classList.remove("is-shaking", "is-opened");
    if (chestIcon) chestIcon.textContent = "🧰";
    if (chestRewardBox) chestRewardBox.hidden = true;
    if (chestSub) {
      chestSub.textContent = k >= 3
        ? (rtl ? `معاك ${k} مفاتيح 🔑 — جاهز لفتح الصندوق!` : `You have ${k} keys 🔑 — Ready to open!`)
        : (rtl ? `معاك ${k}/3 مفاتيح 🔑 — اجمع 3 مفاتيح من الكومبو ×5 والمهام!` : `You have ${k}/3 keys 🔑 — Earn keys from 5x Combos & Quests!`);
    }
    if (chestOpenActionBtn) {
      chestOpenActionBtn.disabled = k < 3 || chestAnimating;
      chestOpenActionBtn.textContent = rtl ? `🔓 افتح الصندوق! (3 🔑)` : `🔓 Open Chest! (3 🔑)`;
    }
  }

  if (openChestBtn) {
    openChestBtn.addEventListener("click", () => {
      if (chestOverlay) {
        renderChestModal();
        showOverlay(chestOverlay);
        return;
      }
      if (superFx.keys < 3) {
        particles.addReaction(
          512,
          140,
          I18n.isRTL() ? `🔑 محتاج 3 مفاتيح (معاك ${superFx.keys}/3) — اعمل كومبو ×5!` : `🔑 Need 3 Keys (${superFx.keys}/3) — Hit 5x Combo!`,
          "#ffca3a",
          1.0
        );
        return;
      }
      const rewardMsg = superFx.openKeyChest(game, features, expansion, I18n.isRTL());
      if (rewardMsg) {
        soundFX.playUpgrade();
        saveProgress();
        updateSummaryChip();
        renderSidePanel();
        syncChestBtn();
        particles.addReaction(512, 140, rewardMsg, "#38d399", 1.22);
      }
    });
  }

  if (chestOpenActionBtn) {
    chestOpenActionBtn.addEventListener("click", () => {
      if (chestAnimating || (superFx.keys || 0) < 3) return;
      chestAnimating = true;
      chestOpenActionBtn.disabled = true;
      if (chestRewardBox) chestRewardBox.hidden = true;
      if (chestStage) {
        chestStage.classList.remove("is-opened");
        chestStage.classList.add("is-shaking");
      }
      soundFX.playClick();
      setTimeout(() => {
        if (chestStage) {
          chestStage.classList.remove("is-shaking");
          chestStage.classList.add("is-opened");
        }
        if (chestIcon) chestIcon.textContent = "🎉";
        const rewardMsg = superFx.openKeyChest(game, features, expansion, I18n.isRTL());
        if (rewardMsg) {
          soundFX.playUpgrade();
          saveProgress();
          updateSummaryChip();
          renderSidePanel();
          syncChestBtn();
          syncRankBadge();
          if (chestRewardBox) {
            chestRewardBox.textContent = rewardMsg;
            chestRewardBox.hidden = false;
          }
          const rtl = I18n.isRTL();
          const rem = superFx.keys || 0;
          if (chestSub) {
            chestSub.textContent = rtl ? `المفاتيح المتبقية: ${rem} 🔑` : `Remaining keys: ${rem} 🔑`;
          }
          chestOpenActionBtn.disabled = rem < 3;
          chestOpenActionBtn.textContent = rtl ? `🔄 افتح صندوق تاني (3 🔑)` : `🔄 Open Another (3 🔑)`;
        }
        chestAnimating = false;
      }, 850);
    });
  }

  if (chestCloseBtn) {
    chestCloseBtn.addEventListener("click", () => {
      chestAnimating = false;
      closeModalToCurrentState();
    });
  }

  // --- Expansion Hub (Recipes, Pricing, Branch, Rival & Leaderboard) ---
  const expansionHubBtn = document.getElementById("expansionHubBtn");
  const expansionOverlay = document.getElementById("expansionOverlay");
  const expansionCloseBtn = document.getElementById("expansionCloseBtn");
  const menuPriceSlider = document.getElementById("menuPriceSlider");
  const menuPriceVal = document.getElementById("menuPriceVal");
  const copyChallengeLinkBtn = document.getElementById("copyChallengeLinkBtn");
  const challengeStatusLine = document.getElementById("challengeStatusLine");

  let activeChallenge = null;
  try {
    const qp = new URLSearchParams(window.location.search);
    const chFrom = qp.get("challenge");
    const chTarget = Number(qp.get("target") || 0);
    if (chFrom && chTarget > 0) {
      activeChallenge = { from: chFrom.slice(0, 24), target: Math.round(chTarget), beaten: false, failed: false };
    }
  } catch (_) {}

  function checkActiveChallengeProgress() {
    if (!activeChallenge || activeChallenge.beaten) return;
    const myScore = Math.max(game.totalCash || 0, game.bestCash || 0);
    if (myScore >= activeChallenge.target) {
      activeChallenge.beaten = true;
      if (superFx) superFx.rankRP = (superFx.rankRP || 0) + 50;
      if (typeof syncRankBadge === "function") syncRankBadge();
      const rtl = I18n.isRTL();
      particles.addReaction(
        512,
        140,
        rtl ? `🏆 كسرت رقم ${activeChallenge.from}! (+50 RP)` : `🏆 Beat ${activeChallenge.from}'s score! (+50 RP)`,
        "#fbbf24",
        1.3
      );
      soundFX.playUpgrade();
      saveProgress();
    }
  }

  function renderExpansionHub() {
    const rtl = I18n.isRTL();
    const branchEl = document.getElementById("expansionBranchInfo");
    const rankEl = document.getElementById("expansionRankCompare");
    const rivalEl = document.getElementById("expansionRivalInfo");
    const recipesEl = document.getElementById("secretRecipesList");
    const lbEl = document.getElementById("leaderboardList");

    const tier = expansion.getBranchTier(game.upgrades);
    if (branchEl) {
      const lvl = (game.upgrades && game.upgrades.restaurantSize) || 0;
      branchEl.textContent = `${tier.icon} ${rtl ? "حجم المطعم:" : "Restaurant Size:"} ${rtl ? tier.nameAr : tier.nameEn} (${rtl ? "مستوى" : "Lv"} ${lvl}/3)`;
    }
    if (rankEl) {
      const myR = superFx.getRankInfo();
      if (superFx.friendRank) {
        const frR = superFx.getRankInfo(superFx.friendRank.rp);
        const lead =
          myR.rp > frR.rp
            ? (rtl ? "🔥 إنت متفوق!" : "🔥 You lead!")
            : myR.rp < frR.rp
              ? (rtl ? "⚡ صاحبك متقدم!" : "⚡ Friend leads!")
              : (rtl ? "🤝 تعادل!" : "🤝 Tied!");
        rankEl.textContent = `🏆 ${rtl ? "أنت" : "You"}: ${myR.icon} ${rtl ? myR.ar : myR.en} (${myR.rp} RP)  vs  ${superFx.friendRank.name}: ${frR.icon} ${rtl ? frR.ar : frR.en} (${frR.rp} RP) — ${lead}`;
      } else {
        rankEl.textContent = `🏆 ${rtl ? "رانكك الحالي:" : "Your Rank:"} ${myR.icon} ${rtl ? myR.ar : myR.en} (${myR.rp} RP) — ${rtl ? "اتصل بصاحبك لمقارنة الرانك!" : "Connect with a friend to compare!"}`;
      }
    }
    if (rivalEl) {
      if (expansion.rivalActive) {
        const rb = Math.floor(expansion.rivalBowls);
        rivalEl.textContent = rtl
          ? `⚔️ منافسة أبو طارق: إنت (${game.dayBowls} طبق) vs المنافس (${rb} طبق) — الجائزة +60 ج.م`
          : `⚔️ Rival Duel: You (${game.dayBowls}) vs Rival (${rb}) — Prize +60 EGP`;
      } else {
        rivalEl.textContent = rtl ? "⚔️ منافسة الشارع: تبدأ من اليوم 2 في الوضع العادي" : "⚔️ Street Rival Duel: Starts Day 2 in normal mode";
      }
    }
    if (recipesEl) {
      const list = window.KosharyShop.Expansion.SECRET_RECIPES;
      recipesEl.innerHTML = list
        .map((r) => {
          const unlocked = expansion.unlockedRecipes.includes(r.id);
          const name = rtl ? r.nameAr : r.nameEn;
          return `<div style="padding:6px 8px;border-radius:8px;background:${unlocked ? "rgba(16,185,129,0.18)" : "rgba(255,255,255,0.05)"};font-size:12px;">
            <strong>${r.icon} ${unlocked ? name : "???"}</strong><br>
            <small>${unlocked ? `+${r.bonus} ${rtl ? "ج.م" : "EGP"}` : r.req.join(" + ")}</small>
          </div>`;
        })
        .join("");
    }
    if (challengeStatusLine) {
      if (activeChallenge) {
        challengeStatusLine.hidden = false;
        const myScore = Math.max(game.totalCash || 0, game.bestCash || 0);
        challengeStatusLine.textContent = activeChallenge.beaten
          ? (rtl ? `🏆 مبروك! كسرت تحدي ${activeChallenge.from} (${activeChallenge.target} ج.م)!` : `🏆 Beat ${activeChallenge.from}'s ${activeChallenge.target} EGP challenge!`)
          : activeChallenge.failed
            ? (rtl ? `💔 خسرت تحدي ${activeChallenge.from} (-15 RP)` : `💔 Lost ${activeChallenge.from}'s challenge (-15 RP)`)
            : (rtl ? `⚔️ تحدي ${activeChallenge.from}: اجمع ${activeChallenge.target} ج.م (رصيدك: ${myScore} ج.م)` : `⚔️ ${activeChallenge.from}'s Challenge: Reach ${activeChallenge.target} EGP (You: ${myScore})`);
      } else {
        challengeStatusLine.hidden = true;
      }
    }
    if (lbEl) {
      const renderLbRows = (rows, isOnline) => {
        if (!rows || rows.length === 0) {
          lbEl.innerHTML = `<small style="opacity:0.7;">${rtl ? "لا توجد نتائج مسجلة بعد — سجّل حسابك لتظهر هنا!" : "No scores recorded yet — sign in to appear here!"}</small>`;
          return;
        }
        const myName = cloudAccounts && cloudAccounts.user ? cloudAccounts.user.username : "";
        lbEl.innerHTML = rows
          .map((e, i) => {
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`;
            const isMe = myName && e.username === myName;
            const bg = isMe ? "rgba(251,191,36,0.22)" : "rgba(255,255,255,0.06)";
            const nameTxt = isOnline ? e.username : `(${e.mode})`;
            const metaTxt = isOnline
              ? `${e.cash} ${rtl ? "ج.م" : "EGP"} • ${rtl ? "يوم" : "Day"} ${e.day} • 🔥×${e.combo}`
              : `${e.cash} ${rtl ? "ج.م" : "EGP"} • ${e.bowls} 🥣`;
            return `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-radius:8px;background:${bg};font-size:12px;${isMe ? "border:1px solid #fbbf24;" : ""}">
              <span><strong>${medal}</strong> ${nameTxt}${isMe ? (rtl ? " (أنت)" : " (You)") : ""}</span>
              <strong>${metaTxt}</strong>
            </div>`;
          })
          .join("");
      };

      if (cloudAccounts && typeof cloudAccounts.fetchGlobalLeaderboard === "function") {
        lbEl.innerHTML = `<small style="opacity:0.75;">⏳ ${rtl ? "جاري تحميل لوحة الشرف الأونلاين..." : "Loading online leaderboard..."}</small>`;
        cloudAccounts
          .fetchGlobalLeaderboard(10)
          .then((onlineTop) => {
            if (onlineTop && onlineTop.length > 0) {
              renderLbRows(onlineTop, true);
            } else {
              renderLbRows(expansion.getTopLeaderboard(5), false);
            }
          })
          .catch(() => renderLbRows(expansion.getTopLeaderboard(5), false));
      } else {
        renderLbRows(expansion.getTopLeaderboard(5), false);
      }
    }
  }

  if (copyChallengeLinkBtn) {
    copyChallengeLinkBtn.addEventListener("click", async () => {
      const rtl = I18n.isRTL();
      const myName =
        (cloudAccounts && cloudAccounts.user && cloudAccounts.user.username) ||
        features.cartName ||
        (rtl ? "أسطى كشري" : "Osta");
      const target = Math.max(100, Math.round(Math.max(game.bestCash || 0, game.totalCash || 0, game.dayCash || 0)));
      const url = `${window.location.origin}${window.location.pathname}?challenge=${encodeURIComponent(myName)}&target=${target}`;
      try {
        await navigator.clipboard.writeText(url);
        copyChallengeLinkBtn.textContent = rtl ? "✅ تم نسخ رابط التحدي!" : "✅ Challenge Link Copied!";
        setTimeout(() => {
          copyChallengeLinkBtn.textContent = rtl ? "⚔️ تحدّي صديقك (نسخ الرابط)" : "⚔️ Challenge Friend (Copy Link)";
        }, 2500);
      } catch (_) {
        window.prompt(rtl ? "انسخ رابط التحدي وابعته لصاحبك:" : "Copy challenge link:", url);
      }
    });
  }

  if (expansionHubBtn && expansionOverlay) {
    expansionHubBtn.addEventListener("click", () => {
      renderExpansionHub();
      showOverlay(expansionOverlay);
    });
  }
  if (expansionCloseBtn && expansionOverlay) {
    expansionCloseBtn.addEventListener("click", () => {
      showOverlay(game.state === STATE.PLAYING ? null : startOverlay);
    });
  }
  if (menuPriceSlider) {
    menuPriceSlider.addEventListener("input", () => {
      const val = parseFloat(menuPriceSlider.value) || 1.0;
      expansion.menuPriceMult = val;
      if (menuPriceVal) menuPriceVal.textContent = `${val.toFixed(2)}×`;
    });
  }

  // --- Quick Bottom Action Buttons (Bowl Size, Takeaway, Mint Tea, Happy Hour) ---
  const bowlSizeBtn = document.getElementById("bowlSizeBtn");
  const takeawayBtn = document.getElementById("takeawayBtn");
  const mintTeaBtn = document.getElementById("mintTeaBtn");
  const happyHourBtn = document.getElementById("happyHourBtn");

  const mobQuickBar = document.getElementById("mobileQuickBar");
  const mobSizeBtn = document.getElementById("mobSizeBtn");
  const mobTakeawayBtn = document.getElementById("mobTakeawayBtn");
  const mobTeaBtn = document.getElementById("mobTeaBtn");
  const mobHappyBtn = document.getElementById("mobHappyBtn");
  const mobLegendaryBtn = document.getElementById("mobLegendaryBtn");
  const mobSabotageBtn = document.getElementById("mobSabotageBtn");

  if (mobSizeBtn && bowlSizeBtn) mobSizeBtn.addEventListener("click", () => bowlSizeBtn.click());
  if (mobTakeawayBtn && takeawayBtn) mobTakeawayBtn.addEventListener("click", () => takeawayBtn.click());
  if (mobTeaBtn && mintTeaBtn) mobTeaBtn.addEventListener("click", () => mintTeaBtn.click());
  if (mobHappyBtn && happyHourBtn) mobHappyBtn.addEventListener("click", () => happyHourBtn.click());
  if (mobLegendaryBtn && legendaryHitBtn) mobLegendaryBtn.addEventListener("click", () => legendaryHitBtn.click());
  if (mobSabotageBtn && sabotageBtn) mobSabotageBtn.addEventListener("click", () => sabotageBtn.click());

  if (bowlSizeBtn) {
    bowlSizeBtn.addEventListener("click", () => {
      if (game.state !== STATE.PLAYING) return;
      const sz = counter.toggleActiveBowlSize();
      if (sz) {
        soundFX.playClick();
        const rtl = I18n.isRTL();
        const label = sz === "jumbo" ? (rtl ? "كبير" : "Large") : sz === "small" ? (rtl ? "صغير" : "Small") : (rtl ? "وسط" : "Med");
        bowlSizeBtn.textContent = rtl ? `📏 حجم: ${label} (Z)` : `📏 Size: ${label} (Z)`;
        if (mobSizeBtn) mobSizeBtn.textContent = `📏 ${label}`;
      }
    });
  }
  if (takeawayBtn) {
    takeawayBtn.addEventListener("click", () => {
      if (game.state !== STATE.PLAYING) return;
      const tw = counter.toggleActiveTakeaway();
      if (tw !== null) {
        soundFX.playClick();
        takeawayBtn.classList.toggle("active", tw);
        if (mobTakeawayBtn) mobTakeawayBtn.classList.toggle("active", tw);
      }
    });
  }
  if (mintTeaBtn) {
    mintTeaBtn.addEventListener("click", () => {
      if (game.state !== STATE.PLAYING || expansion.teaCooldown > 0) return;
      let target = null;
      let lowest = Infinity;
      for (const c of customers.slots) {
        if (c && c.mood === "waiting" && c.patience < lowest) {
          lowest = c.patience;
          target = c;
        }
      }
      if (!target) return;
      target.patience = Math.min(target.maxPatience, target.patience + 10);
      expansion.teaCooldown = 12;
      soundFX.playCash();
      particles.addReaction(target.x, target.y - 110, I18n.isRTL() ? "🍵 شاي بالنعناع! (+10ث)" : "🍵 Mint Tea! (+10s)", "#38d399", 1.0);
    });
  }
  if (happyHourBtn) {
    happyHourBtn.addEventListener("click", () => {
      if (game.state !== STATE.PLAYING || expansion.happyHourCooldown > 0) return;
      expansion.happyHourTimer = 25;
      expansion.happyHourCooldown = 45;
      soundFX.playUpgrade();
      particles.addReaction(512, 140, I18n.isRTL() ? "🏷️ ساعة السعادة (-20% سعر، زحمة +45%)!" : "🏷️ Happy Hour (-20% price, +45% traffic)!", "#ffca3a", 1.15);
    });
  }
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
      game.daySpent = (game.daySpent || 0) + cCost;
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
  const bgMusic = new Audio("music.mp3");
  bgMusic.loop = true;
  bgMusic.volume = 0.55;
  if (radioBtn) {
    radioBtn.addEventListener("click", () => {
      soundFX.cycleRadio();
      syncRadioLabel();
      if (soundFX.radioMode === "einSehreya") {
        bgMusic.play().catch(() => {});
      } else {
        bgMusic.pause();
      }
    });
  }
  if (themesBtn) {
    themesBtn.addEventListener("click", () => {
      renderFeaturesDrawer();
      showOverlay(featuresOverlay);
    });
  }
  const dayReportBtn = document.getElementById("dayReportBtn");
  const dayReportBox = document.getElementById("dayReportBox");
  if (dayReportBtn && dayReportBox) {
    dayReportBtn.addEventListener("click", () => {
      dayReportBox.hidden = !dayReportBox.hidden;
      if (!dayReportBox.hidden) {
        const spent = Math.max(0, Math.round(game.daySpent || 0));
        const upSpent = Math.max(0, Math.round(game.daySpentUpgrades || 0));
        const supSpent = Math.max(0, Math.round(game.daySpentSupply || 0));
        const othSpent = Math.max(0, spent - upSpent - supSpent);
        const branchInc = game.lastBranchIncome || 0;
        const ordersEarned = Math.max(0, game.dayCash - branchInc);
        const net = game.dayCash - spent;
        const rtl = I18n.isRTL();
        const spentDetails = spent > 0
          ? (rtl
              ? ` <small style="color:#5b3a22;">(تطويرات: ${upSpent} • بضاعة: ${supSpent} • أخرى: ${othSpent})</small>`
              : ` <small style="color:#5b3a22;">(Upgrades: ${upSpent} • Stock: ${supSpent} • Other: ${othSpent})</small>`)
          : "";
        dayReportBox.innerHTML = rtl
          ? `
          <div>🥣 <strong>عدد الطلبات:</strong> ${game.dayBowls} طلب</div>
          <div>💰 <strong>مكسب الطلبات:</strong> <span style="color:#047857;font-weight:900;">+${ordersEarned} ج.م</span></div>
          <div>🏢 <strong>أرباح الفروع الأخرى:</strong> <span style="color:#0284c7;font-weight:900;">+${branchInc} ج.م</span></div>
          <div>💸 <strong>المصروفات:</strong> <span style="color:#b91c1c;font-weight:900;">-${spent} ج.م</span>${spentDetails}</div>
          <div>📈 <strong>صافي الربح:</strong> <strong style="color:${net >= 0 ? "#047857" : "#b91c1c"};">${net >= 0 ? "+" : ""}${net} ج.م</strong></div>
          <div>👛 <strong>المحفظة الحالية:</strong> ${game.wallet} ج.م</div>
        `
          : `
          <div>🥣 <strong>Bowls Served:</strong> ${game.dayBowls}</div>
          <div>💰 <strong>Orders Earned:</strong> <span style="color:#047857;font-weight:900;">+${ordersEarned} EGP</span></div>
          <div>🏢 <strong>Other Branches:</strong> <span style="color:#0284c7;font-weight:900;">+${branchInc} EGP</span></div>
          <div>💸 <strong>Spent:</strong> <span style="color:#b91c1c;font-weight:900;">-${spent} EGP</span>${spentDetails}</div>
          <div>📈 <strong>Net Profit:</strong> <strong style="color:${net >= 0 ? "#047857" : "#b91c1c"};">${net >= 0 ? "+" : ""}${net} EGP</strong></div>
          <div>👛 <strong>Current Wallet:</strong> ${game.wallet} EGP</div>
        `;
      }
    });
  }
  function closeModalToCurrentState() {
    if (game.state === STATE.MENU) showOverlay(startOverlay);
    else if (game.state === STATE.DAY_COMPLETE) showOverlay(dayCompleteOverlay);
    else if (game.state === STATE.SHOP) showOverlay(shopOverlay);
    else if (game.state === STATE.PAUSED) showOverlay(pauseOverlay);
    else if (game.state === STATE.GAME_OVER) showOverlay(gameOverOverlay);
    else showOverlay(null);
  }

  if (featuresCloseBtn) {
    featuresCloseBtn.addEventListener("click", closeModalToCurrentState);
  }
  const achievementsBtn = document.getElementById("achievementsBtn");
  const achievementsOverlay = document.getElementById("achievementsOverlay");
  const achievementsCloseBtn = document.getElementById("achievementsCloseBtn");
  if (achievementsBtn && achievementsOverlay) {
    achievementsBtn.addEventListener("click", () => {
      renderFeaturesDrawer();
      showOverlay(achievementsOverlay);
    });
  }
  if (achievementsCloseBtn) {
    achievementsCloseBtn.addEventListener("click", closeModalToCurrentState);
  }

  // --- Cloud Account, Friend ID & Cloud Save UI ---
  const accountBtn = document.getElementById("accountBtn");
  const accountOverlay = document.getElementById("accountOverlay");
  const accountCloseBtn = document.getElementById("accountCloseBtn");
  const accountStatusLine = document.getElementById("accountStatusLine");
  const accountAuthBox = document.getElementById("accountAuthBox");
  const accountProfileBox = document.getElementById("accountProfileBox");
  const accUsernameInput = document.getElementById("accUsernameInput");
  const accPasswordInput = document.getElementById("accPasswordInput");
  const accLoginBtn = document.getElementById("accLoginBtn");
  const accRegisterBtn = document.getElementById("accRegisterBtn");
  const accDisplayUsername = document.getElementById("accDisplayUsername");
  const accFriendIdText = document.getElementById("accFriendIdText");
  const accCopyIdBtn = document.getElementById("accCopyIdBtn");
  const accCloudSaveBtn = document.getElementById("accCloudSaveBtn");
  const accCloudLoadBtn = document.getElementById("accCloudLoadBtn");
  const accAddFriendInput = document.getElementById("accAddFriendInput");
  const accAddFriendBtn = document.getElementById("accAddFriendBtn");
  const accFriendsList = document.getElementById("accFriendsList");
  const accLogoutBtn = document.getElementById("accLogoutBtn");

  function setAccountStatus(msg, isErr = false) {
    if (!accountStatusLine) return;
    accountStatusLine.textContent = msg;
    accountStatusLine.style.color = isErr ? "#b91c1c" : "#047857";
  }

  function renderAccountModal() {
    if (!cloudAccounts) return;
    const u = cloudAccounts.user;
    const cloudLive = cloudAccounts.isCloudConfigured();
    const rtl = I18n.isRTL();
    if (accountBtn) {
      accountBtn.textContent = u ? `👤 ${u.username}` : (rtl ? "👤 حسابي" : "👤 Account");
    }
    if (accountAuthBox) accountAuthBox.hidden = Boolean(u);
    if (accountProfileBox) accountProfileBox.hidden = !Boolean(u);
    if (!u) {
      setAccountStatus(
        cloudLive
          ? (rtl ? "☁️ السحابة متصلة — سجل دخول أو اعمل حساب جديد" : "☁️ Cloud connected — Log in or Sign up")
          : (rtl ? "📱 وضع الحساب المحلي (أضف مفاتيح Supabase في config.js للمزامنة بين الأجهزة)" : "📱 Local account mode (configure Supabase in config.js for cross-device sync)"),
        false
      );
      return;
    }
    if (accDisplayUsername) accDisplayUsername.textContent = `👤 ${u.username}`;
    if (accFriendIdText) accFriendIdText.textContent = u.friendId;
    const accLinkEmailInputEl = document.getElementById("accLinkEmailInput");
    if (accLinkEmailInputEl) accLinkEmailInputEl.value = u.email || "";
    setAccountStatus(
      cloudLive
        ? (rtl ? `☁️ متصل بالسحابة (${u.friendId})` : `☁️ Cloud connected (${u.friendId})`)
        : (rtl ? `✅ مسجل (${u.friendId}) — الحفظ جاهز` : `✅ Logged in (${u.friendId}) — Save ready`),
      false
    );
    if (accFriendsList) {
      const friends = Array.isArray(u.friends) ? u.friends : [];
      accFriendsList.innerHTML = friends.length === 0
        ? `<div style="font-size:0.78rem;color:#5b3a22;text-align:center;">${rtl ? "لا يوجد أصدقاء مضافون بعد." : "No friends added yet."}</div>`
        : friends.map((f) => {
            const st = f.status || "accepted";
            if (st === "pending_in") {
              return `
                <div class="supply-card needs-restock">
                  <div class="supply-card-info">
                    <strong>📩 ${rtl ? `طلب صداقة من: ${f.username}` : `Friend request from: ${f.username}`}</strong>
                    <span style="direction:ltr;">ID: ${f.friendId}</span>
                  </div>
                  <div style="display:flex;gap:4px;">
                    <button type="button" class="buy-btn supply-order-btn" data-accept-friend="${f.friendId}">${rtl ? "✅ قبول" : "✅ Accept"}</button>
                    <button type="button" class="danger-btn supply-order-btn" data-decline-friend="${f.friendId}">❌</button>
                  </div>
                </div>
              `;
            }
            if (st === "pending_out") {
              return `
                <div class="supply-card">
                  <div class="supply-card-info">
                    <strong>⏳ ${f.username}</strong>
                    <span>${rtl ? `في انتظار موافقته (${f.friendId})` : `Pending approval (${f.friendId})`}</span>
                  </div>
                </div>
              `;
            }
            return `
              <div class="supply-card status-ok">
                <div class="supply-card-info">
                  <strong>🤝 ${f.username}</strong>
                  <span style="direction:ltr;">ID: ${f.friendId}</span>
                </div>
                <button type="button" class="ui-btn" data-invite-friend="${f.friendId}">${rtl ? "🎮 تعاوني" : "🎮 Co-op"}</button>
              </div>
            `;
          }).join("");
      accFriendsList.querySelectorAll("[data-accept-friend]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await cloudAccounts.respondFriendRequest(btn.getAttribute("data-accept-friend"), true);
          soundFX.playUpgrade();
          renderAccountModal();
        });
      });
      accFriendsList.querySelectorAll("[data-decline-friend]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await cloudAccounts.respondFriendRequest(btn.getAttribute("data-decline-friend"), false);
          renderAccountModal();
        });
      });
      accFriendsList.querySelectorAll("[data-invite-friend]").forEach((btn) => {
        btn.addEventListener("click", () => {
          openCoopModal("hub");
        });
      });
    }
  }

  const startAccountBtn = document.getElementById("startAccountBtn");
  const pauseAccountBtn = document.getElementById("pauseAccountBtn");
  function openAccountModal() {
    if (!accountOverlay) return;
    renderAccountModal();
    showOverlay(accountOverlay);
    if (cloudAccounts && cloudAccounts.user) {
      cloudAccounts.refreshFriends().then(() => renderAccountModal()).catch(() => {});
    }
  }
  if (accountBtn && accountOverlay) {
    accountBtn.addEventListener("click", openAccountModal);
  }
  if (startAccountBtn && accountOverlay) {
    startAccountBtn.addEventListener("click", openAccountModal);
  }
  if (pauseAccountBtn && accountOverlay) {
    pauseAccountBtn.addEventListener("click", openAccountModal);
  }
  if (accountCloseBtn) {
    accountCloseBtn.addEventListener("click", closeModalToCurrentState);
  }
  if (accRegisterBtn) {
    accRegisterBtn.addEventListener("click", async () => {
      if (!cloudAccounts) return;
      try {
        const accEmailInput = document.getElementById("accEmailInput");
        const accOtpInput = document.getElementById("accOtpInput");
        await cloudAccounts.register(
          accUsernameInput ? accUsernameInput.value : "",
          accPasswordInput ? accPasswordInput.value : "",
          buildSavePayload(),
          accEmailInput ? accEmailInput.value : "",
          accOtpInput ? accOtpInput.value : ""
        );
        soundFX.playUpgrade();
        renderAccountModal();
      } catch (err) {
        setAccountStatus(`❌ ${err.message}`, true);
      }
    });
  }
  if (accLoginBtn) {
    accLoginBtn.addEventListener("click", async () => {
      if (!cloudAccounts) return;
      try {
        const accEmailInput = document.getElementById("accEmailInput");
        const res = await cloudAccounts.login(
          accUsernameInput ? accUsernameInput.value : "",
          accPasswordInput ? accPasswordInput.value : "",
          accEmailInput ? accEmailInput.value : ""
        );
        if (res && res.saveData && Object.keys(res.saveData).length > 0) {
          applySavePayload(res.saveData);
          saveProgress();
          updateSummaryChip();
          renderSidePanel();
          syncRankBadge();
          syncXpPill();
          syncChestBtn();
        }
        soundFX.playUpgrade();
        renderAccountModal();
      } catch (err) {
        setAccountStatus(`❌ ${err.message}`, true);
      }
    });
  }
  if (accCopyIdBtn) {
    accCopyIdBtn.addEventListener("click", () => {
      const id = cloudAccounts && cloudAccounts.user ? cloudAccounts.user.friendId : "";
      if (!id) return;
      navigator.clipboard?.writeText(id).catch(() => {});
      setAccountStatus(I18n.isRTL() ? `📋 تم نسخ الـ ID: ${id}` : `📋 Copied ID: ${id}`, false);
    });
  }
  if (accCloudSaveBtn) {
    accCloudSaveBtn.addEventListener("click", async () => {
      if (!cloudAccounts || !cloudAccounts.user) return;
      try {
        await cloudAccounts.saveToCloud(buildSavePayload(), true);
        soundFX.playUpgrade();
        setAccountStatus(I18n.isRTL() ? "☁️ تم حفظ تقدمك على السحابة بنجاح!" : "☁️ Progress saved to cloud!", false);
      } catch (err) {
        setAccountStatus(I18n.isRTL() ? `❌ فشل الحفظ: ${err.message}` : `❌ Save failed: ${err.message}`, true);
      }
    });
  }
  if (accCloudLoadBtn) {
    accCloudLoadBtn.addEventListener("click", async () => {
      if (!cloudAccounts || !cloudAccounts.user) return;
      try {
        const data = await cloudAccounts.loadFromCloud();
        if (!data || Object.keys(data).length === 0) {
          setAccountStatus(I18n.isRTL() ? "ℹ️ لا يوجد حفظ سحابي أحدث حالياً." : "ℹ️ No newer cloud save found.", false);
          return;
        }
        applySavePayload(data);
        saveProgress();
        updateSummaryChip();
        renderSidePanel();
        syncRankBadge();
        syncXpPill();
        syncChestBtn();
        soundFX.playUpgrade();
        setAccountStatus(I18n.isRTL() ? "📥 تم استرجاع تقدمك من السحابة!" : "📥 Progress loaded from cloud!", false);
      } catch (err) {
        setAccountStatus(I18n.isRTL() ? `❌ فشل الاسترجاع: ${err.message}` : `❌ Load failed: ${err.message}`, true);
      }
    });
  }
  if (accAddFriendBtn) {
    accAddFriendBtn.addEventListener("click", async () => {
      if (!cloudAccounts) return;
      try {
        await cloudAccounts.addFriendById(accAddFriendInput ? accAddFriendInput.value : "");
        if (accAddFriendInput) accAddFriendInput.value = "";
        soundFX.playUpgrade();
        renderAccountModal();
      } catch (err) {
        setAccountStatus(`❌ ${err.message}`, true);
      }
    });
  }
  const accLinkEmailBtn = document.getElementById("accLinkEmailBtn");
  const accLinkEmailInput = document.getElementById("accLinkEmailInput");
  if (accLinkEmailBtn) {
    accLinkEmailBtn.addEventListener("click", async () => {
      if (!cloudAccounts) return;
      try {
        const em = await cloudAccounts.linkEmail(accLinkEmailInput ? accLinkEmailInput.value : "", buildSavePayload());
        soundFX.playUpgrade();
        setAccountStatus(I18n.isRTL() ? `📧 تم ربط الإيميل بنجاح: ${em}` : `📧 Email linked: ${em}`, false);
      } catch (err) {
        setAccountStatus(`❌ ${err.message}`, true);
      }
    });
  }
  if (accLogoutBtn) {
    accLogoutBtn.addEventListener("click", () => {
      if (!cloudAccounts) return;
      cloudAccounts.logout();
      renderAccountModal();
    });
  }
  const accForgotToggleBtn = document.getElementById("accForgotToggleBtn");
  const accResetBox = document.getElementById("accResetBox");
  const accResetUsernameInput = document.getElementById("accResetUsernameInput");
  const accResetFriendIdInput = document.getElementById("accResetFriendIdInput");
  const accResetNewPassInput = document.getElementById("accResetNewPassInput");
  const accResetSubmitBtn = document.getElementById("accResetSubmitBtn");
  const accResetCancelBtn = document.getElementById("accResetCancelBtn");
  if (accResetBox) accResetBox.style.display = "none";
  if (accForgotToggleBtn && accResetBox) {
    accForgotToggleBtn.addEventListener("click", () => {
      const show = accResetBox.hidden;
      accResetBox.hidden = !show;
      accResetBox.style.display = show ? "flex" : "none";
    });
  }
  if (accResetCancelBtn && accResetBox) {
    accResetCancelBtn.addEventListener("click", () => {
      accResetBox.hidden = true;
      accResetBox.style.display = "none";
    });
  }
  const accSendOtpBtn = document.getElementById("accSendOtpBtn");
  if (accSendOtpBtn) {
    accSendOtpBtn.addEventListener("click", async () => {
      if (!cloudAccounts) return;
      const accEmailInput = document.getElementById("accEmailInput");
      try {
        setAccountStatus(I18n.isRTL() ? "⏳ جاري إرسال كود التأكيد للإيميل..." : "⏳ Sending verification code to email...", false);
        await cloudAccounts.sendEmailOtp(accEmailInput ? accEmailInput.value : "");
        setAccountStatus(I18n.isRTL() ? "📧 تم إرسال كود التأكيد لإيميلك! اكتبه واضغط حساب جديد." : "📧 Verification code sent! Enter it and click Sign Up.", false);
      } catch (err) {
        setAccountStatus(`❌ ${err.message}`, true);
      }
    });
  }
  const accResetSendOtpBtn = document.getElementById("accResetSendOtpBtn");
  if (accResetSendOtpBtn) {
    accResetSendOtpBtn.addEventListener("click", async () => {
      if (!cloudAccounts) return;
      try {
        setAccountStatus(I18n.isRTL() ? "⏳ جاري إرسال كود الاسترجاع للإيميل..." : "⏳ Sending recovery code to email...", false);
        await cloudAccounts.sendEmailOtp(accResetFriendIdInput ? accResetFriendIdInput.value : "");
        setAccountStatus(I18n.isRTL() ? "📧 تم إرسال كود الاسترجاع لإيميلك! اكتبه لتغيير الباسورد." : "📧 Recovery code sent! Enter it to reset your password.", false);
      } catch (err) {
        setAccountStatus(`❌ ${err.message}`, true);
      }
    });
  }
  if (accResetSubmitBtn) {
    accResetSubmitBtn.addEventListener("click", async () => {
      if (!cloudAccounts) return;
      const accResetOtpInput = document.getElementById("accResetOtpInput");
      try {
        await cloudAccounts.resetPassword(
          accResetFriendIdInput ? accResetFriendIdInput.value : "",
          accResetOtpInput ? accResetOtpInput.value : "",
          accResetNewPassInput ? accResetNewPassInput.value : ""
        );
        soundFX.playUpgrade();
        if (accResetBox) {
          accResetBox.hidden = true;
          accResetBox.style.display = "none";
        }
        const accEmailInput = document.getElementById("accEmailInput");
        if (accEmailInput && accResetFriendIdInput) accEmailInput.value = accResetFriendIdInput.value;
        if (accPasswordInput) accPasswordInput.value = "";
        setAccountStatus(I18n.isRTL() ? "✅ تم تغيير كلمة السر بنجاح! سجل دخولك الآن." : "✅ Password updated! You can log in now.", false);
      } catch (err) {
        setAccountStatus(`❌ ${err.message}`, true);
      }
    });
  }
  const accGoogleLoginBtn = document.getElementById("accGoogleLoginBtn");
  if (accGoogleLoginBtn) {
    accGoogleLoginBtn.addEventListener("click", () => {
      if (!cloudAccounts) return;
      try {
        cloudAccounts.loginWithGoogle();
      } catch (err) {
        setAccountStatus(`❌ ${err.message}`, true);
      }
    });
  }
  renderAccountModal();
  if (cloudAccounts) {
    cloudAccounts.handleGoogleCallback(buildSavePayload()).then((res) => {
      if (res && res.user) {
        if (res.saveData && Object.keys(res.saveData).length > 0) {
          applySavePayload(res.saveData);
          updateSummaryChip();
          renderSidePanel();
          syncRankBadge();
          syncXpPill();
          syncChestBtn();
        }
        renderAccountModal();
        if (accountOverlay) showOverlay(accountOverlay);
      }
    }).catch((err) => {
      if (accountOverlay) {
        renderAccountModal();
        setAccountStatus(`❌ ${err && err.message ? err.message : (I18n.isRTL() ? "فشل تسجيل الدخول بجوجل" : "Google sign-in failed")}`, true);
        showOverlay(accountOverlay);
      }
    });
  }
  if (cloudAccounts && cloudAccounts.user) {
    const flushCloudSave = () => {
      if (cloudAccounts && cloudAccounts.user && (!coop || coop.role !== "guest")) {
        cloudAccounts.saveToCloud(buildSavePayload(), true).catch(() => {});
      }
    };
    window.addEventListener("pagehide", flushCloudSave);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushCloudSave();
    });
    setInterval(() => {
      if (game.state === STATE.PLAYING) {
        saveProgress();
      }
    }, 15000);
    window.addEventListener("osta:cloudSaved", () => {
      const chip = document.getElementById("saveStatusChip");
      if (chip) {
        chip.textContent = I18n.isRTL() ? "☁️ محفوظ سحابياً ✓" : "☁️ Cloud Saved ✓";
      }
    });
    cloudAccounts.loadFromCloud().then((data) => {
      if (data && Object.keys(data).length > 0) {
        applySavePayload(data);
        updateSummaryChip();
        renderSidePanel();
        syncRankBadge();
        syncXpPill();
        syncChestBtn();
        renderCartsUI();
        renderAccountModal();
        syncRadioLabel();
      }
    }).catch(() => {});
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

    if (expansion.challengeType !== "endless") {
      game.dayTimeLeft -= dt;
    }
    const totalDur = game.rushMode
      ? ((CONFIG.RUSH_MODE && CONFIG.RUSH_MODE.DURATION) || 180)
      : CONFIG.DAY_DURATION;
    const shiftProgress =
      expansion.challengeType === "endless"
        ? Math.min(0.95, (game.dayBowls || 0) * 0.025)
        : Math.max(0, Math.min(1, 1 - game.dayTimeLeft / Math.max(1, totalDur)));

    counter.update(dt, soundFX, particles);
    if (counter.dirtyBowls > 0) {
      if ((game.upgrades.aiRoboChef || 0) > 0 || (game.upgrades.quantumKitchen || 0) > 0) {
        if (counter.cleanBowls <= 2) counter.washDirtyBowl(soundFX, particles, true);
      } else if ((counter.dishwasherLevel || 0) > 0) {
        game._dishWashTimer = (game._dishWashTimer || 0) - dt;
        if (game._dishWashTimer <= 0) {
          game._dishWashTimer = counter.dishwasherLevel >= 2 ? 1.2 : 3.2;
          const res = counter.washDirtyBowl(soundFX, particles, true);
          if (res === "completed") {
            superFx.addXP(5, game, particles, soundFX, view.isPortrait);
            syncXpPill();
          }
        }
      }
    }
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
    window.KosharyShop._currentDay = game.day;
    if (game.state === STATE.PLAYING) {
      if (vipAdDeal.visible) {
        vipAdDeal.hideTimer -= dt;
        if (vipAdDeal.hideTimer <= 0) {
          vipAdDeal.visible = false;
          vipAdDeal.cooldown = 60;
          syncVipAdOfferBtn();
        }
      } else {
        vipAdDeal.cooldown -= dt;
        if (vipAdDeal.cooldown <= 0) {
          vipAdDeal.visible = true;
          vipAdDeal.hideTimer = 28;
          syncVipAdOfferBtn();
        }
      }
    } else if (vipAdDeal.visible) {
      vipAdDeal.visible = false;
      syncVipAdOfferBtn();
    }
    expansion.update(dt, game, customers, counter, particles, soundFX, I18n.isRTL());
    superFx.update(dt, game, customers, counter, expansion, I18n.isRTL(), soundFX, particles);

    // Throttle DOM HUD updates to ~5 Hz instead of 60 FPS to prevent browser/mobile lag
    if (supplyUiTimer + dt >= 0.2) {
      syncQuickChangeBtn();
      const appWidget = document.getElementById("mobileAppWidget");
      if (appWidget) {
        const hasApp = (game.upgrades.foodApp || 0) > 0 || (game.upgrades.deliveryRider || 0) > 0;
        const shouldHide = !hasApp || game.state !== "playing";
        if (appWidget.hidden !== shouldHide) appWidget.hidden = shouldHide;
        if (!shouldHide) {
          const statusEl = document.getElementById("mobileAppStatus");
          const bodyEl = document.getElementById("mobileAppBody");
          const r = helpers.riderOrder;
          const rtl = I18n.isRTL();
          let nextStatus = rtl ? "متاح" : "Online";
          let nextBusy = false;
          let nextBody = rtl ? "في انتظار أوردرات جديدة..." : "Waiting for new orders...";
          if (r && r.mood === "waiting") {
            nextStatus = rtl ? "🛵 أوردر جديد" : "🛵 New Order";
            nextBusy = true;
            const items = r.order.slice(0, 4).join(rtl ? "، " : ", ") + (r.order.length > 4 ? "..." : "");
            nextBody = rtl
              ? `أوردر #${r.orderNum} (${Math.ceil(r.timer)}ث): ${items}`
              : `Order #${r.orderNum} (${Math.ceil(r.timer)}s): ${items}`;
          } else if (r && r.mood === "done") {
            nextStatus = rtl ? "✅ تم التسليم" : "✅ Delivered";
            nextBody = rtl ? `المندوب استلم أوردر #${r.orderNum}!` : `Rider picked up Order #${r.orderNum}!`;
          }
          if (statusEl) {
            if (statusEl.textContent !== nextStatus) statusEl.textContent = nextStatus;
            statusEl.classList.toggle("busy", nextBusy);
          }
          if (bodyEl && bodyEl.textContent !== nextBody) {
            bodyEl.textContent = nextBody;
          }
        }
      }
      const liveBox = document.getElementById("ostaLiveBox");
      if (liveBox) {
        const hideLive = !superFx.liveEnabled || game.state !== STATE.PLAYING;
        if (liveBox.hidden !== hideLive) liveBox.hidden = hideLive;
        if (!hideLive) {
          const lh = document.getElementById("ostaLiveHead");
          const lc = document.getElementById("ostaLiveComment");
          const lch = document.getElementById("ostaLiveChallenge");
          const headTxt = `🔴 LIVE • 👁️ ${superFx.viewers.toLocaleString()}`;
          if (lh && lh.textContent !== headTxt) lh.textContent = headTxt;
          const commTxt = superFx.comments[0]
            ? superFx.comments[0].text
            : (I18n.isRTL() ? "أهلاً بكم في بث أسطى كشري!" : "Welcome to Osta Koshary Live!");
          if (lc && lc.textContent !== commTxt) lc.textContent = commTxt;
          if (lch) {
            if (superFx.liveChallenge) {
              lch.hidden = false;
              const chTxt = `${superFx.liveChallenge.text} (${superFx.liveChallenge.progress}/${superFx.liveChallenge.target})`;
              if (lch.textContent !== chTxt) lch.textContent = chTxt;
            } else if (!lch.hidden) {
              lch.hidden = true;
            }
          }
        }
      }
      if (sabotageBtn) {
        const hideSab = !superFx.versus.active || game.state !== STATE.PLAYING;
        if (sabotageBtn.hidden !== hideSab) sabotageBtn.hidden = hideSab;
        if (!hideSab) {
          const sTxt = I18n.isRTL()
            ? `💣 مقلب (${superFx.versus.sabotageCharge}/5)`
            : `💣 Prank (${superFx.versus.sabotageCharge}/5)`;
          if (sabotageBtn.textContent !== sTxt) sabotageBtn.textContent = sTxt;
          sabotageBtn.disabled = superFx.versus.sabotageCharge < 5;
        }
      }
      if (mobQuickBar) {
        const hideMob = game.state !== STATE.PLAYING;
        if (mobQuickBar.hidden !== hideMob) mobQuickBar.hidden = hideMob;
      }
      if (mobSabotageBtn) {
        const hideMobSab = !superFx.versus.active || game.state !== STATE.PLAYING;
        if (mobSabotageBtn.hidden !== hideMobSab) mobSabotageBtn.hidden = hideMobSab;
        if (!hideMobSab) {
          const msTxt = `💣 ${superFx.versus.sabotageCharge}/5`;
          if (mobSabotageBtn.textContent !== msTxt) mobSabotageBtn.textContent = msTxt;
          mobSabotageBtn.disabled = superFx.versus.sabotageCharge < 5;
        }
      }
    }
    helpers.update(
      dt,
      game.day,
      game.upgrades,
      counter,
      customers,
      soundFX,
      particles,
      (slotIdx, custIdx) =>
        custIdx === -1 ? attemptServeDelivery(slotIdx) : attemptServe(slotIdx, custIdx),
      { isChallenge: expansion.isChallengeActive(game) }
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
        eventPatienceMult: events.getPatienceDrainMultiplier(),
        spawnRateMult: expansion.getSpawnRateMultiplier(),
        blindMode: expansion.challengeType === "blind",
      }
    );

    if (game.feverTimer > 0) {
      game.feverTimer = Math.max(0, game.feverTimer - dt);
    }
    if (game.doubleCashTimer > 0) {
      game.doubleCashTimer = Math.max(0, game.doubleCashTimer - dt);
    }
    if (game.teaBoostTimer > 0) {
      game.teaBoostTimer = Math.max(0, game.teaBoostTimer - dt);
    }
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
    if (!view.scale || !Number.isFinite(view.scale) || view.scale <= 0) {
      resizeCanvas();
    }
    ctx.save();
    try {
      if (typeof ctx.setTransform === "function") {
        ctx.setTransform(view.dpr || 1, 0, 0, view.dpr || 1, 0, 0);
      }
      ctx.translate(view.offsetX || 0, view.offsetY || 0);
      ctx.scale(view.scale || 1, view.scale || 1);

      if (game.shakeTimer > 0) {
        ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
      }

      const bounds = { left: view.left, right: view.right, top: view.top, bottom: view.bottom };
      const safeDraw = (fn) => {
        ctx.save();
        try {
          fn();
        } catch (err) {
          console.error("Draw step error:", err);
        } finally {
          ctx.restore();
        }
      };

      safeDraw(() => drawEgyptianStreetBackdrop(bounds));
      const activeSlot = counter.getActiveSlot();
      const activeIngs = activeSlot && activeSlot.hasBowl ? activeSlot.ingredients : [];

      safeDraw(() => helpers.draw(ctx, game.upgrades, activeIngs, { isChallenge: expansion.isChallengeActive(game) }));
      safeDraw(() => expansion.draw(ctx, game, I18n.isRTL()));
      safeDraw(() => superFx.draw(ctx, game, view.isPortrait, counter.portraitCounterY, I18n.isRTL()));
      safeDraw(() => customers.draw(ctx, activeIngs));
      safeDraw(() => features.drawCameos(ctx));
      safeDraw(() => counter.draw(ctx, drag.active && drag.kind === "prep_bowl" ? drag.slotIndex : -1, bounds));
      safeDraw(() => features.drawWeather(ctx, bounds, game.bgTime));
      safeDraw(() => events.drawAtmosphere(ctx, bounds));
      safeDraw(() => particles.draw(ctx));

      if (drag.active && game.state === STATE.PLAYING) {
        safeDraw(() => {
          if (drag.kind === "empty_bowl") {
            counter.drawKosharyBowl(ctx, drag.x, drag.y, 40, []);
          } else if (drag.kind === "prep_bowl") {
            const s = counter.slots[drag.slotIndex];
            if (s && s.hasBowl) {
              counter.drawKosharyBowl(ctx, drag.x, drag.y, 44, s.ingredients, s.takeaway);
            } else {
              drag.active = false;
              drag.kind = null;
              drag.slotIndex = -1;
            }
          }
        });
      }

      if (game.state !== STATE.MENU) {
        safeDraw(() => drawTopHUD());
      }
    } finally {
      ctx.restore();
    }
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

    // 0. Restaurant Size Visual Evolution (Level 1: Shop, 2: 2-Floor, 3: Flagship Chain)
    const restLvl = up.restaurantSize || 0;
    if (restLvl >= 1) {
      ctx.save();
      const fw = view.isPortrait ? baseW - 36 : 640;
      const fx = (baseW - fw) / 2;
      const fh = restLvl >= 2 ? 175 : 115;
      const fy = skyBotY - fh;
      // Facade wall behind customers
      ctx.fillStyle = restLvl >= 3 ? "rgba(30, 27, 75, 0.55)" : restLvl === 2 ? "rgba(120, 53, 15, 0.48)" : "rgba(180, 83, 9, 0.36)";
      ctx.strokeStyle = restLvl >= 3 ? "#fbbf24" : outline;
      ctx.lineWidth = restLvl >= 3 ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(fx, fy, fw, fh, 10);
      ctx.fill();
      ctx.stroke();

      // 2nd Floor lit windows for Lv 2+
      if (restLvl >= 2) {
        const winCount = view.isPortrait ? 3 : 5;
        const gap = fw / (winCount + 1);
        for (let i = 1; i <= winCount; i++) {
          const wx = fx + gap * i - 22;
          const wy = fy + 18;
          ctx.fillStyle = restLvl >= 3 ? "#fef08a" : "#fde68a";
          ctx.strokeStyle = outline;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(wx, wy, 44, 34, 6);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Flagship Golden Marquee Sign
      const signW = restLvl >= 3 ? 250 : 190;
      const signX = baseW / 2 - signW / 2;
      const signY = fy - 12;
      ctx.fillStyle = restLvl >= 3 ? "#1e1b4b" : "#1a110d";
      ctx.strokeStyle = restLvl >= 3 ? "#fbbf24" : "#38d399";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(signX, signY, signW, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = restLvl >= 3 ? "#fde047" : "#ffffff";
      ctx.font = I18n.getFont(900, 12);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const rtl = I18n.isRTL();
      const label =
        restLvl >= 3
          ? (rtl ? "👑 سلسلة مطاعم أسطى كشري" : "👑 Osta Koshary Chain")
          : restLvl === 2
            ? (rtl ? "🏢 مطعم أسطى كشري (دورين)" : "🏢 2-Floor Restaurant")
            : (rtl ? "🏪 دكان أسطى كشري" : "🏪 Osta Koshary Shop");
      ctx.fillText(label, baseW / 2, signY + 12);
      ctx.restore();
    }

    // 1. Shop Air Conditioning (realistic split AC unit with louver, 22°C LED & cool mist)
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
      // Top intake grille lines
      ctx.strokeStyle = "rgba(100,116,139,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(acX + 8, acY + 5);
      ctx.lineTo(acX + acW - 8, acY + 5);
      ctx.stroke();
      // LED temp display
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(acX + acW - 24, acY + 8, 18, 9, 2);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.font = "800 7px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(up.shopAc >= 2 ? "18°C" : "22°C", acX + acW - 15, acY + 12.5);
      // Louver vent
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(acX + 7, acY + 19, acW - 14, 5);
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(acX + 9, acY + 21, acW - 18, 2);
      // Animated cool breeze waves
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

    // 2. Digital Queue Screen (sleek wall-mounted LED order & combo display)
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

    // 3. Best in Egypt Trophy (3D-shaded golden cup with handles, pedestal & glint)
    if ((up.goldenTrophy || 0) > 0) {
      const tx = view.isPortrait ? baseW - 34 : baseW - 44;
      const ty = yBase - 8;
      ctx.save();
      // Handles
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(tx - 9, ty - 14, 5, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx + 9, ty - 14, 5, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      // Cup body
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
      // Stem & marble pedestal
      ctx.fillStyle = "#eab308";
      ctx.fillRect(tx - 3, ty - 6, 6, 5);
      ctx.fillStyle = "#78350f";
      ctx.strokeRect(tx - 9, ty - 1, 18, 7);
      ctx.fillRect(tx - 9, ty - 1, 18, 7);
      // Glint star
      const glint = 0.5 + 0.5 * Math.sin(game.bgTime * 4);
      ctx.fillStyle = `rgba(255,255,255,${0.4 + glint * 0.6})`;
      ctx.beginPath();
      ctx.arc(tx - 4, ty - 17, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Own the Shop Deed Plaque (framed certificate with gold seal)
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
      // Deed lines & wax seal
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

    // 5. Smart POS terminal (countertop card reader with NFC, keypad & receipt)
    if ((up.smartPos || 0) > 0) {
      const px = view.isPortrait ? 22 : 30;
      const py = yBase - 8;
      ctx.save();
      // Receipt sticking out top
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.5;
      ctx.fillRect(px + 5, py - 24, 14, 10);
      ctx.strokeRect(px + 5, py - 24, 14, 10);
      // Terminal body
      ctx.fillStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px, py - 16, 24, 26, 4);
      ctx.fill();
      ctx.stroke();
      // Screen
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(px + 3, py - 13, 18, 10);
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "900 6.5px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("PAY", px + 12, py - 6);
      // Keypad dots
      ctx.fillStyle = "#94a3b8";
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.fillRect(px + 4 + c * 6, py + c * 0 + r * 4, 4, 2.5);
        }
      }
      ctx.restore();
    }

    // 6. Street Sidewalk Seating (cafe table & stools on widescreen)
    if ((up.streetSeating || 0) > 0 && !view.isPortrait) {
      const sx = baseW - 58;
      const sy = yBase + 6;
      ctx.save();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      // Table leg & round bistro top
      ctx.fillStyle = "#475569";
      ctx.fillRect(sx - 2, sy - 14, 4, 16);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.ellipse(sx, sy - 14, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Side stool
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.ellipse(sx - 22, sy - 6, 8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 7. Viral Ads / Maps Promo Badge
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

    // 8. Second Branch Brass Plaque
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

    // 9. Giant Neon Koshary Sign (solarSign)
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

    // 10. Self-Serve Drinks Cooler (illuminated glass-door beverage fridge)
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
      // Mini drink cans inside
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

    // 11. VIP Photo Corner (velvet rope & VIP star)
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

    // 12. Express Takeaway Packing (autoCashierServe stacked takeaway boxes)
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

    // 13. Infra-Red Heat Lamps (warm glowing overhead lamps)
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

    // 14. Cairo Street Speaker (musicSpeaker)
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

    // 15. Festive Street Fairy Lights (nightLights)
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

    // 16. Diamond King of Koshary Crown (diamondTrophy)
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

    // 17. Golden Koshary Emperor Palace (goldenEmperor)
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

    // 18. AI Robo-Chef & Hologram System (aiRoboChef)
    if ((up.aiRoboChef || 0) > 0) {
      const rx = view.isPortrait ? 16 : 128;
      const ry = view.isPortrait ? 196 : 148;
      const bob = Math.sin(game.bgTime * 4) * 2.5;
      const act = helpers.prepActionAnim || 0;
      const armSwing = act > 0 ? Math.sin(act * Math.PI * 3) * 8 : Math.sin(game.bgTime * 3) * 2;
      ctx.save();
      // Hologram label badge
      ctx.fillStyle = "rgba(8, 47, 73, 0.9)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(rx, ry, 86, 22, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      ctx.font = "900 8.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🤖 AI ROBO-CHEF", rx + 43, ry + 11);

      // Animated Robot Chef body below badge
      const cx = rx + 43;
      const cy = ry + 48 + bob;
      // Mechanical arms
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy + 4);
      ctx.lineTo(cx - 24, cy + 12 + armSwing);
      ctx.moveTo(cx + 14, cy + 4);
      ctx.lineTo(cx + 24, cy + 12 - armSwing);
      ctx.stroke();
      // Torso
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - 14, cy - 2, 28, 24, 6);
      ctx.fill();
      ctx.stroke();
      // Glowing core
      ctx.fillStyle = act > 0 ? "#34d399" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(cx, cy + 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
      // Head
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(cx - 13, cy - 22, 26, 18, 6);
      ctx.fill();
      ctx.stroke();
      // Visor + glowing eyes
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.roundRect(cx - 10, cy - 17, 20, 8, 3);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(cx - 7, cy - 15, 5, 4);
      ctx.fillRect(cx + 2, cy - 15, 5, 4);
      // Antenna
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 22);
      ctx.lineTo(cx, cy - 28);
      ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(cx, cy - 29, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 19. Quantum Drone (quantumKitchen)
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

    // 20. Osta Koshary Global Mega-Corp (cairoMegaCorp)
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
      (game.doubleCashTimer || 0) > 0
        ? `💸 ×2 (${Math.ceil(game.doubleCashTimer)}s)`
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
    if (!Ads || (coop && coop.role === "guest")) return;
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
        if (res && res.rewarded) {
          const qty = (CONFIG.ADS && CONFIG.ADS.SUPPLY_REFILL_AMOUNT) || 8;
          Object.keys(CONFIG.STOCK || {}).forEach((id) => {
            counter.addStock(id, qty);
          });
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
          if (coop && coop.role === "host") {
            coop.maybeSendSnapshot(buildSnapshot(), true);
          }
          const cx = view.isPortrait ? 270 : 512;
          const cy = view.isPortrait ? 190 : 150;
          particles.addReaction(cx, cy, I18n.t("ads.perkFeverToast"), "#ffca3a", 1.2);
          return;
        }
        updatePauseFeverAdBtn();
      })
      .catch(() => {
        updatePauseFeverAdBtn();
      });
  }

  if (watchAdHeartBtn) {
    watchAdHeartBtn.addEventListener("click", handleWatchAdForHeart);
  }
  if (doubleDayEarningsBtn) {
    doubleDayEarningsBtn.addEventListener("click", handleWatchAdDoubleDay);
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
  let lastIdleRender = 0;
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (document.hidden) {
      requestAnimationFrame(loop);
      return;
    }
    try {
      update(dt);
    } catch (err) {
      console.error("Update error:", err);
    }
    const isIdle = game.state !== STATE.PLAYING;
    const minInterval = isIdle ? 250 : 32;
    if (now - lastIdleRender >= minInterval) {
      lastIdleRender = now;
      try {
        render();
      } catch (err) {
        console.error("Render error:", err);
      }
    }
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
