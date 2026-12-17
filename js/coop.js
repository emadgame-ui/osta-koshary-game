/**
 * coop.js
 * Serverless P2P Online Co-op Manager using PeerJS (WebRTC DataChannel).
 * Compatible with static hosting (GitHub Pages / Netlify / Vercel).
 *
 * Roles:
 *  - "solo"  : Local single-player (default)
 *  - "host"  : Authoritative game simulation; receives Guest actions & broadcasts snapshots
 *  - "guest" : Sends player actions to Host & applies synced snapshots + audio/particle events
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

    this._heartbeatTimer = null;
    this._reconnectTimer = null;
    this._reconnectAttempts = 0;
    this._maxReconnects = 3;
    this._lastPongAt = 0;
    this._lastSnapshotAt = 0;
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
    return `osta-koshary-${String(code || "").trim().toUpperCase()}`;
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
      // Replace stale connection if friend reconnects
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
        // Collision on random room code -> regenerate seamlessly
        this.hostRoom(CoopManager.generateCode());
        return;
      }
      this._setStatus("error", err && err.type ? err.type : "network");
    });

    return this.roomCode;
  }

  joinRoom(code) {
    const cleanCode = String(code || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (cleanCode.length < 4) {
      this._setStatus("error", "invalid_code");
      return false;
    }

    this.leaveRoom(true);
    if (!this._ensurePeerLib()) return false;

    this.role = "guest";
    this.roomCode = cleanCode;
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
      if (typeof this.callbacks.onMessage === "function") {
        this.callbacks.onMessage(msg);
      }
    });

    conn.on("close", () => {
      this._stopHeartbeat();
      if (this.conn === conn) this.conn = null;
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

  /** Throttled state broadcast (~15 Hz) from Host to Guest. */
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
    if (!silent) {
      this._setStatus("off");
    } else {
      this.status = "off";
    }
  }
};
