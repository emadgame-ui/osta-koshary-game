/**
 * cloud_accounts.js
 * Account system, unique Friend IDs (OK-XXXXXX), Add Friend by ID,
 * and Cloud Save / Restore (supports Supabase REST API + local fallback).
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.CloudAccounts = (function () {
  const SESSION_KEY = "ostaKosharyCloudSession_v1";
  const LOCAL_USERS_KEY = "ostaKosharyLocalUsers_v1";

  function msg(ar, en) {
    return window.KosharyShop.I18n && window.KosharyShop.I18n.getLang() === "en" ? en : ar;
  }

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
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      try {
        const m = document.cookie.match(/(?:^|;\s*)ostaKosharySession_v1=([^;]+)/);
        if (m && m[1]) {
          const parsed = JSON.parse(decodeURIComponent(m[1]));
          try {
            localStorage.setItem(SESSION_KEY, JSON.stringify(parsed));
          } catch (_) {}
          return parsed;
        }
      } catch (_) {}
      return null;
    }

    _saveSession() {
      try {
        if (this.user) localStorage.setItem(SESSION_KEY, JSON.stringify(this.user));
        else localStorage.removeItem(SESSION_KEY);
      } catch (_) {}
      try {
        if (this.user) {
          const slim = {
            id: this.user.id,
            username: this.user.username,
            friendId: this.user.friendId,
            email: this.user.email || "",
            friends: Array.isArray(this.user.friends) ? this.user.friends : [],
          };
          document.cookie = `ostaKosharySession_v1=${encodeURIComponent(JSON.stringify(slim))}; max-age=31536000; path=/; SameSite=Lax`;
        } else {
          document.cookie = "ostaKosharySession_v1=; max-age=0; path=/; SameSite=Lax";
        }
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

    async sendEmailOtp(email) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new Error(msg("أدخل إيميل صحيح أولاً.", "Enter a valid email first."));
      }
      if (!this.isCloudConfigured()) {
        throw new Error(msg("إرسال كود الإيميل يتطلب الاتصال بالسحابة (Supabase).", "Sending email codes requires Cloud connection (Supabase)."));
      }
      const { url, key } = this._getCloudConfig();
      const res = await fetch(`${url}/auth/v1/otp`, {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: cleanEmail, create_user: true }),
      });
      if (!res.ok) {
        if (res.status === 429) {
          throw new Error(msg("وصلت للحد الأقصى لإرسال الإيميلات في الخطة المجانية (رسالتين كل ساعة). استنى شوية أو اربط SMTP مجاني في Supabase.", "Email rate limit reached on the free plan (2 emails/hour). Wait a bit or link custom SMTP in Supabase."));
        }
        const err = await res.json().catch(() => ({}));
        throw new Error(err.msg || err.message || err.error_description || msg(`تعذر إرسال الكود (${res.status}).`, `Failed to send code (${res.status}).`));
      }
      return true;
    }

    async verifyEmailOtp(email, code) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      const token = String(code || "").trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || token.length < 6) {
        throw new Error(msg("أدخل الإيميل وكود التحقق المكوّن من 6 أرقام.", "Enter your email and the 6-digit verification code."));
      }
      const { url, key } = this._getCloudConfig();
      const res = await fetch(`${url}/auth/v1/verify`, {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: cleanEmail, token, type: "email" }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.msg || err.error_description || msg("الكود غير صحيح أو منتهي الصلاحية.", "Invalid or expired verification code."));
      }
      return true;
    }

    async register(username, password, initialSave = null, email = "", otpCode = "") {
      const cleanName = String(username || "").trim();
      const cleanEmail = String(email || "").trim().toLowerCase();
      const pass = String(password || "");
      if (cleanName.length < 3 || pass.length < 4) {
        throw new Error(msg("اسم المستخدم 3 أحرف على الأقل وكلمة السر 4 أحرف على الأقل.", "Username must be at least 3 characters and password at least 4 characters."));
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new Error(msg("الإيميل إجباري — أدخل إيميل صحيح.", "Email is required — enter a valid email."));
      }
      if (this.isCloudConfigured()) {
        await this.verifyEmailOtp(cleanEmail, otpCode);
      }
      const passHash = simpleHash(pass);
      const friendId = generateFriendId();
      const savePayload = { ...(initialSave || {}), _email: cleanEmail };

      if (this.isCloudConfigured()) {
        const existing = await this._sbFetch(
          `osta_accounts?username=eq.${encodeURIComponent(cleanName)}&select=id`
        );
        if (Array.isArray(existing) && existing.length > 0) {
          throw new Error(msg("اسم المستخدم مسجل بالفعل!", "Username is already taken!"));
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
          email: cleanEmail,
          friends: Array.isArray(row.friends) ? row.friends : [],
        };
        this._saveSession();
        return this.user;
      }

      const users = this._loadLocalUsers();
      const key = cleanName.toLowerCase();
      if (users[key]) throw new Error(msg("اسم المستخدم مسجل بالفعل!", "Username is already taken!"));
      users[key] = {
        id: `local_${Date.now()}`,
        username: cleanName,
        passwordHash: passHash,
        friendId,
        saveData: savePayload,
        friends: [],
      };
      this._saveLocalUsers(users);
      this.user = {
        id: users[key].id,
        username: cleanName,
        friendId,
        email: cleanEmail,
        friends: [],
      };
      this._saveSession();
      return this.user;
    }

    async login(username, password, email = "") {
      const cleanName = String(username || "").trim();
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new Error(msg("الإيميل إجباري عند تسجيل الدخول.", "Email is required when logging in."));
      }
      const passHash = simpleHash(String(password || ""));

      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(
          `osta_accounts?username=eq.${encodeURIComponent(cleanName)}&select=*`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        const rowEmail = row && row.save_data ? String(row.save_data._email || "").toLowerCase() : "";
        if (!row || row.password_hash !== passHash || (rowEmail && rowEmail !== cleanEmail)) {
          throw new Error(msg("اسم المستخدم أو الإيميل أو كلمة السر غير صحيحة.", "Incorrect username, email, or password."));
        }
        const savedEmail = (row.save_data && row.save_data._email) || "";
        this.user = {
          id: row.id,
          username: row.username,
          friendId: row.friend_id,
          email: savedEmail,
          friends: Array.isArray(row.friends) ? row.friends : [],
        };
        this._saveSession();
        return { user: this.user, saveData: row.save_data || null };
      }

      const users = this._loadLocalUsers();
      const rec = users[cleanName.toLowerCase()];
      if (!rec || rec.passwordHash !== passHash) {
        throw new Error(msg("اسم المستخدم أو كلمة السر غير صحيحة.", "Incorrect username or password."));
      }
      this.user = {
        id: rec.id,
        username: rec.username,
        friendId: rec.friendId,
        email: (rec.saveData && rec.saveData._email) || "",
        friends: Array.isArray(rec.friends) ? rec.friends : [],
      };
      this._saveSession();
      return { user: this.user, saveData: rec.saveData || null };
    }

    logout() {
      this.user = null;
      this._saveSession();
    }

    loginWithGoogle() {
      if (!this.isCloudConfigured()) {
        throw new Error(msg("تسجيل جوجل يتطلب ربط Supabase.", "Google sign-in requires Supabase configuration."));
      }
      if (window.location.protocol === "file:") {
        throw new Error(msg("تسجيل جوجل يعمل على رابط الموقع (GitHub Pages / HTTPS) وليس من ملف محلي (file://).", "Google sign-in works on HTTPS / GitHub Pages, not from local file:// URLs."));
      }
      const { url } = this._getCloudConfig();
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      window.location.href = `${url}/auth/v1/authorize?provider=google&response_type=token&redirect_to=${encodeURIComponent(redirectTo)}`;
    }

    async handleGoogleCallback(initialSave = null) {
      if (!this.isCloudConfigured()) return null;
      const hash = window.location.hash || "";
      const search = window.location.search || "";
      const hashParams = new URLSearchParams(hash.replace(/^#/, ""));
      const queryParams = new URLSearchParams(search.replace(/^\?/, ""));
      const oauthErr =
        hashParams.get("error_description") ||
        queryParams.get("error_description") ||
        hashParams.get("error") ||
        queryParams.get("error");
      if (oauthErr) {
        try {
          history.replaceState(null, "", window.location.pathname);
        } catch (_) {}
        throw new Error(oauthErr);
      }

      if (!hash.includes("access_token=")) return null;
      const token = hashParams.get("access_token");
      if (!token) return null;

      try {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } catch (_) {}

      const { url, key } = this._getCloudConfig();
      const uRes = await fetch(`${url}/auth/v1/user`, {
        headers: { apikey: key, Authorization: `Bearer ${token}` },
      });
      if (!uRes.ok) {
        throw new Error(msg("فشل التحقق من جلسة جوجل.", "Failed to verify Google session."));
      }
      const gUser = await uRes.json();
      const email = String(
        (gUser && (gUser.email || (gUser.user_metadata && gUser.user_metadata.email))) || ""
      )
        .trim()
        .toLowerCase();
      if (!email) {
        throw new Error(msg("لم يتم استلام الإيميل من حساب جوجل.", "No email was received from the Google account."));
      }

      const baseName = String(
        (gUser.user_metadata && (gUser.user_metadata.full_name || gUser.user_metadata.name)) ||
          email.split("@")[0] ||
          "osta_google"
      )
        .replace(/[^\w\u0600-\u06FF]/g, "_")
        .slice(0, 20);

      // Look up existing account by _email inside save_data, or create one
      const allRows = await this._sbFetch(`osta_accounts?select=*`);
      const existing = Array.isArray(allRows)
        ? allRows.find((r) => r.save_data && String(r.save_data._email || "").toLowerCase() === email)
        : null;

      if (existing) {
        this.user = {
          id: existing.id,
          username: existing.username,
          friendId: existing.friend_id,
          email,
          friends: Array.isArray(existing.friends) ? existing.friends : [],
        };
        this._saveSession();
        return { user: this.user, saveData: existing.save_data || null };
      }

      const friendId = generateFriendId();
      const uniqueName = `${baseName}_${friendId.slice(-3)}`;
      const savePayload = { ...(initialSave || {}), _email: email };
      const created = await this._sbFetch("osta_accounts", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          username: uniqueName,
          password_hash: simpleHash(`google_${token.slice(0, 16)}`),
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
        email,
        friends: [],
      };
      this._saveSession();
      return { user: this.user, saveData: savePayload };
    }

    async linkEmail(emailInput, currentSave = null) {
      if (!this.user) throw new Error(msg("سجّل دخول الأول.", "Log in first."));
      const cleanEmail = String(emailInput || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        throw new Error(msg("اكتب إيميل صحيح.", "Enter a valid email."));
      }
      this.user.email = cleanEmail;
      this._saveSession();
      await this.saveToCloud(currentSave || {}, true);
      return cleanEmail;
    }

    async resetPassword(emailInput, otpCode, newPassword) {
      const emailLower = String(emailInput || "").trim().toLowerCase();
      const pass = String(newPassword || "");
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower);
      if (!isEmail || pass.length < 4) {
        throw new Error(msg("أدخل الإيميل المربوط، كود التحقق، وكلمة سر جديدة (4+ أحرف).", "Enter your linked email, verification code, and a new password (4+ chars)."));
      }
      const passHash = simpleHash(pass);

      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(`osta_accounts?select=id,save_data`);
        const row = Array.isArray(rows)
          ? rows.find((r) => r.save_data && String(r.save_data._email || "").toLowerCase() === emailLower)
          : null;
        if (!row) {
          throw new Error(msg("لا يوجد حساب مربوط بهذا الإيميل.", "No account is linked to this email."));
        }
        await this.verifyEmailOtp(emailLower, otpCode);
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
      const rec = Object.values(users).find(
        (u) => u.saveData && String(u.saveData._email || "").toLowerCase() === emailLower
      );
      if (!rec) {
        throw new Error(msg("لا يوجد حساب مربوط بهذا الإيميل.", "No account is linked to this email."));
      }
      rec.passwordHash = passHash;
      this._saveLocalUsers(users);
      return true;
    }

    async saveToCloud(saveData, force = false) {
      if (!this.user) return false;
      this._pendingSaveData = saveData || this._pendingSaveData;
      if (!force) {
        clearTimeout(this._saveDebounceTimer);
        this._saveDebounceTimer = setTimeout(() => {
          this.saveToCloud(this._pendingSaveData, true).catch(() => {});
        }, 1200);
        return true;
      }
      clearTimeout(this._saveDebounceTimer);
      this._lastCloudSyncAt = Date.now();

      const body = {
        friends: this.user.friends || [],
        updated_at: new Date().toISOString(),
      };
      if (saveData && typeof saveData === "object") {
        body.save_data = {
          ...saveData,
          _email: this.user.email || saveData._email || "",
        };
      }

      if (this.isCloudConfigured()) {
        await this._sbFetch(`osta_accounts?id=eq.${encodeURIComponent(this.user.id)}`, {
          method: "PATCH",
          body: JSON.stringify(body),
          keepalive: true,
        });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("osta:cloudSaved"));
        }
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
      if (!this.user) throw new Error(msg("سجّل دخول الأول عشان تضيف أصدقاء.", "Log in first to add friends."));
      const targetId = String(friendIdInput || "").trim().toUpperCase();
      if (!/^OK-\d{6}$/.test(targetId)) {
        throw new Error(msg("صيغة الـ ID غير صحيحة (مثال: OK-482910).", "Invalid ID format (example: OK-482910)."));
      }
      if (targetId === this.user.friendId) {
        throw new Error(msg("ما ينفعش تضيف نفسك!", "You can't add yourself!"));
      }
      const currentFriends = Array.isArray(this.user.friends) ? this.user.friends : [];
      if (currentFriends.some((f) => f.friendId === targetId)) {
        throw new Error(msg("الصديق ده مضاف بالفعل!", "This friend is already added!"));
      }

      let foundName = "";
      if (this.isCloudConfigured()) {
        const rows = await this._sbFetch(
          `osta_accounts?friend_id=eq.${encodeURIComponent(targetId)}&select=id,username,friend_id,friends`
        );
        const row = Array.isArray(rows) ? rows[0] : null;
        if (!row) throw new Error(msg("مفيش لاعب بالـ ID ده.", "No player found with that ID."));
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
        foundName = match ? match.username : msg(`أسطى (${targetId})`, `Osta (${targetId})`);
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

    async fetchGlobalLeaderboard(limit = 10) {
      const normalizeRow = (r) => {
        const sd = (r && (r.save_data || r.saveData)) || {};
        const cash = Math.max(0, Math.round(Number(sd.bestCash || sd.totalCash || sd.wallet || 0)));
        const day = Math.max(1, Math.round(Number(sd.day || 1)));
        const combo = Math.max(0, Math.round(Number((sd.stats && sd.stats.bestCombo) || sd.bestCombo || 0)));
        const rp = Math.max(0, Math.round(Number((sd.superFx && sd.superFx.rankRP) || sd.rankRP || 0)));
        return {
          username: String(r.username || "Player"),
          friendId: String(r.friend_id || r.friendId || ""),
          cash,
          day,
          combo,
          rp,
        };
      };

      let entries = [];
      if (this.isCloudConfigured()) {
        try {
          const rows = await this._sbFetch(`osta_accounts?select=username,friend_id,save_data&limit=100`);
          if (Array.isArray(rows)) {
            entries = rows.map(normalizeRow);
          }
        } catch (_) {}
      }
      if (entries.length === 0) {
        const localUsers = this._loadLocalUsers();
        entries = Object.values(localUsers).map((u) =>
          normalizeRow({ username: u.username, friend_id: u.friendId, save_data: u.saveData })
        );
      }
      entries.sort((a, b) => b.cash - a.cash || b.combo - a.combo || b.day - a.day);
      return entries.slice(0, limit);
    }
  }

  return CloudAccountManager;
})();
