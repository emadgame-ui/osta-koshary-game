/**
 * coop.js
 * Serverless P2P Online Co-op Manager using PeerJS (WebRTC DataChannel).
 * Includes:
 *  - Persistent per-browser playerId (crypto.randomUUID / fallback)
 *  - Multi-STUN ICE config + optional TURN override (window.KOSHARY_TURN_SERVERS)
 *  - Automatic PeerJS CDN fallback loader (unpkg -> jsdelivr)
 *  - 12s connection & handshake timeouts so UI never hangs on "Connecting"
 *  - Explicit hello <-> welcome handshake + toggleable debug logging
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.CoopManager = class CoopManager {
  constructor(callbacks = {}) {
    this.role = "solo"; // "solo" | "host" | "guest"
    this.status = "off"; // "off" | "connecting" | "waiting" | "connected" | "reconnecting" | "disconnected" | "error"
    this.roomCode = "";
    this.peer = null;
    this.conn = null;
    this.callbacks = callbacks;

    this.playerId = CoopManager.getOrCreatePlayerId();
    this.tabNonce = Math.random().toString(36).slice(2, 6);
    this.localProfile = CoopManager.loadLocalProfile(this.playerId);
    this.partnerProfile = null;
    this.handshakeDone = false;

    this._connectTimeoutTimer = null;
    this._heartbeatTimer = null;
    this._reconnectTimer = null;
    this._reconnectAttempts = 0;
    this._maxReconnects = 3;
    this._lastPongAt = 0;
    this._lastSnapshotAt = 0;
  }

  static FRIENDS_KEY = "ostaKosharySavedFriends";
  static PLAYER_ID_KEY = "ostaKosharyPlayerId";
  static PROFILE_KEY_PREFIX = "ostaKosharyCoopProfile_";
  static CONNECT_TIMEOUT_MS = 22000;
  static DEBUG = true;

  static log(...args) {
    if (CoopManager.DEBUG && typeof console !== "undefined" && console.log) {
      console.log("[KosharyCoop]", ...args);
    }
  }

  static warn(...args) {
    if (CoopManager.DEBUG && typeof console !== "undefined" && console.warn) {
      console.warn("[KosharyCoop]", ...args);
    }
  }

  static setDebug(enabled) {
    CoopManager.DEBUG = Boolean(enabled);
  }

  /** Unique persistent identity per browser/device so Laptop & Mobile never collide. */
  static getOrCreatePlayerId() {
    try {
      const existing = localStorage.getItem(CoopManager.PLAYER_ID_KEY);
      if (existing && existing.length >= 8) return existing;

      let generated = "";
      if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        generated = crypto.randomUUID();
      } else {
        generated =
          "p-" +
          Date.now().toString(36) +
          "-" +
          Math.random().toString(36).slice(2, 10) +
          "-" +
          Math.random().toString(36).slice(2, 6);
      }
      localStorage.setItem(CoopManager.PLAYER_ID_KEY, generated);
      return generated;
    } catch (_) {
      return "p-" + Math.random().toString(36).slice(2, 12);
    }
  }

  static getIceServers() {
    const baseServers = [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
      { urls: "stun:stun.cloudflare.com:3478" },
      {
        urls: "turn:openrelay.metered.ca:80",
        username: "openrelayproject",
        credential: "openrelayproject",
      },
      {
        urls: "turn:openrelay.metered.ca:443",
        username: "openrelayproject",
        credential: "openrelayproject",
      },
      {
        urls: "turn:openrelay.metered.ca:443?transport=tcp",
        username: "openrelayproject",
        credential: "openrelayproject",
      },
    ];
    if (typeof window !== "undefined" && Array.isArray(window.KOSHARY_ICE_SERVERS)) {
      return [...baseServers, ...window.KOSHARY_ICE_SERVERS];
    }
    return baseServers;
  }

  static generateCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  static getPeerId(code) {
    return `osta-koshary-room-${String(code || "").trim().toUpperCase()}`;
  }

  static extractCode(input) {
    const raw = String(input || "").trim();
    if (!raw) return "";
    const peerMatch = raw.match(/osta-koshary-room-([A-Za-z0-9]{4,10})/i);
    if (peerMatch && peerMatch[1]) return peerMatch[1].toUpperCase();
    const match = raw.match(/(?:^|[?&])room=([A-Za-z0-9]{4,10})/i);
    if (match && match[1]) return match[1].toUpperCase();
    try {
      if ((/^https?:\/\//i.test(raw) || raw.includes("room=")) && typeof URL === "function") {
        const parsed = raw.startsWith("http")
          ? new URL(raw)
          : new URL(raw.startsWith("?") ? `https://example.com/${raw}` : `https://example.com/?${raw}`);
        const roomParam = (parsed.searchParams.get("room") || "").trim().toUpperCase();
        if (/^[A-Z0-9]{4,10}$/.test(roomParam)) return roomParam;
      }
    } catch (_) {}
    const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
    return clean.length >= 4 && clean.length <= 10 ? clean : "";
  }

  static getCodeFromURL() {
    try {
      if (typeof window === "undefined" || !window.location) return "";
      const params = new URLSearchParams(window.location.search || "");
      const raw = (params.get("room") || "").trim().toUpperCase();
      return /^[A-Z0-9]{4,10}$/.test(raw) ? raw : "";
    } catch (_) {
      return "";
    }
  }

  static loadLocalProfile(playerId) {
    try {
      const raw = localStorage.getItem(CoopManager.PROFILE_KEY_PREFIX + playerId);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === "object") {
          return {
            playerId,
            name: String(p.name || "").slice(0, 18),
            station: ["prep", "serve", "all"].includes(p.station) ? p.station : "all",
          };
        }
      }
    } catch (_) {}
    return { playerId, name: "", station: "all" };
  }

  static saveLocalProfile(playerId, profile) {
    try {
      localStorage.setItem(CoopManager.PROFILE_KEY_PREFIX + playerId, JSON.stringify(profile));
    } catch (_) {}
  }

  static _sortFriends(list) {
    return list.slice().sort((a, b) => {
      const favDiff = (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0);
      if (favDiff !== 0) return favDiff;
      return (b.savedAt || 0) - (a.savedAt || 0);
    });
  }

  static getSavedFriends() {
    try {
      const raw = localStorage.getItem(CoopManager.FRIENDS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? CoopManager._sortFriends(list) : [];
    } catch (_) {
      return [];
    }
  }

  static _persistFriends(list) {
    const sorted = CoopManager._sortFriends(list);
    try {
      localStorage.setItem(CoopManager.FRIENDS_KEY, JSON.stringify(sorted));
    } catch (_) {}
    return sorted;
  }

  static saveFriend(name, code, favorite = null) {
    const cleanCode = CoopManager.extractCode(code);
    if (!cleanCode) return CoopManager.getSavedFriends();
    const existing = CoopManager.getSavedFriends().find((f) => f.code === cleanCode);
    const cleanName = String(name || "").trim().slice(0, 20) || (existing ? existing.name : cleanCode);
    const isFav = favorite !== null ? Boolean(favorite) : Boolean(existing && existing.favorite);
    const list = CoopManager.getSavedFriends().filter((f) => f.code !== cleanCode);
    list.unshift({ name: cleanName, code: cleanCode, favorite: isFav, savedAt: Date.now() });
    if (list.length > 10) list.length = 10;
    return CoopManager._persistFriends(list);
  }

  static renameFriend(code, newName) {
    const cleanCode = CoopManager.extractCode(code);
    const cleanName = String(newName || "").trim().slice(0, 20);
    if (!cleanCode || !cleanName) return CoopManager.getSavedFriends();
    const list = CoopManager.getSavedFriends().map((f) =>
      f.code === cleanCode ? { ...f, name: cleanName } : f
    );
    return CoopManager._persistFriends(list);
  }

  static toggleFavoriteFriend(code) {
    const cleanCode = CoopManager.extractCode(code);
    if (!cleanCode) return CoopManager.getSavedFriends();
    const list = CoopManager.getSavedFriends().map((f) =>
      f.code === cleanCode ? { ...f, favorite: !f.favorite } : f
    );
    return CoopManager._persistFriends(list);
  }

  static removeFriend(code) {
    const cleanCode = CoopManager.extractCode(code);
    const list = CoopManager.getSavedFriends().filter((f) => f.code !== cleanCode);
    return CoopManager._persistFriends(list);
  }

  /** Dynamically ensures PeerJS is loaded (falls back to jsDelivr if primary CDN failed). */
  ensurePeerLoaded() {
    if (typeof Peer !== "undefined") return Promise.resolve(true);
    if (typeof document === "undefined" || !document.createElement || !document.head) {
      return Promise.resolve(false);
    }
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js";
      script.async = true;
      script.onload = () => resolve(typeof Peer !== "undefined");
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
  }

  setProfile(name, station) {
    if (typeof name === "string") {
      this.localProfile.name = name.trim().slice(0, 18);
    }
    if (station && ["prep", "serve", "all"].includes(station)) {
      this.localProfile.station = station;
    }
    this.localProfile.playerId = this.playerId;
    CoopManager.saveLocalProfile(this.playerId, this.localProfile);
    if (this.isConnected()) {
      this.send({ type: "profile", profile: { ...this.localProfile } });
    }
    if (typeof this.callbacks.onRosterChange === "function") {
      this.callbacks.onRosterChange();
    }
  }

  getShareURL() {
    if (!this.roomCode || typeof window === "undefined" || !window.location) return "";
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("room", this.roomCode);
      return url.toString();
    } catch (_) {
      return `?room=${this.roomCode}`;
    }
  }

  isActive() {
    return this.role !== "solo";
  }

  isConnected() {
    return Boolean(this.conn && this.conn.open && this.status === "connected");
  }

  _setStatus(status, detail = "") {
    this.status = status;
    CoopManager.log(`Status -> ${status}`, detail || "", `role=${this.role}`, `room=${this.roomCode}`);
    if (typeof this.callbacks.onStatusChange === "function") {
      this.callbacks.onStatusChange(status, this.role, this.roomCode, detail);
    }
  }

  _startConnectTimeout(reason = "connection_timeout") {
    this._clearConnectTimeout();
    this._connectTimeoutTimer = setTimeout(() => {
      if (this.status === "connecting" || (this.role === "guest" && !this.isConnected())) {
        CoopManager.warn("Connection timed out:", reason);
        this._stopHeartbeat();
        if (this.conn) {
          try {
            this.conn.close();
          } catch (_) {}
          this.conn = null;
        }
        this._setStatus("error", reason);
      }
    }, CoopManager.CONNECT_TIMEOUT_MS);
  }

  _clearConnectTimeout() {
    clearTimeout(this._connectTimeoutTimer);
    this._connectTimeoutTimer = null;
  }

  _peerOptions() {
    return {
      debug: CoopManager.DEBUG ? 1 : 0,
      secure: true,
      config: {
        iceServers: CoopManager.getIceServers(),
        iceCandidatePoolSize: 4,
        iceTransportPolicy: "all",
      },
    };
  }

  async hostRoom(customCode = null) {
    this.leaveRoom(true);
    this.role = "host";
    this.roomCode = (customCode || CoopManager.generateCode()).toUpperCase();
    this.partnerProfile = null;
    this.handshakeDone = false;
    this._reconnectAttempts = 0;
    this._setStatus("connecting");

    const loaded = await this.ensurePeerLoaded();
    if (!loaded || this.role !== "host") {
      if (this.role === "host") this._setStatus("error", "peerjs_missing");
      return "";
    }

    const peerId = CoopManager.getPeerId(this.roomCode);
    CoopManager.log("Hosting room with peerId:", peerId, "playerId:", this.playerId);
    this._startConnectTimeout("signaling_timeout");

    try {
      this.peer = new Peer(peerId, this._peerOptions());
    } catch (err) {
      this._clearConnectTimeout();
      this._setStatus("error", "network");
      CoopManager.warn("Peer constructor error:", err);
      return "";
    }

    this.peer.on("open", (id) => {
      if (this.role !== "host") return;
      this._clearConnectTimeout();
      CoopManager.log("Host peer open:", id);
      this._setStatus("waiting");
    });

    this.peer.on("connection", (incomingConn) => {
      if (this.role !== "host") {
        incomingConn.close();
        return;
      }
      CoopManager.log("Incoming guest connection from:", incomingConn.peer);
      if (this.conn && this.conn !== incomingConn) {
        try {
          this.conn.close();
        } catch (_) {}
      }
      this._bindConnection(incomingConn);
    });

    this.peer.on("disconnected", () => {
      if (this.role !== "host" || !this.peer || this.peer.destroyed) return;
      CoopManager.warn("Host signaling disconnected, attempting reconnect...");
      this._setStatus("reconnecting");
      try {
        this.peer.reconnect();
      } catch (_) {}
    });

    this.peer.on("error", (err) => {
      const errType = err && err.type ? err.type : "network";
      CoopManager.warn("Host peer error:", errType, err);
      this._clearConnectTimeout();
      if (errType === "unavailable-id" && !customCode) {
        this.hostRoom(CoopManager.generateCode());
        return;
      }
      this._setStatus("error", errType);
    });

    return this.roomCode;
  }

  async joinRoom(codeOrLink) {
    const cleanCode = CoopManager.extractCode(codeOrLink);
    if (!cleanCode) {
      this._setStatus("error", "invalid_code");
      return false;
    }

    this.leaveRoom(true);
    this.role = "guest";
    this.roomCode = cleanCode;
    this.partnerProfile = null;
    this.handshakeDone = false;
    this._reconnectAttempts = 0;
    this._setStatus("connecting");

    const loaded = await this.ensurePeerLoaded();
    if (!loaded || this.role !== "guest") {
      if (this.role === "guest") this._setStatus("error", "peerjs_missing");
      return false;
    }

    const guestPeerId = `osta-koshary-p-${this.playerId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8)}-${this.tabNonce}`;
    CoopManager.log("Joining room:", cleanCode, "as guestPeerId:", guestPeerId);
    this._startConnectTimeout("connection_timeout");

    try {
      this.peer = new Peer(guestPeerId, this._peerOptions());
    } catch (err) {
      this._clearConnectTimeout();
      this._setStatus("error", "network");
      CoopManager.warn("Guest Peer constructor error:", err);
      return false;
    }

    this.peer.on("open", (id) => {
      if (this.role !== "guest" || !this.peer) return;
      CoopManager.log("Guest signaling open:", id, "dialing host...");
      this._dialHost();
    });

    this.peer.on("disconnected", () => {
      if (this.role !== "guest" || !this.peer || this.peer.destroyed) return;
      CoopManager.warn("Guest signaling disconnected");
      this._scheduleGuestReconnect();
    });

    this.peer.on("error", (err) => {
      const errType = err && err.type ? err.type : "network";
      CoopManager.warn("Guest peer error:", errType, err);
      this._clearConnectTimeout();
      if (errType === "peer-unavailable") {
        this._setStatus("error", "room_not_found");
      } else if (errType === "unavailable-id") {
        this.tabNonce = Math.random().toString(36).slice(2, 6);
        this.joinRoom(cleanCode);
      } else {
        this._setStatus("error", errType);
      }
    });

    return true;
  }

  _dialHost() {
    if (!this.peer || this.peer.destroyed || this.role !== "guest") return;
    const hostId = CoopManager.getPeerId(this.roomCode);
    this._startConnectTimeout("connection_timeout");
    try {
      const conn = this.peer.connect(hostId, {
        reliable: true,
        serialization: "json",
        metadata: { playerId: this.playerId, name: this.localProfile.name },
      });
      if (!conn) {
        this._clearConnectTimeout();
        this._setStatus("error", "network");
        return;
      }
      this._bindConnection(conn);
    } catch (err) {
      this._clearConnectTimeout();
      this._setStatus("error", "network");
      CoopManager.warn("Dial host failed:", err);
    }
  }

  _scheduleGuestReconnect() {
    if (this.role !== "guest") return;
    this._clearConnectTimeout();
    if (this._reconnectAttempts >= this._maxReconnects) {
      this._setStatus("disconnected", "connection_timeout");
      return;
    }
    this._reconnectAttempts += 1;
    this._setStatus("reconnecting");
    clearTimeout(this._reconnectTimer);
    this._reconnectTimer = setTimeout(() => {
      if (this.role !== "guest" || !this.peer || this.peer.destroyed) return;
      if (this.peer.disconnected) {
        try {
          this.peer.reconnect();
        } catch (_) {}
      }
      this._dialHost();
    }, 1500 * this._reconnectAttempts);
  }

  reconnectNow() {
    if (this.role === "guest" && this.roomCode) {
      this._reconnectAttempts = 0;
      if (this.peer && !this.peer.destroyed) {
        this._setStatus("connecting");
        if (this.peer.disconnected) {
          try {
            this.peer.reconnect();
          } catch (_) {}
        }
        this._dialHost();
      } else {
        this.joinRoom(this.roomCode);
      }
    } else if (this.role === "host" && this.roomCode) {
      if (this.peer && !this.peer.destroyed && this.peer.disconnected) {
        this._setStatus("reconnecting");
        try {
          this.peer.reconnect();
        } catch (_) {}
      } else {
        this.hostRoom(this.roomCode);
      }
    }
  }

  _bindConnection(conn) {
    this.conn = conn;
    this.handshakeDone = false;

    // Monitor underlying WebRTC ICE state so NAT failures don't hang silently
    if (conn.peerConnection) {
      conn.peerConnection.oniceconnectionstatechange = () => {
        const ice = conn.peerConnection && conn.peerConnection.iceConnectionState;
        CoopManager.log("ICE state:", ice);
        if (ice === "failed") {
          this._clearConnectTimeout();
          if (this.role === "guest") {
            this._setStatus("error", "ice_failed");
          } else {
            this._setStatus("waiting");
          }
        }
      };
    }

    conn.on("open", () => {
      CoopManager.log("DataConnection open! Initiating handshake...");
      this._lastPongAt = Date.now();
      if (this.role === "guest") {
        // Guest sends hello handshake; waits for Host welcome before clearing timeout
        this.send({
          type: "hello",
          playerId: this.playerId,
          profile: { ...this.localProfile, playerId: this.playerId },
        });
      }
    });

    conn.on("data", (msg) => {
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "ping") {
        this.send({ type: "pong", t: msg.t });
        return;
      }
      if (msg.type === "pong") {
        this._lastPongAt = Date.now();
        return;
      }

      // Explicit Handshake: Guest -> Host "hello", Host -> Guest "welcome"
      if (msg.type === "hello" && this.role === "host") {
        if (msg.playerId && msg.playerId === this.playerId) {
          CoopManager.warn("Guest shares same playerId as Host (same-browser test); allowing separate tab role.");
        }
        this.handshakeDone = true;
        this._clearConnectTimeout();
        this._reconnectAttempts = 0;
        if (msg.profile) {
          this.partnerProfile = {
            playerId: String(msg.playerId || ""),
            name: String(msg.profile.name || "").slice(0, 18),
            station: ["prep", "serve", "all"].includes(msg.profile.station)
              ? msg.profile.station
              : "all",
          };
        }
        this._setStatus("connected");
        this._startHeartbeat();
        this.send({
          type: "welcome",
          hostPlayerId: this.playerId,
          profile: { ...this.localProfile, playerId: this.playerId },
        });
        if (typeof this.callbacks.onPeerConnected === "function") {
          this.callbacks.onPeerConnected("host");
        }
        return;
      }

      if (msg.type === "welcome" && this.role === "guest") {
        this.handshakeDone = true;
        this._clearConnectTimeout();
        this._reconnectAttempts = 0;
        if (msg.profile) {
          this.partnerProfile = {
            playerId: String(msg.hostPlayerId || ""),
            name: String(msg.profile.name || "").slice(0, 18),
            station: ["prep", "serve", "all"].includes(msg.profile.station)
              ? msg.profile.station
              : "all",
          };
        }
        this._setStatus("connected");
        this._startHeartbeat();
        if (typeof this.callbacks.onPeerConnected === "function") {
          this.callbacks.onPeerConnected("guest");
        }
        return;
      }

      if (msg.type === "profile" && msg.profile) {
        this.partnerProfile = {
          playerId: String(msg.profile.playerId || ""),
          name: String(msg.profile.name || "").slice(0, 18),
          station: ["prep", "serve", "all"].includes(msg.profile.station)
            ? msg.profile.station
            : "all",
        };
        if (typeof this.callbacks.onRosterChange === "function") {
          this.callbacks.onRosterChange();
        }
        return;
      }

      if (typeof this.callbacks.onMessage === "function") {
        this.callbacks.onMessage(msg);
      }
    });

    conn.on("close", () => {
      CoopManager.warn("DataConnection closed");
      this._clearConnectTimeout();
      this._stopHeartbeat();
      if (this.conn === conn) this.conn = null;
      this.handshakeDone = false;
      this.partnerProfile = null;
      if (typeof this.callbacks.onRosterChange === "function") {
        this.callbacks.onRosterChange();
      }
      if (this.role === "host") {
        this._setStatus("waiting");
      } else if (this.role === "guest") {
        this._scheduleGuestReconnect();
      }
    });

    conn.on("error", (err) => {
      CoopManager.warn("DataConnection error:", err);
      this._clearConnectTimeout();
      if (this.role === "guest") {
        this._setStatus("error", "network");
      }
    });
  }

  _startHeartbeat() {
    this._stopHeartbeat();
    this._heartbeatTimer = setInterval(() => {
      if (!this.conn || !this.conn.open) return;
      this.send({ type: "ping", t: Date.now() });
      if (Date.now() - this._lastPongAt > 12000 && this.role === "guest") {
        this._scheduleGuestReconnect();
      }
    }, 3000);
  }

  _stopHeartbeat() {
    clearInterval(this._heartbeatTimer);
    this._heartbeatTimer = null;
  }

  send(payload) {
    if (!this.conn || !this.conn.open) return false;
    try {
      this.conn.send(payload);
      return true;
    } catch (_) {
      return false;
    }
  }

  maybeSendSnapshot(snapshot, force = false) {
    if (this.role !== "host" || !this.isConnected()) return false;
    const now = Date.now();
    if (!force && now - this._lastSnapshotAt < 66) return false;
    this._lastSnapshotAt = now;
    return this.send({ type: "snapshot", snapshot });
  }

  sendAction(action) {
    if (this.role !== "guest" || !this.isConnected()) return false;
    return this.send({ type: "action", action });
  }

  leaveRoom(silent = false) {
    this._clearConnectTimeout();
    this._stopHeartbeat();
    clearTimeout(this._reconnectTimer);
    this._reconnectTimer = null;

    if (this.conn) {
      try {
        this.conn.close();
      } catch (_) {}
      this.conn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch (_) {}
      this.peer = null;
    }

    this.role = "solo";
    this.roomCode = "";
    this.handshakeDone = false;
    this.partnerProfile = null;
    if (!silent) {
      this._setStatus("off");
    } else {
      this.status = "off";
    }
    if (typeof this.callbacks.onRosterChange === "function") {
      this.callbacks.onRosterChange();
    }
  }
};
