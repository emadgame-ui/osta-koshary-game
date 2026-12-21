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

  function generateRecoveryCode() {
    const num = Math.floor(100000 + Math.random() * 900000);
    return `REC-${num}`;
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
      const recoveryCode = generateRecoveryCode();
      const savePayload = { ...(initialSave || {}), _recoveryCode: recoveryCode };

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
            save_data: savePayload,
            friends: [],
          }),
        });
        const row = Array.isArray(created) ? created[0] : created;
        this.user = {
          id: row.id,
          username: row.username,
          friendId: row.friend_id,
          recoveryCode,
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
        recoveryCode,
        saveData: savePayload,
        friends: [],
      };
      this._saveLocalUsers(users);
      this.user = {
        id: users[key].id,
        username: cleanName,
        friendId,
        recoveryCode,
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
        const recCode = (row.save_data && row.save_data._recoveryCode) || generateRecoveryCode();
        this.user = {
          id: row.id,
          username: row.username,
          friendId: row.friend_id,
          recoveryCode: recCode,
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
        recoveryCode: rec.recoveryCode || (rec.saveData && rec.saveData._recoveryCode) || "",
        friends: Array.isArray(rec.friends) ? rec.friends : [],
      };
      this._saveSession();
      return { user: this.user, saveData: rec.saveData || null };
    }

    logout() {
      this.user = null;
      this._saveSession();
    }

    async resetPassword(username, recoveryInput, newPassword) {
      const cleanName = String(username || "").trim();
      const recCode = String(recoveryInput || "").trim().toUpperCase();
      const pass = String(newPassword || "");
      if (cleanName.length < 3 || !/^REC-\d{6}$/.test(recCode) || pass.length < 4) {
        throw new Error("تأكد من اسم المستخدم، كود الاسترجاع السري (REC-123456)، وكلمة سر جديدة (4 أحرف على الأقل).");
      }
      const passHash = simpleHash(pass);

      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(
          `osta_accounts?username=eq.${encodeURIComponent(cleanName)}&select=id,save_data`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        const storedRec = row && row.save_data ? String(row.save_data._recoveryCode || "").toUpperCase() : "";
        if (!row || !storedRec || storedRec !== recCode) {
          throw new Error("اسم المستخدم أو كود الاسترجاع السري غير صحيح.");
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
      const storedRec = rec ? String(rec.recoveryCode || (rec.saveData && rec.saveData._recoveryCode) || "").toUpperCase() : "";
      if (!rec || !storedRec || storedRec !== recCode) {
        throw new Error("اسم المستخدم أو كود الاسترجاع السري غير صحيح.");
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

      const body = {
        friends: this.user.friends || [],
        updated_at: new Date().toISOString(),
      };
      if (saveData && typeof saveData === "object") {
        body.save_data = {
          ...saveData,
          _recoveryCode: this.user.recoveryCode || saveData._recoveryCode || generateRecoveryCode(),
        };
      }

      if (this.isCloudConfigured()) {
        await this._sbFetch(`osta_accounts?id=eq.${encodeURIComponent(this.user.id)}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });
        return true;
      }

      const users = this._loadLocalUsers();
      const rec = users[this.user.username.toLowerCase()];
      if (rec) {
        if (body.save_data) rec.saveData = body.save_data;
        rec.friends = this.user.friends || [];
        this._saveLocalUsers(users);
      }
      return true;
    }

    async refreshFriends() {
      if (!this.user) return [];
      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(
          `osta_accounts?id=eq.${encodeURIComponent(this.user.id)}&select=friends`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        if (row && Array.isArray(row.friends)) {
          this.user.friends = row.friends;
          this._saveSession();
        }
      }
      return this.user.friends || [];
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
          `osta_accounts?friend_id=eq.${encodeURIComponent(targetId)}&select=id,username,friend_id,friends`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        if (!row) throw new Error("مفيش لاعب بالـ ID ده.");
        foundName = row.username;

        // Send incoming pending request to target player
        const targetFriends = Array.isArray(row.friends) ? row.friends : [];
        if (!targetFriends.some((f) => f.friendId === this.user.friendId)) {
          targetFriends.push({
            friendId: this.user.friendId,
            username: this.user.username,
            status: "pending_in",
          });
          await this._sbFetch(`osta_accounts?id=eq.${encodeURIComponent(row.id)}`, {
            method: "PATCH",
            body: JSON.stringify({ friends: targetFriends }),
          });
        }
      } else {
        const users = this._loadLocalUsers();
        const match = Object.values(users).find((u) => u.friendId === targetId);
        foundName = match ? match.username : `أسطى (${targetId})`;
        if (match) {
          match.friends = Array.isArray(match.friends) ? match.friends : [];
          if (!match.friends.some((f) => f.friendId === this.user.friendId)) {
            match.friends.push({
              friendId: this.user.friendId,
              username: this.user.username,
              status: "pending_in",
            });
            this._saveLocalUsers(users);
          }
        }
      }

      const nextFriends = [
        ...currentFriends,
        { friendId: targetId, username: foundName, status: "pending_out" },
      ];
      this.user.friends = nextFriends;
      this._saveSession();
      await this.saveToCloud(null, true).catch(() => {});
      return nextFriends;
    }

    async respondFriendRequest(targetFriendId, accept) {
      if (!this.user) return [];
      const list = Array.isArray(this.user.friends) ? [...this.user.friends] : [];
      const idx = list.findIndex((f) => f.friendId === targetFriendId);
      if (idx === -1) return list;

      if (accept) {
        list[idx] = { ...list[idx], status: "accepted" };
      } else {
        list.splice(idx, 1);
      }
      this.user.friends = list;
      this._saveSession();
      await this.saveToCloud(null, true).catch(() => {});

      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(
          `osta_accounts?friend_id=eq.${encodeURIComponent(targetFriendId)}&select=id,friends`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        if (row) {
          let otherList = Array.isArray(row.friends) ? [...row.friends] : [];
          if (accept) {
            const oIdx = otherList.findIndex((f) => f.friendId === this.user.friendId);
            if (oIdx !== -1) otherList[oIdx] = { ...otherList[oIdx], status: "accepted" };
            else otherList.push({ friendId: this.user.friendId, username: this.user.username, status: "accepted" });
          } else {
            otherList = otherList.filter((f) => f.friendId !== this.user.friendId);
          }
          await this._sbFetch(`osta_accounts?id=eq.${encodeURIComponent(row.id)}`, {
            method: "PATCH",
            body: JSON.stringify({ friends: otherList }),
          });
        }
      }
      return list;
    }
  }

  return CloudAccountManager;
})();
