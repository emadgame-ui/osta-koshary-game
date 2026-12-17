/**
 * coop.js
 * Serverless P2P Online Co-op Manager using PeerJS (WebRTC DataChannel).
 * Supports Host/Join rooms, pasted invite URLs, Saved Friends list in localStorage,
 * player nickname & station roles, heartbeats, and automatic reconnect.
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

    this.localProfile = CoopManager.loadLocalProfile();
    this.partnerProfile = null;

    this._heartbeatTimer = null;
    this._reconnectTimer = null;
    this._reconnectAttempts = 0;
    this._maxReconnects = 3;
    this._lastPongAt = 0;
    this._lastSnapshotAt = 0;
  }

  static FRIENDS_KEY = "ostaKosharySavedFriends";
  static PROFILE_KEY = "ostaKosharyCoopProfile";

  static generateCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  static getPeerId(code) {
    return `osta-koshary-${String(code || "").trim().toUpperCase()}`;
  }

  /** Extracts a clean room code from either a raw code ("KSH777") or a pasted invite URL. */
  static extractCode(input) {
    const raw = String(input || "").trim();
    if (!raw) return "";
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

  static loadLocalProfile() {
    try {
      const raw = localStorage.getItem(CoopManager.PROFILE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p && typeof p === "object") {
          return {
            name: String(p.name || "").slice(0, 18),
            station: ["prep", "serve", "all"].includes(p.station) ? p.station : "all",
          };
        }
      }
    } catch (_) {}
    return { name: "", station: "all" };
  }

  static saveLocalProfile(profile) {
    try {
      localStorage.setItem(CoopManager.PROFILE_KEY, JSON.stringify(profile));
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

  setProfile(name, station) {
    if (typeof name === "string") {
      this.localProfile.name = name.trim().slice(0, 18);
    }
    if (station && ["prep", "serve", "all"].includes(station)) {
      this.localProfile.station = station;
    }
    CoopManager.saveLocalProfile(this.localProfile);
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
    if (typeof this.callbacks.onStatusChange === "function") {
      this.callbacks.onStatusChange(status, this.role, this.roomCode, detail);
    }
  }

  _ensurePeerLib() {
    if (typeof Peer === "undefined") {
      this._setStatus("error", "peerjs_missing");
      return false;
    }
    return true;
  }

  hostRoom(customCode = null) {
    this.leaveRoom(true);
    if (!this._ensurePeerLib()) return "";

    this.role = "host";
    this.roomCode = (customCode || CoopManager.generateCode()).toUpperCase();
    this.partnerProfile = null;
    this._reconnectAttempts = 0;
    this._setStatus("connecting");

    const peerId = CoopManager.getPeerId(this.roomCode);
    this.peer = new Peer(peerId, { debug: 0 });

    this.peer.on("open", () => {
      if (this.role !== "host") return;
      this._setStatus("waiting");
    });

    this.peer.on("connection", (incomingConn) => {
      if (this.role !== "host") {
        incomingConn.close();
        return;
      }
      if (this.conn && this.conn !== incomingConn) {
        try {
          this.conn.close();
        } catch (_) {}
      }
      this._bindConnection(incomingConn);
    });

    this.peer.on("disconnected", () => {
      if (this.role !== "host" || !this.peer || this.peer.destroyed) return;
      this._setStatus("reconnecting");
      try {
        this.peer.reconnect();
      } catch (_) {}
    });

    this.peer.on("error", (err) => {
      if (err && err.type === "unavailable-id" && !customCode) {
        this.hostRoom(CoopManager.generateCode());
        return;
      }
      this._setStatus("error", err && err.type ? err.type : "network");
    });

    return this.roomCode;
  }

  joinRoom(codeOrLink) {
    const cleanCode = CoopManager.extractCode(codeOrLink);
    if (!cleanCode) {
      this._setStatus("error", "invalid_code");
      return false;
    }

    this.leaveRoom(true);
    if (!this._ensurePeerLib()) return false;

    this.role = "guest";
    this.roomCode = cleanCode;
    this.partnerProfile = null;
    this._reconnectAttempts = 0;
    this._setStatus("connecting");

    this.peer = new Peer(undefined, { debug: 0 });

    this.peer.on("open", () => {
      if (this.role !== "guest" || !this.peer) return;
      this._dialHost();
    });

    this.peer.on("disconnected", () => {
      if (this.role !== "guest" || !this.peer || this.peer.destroyed) return;
      this._scheduleGuestReconnect();
    });

    this.peer.on("error", (err) => {
      const errType = err && err.type ? err.type : "network";
      if (errType === "peer-unavailable") {
        this._setStatus("error", "room_not_found");
      } else {
        this._setStatus("error", errType);
      }
    });

    return true;
  }

  _dialHost() {
    if (!this.peer || this.peer.destroyed || this.role !== "guest") return;
    const hostId = CoopManager.getPeerId(this.roomCode);
    const conn = this.peer.connect(hostId, { reliable: true });
    this._bindConnection(conn);
  }

  _scheduleGuestReconnect() {
    if (this.role !== "guest") return;
    if (this._reconnectAttempts >= this._maxReconnects) {
      this._setStatus("disconnected");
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
        this._setStatus("reconnecting");
        if (this.peer.disconnected) {
          try {
            this.peer.reconnect();
          } catch (_) {}
        }
        this._dialHost();
      } else {
        this.joinRoom(this.roomCode);
      }
    } else if (this.role === "host" && this.peer && !this.peer.destroyed && this.peer.disconnected) {
      this._setStatus("reconnecting");
      try {
        this.peer.reconnect();
      } catch (_) {}
    }
  }

  _bindConnection(conn) {
    this.conn = conn;

    conn.on("open", () => {
      this._reconnectAttempts = 0;
      this._lastPongAt = Date.now();
      this._setStatus("connected");
      this._startHeartbeat();
      this.send({ type: "profile", profile: { ...this.localProfile } });
      if (typeof this.callbacks.onPeerConnected === "function") {
        this.callbacks.onPeerConnected(this.role);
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
      if (msg.type === "profile" && msg.profile) {
        this.partnerProfile = {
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
      this._stopHeartbeat();
      if (this.conn === conn) this.conn = null;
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

    conn.on("error", () => {
      if (this.role === "guest") {
        this._scheduleGuestReconnect();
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
    if (this.role !== "guest") return false;
    return this.send({ type: "action", action });
  }

  leaveRoom(silent = false) {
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
