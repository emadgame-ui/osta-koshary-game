/**
 * coop.js
 * Reliable Online Co-op Manager using MQTT-over-WebSocket (WSS port 443).
 * Works across mobile data, Wi-Fi, NATs, GitHub Pages, and file:// without STUN/TURN/PeerJS issues.
 */
window.KosharyShop = window.KosharyShop || {};

(function () {
  const BROKER_CONFIGS = [
    { url: "wss://public.cloud.shiftr.io", username: "public", password: "public" },
    { url: "wss://broker.emqx.io:8084/mqtt", username: "", password: "" },
    { url: "wss://broker.hivemq.com:8884/mqtt", username: "", password: "" },
  ];

  function encodeUtf8(str) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str);
    }
    const s = unescape(encodeURIComponent(str));
    const arr = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i);
    return arr;
  }

  function decodeUtf8(bytes) {
    if (typeof TextDecoder !== "undefined") {
      return new TextDecoder().decode(bytes);
    }
    let s = "";
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(s));
  }

  function encodeRemainingLength(len) {
    const out = [];
    let x = len;
    do {
      let byte = x % 128;
      x = Math.floor(x / 128);
      if (x > 0) byte |= 0x80;
      out.push(byte);
    } while (x > 0);
    return out;
  }

  function buildConnectPacket(clientId, username = "", password = "") {
    const hasUser = Boolean(username);
    const hasPass = Boolean(password);
    const flags = 0x02 | (hasUser ? 0x80 : 0) | (hasPass ? 0x40 : 0);
    const vh = [0, 4, 77, 81, 84, 84, 4, flags, 0, 30]; // MQTT 3.1.1, CleanSession, KeepAlive 30s
    const cid = encodeUtf8(clientId);
    const payload = [cid.length >> 8, cid.length & 0xff, ...cid];
    if (hasUser) {
      const u = encodeUtf8(username);
      payload.push(u.length >> 8, u.length & 0xff, ...u);
    }
    if (hasPass) {
      const p = encodeUtf8(password);
      payload.push(p.length >> 8, p.length & 0xff, ...p);
    }
    const rem = encodeRemainingLength(vh.length + payload.length);
    return new Uint8Array([0x10, ...rem, ...vh, ...payload]);
  }

  function buildSubscribePacket(packetId, topic) {
    const t = encodeUtf8(topic);
    const vh = [packetId >> 8, packetId & 0xff];
    const payload = [t.length >> 8, t.length & 0xff, ...t, 0x00]; // QoS 0
    const rem = encodeRemainingLength(vh.length + payload.length);
    return new Uint8Array([0x82, ...rem, ...vh, ...payload]);
  }

  function buildPublishPacket(topic, messageStr) {
    const t = encodeUtf8(topic);
    const m = encodeUtf8(messageStr);
    const vh = [t.length >> 8, t.length & 0xff, ...t];
    const rem = encodeRemainingLength(vh.length + m.length);
    const out = new Uint8Array(1 + rem.length + vh.length + m.length);
    let o = 0;
    out[o++] = 0x30; // PUBLISH QoS 0
    for (let i = 0; i < rem.length; i++) out[o++] = rem[i];
    out.set(vh, o);
    o += vh.length;
    out.set(m, o);
    return out;
  }

  function parseMqttPackets(buf, onPacket) {
    let offset = 0;
    while (offset < buf.length) {
      if (offset + 2 > buf.length) break;
      const header = buf[offset];
      const type = header >> 4;
      let mult = 1;
      let remLen = 0;
      let pos = offset + 1;
      let complete = true;
      while (true) {
        if (pos >= buf.length) {
          complete = false;
          break;
        }
        const b = buf[pos++];
        remLen += (b & 0x7f) * mult;
        if ((b & 0x80) === 0) break;
        mult *= 128;
      }
      if (!complete || pos + remLen > buf.length) break;
      const body = buf.subarray(pos, pos + remLen);
      onPacket(type, header, body);
      offset = pos + remLen;
    }
    return offset;
  }

  window.KosharyShop.CoopManager = class CoopManager {
    constructor(callbacks = {}) {
      this.role = "solo"; // "solo" | "host" | "guest"
      this.status = "off"; // "off" | "connecting" | "waiting" | "connected" | "reconnecting" | "disconnected" | "error"
      this.roomCode = "";
      this.ws = null;
      this.rxBuffer = new Uint8Array(0);
      this.packetId = 1;
      this.brokerIndex = 0;
      this.mqttReady = false;
      this.callbacks = callbacks;

      this.playerId = CoopManager.getOrCreatePlayerId();
      this.tabNonce = Math.random().toString(36).slice(2, 6);
      this.localProfile = CoopManager.loadLocalProfile(this.playerId);
      this.partnerProfile = null;
      this.handshakeDone = false;

      this._connectTimeoutTimer = null;
      this._brokerAttemptTimer = null;
      this._heartbeatTimer = null;
      this._mqttPingTimer = null;
      this._helloRetryTimer = null;
      this._reconnectTimer = null;
      this._reconnectAttempts = 0;
      this._maxReconnects = 4;
      this._lastPongAt = 0;
      this._lastSnapshotAt = 0;
    }

    static FRIENDS_KEY = "ostaKosharySavedFriends";
    static PLAYER_ID_KEY = "ostaKosharyPlayerId";
    static PROFILE_KEY_PREFIX = "ostaKosharyCoopProfile_";
    static CONNECT_TIMEOUT_MS = 18000;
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

    static generateCode() {
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      let code = "";
      for (let i = 0; i < 6; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
      }
      return code;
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
      return Boolean(this.ws && this.ws.readyState === 1 && this.mqttReady && this.handshakeDone && this.status === "connected");
    }

    _topicPrefix() {
      return `osta-koshary/room/${this.roomCode}`;
    }

    _txTopic() {
      return this.role === "host" ? `${this._topicPrefix()}/to-guest` : `${this._topicPrefix()}/to-host`;
    }

    _rxTopic() {
      return this.role === "host" ? `${this._topicPrefix()}/to-host` : `${this._topicPrefix()}/to-guest`;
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
          this._stopTimers();
          this._closeWs();
          this._setStatus("error", reason);
        }
      }, CoopManager.CONNECT_TIMEOUT_MS);
    }

    _clearConnectTimeout() {
      clearTimeout(this._connectTimeoutTimer);
      this._connectTimeoutTimer = null;
    }

    _stopTimers() {
      clearTimeout(this._brokerAttemptTimer);
      this._brokerAttemptTimer = null;
      clearInterval(this._heartbeatTimer);
      this._heartbeatTimer = null;
      clearInterval(this._mqttPingTimer);
      this._mqttPingTimer = null;
      clearInterval(this._helloRetryTimer);
      this._helloRetryTimer = null;
    }

    _closeWs() {
      clearTimeout(this._brokerAttemptTimer);
      this._brokerAttemptTimer = null;
      this.mqttReady = false;
      if (this.ws) {
        try {
          this.ws.onopen = null;
          this.ws.onmessage = null;
          this.ws.onerror = null;
          this.ws.onclose = null;
          this.ws.close();
        } catch (_) {}
        this.ws = null;
      }
      this.rxBuffer = new Uint8Array(0);
    }

    _connectBroker() {
      this._closeWs();
      if (typeof WebSocket === "undefined") {
        this._clearConnectTimeout();
        this._setStatus("error", "network");
        return;
      }
      const cfg = BROKER_CONFIGS[this.brokerIndex % BROKER_CONFIGS.length];
      const url = cfg.url;
      const clientId = `ok-${this.role}-${this.playerId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8)}-${this.tabNonce}-${Date.now().toString(36).slice(-4)}`;
      CoopManager.log("Connecting WSS relay:", url);

      let ws;
      try {
        ws = new WebSocket(url, "mqtt");
        ws.binaryType = "arraybuffer";
      } catch (err) {
        CoopManager.warn("WebSocket error:", err);
        this._handleBrokerFailure();
        return;
      }
      this.ws = ws;
      clearTimeout(this._brokerAttemptTimer);
      this._brokerAttemptTimer = setTimeout(() => {
        if (this.ws === ws && !this.mqttReady && this.role !== "solo") {
          CoopManager.warn("Broker CONNACK timeout on", url);
          this._handleBrokerFailure();
        }
      }, 6000);

      ws.onopen = () => {
        if (this.ws !== ws) return;
        ws.send(buildConnectPacket(clientId, cfg.username, cfg.password));
      };

      ws.onmessage = (ev) => {
        if (this.ws !== ws || !(ev.data instanceof ArrayBuffer)) return;
        const incoming = new Uint8Array(ev.data);
        const combined = new Uint8Array(this.rxBuffer.length + incoming.length);
        combined.set(this.rxBuffer, 0);
        combined.set(incoming, this.rxBuffer.length);
        const consumed = parseMqttPackets(combined, (type, header, body) => {
          this._onMqttPacket(type, header, body);
        });
        this.rxBuffer = combined.subarray(consumed);
      };

      ws.onerror = () => {
        if (this.ws !== ws) return;
        CoopManager.warn("WSS broker error on", url);
      };

      ws.onclose = () => {
        if (this.ws !== ws) return;
        this.mqttReady = false;
        this._stopTimers();
        if (this.role === "solo") return;
        if (!this.handshakeDone && this.brokerIndex < BROKER_CONFIGS.length - 1) {
          this.brokerIndex += 1;
          this._connectBroker();
        } else if (this.role === "guest") {
          this._scheduleGuestReconnect();
        } else if (this.role === "host") {
          this._setStatus("reconnecting");
          clearTimeout(this._reconnectTimer);
          this._reconnectTimer = setTimeout(() => {
            if (this.role === "host") this._connectBroker();
          }, 1500);
        }
      };
    }

    _handleBrokerFailure() {
      if (this.brokerIndex < BROKER_CONFIGS.length - 1) {
        this.brokerIndex += 1;
        this._connectBroker();
      } else {
        this._clearConnectTimeout();
        this._setStatus("error", "network");
      }
    }

    _onMqttPacket(type, header, body) {
      if (type === 2) {
        // CONNACK
        clearTimeout(this._brokerAttemptTimer);
        this._brokerAttemptTimer = null;
        if (body.length >= 2 && body[1] !== 0) {
          this._handleBrokerFailure();
          return;
        }
        this.mqttReady = true;
        const rxTopic = this._rxTopic();
        const pid = (this.packetId++ & 0xffff) || 1;
        this.ws.send(buildSubscribePacket(pid, rxTopic));
        clearInterval(this._mqttPingTimer);
        this._mqttPingTimer = setInterval(() => {
          if (this.ws && this.ws.readyState === 1) {
            this.ws.send(new Uint8Array([0xc0, 0x00]));
          }
        }, 20000);

        if (this.role === "host") {
          this._clearConnectTimeout();
          this._setStatus("waiting");
        } else if (this.role === "guest") {
          this._sendHello();
          clearInterval(this._helloRetryTimer);
          this._helloRetryTimer = setInterval(() => {
            if (this.role === "guest" && !this.handshakeDone && this.mqttReady) {
              this._sendHello();
            } else {
              clearInterval(this._helloRetryTimer);
            }
          }, 2000);
        }
      } else if (type === 3) {
        // PUBLISH
        if (body.length < 2) return;
        const topicLen = (body[0] << 8) | body[1];
        let idx = 2 + topicLen;
        const qos = (header >> 1) & 0x03;
        if (qos > 0) idx += 2;
        if (idx > body.length) return;
        const payloadText = decodeUtf8(body.subarray(idx));
        try {
          const msg = JSON.parse(payloadText);
          this._handleAppMessage(msg);
        } catch (_) {}
      }
    }

    _sendHello() {
      this.send({
        type: "hello",
        playerId: this.playerId,
        tabNonce: this.tabNonce,
        profile: { ...this.localProfile, playerId: this.playerId },
      });
    }

    _handleAppMessage(msg) {
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "ping") {
        this.send({ type: "pong", t: msg.t });
        return;
      }
      if (msg.type === "pong") {
        this._lastPongAt = Date.now();
        return;
      }
      if (msg.type === "bye" && this.handshakeDone) {
        this.handshakeDone = false;
        this.partnerProfile = null;
        this._stopTimers();
        if (typeof this.callbacks.onRosterChange === "function") {
          this.callbacks.onRosterChange();
        }
        if (this.role === "host") {
          this._setStatus("waiting");
        } else if (this.role === "guest") {
          this._setStatus("disconnected", "partner_left");
        }
        return;
      }

      if (msg.type === "hello" && this.role === "host") {
        this.handshakeDone = true;
        this._clearConnectTimeout();
        this._reconnectAttempts = 0;
        this._lastPongAt = Date.now();
        if (msg.profile) {
          this.partnerProfile = {
            playerId: String(msg.playerId || ""),
            name: String(msg.profile.name || "").slice(0, 18),
            station: ["prep", "serve", "all"].includes(msg.profile.station) ? msg.profile.station : "all",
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
        clearInterval(this._helloRetryTimer);
        this.handshakeDone = true;
        this._clearConnectTimeout();
        this._reconnectAttempts = 0;
        this._lastPongAt = Date.now();
        if (msg.profile) {
          this.partnerProfile = {
            playerId: String(msg.hostPlayerId || ""),
            name: String(msg.profile.name || "").slice(0, 18),
            station: ["prep", "serve", "all"].includes(msg.profile.station) ? msg.profile.station : "all",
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
          station: ["prep", "serve", "all"].includes(msg.profile.station) ? msg.profile.station : "all",
        };
        if (typeof this.callbacks.onRosterChange === "function") {
          this.callbacks.onRosterChange();
        }
        return;
      }

      if (typeof this.callbacks.onMessage === "function") {
        this.callbacks.onMessage(msg);
      }
    }

    async hostRoom(customCode = null) {
      this.leaveRoom(true);
      this.role = "host";
      this.roomCode = (customCode || CoopManager.generateCode()).toUpperCase();
      this.partnerProfile = null;
      this.handshakeDone = false;
      this.brokerIndex = 0;
      this._reconnectAttempts = 0;
      this._setStatus("connecting");
      this._startConnectTimeout("signaling_timeout");
      this._connectBroker();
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
      this.brokerIndex = 0;
      this._reconnectAttempts = 0;
      this._setStatus("connecting");
      this._startConnectTimeout("connection_timeout");
      this._connectBroker();
      return true;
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
        if (this.role !== "guest") return;
        this._startConnectTimeout("connection_timeout");
        this._connectBroker();
      }, 1500 * this._reconnectAttempts);
    }

    reconnectNow() {
      if (this.role === "guest" && this.roomCode) {
        this.joinRoom(this.roomCode);
      } else if (this.role === "host" && this.roomCode) {
        this.hostRoom(this.roomCode);
      }
    }

    _startHeartbeat() {
      clearInterval(this._heartbeatTimer);
      this._heartbeatTimer = setInterval(() => {
        if (!this.mqttReady) return;
        this.send({ type: "ping", t: Date.now() });
        if (Date.now() - this._lastPongAt > 16000 && this.role === "guest") {
          this._scheduleGuestReconnect();
        }
      }, 4000);
    }

    send(payload) {
      if (!this.ws || this.ws.readyState !== 1 || !this.mqttReady || !this.roomCode) return false;
      try {
        const pkt = buildPublishPacket(this._txTopic(), JSON.stringify(payload));
        this.ws.send(pkt);
        return true;
      } catch (_) {
        return false;
      }
    }

    maybeSendSnapshot(snapshot, force = false) {
      if (this.role !== "host" || !this.isConnected()) return false;
      const now = Date.now();
      if (!force && now - this._lastSnapshotAt < 110) return false;
      this._lastSnapshotAt = now;
      return this.send({ type: "snapshot", snapshot });
    }

    sendAction(action) {
      if (this.role !== "guest" || !this.isConnected()) return false;
      return this.send({ type: "action", action });
    }

    leaveRoom(silent = false) {
      this._clearConnectTimeout();
      this._stopTimers();
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;

      if (this.ws && this.ws.readyState === 1 && this.mqttReady && this.handshakeDone) {
        try {
          this.send({ type: "bye" });
        } catch (_) {}
      }
      this._closeWs();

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
})();
