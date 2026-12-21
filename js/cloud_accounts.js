/**
 * cloud_accounts.js
 * Account system, unique Friend IDs (OK-XXXXXX), Add Friend by ID,
 * and Cloud Save / Restore (supports Supabase REST API + local fallback).
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.CloudAccounts = (function () {
  const SESSION_KEY = "ostaKosharyCloudSession_v1";
  const LOCAL_USERS_KEY = "ostaKosharyLocalUsers_v1";

  function generateFriendId() {
    const num = Math.floor(100000 + Math.random() * 900000);
    return `OK-${num}`;
  }

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  class CloudAccountManager {
    constructor() {
      this.user = this._loadSession();
      this._lastCloudSyncAt = 0;
    }

    _getCloudConfig() {
      const cfg = (window.KosharyShop.CONFIG && window.KosharyShop.CONFIG.CLOUD) || {};
      return {
        url: String(cfg.SUPABASE_URL || "").replace(/\/+$/, ""),
        key: String(cfg.SUPABASE_ANON_KEY || ""),
      };
    }

    isCloudConfigured() {
      const { url, key } = this._getCloudConfig();
      return Boolean(url && key);
    }

    _loadSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }

    _saveSession() {
      try {
        if (this.user) localStorage.setItem(SESSION_KEY, JSON.stringify(this.user));
        else localStorage.removeItem(SESSION_KEY);
      } catch (_) {}
    }

    _loadLocalUsers() {
      try {
        const raw = localStorage.getItem(LOCAL_USERS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch (_) {
        return {};
      }
    }

    _saveLocalUsers(users) {
      try {
        localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
      } catch (_) {}
    }

    async _sbFetch(path, options = {}) {
      const { url, key } = this._getCloudConfig();
      const headers = {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(options.headers || {}),
      };
      const res = await fetch(`${url}/rest/v1/${path}`, { ...options, headers });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(txt || `HTTP ${res.status}`);
      }
      const ct = res.headers.get("content-type") || "";
      return ct.includes("application/json") ? res.json() : null;
    }

    async register(username, password, initialSave = null) {
      const cleanName = String(username || "").trim();
      const pass = String(password || "");
      if (cleanName.length < 3 || pass.length < 4) {
        throw new Error("اسم المستخدم 3 أحرف على الأقل وكلمة السر 4 أحرف على الأقل.");
      }
      const passHash = simpleHash(pass);
      const friendId = generateFriendId();

      if (this.isCloudConfigured()) {
        const existing = await this._sbFetch(
          `osta_accounts?username=eq.${encodeURIComponent(cleanName)}&select=id`
        );
        if (Array.isArray(existing) && existing.length > 0) {
          throw new Error("اسم المستخدم مسجل بالفعل!");
        }
        const created = await this._sbFetch("osta_accounts", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            username: cleanName,
            password_hash: passHash,
            friend_id: friendId,
            save_data: initialSave || {},
            friends: [],
          }),
        });
        const row = Array.isArray(created) ? created[0] : created;
        this.user = {
          id: row.id,
          username: row.username,
          friendId: row.friend_id,
          friends: Array.isArray(row.friends) ? row.friends : [],
        };
        this._saveSession();
        return this.user;
      }

      const users = this._loadLocalUsers();
      const key = cleanName.toLowerCase();
      if (users[key]) throw new Error("اسم المستخدم مسجل بالفعل!");
      users[key] = {
        id: `local_${Date.now()}`,
        username: cleanName,
        passwordHash: passHash,
        friendId,
        saveData: initialSave || null,
        friends: [],
      };
      this._saveLocalUsers(users);
      this.user = {
        id: users[key].id,
        username: cleanName,
        friendId,
        friends: [],
      };
      this._saveSession();
      return this.user;
    }

    async login(username, password) {
      const cleanName = String(username || "").trim();
      const passHash = simpleHash(String(password || ""));

      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(
          `osta_accounts?username=eq.${encodeURIComponent(cleanName)}&select=*`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        if (!row || row.password_hash !== passHash) {
          throw new Error("اسم المستخدم أو كلمة السر غير صحيحة.");
        }
        this.user = {
          id: row.id,
          username: row.username,
          friendId: row.friend_id,
          friends: Array.isArray(row.friends) ? row.friends : [],
        };
        this._saveSession();
        return { user: this.user, saveData: row.save_data || null };
      }

      const users = this._loadLocalUsers();
      const rec = users[cleanName.toLowerCase()];
      if (!rec || rec.passwordHash !== passHash) {
        throw new Error("اسم المستخدم أو كلمة السر غير صحيحة.");
      }
      this.user = {
        id: rec.id,
        username: rec.username,
        friendId: rec.friendId,
        friends: Array.isArray(rec.friends) ? rec.friends : [],
      };
      this._saveSession();
      return { user: this.user, saveData: rec.saveData || null };
    }

    logout() {
      this.user = null;
      this._saveSession();
    }

    async resetPassword(username, friendIdInput, newPassword) {
      const cleanName = String(username || "").trim();
      const targetId = String(friendIdInput || "").trim().toUpperCase();
      const pass = String(newPassword || "");
      if (cleanName.length < 3 || !/^OK-\d{6}$/.test(targetId) || pass.length < 4) {
        throw new Error("تأكد من اسم المستخدم، صيغة الـ ID (OK-123456)، وكلمة سر جديدة (4 أحرف على الأقل).");
      }
      const passHash = simpleHash(pass);

      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(
          `osta_accounts?username=eq.${encodeURIComponent(cleanName)}&friend_id=eq.${encodeURIComponent(targetId)}&select=id`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        if (!row) {
          throw new Error("اسم المستخدم أو الـ Friend ID غير متطابقين.");
        }
        await this._sbFetch(`osta_accounts?id=eq.${encodeURIComponent(row.id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            password_hash: passHash,
            updated_at: new Date().toISOString(),
          }),
        });
        return true;
      }

      const users = this._loadLocalUsers();
      const rec = users[cleanName.toLowerCase()];
      if (!rec || rec.friendId !== targetId) {
        throw new Error("اسم المستخدم أو الـ Friend ID غير متطابقين.");
      }
      rec.passwordHash = passHash;
      this._saveLocalUsers(users);
      return true;
    }

    async saveToCloud(saveData, force = false) {
      if (!this.user) return false;
      const now = Date.now();
      if (!force && now - this._lastCloudSyncAt < 8000) return false;
      this._lastCloudSyncAt = now;

      if (this.isCloudConfigured()) {
        await this._sbFetch(`osta_accounts?id=eq.${encodeURIComponent(this.user.id)}`, {
          method: "PATCH",
          body: JSON.stringify({
            save_data: saveData,
            friends: this.user.friends || [],
            updated_at: new Date().toISOString(),
          }),
        });
        return true;
      }

      const users = this._loadLocalUsers();
      const rec = users[this.user.username.toLowerCase()];
      if (rec) {
        rec.saveData = saveData;
        rec.friends = this.user.friends || [];
        this._saveLocalUsers(users);
      }
      return true;
    }

    async loadFromCloud() {
      if (!this.user) return null;
      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(
          `osta_accounts?id=eq.${encodeURIComponent(this.user.id)}&select=save_data,friends`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        if (row && Array.isArray(row.friends)) {
          this.user.friends = row.friends;
          this._saveSession();
        }
        return row ? row.save_data : null;
      }
      const users = this._loadLocalUsers();
      const rec = users[this.user.username.toLowerCase()];
      return rec ? rec.saveData : null;
    }

    async addFriendById(friendIdInput) {
      if (!this.user) throw new Error("سجّل دخول الأول عشان تضيف أصدقاء.");
      const targetId = String(friendIdInput || "").trim().toUpperCase();
      if (!/^OK-\d{6}$/.test(targetId)) {
        throw new Error("صيغة الـ ID غير صحيحة (مثال: OK-482910).");
      }
      if (targetId === this.user.friendId) {
        throw new Error("ما ينفعش تضيف نفسك!");
      }
      const currentFriends = Array.isArray(this.user.friends) ? this.user.friends : [];
      if (currentFriends.some((f) => f.friendId === targetId)) {
        throw new Error("الصديق ده مضاف بالفعل!");
      }

      let foundName = "";
      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(
          `osta_accounts?friend_id=eq.${encodeURIComponent(targetId)}&select=username,friend_id`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        if (!row) throw new Error("مفيش لاعب بالـ ID ده.");
        foundName = row.username;
      } else {
        const users = this._loadLocalUsers();
        const match = Object.values(users).find((u) => u.friendId === targetId);
        foundName = match ? match.username : `أسطى (${targetId})`;
      }

      const nextFriends = [...currentFriends, { friendId: targetId, username: foundName }];
      this.user.friends = nextFriends;
      this._saveSession();
      await this.saveToCloud(null, true).catch(() => {});
      return nextFriends;
    }
  }

  return CloudAccountManager;
})();
