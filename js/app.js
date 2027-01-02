      const KEY = "hl1",
        $ = (s) => document.querySelector(s),
        v = (i) => document.getElementById(i).value,
        esc = (s) =>
          String(s ?? "").replace(
            /[&<>"]/g,
            (c) =>
              ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
          ),
        td = (d = new Date()) =>
          new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10),
        ago = (n) => td(new Date(Date.now() - n * 864e5)),
        last = (n) => [...Array(n)].map((_, i) => ago(n - 1 - i)),
        id = () => Math.random().toString(36).slice(2, 9),
        pad = (n) => String(n).padStart(2, 0),
        sel = (i, d = 3) =>
          `<select id=${i}>${[1, 2, 3, 4, 5].map((n) => `<option ${n == d ? "selected" : ""}>${n}</option>`).join("")}</select>`;
      const D = {
        habits: [],
        hl: {},
        notes: {},
        food: [],
        favs: [],
        money: [],
        moneyCategories: [
          "Bills",
          "Subscriptions",
          "Food & Drink",
          "Groceries",
          "Health",
          "Shopping",
          "Transport",
          "Entertainment",
          "Travel",
          "Gifts",
          "Income",
          "Other",
        ].map((name) => ({
          id: name.toLowerCase().replace(/[^a-z0-9]+/g, "_"),
          name,
        })),
        bills: [],
        books: { j: [], m: [] },
        tasks: [],
        taskCategories: [{ id: "general", name: "General" }],
        brainDump: {
          days: {},
          postits: { call: [], buy: [], message: [], check: [], other: [] },
        },
        doneTasks: [],
        rewards: [],
        claimedRewards: [],
        pts: 0,
        claimed: 0,
        xp: 0,
        focus: {},
        plan: {},
        mj: {},
        affs: [],
        vg: [],
        wins: [],
        tdn: {},
        detBudget: { date: "", items: [] },
        water: {},
        prof: { name: "", img: "", birthday: "" },
        weatherLoc: { name: "Bangkok", lat: 13.7563, lon: 100.5018, useGps: false },
        dailyBriefs: {},
        rereadNotes: [],
        bud: {},
        goals: { k: 2000, p: 100, c: 250, f: 65, s: 30, na: 2300, po: 3500, ch: 300, bw: 0, ht: 0, mgoal: "muscle", w: 8 },
        tv: [],
        radio: [],
        pos: {},
        size: {},
        labelPos: {},
        labelFont: {},
        labelHide: {},
        hideF: {},
        roomMap: {},
        darkMode: false,
        energy: 80,
        guide: { dismissedDate: "", lastShownDate: "" },
        reminder: { enabled: false, time: "18:00", lastDate: "" },
        calRep: [],
        yearPlan: {},
        visionBoards: { monthly: {}, yearly: {} },
        driveAutoSync: true,
        ifThen: [],
        manifestations: [],
        wishCart: [],
        wishWage: { daily: 300, food: 150, transport: 60 },
        notesList: [],
        oneThing: {
          date: "",
          mode: "auto",
          refId: "",
          customText: "",
          done: false,
          skipIdx: 0,
          doneTitle: "",
        },
        otHidden: false,
        lastVisitDate: "",
        weeklyRecapSeenWeek: "",
        statFix: null,
        period: { cycles: [], len: 28, plen: 5, daily: {} },
        presets: [],
        timer: { f: 25, b: 5 },
        zo: [],
        zoGym: [],
        rb: [],
        t: 0,
      };
      let S = { ...D, ...JSON.parse(localStorage[KEY] || "{}") },
        tm,
        cur,
        curF,
        dirty = 0,
        revision = 0,
        syncMsg = "",
        driveAccessToken = null,
        driveUser = null,
        driveStorageQuota = null,
        driveBusy = false,
        driveSigningIn = false,
        driveMsg = "",
        driveLastSync = "",
        lastLocalSaveLabel = "",
        drivePushTimer = null,
        driveVisionTimer = null,
        driveSyncInFlight = false,
        driveSyncPending = false,
        driveVisionPending = false,
        driveTokenClient = null,
        driveLinked = false,
        driveEmail = "",
        gcalEventsByDate = {},
        gcalLoading = false,
        gcalMsg = "",
        pendingDriveAction = null;
      const applyTheme = () => {
        document.documentElement.dataset.theme = S.darkMode ? "dark" : "light";
      };
      applyTheme();
      try {
        driveLastSync = localStorage.getItem(KEY + "_gdrive_sync") || "";
        driveLinked = localStorage.getItem(KEY + "_gdrive_linked") === "1";
        driveEmail = localStorage.getItem(KEY + "_gdrive_email") || "";
      } catch {}
      const ensureHomePreferences = () => {
        S.prof = { ...D.prof, ...(S.prof || {}) };
        S.weatherLoc = { ...D.weatherLoc, ...(S.weatherLoc || {}) };
        if (!S.dailyBriefs || typeof S.dailyBriefs !== "object") S.dailyBriefs = {};
        if (!Array.isArray(S.rereadNotes)) S.rereadNotes = [];
        else if (S.rereadNotes === D.rereadNotes) S.rereadNotes = [];
        S.guide = { ...D.guide, ...(S.guide || {}) };
        S.reminder = { ...D.reminder, ...(S.reminder || {}) };
        if (!S.hideF || typeof S.hideF !== "object") S.hideF = {};
        if (!S.roomMap || typeof S.roomMap !== "object") S.roomMap = {};
        if (typeof S.energy !== "number" || Number.isNaN(S.energy)) S.energy = 80;
        S.energy = Math.max(0, Math.min(100, Math.round(S.energy)));
        S.darkMode = !!S.darkMode;
        if (!Array.isArray(S.notesList)) S.notesList = [];
        else if (S.notesList === D.notesList) S.notesList = [];
        if (!S.oneThing || typeof S.oneThing !== "object")
          S.oneThing = { ...D.oneThing };
        else S.oneThing = { ...D.oneThing, ...S.oneThing };
      };
      ensureHomePreferences();
      const ensureNotesList = () => {
        if (!Array.isArray(S.notesList)) S.notesList = [];
        else if (S.notesList === D.notesList) S.notesList = [];
        return S.notesList;
      };
      const ensureWeatherLoc = () => {
        if (!S.weatherLoc || typeof S.weatherLoc !== "object")
          S.weatherLoc = { ...D.weatherLoc };
        return S.weatherLoc;
      };
      const ensureRereadNotes = () => {
        if (!Array.isArray(S.rereadNotes)) S.rereadNotes = [];
        else if (S.rereadNotes === D.rereadNotes) S.rereadNotes = [];
        return S.rereadNotes;
      };
      const zodiacFromDate = (dStr) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dStr || ""))) return null;
        const m = +dStr.slice(5, 7),
          d = +dStr.slice(8, 10),
          signs = [
            ["Capricorn", "♑", [1, 19]],
            ["Aquarius", "♒", [2, 18]],
            ["Pisces", "♓", [3, 20]],
            ["Aries", "♈", [4, 19]],
            ["Taurus", "♉", [5, 20]],
            ["Gemini", "♊", [6, 20]],
            ["Cancer", "♋", [7, 22]],
            ["Leo", "♌", [8, 22]],
            ["Virgo", "♍", [9, 22]],
            ["Libra", "♎", [10, 22]],
            ["Scorpio", "♏", [11, 21]],
            ["Sagittarius", "♐", [12, 21]],
            ["Capricorn", "♑", [12, 31]],
          ];
        const found = signs.find(([_, __, [sm, sd]]) => m < sm || (m === sm && d <= sd));
        return found ? { name: found[0], icon: found[1], label: `${found[1]} ${found[0]}` } : null;
      };
      const ensureOneThing = () => {
        const today = td();
        if (!S.oneThing || typeof S.oneThing !== "object")
          S.oneThing = { ...D.oneThing, date: today };
        if (S.oneThing.date !== today) {
          S.oneThing = {
            date: today,
            mode: "auto",
            refId: "",
            customText: "",
            done: false,
            skipIdx: 0,
            doneTitle: "",
          };
        }
        return S.oneThing;
      };
      const weekStartOf = (dStr = td()) => {
        const d = new Date(dStr + "T12:00:00");
        d.setDate(d.getDate() - d.getDay());
        return td(d);
      };
      const trimHistory =
        (S.doneTasks || []).length > 50 ||
        (S.claimedRewards || []).length > 50;
      S.doneTasks = (S.doneTasks || []).slice(-50);
      S.claimedRewards = (S.claimedRewards || []).slice(-50);
      if (trimHistory) localStorage[KEY] = JSON.stringify(S);
      // Firestore rejects undefined field values; the add-on can create them, so strip them.
      const clean = (o) => {
          if (Array.isArray(o))
            return o.map((x) => (x === undefined ? null : clean(x)));
          if (o && typeof o === "object")
            return Object.fromEntries(
              Object.entries(o)
                .filter(([, x]) => x !== undefined)
                .map(([k, x]) => [k, clean(x)]),
            );
          return o;
        },
        // ---- Full-resolution local Vision Board photo store (IndexedDB + in-memory cache)
        VISION_HD_DB = "wonderland_vision_hd",
        VISION_HD_STORE = "photos",
        VISION_HD_MAX_FILE_BYTES = 12 * 1024 * 1024,
        visionHdCache = new Map(),
        visionHdLoading = new Set(),
        visionHdDbPromise = () =>
          new Promise((resolve, reject) => {
            if (typeof indexedDB === "undefined") {
              return reject(new Error("IndexedDB unavailable"));
            }
            const req = indexedDB.open(VISION_HD_DB, 1);
            req.onupgradeneeded = () => {
              const db = req.result;
              if (!db.objectStoreNames.contains(VISION_HD_STORE))
                db.createObjectStore(VISION_HD_STORE);
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error || new Error("IndexedDB error"));
          }),
        putVisionHdLocal = async (hdId, dataUrl) => {
          if (!hdId || !dataUrl) return;
          visionHdCache.set(hdId, dataUrl);
          try {
            const db = await visionHdDbPromise();
            await new Promise((resolve, reject) => {
              const tx = db.transaction(VISION_HD_STORE, "readwrite");
              tx.objectStore(VISION_HD_STORE).put(dataUrl, hdId);
              tx.oncomplete = resolve;
              tx.onerror = () => reject(tx.error);
            });
          } catch (e) {
            console.warn("Vision HD local cache write failed:", e);
          }
        },
        getVisionHdLocal = async (hdId) => {
          if (!hdId) return "";
          if (visionHdCache.has(hdId)) return visionHdCache.get(hdId);
          try {
            const db = await visionHdDbPromise();
            const val = await new Promise((resolve, reject) => {
              const tx = db.transaction(VISION_HD_STORE, "readonly");
              const req = tx.objectStore(VISION_HD_STORE).get(hdId);
              req.onsuccess = () => resolve(req.result || "");
              req.onerror = () => reject(req.error);
            });
            if (val) visionHdCache.set(hdId, val);
            return val;
          } catch {
            return "";
          }
        },
        deleteVisionHdLocal = async (hdId) => {
          if (!hdId) return;
          visionHdCache.delete(hdId);
          try {
            const db = await visionHdDbPromise();
            await new Promise((resolve, reject) => {
              const tx = db.transaction(VISION_HD_STORE, "readwrite");
              tx.objectStore(VISION_HD_STORE).delete(hdId);
              tx.oncomplete = resolve;
              tx.onerror = () => reject(tx.error);
            });
          } catch {}
        },
        pruneVisionHdLocal = async (boards) => {
          const keep = collectVisionHdIds(boards);
          try {
            const db = await visionHdDbPromise();
            const keys = await new Promise((resolve, reject) => {
              const tx = db.transaction(VISION_HD_STORE, "readonly");
              const req = tx.objectStore(VISION_HD_STORE).getAllKeys();
              req.onsuccess = () => resolve(req.result || []);
              req.onerror = () => reject(req.error);
            });
            const stale = keys.filter((k) => !keep.has(String(k)));
            if (!stale.length) return;
            await new Promise((resolve, reject) => {
              const tx = db.transaction(VISION_HD_STORE, "readwrite");
              const st = tx.objectStore(VISION_HD_STORE);
              stale.forEach((k) => {
                visionHdCache.delete(String(k));
                st.delete(k);
              });
              tx.oncomplete = resolve;
              tx.onerror = () => reject(tx.error);
            });
          } catch {}
        },
        collectVisionHdIds = (boards) => {
          const ids = new Set();
          ["monthly", "yearly"].forEach((mode) => {
            Object.values(boards?.[mode] || {}).forEach((pictures) => {
              if (!Array.isArray(pictures)) return;
              pictures.forEach((pic) => {
                if (pic?.hdId) ids.add(String(pic.hdId));
              });
            });
          });
          return ids;
        },
        getVisionRenderSrc = (pic) => {
          if (!pic) return "";
          if (pic.hdId && visionHdCache.has(pic.hdId))
            return visionHdCache.get(pic.hdId);
          return pic.src || "";
        },
        applyVisionHdDom = (hdId, dataUrl) => {
          if (!hdId || !dataUrl) return;
          document.querySelectorAll(`img[data-vhd="${hdId}"]`).forEach((img) => {
            if (img.getAttribute("src") !== dataUrl) img.setAttribute("src", dataUrl);
          });
        },
        hydrateVisionHdIds = (hdIds) => {
          if (!Array.isArray(hdIds) || !hdIds.length) return;
          hdIds.forEach((rawId) => {
            const hdId = String(rawId || "");
            if (!hdId || visionHdCache.has(hdId) || visionHdLoading.has(hdId))
              return;
            visionHdLoading.add(hdId);
            (async () => {
              try {
                const dataUrl = await getVisionHdLocal(hdId);
                if (dataUrl) applyVisionHdDom(hdId, dataUrl);
              } finally {
                visionHdLoading.delete(hdId);
              }
            })();
          });
        },
        hydrateVisionBoardHd = (boards = S.visionBoards) => {
          hydrateVisionHdIds([...collectVisionHdIds(boards)]);
        },
        countLocalVisionPhotos = (boards = S.visionBoards) => {
          let count = 0;
          ["monthly", "yearly"].forEach((mode) => {
            Object.values(boards?.[mode] || {}).forEach((pictures) => {
              if (!Array.isArray(pictures)) return;
              pictures.forEach((p) => {
                if (p?.src || p?.hdId) count++;
              });
            });
          });
          return count;
        },
        // ---- Google Drive + Read-Only Calendar (pure GIS OAuth; token strictly in memory)
        DRIVE_SCOPES = [
          "https://www.googleapis.com/auth/drive.file",
          "https://www.googleapis.com/auth/calendar.readonly",
        ],
        DRIVE_ROOT_FOLDER = "Wonderland data",
        DRIVE_VISION_FOLDER = "Vision Board",
        DRIVE_MANIFEST_NAME = "vision-board-manifest.json",
        DRIVE_BACKUP_NAME = "wonderland-backup.json",
        DRIVE_INLINE_VISION_FIELDS = [
          "visionBoards",
          "visionBoardsInline",
          "visionBoardsPending",
          "visionPics",
          "visionUpdatedAt",
          "visionBoardsHd",
          "visionHd",
        ],
        formatQuotaHtml = () => {
          if (!driveStorageQuota || !driveStorageQuota.limit) return "";
          const limit = Number(driveStorageQuota.limit || 0),
            usage = Number(driveStorageQuota.usage || 0),
            free = Math.max(0, limit - usage),
            pct = limit > 0 ? Math.min(100, Math.round((usage / limit) * 100)) : 0,
            gb = (b) => (b / 1073741824).toFixed(2),
            isLow = pct >= 85 || free < 1073741824;
          return `<div class="gdrive-quota${isLow ? " is-low" : ""}"><span>${isLow ? "⚠️ Low Drive storage: " : "Drive storage: "}<b>${gb(usage)} / ${gb(limit)} GB</b> (${gb(free)} GB free)</span><div class="g-bar"><i style="width:${pct}%"></i></div></div>`;
        },
        driveStatusEls = () => {
          document.querySelectorAll("[data-gdrive-msg]").forEach((el) => {
            el.textContent =
              driveMsg ||
              (driveAccessToken
                ? `Connected as ${driveEmail || driveUser?.email || "Google user"} · Folder: "Wonderland data"${driveLastSync ? ` · Last sync ${driveLastSync}` : ""}`
                : "Sign in with Google to sync all data, full-quality Vision Board photos, and read-only Google Calendar.");
          });
        },
        setDriveMsg = (m) => {
          driveMsg = m;
          driveStatusEls();
        },
        markDriveSynced = () => {
          const ts = new Date().toLocaleTimeString();
          driveLastSync = ts;
          try {
            localStorage.setItem(KEY + "_gdrive_sync", ts);
          } catch {}
        },
        driveOpenConfirm = (title, detail, confirmLabel, onConfirm) => {
          pendingDriveAction = onConfirm;
          openQuickPop(`
            <div class="guide-pop" role="dialog" aria-modal="true" aria-label="${esc(title)}">
              <div class="guide-pop-head">
                <div>
                  <div class="guide-pop-kicker">Confirm action</div>
                  <b>${esc(title)}</b>
                </div>
                <button type="button" class="s" onclick="A.closeQuickPop()" aria-label="Cancel">✕</button>
              </div>
              <p class="guide-pop-detail" style="margin:8px 0">${esc(detail)}</p>
              <div class="gdrive-confirm-acts">
                <button type="button" class="g-btn sm" onclick="A.closeQuickPop()">Cancel</button>
                <button type="button" class="g-btn sm pri" onclick="A.driveConfirmOk()">${esc(confirmLabel)}</button>
              </div>
            </div>
          `, true);
        },
        googleSignInBtnHtml = (label = "Sign in with Google") => `<button type="button" class="gsi-material-button" onclick="A.driveConnect()" ${driveBusy ? "disabled" : ""}>
          <div class="gsi-material-button-state"></div>
          <div class="gsi-material-button-content-wrapper">
            <div class="gsi-material-button-icon">
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style="display:block">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                <path fill="none" d="M0 0h48v48H0z"></path>
              </svg>
            </div>
            <span class="gsi-material-button-contents">${esc(label)}</span>
          </div>
        </button>`,
        driveCardHtml = (compact = false) => {
          const signedIn = !!(driveUser || driveLinked || driveEmail);
          const hasToken = !!driveAccessToken;
          const autoOn = S.driveAutoSync !== false;
          const emailLabel = driveEmail || driveUser?.email || "Google user";
          const status =
            driveMsg ||
            (hasToken
              ? `Connected as ${emailLabel} · Folder: "Wonderland data"${driveLastSync ? ` · Last sync ${driveLastSync}` : ""}`
              : signedIn
                ? `Signed in as ${emailLabel} · Folder: "Wonderland data"${driveLastSync ? ` · Last sync ${driveLastSync}` : ""}. Tap Reconnect & Sync to refresh access.`
                : `Free cloud sync into your Google Drive folder "Wonderland data" (15 GB free) + read-only Google Calendar.${driveLastSync ? ` Last sync: ${driveLastSync}.` : ""}`);
          if (!signedIn) {
            return `<div class="gdrive-card">
              <div class="gdrive-head"><b>☁️ Google Sign-In &amp; Drive Sync</b></div>
              <div class="gdrive-status" data-gdrive-msg>${esc(status)}</div>
              <div class="gdrive-acts">${googleSignInBtnHtml("Sign in with Google")}</div>
              <small class="g-sub" style="display:block;margin-top:6px">Opens Google’s account chooser — pick any account or tap “Use another account”.</small>
            </div>`;
          }
          return `<div class="gdrive-card">
            <div class="gdrive-head"><b>☁️ Google Drive · Wonderland data${autoOn ? " · Auto" : ""}</b><span style="display:flex;gap:6px"><button type="button" class="s" onclick="A.driveSwitchAccount()" ${driveBusy ? "disabled" : ""}>Switch</button><button type="button" class="s" onclick="A.driveDisconnect()" ${driveBusy ? "disabled" : ""}>Disconnect</button></span></div>
            <div class="gdrive-status" data-gdrive-msg>${esc(status)}</div>
            ${formatQuotaHtml()}
            <div class="gdrive-acts">
              <button type="button" class="g-btn sm pri" onclick="A.driveSyncAll()" ${driveBusy ? "disabled" : ""}>${hasToken ? "↻ Sync All Now" : "↻ Reconnect & Sync"}</button>
              <button type="button" class="g-btn sm" onclick="A.driveToggleAutoSync()">${autoOn ? "Auto-sync: ON" : "Auto-sync: OFF"}</button>
              ${compact ? `<button type="button" class="g-btn sm" onclick="A.driveSaveVision()" ${driveBusy ? "disabled" : ""}>↑ Save Photos</button><button type="button" class="g-btn sm" onclick="A.driveRestoreVision()" ${driveBusy ? "disabled" : ""}>↓ Restore Photos</button>` : `<button type="button" class="g-btn sm" onclick="A.driveSaveVision()" ${driveBusy ? "disabled" : ""}>↑ Save Vision Photos</button><button type="button" class="g-btn sm" onclick="A.driveRestoreVision()" ${driveBusy ? "disabled" : ""}>↓ Restore Vision Photos</button><button type="button" class="g-btn sm" onclick="A.driveBackupAll()" ${driveBusy ? "disabled" : ""}>↑ Push App Data</button><button type="button" class="g-btn sm" onclick="A.driveRestoreAll()" ${driveBusy ? "disabled" : ""}>↓ Restore App Data</button>`}
            </div>
          </div>`;
        },
        resolveDriveConfig = async () => {
          const curCfg = window.FIREBASE_DRIVE_CONFIG || {};
          if (curCfg && curCfg.oAuthClientId) return curCfg;
          if (/(?:^|\.)github\.io$/i.test(location.hostname || "")) return null;
          try {
            const url = new URL("api/drive-config", document.baseURI);
            const res = await fetch(url.toString(), { cache: "no-store" });
            if (res.ok) {
              const fetched = await res.json();
              if (fetched && fetched.oAuthClientId) {
                window.FIREBASE_DRIVE_CONFIG = fetched;
                return fetched;
              }
            }
          } catch (e) {
            console.warn("Could not fetch /api/drive-config:", e);
          }
          return null;
        },
        loadGisScript = () =>
          new Promise((resolve) => {
            if (window.google?.accounts?.oauth2) return resolve(true);
            const existing = document.querySelector('script[data-gis="1"]');
            if (existing) {
              existing.addEventListener("load", () => resolve(!!window.google?.accounts?.oauth2), { once: true });
              existing.addEventListener("error", () => resolve(false), { once: true });
              return;
            }
            const s = document.createElement("script");
            s.src = "https://accounts.google.com/gsi/client";
            s.async = true;
            s.defer = true;
            s.dataset.gis = "1";
            s.onload = () => resolve(!!window.google?.accounts?.oauth2);
            s.onerror = () => resolve(false);
            document.head.appendChild(s);
          }),
        setDriveEmail = (email) => {
          driveEmail = String(email || "").trim();
          try {
            if (driveEmail) localStorage.setItem(KEY + "_gdrive_email", driveEmail);
            else localStorage.removeItem(KEY + "_gdrive_email");
          } catch {}
        },
        fetchDriveAccountInfo = async (token) => {
          try {
            const res = await fetch(
              "https://www.googleapis.com/drive/v3/about?fields=storageQuota,user(emailAddress,displayName)",
              { headers: { Authorization: `Bearer ${token}` } },
            );
            if (!res.ok) return null;
            const data = await res.json();
            if (data?.storageQuota) driveStorageQuota = data.storageQuota;
            if (data?.user?.emailAddress) {
              driveUser = { email: data.user.emailAddress, displayName: data.user.displayName || "" };
              setDriveEmail(data.user.emailAddress);
            }
            return data;
          } catch {
            return null;
          }
        },
        fetchGoogleCalendarEvents = async (dateStr = cd) => {
          if (!driveAccessToken) {
            gcalMsg = "Connect Google Sign-In first to load your Calendar events.";
            return false;
          }
          gcalLoading = true;
          gcalMsg = "Loading Google Calendar events…";
          R();
          try {
            const timeMin = `${dateStr}T00:00:00Z`;
            const timeMax = `${dateStr}T23:59:59Z`;
            const listRes = await driveFetch(
              "https://www.googleapis.com/calendar/v3/users/me/calendarList?maxResults=10",
            );
            if (!listRes.ok) {
              throw new Error(
                listRes.status === 403
                  ? "Calendar permission missing — disconnect and sign in again to allow calendar.readonly."
                  : `Calendar list failed (${listRes.status})`,
              );
            }
            const calList = ((await listRes.json()).items || []).filter(
              (c) => c.selected !== false,
            );
            const allEvents = [];
            for (const cal of calList.slice(0, 6)) {
              const evRes = await driveFetch(
                `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cal.id)}/events?singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}&maxResults=25`,
              );
              if (!evRes.ok) continue;
              const evData = await evRes.json();
              (evData.items || []).forEach((ev) => {
                if (ev.status === "cancelled") return;
                const sRaw = ev.start?.dateTime || ev.start?.date || "";
                const time = ev.start?.dateTime
                  ? new Date(ev.start.dateTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "All day";
                allEvents.push({
                  id: ev.id,
                  title: ev.summary || "(No title)",
                  time,
                  calName: cal.summary || "Calendar",
                  color: cal.backgroundColor || "#b3445e",
                  sort: sRaw,
                });
              });
            }
            allEvents.sort((a, b) => String(a.sort).localeCompare(String(b.sort)));
            gcalEventsByDate[dateStr] = allEvents;
            gcalMsg = allEvents.length
              ? `Loaded ${allEvents.length} event(s) for ${dateStr}`
              : `No Google Calendar events on ${dateStr}.`;
            return true;
          } catch (e) {
            gcalMsg = e?.message || "Could not load Google Calendar events.";
            return false;
          } finally {
            gcalLoading = false;
            R();
          }
        },
        requestDriveToken = async (opts = {}) => {
          const interactive = !!opts.interactive;
          const forceChooser = !!opts.forceChooser;
          const hint = opts.hint !== undefined ? opts.hint : driveEmail;
          if (driveAccessToken && !forceChooser) return { token: driveAccessToken, reason: "cached" };
          const cfg = await resolveDriveConfig();
          if (!cfg?.oAuthClientId) return { token: null, reason: "unavailable" };
          const ok = await loadGisScript();
          if (!ok || !window.google?.accounts?.oauth2) return { token: null, reason: "unavailable" };
          return new Promise((resolve) => {
            let settled = false;
            const finish = (token, reason) => {
              if (!settled) {
                settled = true;
                resolve({ token: token || null, reason });
              }
            };
            const timer = setTimeout(() => finish(null, "timeout"), interactive ? 60000 : 6000);
            try {
              if (interactive) {
                try { window.google?.accounts?.id?.disableAutoSelect?.(); } catch {}
                driveTokenClient = null;
              }
              const promptMode = interactive ? "select_account consent" : "none";
              const clientCfg = {
                client_id: cfg.oAuthClientId,
                scope: DRIVE_SCOPES.join(" "),
                prompt: promptMode,
                callback: (resp) => {
                  clearTimeout(timer);
                  if (resp?.access_token) {
                    const granted = String(resp.scope || "");
                    const hasDrive =
                      !granted ||
                      /(?:^|\s)https:\/\/www\.googleapis\.com\/auth\/drive(?:\.file)?(?:\s|$)/.test(
                        granted,
                      );
                    if (!hasDrive) {
                      driveAccessToken = null;
                      finish(null, "missing_drive_scope");
                      return;
                    }
                    driveAccessToken = resp.access_token;
                    finish(driveAccessToken, "ok");
                  } else {
                    finish(null, resp?.error || "denied");
                  }
                },
                error_callback: (err) => {
                  clearTimeout(timer);
                  finish(null, err?.type || "cancelled");
                },
              };
              if (!interactive && hint) clientCfg.login_hint = hint;
              driveTokenClient = window.google.accounts.oauth2.initTokenClient(clientCfg);
              const reqOpts = { prompt: promptMode };
              if (!interactive && hint) reqOpts.login_hint = hint;
              driveTokenClient.requestAccessToken(reqOpts);
            } catch {
              clearTimeout(timer);
              finish(null, "unavailable");
            }
          });
        },
        ensureDriveAccess = async (interactive = true, forceChooser = false) => {
          if (driveAccessToken && !forceChooser) return true;
          if (!interactive) return false;
          const res = await requestDriveToken({ interactive: true, forceChooser });
          if (!res.token) {
            if (res.reason === "unavailable") {
              throw new Error(
                "Google Sign-In client ID is missing or blocked from loading.",
              );
            }
            if (res.reason === "missing_drive_scope") {
              throw new Error(
                "Google Drive permission wasn't checked. Tap Sign in again and check the Google Drive box so your profile, EXP, and data can sync.",
              );
            }
            if (res.reason === "popup_failed_to_open") {
              throw new Error("Popup was blocked by your browser — allow popups and try again.");
            }
            if (res.reason === "popup_closed" || res.reason === "cancelled") {
              return false;
            }
            throw new Error(
              `Google Sign-In failed (${res.reason}). Make sure "${location.origin}" is added to Authorized JavaScript origins in Google Cloud Console.`,
            );
          }
          driveLinked = true;
          try { localStorage.setItem(KEY + "_gdrive_linked", "1"); } catch {}
          await fetchDriveAccountInfo(res.token);
          return true;
        },
        driveFetch = async (url, opts = {}) => {
          if (!driveAccessToken) {
            throw new Error("Drive access expired — tap Reconnect & Sync.");
          }
          const headers = { ...(opts.headers || {}), Authorization: `Bearer ${driveAccessToken}` };
          const res = await fetch(url, { ...opts, headers });
          if (res.status === 401) {
            driveAccessToken = null;
            setDriveMsg("Drive access token expired — tap Reconnect & Sync.");
            R();
            throw new Error("Drive access token expired. Tap Reconnect & Sync to continue.");
          }
          return res;
        },
        driveErrorText = async (res, fallbackLabel) => {
          let reason = "";
          let msg = "";
          try {
            const body = await res.clone().json();
            msg = body?.error?.message || "";
            reason =
              body?.error?.errors?.[0]?.reason ||
              body?.error?.details?.[0]?.reason ||
              body?.error?.status ||
              "";
          } catch {}
          if (
            reason === "accessNotConfigured" ||
            /Drive API has not been used|is disabled/i.test(msg)
          ) {
            return "Google Drive API is not enabled in Google Cloud Console for project gen-lang-client-0578885838. Enable Google Drive API under APIs & Services → Library, wait 1–2 minutes, then try again.";
          }
          if (
            reason === "insufficientPermissions" ||
            reason === "ACCESS_TOKEN_SCOPE_INSUFFICIENT" ||
            /insufficient.*scope|insufficient.*permission/i.test(msg)
          ) {
            driveAccessToken = null;
            return "Google Drive permission is missing. Tap Switch/Sign in again and check the Google Drive permission box.";
          }
          return msg
            ? `${fallbackLabel} (${res.status}): ${msg}`
            : `${fallbackLabel} (${res.status})`;
        },
        driveEscapeQ = (s) => String(s || "").replace(/'/g, "\\'"),
        driveEnsureFolder = async (name, parentId, role) => {
          const parts = [
            "mimeType='application/vnd.google-apps.folder'",
            "trashed=false",
            "appProperties has { key='app' and value='wonderland' }",
            `appProperties has { key='role' and value='${driveEscapeQ(role)}' }`,
          ];
          if (parentId) parts.push(`'${driveEscapeQ(parentId)}' in parents`);
          const q = encodeURIComponent(parts.join(" and "));
          const listRes = await driveFetch(
            `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime%20desc&fields=files(id,name,modifiedTime)&pageSize=10`,
          );
          if (!listRes.ok)
            throw new Error(await driveErrorText(listRes, "Drive folder lookup failed"));
          let listData = await listRes.json();
          // Fallback: match existing folder by exact name in case it was created without appProperties
          if (!listData.files?.length) {
            const nameParts = [
              "mimeType='application/vnd.google-apps.folder'",
              `name='${driveEscapeQ(name)}'`,
              "trashed=false",
            ];
            if (parentId) nameParts.push(`'${driveEscapeQ(parentId)}' in parents`);
            const fbRes = await driveFetch(
              `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(nameParts.join(" and "))}&orderBy=modifiedTime%20desc&fields=files(id,name,modifiedTime)&pageSize=10`,
            );
            if (fbRes.ok) listData = await fbRes.json();
          }
          if (listData.files && listData.files.length) {
            const existing = listData.files[0];
            if (existing.name !== name) {
              try {
                await driveFetch(
                  `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(existing.id)}?fields=id,name`,
                  {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, appProperties: { app: "wonderland", role } }),
                  },
                );
              } catch {}
            }
            return existing.id;
          }
          const meta = {
            name,
            mimeType: "application/vnd.google-apps.folder",
            appProperties: { app: "wonderland", role },
          };
          if (parentId) meta.parents = [parentId];
          const createRes = await driveFetch("https://www.googleapis.com/drive/v3/files?fields=id", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(meta),
          });
          if (!createRes.ok)
            throw new Error(await driveErrorText(createRes, "Drive folder creation failed"));
          return (await createRes.json()).id;
        },
        driveFindFile = async (name, parentId, kind) => {
          const parts = [
            `name='${driveEscapeQ(name)}'`,
            `'${driveEscapeQ(parentId)}' in parents`,
            "trashed=false",
            "appProperties has { key='app' and value='wonderland' }",
          ];
          if (kind) parts.push(`appProperties has { key='kind' and value='${driveEscapeQ(kind)}' }`);
          const q = encodeURIComponent(parts.join(" and "));
          const res = await driveFetch(
            `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime%20desc&fields=files(id,name,modifiedTime,size)&pageSize=10`,
          );
          if (!res.ok) throw new Error(await driveErrorText(res, "Drive search failed"));
          let data = await res.json();
          // Fallback: match by exact name inside parent folder if appProperties were missing
          if (!data.files?.length) {
            const fbParts = [
              `name='${driveEscapeQ(name)}'`,
              `'${driveEscapeQ(parentId)}' in parents`,
              "trashed=false",
            ];
            const fbRes = await driveFetch(
              `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(fbParts.join(" and "))}&orderBy=modifiedTime%20desc&fields=files(id,name,modifiedTime,size)&pageSize=10`,
            );
            if (fbRes.ok) data = await fbRes.json();
          }
          return data.files?.[0] || null;
        },
        driveUploadMultipart = async (metadata, blob, existingFileId = "") => {
          const boundary = `wl_${id()}_${Date.now()}`;
          const head = new Blob([
            `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: ${blob.type || "application/octet-stream"}\r\n\r\n`,
          ]);
          const tail = new Blob([`\r\n--${boundary}--`]);
          const body = new Blob([head, blob, tail], {
            type: `multipart/related; boundary=${boundary}`,
          });
          const url = existingFileId
            ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingFileId)}?uploadType=multipart&fields=id,name,modifiedTime`
            : "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime";
          const res = await driveFetch(url, {
            method: existingFileId ? "PATCH" : "POST",
            headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
            body,
          });
          if (!res.ok) {
            const errText = await res.text().catch(() => "");
            throw new Error(`Drive upload failed (${res.status}): ${errText.slice(0, 120)}`);
          }
          return res.json();
        },
        driveDataUrlToBlob = (dataUrl) => {
          const m = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(String(dataUrl || ""));
          if (!m) throw new Error("Invalid image format");
          const mime = m[1] || "image/jpeg";
          if (!m[2]) return new Blob([decodeURIComponent(m[3])], { type: mime });
          const bin = atob(m[3]);
          const bytesArr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytesArr[i] = bin.charCodeAt(i);
          return new Blob([bytesArr], { type: mime });
        },
        driveBlobToDataUrl = (blob) =>
          new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result || ""));
            r.onerror = () => reject(new Error("Could not read file from Drive."));
            r.readAsDataURL(blob);
          }),
        driveMakeThumbFromDataUrl = (dataUrl) =>
          new Promise((resolve) => {
            const image = new Image();
            image.onload = () => {
              try {
                const scale = Math.min(1, 320 / Math.max(image.naturalWidth, image.naturalHeight));
                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                const ctx = canvas.getContext("2d");
                if (!ctx) return resolve("");
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = "high";
                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                let out = canvas.toDataURL("image/jpeg", 0.68);
                if (out.length > 28000) out = canvas.toDataURL("image/jpeg", 0.56);
                resolve(out);
              } catch {
                resolve("");
              }
            };
            image.onerror = () => resolve("");
            image.src = dataUrl;
          }),
        driveExtForMime = (mime) => {
          if (/png/i.test(mime)) return "png";
          if (/webp/i.test(mime)) return "webp";
          if (/gif/i.test(mime)) return "gif";
          return "jpg";
        },
        driveDownloadJson = async (fileId) => {
          const res = await driveFetch(
            `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
          );
          if (!res.ok) throw new Error(await driveErrorText(res, "Drive download failed"));
          return res.json();
        },
        buildDriveBackupPayload = () => {
          const copy = clean({ ...S });
          DRIVE_INLINE_VISION_FIELDS.forEach((k) => delete copy[k]);
          return {
            app: "wonderland",
            exportedAt: new Date().toISOString(),
            clientUpdatedAt: Number(S.t || 0),
            data: copy,
          };
        },
        stateHasCoreData = (st) => {
          if (!st || typeof st !== "object") return false;
          const p = st.prof || {};
          const arranged =
            Object.keys(st.pos || {}).length +
            Object.keys(st.size || {}).length +
            Object.keys(st.roomMap || {}).length +
            Object.keys(st.hideF || {}).length +
            Object.keys(st.labelPos || {}).length +
            (st.zo || []).length +
            (st.zoGym || []).length;
          return !!(
            (p.name && p.name.trim()) ||
            p.img ||
            p.birthday ||
            Number(st.xp || 0) > 0 ||
            (st.tasks || []).length > 0 ||
            (st.habits || []).length > 0 ||
            (st.food || []).length > 0 ||
            (st.favs || []).length > 0 ||
            (st.money || []).length > 0 ||
            (st.gym?.quests || []).length > 0 ||
            (st.books?.j || []).length > 0 ||
            (st.books?.m || []).length > 0 ||
            Object.keys(st.water || {}).length > 0 ||
            Object.keys(st.mj || {}).length > 0 ||
            Object.keys(st.yearPlan || {}).length > 0 ||
            arranged > 0
          );
        },
        driveDataSummary = (st) => {
          const p = st?.prof || {};
          const arranged =
            Object.keys(st?.pos || {}).length +
            Object.keys(st?.size || {}).length +
            Object.keys(st?.roomMap || {}).length +
            Object.keys(st?.hideF || {}).length;
          const bits = [];
          if (p.name) bits.push(`Profile: ${p.name}${p.img ? " (+photo)" : ""}`);
          else if (p.img) bits.push("Profile photo");
          const lv = 1 + Math.floor(Number(st?.xp || 0) / 100);
          if (Number(st?.xp || 0) > 0) bits.push(`Lv ${lv} (${st.xp} XP)`);
          if ((st?.tasks || []).length) bits.push(`${st.tasks.length} task(s)`);
          if (arranged) bits.push(`${arranged} arranged item(s)`);
          return bits.length ? bits.join(" · ") : "Empty backup";
        },
        driveApplyAppBackup = (payload, quiet = false) => {
          if (!payload?.data || typeof payload.data !== "object") return false;
          const raw = payload.data;
          const localBoards = S.visionBoards;
          const objOrEmpty = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
          const next = {
            ...D,
            ...raw,
            prof: { ...D.prof, ...objOrEmpty(raw.prof) },
            goals: { ...D.goals, ...objOrEmpty(raw.goals) },
            yearPlan: objOrEmpty(raw.yearPlan),
            pos: objOrEmpty(raw.pos),
            size: objOrEmpty(raw.size),
            labelPos: objOrEmpty(raw.labelPos),
            labelFont: objOrEmpty(raw.labelFont),
            labelHide: objOrEmpty(raw.labelHide),
            hideF: objOrEmpty(raw.hideF),
            roomMap: objOrEmpty(raw.roomMap),
            zo: Array.isArray(raw.zo) ? raw.zo : [],
            zoGym: Array.isArray(raw.zoGym) ? raw.zoGym : [],
            visionBoards: localBoards,
          };
          DRIVE_INLINE_VISION_FIELDS.forEach((k) => delete next[k]);
          next.t = Math.max(Number(payload.clientUpdatedAt || 0), Date.now());
          if (!persistLocal(next)) return false;
          S = next;
          ensureHomePreferences();
          ensureBrainDump(S);
          applyTheme();
          revision++;
          dirty = 0;
          try { window.guard && window.guard(); } catch {}
          applyPos();
          badge();
          renderOneThingBar();
          renderGuide();
          if (!quiet) R();
          return true;
        },
        driveUploadAppDataSilent = async () => {
          if (!driveAccessToken) return false;
          const rootId = await driveEnsureFolder(DRIVE_ROOT_FOLDER, "", "root");
          const existing = await driveFindFile(DRIVE_BACKUP_NAME, rootId, "app_backup");
          const payload = buildDriveBackupPayload();
          const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
          const meta = {
            name: DRIVE_BACKUP_NAME,
            appProperties: { app: "wonderland", kind: "app_backup" },
            ...(existing ? {} : { parents: [rootId] }),
          };
          await driveUploadMultipart(meta, blob, existing?.id || "");
          markDriveSynced();
          return true;
        },
        driveSyncVisionSilent = async (pullMissing = true) => {
          if (!driveAccessToken) return { uploaded: 0, downloaded: 0, total: 0 };
          const rootId = await driveEnsureFolder(DRIVE_ROOT_FOLDER, "", "root");
          const visFolderId = await driveEnsureFolder(DRIVE_VISION_FOLDER, rootId, "vision");
          const existingManifestFile = await driveFindFile(DRIVE_MANIFEST_NAME, rootId, "vision_manifest");
          let prevItems = [];
          const prevMap = {};
          if (existingManifestFile) {
            try {
              const prev = await driveDownloadJson(existingManifestFile.id);
              prevItems = Array.isArray(prev?.items) ? prev.items : [];
              prevItems.forEach((it) => {
                if (it.hdId && it.driveFileId) prevMap[it.hdId] = it.driveFileId;
              });
            } catch {}
          }
          const items = [];
          const localSeenKeys = new Set();
          let uploaded = 0;
          for (const mode of ["monthly", "yearly"]) {
            const periods = S.visionBoards?.[mode] || {};
            for (const [period, pics] of Object.entries(periods)) {
              if (!Array.isArray(pics)) continue;
              for (let i = 0; i < pics.length; i++) {
                const pic = pics[i];
                if (!pic) continue;
                const label = String(pic.label || VISION_LABELS[i] || "Vision");
                const hdId = pic.hdId || (pic.src ? `legacy_${mode}_${period}_${i}` : "");
                if (!pic.src && !pic.hdId) {
                  if (label !== VISION_LABELS[i]) {
                    localSeenKeys.add(`${mode}:${period}:${i}`);
                    items.push({ mode, period, slot: i, label, hdId: "", driveFileId: "" });
                  }
                  continue;
                }
                localSeenKeys.add(`${mode}:${period}:${i}`);
                let driveFileId = hdId ? prevMap[hdId] || "" : "";
                if (!driveFileId) {
                  const rawUrl = (pic.hdId ? await getVisionHdLocal(pic.hdId) : "") || pic.src || "";
                  if (!rawUrl) continue;
                  const blob = driveDataUrlToBlob(rawUrl);
                  const ext = driveExtForMime(blob.type);
                  const fileName = `vision_${mode}_${period}_${i + 1}.${ext}`;
                  const meta = {
                    name: fileName,
                    parents: [visFolderId],
                    appProperties: { app: "wonderland", kind: "vision_photo", hdId },
                  };
                  const up = await driveUploadMultipart(meta, blob);
                  driveFileId = up.id;
                  uploaded++;
                }
                items.push({ mode, period, slot: i, label, hdId, driveFileId });
              }
            }
          }
          let downloaded = 0;
          if (pullMissing && prevItems.length) {
            let changedBoards = false;
            for (const it of prevItems) {
              if (!it?.driveFileId) continue;
              const mode = it.mode === "yearly" ? "yearly" : "monthly";
              const period = String(it.period || "");
              const slotIdx = Number(it.slot);
              if (!period || Number.isNaN(slotIdx) || slotIdx < 0 || slotIdx >= VISION_LABELS.length) continue;
              const key = `${mode}:${period}:${slotIdx}`;
              if (localSeenKeys.has(key)) continue;
              const slots = ensureVisionPics(mode, period);
              const slot = slots[slotIdx];
              if (!slot || slot.src || slot.hdId) continue;
              const hdId = it.hdId || `hd_${id()}`;
              let dataUrl = await getVisionHdLocal(hdId);
              if (!dataUrl) {
                const res = await driveFetch(
                  `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(it.driveFileId)}?alt=media`,
                );
                if (!res.ok) continue;
                const blob = await res.blob();
                dataUrl = await driveBlobToDataUrl(blob);
                await putVisionHdLocal(hdId, dataUrl);
              }
              slot.label = String(it.label || VISION_LABELS[slotIdx]);
              slot.hdId = hdId;
              slot.src = await driveMakeThumbFromDataUrl(dataUrl);
              items.push({ mode, period, slot: slotIdx, label: slot.label, hdId, driveFileId: it.driveFileId });
              changedBoards = true;
              downloaded++;
            }
            if (changedBoards) {
              persistLocal();
              hydrateVisionBoardHd(S.visionBoards);
            }
          }
          const manifest = { app: "wonderland", version: 1, updatedAt: new Date().toISOString(), items };
          const manifestBlob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
          const manifestMeta = {
            name: DRIVE_MANIFEST_NAME,
            appProperties: { app: "wonderland", kind: "vision_manifest" },
            ...(existingManifestFile ? {} : { parents: [rootId] }),
          };
          await driveUploadMultipart(manifestMeta, manifestBlob, existingManifestFile?.id || "");
          markDriveSynced();
          return { uploaded, downloaded, total: items.filter((x) => x.driveFileId).length };
        },
        runDriveBackgroundSync = async () => {
          if (!driveAccessToken || S.driveAutoSync === false) return;
          if (driveSyncInFlight) {
            driveSyncPending = true;
            return;
          }
          driveSyncInFlight = true;
          try {
            await driveUploadAppDataSilent();
            if (driveVisionPending) {
              driveVisionPending = false;
              await driveSyncVisionSilent(false);
            }
            setDriveMsg(`Auto-synced to Google Drive (${driveLastSync}).`);
          } catch (e) {
            console.warn("Google Drive auto-sync failed:", e);
            setDriveMsg(`Auto-sync paused: ${e.message}`);
          } finally {
            driveSyncInFlight = false;
            if (driveSyncPending && driveAccessToken && S.driveAutoSync !== false) {
              driveSyncPending = false;
              scheduleDrivePush(1500);
            }
          }
        },
        scheduleDrivePush = (delay = 3500) => {
          if (!driveAccessToken || S.driveAutoSync === false) return;
          clearTimeout(drivePushTimer);
          drivePushTimer = setTimeout(() => {
            runDriveBackgroundSync();
          }, delay);
        },
        scheduleDriveVisionSync = (delay = 2500) => {
          if (!driveAccessToken || S.driveAutoSync === false) return;
          driveVisionPending = true;
          clearTimeout(driveVisionTimer);
          driveVisionTimer = setTimeout(() => {
            runDriveBackgroundSync();
          }, delay);
        },
        syncState = (m) => {
          syncMsg = m;
          const e = $("#syncst");
          if (e) e.textContent = m;
          const b = $("#bd-sync");
          if (b) b.textContent = m;
        },
        archive = () => false,
        flushArchive = () => Promise.resolve(true);
      window.archiveEntries = archive;
      // ---- local storage size helper (backups sync to Google Drive with no Firestore cap)
      const bytes = () => new Blob([JSON.stringify(S)]).size;
      const guideGreeting = () => {
        const h = new Date().getHours();
        return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
      };
      const guideSuggestionsList = () => {
        const today = td(),
          energy = typeof S.energy === "number" ? S.energy : 80,
          lowEnergy = energy < 45,
          candidates = [];

        // Score & pick ONLY the highest-priority actionable suggestions (not everything)
        (S.tasks || []).forEach((task) => {
          const d = task.pl || task.dl || "";
          const overdue = d && d < today;
          const dueToday = d === today;
          const eff = +(task.ef || 3);
          const imp = +(task.im || 3);
          const urg = eu(task);
          let score = imp * 10 + urg * 12;
          if (overdue) score += 25;
          else if (dueToday) score += 18;
          if (lowEnergy && !overdue && !dueToday && eff >= 4) score -= 35;
          if (lowEnergy && eff <= 2) score += 15;
          candidates.push({
            score,
            place: "💻 Desk",
            kicker: overdue ? "Overdue · Priority" : dueToday ? "Due today" : lowEnergy && eff <= 2 ? "Low-energy pick" : "Top priority",
            title: task.n || "Open task",
            detail: lowEnergy
              ? `Energy Mode is ${energy}% — prioritized to fit your pace without draining you.`
              : "Highest-priority action right now. Start with just 5 minutes.",
            action: "task",
            actionLabel: "Open Desk",
          });
        });

        const waterToday = (S.water || {})[today] || 0;
        if (waterToday < 3) {
          candidates.push({
            score: lowEnergy ? 58 : 42,
            place: "🍎 Fridge",
            kicker: "Energy boost",
            title: "Have a glass of water",
            detail: `Logged ${waterToday} glass${waterToday === 1 ? "" : "es"} today. Hydrating first helps focus and energy.`,
            action: "food",
            actionLabel: "Open Fridge",
          });
        }

        const hour = new Date().getHours();
        const routineKey = hour < 12 ? "m" : "n";
        const nextRt = (S.rt?.[routineKey] || []).find((entry) => !S.rtl?.[today + entry.id]);
        if (nextRt) {
          candidates.push({
            score: 48,
            place: "🌳 Routine",
            kicker: routineKey === "m" ? "Morning anchor" : "Night anchor",
            title: nextRt.t,
            detail: nextRt.time ? `Target time: ${nextRt.time}. One quick check-off keeps your rhythm steady.` : "One quick routine step for right now.",
            action: "tree",
            actionLabel: "Open Routine",
          });
        }

        candidates.sort((a, b) => b.score - a.score);
        if (!candidates.length) {
          return [
            {
              place: "🌙 Rest",
              kicker: "All clear",
              title: "Just rest",
              detail: "Nothing urgent is waiting. Breathe, sip water, or enjoy a guilt-free break.",
              action: "rest",
              actionLabel: "Take a rest",
            },
          ];
        }
        // Only surface the single highest-priority pick (plus at most 1 backup if user taps Next)
        return candidates.slice(0, 2);
      };
      let guideIdx = 0;
      const guideSuggestion = () => {
        const list = guideSuggestionsList();
        return list[((guideIdx % list.length) + list.length) % list.length];
      };

      let guidePopSessionDismissed = false,
        entryGateActive = false;
      const closeGuidePop = () => {
        guidePopSessionDismissed = true;
        const panel = $("#guide");
        if (panel) panel.hidden = true;
      };
      const openGuidePop = (isInitialOpen = false) => {
        const panel = $("#guide");
        if (!panel) return;
        const today = td();
        if (isInitialOpen) {
          if (guidePopSessionDismissed || entryGateActive) return;
          if (S.guide?.lastShownDate === today) return;
          S.guide = { ...(S.guide || {}), lastShownDate: today };
          guidePopSessionDismissed = true;
          try { persistLocal(); } catch {}
        }
        const list = guideSuggestionsList(),
          idx = ((guideIdx % list.length) + list.length) % list.length,
          s = list[idx],
          reminderDue = S.reminder?.enabled && S.reminder?.lastDate === today;
        panel.innerHTML = `<div class="guide-pop">
          <div class="guide-pop-head">
            <span class="guide-pop-greet">✦ Priority pick${list.length > 1 ? ` · ${idx + 1}/${list.length}` : ""}</span>
            <button type="button" class="s" data-guide-dismiss aria-label="Close suggestion">✕</button>
          </div>
          ${reminderDue ? '<div class="guide-reminder" role="status">⏰ Your scheduled check-in is due.</div>' : ""}
          <div class="guide-pop-card">
            <div class="guide-pop-kicker">${esc(s.place)} · ${esc(s.kicker)}</div>
            <h2 id="guide-title" class="guide-pop-title">${esc(s.title)}</h2>
            <p class="guide-pop-detail">${esc(s.detail)}</p>
          </div>
          <div class="guide-pop-foot">
            <button type="button" class="g-btn pri" data-guide-action="${s.action}">${esc(s.actionLabel)}</button>
            ${list.length > 1 ? '<button type="button" class="g-btn" data-guide-next>Next →</button>' : ""}
            <button type="button" class="g-btn" data-guide-dismiss>Got it</button>
          </div>
        </div>`;
        panel.hidden = false;
        if (panel.dataset.bound) return;
        panel.dataset.bound = "true";
        panel.addEventListener("click", (event) => {
          if (event.target === panel) {
            closeGuidePop();
            return;
          }
          if (!(event.target instanceof Element)) return;
          const button = event.target.closest("button");
          if (!button) return;
          if (button.hasAttribute("data-guide-dismiss")) {
            closeGuidePop();
          } else if (button.hasAttribute("data-guide-next")) {
            guideIdx = (guideIdx + 1) % guideSuggestionsList().length;
            openGuidePop(false);
          } else if (button.dataset.guideAction) {
            const act = button.dataset.guideAction;
            closeGuidePop();
            if (act === "rest") return;
            A.open(act);
          }
        });
      };
      const vGuide = () => {
        const s = guideSuggestion();
        return `<div class="card"><small class="g-sub">${esc(s.place)} · ${esc(s.kicker)}</small><h4 style="margin:6px 0">${esc(s.title)}</h4><p class="g-sub">${esc(s.detail)}</p><div class="row"><button style="flex:1" onclick="${s.action === "rest" ? "A.close()" : `A.open('${s.action}')`}">${esc(s.actionLabel)}</button><button class="s" onclick="A.guideNext()">Next →</button></div></div>`;
      };
      function renderGuide() {
        openGuidePop(true);
      }

      // ---------- Quick modal shell (Mind Dump, Welcome Back, Weekly Recap)
      let quickPopAllowBackdrop = true;
      const closeQuickPop = () => {
        const qp = $("#quick-pop");
        if (qp) {
          qp.hidden = true;
          qp.innerHTML = "";
        }
        entryGateActive = false;
      };
      const openQuickPop = (html, allowBackdrop = true) => {
        const qp = $("#quick-pop");
        if (!qp) return;
        quickPopAllowBackdrop = allowBackdrop;
        qp.innerHTML = html;
        qp.hidden = false;
        if (qp.dataset.bound) return;
        qp.dataset.bound = "true";
        qp.addEventListener("click", (e) => {
          if (e.target === qp && quickPopAllowBackdrop) closeQuickPop();
        });
      };

      const cloneNodeForZoom = (node) => {
        if (!node) return "";
        const c = node.cloneNode(true);
        c.querySelectorAll("defs [id]").forEach((el) => {
          const oldId = el.getAttribute("id");
          if (!oldId) return;
          const newId = oldId + "_z";
          el.setAttribute("id", newId);
          c.querySelectorAll("[fill], [stroke], [clip-path]").forEach((target) => {
            ["fill", "stroke", "clip-path"].forEach((attr) => {
              const val = target.getAttribute(attr);
              if (val && val.includes(`#${oldId}`)) {
                target.setAttribute(attr, val.replace(`#${oldId}`, `#${newId}`));
              }
            });
          });
        });
        c.querySelectorAll("button, select, input").forEach((b) => b.remove());
        if (c.tagName && c.tagName.toLowerCase() === "svg") {
          c.removeAttribute("style");
          c.classList.add("wl-gp-svg");
        }
        c.querySelectorAll("svg").forEach((svg) => {
          svg.removeAttribute("style");
          svg.classList.add("wl-gp-svg");
        });
        return c.outerHTML;
      };
      const openGraphZoom = (el) => {
        if (!el) return;
        let title = "Graph";
        let meta = [];
        let legHtml = "";
        let stageHtml = "";
        let extraHtml = "";
        const hint = el.getAttribute("title") || "";
        const bd = $("#bd");

        if (el.classList.contains("jt-mini")) {
          title = el.querySelector(".jt-mini-h b")?.textContent?.trim() || "Chart";
          const st = el.querySelector(".jt-mini-h small")?.textContent?.trim();
          if (st) meta.push(st);
          const per =
            el.closest(".fg-wrap")?.querySelector(".fg-nav b")?.textContent?.trim() ||
            el.closest(".jt-week-card")?.querySelector(".jt-head small")?.textContent?.trim() ||
            bd?.querySelector(".hb-nav b")?.textContent?.trim();
          if (per) meta.push(per);
          const leg =
            el.closest(".fg-wrap, .jt-week-card")?.querySelector(".jt-legend") ||
            bd?.querySelector(".jt-legend");
          if (leg) legHtml = leg.outerHTML;
          const svg = el.querySelector("svg");
          if (svg) stageHtml = cloneNodeForZoom(svg);
          const chips = el.querySelector(".slp-wchips");
          if (chips) extraHtml = `<div class="wl-gp-extra">${chips.outerHTML}</div>`;
        } else if (el.classList.contains("hb-wm-card")) {
          title = el.querySelector(".hb-wm-title b")?.textContent?.trim() || "Habit";
          const pct = el.querySelector(".hb-wm-pct")?.textContent?.trim();
          const sub = el.querySelector(".hb-wm-title small")?.textContent?.trim();
          const per = bd?.querySelector(".hb-wm-toolbar .hb-nav b")?.textContent?.trim();
          if (pct) meta.push(pct);
          if (sub) meta.push(sub);
          if (per) meta.push(per);
          const svg = el.querySelector("svg");
          if (svg) stageHtml = cloneNodeForZoom(svg);
          legHtml = `<div class="jt-legend"><span><i style="background:#3ea46c"></i>Done / 75%+</span><span><i style="background:#e5b832"></i>40–74%</span><span><i style="background:#e05a68"></i>Missed / &lt;40%</span></div>`;
        } else if (el.classList.contains("hb-hero-svg") || el.classList.contains("hb-bars")) {
          const card = el.closest(".hb-analytics");
          title = "📊 Overall Habit Chart";
          const statMain = card?.querySelector(".hb-stat-main")?.textContent?.trim();
          const statSub = card?.querySelector(".hb-hero-stats small")?.textContent?.trim();
          const per = card?.querySelector(".hb-nav b")?.textContent?.trim();
          if (statMain) meta.push(statMain);
          if (statSub) meta.push(statSub);
          if (per) meta.push(per);
          stageHtml = cloneNodeForZoom(el);
        } else if (el.classList.contains("wc-graph-card")) {
          title = el.querySelector(".wc-graph-head b")?.textContent?.trim() || "Rejected vs Bought";
          const pills = el.querySelector(".wc-graph-pills");
          const svg = el.querySelector(".wc-graph-svg");
          const leg = el.querySelector(".wc-graph-leg");
          if (pills) legHtml = pills.outerHTML;
          if (svg) stageHtml = cloneNodeForZoom(svg);
          if (leg) extraHtml = `<div class="wl-gp-extra">${leg.outerHTML}</div>`;
        } else if (el.classList.contains("sb-chart-box")) {
          title = el.querySelector(".sb-box-lbl span")?.textContent?.trim() || "Safe Box Chart";
          const st = el.querySelector(".sb-box-lbl small")?.textContent?.trim();
          if (st) meta.push(st);
          const per = bd?.querySelector(".sb-cash-head small.g-sub")?.textContent?.trim();
          if (per) meta.push(per);
          const svg = el.querySelector("svg");
          const catLeg = el.querySelector(".sb-cat-leg");
          if (svg) stageHtml = cloneNodeForZoom(svg);
          if (catLeg) {
            extraHtml = `<div class="wl-gp-extra sb-gp-leg">${catLeg.innerHTML.replace(/<button\b/g, "<div").replace(/<\/button>/g, "</div>")}</div>`;
          }
        } else if (el.classList.contains("dx-bars")) {
          const trk = el.closest(".dx-tracker");
          title = trk?.querySelector(".dx-trk-head b")?.textContent?.trim() || "Phone Detox Tracker";
          const per = trk?.querySelector(".dx-trk-nav b")?.textContent?.trim();
          const stats = [...(trk?.querySelectorAll(".dx-trk-stats > div") || [])]
            .map((d) => d.textContent.replace(/\s+/g, " ").trim())
            .join(" · ");
          if (per) meta.push(per);
          if (stats) meta.push(stats);
          stageHtml = cloneNodeForZoom(el);
        } else if (el.classList.contains("bt-bar-card")) {
          title = el.querySelector(".bt-card-lbl")?.textContent?.trim() || "Monthly Reading";
          const leg = el.querySelector(".bt-bar-leg")?.cloneNode(true);
          if (leg) {
            leg.querySelectorAll("button").forEach((b) => b.remove());
            legHtml = leg.outerHTML;
          }
          const svg = el.querySelector(".bt-bar-svg");
          if (svg) stageHtml = cloneNodeForZoom(svg);
        } else if (el.classList.contains("bt-donut-card")) {
          title = el.querySelector(".bt-card-lbl")?.textContent?.trim() || "Breakdown";
          const svg = el.querySelector(".bt-donut-svg");
          const leg = el.querySelector(".bt-dleg");
          if (svg) stageHtml = `<div class="wl-gp-donut-wrap">${cloneNodeForZoom(svg)}${leg ? leg.outerHTML : ""}</div>`;
        } else if (el.classList.contains("shop-pie-wrap")) {
          const hero = el.closest(".shop-bought-hero");
          title = hero?.querySelector(".shop-spent-box span")?.textContent?.trim() || "Breakdown";
          const big = hero?.querySelector(".shop-spent-box b")?.textContent?.trim();
          const sm = hero?.querySelector(".shop-spent-box small")?.textContent?.trim();
          if (big) meta.push(big);
          if (sm) meta.push(sm);
          const svg = el.querySelector(".shop-pie-svg");
          const leg = hero?.querySelector(".shop-leg");
          if (svg) stageHtml = `<div class="wl-gp-donut-wrap">${cloneNodeForZoom(svg)}${leg ? leg.innerHTML ? `<div class="shop-leg">${leg.innerHTML.replace(/<button\b/g, "<div").replace(/<\/button>/g, "</div>")}</div>` : "" : ""}</div>`;
        } else if (el.classList.contains("gtv-card")) {
          title = el.querySelector(".gtv-head b")?.textContent?.trim() || "Workout Chart";
          const st = el.querySelector(".gtv-head small")?.textContent?.trim();
          if (st) meta.push(st);
          const clone = el.cloneNode(true);
          clone.querySelector(".gtv-head")?.remove();
          stageHtml = cloneNodeForZoom(clone);
        }
        if (!stageHtml) return;
        const metaLine = meta.filter(Boolean).join(" · ");
        openQuickPop(
          `<div class="guide-pop wl-graph-pop" role="document">
            <div class="wl-gp-head">
              <button type="button" class="g-btn sm wl-gp-back" onclick="A.closeQuickPop()">← Back</button>
              <div class="wl-gp-title">
                <b>${esc(title)}</b>
                ${metaLine ? `<small>${esc(metaLine)}</small>` : ""}
              </div>
              <button type="button" class="guide-pop-x" onclick="A.closeQuickPop()" aria-label="Close">✕</button>
            </div>
            ${legHtml ? `<div class="wl-gp-leg">${legHtml}</div>` : ""}
            <div class="wl-gp-stage">${stageHtml}</div>
            ${extraHtml}
            ${hint ? `<div class="wl-gp-hint">${esc(hint)}</div>` : ""}
            <div class="wl-gp-foot">
              <button type="button" class="g-btn pri sm" onclick="A.closeQuickPop()">Close</button>
            </div>
          </div>`,
          true,
        );
      };

      // ---------- Today's one thing (slim card below header)
      let otEditOpen = false;
      const oneThingCandidates = () => {
        const today = td(),
          cands = [];
        const sortedTasks = [...(S.tasks || [])].sort((a, b) => {
          const da = a.pl || a.dl || "9999-99-99",
            db = b.pl || b.dl || "9999-99-99";
          if (da !== db) return da.localeCompare(db);
          return (+b.im || 3) - (+a.im || 3);
        });
        sortedTasks.slice(0, 6).forEach((t) =>
          cands.push({ kind: "task", refId: t.id, title: t.n || "Task", done: false }),
        );
        (S.habits || []).forEach((h) => {
          if (!S.hl?.[today + h.id])
            cands.push({ kind: "habit", refId: h.id, title: h.n, done: false });
        });
        return cands;
      };
      const resolveOneThing = () => {
        const today = td(),
          ot = ensureOneThing(),
          cands = oneThingCandidates();
        if (ot.mode === "custom" && ot.customText) {
          return {
            kind: "Custom",
            rawKind: "custom",
            refId: "",
            title: ot.customText,
            done: !!ot.done,
          };
        }
        if (ot.mode === "task" && ot.refId) {
          const t = (S.tasks || []).find((x) => x.id === ot.refId);
          if (t) return { kind: "Task", rawKind: "task", refId: t.id, title: t.n, done: false };
          const d = (S.doneTasks || []).find(
            (x) => x.task?.id === ot.refId && x.completedDate === today,
          );
          if (d)
            return { kind: "Task", rawKind: "task", refId: ot.refId, title: d.task.n, done: true };
        }
        if (ot.mode === "habit" && ot.refId) {
          const h = (S.habits || []).find((x) => x.id === ot.refId);
          if (h)
            return {
              kind: "Habit",
              rawKind: "habit",
              refId: h.id,
              title: h.n,
              done: !!S.hl?.[today + h.id],
            };
        }
        if (ot.done && ot.doneTitle) {
          return {
            kind: "Done",
            rawKind: "done",
            refId: "",
            title: ot.doneTitle,
            done: true,
          };
        }
        if (!cands.length) return null;
        const pick = cands[ot.skipIdx % cands.length];
        return {
          kind: pick.kind === "task" ? "Task" : "Habit",
          rawKind: pick.kind,
          refId: pick.refId,
          title: pick.title,
          done: false,
        };
      };
      const syncPillHtml = () => {
        const connected = !!driveAccessToken;
        const linked = !!(driveUser || driveLinked || driveEmail);
        const localTxt = lastLocalSaveLabel ? `Saved ${lastLocalSaveLabel}` : "Local ready";
        const driveTxt = connected
          ? driveLastSync
            ? `Drive ${driveLastSync}`
            : "Drive connected"
          : linked
            ? "Drive reconnect"
            : "Local only";
        return `<button type="button" class="ot-sync-pill${connected ? " is-connected" : ""}" onclick="A.open('set')" title="Open sync &amp; storage settings"><span class="ot-sync-dot"></span><span>${esc(localTxt)} · ${esc(driveTxt)}</span></button>`;
      };
      const renderOneThingBar = () => {
        const slot = $("#one-thing-slot");
        if (!slot) return;
        const item = resolveOneThing(),
          cands = oneThingCandidates(),
          en = S.energy ?? 80,
          enHint =
            en < 45
              ? "Low energy — favoring lighter wins while keeping urgent deadlines."
              : en < 75
                ? "Steady energy — balanced priority pick."
                : "High energy — ready for your highest-impact task.";
        const isHidden = !!S.otHidden;
        if (isHidden) {
          slot.innerHTML = `<div class="ot-card is-hidden-bar">
            <div class="ot-hidden-left">
              <span class="ot-kicker" style="margin:0">Today's one thing</span>
              <span class="ot-meta-inline">🔋 ${en}%</span>
              ${syncPillHtml()}
            </div>
            <div class="ot-acts">
              <button type="button" class="ot-sec-btn" onclick="A.otToggleHide()" aria-label="Show today's one thing">👁 Show</button>
            </div>
          </div>`;
          return;
        }
        slot.innerHTML = `<div class="ot-card${item?.done ? " is-done" : ""}">
          <div class="ot-main">
            <div class="ot-kicker">Today's one thing${item ? ` · ${esc(item.kind)}` : ""}</div>
            <div class="ot-title">${item ? esc(item.title) : "No urgent pick — rest or type one gentle focus"}</div>
          </div>
          <div class="ot-acts">
            ${
              item && !item.done
                ? `<button type="button" class="ot-done-btn" onclick="A.otDone()">✓ Done</button>`
                : item?.done
                  ? `<button type="button" class="ot-done-btn is-done" onclick="A.otNext()">✓ Pick next</button>`
                  : ""
            }
            <button type="button" class="ot-sec-btn" onclick="A.otToggleEdit()" aria-label="Suggest or change today's one thing">${otEditOpen ? "Close" : "✨ Suggest"}</button>
            <button type="button" class="ot-sec-btn ot-hide-btn" onclick="A.otToggleHide()" aria-label="Hide today's one thing" title="Hide Today's one thing">🙈 Hide</button>
          </div>
        </div>
        <div class="ot-meta-row">
          <span>🔋 Energy ${en}%</span>
          ${syncPillHtml()}
        </div>
        ${
          otEditOpen
            ? `<div class="ot-edit-panel">
              ${energySliderHtml("ot-energy-lbl", true)}
              <div class="ot-edit-row">
                <button type="button" class="g-btn pri sm" style="width:100%" onclick="A.otPickEnergy()">✨ Pick top task for my energy</button>
              </div>
              <div class="ot-edit-row">
                <input id="ot-custom-in" placeholder="Type today's one thing…" value="${esc(ensureOneThing().customText || "")}" onkeydown="event.key==='Enter'&&A.otSetCustom()">
                <button type="button" class="g-btn pri sm" onclick="A.otSetCustom()">Set</button>
              </div>
              <div class="ot-edit-quick">
                ${cands.length > 1 ? `<button type="button" class="g-btn sm" onclick="A.otNext()">↻ Next priority</button>` : ""}
                ${cands
                  .slice(0, 4)
                  .map(
                    (c) =>
                      `<button type="button" class="g-btn sm" onclick="A.otPick('${c.kind}','${c.refId}')">${esc(c.title.slice(0, 26))}</button>`,
                  )
                  .join("")}
                ${ensureOneThing().mode !== "auto" ? `<button type="button" class="g-btn sm" onclick="A.otResetAuto()">Auto-pick</button>` : ""}
              </div>
            </div>`
            : ""
        }`;
      };

      // ---------- Weekly recap & Welcome back
      const buildWeeklyRecap = (wStart = weekStartOf(dayoff(td(), -7))) => {
        const days = [...Array(7)].map((_, i) => dayoff(wStart, i)),
          wEnd = days[6],
          daySet = new Set(days);
        const tasksDone = days.reduce((s, d) => s + (+(S.tdn || {})[d] || 0), 0);
        const habitTicks = (S.habits || []).reduce(
          (s, h) => s + days.filter((d) => !!S.hl?.[d + h.id]).length,
          0,
        );
        const meals = (S.food || []).filter((f) => daySet.has(f.d)).length;
        const water = days.reduce((s, d) => s + (+(S.water || {})[d] || 0), 0);
        const moveSessions = (S.gym?.quests || []).reduce(
          (s, q) => s + days.filter((d) => !!q.doneDates?.[d]).length,
          0,
        );
        const sleepNights = days.filter((d) => {
          const j = (S.jr || {})[d];
          return j && ((j.sleep != null && j.sleep !== "") || j.wakeTime || j.bedTime);
        }).length;
        const notesCreated = ensureNotesList().filter((n) =>
          daySet.has(td(new Date(n.createdAt || Date.now()))),
        ).length;
        const focusSessions = days.reduce((s, d) => s + (+(S.focus || {})[d] || 0), 0);
        const items = [];
        if (tasksDone) items.push({ lbl: "Tasks finished", val: tasksDone });
        if (habitTicks) items.push({ lbl: "Habit check-ins", val: habitTicks });
        if (moveSessions) items.push({ lbl: "Move me moments", val: moveSessions });
        if (meals) items.push({ lbl: "Meals logged", val: meals });
        if (water) items.push({ lbl: "Glasses of water", val: water });
        if (sleepNights) items.push({ lbl: "Sleep logs", val: sleepNights });
        if (focusSessions) items.push({ lbl: "Focus sessions", val: focusSessions });
        if (notesCreated) items.push({ lbl: "Notes captured", val: notesCreated });
        const activeDays = days.filter(
          (d) =>
            (S.tdn || {})[d] ||
            (S.water || {})[d] ||
            (S.focus || {})[d] ||
            (S.habits || []).some((h) => S.hl?.[d + h.id]) ||
            (S.food || []).some((f) => f.d === d) ||
            ((S.jr || {})[d] && ((S.jr || {})[d].sleep != null || (S.jr || {})[d].wakeTime)),
        ).length;
        return {
          wStart,
          wEnd,
          items,
          activeDays,
          hasAny: items.length > 0,
        };
      };
      const openWeeklyRecapPop = (wStart, isAuto = false) => {
        const recap = buildWeeklyRecap(wStart),
          curWeek = weekStartOf(td()),
          prevWeek = dayoff(curWeek, -7),
          isCur = wStart === curWeek;
        entryGateActive = isAuto;
        if (isAuto) {
          S.weeklyRecapSeenWeek = curWeek;
          save(true);
        }
        openQuickPop(
          `<div class="guide-pop">
            <div class="guide-pop-head">
              <span class="guide-pop-greet">🌿 Weekly recap · ${esc(recap.wStart.slice(5))} – ${esc(recap.wEnd.slice(5))}</span>
              <button type="button" class="s" onclick="A.closeQuickPop()" aria-label="Close">✕</button>
            </div>
            <div class="g-seg" style="margin:2px 0 8px">
              <button type="button" class="${isCur ? "on" : ""}" onclick="A.openWeeklyRecap('${curWeek}')">This week</button>
              <button type="button" class="${!isCur ? "on" : ""}" onclick="A.openWeeklyRecap('${prevWeek}')">Last week</button>
            </div>
            <div class="guide-pop-card">
              <h2 class="guide-pop-title">What you did ${isCur ? "this week" : "last week"}</h2>
              <p class="guide-pop-detail">${recap.hasAny ? `You showed up on ${recap.activeDays} day${recap.activeDays === 1 ? "" : "s"}. Quiet or blank days carry zero penalty — every bit counts.` : "A quiet week with room to breathe. Blank days are completely okay — start fresh anytime."}</p>
              ${
                recap.items.length
                  ? `<div class="wc-recap-grid">${recap.items
                      .map(
                        (it) =>
                          `<div class="wc-recap-cell"><b>${it.val}</b><span>${esc(it.lbl)}</span></div>`,
                      )
                      .join("")}</div>`
                  : ""
              }
            </div>
            <div class="guide-pop-foot">
              <button type="button" class="g-btn pri" onclick="A.closeQuickPop()">Continue</button>
            </div>
          </div>`,
          true,
        );
      };
      const bootEntryFlow = () => {
        const today = td(),
          prevVisit = S.lastVisitDate || "",
          gapDays = prevVisit ? Math.round((new Date(today + "T12:00:00") - new Date(prevVisit + "T12:00:00")) / 864e5) : 0;
        const curWeek = weekStartOf(today),
          prevWeek = dayoff(curWeek, -7);

        if (prevVisit && gapDays >= 3) {
          entryGateActive = true;
          openQuickPop(
            `<div class="guide-pop">
              <div class="guide-pop-head">
                <span class="guide-pop-greet">🌷 Welcome back</span>
              </div>
              <div class="guide-pop-card">
                <h2 class="guide-pop-title">Good to see you again</h2>
                <p class="guide-pop-detail">It has been ${gapDays} days — and nothing is broken or lost. No streaks to fix, no catching up required. Just start gently from today.</p>
              </div>
              <div class="guide-pop-foot">
                <button type="button" class="g-btn pri" onclick="A.wbStartToday()">Start from today</button>
                <button type="button" class="g-btn" onclick="A.wbPickOne()">Pick one thing</button>
              </div>
            </div>`,
            false,
          );
          return;
        }

        S.lastVisitDate = today;
        persistLocal();

        if (S.weeklyRecapSeenWeek !== curWeek) {
          const prevRecap = buildWeeklyRecap(prevWeek);
          if (prevRecap.hasAny) {
            openWeeklyRecapPop(prevWeek, true);
            return;
          }
          S.weeklyRecapSeenWeek = curWeek;
          persistLocal();
        }
        renderOneThingBar();
      };
      const checkReminder = () => {
        const reminder = S.reminder,
          today = td();
        if (
          !reminder.enabled ||
          !reminder.time ||
          reminder.lastDate === today
        )
          return;
        const now = new Date(),
          currentTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
        if (currentTime < reminder.time) return;
        reminder.lastDate = today;
        save();
        if (
          typeof Notification === "undefined" ||
          Notification.permission !== "granted"
        )
          return;
        try {
          new Notification("My Wonderland · Check-in", {
            body: "Your scheduled time to check in is here.",
            icon: "icon/icon-192.png?v=18",
            tag: "wl-check-in",
          });
        } catch (error) {
          console.error("Could not show the Wonderland reminder:", error);
        }
      };
      const persistLocal = (data = S) => {
        try {
          localStorage[KEY] = JSON.stringify(data);
          const now = new Date();
          lastLocalSaveLabel = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
          return true;
        } catch (e) {
          console.error("Local save failed:", e);
          syncState("Local save failed: " + e.message);
          alert("Your changes could not be saved on this device. Export data or free storage space, then try again.");
          return false;
        }
      };
      const save = (touch = true) => {
        revision++;
        if (touch) {
          S.t = Date.now();
          dirty = 1;
          S.lastVisitDate = td();
        }
        if (!persistLocal()) return;
        badge();
        renderOneThingBar();
        clearTimeout(tm);
        if (touch) {
          scheduleDrivePush(3500);
        }
      };
      const R = () => {
          if (cur) cur();
          renderOneThingBar();
        },
        show = (t, f) => {
          curF = f;
          clearTimeout(deleteConfirmTimer);
          deleteConfirmTimer = null;
          dc = null;
          $("#ti").textContent = t;
          $("#m").hidden = false;
          cur = () => {
            $("#bd").innerHTML = f();
          };
          R();
        };
      // ---------- shared stats: ONE rule set for both rooms, always derived from real logs ----------
      const ST_BASE = 10,
        ST_CAP = 999,
        stCap = (n) => Math.max(ST_BASE, Math.min(ST_CAP, Math.round(n))),
        stShift = (d, n) => {
          const x = new Date(d + "T12:00:00");
          x.setDate(x.getDate() + n);
          return td(x);
        },
        ST_META = {
          WISDOM: ["WIS", "🔮", "#a882ff"],
          CONFIDENCE: ["CON", "🛡️", "#3f9c72"],
          STRENGTH: ["STR", "⚔️", "#ff7fae"],
          DISCIPLINE: ["DIS", "🔒", "#4b8bb3"],
          FOCUS: ["FOC", "🎯", "#ffc94d"],
        },
        ST_CLASS = {
          WISDOM: ["SCHOLAR", "Knowledge compounds every page you turn."],
          CONFIDENCE: ["PALADIN", "Your consistency builds unshakable self-trust."],
          STRENGTH: ["VALKYRIE", "Your body grows stronger with every rep."],
          DISCIPLINE: ["ROGUE", "Your peak days are who you are."],
          FOCUS: ["ARCHER", "Locked-in attention turns effort into mastery."],
        },
        stKeys = (o, upto) => Object.keys(o || {}).filter((d) => d <= upto),
        stMood = (d) => {
          const j = (S.jr || {})[d] || {},
            p = (S.books?.j || []).find((x) => x.d === d);
          return j.mood != null ? +j.mood : p?.f?.mood != null ? +p.f.mood : null;
        },
        stJournal = (d) => {
          const j = (S.jr || {})[d] || {},
            m = (S.mj || {})[d] || {},
            vals = [
              ...Object.values(j.am || {}),
              ...Object.values(j.pm || {}),
              j.int, j.free, m.g, m.n,
              ...Object.values(m).filter((x) => typeof x === "string"),
            ];
          return vals.some((x) => String(x || "").trim().length > 1);
        },
        stActive = (upto) => {
          const set = new Set();
          (S.doneTasks || []).forEach((x) => set.add(x.completedDate));
          (S.food || []).forEach((x) => set.add(x.d));
          stKeys(S.focus, upto).forEach((d) => S.focus[d] && set.add(d));
          stKeys(S.water, upto).forEach((d) => S.water[d] && set.add(d));
          (S.gym?.quests || []).forEach((q) =>
            stKeys(q.doneDates, upto).forEach((d) => q.doneDates[d] && set.add(d)),
          );
          return [...set].filter((d) => d <= upto);
        },
        stStreak = (upto, active) => {
          let d = active.includes(upto) ? upto : stShift(upto, -1),
            n = 0;
          while (active.includes(d)) {
            n++;
            d = stShift(d, -1);
          }
          return n;
        },
        stHabitRate = (upto) => {
          const habits = Math.max(1, (S.habits || []).length);
          let done = 0;
          for (let i = 0; i < 7; i++) {
            const d = stShift(upto, -i);
            Object.keys(S.hl || {}).forEach((k) => {
              if (k.slice(0, 10) === d && S.hl[k]) done++;
            });
          }
          return Math.min(1, done / (7 * habits));
        };

      // A signature of the raw inputs, used to keep any auto-corrected values in sync with the logs.
      const statSig = (i) =>
        JSON.stringify([
          i.tasks, i.gym, i.byAttr.STR, i.byAttr.WIS, i.byAttr.FOC,
          i.byAttr.CON, i.byAttr.DIS, i.focus, i.books, i.lessons,
          i.mood, i.journal, i.both, i.streak, i.hr, i.gymStreak,
        ]);
      const calcStats = (upto = td()) => {
        const quests = S.gym?.quests || [],
          tasks = (S.doneTasks || []).filter((x) => (x.completedDate || "") <= upto).length,
          skips = quests.reduce((a, q) => a + stKeys(q.skippedDates, upto).length, 0),
          gymDone = quests.reduce(
            (a, q) => a + stKeys(q.doneDates, upto).filter((d) => q.doneDates[d]).length,
            0,
          ),
          focus = stKeys(S.focus, upto).reduce((a, d) => a + (+S.focus[d] || 0), 0),
          moodGood = stKeys(S.jr, upto).filter((d) => stMood(d) >= 3).length,
          journalGood = stKeys(S.jr, upto).filter(stJournal).length,
          bothGood = stKeys(S.jr, upto).filter((d) => stMood(d) >= 3 && stJournal(d)).length,
          books = (S.lg?.books || []).filter((b) => b.s === 1 && (b.d || "9") <= upto).length,
          lessons = (S.lg?.lessons || []).filter((l) => (l.d || "9") <= upto).length,
          active = stActive(upto),
          streak = stStreak(upto, active),
          hr = stHabitRate(upto),
          gymDays = new Set(
            quests.flatMap((q) => stKeys(q.doneDates, upto).filter((d) => q.doneDates[d])),
          ).size,
          gymStreak = Math.max(
            0,
            ...quests.map((q) => {
              let d = q.doneDates?.[upto] ? upto : stShift(upto, -1),
                n = 0;
              while (q.doneDates?.[d]) {
                n++;
                d = stShift(d, -1);
              }
              return n;
            }),
          ),
          // Each gym quest also feeds the stat printed on its card (STR / WIS / FOC / CON / DIS).
          gymByAttr = { STR: 0, WIS: 0, FOC: 0, CON: 0, DIS: 0 },
          totalXP = S.xp || 0,
          level = Math.max(1, Math.floor(totalXP / 500) + 1),
          xpInLvl = totalXP % 500;
        quests.forEach((q) => {
          const n = stKeys(q.doneDates, upto).filter((d) => q.doneDates[d]).length;
          const qas = Array.isArray(q.attrs) && q.attrs.length ? q.attrs : [q.attr];
          qas.forEach((a) => {
            if (gymByAttr[a] != null) gymByAttr[a] += n;
          });
        });
        const mk = (k, v, why) => {
          const [short, icon, color] = ST_META[k];
          return { k, short, icon, color, v: stCap(v), why };
        };
        const attrs = [
          mk("WISDOM", ST_BASE + tasks * 4 + gymDone * 4 + gymByAttr.WIS * 2 + focus + books * 12 + lessons * 4,
            `${tasks} tasks · ${gymDone} gym quests (${gymByAttr.WIS} wisdom) · ${focus} focus sessions · ${books} books · ${lessons} lessons`),
          mk("CONFIDENCE", ST_BASE + tasks * 2 + gymDone * 2 + gymByAttr.CON * 3 + moodGood * 5 + journalGood * 4 + bothGood * 3,
            `${tasks} tasks · ${gymDone} gym quests (${gymByAttr.CON} confidence) · ${moodGood} good-mood days · ${journalGood} good journal days`),
          mk("STRENGTH", ST_BASE + gymDone * 4 + gymByAttr.STR * 6 + gymStreak * 2,
            `${gymDone} gym quests (${gymByAttr.STR} strength) · best gym streak ${gymStreak}d`),
          mk("DISCIPLINE", ST_BASE + streak * 4 + active.length + hr * 20 + gymByAttr.DIS * 3,
            `${streak}d streak · ${active.length} active days · ${Math.round(hr * 100)}% habits · ${gymByAttr.DIS} discipline quests`),
          mk("FOCUS", ST_BASE + focus * 4 + tasks + gymByAttr.FOC * 3,
            `${focus} focus sessions · ${tasks} tasks · ${gymByAttr.FOC} focus quests`),
        ];
        const sig = statSig({
          tasks, gym: gymDone, byAttr: gymByAttr, focus, books, lessons,
          mood: moodGood, journal: journalGood, both: bothGood,
          streak, hr: Math.round(hr * 100), gymStreak,
        });
        if (S.statFix && S.statFix.sig === sig && S.statFix.vals)
          attrs.forEach((a) => {
            if (S.statFix.vals[a.k] != null) a.v = S.statFix.vals[a.k];
          });
        const topAttr = [...attrs].sort((a, b) => b.v - a.v)[0],
          [clsName, clsTag] = ST_CLASS[topAttr.k];
        return {
          attrs, topAttr, clsName, clsTag, sig, totalXP, level, xpInLvl,
          xpToNext: 500 - xpInLvl, tasks, questsDone: gymDone, focus,
          moodGood, journalGood, books, lessons, streak, hr, gymDays, gymByAttr,
          bestStreak: gymStreak, activeDays: active.length, skips,
          rate: gymDone + skips ? gymDone / (gymDone + skips) : 0,
          totalQuests: quests.length,
          todayTasks: quests.filter((q) => q.doneDates?.[td()]).length,
          protToday: (S.food || []).filter((x) => x.d === upto)
            .reduce((a, x) => a + (+x.p || 0), 0),
          focusToday: (S.focus || {})[upto] || 0,
          waterLiters: (((S.water || {})[upto] || 0) * 0.25).toFixed(1),
          gymXP: gymDone * 100, upto,
        };
      };

      const ST_GUIDE = {
        WISDOM: (s) => [
          ["Finish tasks in the main room", "+4 each", `${s.tasks} tasks done`, "Tasks desk → complete a task."],
          ["Finish a Move me quest", "+4 each", `${s.questsDone} Move me quests done`, "Gym Room → Move me → complete a workout."],
          ["Finish a ♦ Wisdom gym quest", "+2 extra", `${s.gymByAttr?.WIS || 0} wisdom quests`, "Give a Move me quest the WIS attribute for an extra boost."],
          ["Finish a focus session", "+1 each", `${s.focus} sessions`, "Timer → run and finish a focus session."],
          ["Finish a book or log a lesson", "+12 / +4", `${s.books} books · ${s.lessons} lessons`, "Journal shelf or Logs → mark finished / add a lesson."],
        ],
        CONFIDENCE: (s) => [
          ["Finish tasks (either room)", "+2 each", `${s.tasks} tasks · ${s.questsDone} Move me quests`, "Every completed task counts here."],
          ["Finish a ♥ Confidence gym quest", "+3 extra", `${s.gymByAttr?.CON || 0} confidence quests`, "Give a Move me quest the CON attribute for an extra boost."],
          ["Rate your mood Happy or Very happy", "+5 per day", `${s.moodGood} good-mood days`, "Journal → tap a happy cat face on today's page."],
          ["Write a real journal entry", "+4 per day", `${s.journalGood} good journal days`, "Journal → write at least a line in Morning or Night."],
          ["Good mood + journal on the same day", "+3 bonus", "both together", "Do both on one day for an extra boost."],
        ],
        STRENGTH: (s) => [
          ["Finish Move me quests only", "+4 each", `${s.questsDone} Move me quests done`, "Gym Room → Move me → complete a workout or tick its moves."],
          ["Finish a ♠ Strength quest", "+6 extra", `${s.gymByAttr?.STR || 0} strength quests`, "Give a Move me quest the STR attribute for the biggest boost."],
          ["Keep a Move me streak", "+2 per streak day", `best ${s.bestStreak}d`, "Complete a Move me quest on consecutive days."],
        ],
        DISCIPLINE: (s) => [
          ["Do something every day", "+4 per streak day", `${s.streak}d current streak`, "Any task, workout, meal, focus session or habit tick keeps the chain alive."],
          ["Have an active day", "+1 per day", `${s.activeDays} active days`, "Show up daily — consistency matters more than volume."],
          ["Tick your habits", "+20 max", `${Math.round(s.hr * 100)}% habit rate`, "Tick your habits over the last 7 days."],
          ["Finish a ♣ Discipline gym quest", "+3 extra", `${s.gymByAttr?.DIS || 0} discipline quests`, "Give a gym quest the DIS attribute for an extra boost."],
        ],
        FOCUS: (s) => [
          ["Finish a focus session", "+4 each", `${s.focus} sessions`, "Timer → finish a focus session (not just start one)."],
          ["Finish tasks", "+1 each", `${s.tasks} tasks`, "Completing tasks sharpens focus too."],
          ["Finish a ✦ Focus gym quest", "+3 each", `${s.gymByAttr?.FOC || 0} focus quests`, "Meditation / reading quests in the Gym Room add here."],
        ],
      };
      const vStatGuide = (k) => {
        const s = calcStats(),
          a = s.attrs.find((x) => x.k === k) || s.attrs[0];
        return `<div class="card" style="text-align:center"><div style="font-size:34px">${a.icon}</div><b style="font-size:20px;color:var(--r)">${a.k} · ${a.v}</b><div class="g-sub">${esc(a.why)}</div></div>
          <h4>How to level up ${a.k}</h4>
          ${ST_GUIDE[a.k](s)
            .map(
              ([t, p, c, h]) =>
                `<div class="card"><div class="row"><b>${t}</b><span style="color:var(--ok);font-weight:700">${p}</span></div><small>${esc(c)}</small><div class="g-sub">${esc(h)}</div></div>`,
            )
            .join("")}
          <small class="g-sub">Numbers update automatically from your logs in both rooms. Tap another stat from the 📊 button to switch.</small>`;
      };
      let statTab = "all",
        statScope = "d",
        statChecked = 0;
      const statPeriodData = (scope) => {
        const today = td();
        let days = [today],
          lbl = `Today · ${today}`;
        if (scope === "w") {
          days = wk(today);
          lbl = `This week (Sun–Sat) · ${days[0].slice(5)} → ${days[6].slice(5)}`;
        } else if (scope === "m") {
          const y = +today.slice(0, 4),
            m = +today.slice(5, 7),
            dim = new Date(y, m, 0).getDate();
          days = [...Array(dim)].map((_, i) => `${today.slice(0, 8)}${pad(i + 1)}`);
          lbl = `${new Date(today + "T12:00:00").toLocaleString("en", { month: "long", year: "numeric" })} (1–${dim})`;
        }
        const daySet = new Set(days);
        const quests = S.gym?.quests || [];
        const tasksN = (S.doneTasks || []).filter((x) => daySet.has(x.completedDate)).length;
        const gymByAttr = { STR: 0, WIS: 0, FOC: 0, CON: 0, DIS: 0 };
        let gymTotal = 0;
        quests.forEach((q) => {
          const n = Object.keys(q.doneDates || {}).filter((d) => q.doneDates[d] && daySet.has(d)).length;
          gymTotal += n;
          const qas = Array.isArray(q.attrs) && q.attrs.length ? q.attrs : [q.attr];
          qas.forEach((a) => {
            if (gymByAttr[a] != null) gymByAttr[a] += n;
          });
        });
        const focusN = days.reduce((a, d) => a + (+(S.focus || {})[d] || 0), 0);
        const booksN = (S.lg?.books || []).filter((b) => b.s === 1 && daySet.has(b.d)).length;
        const lessonsN = (S.lg?.lessons || []).filter((l) => daySet.has(l.d)).length;
        const moodGoodN = days.filter((d) => stMood(d) >= 3).length;
        const journalN = days.filter((d) => stJournal(d)).length;
        const habTicks = Object.keys(S.hl || {}).filter((k) => daySet.has(k.slice(0, 10)) && S.hl[k]).length;
        const rtTicks = Object.keys(S.rtl || {}).filter((k) => daySet.has(k.slice(0, 10)) && S.rtl[k]).length;
        const gymDays = new Set(
          quests.flatMap((q) => Object.keys(q.doneDates || {}).filter((d) => q.doneDates[d] && daySet.has(d))),
        ).size;
        const raw = [
          { k: "WISDOM", pts: tasksN * 4 + gymTotal * 4 + gymByAttr.WIS * 2 + focusN + booksN * 12 + lessonsN * 4 },
          { k: "CONFIDENCE", pts: tasksN * 2 + gymTotal * 2 + gymByAttr.CON * 3 + moodGoodN * 5 + journalN * 4 },
          { k: "STRENGTH", pts: gymTotal * 4 + gymByAttr.STR * 6 + gymDays * 2 },
          { k: "DISCIPLINE", pts: habTicks * 2 + rtTicks + gymByAttr.DIS * 3 },
          { k: "FOCUS", pts: focusN * 4 + tasksN + gymByAttr.FOC * 3 },
        ];
        const totalPts = raw.reduce((a, x) => a + x.pts, 0);
        return {
          lbl,
          totalPts,
          slices: raw.map((x) => {
            const [short, icon, color] = ST_META[x.k];
            return {
              k: x.k,
              short,
              icon,
              color,
              pts: x.pts,
              pct: totalPts > 0 ? Math.round((x.pts / totalPts) * 100) : 0,
            };
          }),
        };
      };
      const statPieSvg = (slices, totalPts) => {
        if (!totalPts) {
          return `<svg class="wl-pie-svg" viewBox="0 0 180 180" role="img" aria-label="No activity logged yet in this period">
            <circle cx="90" cy="90" r="68" fill="rgba(255,255,255,0.45)" stroke="rgba(168,144,232,0.35)" stroke-width="18"/>
            <text x="90" y="88" text-anchor="middle" font-size="13" font-weight="700" fill="#7c6d84">0 pts</text>
            <text x="90" y="104" text-anchor="middle" font-size="10" fill="#9a8ba6">Log actions</text>
          </svg>`;
        }
        const cx = 90, cy = 90, R = 74;
        let angle = -Math.PI / 2;
        const active = slices.filter((s) => s.pts > 0);
        const paths = active.map((s) => {
          const frac = s.pts / totalPts;
          if (frac >= 0.999) {
            return `<circle class="wl-pie-slice" cx="${cx}" cy="${cy}" r="${R}" fill="${s.color}" onclick="A.stat('${s.k}')"><title>${s.short}: ${s.pts} pts (100%)</title></circle>`;
          }
          const a0 = angle,
            a1 = angle + frac * Math.PI * 2;
          angle = a1;
          const x0 = cx + R * Math.cos(a0),
            y0 = cy + R * Math.sin(a0),
            x1 = cx + R * Math.cos(a1),
            y1 = cy + R * Math.sin(a1),
            large = frac > 0.5 ? 1 : 0;
          return `<path class="wl-pie-slice" d="M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${R},${R} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z" fill="${s.color}" stroke="rgba(255,255,255,0.85)" stroke-width="2" onclick="A.stat('${s.k}')"><title>${s.short}: ${s.pts} pts (${s.pct}%)</title></path>`;
        }).join("");
        return `<svg class="wl-pie-svg" viewBox="0 0 180 180" role="img" aria-label="Overall stats pie chart">${paths}<circle cx="${cx}" cy="${cy}" r="26" fill="rgba(255,252,255,0.88)" stroke="rgba(255,255,255,0.9)" stroke-width="1.5"/><text x="${cx}" y="${cy + 2}" text-anchor="middle" font-size="13" font-weight="800" fill="#2f2a5a">${totalPts}</text><text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#7c6d84">PTS</text></svg>`;
      };
      const ST_FORMULA = {
        WISDOM: "10 + tasks×4 + gym×4 + ♦quest×2 + focus×1 + books×12 + lessons×4",
        CONFIDENCE: "10 + tasks×2 + gym×2 + ♥quest×3 + goodMood×5 + goodJournal×4 + both×3",
        STRENGTH: "10 + gym×4 + ♠quest×6 + gymStreak×2",
        DISCIPLINE: "10 + dailyStreak×4 + activeDays×1 + habitRate×20 + ♣quest×3",
        FOCUS: "10 + focus×4 + tasks×1 + ✦quest×3",
      };
      const auditStats = () => {
        const s = calcStats(),
          qs = S.gym?.quests || [],
          done = qs.flatMap((q) =>
            Object.keys(q.doneDates || {}).filter((d) => q.doneDates[d]).map((d) => ({ d, q })),
          ),
          byAttr = { STR: 0, WIS: 0, FOC: 0, CON: 0, DIS: 0 };
        done.forEach(({ q }) => {
          const qas = Array.isArray(q.attrs) && q.attrs.length ? q.attrs : [q.attr];
          qas.forEach((a) => {
            if (byAttr[a] != null) byAttr[a]++;
          });
        });
        const tasks = (S.doneTasks || []).length,
          focus = Object.values(S.focus || {}).reduce((a, b) => a + (+b || 0), 0),
          books = (S.lg?.books || []).filter((b) => b.s === 1).length,
          lessons = (S.lg?.lessons || []).length,
          mood = stKeys(S.jr, td()).filter((d) => stMood(d) >= 3).length,
          journal = stKeys(S.jr, td()).filter(stJournal).length,
          both = stKeys(S.jr, td()).filter((d) => stMood(d) >= 3 && stJournal(d)).length,
          days = new Set(done.map((x) => x.d)).size,
          gymStreak = s.bestStreak,
          expected = {
            WISDOM: Math.min(999, Math.max(10, Math.round(10 + tasks * 4 + done.length * 4 + byAttr.WIS * 2 + focus + books * 12 + lessons * 4))),
            CONFIDENCE: Math.min(999, Math.max(10, Math.round(10 + tasks * 2 + done.length * 2 + byAttr.CON * 3 + mood * 5 + journal * 4 + both * 3))),
            STRENGTH: Math.min(999, Math.max(10, Math.round(10 + done.length * 4 + byAttr.STR * 6 + gymStreak * 2))),
            DISCIPLINE: Math.min(999, Math.max(10, Math.round(10 + s.streak * 4 + days + Math.round(s.hr * 20) + byAttr.DIS * 3))),
            FOCUS: Math.min(999, Math.max(10, Math.round(10 + focus * 4 + tasks + byAttr.FOC * 3))),
          };
        const sig = statSig({
          tasks, gym: done.length, byAttr, focus, books, lessons,
          mood, journal, both, streak: s.streak,
          hr: Math.round(s.hr * 100), gymStreak,
        });
        const bad = s.attrs.filter((a) => a.v !== expected[a.k]);
        if (bad.length) {
          // Self-heal: persist the recalculated values against these exact inputs.
          S.statFix = { sig, vals: { ...expected } };
          save(false);
        }
        const fixed = calcStats();
        return {
          fixed: bad.length,
          inputs: { tasks, gym: done.length, byAttr, focus, books, lessons, mood, journal, both, days, streak: s.streak, hr: Math.round(s.hr * 100) },
          rows: fixed.attrs.map((a) => ({ k: a.k, shown: a.v, expected: expected[a.k], ok: a.v === expected[a.k] })),
        };
      };
      const vStatInsights = () => {
        const a = auditStats();
        return `<small class="g-sub">Every number is checked against your raw logs in both rooms${a.fixed ? ` · auto-corrected ${a.fixed} just now` : ""}. Checked ${statChecked ? new Date(statChecked).toLocaleTimeString() : "just now"}.</small>
          <div class="card" style="border-color:#c9b6ff"><div class="row"><b style="font-family:inherit">Inputs</b><button class="g-btn sm" onclick="A.recalc()">↻ Recalculate</button></div>
            <div class="g-sub">Tasks ${a.inputs.tasks} · Gym quests ${a.inputs.gym} (STR ${a.inputs.byAttr.STR}, WIS ${a.inputs.byAttr.WIS}, FOC ${a.inputs.byAttr.FOC}, CON ${a.inputs.byAttr.CON}, DIS ${a.inputs.byAttr.DIS}) · Focus ${a.inputs.focus} · Books ${a.inputs.books} · Lessons ${a.inputs.lessons} · Good mood ${a.inputs.mood} · Good journal ${a.inputs.journal} · Streak ${a.inputs.streak}d · Habits ${a.inputs.hr}%</div>
          </div>
          ${a.rows
            .map((r) => {
              const meta = ST_META[r.k];
              return `<div class="q-card" style="--qc:${meta[2]};cursor:pointer;display:block" role="button" onclick="A.stat('${r.k}')">
                <div class="q-title">${meta[1]} ${r.k} <span style="margin-left:auto;color:${r.ok ? "var(--ok)" : "#c8102e"}">${r.ok ? "✓ OK" : "⚠ Mismatch"}</span></div>
                <div class="g-sub" style="font-family:monospace;font-size:11px">${esc(ST_FORMULA[r.k])}</div>
                <div class="q-meta"><span>Shown <b>${r.shown}</b></span><span>Recalculated <b>${r.expected}</b></span></div>
              </div>`;
            })
            .join("")}
          <small class="g-sub">Tap any row for the full guide. All values are capped at ${ST_CAP}.</small>`;
      };
      const vStats = () => {
        const s = calcStats(),
          pd = statPeriodData(statScope);
        return `<div class="g-seg"><button class="${statTab === "all" ? "on" : ""}" onclick="A.statTab('all')">🥧 Overview</button><button class="${statTab === "check" ? "on" : ""}" onclick="A.statTab('check')">🔍 Insights check</button></div>` +
          (statTab === "check"
            ? vStatInsights()
            : `<div class="g-seg" role="tablist" aria-label="Stats timeframe"><button class="${statScope === "d" ? "on" : ""}" onclick="A.statScope('d')">Daily</button><button class="${statScope === "w" ? "on" : ""}" onclick="A.statScope('w')">Weekly</button><button class="${statScope === "m" ? "on" : ""}" onclick="A.statScope('m')">Monthly</button></div>
          <div class="card wl-pie-card">
            <div class="row" style="width:100%;margin:0"><b>Activity Share</b><small class="g-sub">${esc(pd.lbl)}</small></div>
            <div class="wl-pie-wrap">
              ${statPieSvg(pd.slices, pd.totalPts)}
              <div class="wl-pie-legend">${pd.slices.map((sl) => `<button type="button" class="wl-pie-row" onclick="A.stat('${sl.k}')"><span class="wl-pie-sw" style="background:${sl.color}"></span><span>${sl.icon} ${sl.short}</span><span class="wl-pie-val">${sl.pct}% · ${sl.pts}pt</span></button>`).join("")}</div>
            </div>
          </div>
          <div class="g-tiles">${s.attrs
            .map(
              (a) =>
                `<div class="g-tile" style="cursor:pointer" role="button" tabindex="0" onclick="A.stat('${a.k}')" onkeydown="event.key=='Enter'&&A.stat('${a.k}')"><b style="color:${a.color}">${a.v}</b><small>${a.icon} ${a.short}</small></div>`,
            )
            .join("")}</div>
          <div class="card"><b>${s.clsName}</b><div class="g-sub">${s.clsTag}</div><small>Tasks ${s.tasks} · Move me quests ${s.questsDone} · Focus ${s.focus} · Active days ${s.activeDays}</small><div class="row" style="margin-top:8px;flex-wrap:wrap"><button type="button" class="g-btn sm" onclick="A.openWeeklyRecap()">📅 View weekly recap</button><button type="button" class="g-btn sm" onclick="A.open('walk')">🏃 Move me</button><button type="button" class="g-btn sm" onclick="A.open('gymtv')">🏋️ Workout Insights</button></div></div>`);
      };
      window.WLSTAT = { calc: calcStats, guide: vStatGuide, all: vStats, meta: ST_META, base: ST_BASE, cap: ST_CAP };
      // ---------- calendar
      let cm = new Date(),
        cd = td(),
        pday = td(),
        calTab = "schedule",
        calScheduleSub = "daily",
        calYearView = new Date().getFullYear(),
        pediting = null,
        visionBusy = false,
        visionBoardMode = "monthly",
        visionMonth = td().slice(0, 7),
        visionYear = String(new Date().getFullYear());
      const hrl = (h) => {
        const f = (x) => `${x % 12 || 12}${x % 24 < 12 ? "AM" : "PM"}`;
        return `${f(h)} – ${f(h + 1)}`;
      },
        HRS = [...Array(24)].map((_, i) => i),
        REPS = ["none", "daily", "everyN", "weekly", "monthly", "yearly"],
        RLB = {
          none: "None",
          daily: "Daily",
          everyN: "Every N days",
          weekly: "Weekly",
          monthly: "Monthly",
          yearly: "Yearly",
        },
        repMatch = (r, k) => {
          if (!r || !r.from || k < r.from || (!r.t && !r.work)) return false;
          const a = new Date(r.from + "T12:00:00"),
            b = new Date(k + "T12:00:00"),
            diffDays = Math.round((b - a) / 864e5);
          if (r.rep == "daily") return true;
          if (r.rep == "everyN") {
            const step = Math.max(1, Math.round(+r.every || 2));
            return diffDays >= 0 && diffDays % step === 0;
          }
          if (r.rep == "weekly")
            return a.getDay() == b.getDay() && diffDays % 7 == 0;
          if (r.rep == "yearly") {
            const lastY = new Date(
              b.getFullYear(),
              a.getMonth() + 1,
              0,
            ).getDate();
            return (
              b.getMonth() == a.getMonth() &&
              (b.getDate() == a.getDate() ||
                (a.getDate() > lastY && b.getDate() == lastY))
            );
          }
          const last = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate();
          return (
            b.getDate() == a.getDate() ||
            (a.getDate() > last && b.getDate() == last)
          );
        },
        repFor = (h, k) =>
          (S.calRep || []).find((r) => r.h == h && repMatch(r, k || cd));
      const priRow = (i, a, dk = cd) => {
        const x = (a || [])[i] || {};
        const sortedTasks = (S.tasks || [])
          .slice()
          .sort((A1, B1) => sc(B1) - sc(A1));
        const matchedLive = x.taskId
          ? sortedTasks.find((t) => t.id === x.taskId)
          : null;
        const matchedDone =
          !matchedLive && x.taskId
            ? (S.doneTasks || [])
                .slice()
                .reverse()
                .find((d) => d.task?.id === x.taskId)
            : null;
        const legacyVal =
          !matchedLive && !matchedDone && x.t ? `__legacy__:${x.t}` : "";
        const opts =
          `<option value="">— Pick a task —</option>` +
          (matchedDone
            ? `<option value="${esc(matchedDone.task.id)}" selected>✓ ${esc(taskDisplayTitle(matchedDone.task))}</option>`
            : "") +
          (legacyVal
            ? `<option value="${esc(legacyVal)}" selected>${esc(x.t)} (custom)</option>`
            : "") +
          sortedTasks
            .map((t) => {
              const lbl = taskDisplayTitle(t);
              const sel =
                matchedLive && matchedLive.id === t.id ? " selected" : "";
              return `<option value="${esc(t.id)}"${sel}>${QT[qd(t)]} ${t.parentId ? "↳ " : ""}${esc(lbl)}</option>`;
            })
            .join("");
        const isChecked = matchedDone ? true : matchedLive ? !!x.d : !!x.d;
        return `<div class="cal-pri-row"><input type="checkbox" ${isChecked ? "checked" : ""} onchange="WL_PLAN.priDone('${dk}',${i},this.checked)" aria-label="done"><select class="cal-pri-sel" onchange="WL_PLAN.priPick('${dk}',${i},this.value)" aria-label="Top priority ${i + 1}">${opts}</select>${matchedLive ? `<button type="button" class="s cal-pri-go" title="Open task" onclick="A.tchip('${matchedLive.id}')">↗</button>` : `<span class="cal-pri-sp" aria-hidden="true"></span>`}</div>`;
      };
      const gcs = () => {
        const evs = gcalEventsByDate[cd] || [];
        const evHtml = evs.length
          ? `<div class="gcal-list">${evs.map((e) => `<div class="gcal-ev" style="--gc:${esc(e.color)}"><span class="gcal-t">${esc(e.time)}</span><b>${esc(e.title)}</b><small>${esc(e.calName)}</small></div>`).join("")}</div>`
          : `<small class="g-sub">${esc(gcalMsg || "Load your read-only Google Calendar events for this day.")}</small>`;
        return `<div class="row" style="gap:6px;margin-bottom:6px"><button type="button" class="g-btn sm pri" style="flex:1" onclick="A.gcalLoad()" ${gcalLoading ? "disabled" : ""}>${gcalLoading ? "Loading…" : "↻ Load Events (" + cd + ")"}</button><button type="button" class="g-btn sm" onclick="A.gcal()">↗ Open Calendar</button></div>${evHtml}<div style="margin-top:8px"><input id=et placeholder="New event"><div class=row><input id=es type=time value=09:00><input id=ee type=time value=10:00></div><button style="width:100%" onclick="A.cadd()">Add to Google Calendar</button></div>`;
      };
      // ---------- period / fertility calculation ----------
      const pShift = (d, n) => {
          const x = new Date(d + "T12:00:00");
          x.setDate(x.getDate() + n);
          return td(x);
        },
        pDiff = (a, b) =>
          Math.round(
            (new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5,
          ),
        pStats = () => {
          const cs = (S.period?.cycles || [])
            .filter((c) => c && c.start)
            .sort((a, b) => (a.start < b.start ? -1 : 1)),
            defLen = Math.max(1, +S.period?.len || 28),
            defPlen = Math.max(1, +S.period?.plen || 5),
            gaps = cs.slice(1).map((c, i) => pDiff(cs[i].start, c.start)).slice(-6),
            avg = gaps.length
              ? Math.max(1, Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length))
              : defLen,
            lens = cs
              .map((c) => pDiff(c.start, c.end || pShift(c.start, defPlen - 1)) + 1)
              .slice(-6),
            plen = lens.length
              ? Math.max(1, Math.round(lens.reduce((a, b) => a + b, 0) / lens.length))
              : defPlen,
            last = cs[cs.length - 1],
            next = last ? pShift(last.start, avg) : td(),
            ov = pShift(next, -14),
            fertile = [pShift(ov, -5), pShift(ov, 1)];
          return {
            cs, gaps, avg, plen, last, next, ov, fertile,
            day: last ? pDiff(last.start, td()) + 1 : 0,
            until: pDiff(td(), next),
          };
        },
        PHASES = {
          menstrual: { emoji: "🌸", label: "Period" },
          follicular: { emoji: "🌱", label: "Follicular" },
          ovulation: { emoji: "🌼", label: "Ovulation" },
          luteal: { emoji: "🍃", label: "Luteal" },
          predicted: { emoji: "🌷", label: "Predicted" },
        },
        pPhase = (k, st = pStats()) => {
          const on = st.cs.find(
            (c) => k >= c.start && k <= (c.end || pShift(c.start, st.plen - 1)),
          );
          if (on) return { key: "menstrual", ...PHASES.menstrual, logged: true };
          if (!st.last) return null;
          if (k >= st.next && k <= pShift(st.next, st.plen - 1))
            return { key: "predicted", ...PHASES.predicted, predicted: true };
          if (k === st.ov) return { key: "ovulation", ...PHASES.ovulation };
          if (k > st.last.start && k < st.ov)
            return { key: "follicular", ...PHASES.follicular };
          if (k > st.ov && k < st.next)
            return { key: "luteal", ...PHASES.luteal };
          return null;
        };
      const vPeriod = () => {
        const st = pStats(),
          nowPhase = pPhase(td(), st),
          legend = ["menstrual", "follicular", "ovulation", "luteal", "predicted"]
            .map((k) => `<span>${PHASES[k].emoji} ${PHASES[k].label}</span>`)
            .join(" · ");
        // period cycle month grid
        const y = cm.getFullYear(), m = cm.getMonth(), f = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate();
        let pgCells = "<i></i>".repeat(f);
        for (let d = 1; d <= n; d++) {
          const k = `${y}-${pad(m + 1)}-${pad(d)}`, ph = pPhase(k, st), isToday = k === td();
          pgCells += `<b class="${isToday ? 'today' : ''}" style="${ph?.key==='menstrual'?'background:#ff9ec7;color:#fff':ph?.key==='ovulation'?'background:#ffe3a3;color:#2b1a22':ph?.key==='predicted'?'background:#ffd6e8;color:#7a1f4e':''}" title="${ph ? ph.label : ''}" onclick="A.day('${k}')">${d}<u>${ph ? ph.emoji : ''}</u></b>`;
        }
        return `<div class="q-top" style="background:linear-gradient(135deg,#7a1f4e,#b3265e);border-color:#ff9ec7;padding:10px 12px">
          <div class="q-top-row"><b style="font-family:inherit">🌸 Period</b><small>${nowPhase ? `${nowPhase.emoji} ${nowPhase.label}` : "not started"}</small></div>
          <div class="g-bar lt" style="margin-top:6px"><i style="width:${Math.min(100, (st.day / st.avg) * 100)}%;background:#ff9ec7"></i></div>
          <div class="q-meta" style="color:#ffe3ef;margin-top:6px"><span>day <b>${st.day || "—"}</b>/~${st.avg}</span><span>next <b>${st.next}</b> (${st.until >= 0 ? st.until + "d" : -st.until + "d late"})</span><span>ovulation <b>${st.ov}</b></span></div>
          <div class="q-meta" style="color:#ffe3ef;font-size:10px;line-height:1.5">${legend}</div>
          <small style="opacity:.85">Fertile window ${st.fertile[0]} → ${st.fertile[1]} · 🌷 flower = predicted period · 🌸 sakura = your logged days</small>
        </div>
        <div class="card" style="padding:8px">
          <div class="row" style="margin:0 0 6px"><button class="s" onclick="A.nav(-1)">◀</button><b>${cm.toLocaleString("en", { month: "long", year: "numeric" })}</b><button class="s" onclick="A.nav(1)">▶</button></div>
          <div class="grid">${"SMTWTFS".split("").map((x) => `<small>${x}</small>`).join("")}</div>
          <div class="grid">${pgCells}</div>
        </div>
        <div class="q-card" style="--qc:#ff9ec7;display:block;cursor:default;padding:8px 10px">
          <div class="row" style="gap:5px"><input id=pstart-date type=date value="${td()}" style="flex:1;min-width:0"><button class="g-btn sm" onclick="A.pstart()">Start</button><input id=pend-date type=date value="${td()}" style="flex:1;min-width:0"><button class="g-btn sm" onclick="A.pend()">End</button><button class="g-btn sm" onclick="A.pundo()">↶</button></div>
          <details class="g-more" style="margin-top:6px"><summary>Lengths &amp; details</summary>
            <div class="row" style="gap:5px"><label style="flex:1">Cycle<input id=plen type=number min=15 max=60 value="${st.avg}"></label><label style="flex:1">Period<input id=pplen type=number min=1 max=15 value="${st.plen}"></label><button class="g-btn sm" onclick="A.psetp()">Save</button></div>
            <small class="g-sub">${st.gaps.length ? `Average of ${st.gaps.length} cycle${st.gaps.length == 1 ? "" : "s"}: ${st.gaps.join(", ")} days` : "Log two starts to learn your average."}</small>
          </details>
        </div>
        <div class="q-card" style="--qc:#ff9ec7;display:block;cursor:default;padding:8px 10px">
          <div class="q-title" style="font-size:13px">🧾 Cycles <small class="g-sub">${st.cs.length}</small></div>
          ${[...st.cs]
            .reverse()
            .map((c) => {
              const key = c.id || c.start,
                days = pDiff(c.start, c.end || td()) + 1;
              return `<div style="border-top:1px solid #f3e0ea;padding:4px 0"><div class="row" style="gap:4px"><span class="g-sub" style="flex:1">${c.start} → ${c.end || "now"} · ${days}d</span><button class="q-ico" onclick="A.peditToggle('${key}')" aria-label="Edit cycle">✎</button><button class="q-ico del" onclick="A.pdel('${key}')" aria-label="Delete cycle">✕</button></div>
                ${pediting === key ? `<div class="row" style="gap:4px"><input type=date value="${c.start}" onchange="A.pedit('${key}','start',this.value)" style="flex:1;min-width:0"><input type=date value="${c.end || ""}" onchange="A.pedit('${key}','end',this.value)" style="flex:1;min-width:0"></div>` : ""}</div>`;
            })
            .join("") || '<small class="g-sub">No cycles yet — pick a start date and tap Start.</small>'}
        </div>`;
      };
      let slotSelDate = "",
        slotSelHours = new Set(),
        slotRepMode = "none",
        slotRepEveryN = 2,
        aptFormOpen = false,
        slotCatMgrOpen = false,
        editingSlotCatId = null,
        lastEnergyMoveMsg = "";
      const DEFAULT_SLOT_CATS = [
        { id: "work", name: "Work session", icon: "💼", color: "#ffe599", isWork: true },
        { id: "study", name: "Study", icon: "📚", color: "#dbeafe", isWork: false },
        { id: "personal", name: "Personal", icon: "🌷", color: "#fce7f3", isWork: false },
        { id: "rest", name: "Rest / Break", icon: "🍵", color: "#dcfce7", isWork: false },
      ];
      const ensureSlotCategories = () => {
        if (!Array.isArray(S.slotCategories) || !S.slotCategories.length) {
          S.slotCategories = DEFAULT_SLOT_CATS.map((c) => ({ ...c }));
        }
        return S.slotCategories;
      };
      const ensurePlanDay = (d = cd || td()) => {
        const P = (S.plan[d] = S.plan[d] || {});
        if (!P.s || typeof P.s !== "object") P.s = {};
        if (!P.work || typeof P.work !== "object") P.work = {};
        if (!P.slotCat || typeof P.slotCat !== "object") P.slotCat = {};
        return P;
      };
      const slotLabelFor = (d, h) => {
        const P = S.plan[d] || {};
        if (P.s && P.s[h] !== undefined) return P.s[h];
        const hit = (S.calRep || []).find(
          (r) => +r.h === +h && r.t && repMatch(r, d),
        );
        return hit ? hit.t : "";
      };
      const slotCatFor = (d, h) => {
        const cats = ensureSlotCategories();
        const P = S.plan[d] || {};
        let cid = P.slotCat?.[h] || "";
        if (!cid) {
          const hit = (S.calRep || []).find(
            (r) => +r.h === +h && (r.catId || r.work) && repMatch(r, d),
          );
          if (hit?.catId) cid = hit.catId;
          else if (P.work?.[h] || hit?.work) cid = "work";
        }
        if (!cid) return null;
        return (
          cats.find((c) => c.id === cid) ||
          (cid === "work" ? cats.find((c) => c.isWork) || null : null)
        );
      };
      const isWorkSlot = (d, h) => {
        const cat = slotCatFor(d, h);
        if (cat) return !!cat.isWork;
        return !!(
          (S.plan[d]?.work && S.plan[d].work[h]) ||
          (S.calRep || []).some((r) => +r.h === +h && r.work && repMatch(r, d))
        );
      };
      const renderSlotCatMgr = () => {
        if (!slotCatMgrOpen) return "";
        const cats = ensureSlotCategories();
        const taskCats = ensureTaskCategories();
        return `<div class="dp-cat-mgr" role="region" aria-label="Manage hour session and task categories">
          <div class="dp-cm-head"><b>🏷 Hour Session Categories</b><button type="button" class="s" onclick="A.slotCatMgr()">Hide ▴</button></div>
          <div class="dp-cm-add">
            <input id="sc_ico" class="dp-cm-ico" value="🏷" maxlength="4" aria-label="Icon" title="Emoji icon">
            <input id="sc_name" placeholder="New hour category (e.g. Gym, Study)…" onkeydown="if(event.key==='Enter'){event.preventDefault();A.slotCatAdd();}">
            <input id="sc_col" type="color" class="dp-cm-col" value="#dbeafe" aria-label="Highlight color" title="Highlight color">
            <label class="dp-cm-chk" title="Allow Fit tasks to schedule tasks into this category"><input id="sc_work" type="checkbox"><span>Work</span></label>
            <button type="button" class="g-btn sm pri" onclick="A.slotCatAdd()">＋ Add</button>
          </div>
          <div class="dp-cm-list">${cats
            .map((c) => {
              const isEdit = editingSlotCatId === c.id;
              return `<div class="dp-cm-row${isEdit ? " is-edit" : ""}">
                ${
                  isEdit
                    ? `<input id="sce_ico_${c.id}" class="dp-cm-ico" value="${esc(c.icon || "🏷")}" maxlength="4" aria-label="Icon">
                       <input id="sce_name_${c.id}" value="${esc(c.name)}" aria-label="Category name" onkeydown="if(event.key==='Enter'){event.preventDefault();A.slotCatSave('${c.id}');}">
                       <input id="sce_col_${c.id}" type="color" class="dp-cm-col" value="${esc(c.color || "#dbeafe")}" aria-label="Color">
                       <label class="dp-cm-chk"><input id="sce_work_${c.id}" type="checkbox" ${c.isWork ? "checked" : ""}><span>Work</span></label>
                       <button type="button" class="g-btn sm pri" onclick="A.slotCatSave('${c.id}')">Save</button>
                       <button type="button" class="g-btn sm" onclick="A.slotCatEdit(null)">Cancel</button>`
                    : `<i class="dp-cm-swatch" style="background:${esc(c.color || "#dbeafe")}"></i>
                       <span class="dp-cm-name">${esc(c.icon || "🏷")} ${esc(c.name)}${c.isWork ? ` <em class="dp-cm-tag">Work</em>` : ""}</span>
                       <button type="button" class="s" onclick="A.slotCatEdit('${c.id}')" aria-label="Edit ${esc(c.name)}">✎</button>
                       <button type="button" class="s" onclick="A.slotCatDel('${c.id}')" aria-label="Delete ${esc(c.name)}">${dc === "slotcat:" + c.id ? "?" : "✕"}</button>`
                }
              </div>`;
            })
            .join("")}</div>
          <div class="dp-cm-sub">
            <div class="dp-cm-head" style="margin-top:6px"><b>📂 Task Categories</b><small class="g-sub">${taskCats.length} categories</small></div>
            <div class="dp-cm-add">
              <input id="dp_tcn" placeholder="New task category…" onkeydown="if(event.key==='Enter'){event.preventDefault();A.slotTaskCatAdd();}">
              <button type="button" class="g-btn sm gold" onclick="A.slotTaskCatAdd()">＋ Add Task Cat</button>
            </div>
            <div class="dp-cm-list">${taskCats
              .map((tc) => {
                const isEdit = editingTaskCategory === tc.id;
                return `<div class="dp-cm-row${isEdit ? " is-edit" : ""}">
                  ${
                    isEdit
                      ? `<input id="dp_tcr_${tc.id}" value="${esc(tc.name)}" aria-label="Task category name" onkeydown="if(event.key==='Enter'){event.preventDefault();A.slotTaskCatRename('${tc.id}');}">
                         <button type="button" class="g-btn sm pri" onclick="A.slotTaskCatRename('${tc.id}')">Save</button>
                         <button type="button" class="g-btn sm" onclick="A.tcatedit('${tc.id}')">Cancel</button>`
                      : `<span class="dp-cm-name">📂 ${esc(tc.name)}</span>
                         <button type="button" class="s" onclick="A.tcatedit('${tc.id}')" aria-label="Rename ${esc(tc.name)}">✎</button>
                         <button type="button" class="s" onclick="A.tcatdel('${tc.id}')" aria-label="Delete ${esc(tc.name)}">${dc === "category:" + tc.id ? "?" : "✕"}</button>`
                  }
                </div>`;
              })
              .join("")}</div>
          </div>
        </div>`;
      };
      const parseHourOf = (hhmm) => {
        if (!hhmm || typeof hhmm !== "string") return -1;
        const m = /^(\d{1,2}):(\d{2})/.exec(hhmm.trim());
        if (!m) return -1;
        const hr = +m[1];
        return hr >= 0 && hr <= 23 ? hr : -1;
      };
      const parseMinsOf = (hhmm) => {
        if (!hhmm || typeof hhmm !== "string") return -1;
        const m = /^(\d{1,2}):(\d{2})/.exec(hhmm.trim());
        if (!m) return -1;
        const hr = +m[1],
          mn = +m[2];
        if (hr === 24 && mn === 0) return 1440;
        if (hr < 0 || hr > 23 || mn < 0 || mn > 59) return -1;
        return hr * 60 + mn;
      };
      const addOneHourHHMM = (hhmm) => {
        const mins = parseMinsOf(hhmm);
        if (mins < 0) return "";
        const next = Math.min(23 * 60 + 59, mins + 60);
        return `${pad(Math.floor(next / 60))}:${pad(next % 60)}`;
      };
      const aptsOnDate = (d) =>
        (S.plan[d]?.apt || []).filter((x) => x && (x.t || "").trim());
      const aptsAtHour = (d, h) => {
        const slotStart = h * 60;
        const slotEnd = (h + 1) * 60;
        return aptsOnDate(d).filter((x) => {
          const sm = parseMinsOf(x.time);
          if (sm < 0) return false;
          const emRaw = parseMinsOf(x.end);
          const em = emRaw > sm ? emRaw : Math.min(1440, sm + 60);
          return sm < slotEnd && em > slotStart;
        });
      };
      const tasksAtHour = (d, h) => {
        const slotStart = h * 60;
        const slotEnd = (h + 1) * 60;
        const active = (S.tasks || []).filter((t) => {
          if ((t.pl || "") !== d) return false;
          const sm = parseMinsOf(t.tstart);
          if (sm < 0) return false;
          const emRaw = parseMinsOf(t.tend);
          const em = emRaw > sm ? emRaw : Math.min(1440, sm + 60);
          return sm < slotEnd && em > slotStart;
        });
        const done = (S.doneTasks || [])
          .filter((x) => {
            const t = x.task;
            if (!t) return false;
            if (x.completedDate !== d && t.pl !== d) return false;
            const sm = parseMinsOf(t.tstart);
            if (sm < 0) return false;
            const emRaw = parseMinsOf(t.tend);
            const em = emRaw > sm ? emRaw : Math.min(1440, sm + 60);
            return sm < slotEnd && em > slotStart;
          })
          .map((x) => x.task);
        return { active, done };
      };
      const formatSlotList = (hours) => {
        const arr = [...hours].sort((a, b) => a - b);
        if (!arr.length) return "";
        const ranges = [];
        let start = arr[0],
          prev = arr[0];
        for (let i = 1; i < arr.length; i++) {
          if (arr[i] === prev + 1) prev = arr[i];
          else {
            ranges.push(`${pad(start)}:00–${pad(prev + 1)}:00`);
            start = prev = arr[i];
          }
        }
        ranges.push(`${pad(start)}:00–${pad(prev + 1)}:00`);
        return ranges.join(", ");
      };
      const hhLabel = (h) => `${pad(h)}:00`;
      const ENERGY_LV_LABELS = {
        1: "Very Low",
        2: "Low",
        3: "Medium",
        4: "High",
        5: "Full",
      };
      const energyProfileFor = (en) => {
        const v = Math.max(0, Math.min(100, Math.round(Number.isFinite(+en) ? +en : 80)));
        if (v < 25) return { label: "Drained", maxEffort: 1 };
        if (v < 45) return { label: "Low", maxEffort: 2 };
        if (v < 65) return { label: "Steady", maxEffort: 3 };
        if (v < 85) return { label: "Good", maxEffort: 4 };
        return { label: "Full", maxEffort: 5 };
      };
      const taskEnergyLevel = (t) =>
        Math.max(1, Math.min(5, Math.round(+(t?.energyReq || t?.ef || 2) || 2)));
      const energyHintFor = (en) => {
        const p = energyProfileFor(en);
        if (p.label === "Drained")
          return "Drained — keeping only ⚡1 & deadlines today; moving heavier tasks to tomorrow+.";
        if (p.label === "Low")
          return "Low energy — keeping ≤ ⚡2 & deadlines today; deferring heavier non-deadline tasks.";
        if (p.label === "Steady")
          return "Steady — keeping ≤ ⚡3 & deadlines today; moving ⚡4–5 non-deadline tasks forward.";
        if (p.label === "Good")
          return "Good energy — keeping ≤ ⚡4 today; extra tasks overflow to tomorrow+.";
        return "Full energy — all tasks welcome in your best work slots.";
      };
      const energySliderHtml = (lblId = "energy-val-lbl", showAutoBtn = true) => {
        const en = typeof S.energy === "number" ? S.energy : 80;
        const prof = energyProfileFor(en);
        return `<div class="wl-energy-ctl">
          <div class="wl-energy-head">
            <span>🔋 Energy Mode · <b data-energy-mode>${prof.label} (≤ ⚡${prof.maxEffort})</b></span>
            <b id="${lblId}" class="wl-energy-pct">${en}%</b>
          </div>
          <input class="wl-energy-range" type="range" min="0" max="100" step="1" value="${en}"
            aria-label="Energy Mode slider"
            oninput="A.previewEnergy(this.value)"
            onchange="A.setEnergy(this.value, true)">
          <div class="wl-energy-scale"><span>0% Drained</span><span>25% Low</span><span>50% Steady</span><span>75% Good</span><span>100% Full</span></div>
          <div class="wl-energy-foot">
            <small>${esc(lastEnergyMoveMsg || energyHintFor(en))}</small>
            ${showAutoBtn ? `<button type="button" class="g-btn sm gold" onclick="A.autoReschedule()">↻ Fit tasks</button>` : ""}
          </div>
        </div>`;
      };
      const showNoticePop = (title, message) => {
        openQuickPop(
          `<div class="guide-pop wl-notice-pop" role="alertdialog" aria-modal="true">
            <div class="guide-pop-head"><b>${esc(title)}</b><button type="button" class="s" onclick="A.closeQuickPop()" aria-label="Close">✕</button></div>
            <p class="wl-notice-msg">${esc(message)}</p>
            <div class="row" style="justify-content:flex-end;margin-top:10px">
              <button type="button" class="g-btn sm pri" onclick="A.closeQuickPop()">Got it</button>
            </div>
          </div>`,
          true,
        );
      };
      const autoSlotTasksForDate = (targetDate = cd || td(), showAlert = false) => {
        const d = targetDate || td();
        const todayStr = td();
        const isToday = d === todayStr;
        const now = new Date();
        const nowMins = now.getHours() * 60 + now.getMinutes();
        const minHour = isToday ? now.getHours() + 1 : 0;
        const en = typeof S.energy === "number" ? S.energy : 80;
        const prof = energyProfileFor(en);
        const isDueOnOrBefore = (t, dayStr) => !!(t.dl && t.dl <= dayStr);

        // Scan WORK SESSION slots across d .. d+7 (requires work sessions first!)
        const allWorkSlots = [];
        for (let offset = 0; offset <= 7; offset++) {
          const dayStr = dayoff(d, offset);
          const startH = offset === 0 ? minHour : 0;
          HRS.forEach((h) => {
            if (h < startH) return;
            if (!isWorkSlot(dayStr, h)) return;
            allWorkSlots.push({ day: dayStr, h, offset });
          });
        }
        if (!allWorkSlots.length) {
          lastEnergyMoveMsg = "No work session found in the next 7 days — mark 💼 Work hours first.";
          if (showAlert) {
            showNoticePop(
              "No work session found",
              "No work session was detected today or in the next 7 days. Mark at least one 💼 Work hour in your Calendar or Daily Timeline, then tap Fit tasks again.",
            );
          }
          return {
            placed: 0,
            movedForward: 0,
            usingWorkBlocks: false,
            totalSlots: 0,
            noWorkSessions: true,
          };
        }

        const tasksToConsider = [...(S.tasks || [])]
          .filter((t) => {
            const plannedHere = t.pl === d;
            const dueSoon = isDueOnOrBefore(t, d);
            const unscheduled = !t.pl || !t.tstart;
            const deferredFromHere = t.autoDeferredFrom === d;
            return plannedHere || dueSoon || unscheduled || deferredFromHere;
          })
          .sort((a, b) => sc(b) - sc(a));
        const movingIds = new Set(tasksToConsider.map((t) => t.id));

        const keepFirst = [];
        const deferHeavy = [];
        for (const task of tasksToConsider) {
          const reqLv = taskEnergyLevel(task);
          const mustDoToday = isDueOnOrBefore(task, d);
          const fitsEnergy = reqLv <= prof.maxEffort;
          if (mustDoToday || fitsEnergy) keepFirst.push(task);
          else deferHeavy.push(task);
        }

        const workKeySet = new Set(allWorkSlots.map((s) => `${s.day}:${s.h}`));
        tasksToConsider.forEach((t) => {
          if (t.pl) {
            const sh = parseHourOf(t.tstart);
            if (sh >= 0) {
              const endMins = parseMinsOf(t.tend);
              const isPastToday =
                t.pl === todayStr && (endMins > 0 ? endMins <= nowMins : sh < minHour);
              if (workKeySet.has(`${t.pl}:${sh}`) || isPastToday || t.autoDeferredFrom === d) {
                delete t.tstart;
                delete t.tend;
              }
            }
          }
        });

        const occupied = new Set();
        (S.tasks || []).forEach((other) => {
          if (movingIds.has(other.id)) return;
          if (!other.pl) return;
          const sh = parseHourOf(other.tstart);
          if (sh >= 0) occupied.add(`${other.pl}:${sh}`);
        });

        const availableSlots = allWorkSlots.filter((s) => !occupied.has(`${s.day}:${s.h}`));
        const todayAvail = availableSlots.filter((s) => s.offset === 0);
        const futureAvail = availableSlots.filter((s) => s.offset > 0);

        let placedToday = 0;
        let movedForward = 0;
        let unfittedCount = 0;
        const movedDates = [];

        for (const task of keepFirst) {
          if (task.pl && parseHourOf(task.tstart) >= 0) {
            delete task.autoDeferredFrom;
            continue;
          }
          if (todayAvail.length > 0) {
            const slot = todayAvail.shift();
            task.pl = slot.day;
            task.tstart = `${pad(slot.h)}:00`;
            task.tend = `${pad(Math.min(24, slot.h + 1))}:00`;
            delete task.autoDeferredFrom;
            placedToday++;
          } else if (futureAvail.length > 0) {
            const slot = futureAvail.shift();
            task.pl = slot.day;
            task.tstart = `${pad(slot.h)}:00`;
            task.tend = `${pad(Math.min(24, slot.h + 1))}:00`;
            task.autoDeferredFrom = d;
            movedForward++;
            movedDates.push(slot.day);
          } else {
            if (!task.pl) task.pl = d;
            unfittedCount++;
          }
        }

        for (const task of deferHeavy) {
          if (task.pl && parseHourOf(task.tstart) >= 0 && task.pl !== d) continue;
          if (futureAvail.length > 0) {
            const slot = futureAvail.shift();
            task.pl = slot.day;
            task.tstart = `${pad(slot.h)}:00`;
            task.tend = `${pad(Math.min(24, slot.h + 1))}:00`;
            task.autoDeferredFrom = d;
            movedForward++;
            movedDates.push(slot.day);
          } else {
            if (!task.pl) task.pl = dayoff(d, 1);
            task.autoDeferredFrom = d;
            unfittedCount++;
          }
        }

        const uniqueMovedDates = [...new Set(movedDates)].sort();
        const tomorrowStr = dayoff(d, 1);
        const parts = [];
        if (placedToday) {
          parts.push(`Fit ${placedToday} task${placedToday === 1 ? "" : "s"} into today's work sessions`);
        }
        if (movedForward) {
          const where =
            uniqueMovedDates.length === 1
              ? uniqueMovedDates[0] === tomorrowStr
                ? `tomorrow (${tomorrowStr})`
                : uniqueMovedDates[0]
              : `${uniqueMovedDates[0]}–${uniqueMovedDates[uniqueMovedDates.length - 1]}`;
          parts.push(`moved ${movedForward} task${movedForward === 1 ? "" : "s"} to work sessions on ${where}`);
        }
        if (unfittedCount) {
          parts.push(`${unfittedCount} task${unfittedCount === 1 ? "" : "s"} didn't fit`);
        }
        lastEnergyMoveMsg = parts.length
          ? `${parts.join(" · ")} (${en}% ${prof.label}).`
          : `No tasks needed scheduling for ${en}% ${prof.label}.`;

        if (showAlert) {
          if (unfittedCount > 0) {
            showNoticePop(
              "Not enough work sessions",
              `Not enough work sessions found to fit all your tasks (${unfittedCount} task${unfittedCount === 1 ? "" : "s"} left over). Please adjust your schedule or add more 💼 Work hours.`,
            );
          } else {
            showNoticePop("Tasks fitted", lastEnergyMoveMsg);
          }
        }
        return {
          placed: placedToday,
          movedForward,
          unfittedCount,
          usingWorkBlocks: true,
          totalSlots: availableSlots.length,
        };
      };
      const parentTaskOf = (task) => {
        if (!task?.parentId) return null;
        return (S.tasks || []).find((x) => x.id === task.parentId) || null;
      };
      const parentTitleOf = (task) => {
        if (!task?.parentId) return "";
        const live = parentTaskOf(task);
        if (live?.n) return live.n;
        const doneHit = (S.doneTasks || []).find((x) => x.task?.id === task.parentId);
        return doneHit?.task?.n || task.parentName || "";
      };
      const taskDisplayTitle = (task) => {
        if (!task) return "";
        const pTitle = parentTitleOf(task);
        return pTitle ? `${pTitle} - ${task.n}` : task.n;
      };
      const subTasksOf = (parentId) =>
        (S.tasks || []).filter((x) => x.parentId === parentId);
      const renderSlotActionBar = (d) => {
        if (slotSelDate !== d || !slotSelHours.size) return "";
        const sorted = [...slotSelHours].sort((a, b) => a - b);
        const slotCats = ensureSlotCategories();
        const activeCatIds = new Set(sorted.map((h) => slotCatFor(d, h)?.id || ""));
        const taskOpts = (S.tasks || [])
          .slice()
          .sort((a, b) => {
            const pA = parentTaskOf(a),
              pB = parentTaskOf(b);
            const gA = pA ? sc(pA) : sc(a),
              gB = pB ? sc(pB) : sc(b);
            if (gB !== gA) return gB - gA;
            if ((a.parentId || a.id) === (b.parentId || b.id))
              return (a.parentId ? 1 : 0) - (b.parentId ? 1 : 0);
            return sc(b) - sc(a);
          })
          .map(
            (t) =>
              `<option value="${esc(t.id)}">${QT[qd(t)]} ${t.parentId ? "↳ " : ""}${esc(taskDisplayTitle(t))} (${t.im}/${t.ef})</option>`,
          )
          .join("");
        return `<div class="dp-action-bar" role="region" aria-label="Selected time slots">
          <div class="dp-ab-head">
            <b>${sorted.length} slot${sorted.length === 1 ? "" : "s"} selected</b>
            <small>${esc(formatSlotList(sorted))}</small>
            <button type="button" class="s" onclick="A.slotSelClear()" aria-label="Cancel selection">✕</button>
          </div>
          <div class="dp-ab-row dp-cat-chips">
            ${slotCats
              .map(
                (c) =>
                  `<button type="button" class="g-btn sm ${activeCatIds.size === 1 && activeCatIds.has(c.id) ? "pri" : ""}" style="--dp-pill:${esc(c.color)}" onclick="A.slotApplyCat('${d}','${c.id}')">${esc(c.icon)} ${esc(c.name)}</button>`,
              )
              .join("")}
            <button type="button" class="g-btn sm" onclick="A.slotApplyCat('${d}','')">Clear cat</button>
            <button type="button" class="g-btn sm" onclick="A.slotClearLbl('${d}')">Clear text</button>
            <button type="button" class="g-btn sm" onclick="A.slotCatMgr()">⚙ Edit cats</button>
          </div>
          <div class="dp-ab-row">
            <input id="dp-slot-lbl" placeholder="Label selected slot(s) e.g. Deep Work, Class" onkeydown="if(event.key==='Enter')A.slotApplyLbl('${d}')">
            <button type="button" class="g-btn sm pri" onclick="A.slotApplyLbl('${d}')">Set</button>
          </div>
          <div class="dp-ab-row dp-rep-row">
            <span class="dp-rep-lbl">↻ Repeat</span>
            <select id="dp-slot-rep" aria-label="Repeat for selected slots" onchange="A.slotRepPick(this.value)">${REPS.map((r) => `<option value="${r}" ${r === slotRepMode ? "selected" : ""}>${RLB[r]}</option>`).join("")}</select>
            ${slotRepMode === "everyN" ? `<input id="dp-slot-rep-n" type="number" min="2" max="365" value="${slotRepEveryN}" onchange="A.slotRepN(this.value)" aria-label="Repeat interval in days" style="width:62px"><small>days</small>` : ""}
            <button type="button" class="g-btn sm" onclick="A.slotApplyRepeat('${d}')">Apply</button>
            ${
              [...activeCatIds]
                .filter(Boolean)
                .map((cid) => slotCats.find((c) => c.id === cid))
                .filter(Boolean)
                .map(
                  (c) =>
                    `<span class="dp-rep-cat-chip" style="--dp-cat-bg:${esc(c.color || "#ede9fe")}">${esc(c.icon)} ${esc(c.name)}</span>`,
                )
                .join("")
            }
          </div>
          ${
            taskOpts
              ? `<div class="dp-ab-row">
                  <select id="dp-slot-task" aria-label="Pick a task to assign"><option value="">＋ Assign a task to selected slot(s)…</option>${taskOpts}</select>
                  <button type="button" class="g-btn sm pri" onclick="A.slotAssignTask('${d}')">Assign</button>
                </div>`
              : `<small class="g-sub">Add a task in Tasks to assign it to these hours.</small>`
          }
        </div>`;
      };
      const vCal = () => {
        const y = cm.getFullYear(),
          m = cm.getMonth(),
          f = new Date(y, m, 1).getDay(),
          n = new Date(y, m + 1, 0).getDate(),
          P = S.plan[cd] || {},
          has = (k) => {
            const q = S.plan[k];
            return (
              (q &&
                (Object.values(q.s || {}).some(Boolean) ||
                  Object.values(q.work || {}).some(Boolean) ||
                  Object.values(q.slotCat || {}).some(Boolean) ||
                  (q.pri || []).some((x) => x && (x.t || x.taskId)) ||
                  q.g ||
                  (q.apt || []).some((x) => x && (x.t || "").trim()) ||
                  q.n)) ||
              (S.calRep || []).some((r) => repMatch(r, k)) ||
              (S.tasks || []).some((t) => t.pl === k)
            );
          };
        const pst = pStats();
        let g = "<i></i>".repeat(f);
        for (let d = 1; d <= n; d++) {
          const k = `${y}-${pad(m + 1)}-${pad(d)}`,
            ph = pPhase(k, pst),
            dayApts = aptsOnDate(k);
          const isToday = k === td();
          const tipParts = [];
          if (ph)
            tipParts.push(
              ph.label +
                (ph.logged ? " (logged)" : ph.predicted ? " (predicted)" : ""),
            );
          if (dayApts.length)
            tipParts.push(
              dayApts
                .map((x) => `📌 ${x.time ? x.time + " " : ""}${x.t}`)
                .join(", "),
            );
          g += `<b class="${k == cd ? "on" : ""}${isToday ? " today" : ""}${dayApts.length ? " has-apt" : ""}" title="${esc(tipParts.join(" · "))}" onclick="A.day('${k}')">${d}<u>${dayApts.length ? `<span class="cal-apt-mark">📌${dayApts.length > 1 ? dayApts.length : ""}</span>` : has(k) ? "♥" : ""}${ph ? ph.emoji : ""}</u></b>`;
        }
        const tk = S.tasks.filter((t) => t.pl == cd);
        const tkUnscheduled = tk.filter((t) => parseMinsOf(t.tstart) < 0);
        const workCnt = HRS.filter((h) => isWorkSlot(cd, h)).length;
        const dayApts = aptsOnDate(cd).slice().sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
        const aptTaskOpts = (S.tasks || [])
          .slice()
          .sort((a, b) => sc(b) - sc(a))
          .map(
            (t) =>
              `<option value="${esc(t.id)}">${QT[qd(t)]} ${esc(taskDisplayTitle(t))}</option>`,
          )
          .join("");
        const aptFormHtml = aptFormOpen
          ? `<div class="cal-apt-form" role="region" aria-label="Add appointment">
              <div class="row" style="margin:0 0 6px"><b>📌 New appointment</b><button type="button" class="s" onclick="A.aptToggleForm()" aria-label="Close appointment form">✕</button></div>
              <div class="tq-field-grid">
                <label class="fl" style="grid-column:1 / -1">Title / Appointment<input id="apt-t" placeholder="e.g. Dentist, Meeting, Study call"></label>
                <label class="fl" style="grid-column:1 / -1">Link task (optional)<select id="apt-task" onchange="A.aptPickTask(this.value)"><option value="">— No linked task —</option>${aptTaskOpts}</select></label>
                <label class="fl">Date<input id="apt-d" type="date" value="${cd}"></label>
                <label class="fl">Start<input id="apt-start" type="time" value="09:00"></label>
                <label class="fl">End<input id="apt-end" type="time" value="10:00"></label>
              </div>
              <div class="row" style="justify-content:flex-end;gap:6px;margin-top:8px">
                <button type="button" class="g-btn sm" onclick="A.aptToggleForm()">Cancel</button>
                <button type="button" class="g-btn sm pri" onclick="A.aptAdd()">＋ Save appointment</button>
              </div>
            </div>`
          : "";
        const aptListHtml = dayApts.length
          ? `<div class="cal-apt-list">${dayApts
              .map((x, idx) => {
                const rawIdx = (S.plan[cd]?.apt || []).indexOf(x);
                const linkedT = x.taskId
                  ? (S.tasks || []).find((t) => t.id === x.taskId)
                  : null;
                return `<div class="cal-apt-item${x.d ? " is-done" : ""}">
                  <input type="checkbox" ${x.d ? "checked" : ""} onchange="A.aptTog('${cd}',${rawIdx >= 0 ? rawIdx : idx},this.checked)" aria-label="Appointment done">
                  <span class="cal-apt-time">${esc(x.time || "All day")}${x.end ? `–${esc(x.end)}` : ""}</span>
                  <span class="cal-apt-title">${esc(x.t)}</span>
                  ${linkedT ? `<button type="button" class="s" title="Open linked task" onclick="A.tchip('${linkedT.id}')">↗</button>` : ""}
                  <button type="button" class="s" onclick="A.aptDel('${cd}',${rawIdx >= 0 ? rawIdx : idx})" aria-label="Delete appointment">${dc === `apt:${cd}:${rawIdx >= 0 ? rawIdx : idx}` ? "?" : "✕"}</button>
                </div>`;
              })
              .join("")}</div>`
          : `<small class="g-sub">No appointments on ${cd}. Tap <b>＋ Add appointment</b> above to add one.</small>`;
        const tabs = `<div class="g-seg"><button class="${calTab === "schedule" ? "on" : ""}" onclick="A.calTab('schedule')">📅 Schedule</button><button class="${calTab === "period" ? "on" : ""}" onclick="A.calTab('period')">🌸 Period</button><button class="${calTab === "vision" ? "on" : ""}" onclick="A.calTab('vision')">✨ Vision</button><button class="${calTab === "manifest" ? "on" : ""}" onclick="A.calTab('manifest')">🌟 Manifest</button></div>`;
        if (calTab === "period") return tabs + vPeriod();
        if (calTab === "vision") return tabs + vVisionBoard();
        if (calTab === "manifest") return tabs + vManifestation();
        const subTabs = `<div class="g-seg cal-sub-tabs"><button type="button" class="${calScheduleSub === "daily" ? "on" : ""}" onclick="A.calSub('daily')">🗓 Daily Planner</button><button type="button" class="${calScheduleSub === "year" ? "on" : ""}" onclick="A.calSub('year')">📆 Whole Year</button></div>`;
        if (calScheduleSub === "year") {
          const yr = calYearView || new Date().getFullYear();
          const todayStr = td();
          let totalYearApts = 0;
          const allYearEvents = [];
          const ypAll = S.yearPlan && typeof S.yearPlan === "object" ? S.yearPlan : {};
          const monthsHtml = Array.from({ length: 12 }, (_, mi) => {
            const ym = `${yr}-${pad(mi + 1)}`;
            const mName = new Date(yr, mi, 1).toLocaleString("en", { month: "long" });
            const firstDow = new Date(yr, mi, 1).getDay();
            const daysInM = new Date(yr, mi + 1, 0).getDate();
            let cells = "<i></i>".repeat(firstDow);
            const monthEvents = [];
            for (let d = 1; d <= daysInM; d++) {
              const dk = `${yr}-${pad(mi + 1)}-${pad(d)}`;
              const evs = aptsOnDate(dk);
              const tCnt = (S.tasks || []).filter((t) => t.pl === dk && !t.done).length;
              if (evs.length) {
                totalYearApts += evs.length;
                evs.forEach((ev) => {
                  const rec = { dk, dayNum: d, ...ev };
                  monthEvents.push(rec);
                  allYearEvents.push(rec);
                });
              }
              const tip = evs.length
                ? evs.map((e) => `${e.time ? e.time + " " : ""}${e.t}`).join(", ")
                : tCnt
                  ? `${tCnt} planned task${tCnt === 1 ? "" : "s"}`
                  : dk;
              cells += `<b class="${dk === cd ? "on" : ""}${dk === todayStr ? " today" : ""}${evs.length ? " has-apt" : ""}${!evs.length && tCnt ? " has-task" : ""}" title="${esc(tip)}" onclick="event.stopPropagation();A.calYearJump('${dk}')">${d}${evs.length ? `<u class="yr-dot">${evs.length > 1 ? evs.length : "●"}</u>` : tCnt ? `<u class="yr-tdot">·</u>` : ""}</b>`;
            }
            const evList = monthEvents
              .slice(0, 3)
              .map(
                (e) =>
                  `<button type="button" class="yr-apt-pill${e.d ? " is-done" : ""}" onclick="event.stopPropagation();A.calYearJump('${e.dk}')"><b>${pad(e.dayNum)}</b> ${e.time ? `<span>${esc(e.time)}</span> ` : ""}${esc(e.t)}</button>`,
              )
              .join("");
            const moreCnt = monthEvents.length > 3 ? `<small class="yr-more">+${monthEvents.length - 3} more</small>` : "";
            const mp = ypAll[ym] && typeof ypAll[ym] === "object" ? ypAll[ym] : {};
            const mpItems = [
              ...(Array.isArray(mp.resolves) ? mp.resolves.map((x) => ({ ...x, ico: "✦", kind: "resolve" })) : []),
              ...(Array.isArray(mp.goals) ? mp.goals.map((x) => ({ ...x, ico: "🎯", kind: "goal" })) : []),
              ...(Array.isArray(mp.reminders) ? mp.reminders.map((x) => ({ ...x, ico: "🔔", kind: "reminder" })) : []),
            ];
            const planLinesCount = Math.max(4, Math.min(5, mpItems.length));
            const planLinesHtml = Array.from({ length: planLinesCount }, (_, li) => {
              const it = mpItems[li];
              if (!it) {
                return `<div class="yr-plan-line is-blank">${li === 0 && !mpItems.length ? `<span>Tap to add resolve, goals, reminder…</span>` : ""}</div>`;
              }
              return `<div class="yr-plan-line${it.done ? " is-done" : ""}"><i class="yr-pl-ico">${it.ico}</i><span>${esc(it.text || "")}</span></div>`;
            }).join("");
            const planExtra = mpItems.length > 5 ? `<small class="yr-more">+${mpItems.length - 5} more</small>` : "";
            return `<div class="yr-month-card is-clickable" role="button" tabindex="0" onclick="A.yrMonthOpen('${ym}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();A.yrMonthOpen('${ym}');}" aria-label="Open ${esc(mName)} ${yr} plan">
              <div class="yr-month-head"><b>${esc(mName.toUpperCase())}</b><div class="yr-mh-badges">${mpItems.length ? `<span class="yr-plan-cnt">✎ ${mpItems.length}</span>` : ""}${monthEvents.length ? `<span>📌 ${monthEvents.length}</span>` : ""}</div></div>
              <div class="yr-dow">${"SMTWTFS".split("").map((c) => `<small>${c}</small>`).join("")}</div>
              <div class="yr-days">${cells}</div>
              ${evList ? `<div class="yr-ev-list">${evList}${moreCnt}</div>` : ""}
              <div class="yr-plan-box">${planLinesHtml}${planExtra}</div>
            </div>`;
          }).join("");
          allYearEvents.sort((a, b) => a.dk.localeCompare(b.dk) || (a.time || "99:99").localeCompare(b.time || "99:99"));
          const upcoming = allYearEvents.filter((e) => e.dk >= todayStr).slice(0, 8);
          return (
            `${tabs}${subTabs}` +
            `<div class="pl yr-wrap">` +
            `<div class="yr-bar"><div class="yr-title-wrap"><span class="yr-hero-t"><b>YEAR</b> PLAN</span><div class="row" style="margin:0;gap:5px"><button type="button" class="s" onclick="A.calYearNav(-1)">◀</button><b class="yr-yr-num">${yr}</b><button type="button" class="s" onclick="A.calYearNav(1)">▶</button></div></div><div class="dp-qbtns"><small class="yr-cnt">📌 ${totalYearApts} apt${totalYearApts === 1 ? "" : "s"}</small><button type="button" class="g-btn sm gold" onclick="A.autoReschedule()">⚡ Fit tasks</button><button type="button" class="g-btn sm pri" onclick="A.aptToggleForm(true)">📌 ＋ Appointment</button></div></div>` +
            aptFormHtml +
            (upcoming.length
              ? `<div class="yr-upcoming"><b>Upcoming Appointments (${yr})</b><div class="yr-up-list">${upcoming
                  .map(
                    (e) =>
                      `<button type="button" class="yr-up-item${e.d ? " is-done" : ""}" onclick="A.calYearJump('${e.dk}')"><span class="yr-up-date">${e.dk.slice(5)}</span><span class="yr-up-time">${esc(e.time || "All day")}</span><span class="yr-up-title">${esc(e.t)}</span></button>`,
                  )
                  .join("")}</div></div>`
              : "") +
            `<small class="yr-hint">Tap any month box to add resolves, goals &amp; reminders. Tap a day number to open that day.</small>` +
            `<div class="yr-grid">${monthsHtml}</div>` +
            `</div>`
          );
        }
        const slotCatMap = new Map(ensureSlotCategories().map((c) => [c.id, c]));
        const taskCatMap = new Map(ensureTaskCategories().map((c) => [c.id, c]));
        const repLabelStr = (r) =>
          r.rep === "everyN"
            ? `Every ${Math.max(2, +r.every || 2)}d`
            : RLB[r.rep] || r.rep;
        const allReps = (S.calRep || [])
          .slice()
          .sort(
            (a, b) =>
              (+a.h || 0) - (+b.h || 0) ||
              (a.from || "").localeCompare(b.from || ""),
          );
        const repSummaryHtml = allReps.length
          ? `<details class="dp-rep-summary"><summary>↻ Repeated schedules &amp; tasks (${allReps.length})</summary><div class="dp-rep-list">${allReps
              .map((r) => {
                const rCat = r.catId ? slotCatMap.get(r.catId) : null;
                const rTcat = r.taskCatId
                  ? taskCatMap.get(r.taskCatId)?.name || ""
                  : "";
                return `<div class="dp-rep-item"><span class="dp-rep-hr">${hhLabel(+r.h)}</span><span class="dp-rep-txt">${esc(r.t || (r.work ? "Work" : rCat?.name || "Scheduled slot"))}</span><span class="dp-rep-tag">${esc(repLabelStr(r))}</span>${rCat ? `<span class="dp-rep-cat-chip" style="--dp-cat-bg:${esc(rCat.color || "#ede9fe")}">${esc(rCat.icon || "")} ${esc(rCat.name)}</span>` : ""}${rTcat ? `<span class="dp-rep-cat-chip is-tcat">📂 ${esc(rTcat)}</span>` : ""}<button type="button" class="s" onclick="A.calRepDel('${esc(r.id)}')" title="Remove repeat" aria-label="Remove repeat">✕</button></div>`;
              })
              .join("")}</div></details>`
          : "";
        return (
          `${tabs}${subTabs}<div class=pl><div class=row style="margin:0"><button class=s onclick="A.nav(-1)">◀</button><b>${cm.toLocaleString("en", { month: "long", year: "numeric" })}</b><button class=s onclick="A.nav(1)">▶</button></div><div class=grid>${"SMTWTFS"
            .split("")
            .map((x) => `<small>${x}</small>`)
            .join("")}</div><div class=grid>${g}</div>
<div class=ph><span>DATE · ${cd}</span><span>${"SMTWTFS"
            .split("")
            .map(
              (x, i) =>
                `<i class="${new Date(cd + "T12:00:00").getDay() == i ? "on" : ""}">${x}</i>`,
            )
            .join("")}</span></div>` +
          `<div class="dp-quick-bar"><small><b>${workCnt}</b> work · <b>${tk.length}</b> task${tk.length === 1 ? "" : "s"}${dayApts.length ? ` · <b>${dayApts.length}</b> apt` : ""}</small><div class="dp-qbtns"><button type="button" class="s" onclick="A.slotSelPreset('${cd}',9,12)">9–12</button><button type="button" class="s" onclick="A.slotSelPreset('${cd}',13,17)">13–17</button><button type="button" class="s" onclick="A.slotSelPreset('${cd}',18,21)">18–21</button><button type="button" class="g-btn sm ${slotCatMgrOpen ? "pri" : ""}" onclick="A.slotCatMgr()">🏷 Categories</button><button type="button" class="g-btn sm gold" onclick="A.autoReschedule()">⚡ Fit tasks</button><button type="button" class="g-btn sm pri" onclick="A.aptToggleForm()">📌 ＋ Appointment</button></div></div>` +
          renderSlotCatMgr() +
          aptFormHtml +
          renderSlotActionBar(cd) +
          `<div class="slot-legend"><span><i class="lg-work"></i>Work (empty)</span><span><i class="lg-work-filled"></i>Work (filled)</span><span><i class="lg-assigned"></i>Assigned / Category</span></div>` +
          `<div class="pln pln-stacked"><div><h5>Today's schedule <small style="font-weight:500">(tap hours to select 1 or more)</small></h5><table class=sch>${HRS.map((h) => {
            const repObj = repFor(h);
            const rp = repObj?.rep || "none";
            const repN = Math.max(2, +repObj?.every || 2);
            const lbl = slotLabelFor(cd, h);
            const slotCat = slotCatFor(cd, h);
            const isW = isWorkSlot(cd, h);
            const isSel = slotSelDate === cd && slotSelHours.has(h);
            const { active: hrTasks, done: hrDone } = tasksAtHour(cd, h);
            const hrApts = aptsAtHour(cd, h);
            const hasTaskOrApt =
              hrTasks.length > 0 || hrDone.length > 0 || hrApts.length > 0;
            const hasAssigned = hasTaskOrApt || !!(lbl && lbl.trim()) || !!slotCat;
            const repCat = repObj?.catId ? slotCatMap.get(repObj.catId) : null;
            const repTaskCatName = repObj?.taskCatId
              ? taskCatMap.get(repObj.taskCatId)?.name || ""
              : "";
            const repCatChip =
              repObj && rp !== "none"
                ? `<div class="dp-rep-meta"><span class="dp-rep-tag">↻ ${esc(repLabelStr(repObj))}</span>${repCat ? `<span class="dp-rep-cat-chip" style="--dp-cat-bg:${esc(repCat.color || "#ede9fe")}">${esc(repCat.icon || "")} ${esc(repCat.name)}</span>` : ""}${repTaskCatName ? `<span class="dp-rep-cat-chip is-tcat">📂 ${esc(repTaskCatName)}</span>` : ""}</div>`
                : "";
            const taskTags = [
              ...hrApts.map(
                (a) =>
                  `<button type="button" class="dp-task-pill is-apt${a.d ? " is-done" : ""}" onclick="${a.taskId ? `A.tchip('${a.taskId}')` : "void(0)"}" title="Appointment: ${esc(a.t)}">📌 ${esc(a.t)}${a.time ? ` <small>${esc(a.time)}${a.end ? `–${esc(a.end)}` : ""}</small>` : ""}</button>`,
              ),
              ...hrTasks.map((t) => {
                const label = taskDisplayTitle(t);
                const tcName = t.cat ? taskCatMap.get(t.cat)?.name || "" : "";
                return `<button type="button" class="dp-task-pill${t.parentId ? " is-sub" : ""}" style="--qc:${QC[qd(t)]}" onclick="A.tchip('${t.id}')" title="${esc(label)}${tcName ? ` · ${esc(tcName)}` : ""}${t.tstart ? ` · ${esc(t.tstart)}${t.tend ? `–${esc(t.tend)}` : ""}` : ""}">${QT[qd(t)]} ${esc(label)}${tcName ? ` <em class="dp-tcat-tag">${esc(tcName)}</em>` : ""}${t.tstart ? ` <small>${esc(t.tstart)}${t.tend ? `–${esc(t.tend)}` : ""}</small>` : ""}</button>`;
              }),
              ...hrDone.map((t) => `<span class="dp-task-pill is-done">✓ ${esc(taskDisplayTitle(t))}</span>`),
            ].join("");
            const rowCls = [
              isSel ? "dp-row-sel" : "",
              isW
                ? hasTaskOrApt
                  ? "dp-row-work-filled"
                  : "dp-row-work"
                : slotCat
                  ? "dp-row-cat"
                  : hasAssigned
                    ? "dp-row-assigned"
                    : "",
            ]
              .filter(Boolean)
              .join(" ");
            const rowStyle =
              !isW && slotCat?.color
                ? ` style="--dp-cat-bg:${esc(slotCat.color)}"`
                : "";
            const btnStateCls = isW
              ? hasTaskOrApt
                ? " is-work-filled"
                : " is-work"
              : hasAssigned
                ? " is-assigned"
                : "";
            const catOpts =
              `<option value="">— Category —</option>` +
              ensureSlotCategories()
                .map(
                  (c) =>
                    `<option value="${esc(c.id)}" ${slotCat?.id === c.id ? "selected" : ""}>${esc(c.icon)} ${esc(c.name)}</option>`,
                )
                .join("");
            return `<tr class="${rowCls}"${rowStyle}><td><button type="button" class="dp-hr-btn${isSel ? " is-sel" : ""}${btnStateCls}" onclick="A.slotToggle('${cd}',${h})" aria-pressed="${isSel}" title="Tap to select ${hhLabel(h)}">${isSel ? "✓ " : ""}${hhLabel(h)}${isW ? `<small>${hasTaskOrApt ? "🔴" : "💼"}</small>` : slotCat ? `<small>${esc(slotCat.icon)}</small>` : hasAssigned ? `<small>●</small>` : ""}</button></td><td><div class="dp-cell-in"><input value="${esc(lbl)}" oninput="A.ps(${h},this.value)" placeholder="${slotCat ? `${esc(slotCat.name)}…` : ""}" aria-label="${hrl(h)}"><select class="dp-cat-sel${slotCat ? " has-cat" : ""}" onchange="A.slotSetCat('${cd}',${h},this.value)" aria-label="Hour category ${hrl(h)}">${catOpts}</select><select class=rs onchange="A.psr(${h},this.value)" aria-label="Repeat ${hrl(h)}">${REPS.map((r) => `<option value=${r} ${r == rp ? "selected" : ""}>${RLB[r]}</option>`).join("")}</select>${rp === "everyN" ? `<input class="rs-n" type="number" min="2" max="365" value="${repN}" onchange="A.psrN(${h},this.value)" title="Every N days" aria-label="Every N days">` : ""}</div>${repCatChip}${taskTags ? `<div class="dp-cell-tasks">${taskTags}</div>` : ""}</td></tr>`;
          }).join("")}</table>${repSummaryHtml}${
            tkUnscheduled.length
              ? `<div class="cal-unsched-strip"><small><b>Planned today (no hour yet):</b></small><div class="dp-cell-tasks">${tkUnscheduled
                  .map((t) => {
                    const tcName = t.cat ? taskCatMap.get(t.cat)?.name || "" : "";
                    return `<button type="button" class="dp-task-pill${t.parentId ? " is-sub" : ""}" style="--qc:${QC[qd(t)]}" onclick="A.tchip('${t.id}')">${QT[qd(t)]} ${esc(taskDisplayTitle(t))}${tcName ? ` <em class="dp-tcat-tag">${esc(tcName)}</em>` : ""}</button>`;
                  })
                  .join("")}</div></div>`
              : ""
          }</div>
<div class="pl-below">
  <div class="pl-below-card"><h5>Top priorities <small style="font-weight:500">(from your tasks)</small></h5>${[0, 1, 2, 3].map((i) => priRow(i, P.pri, cd)).join("")}</div>
  <div class="pl-below-card"><h5>Today's goal</h5><textarea rows=3 oninput="A.pset('g',this.value)" placeholder="Main focus for ${cd}…">${esc(P.g || (S.jr?.[cd]?.am?.goal || ""))}</textarea></div>
  <div class="pl-below-card"><div class="row" style="margin:0 0 4px"><h5 style="margin:0">Appointments (${dayApts.length})</h5><button type="button" class="g-btn sm" onclick="A.aptToggleForm(true)">＋ Add</button></div>${aptListHtml}</div>
  <div class="pl-below-card"><h5>Notes</h5><textarea rows=2 oninput="A.pset('n',this.value)" placeholder="Daily notes…">${esc(P.n)}</textarea></div>
</div></div>
<details><summary>Google Calendar</summary>${gcs()}</details></div>`
        );
      };
      const VISION_LABELS = [
        "Health",
        "Social",
        "Travel",
        "Personal Growth",
        "Studies",
        "Finances",
        "Career",
        "Habits",
        "Relationship",
        "Discipline",
      ];
      const ensureVisionBoards = (state = S) => {
        if (!state.visionBoards || typeof state.visionBoards !== "object")
          state.visionBoards = { monthly: {}, yearly: {} };
        state.visionBoards.monthly ||= {};
        state.visionBoards.yearly ||= {};
        if (Array.isArray(state.visionPics)) {
          const month = td().slice(0, 7);
          if (!state.visionBoards.monthly[month]?.length)
            state.visionBoards.monthly[month] = state.visionPics;
          delete state.visionPics;
        }
        return state.visionBoards;
      };
      const ensureVisionPics = (
        mode = visionBoardMode,
        period = mode === "monthly" ? visionMonth : visionYear,
      ) => {
        const boards = ensureVisionBoards(),
          shelf = boards[mode];
        if (!Array.isArray(shelf[period])) shelf[period] = [];
        const current = shelf[period];
        const slots = VISION_LABELS.map((label, i) => {
          const item = current[i];
          if (!item || typeof item !== "object")
            return { id: id(), label, src: "" };
          const slot = {
            id: item.id || id(),
            label: String(item.label || label),
            src: item.src || "",
          };
          if (item.hdId) slot.hdId = String(item.hdId);
          return slot;
        });
        if (JSON.stringify(slots) !== JSON.stringify(current)) shelf[period] = slots;
        return shelf[period];
      };
      const ensureManifestations = () => {
        if (!Array.isArray(S.manifestations)) S.manifestations = [];
        else if (S.manifestations === D.manifestations) S.manifestations = [];
        return S.manifestations;
      };
      let manifestFilter = "all",
        manifestCatFilter = "all",
        manifestFormOpen = false,
        manifestCatMgrOpen = false,
        manifestCatEditId = null,
        visionFocusLabel = "";
      const expandedManifest = new Set();
      const VISION_CAT_ALIAS = {
        Mindset: "Personal Growth",
        Abundance: "Finances",
        Love: "Relationship",
        Lifestyle: "Habits",
      };
      const VISION_CAT_STYLE = [
        { k: "Health", e: "💧", c: "#5a9b76" },
        { k: "Social", e: "🫶", c: "#c9647f" },
        { k: "Travel", e: "✈️", c: "#4b8bb3" },
        { k: "Personal Growth", e: "🌿", c: "#7d7bb5" },
        { k: "Studies", e: "📚", c: "#6b7fd1" },
        { k: "Finances", e: "✨", c: "#c99a3f" },
        { k: "Career", e: "💼", c: "#8f6fe0" },
        { k: "Habits", e: "🏡", c: "#4e9a8a" },
        { k: "Relationship", e: "💝", c: "#d46a88" },
        { k: "Discipline", e: "🔥", c: "#c46b4b" },
      ];
      const visionActiveSlots = () => {
        const period = visionBoardMode === "monthly" ? visionMonth : visionYear;
        return ensureVisionPics(visionBoardMode, period);
      };
      const ensureManifestCats = () => {
        if (!Array.isArray(S.manifestCats)) {
          const seen = new Set();
          const seeded = [];
          const push = (k, e, c) => {
            const name = String(k || "").trim();
            if (!name || seen.has(name.toLowerCase())) return;
            seen.add(name.toLowerCase());
            const def =
              VISION_CAT_STYLE.find((p) => p.k.toLowerCase() === name.toLowerCase()) ||
              VISION_CAT_STYLE[seeded.length % VISION_CAT_STYLE.length];
            seeded.push({
              id: id(),
              k: name,
              e: e || def.e,
              c: c || def.c,
            });
          };
          VISION_CAT_STYLE.forEach((p) => push(p.k, p.e, p.c));
          visionActiveSlots().forEach((slot) => push(slot.label));
          ensureManifestations().forEach((m) => push(VISION_CAT_ALIAS[m.cat] || m.cat));
          S.manifestCats = seeded;
        }
        return S.manifestCats;
      };
      const normManifestCat = (raw) => {
        const s = String(raw || "").trim();
        const custom = Array.isArray(S.manifestCats) ? S.manifestCats : null;
        if (!s) return custom?.[0]?.k || visionActiveSlots()[0]?.label || VISION_LABELS[0];
        if (custom) {
          const hit = custom.find((p) => p.k.toLowerCase() === s.toLowerCase());
          if (hit) return hit.k;
          const alias = VISION_CAT_ALIAS[s];
          if (alias) {
            const ah = custom.find((p) => p.k.toLowerCase() === alias.toLowerCase());
            if (ah) return ah.k;
          }
        }
        const slots = visionActiveSlots();
        const exact = slots.find((p) => p.label.toLowerCase() === s.toLowerCase());
        if (exact) return exact.label;
        const alias = VISION_CAT_ALIAS[s];
        if (alias) {
          const hit = slots.find((p) => p.label.toLowerCase() === alias.toLowerCase());
          if (hit) return hit.label;
          return alias;
        }
        return s;
      };
      const visionCatStyle = (cat) => {
        const norm = normManifestCat(cat);
        const custom = Array.isArray(S.manifestCats)
          ? S.manifestCats.find((p) => p.k.toLowerCase() === norm.toLowerCase())
          : null;
        if (custom) return { id: custom.id, k: custom.k, e: custom.e || "✨", c: custom.c || "#8f6fe0" };
        const byName = VISION_CAT_STYLE.find((p) => p.k.toLowerCase() === norm.toLowerCase());
        if (byName) return { k: norm, e: byName.e, c: byName.c };
        const idx = visionActiveSlots().findIndex((p) => p.label.toLowerCase() === norm.toLowerCase());
        const fallback = VISION_CAT_STYLE[(idx >= 0 ? idx : norm.length) % VISION_CAT_STYLE.length];
        return { k: norm, e: fallback.e, c: fallback.c };
      };
      const visionCategories = () => {
        const slots = visionActiveSlots();
        return ensureManifestCats().map((cat) => {
          const slot = slots.find((p) => p.label.toLowerCase() === cat.k.toLowerCase()) || null;
          return { id: cat.id, k: cat.k, e: cat.e || "✨", c: cat.c || "#8f6fe0", slot };
        });
      };
      const findVisionSlotForCat = (cat) => {
        const norm = normManifestCat(cat).toLowerCase();
        return visionActiveSlots().find((p) => p.label.toLowerCase() === norm) || null;
      };
      window.WLV = {
        cats: () => visionCategories(),
        normCat: (c) => normManifestCat(c),
        style: (c) => visionCatStyle(c),
        list: () => ensureManifestations(),
        listForCats: (selected = []) => {
          const keys = new Set(
            (Array.isArray(selected) ? selected : [])
              .map((c) => normManifestCat(c).toLowerCase())
              .filter(Boolean),
          );
          if (!keys.size) return [];
          return ensureManifestations().filter(
            (m) => m.status !== "manifested" && keys.has(normManifestCat(m.cat).toLowerCase()),
          );
        },
        openCat: (cat) => {
          manifestCatFilter = cat ? normManifestCat(cat) : "all";
          manifestFilter = "all";
          calTab = "manifest";
          A.open("cal");
        },
      };
      window.WL_PLAN = {
        get: (d) => {
          const dk = d || td();
          return (S.plan && S.plan[dk]) || {};
        },
        priHtml: (d, i) => {
          const dk = d || td();
          const P = (S.plan && S.plan[dk]) || {};
          return priRow(i, P.pri, dk);
        },
        priDone: (d, i, checked) => {
          const dk = d || td();
          const P = (S.plan[dk] = S.plan[dk] || {});
          P.pri = P.pri || [{}, {}, {}, {}];
          P.pri[i] = P.pri[i] || {};
          const item = P.pri[i];
          item.d = !!checked;
          if (!item.taskId && item.t) {
            const found = (S.tasks || []).find((t) => taskDisplayTitle(t) === item.t) ||
              (S.doneTasks || []).slice().reverse().find((dt) => dt.task && taskDisplayTitle(dt.task) === item.t)?.task;
            if (found) item.taskId = found.id;
          }
          if (item.taskId) {
            if (checked) {
              if ((S.tasks || []).some((t) => t.id === item.taskId)) {
                completeTaskById(item.taskId, false);
              }
            } else {
              const doneHit = (S.doneTasks || [])
                .slice()
                .reverse()
                .find((dt) => dt.task?.id === item.taskId);
              if (doneHit) {
                undoTaskById(doneHit.cid, false);
              }
            }
          }
          save();
          R();
        },
        priPick: (d, i, val) => {
          const dk = d || td();
          const P = (S.plan[dk] = S.plan[dk] || {});
          P.pri = P.pri || [{}, {}, {}, {}];
          if (!val) {
            P.pri[i] = { t: "", taskId: "", d: false };
          } else if (val.startsWith("__legacy__:")) {
            P.pri[i] = { t: val.slice(11), taskId: "", d: !!P.pri[i]?.d };
          } else {
            const task = (S.tasks || []).find((t) => t.id === val);
            if (task) {
              P.pri[i] = {
                t: taskDisplayTitle(task),
                taskId: task.id,
                d: P.pri[i]?.taskId === task.id ? !!P.pri[i]?.d : false,
              };
            } else {
              const doneHit = (S.doneTasks || [])
                .slice()
                .reverse()
                .find((dt) => dt.task?.id === val);
              if (!doneHit) return;
              P.pri[i] = {
                t: taskDisplayTitle(doneHit.task),
                taskId: doneHit.task.id,
                d: true,
              };
            }
          }
          save();
          R();
        },
        goalGet: (d) => {
          const dk = d || td();
          const pg = (S.plan && S.plan[dk] && S.plan[dk].g) || "";
          const jg = (S.jr && S.jr[dk] && S.jr[dk].am && S.jr[dk].am.goal) || "";
          return pg || jg || "";
        },
        goalSet: (d, val) => {
          const dk = d || td();
          (S.plan[dk] = S.plan[dk] || {}).g = val;
          const j = (S.jr[dk] = S.jr[dk] || {});
          (j.am = j.am || {}).goal = val;
          save();
        },
        openCal: (d) => {
          if (d) cd = d;
          calTab = "plan";
          calSubTab = "daily";
          A.open("cal");
        },
      };
      // ---------- habits
      let hx = null,
        habitTab = "habits",
        habitGraphRange = "w",
        habitGraphAnchor = td(),
        habitGraphScope = "all",
        habitGraphFocus = "",
        habitChartType = "bar",
        habitTableOpen = false,
        foodGraphRange = "w",
        foodGraphAnchor = td(),
        foodPieMode = "macros",
        jrnTrackRange = "w",
        jrnTrackAnchor = td(),
        dc = null,
        deleteConfirmTimer = null;
      const visionConfirmKey = (i) =>
        `vision:${visionBoardMode}:${visionBoardMode === "monthly" ? visionMonth : visionYear}:${i}`;
      const vVisionBoard = () => {
        const isMonthly = visionBoardMode === "monthly",
          period = isMonthly ? visionMonth : visionYear,
          pictures = ensureVisionPics(visionBoardMode, period),
          filledCount = pictures.filter((picture) => picture.src || picture.hdId).length,
          heading = isMonthly
            ? new Date(`${period}-01T12:00:00`).toLocaleString("en", {
                month: "long",
                year: "numeric",
              })
            : period,
          slots = pictures
            .map((pic, i) => {
              const renderSrc = getVisionRenderSrc(pic);
              const hasPic = !!(renderSrc || pic.hdId);
              const linkedCount = ensureManifestations().filter(
                (m) => normManifestCat(m.cat).toLowerCase() === String(pic.label || "").toLowerCase(),
              ).length;
              const isFocus =
                visionFocusLabel &&
                visionFocusLabel.toLowerCase() === String(pic.label || "").toLowerCase();
              const box = hasPic
                ? `<div class="vision-pic has-pic" role="button" tabindex="0" onclick="A.vpicOpen(${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();A.vpicOpen(${i});}" aria-label="View full ${esc(pic.label)} picture"><img${renderSrc ? ` src="${renderSrc}"` : ""}${pic.hdId ? ` data-vhd="${esc(pic.hdId)}"` : ""} alt="${esc(pic.label)} vision picture"></div>`
                : `<label class="vision-pic" aria-label="Add picture for ${esc(pic.label)}"><span class="vision-placeholder"><b>＋</b>Add photo</span><input type="file" accept="image/*" onchange="A.vpicSlot(this,${i})" ${visionBusy ? "disabled" : ""}></label>`;
              return `<figure class="vision-slot${isFocus ? " is-linked-focus" : ""}">${box}<figcaption class="vision-tape"><input class="vision-word" value="${esc(pic.label)}" onchange="A.vplabel(${i},this.value)" aria-label="Vision label ${i + 1}"></figcaption><button type="button" class="vision-mn-chip${linkedCount ? " has-items" : ""}" onclick="A.openManifestCat(${i})" title="View manifestations for ${esc(pic.label)}">${linkedCount ? `🌟 ${linkedCount} manifest` : "＋ Manifest"}</button>${hasPic ? `<button class="vision-del" onclick="A.vpicSlotDel(${i})" aria-label="Remove ${esc(pic.label)} picture">${dc === visionConfirmKey(i) ? "?" : "×"}</button>` : ""}</figure>`;
            })
            .join("");
        hydrateVisionHdIds(pictures.map((p) => p.hdId).filter(Boolean));
        return `<section class="vision-board"><div class="g-seg tq-tabs"><button class="${isMonthly ? "on" : ""}" onclick="A.vboardMode('monthly')">Monthly vision</button><button class="${isMonthly ? "" : "on"}" onclick="A.vboardMode('yearly')">Year vision</button></div><div class="row"><button class="s" onclick="A.vboardShift(-1)" aria-label="Previous ${isMonthly ? "month" : "year"}">◀</button><b>${heading}</b><button class="s" onclick="A.vboardShift(1)" aria-label="Next ${isMonthly ? "month" : "year"}">▶</button></div><div class="vision-head"><div><b>✨ ${isMonthly ? "Monthly" : "Yearly"} vision board</b><small>Categories link straight to your Manifestation tab · Google Drive backup supported</small></div><div class="vision-head-acts"><span>${filledCount}/10</span></div></div>${driveCardHtml(true)}<div class="vision-grid">${slots}</div></section>`;
      };
      const sure = (i) => {
        if (dc != i) {
          clearTimeout(deleteConfirmTimer);
          dc = i;
          R();
          deleteConfirmTimer = setTimeout(() => {
            if (dc === i) {
              dc = null;
              deleteConfirmTimer = null;
              R();
            }
          }, 3000);
          return 0;
        }
        clearTimeout(deleteConfirmTimer);
        deleteConfirmTimer = null;
        dc = null;
        return 1;
      };
      const HC = [
          "#c8102e",
          "#e8833a",
          "#d9a93b",
          "#6aa57a",
          "#4b8bb3",
          "#7b5ea7",
          "#d6609a",
        ],
        hc = (i, h) =>
          h && /^#[0-9a-f]{6}$/i.test(h.c) ? h.c : HC[i % HC.length],
        f1 = (x) => x.toFixed(1);
      const streak = (h) => {
        let n = 0;
        for (let i = 0; ; i++) {
          if (S.hl[ago(i) + h]) n++;
          else if (i > 0) break;
        }
        return n;
      };
      const isAuto = (h) => String(h.id).startsWith("h_"),
        autoLock = (d) => d >= ago(1); // the add-on recalculates today and yesterday itself
        const hbPeriod = (range, anchor) => {
          const a = new Date((anchor || td()) + "T12:00:00"),
            Y = a.getFullYear(),
            M = a.getMonth();
          if (range === "y") {
            return {
              range: "y",
              title: String(Y),
              buckets: MS.map((lbl, m) => {
                const daysInM = new Date(Y, m + 1, 0).getDate();
                return {
                  key: `${Y}-${pad(m + 1)}`,
                  label: lbl,
                  short: lbl,
                  dates: [...Array(daysInM)].map(
                    (_, i) => `${Y}-${pad(m + 1)}-${pad(i + 1)}`,
                  ),
                };
              }),
            };
          }
          if (range === "m") {
            const daysInM = new Date(Y, M + 1, 0).getDate();
            return {
              range: "m",
              title: a.toLocaleString("en", { month: "long", year: "numeric" }),
              buckets: [...Array(daysInM)].map((_, i) => {
                const d = `${Y}-${pad(M + 1)}-${pad(i + 1)}`,
                  wd = new Date(d + "T12:00:00").toLocaleString("en", {
                    weekday: "short",
                  });
                return {
                  key: d,
                  label: `${pad(i + 1)} ${wd}`,
                  short: String(i + 1),
                  dates: [d],
                };
              }),
            };
          }
          const w = wk(anchor || td());
          return {
            range: "w",
            title: `${w[0].slice(5)} → ${w[6].slice(5)}`,
            buckets: w.map((d) => {
              const wd = new Date(d + "T12:00:00").toLocaleString("en", {
                weekday: "short",
              });
              return {
                key: d,
                label: `${wd} ${d.slice(8)}`,
                short: `${wd.slice(0, 1)}${d.slice(8)}`,
                dates: [d],
              };
            }),
          };
        };
        const shiftAnchor = (anchor, range, delta) => {
          const a = new Date((anchor || td()) + "T12:00:00");
          if (range === "y") a.setFullYear(a.getFullYear() + delta);
          else if (range === "m") {
            a.setDate(1);
            a.setMonth(a.getMonth() + delta);
          } else a.setDate(a.getDate() + 7 * delta);
          return td(a);
        };
        const vHabitAnalytics = () => {
          const today = td(),
            P = hbPeriod(habitGraphRange, habitGraphAnchor),
            allHabits = S.habits || [],
            habits =
              habitGraphScope === "manual"
                ? allHabits.filter((h) => !isAuto(h))
                : habitGraphScope === "auto"
                  ? allHabits.filter(isAuto)
                  : allHabits;

          const series = habits.map((h) => {
            const c = hc(allHabits.indexOf(h), h);
            const totalDone = P.buckets.reduce(
              (acc, b) =>
                acc + b.dates.filter((d) => d <= today && S.hl[d + h.id]).length,
              0,
            );
            const denomDays = Math.max(
              1,
              P.buckets.reduce(
                (acc, b) => acc + b.dates.filter((d) => d <= today).length,
                0,
              ),
            );
            return {
              h,
              c,
              totalDone,
              denomDays,
              pct: Math.round((totalDone / denomDays) * 100),
            };
          });

          const focusSeries =
            series.find((s) => s.h.id === habitGraphFocus) || null;
          const activeList = focusSeries ? [focusSeries] : series;

          const bars = P.buckets.map((b, i) => {
            const pastDates = b.dates.filter((d) => d <= today);
            const isFuture = pastDates.length === 0;
            const isCur = b.dates.includes(today);
            if (isFuture || !activeList.length) {
              return { b, i, pct: 0, done: 0, total: 0, isFuture: true, isCur };
            }
            const done = pastDates.reduce(
              (acc, d) =>
                acc + activeList.filter((s) => !!S.hl[d + s.h.id]).length,
              0,
            );
            const total = pastDates.length * activeList.length;
            const pct = total ? Math.round((done / total) * 100) : 0;
            return { b, i, pct, done, total, isFuture: false, isCur };
          });

          const validBars = bars.filter((x) => !x.isFuture);
          const avgPct = validBars.length
            ? Math.round(
                validBars.reduce((acc, x) => acc + x.pct, 0) / validBars.length,
              )
            : 0;
          const bestBar = validBars.reduce(
            (best, x) => (!best || x.pct > best.pct ? x : best),
            null,
          );
          const fullDays = validBars.filter((x) => x.pct === 100).length;

          const barColor = (pct) => {
            if (focusSeries) return focusSeries.c;
            if (pct >= 100) return "#3fa36c";
            if (pct >= 65) return "#8f6fe0";
            if (pct >= 30) return "#e2a93b";
            return "#d98ca3";
          };

          const showLblEvery = P.range === "m" ? 5 : 1;
          const lineSvg = (() => {
            const W = 400,
              H = 210,
              padL = 30,
              padR = 12,
              padT = 14,
              padB = 26,
              iw = W - padL - padR,
              ih = H - padT - padB,
              xAt = (i) =>
                padL +
                (bars.length > 1 ? (i / (bars.length - 1)) * iw : iw / 2),
              yAt = (val) => padT + ih - (val / 100) * ih,
              strokeC = focusSeries ? focusSeries.c : "#8f6fe0",
              gradId = "hbAreaG";
            const grid = [0, 50, 100]
              .map(
                (v) =>
                  `<line x1="${padL}" y1="${yAt(v).toFixed(1)}" x2="${W - padR}" y2="${yAt(v).toFixed(1)}" class="hb-svg-grid"/><text x="${padL - 6}" y="${(yAt(v) + 3.5).toFixed(1)}" text-anchor="end" class="hb-svg-tick">${v}%</text>`,
              )
              .join("");
            const avgLine = validBars.length
              ? `<line x1="${padL}" y1="${yAt(avgPct).toFixed(1)}" x2="${W - padR}" y2="${yAt(avgPct).toFixed(1)}" stroke="${strokeC}" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>`
              : "";
            const xLbls = bars
              .map(({ b, i, isCur }) => {
                const showLbl =
                  P.range !== "m" ||
                  i === 0 ||
                  i === bars.length - 1 ||
                  (i + 1) % showLblEvery === 0;
                if (!showLbl) return "";
                const lbl = P.range === "y" ? b.short.slice(0, 1) : b.short;
                return `<text x="${xAt(i).toFixed(1)}" y="${H - 7}" text-anchor="middle" class="hb-svg-lbl${isCur ? " is-cur" : ""}">${esc(lbl)}</text>`;
              })
              .join("");
            const pts = bars.filter((p) => !p.isFuture);
            if (!pts.length) {
              return `<svg viewBox="0 0 ${W} ${H}" class="hb-hero-svg">${grid}${xLbls}</svg>`;
            }
            const linePath = pts
              .map(
                (p, idx) =>
                  `${idx === 0 ? "M" : "L"}${xAt(p.i).toFixed(1)},${yAt(p.pct).toFixed(1)}`,
              )
              .join(" ");
            const areaPath = `${linePath} L${xAt(pts[pts.length - 1].i).toFixed(1)},${yAt(0).toFixed(1)} L${xAt(pts[0].i).toFixed(1)},${yAt(0).toFixed(1)} Z`;
            const dots = pts
              .map(
                (p) =>
                  `<circle cx="${xAt(p.i).toFixed(1)}" cy="${yAt(p.pct).toFixed(1)}" r="${P.range === "m" ? (p.isCur ? 3.5 : 2.2) : p.isCur ? 4.5 : 3.4}" fill="${p.isCur ? "#fff" : barColor(p.pct)}" stroke="${barColor(p.pct)}" stroke-width="${p.isCur ? 2.2 : 1.2}"><title>${esc(p.b.label)}: ${p.done}/${p.total} (${p.pct}%)</title></circle>`,
              )
              .join("");
            return `<svg viewBox="0 0 ${W} ${H}" class="hb-hero-svg" role="img" aria-label="Habit completion trend">
              <defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${strokeC}" stop-opacity="0.34"/><stop offset="100%" stop-color="${strokeC}" stop-opacity="0.02"/></linearGradient></defs>
              ${grid}${avgLine}
              ${pts.length > 1 ? `<path d="${areaPath}" fill="url(#${gradId})"/><path d="${linePath}" fill="none" stroke="${strokeC}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
              ${dots}${xLbls}
            </svg>`;
          })();

          const barPlot = `<div class="hb-bars is-hero${P.range === "m" ? " is-month" : ""}" role="img" aria-label="Habit completion bars">
            <div class="hb-avg-line" style="bottom:${Math.min(96, Math.max(4, avgPct))}%" title="Average ${avgPct}%"></div>
            ${bars
              .map(({ b, i, pct, done, total, isFuture, isCur }) => {
                const showLbl =
                  P.range !== "m" ||
                  i === 0 ||
                  i === bars.length - 1 ||
                  (i + 1) % showLblEvery === 0;
                const hPct = isFuture ? 0 : Math.max(pct ? 6 : 2, pct);
                const lbl = P.range === "y" ? b.short.slice(0, 1) : b.short;
                const tip = isFuture
                  ? `${b.label}: upcoming`
                  : `${b.label}: ${done}/${total} (${pct}%)`;
                return `<div class="hb-bar-col${isCur ? " is-cur" : ""}${isFuture ? " is-fut" : ""}" title="${esc(tip)}">
                  ${P.range !== "m" && !isFuture ? `<em class="hb-bar-val">${P.range === "w" && activeList.length === 1 ? (pct ? "✓" : "") : pct ? pct + "%" : ""}</em>` : ""}
                  <div class="hb-bar-track"><i style="height:${hPct}%;background:${isFuture ? "transparent" : barColor(pct)}"></i></div>
                  <span class="hb-bar-lbl">${showLbl ? esc(lbl) : ""}</span>
                </div>`;
              })
              .join("")}
          </div>`;

          const chartHtml = habits.length
            ? `<div class="hb-hero-stats">
                <div class="hb-stat-main">${focusSeries ? `<i class="hb-dot" style="background:${focusSeries.c}"></i><b>${esc(focusSeries.h.n)}</b> <span>${focusSeries.pct}%</span>` : `<b>${avgPct}%</b> <span>avg</span>`}</div>
                <small>${focusSeries ? `${focusSeries.totalDone}/${focusSeries.denomDays} done` : `${fullDays} full · best ${bestBar ? bestBar.pct + "%" : "—"}`}</small>
                ${focusSeries ? `<button type="button" class="hb-clr-btn" onclick="A.hgfocus('${focusSeries.h.id}')">✕ All</button>` : ""}
              </div>
              ${habitChartType === "line" ? lineSvg : barPlot}`
            : `<div class="g-empty"><b>✍️</b>No habits match this filter yet.</div>`;

          return `<div class="q-card hb-analytics is-hero-card" style="--qc:#8f6fe0;display:block;cursor:default">
            <div class="hb-ana-bar">
              <div class="hb-seg-mini">
                <button type="button" class="${habitGraphRange === "w" ? "on" : ""}" onclick="A.hgrange('w')">W</button>
                <button type="button" class="${habitGraphRange === "m" ? "on" : ""}" onclick="A.hgrange('m')">M</button>
                <button type="button" class="${habitGraphRange === "y" ? "on" : ""}" onclick="A.hgrange('y')">Y</button>
              </div>
              <div class="hb-nav">
                <button type="button" class="hb-nav-btn" onclick="A.hgnav(-1)" aria-label="Previous period">◀</button>
                <b>${esc(P.title)}</b>
                <button type="button" class="hb-nav-btn" onclick="A.hgnav(1)" aria-label="Next period">▶</button>
              </div>
              <div class="hb-ctrl-end">
                <div class="hb-scope">
                  <button type="button" class="${habitGraphScope === "all" ? "on" : ""}" onclick="A.hgscope('all')">All</button>
                  <button type="button" class="${habitGraphScope === "manual" ? "on" : ""}" onclick="A.hgscope('manual')">Man</button>
                  <button type="button" class="${habitGraphScope === "auto" ? "on" : ""}" onclick="A.hgscope('auto')">Auto</button>
                </div>
                <div class="hb-seg-mini">
                  <button type="button" class="${habitChartType === "bar" ? "on" : ""}" onclick="A.hgchart('bar')" title="Bar chart">▊</button>
                  <button type="button" class="${habitChartType === "line" ? "on" : ""}" onclick="A.hgchart('line')" title="Line chart">╱</button>
                </div>
              </div>
            </div>
            ${chartHtml}
          </div>`;
        };
        const HABIT_SYNC_SRC = {
          h_morn: "Routine",
          h_night: "Routine",
          h_money: "Safe Box",
          h_study: "Focus Timer",
          h_meals: "Fridge",
          h_cal: "Fridge",
          h_macro: "Fridge",
          h_water: "Fridge",
          h_jour: "Journal",
          h_gym_q: "Walk Machine",
          h_gym_str: "Walk Machine",
        };
        const habitSyncSrc = (hid) =>
          HABIT_SYNC_SRC[hid] ||
          (String(hid).startsWith("h_gym_q_") ? "Walk Machine" : "App");
        const vHab = () => {
          const today = td(),
            P = hbPeriod(habitGraphRange, habitGraphAnchor),
            all = S.habits || [],
            au = all.filter(isAuto),
            scoped =
              habitGraphScope === "manual"
                ? all.filter((h) => !isAuto(h))
                : habitGraphScope === "auto"
                  ? au
                  : all,
            todayDone = all.filter((h) => !!S.hl[today + h.id]).length,
            todayPct = all.length ? Math.round((todayDone / all.length) * 100) : 0,
            todayChecks = all.length
              ? `<div class="hb-today-grid is-compact">${all
                  .map((h) => {
                    const c = hc(all.indexOf(h), h),
                      on = !!S.hl[today + h.id],
                      auto = isAuto(h),
                      locked = auto && autoLock(today),
                      st = streak(h.id),
                      meta = auto
                        ? `<em class="hb-chk-tag">auto</em>`
                        : st
                          ? `<em class="hb-chk-tag">🔥${st}</em>`
                          : "",
                      inner = `<span class="hb-chk-dot" style="${on ? `background:${c};border-color:${c};color:#fff` : `border-color:${c}`}">${on ? "✓" : ""}</span><span class="hb-chk-name">${esc(h.n)}</span>${meta}`;
                    return locked
                      ? `<div class="hb-today-pill is-auto is-slim${on ? " on" : ""}" style="--hc:${c}" title="${esc(h.n)} · Auto from ${esc(habitSyncSrc(h.id))}">${inner}</div>`
                      : `<button type="button" class="hb-today-pill is-slim${on ? " on" : ""}" style="--hc:${c}" onclick="A.tick('${today}','${h.id}')" aria-pressed="${on}" title="${esc(h.n)}${st ? ` · ${st}d streak` : ""}">${inner}</button>`;
                  })
                  .join("")}</div>`
              : `<small class="hb-muted">No habits yet.</small>`,
            topicSeries = scoped.map((h) => {
              const c = hc(all.indexOf(h), h);
              const totalDone = P.buckets.reduce(
                (acc, b) =>
                  acc + b.dates.filter((d) => d <= today && S.hl[d + h.id]).length,
                0,
              );
              const denomDays = Math.max(
                1,
                P.buckets.reduce(
                  (acc, b) => acc + b.dates.filter((d) => d <= today).length,
                  0,
                ),
              );
              return { h, c, totalDone, denomDays, pct: Math.round((totalDone / denomDays) * 100) };
            }),
            hasFocus = topicSeries.some((s) => s.h.id === habitGraphFocus),
            topicsGrid = topicSeries.length
              ? `<div class="hb-legend-grid">${topicSeries
                  .map(({ h, c, totalDone, denomDays, pct }) => {
                    const active = habitGraphFocus === h.id;
                    return `<button type="button" class="hb-leg-row${active ? " on" : ""}${hasFocus && !active ? " dim" : ""}" onclick="A.hgfocus('${h.id}')" title="Tap to focus ${esc(h.n)} on graph">
                      <span class="hb-leg-top"><i class="hb-dot" style="background:${c}"></i><span class="hb-leg-name">${esc(h.n)}</span><b>${pct}%</b></span>
                      <span class="hb-mini-bar"><i style="width:${pct}%;background:${c}"></i></span>
                      <small class="hb-leg-cnt">${totalDone}/${denomDays}</small>
                    </button>`;
                  })
                  .join("")}</div>`
              : `<small class="hb-muted">No topics in this filter.</small>`,
            tableHtml = scoped.length
              ? `<div class="hb-matrix-wrap"><table class="hb-matrix"><thead><tr><th>${P.range === "y" ? "Mo" : "Day"}</th>${topicSeries
                  .map(
                    ({ h, c, totalDone, pct }) =>
                      `<th title="${esc(h.n)} (${pct}%)"><span class="hb-th-wrap"><i class="hb-dot" style="background:${c}"></i><span class="hb-th-name">${esc(h.n)}</span></span><small>${P.range === "y" ? pct + "%" : totalDone + "/" + P.buckets.length}</small><span class="hb-mini-bar"><i style="width:${pct}%;background:${c}"></i></span></th>`,
                  )
                  .join("")}<th>Tot</th></tr></thead><tbody>${P.buckets
                  .map((b) => {
                    const isCur = b.dates.includes(today);
                    let rowDone = 0,
                      rowDenom = 0;
                    const cells = topicSeries
                      .map(({ h, c }) => {
                        if (P.range === "y") {
                          const done = b.dates.filter(
                              (d) => d <= today && S.hl[d + h.id],
                            ).length,
                            denom = b.dates.filter((d) => d <= today).length,
                            pct = denom ? Math.round((done / denom) * 100) : null;
                          if (denom) {
                            rowDone += done;
                            rowDenom += denom;
                          }
                          return `<td><span class="hb-ycell" style="${pct ? `background:color-mix(in srgb,${c} ${Math.max(18, Math.round(pct * 0.48))}%,#fff);color:#2f2a5a` : ""}" title="${esc(h.n)} · ${esc(b.label)}: ${done}/${denom} (${pct ?? 0}%)">${pct == null ? "—" : done}</span></td>`;
                        }
                        const d = b.key,
                          on = !!S.hl[d + h.id],
                          locked = isAuto(h) && autoLock(d);
                        if (on) rowDone++;
                        rowDenom++;
                        return `<td>${locked ? `<span class="hb-cell locked ${on ? "on" : ""}" style="${on ? `--hc:${c}` : ""}" title="${esc(h.n)} (auto)">${on ? "✓" : "·"}</span>` : `<button type="button" class="hb-cell ${on ? "on" : ""}" style="${on ? `--hc:${c}` : ""}" onclick="A.tick('${d}','${h.id}')" title="${esc(h.n)} · ${d}">${on ? "✓" : "·"}</button>`}</td>`;
                      })
                      .join("");
                    const rowPct =
                      P.range === "y"
                        ? rowDenom
                          ? Math.round((rowDone / rowDenom) * 100)
                          : 0
                        : scoped.length
                          ? Math.round((rowDone / scoped.length) * 100)
                          : 0;
                    const rowTotal =
                      P.range === "y"
                        ? rowDenom
                          ? rowPct + "%"
                          : "—"
                        : `${rowDone}/${scoped.length}`;
                    return `<tr class="${isCur ? "is-today" : ""}"><td class="hb-row-day">${isCur ? "★ " : ""}${esc(b.label)}</td>${cells}<td class="hb-row-tot"><span>${rowTotal}</span><span class="hb-mini-bar"><i style="width:${rowPct}%"></i></span></td></tr>`;
                  })
                  .join("")}</tbody></table></div>`
              : "",
            autoBadges = au
              .map(
                (h) =>
                  `<div class="hb-auto-item"><span class="hb-dot" style="background:${hc(all.indexOf(h), h)}"></span><span class="hb-auto-name">${esc(h.n)}</span><small>${esc(habitSyncSrc(h.id))}</small></div>`,
              )
              .join(""),
            manageRows = all
              .map((h) => {
                const c = hc(all.indexOf(h), h),
                  auto = isAuto(h),
                  o = hx == h.id;
                return `<div class="hb-mgr-row${o ? " is-edit" : ""}"><span class="hb-dot" style="background:${c}"></span>${o ? `<input class="hb-mgr-in" value="${esc(h.n)}" onchange="A.hset('${h.id}',this.value)"><input type=color value="${c}" onchange="A.hcolor('${h.id}',this.value)" aria-label="Color for ${esc(h.n)}">` : `<span class="hb-mgr-name" title="${esc(h.n)}">${esc(h.n)}</span><small class="hb-mgr-st">${auto ? "🔗" : `🔥${streak(h.id)}`}</small>`}<button type="button" class=s onclick="A.hx('${h.id}')" aria-label="Edit">${o ? "✔" : "✎"}</button><button type="button" class=s onclick="A.hdel('${h.id}')" aria-label="Delete">${dc == h.id ? "?" : "✕"}</button></div>`;
              })
              .join("");

          const hbPctColor = (pct) =>
            pct >= 75 ? "#3ea46c" : pct >= 40 ? "#d99b1e" : "#e05a68";
          const perHabitCards = scoped.length
            ? `<div class="jt-legend hb-wm-leg"><span><i style="background:#3ea46c"></i>Done / ≥75%</span><span><i style="background:#e5b832"></i>40–74%</span><span><i style="background:#e05a68"></i>Missed / &lt;40%</span></div>` +
              `<div class="hb-wm-grid">${scoped
                .map((h) => {
                  const c = hc(all.indexOf(h), h);
                  const onToday = !!S.hl[today + h.id];
                  const auto = isAuto(h);
                  const locked = auto && autoLock(today);
                  const st = streak(h.id);
                  const totalDone = P.buckets.reduce(
                    (acc, b) => acc + b.dates.filter((d) => d <= today && S.hl[d + h.id]).length,
                    0,
                  );
                  const denomDays = Math.max(
                    1,
                    P.buckets.reduce(
                      (acc, b) => acc + b.dates.filter((d) => d <= today).length,
                      0,
                    ),
                  );
                  const pct = Math.round((totalDone / denomDays) * 100);
                  const pCol = hbPctColor(pct);
                  // Compact Journal-style SVG chart inside each habit card
                  const W = 240,
                    H = 82,
                    padL = 22,
                    padR = 6,
                    padT = 8,
                    padB = 17,
                    iw = W - padL - padR,
                    ih = H - padT - padB,
                    colW = iw / P.buckets.length,
                    barW = Math.max(2.5, Math.min(18, colW * 0.62)),
                    yAt = (val) => padT + ih - (Math.max(0, Math.min(100, val)) / 100) * ih;
                  const band = (v0, v1, col, op = 0.08) => {
                    const yTop = yAt(v1),
                      yBot = yAt(v0);
                    return `<rect x="${padL}" y="${yTop.toFixed(1)}" width="${iw}" height="${Math.max(0, yBot - yTop).toFixed(1)}" fill="${col}" opacity="${op}"/>`;
                  };
                  const bands =
                    P.range === "y"
                      ? band(0, 40, "#e05a68") + band(40, 75, "#e5b832") + band(75, 100, "#3ea46c")
                      : band(0, 50, "#e05a68", 0.05) + band(50, 100, "#3ea46c", 0.07);
                  const grid = (P.range === "y" ? [[0, "0"], [50, "50"], [100, "100"]] : [[0, "0"], [100, "✓"]])
                    .map(([v, l]) => {
                      const y = yAt(v).toFixed(1);
                      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" class="hb-svg-grid"/><text x="${padL - 4}" y="${(+y + 3).toFixed(1)}" text-anchor="end" font-size="7.5" class="hb-svg-tick">${l}</text>`;
                    })
                    .join("");
                  const showEvery = P.range === "m" ? 5 : 1;
                  const barsSvg = P.buckets
                    .map((b, bi) => {
                      const past = b.dates.filter((d) => d <= today);
                      const isFut = past.length === 0;
                      const doneN = past.filter((d) => S.hl[d + h.id]).length;
                      const bpct = isFut ? 0 : Math.round((doneN / past.length) * 100);
                      const isCur = b.dates.includes(today);
                      const cx = padL + bi * colW + colW / 2;
                      const x = cx - barW / 2;
                      const showLbl =
                        P.range !== "m" ||
                        bi === 0 ||
                        bi === P.buckets.length - 1 ||
                        (bi + 1) % showEvery === 0;
                      const lbl = P.range === "w" ? b.short.slice(0, 1) : P.range === "y" ? b.short.slice(0, 1) : b.short;
                      const tip = isFut
                        ? `${b.label}: upcoming`
                        : `${h.n} · ${b.label}: ${doneN}/${past.length} (${bpct}%)`;
                      let fill = "rgba(168,144,232,0.18)";
                      let barOp = "1";
                      let hVal = 6;
                      if (!isFut) {
                        if (P.range === "y") {
                          fill = bpct >= 75 ? "#3ea46c" : bpct >= 40 ? "#e5b832" : "#e05a68";
                          hVal = Math.max(bpct ? 8 : 4, bpct);
                          if (!bpct) barOp = "0.28";
                        } else {
                          fill = doneN ? "#3ea46c" : "#e05a68";
                          hVal = doneN ? 100 : 16;
                          if (!doneN) barOp = "0.26";
                        }
                      }
                      const yTop = yAt(hVal);
                      const rectH = Math.max(3, yAt(0) - yTop);
                      const canToggle = P.range !== "y" && !isFut && !(auto && autoLock(b.key));
                      const barShape =
                        `<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${rectH.toFixed(1)}" rx="${Math.min(3, barW / 2).toFixed(1)}" fill="${fill}" opacity="${barOp}"/>` +
                        (canToggle
                          ? `<rect x="${(padL + bi * colW).toFixed(1)}" y="${padT}" width="${colW.toFixed(1)}" height="${ih}" fill="transparent"/>`
                          : "");
                      const lblEl = showLbl
                        ? `<text x="${cx.toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="7.5" class="hb-svg-lbl${isCur ? " is-cur" : ""}">${esc(lbl)}</text>`
                        : "";
                      return `<g class="hb-wm-pt${canToggle ? "" : " is-locked"}"><title>${esc(tip)}</title>${barShape}${lblEl}</g>`;
                    })
                    .join("");
                  const chkBtn = locked
                    ? `<span class="hb-chk-dot is-auto" style="${onToday ? `background:${c};border-color:${c};color:#fff` : `border-color:${c}`}" title="Auto from ${esc(habitSyncSrc(h.id))}">${onToday ? "✓" : "⚡"}</span>`
                    : `<button type="button" class="hb-chk-dot${onToday ? " on" : ""}" style="${onToday ? `background:${c};border-color:${c};color:#fff` : `border-color:${c}`}" onclick="A.tick('${today}','${h.id}')" aria-pressed="${onToday}" aria-label="Toggle ${esc(h.n)} today">${onToday ? "✓" : ""}</button>`;
                  return `<div class="hb-wm-card" style="--hc:${c}">
                    <div class="hb-wm-head">
                      ${chkBtn}
                      <div class="hb-wm-title">
                        <b>${esc(h.n)}</b>
                        <small>${auto ? `⚡ ${esc(habitSyncSrc(h.id))}` : `🔥 ${st}d`} · ${totalDone}/${denomDays}</small>
                      </div>
                      <button type="button" class="hb-wm-pct" style="color:${pCol}" onclick="A.hgfocus('${h.id}')" title="Focus in overview chart">${pct}%</button>
                    </div>
                    <svg viewBox="0 0 ${W} ${H}" class="jt-svg hb-wm-svg" role="img" aria-label="${esc(h.n)} chart">${bands}${grid}${barsSvg}</svg>
                  </div>`;
                })
                .join("")}</div>`
            : `<div class="g-empty"><b>✍️</b>No habits match this filter yet.</div>`;

          return (
            `<div class="q-top hb-top-compact" style="border-color:#ff9ec7"><div class=q-top-row><b style="font-family:inherit">✍️ Habits</b><small>${todayDone}/${all.length} today (${todayPct}%)</small></div><div class="g-bar lt" style="margin-top:4px"><i style="width:${todayPct}%"></i></div></div>` +
            `<div class="hb-ana-bar hb-wm-toolbar">
              <div class="hb-seg-mini">
                <button type="button" class="${habitGraphRange === "w" ? "on" : ""}" onclick="A.hgrange('w')">Weekly</button>
                <button type="button" class="${habitGraphRange === "m" ? "on" : ""}" onclick="A.hgrange('m')">Monthly</button>
                <button type="button" class="${habitGraphRange === "y" ? "on" : ""}" onclick="A.hgrange('y')">Yearly</button>
              </div>
              <div class="hb-nav">
                <button type="button" class="hb-nav-btn" onclick="A.hgnav(-1)" aria-label="Previous period">◀</button>
                <b>${esc(P.title)}</b>
                <button type="button" class="hb-nav-btn" onclick="A.hgnav(1)" aria-label="Next period">▶</button>
              </div>
              <div class="hb-scope">
                <button type="button" class="${habitGraphScope === "all" ? "on" : ""}" onclick="A.hgscope('all')">All</button>
                <button type="button" class="${habitGraphScope === "manual" ? "on" : ""}" onclick="A.hgscope('manual')">Man</button>
                <button type="button" class="${habitGraphScope === "auto" ? "on" : ""}" onclick="A.hgscope('auto')">Auto</button>
              </div>
            </div>` +
            perHabitCards +
            `<details class="g-more hb-drop" style="margin-top:8px"><summary>📊 Overall Chart &amp; Add / Manage (${all.length})</summary><div class="hb-drop-body">` +
              vHabitAnalytics() +
              `<div class="row hb-add-row" style="margin:8px 0!important"><input id=hn placeholder="New habit…" onkeydown="if(event.key==='Enter')A.hadd()"><button class="g-btn pri sm" onclick="A.hadd()">＋ Add</button></div>` +
              (scoped.length ? `<div class="hb-table-toggle"><button type="button" class="hb-tbl-btn${habitTableOpen ? " on" : ""}" onclick="A.hgtable()">${habitTableOpen ? "▴ Hide check table" : "▾ Show check table"}</button></div>${habitTableOpen ? tableHtml : ""}` : "") +
              `<div class="hb-sub-lbl" style="margin-top:8px">Manage habits</div><div class="hb-mgr-list is-2col">${manageRows || "<small>No habits yet.</small>"}</div>` +
              (au.length ? `<div class="hb-sub-lbl" style="margin-top:8px">Auto-tracked (${au.length})</div><div class="hb-auto-grid">${autoBadges}</div>` : "") +
            `</div></details>` +
            `<details class="g-more hb-note-fold"><summary>📝 Today's note${S.notes[today] ? " · saved" : ""}</summary><textarea id=nt rows=2 onchange="A.note()" style="margin-top:6px">${esc(S.notes[today])}</textarea></details>`
          );
        };
      const MN_PILLARS = VISION_CAT_STYLE;
      const MN_TEMPLATES = {
        calm: {
          cat: "Health",
          desire: "I wake up energized, healthy, and at peace in my body",
          feeling: "Grateful, rested, light, and deeply safe",
          action: "Drink water first thing and move gently for 15 minutes",
          affirmation: "My body feels strong, calm, and supported every day.",
        },
        abundance: {
          cat: "Finances",
          desire: "Money and aligned opportunities flow to me steadily and easily",
          feeling: "Secure, generous, calm, and worthy of abundance",
          action: "Track my Safe Box mindfully and invest 20 mins in my craft",
          affirmation: "Everything I need comes to me at the perfect time.",
        },
        career: {
          cat: "Career",
          desire: "I thrive in meaningful work that values my creativity and peace",
          feeling: "Capable, focused, confident, and appreciated",
          action: "Complete my top priority task before checking distractions",
          affirmation: "My skills open the right doors effortlessly.",
        },
        love: {
          cat: "Relationship",
          desire: "I attract warm, respectful, and joyful relationships",
          feeling: "Loved, understood, relaxed, and glowing",
          action: "Speak kindly to myself and share warmth with someone today",
          affirmation: "I am worthy of deep love, ease, and genuine joy.",
        },
      };
      const mnPillar = (cat) => visionCatStyle(cat);
      const mnMark = (m, d) => !!(m.on && m.on[d]);
      const mnStreak = (m) => {
        let n = 0;
        for (let i = 0; ; i++) {
          if (mnMark(m, ago(i))) n++;
          else if (i > 0) break;
        }
        return n;
      };
      const vManifestation = () => {
        const list = ensureManifestations(),
          today = td(),
          w = wk(today),
          cats = visionCategories(),
          activeList = list.filter((m) => m.status !== "manifested"),
          doneList = list.filter((m) => m.status === "manifested"),
          practicedToday = activeList.filter((m) => mnMark(m, today)).length,
          hdIdsToLoad = cats.map((c) => c.slot?.hdId).filter(Boolean),
          filtered = (manifestFilter === "manifested" ? doneList : activeList).filter((m) =>
            manifestCatFilter === "all" ||
            normManifestCat(m.cat).toLowerCase() === manifestCatFilter.toLowerCase(),
          );
        if (hdIdsToLoad.length) hydrateVisionHdIds(hdIdsToLoad);
        const catFilterChips =
          `<div class="mn-cat-bar"><div class="mn-cat-filter" role="tablist" aria-label="Filter by category">` +
          `<button type="button" class="${manifestCatFilter === "all" ? "on" : ""}" onclick="A.mncat('all')">All</button>` +
          cats
            .map((c) => {
              const cnt = list.filter(
                (m) => normManifestCat(m.cat).toLowerCase() === c.k.toLowerCase(),
              ).length;
              const isSel = manifestCatFilter.toLowerCase() === c.k.toLowerCase();
              return `<button type="button" class="${isSel ? "on" : ""}" onclick="A.mncat(${JSON.stringify(c.k).replace(/"/g, "&quot;")})">${c.e} ${esc(c.k)}${cnt ? ` (${cnt})` : ""}</button>`;
            })
            .join("") +
          `</div><button type="button" class="g-btn sm mn-cat-mgr-btn${manifestCatMgrOpen ? " pri" : ""}" onclick="A.mncatMgr()">${manifestCatMgrOpen ? "Done" : "⚙ Categories"}</button></div>`;
        const catMgrHtml = manifestCatMgrOpen
          ? `<div class="mn-cat-mgr">
              <div class="mn-cat-add-row">
                <input id="mnc_e" class="mn-cat-emo" value="✨" maxlength="4" aria-label="Emoji" title="Emoji">
                <input id="mnc_n" placeholder="New category name…" onkeydown="if(event.key==='Enter')A.mncatAdd()">
                <input id="mnc_c" type="color" class="mn-cat-col" value="#8f6fe0" aria-label="Category color" title="Color">
                <button type="button" class="g-btn sm pri" onclick="A.mncatAdd()">＋ Add</button>
              </div>
              <div class="mn-cat-mgr-grid">${cats
                .map((c) => {
                  const cnt = list.filter(
                    (m) => normManifestCat(m.cat).toLowerCase() === c.k.toLowerCase(),
                  ).length;
                  const isEd = manifestCatEditId === c.id;
                  if (isEd) {
                    return `<div class="mn-cat-mgr-item is-edit">
                      <input id="mce_e_${c.id}" class="mn-cat-emo" value="${esc(c.e)}" maxlength="4" aria-label="Emoji">
                      <input id="mce_n_${c.id}" value="${esc(c.k)}" onkeydown="if(event.key==='Enter')A.mncatSave('${c.id}')" aria-label="Category name">
                      <input id="mce_c_${c.id}" type="color" class="mn-cat-col" value="${esc(c.c)}" aria-label="Color">
                      <button type="button" class="g-btn sm pri" onclick="A.mncatSave('${c.id}')">Save</button>
                      <button type="button" class="s" onclick="A.mncatEdit(null)" aria-label="Cancel">✕</button>
                    </div>`;
                  }
                  return `<div class="mn-cat-mgr-item" style="--qc:${esc(c.c)}">
                    <span class="mn-cat-swatch" style="background:${esc(c.c)}"></span>
                    <span class="mn-cat-mgr-lbl">${esc(c.e)} <b>${esc(c.k)}</b>${cnt ? ` <small>(${cnt})</small>` : ""}</span>
                    <button type="button" class="s" onclick="A.mncatEdit('${c.id}')" title="Edit category" aria-label="Edit ${esc(c.k)}">✎</button>
                    <button type="button" class="s" onclick="A.mncatDel('${c.id}')" title="Delete category" aria-label="Delete ${esc(c.k)}">${dc === "mncat:" + c.id ? "?" : "✕"}</button>
                  </div>`;
                })
                .join("")}</div>
            </div>`
          : "";
        const defaultNewCat =
          manifestCatFilter !== "all" ? manifestCatFilter : cats[0]?.k || VISION_LABELS[0];
        const subTabs = `<div class="g-seg mn-spec-tabs">
          <button type="button" class="${!manifestFormOpen && manifestFilter !== "manifested" ? "on" : ""}" onclick="A.mnfilter('active')">✨ Overview (${activeList.length})</button>
          <button type="button" class="${manifestFormOpen ? "on" : ""}" onclick="A.mnform(true)">＋ Add (SPEC)</button>
          <button type="button" class="${!manifestFormOpen && manifestFilter === "manifested" ? "on" : ""}" onclick="A.mnfilter('manifested')">🌸 Manifested (${doneList.length})</button>
        </div>`;

        const specForm = `<div class="q-form mn-spec-form">
          <div class="q-form-title">🌟 SPEC Method Template</div>
          <div class="mn-spec-banner">
            <span><b>S</b>elect it</span>
            <span><b>P</b>roject it</span>
            <span><b>E</b>xpect it</span>
            <span><b>C</b>ollect it</span>
          </div>
          <div class="mn-presets">
            <button type="button" onclick="A.mnpreset('calm')">💧 Health</button>
            <button type="button" onclick="A.mnpreset('abundance')">✨ Finances</button>
            <button type="button" onclick="A.mnpreset('career')">💼 Career</button>
            <button type="button" onclick="A.mnpreset('love')">💝 Relationship</button>
          </div>
          <div class="q-form-row"><label class="fl">Vision Board category<select id="mnc">${cats.map((p) => `<option value="${esc(p.k)}" ${p.k.toLowerCase() === defaultNewCat.toLowerCase() ? "selected" : ""}>${p.e} ${esc(p.k)}</option>`).join("")}</select></label></div>
          <div class="q-form-row"><label class="fl"><b>S · Select it</b> — What do I specifically choose?<textarea id="mnd" rows="2" placeholder="Define your desire clearly in present tense…"></textarea></label></div>
          <div class="q-form-row"><label class="fl"><b>P · Project it</b> — Visualize &amp; feel it real now<textarea id="mnf" rows="2" placeholder="What do you see, hear, and feel having it already?"></textarea></label></div>
          <div class="q-form-row"><label class="fl"><b>E · Expect it</b> — Affirmation &amp; unshakable belief<textarea id="mnp" rows="2" placeholder="I know this is mine and unfolding smoothly…"></textarea></label></div>
          <div class="q-form-row"><label class="fl"><b>C · Collect it</b> — One bullet per line (or comma separated)<textarea id="mna" rows="3" placeholder="• Notice synchronicities&#10;• Daily aligned action&#10;• Stay open to receive"></textarea></label></div>
          <div class="row" style="justify-content:flex-end;gap:6px;margin-top:6px">
            <button type="button" class="g-btn sm" onclick="A.mnfilter('active')">Cancel</button>
            <button type="button" class="g-btn gold" onclick="A.mnadd()">✨ Save SPEC Manifestation</button>
          </div>
        </div>`;

        const cardsHtml = `<div class="mn-grid">${
          filtered
            .map((m) => {
              const p = mnPillar(m.cat),
                vSlot = findVisionSlotForCat(m.cat),
                vSrc = vSlot ? getVisionRenderSrc(vSlot) : "",
                isDone = m.status === "manifested",
                isEdit = expandedManifest.has(m.id),
                wkHits = w.filter((d) => mnMark(m, d)).length,
                totalHits = Object.values(m.on || {}).filter(Boolean).length;
              const stepsArr = Array.isArray(m.steps)
                ? m.steps
                : m.action
                  ? String(m.action)
                      .split(/[,;\n+]+/)
                      .map((s) => s.replace(/^[\s•\-*]+/, "").trim())
                      .filter(Boolean)
                      .map((text, idx) => ({ id: `${m.id}_s${idx}`, text, done: false }))
                  : [];
              return (
                `<div class="mn-card mn-spec-card ${isDone ? "is-manifested" : ""}" style="--qc:${p.c}">` +
                `<div class="mn-head">` +
                `<button type="button" class="mn-cat mn-cat-link" onclick="A.openVisionCat(${JSON.stringify(p.k).replace(/"/g, "&quot;")})" title="Open ${esc(p.k)} on Vision Board">${vSrc || vSlot?.hdId ? `<img class="mn-cat-thumb"${vSrc ? ` src="${vSrc}"` : ""}${vSlot?.hdId ? ` data-vhd="${esc(vSlot.hdId)}"` : ""} alt="">` : ""}${p.e} ${esc(p.k)}</button>` +
                `<button type="button" class="mn-status-btn" onclick="A.mntogstatus('${m.id}')" title="Toggle collected / manifested status">${isDone ? "🌸 Collected" : "✨ Manifesting"}</button>` +
                `<button type="button" class="q-ico" onclick="A.mnedit('${m.id}')" aria-label="Edit manifestation">${isEdit ? "✓" : "✎"}</button>` +
                `<button type="button" class="q-ico del" onclick="A.mndel('${m.id}')" aria-label="Delete manifestation">${dc === "mn:" + m.id ? "?" : "🗑"}</button>` +
                `</div>` +
                (isEdit
                  ? `<div class="mn-edit-grid">` +
                    `<label>Vision Board category<select onchange="A.mnset('${m.id}','cat',this.value)">${cats.map((pl) => `<option value="${esc(pl.k)}" ${normManifestCat(m.cat).toLowerCase() === pl.k.toLowerCase() ? "selected" : ""}>${pl.e} ${esc(pl.k)}</option>`).join("")}</select></label>` +
                    `<label>S · Select it<input value="${esc(m.desire || "")}" onchange="A.mnset('${m.id}','desire',this.value)" placeholder="Your desire"></label>` +
                    `<label>P · Project it<input value="${esc(m.feeling || "")}" onchange="A.mnset('${m.id}','feeling',this.value)" placeholder="How it feels happening now…"></label>` +
                    `<label>E · Expect it<input value="${esc(m.affirmation || "")}" onchange="A.mnset('${m.id}','affirmation',this.value)" placeholder="Belief / affirmation"></label>` +
                    `<label>C · Collect it (one bullet per line)<textarea rows="3" onchange="A.mnset('${m.id}','action',this.value)" placeholder="• Bullet 1&#10;• Bullet 2">${esc(stepsArr.length ? stepsArr.map((st) => st.text).join("\n") : m.action || "")}</textarea></label>` +
                    `<button type="button" class="g-btn sm pri" onclick="A.mnedit('${m.id}')">Done editing</button>` +
                    `</div>`
                  : `<div class="mn-spec-grid">` +
                    `<div class="mn-spec-step"><em>S</em><div><small>Select it</small><b>${esc(m.desire || "Untitled")}</b></div></div>` +
                    (m.feeling ? `<div class="mn-spec-step"><em>P</em><div><small>Project it</small><span>${esc(m.feeling)}</span></div></div>` : "") +
                    (m.affirmation ? `<div class="mn-spec-step"><em>E</em><div><small>Expect it</small><span>“${esc(m.affirmation)}”</span></div></div>` : "") +
                    `</div>`) +
                `<div class="mn-steps-box mn-collect-box">` +
                `<div class="mn-steps-head"><small><b>C · Collect it</b></small></div>` +
                (stepsArr.length
                  ? `<ul class="mn-bullet-list">${stepsArr
                      .map(
                        (st) =>
                          `<li class="mn-bullet-row"><span class="mn-bullet-text">${esc(st.text)}</span><span class="mn-step-acts"><button type="button" class="s" title="Send bullet to Tasks" onclick="A.mnsteptotask('${m.id}','${st.id}')">→ Task</button><button type="button" class="s" title="Send bullet to Habits" onclick="A.mnsteptohabit('${m.id}','${st.id}')">→ Habit</button><button type="button" class="s" onclick="A.mnstepdel('${m.id}','${st.id}')" aria-label="Delete bullet">${dc === "mns:" + st.id ? "?" : "✕"}</button></span></li>`,
                      )
                      .join("")}</ul>`
                  : `<small class="g-sub" style="display:block;margin:2px 0 4px">Add bullet points for how you will notice &amp; receive it.</small>`) +
                `<div class="row" style="gap:6px;margin-top:4px"><input id="mns_${m.id}" placeholder="Add bullet point…" onkeydown="if(event.key==='Enter')A.mnstepadd('${m.id}')"><button type="button" class="g-btn sm" onclick="A.mnstepadd('${m.id}')">＋ Add</button></div>` +
                `</div>` +
                `<div class="mn-dots">${w
                  .map(
                    (d, di) =>
                      `<a class="${mnMark(m, d) ? "on" : ""}" onclick="A.mntick('${d}','${m.id}')" aria-label="Tick ${d}">${"SMTWTFS"[di]} ${+d.slice(8)}</a>`,
                  )
                  .join("")}</div>` +
                `<div class="mn-foot"><span>🔥 ${mnStreak(m)}d · ${wkHits}/7 wk</span><span>${totalHits} day${totalHits === 1 ? "" : "s"} practiced</span></div>` +
                `</div>`
              );
            })
            .join("") ||
          `<div class="g-empty"><b>✨</b>${manifestFilter === "manifested" ? "No collected manifestations yet." : "Your manifesting space is clear. Tap <b>＋ Add (SPEC)</b> to create one!"}</div>`
        }</div>`;

        return (
          `<div class="q-top" style="border-color:#e9c9ff"><div class="q-top-row"><b style="font-family:inherit">🌟 Manifestation · SPEC</b><button type="button" class="g-btn sm" onclick="A.calTab('vision')">✨ Vision board</button></div><div class="g-sub" style="color:#f5eaff">Select · Project · Expect · Collect</div></div>` +
          `<div class="mn-summary">` +
          `<div class="mn-sum-box"><b>${activeList.length}</b><small>✨ Manifesting</small></div>` +
          `<div class="mn-sum-box"><b>${doneList.length}</b><small>🌸 Collected</small></div>` +
          `<div class="mn-sum-box"><b>${practicedToday}/${activeList.length || 0}</b><small>☀️ Today</small></div>` +
          `</div>` +
          subTabs +
          (manifestFormOpen ? specForm : catFilterChips + catMgrHtml + cardsHtml)
        );
      };
      const vJournalTracker = () => {
        const P = hbPeriod(jrnTrackRange, jrnTrackAnchor),
          today = td(),
          EN_MAP = { low: 1, okay: 2, good: 3, high: 4 },
          EN_LBL = ["", "Low", "Steady", "Good", "High"],
          MOOD_LBL = ["Very sad", "Sad", "Okay", "Happy", "Very happy"],
          jRead = (d, slot, key) => {
            const j = (S.jr || {})[d] || {};
            if (key === "mood") return j.mood != null ? +j.mood : null;
            if (key === "sleep") return j.sleep != null && j.sleep !== "" ? +j.sleep : null;
            let raw;
            if (slot === "pm") raw = (j.pm || {})[key];
            else {
              raw = (j.am || {})[key];
              if (raw == null || raw === "") raw = j[key];
            }
            if (raw == null || raw === "") return null;
            if (key === "energy") return EN_MAP[raw] || null;
            const n = +raw;
            return Number.isFinite(n) ? n : null;
          },
          bucketAvg = (dates, slot, key) => {
            const vals = dates
              .map((d) => jRead(d, slot, key))
              .filter((v) => v != null);
            if (!vals.length) return null;
            return vals.reduce((a, b) => a + b, 0) / vals.length;
          },
          jTrkZoneColor = (key, v) => {
            if (v == null) return "#a295ad";
            if (key === "energy" || key === "mood")
              return v >= 2.5 ? "#3ea46c" : v >= 1.5 ? "#e5b832" : "#e05a68";
            if (key === "sleep")
              return v >= 7 ? "#3ea46c" : v >= 6 ? "#e5b832" : "#e05a68";
            return v >= 7 ? "#e05a68" : v >= 3 ? "#e5b832" : "#3ea46c";
          },
          chartCard = ({ title, key, minV, maxV, ticks, single, barsMode, fmt, hint }) => {
            const W = 280,
              H = 104,
              padL = 26,
              padR = 8,
              padT = 10,
              padB = 20,
              iw = W - padL - padR,
              ih = H - padT - padB,
              xAt = (i) =>
                padL +
                (P.buckets.length > 1
                  ? (i / (P.buckets.length - 1)) * iw
                  : iw / 2),
              yAt = (val) =>
                padT + ih - ((val - minV) / Math.max(1, maxV - minV)) * ih;
            const amPts = P.buckets.map((b, i) => ({
                b,
                i,
                v: bucketAvg(b.dates, "am", key),
              })),
              pmPts = single
                ? []
                : P.buckets.map((b, i) => ({
                    b,
                    i,
                    v: bucketAvg(b.dates, "pm", key),
                  }));
            const avg = (pts) => {
              const valid = pts.filter((p) => p.v != null);
              return valid.length
                ? valid.reduce((a, p) => a + p.v, 0) / valid.length
                : null;
            };
            const amAvg = avg(amPts),
              pmAvg = avg(pmPts);
            const band = (v0, v1, col) => {
              const yTop = yAt(Math.min(maxV, v1)),
                yBot = yAt(Math.max(minV, v0));
              return `<rect x="${padL}" y="${yTop.toFixed(1)}" width="${iw}" height="${Math.max(0, yBot - yTop).toFixed(1)}" fill="${col}" opacity="0.09"/>`;
            };
            const bands =
              key === "energy"
                ? band(1, 1.5, "#e05a68") + band(1.5, 2.5, "#e5b832") + band(2.5, 4, "#3ea46c")
                : key === "mood"
                  ? band(0, 1.5, "#e05a68") + band(1.5, 2.5, "#e5b832") + band(2.5, 4, "#3ea46c")
                  : key === "sleep"
                    ? band(0, 6, "#e05a68") + band(6, 7, "#e5b832") + band(7, 12, "#3ea46c")
                    : band(0, 2.5, "#3ea46c") + band(2.5, 6.5, "#e5b832") + band(6.5, 10, "#e05a68");
            const grid = ticks
              .map(
                ([v, l]) =>
                  `<line x1="${padL}" y1="${yAt(v).toFixed(1)}" x2="${W - padR}" y2="${yAt(v).toFixed(1)}" class="hb-svg-grid"/><text x="${padL - 5}" y="${(yAt(v) + 3).toFixed(1)}" text-anchor="end" font-size="8" class="hb-svg-tick">${l}</text>`,
              )
              .join("");
            const step = P.range === "m" ? 5 : 1,
              xLbls = P.buckets
                .map((b, i) => {
                  if (
                    P.range === "m" &&
                    i !== 0 &&
                    i !== P.buckets.length - 1 &&
                    (i + 1) % step !== 0
                  )
                    return "";
                  const cur = b.dates.includes(today);
                  const lbl = P.range === "w" || P.range === "y" ? b.short.slice(0, 1) : b.short;
                  const colW = iw / P.buckets.length;
                  const cx = barsMode ? padL + i * colW + colW / 2 : xAt(i);
                  return `<text x="${cx.toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="8" font-weight="${cur ? "800" : "600"}" class="hb-svg-lbl${cur ? " is-cur" : ""}">${esc(lbl)}</text>`;
                })
                .join("");
            let seriesSvg = "";
            if (barsMode) {
              const colW = iw / P.buckets.length;
              const barW = Math.max(2.5, Math.min(18, colW * 0.6));
              seriesSvg = amPts
                .map((p) => {
                  const cx = padL + p.i * colW + colW / 2;
                  const x = cx - barW / 2;
                  const cur = p.b.dates.includes(today);
                  if (p.v == null) {
                    return `<rect x="${x.toFixed(1)}" y="${(yAt(minV) - 3).toFixed(1)}" width="${barW.toFixed(1)}" height="3" rx="1.5" fill="rgba(168,144,232,0.18)"/>`;
                  }
                  const zc = jTrkZoneColor(key, p.v);
                  const yTop = yAt(Math.min(maxV, p.v));
                  const bh = Math.max(3, yAt(minV) - yTop);
                  return `<rect x="${x.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(3, barW / 2).toFixed(1)}" fill="${zc}" opacity="${cur ? "1" : "0.86"}"><title>${esc(p.b.label)}: ${fmt ? fmt(p.v) : p.v.toFixed(1)}</title></rect>`;
                })
                .join("");
            } else {
              const poly = (pts, dashed, label) => {
                const valid = pts.filter((p) => p.v != null);
                if (!valid.length) return "";
                const path = valid
                  .map(
                    (p, idx) =>
                      `${idx === 0 ? "M" : "L"}${xAt(p.i).toFixed(1)},${yAt(p.v).toFixed(1)}`,
                  )
                  .join(" ");
                const dots = valid
                  .map((p) => {
                    const zc = jTrkZoneColor(key, p.v);
                    return `<circle cx="${xAt(p.i).toFixed(1)}" cy="${yAt(p.v).toFixed(1)}" r="${P.range === "m" ? 2.4 : 3.2}" fill="${dashed ? "#fff" : zc}" stroke="${zc}" stroke-width="1.8"><title>${esc(p.b.label)} · ${label}: ${fmt ? fmt(p.v) : p.v.toFixed(1)}</title></circle>`;
                  })
                  .join("");
                return `<path d="${path}" fill="none" stroke="${dashed ? "#7d63d8" : "#6c6391"}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"${dashed ? ' stroke-dasharray="4 3"' : ""}/>${dots}`;
              };
              seriesSvg = poly(amPts, false, single ? "Mood" : "Morning") + (single ? "" : poly(pmPts, true, "Night"));
            }
            const stat = single
              ? `${amAvg == null ? "—" : amAvg.toFixed(1) + (key === "sleep" ? "h" : "/4")}`
              : `☀️ ${amAvg == null ? "—" : amAvg.toFixed(1)} · 🌙 ${pmAvg == null ? "—" : pmAvg.toFixed(1)}`;
            return `<div class="q-card jt-mini jt-chart-card" style="--qc:#8f6fe0;display:block;cursor:default" title="${esc(hint || title)}"><div class="jt-mini-h"><b>${title}</b><small>${stat}</small></div><svg viewBox="0 0 ${W} ${H}" class="jt-svg">${bands}${grid}${xLbls}${seriesSvg}</svg></div>`;
          };

        const loggedDays = new Set();
        P.buckets.forEach((b) =>
          b.dates.forEach((d) => {
            if (
              jRead(d, "am", "energy") != null ||
              jRead(d, "pm", "energy") != null ||
              jRead(d, "am", "stress") != null ||
              jRead(d, "pm", "stress") != null ||
              jRead(d, "am", "pain") != null ||
              jRead(d, "pm", "pain") != null ||
              jRead(d, "am", "mood") != null ||
              jRead(d, "am", "sleep") != null
            )
              loggedDays.add(d);
          }),
        );

        return (
          `<div class="q-top" style="border-color:#ff9ec7"><div class="q-top-row"><b style="font-family:inherit">📓 Journal Tracker</b><button type="button" class="g-btn sm gold" onclick="A.open('book')">Open Journal</button></div><div class="g-sub" style="color:#ffe3ef">Morning vs Night check-ins across your week, month, or year.</div></div>` +
          `<div class="g-seg hb-subtabs"><button type="button" class="${jrnTrackRange === "w" ? "on" : ""}" onclick="A.jtrrange('w')">Week</button><button type="button" class="${jrnTrackRange === "m" ? "on" : ""}" onclick="A.jtrrange('m')">Month</button><button type="button" class="${jrnTrackRange === "y" ? "on" : ""}" onclick="A.jtrrange('y')">Year</button></div>` +
          `<div class="hb-nav"><button type="button" class="g-btn sm" onclick="A.jtrnav(-1)" aria-label="Previous period">◀</button><b>${esc(P.title)} · ${loggedDays.size} day${loggedDays.size === 1 ? "" : "s"} logged</b><button type="button" class="g-btn sm" onclick="A.jtrnav(1)" aria-label="Next period">▶</button></div>` +
          `<div class="jt-legend" style="margin-bottom:7px"><span><i style="background:#3ea46c"></i>Good</span><span><i style="background:#e5b832"></i>Mid</span><span><i style="background:#e05a68"></i>Alert</span><span><i style="background:#6c6391"></i>AM</span><span><i class="dash" style="border-color:#7d63d8"></i>PM</span></div>` +
          `<div class="jt-grid jt-grid-4 jt-tracker-grid">${chartCard({
            title: "⚡ Energy",
            key: "energy",
            minV: 1,
            maxV: 4,
            ticks: [
              [1, "Lo"],
              [2, "St"],
              [3, "Gd"],
              [4, "Hi"],
            ],
            fmt: (v) => EN_LBL[Math.round(v)] || v.toFixed(1),
            hint: "Energy: Low red, Steady yellow, Good/High green",
          })}${chartCard({
            title: "😰 Stress",
            key: "stress",
            minV: 0,
            maxV: 10,
            ticks: [
              [0, "0"],
              [3, "3"],
              [7, "7"],
              [10, "10"],
            ],
            hint: "Stress: <3 green, 3–6 yellow, 7+ red",
          })}${chartCard({
            title: "🩹 Pain",
            key: "pain",
            minV: 0,
            maxV: 10,
            ticks: [
              [0, "0"],
              [3, "3"],
              [7, "7"],
              [10, "10"],
            ],
            hint: "Pain: <3 green, 3–6 yellow, 7+ red",
          })}${chartCard({
            title: "🐈 Mood",
            key: "mood",
            minV: 0,
            maxV: 4,
            single: true,
            ticks: [
              [0, "0"],
              [2, "2"],
              [4, "4"],
            ],
            fmt: (v) => MOOD_LBL[Math.round(v)] || v.toFixed(1),
            hint: "Mood: 0–1 red, 2 yellow, 3–4 green",
          })}${chartCard({
            title: "🌙 Sleep",
            key: "sleep",
            minV: 0,
            maxV: 12,
            single: true,
            barsMode: true,
            ticks: [
              [0, "0h"],
              [6, "6h"],
              [9, "9h"],
              [12, "12h"],
            ],
            fmt: (v) => v.toFixed(1) + "h",
            hint: "Sleep: <6h red, 6–7h yellow, 7h+ green",
          })}</div>`
        );
      };
      const vHabitPage = () => {
        if (habitTab === "ifthen" || habitTab === "manifest") habitTab = "habits";
        const tabs = `<div class="g-seg"><button class="${habitTab === "habits" ? "on" : ""}" onclick="A.habtab('habits')">✍️ Habits</button><button class="${habitTab === "journal" ? "on" : ""}" onclick="A.habtab('journal')">📓 Journal Tracker</button></div>`;
        return tabs + (habitTab === "journal" ? vJournalTracker() : vHab());
      };
      // ---------- food
      const MT = ["Breakfast", "Lunch", "Dinner", "Snack", "Other"],
        MI = ["🥐", "🍱", "🍝", "🍪", "🫖"],
        mi = (x) => {
          const i = MT.indexOf(x.mt);
          return i < 0 ? 4 : i;
        };
      let fd = td(),
        fimg = "",
        openFoodId = null,
        foodEditing = false,
        feditImg;
      const wk = (d) => {
        const x = new Date(d + "T12:00:00"),
          s = +x - x.getDay() * 864e5;
        return [...Array(7)].map((_, i) => td(new Date(s + i * 864e5)));
      };
      const savefav = (x) => {
        if (S.favs.some((f) => f.n == x.n)) return;
        const { d: _d, tm: _t, mt: _m, ...r } = x;
        S.favs.push({ ...r, id: id() });
      };
      const vFood = () => {
        const G = {
            k: 2000,
            p: 100,
            c: 250,
            f: 65,
            s: 30,
            na: 2300,
            po: 3500,
            ch: 300,
            bw: 0,
            ht: 0,
            mgoal: "muscle",
            w: 8,
            ...(S.goals || {}),
          },
          L = S.food
            .filter((x) => x.d == fd)
            .sort((a, b) => ((a.tm || "") < (b.tm || "") ? -1 : 1)),
          sm = (k, Z = L) =>
            Math.round(Z.reduce((a, x) => a + (+x[k] || 0), 0)),
          mc = (l, k, c, u, isCap = false) => {
            const val = sm(k),
              gVal = Math.max(1, +G[k] || 1),
              over = isCap && val > gVal,
              barCol = over ? "#d95b6c" : c,
              pctW = Math.min(100, (val / gVal) * 100);
            return `<div class="mc${isCap ? " is-cap" : ""}${over ? " is-over" : ""}"><b style="color:${barCol}">${l}</b><div class=mv>${val}<small>${u}</small></div><div class=bar><i style="width:${pctW}%;background:${barCol}"></i></div><small>${isCap ? "max " : "/ "}${gVal}${u}</small></div>`;
          },
          [y, m] = fd.split("-").map(Number),
          f = new Date(y, m - 1, 1).getDay(),
          n = new Date(y, m, 0).getDate(),
          h = new Date().getHours(),
          gs = h < 10 ? 0 : h < 15 ? 1 : h < 21 ? 2 : 3,
          pVal = sm("p"),
          sVal = sm("s"),
          naVal = sm("na"),
          poVal = sm("po"),
          chVal = sm("ch"),
          pLeft = Math.max(0, Math.round((+G.p || 0) - pVal)),
          sOver = Math.round(sVal - (+G.s || 30)),
          poLeft = Math.max(0, Math.round((+G.po || 3500) - poVal)),
          naOver = Math.round(naVal - (+G.na || 2300)),
          chOver = Math.round(chVal - (+G.ch || 300)),
          muscleTips = [];
        muscleTips.push(
          pLeft > 0
            ? `Protein: <b>${pLeft}g left</b>`
            : `Protein: <b>✔ hit</b>`,
        );
        muscleTips.push(
          sOver > 0
            ? `<span class="mt-warn">Sugar: <b>+${sOver}g over</b></span>`
            : `Sugar: <b>${Math.max(0, Math.round((+G.s || 30) - sVal))}g left</b>`,
        );
        muscleTips.push(
          poLeft > 0
            ? `Potassium: <b>${poLeft}mg left</b>`
            : `Potassium: <b>✔ hit</b>`,
        );
        if (naOver > 0)
          muscleTips.push(`<span class="mt-warn">Sodium: <b>+${naOver}mg over</b></span>`);
        if (chOver > 0)
          muscleTips.push(`<span class="mt-warn">Cholesterol: <b>+${chOver}mg over</b></span>`);
        let g = "<i></i>".repeat(f);
        for (let d = 1; d <= n; d++) {
          const k = `${y}-${pad(m)}-${pad(d)}`,
            c = S.food
              .filter((x) => x.d == k)
              .reduce((a, x) => a + (+x.k || 0), 0);
          g += `<b class="${k == fd ? "on" : ""}" onclick="fd='${k}';R()">${d}<u>${c || ""}</u></b>`;
        }
        return (
          `<div class=row><button class=s onclick="A.fw(-7)">◀</button><b>${fd}</b><button class=s onclick="A.fw(7)">▶</button></div><div class=wk>${wk(
            fd,
          )
            .map(
              (d) =>
                `<a class="${d == fd ? "on" : ""}" onclick="fd='${d}';R()"><small>${new Date(d + "T12:00:00").toLocaleString("en", { weekday: "short" })}</small><b>${+d.slice(8)}</b></a>`,
            )
            .join("")}</div>
<div class=mgrid>${mc("Calories", "k", "#a8203a", "")}${mc("Carbs", "c", "#7b5ea7", "g")}${mc("Protein", "p", "#e8833a", "g")}${mc("Fats", "f", "#d9a93b", "g")}</div>
<div class="mgrid mgrid-sub">${mc("Sugar", "s", "#c95d82", "g", true)}${mc("Sodium", "na", "#5b7fa6", "mg", true)}${mc("Potassium", "po", "#4d9a6f", "mg")}${mc("Cholest.", "ch", "#9a7456", "mg", true)}</div>
<div class="fl-muscle-bar"><span>💪</span><div>${muscleTips.join(" · ")}</div></div>${(() => {
            const W = S.water[fd] || 0,
              gw = Math.max(1, G.w || 8),
              maxLines = Math.max(gw, W),
              fillRatio = Math.min(1, W / maxLines),
              fillH = Math.round(fillRatio * 106),
              fillY = 128 - fillH,
              uidG = "wg_" + fd.replace(/-/g, ""),
              lines = [...Array(maxLines)].map((_, idx) => {
                const n = idx + 1,
                  on = n <= W,
                  extra = n > gw;
                return `<button type="button" class="wl-measure-line ${on ? "on" : ""} ${extra ? "extra" : ""}" onclick="A.wset(${n})" aria-label="${n} glasses (${n * 250} ml)"><span class="wl-measure-dot"></span><span class="wl-measure-dash"></span><span>${n}${extra ? "+" : ""}</span></button>`;
              }).join("");
            return `<div class="mc wl-water-card" style="margin:6px 0">
              <div class="wl-water-top"><b style="color:#2b75a6">💧 Water Glass</b><span class="wl-water-nums"><b>${W}</b> / ${gw} glasses · <b>${W * 250}</b> ml</span></div>
              <div class="wl-water-stage">
                <button type="button" class="wl-glass-btn" onclick="A.waterAdd()" aria-label="Tap glass to add 1 glass of water (${W} drunk, ${W * 250} ml)">
                  <svg class="wl-glass-svg" viewBox="0 0 110 144" role="img" aria-hidden="true">
                    <defs>
                      <clipPath id="${uidG}_clip"><path d="M20 18 L90 18 L81 128 Q80 134 74 134 L36 134 Q30 134 29 128 Z"/></clipPath>
                      <linearGradient id="${uidG}_grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stop-color="#69c6f8" stop-opacity="0.88"/>
                        <stop offset="100%" stop-color="#2c84c2" stop-opacity="0.96"/>
                      </linearGradient>
                    </defs>
                    <path d="M20 18 L90 18 L81 128 Q80 134 74 134 L36 134 Q30 134 29 128 Z" fill="rgba(218,241,255,0.42)" stroke="rgba(120,186,226,0.75)" stroke-width="2.5"/>
                    <g clip-path="url(#${uidG}_clip)">
                      ${W > 0 ? `<g>
                        <rect class="wl-water-fill" x="14" y="${fillY}" width="82" height="${fillH + 14}" fill="url(#${uidG}_grad)"/>
                        <g class="wl-wave-group" style="transform-box:fill-box">
                          <path d="M0 ${fillY} Q 14 ${fillY - 5}, 28 ${fillY} T 56 ${fillY} T 84 ${fillY} T 112 ${fillY} T 140 ${fillY} T 168 ${fillY} L 168 ${fillY + 14} L 0 ${fillY + 14} Z" fill="#8ad8ff" opacity="0.72"/>
                        </g>
                        ${fillH > 26 ? `<circle class="wl-bubble" cx="42" cy="${Math.max(fillY + 18, 118)}" r="2.6" fill="#fff" opacity="0.65"/><circle class="wl-bubble b2" cx="64" cy="${Math.max(fillY + 22, 122)}" r="2" fill="#fff" opacity="0.55"/><circle class="wl-bubble b3" cx="54" cy="${Math.max(fillY + 14, 116)}" r="1.8" fill="#fff" opacity="0.6"/>` : ""}
                      </g>` : ""}
                      ${[...Array(maxLines)].map((_, idx) => {
                        const y = (128 - ((idx + 1) / maxLines) * 106).toFixed(1);
                        return `<line x1="25" y1="${y}" x2="36" y2="${y}" stroke="${idx < W ? "rgba(255,255,255,0.8)" : "rgba(92,158,200,0.4)"}" stroke-width="1.4" stroke-dasharray="2 2"/>`;
                      }).join("")}
                    </g>
                    <ellipse cx="55" cy="18" rx="35" ry="4.5" fill="rgba(255,255,255,0.45)" stroke="rgba(130,192,232,0.85)" stroke-width="1.8"/>
                    <path d="M31 28 L36 122" stroke="rgba(255,255,255,0.65)" stroke-width="3" stroke-linecap="round"/>
                  </svg>
                </button>
                <div class="wl-measure-col" aria-label="Water glass measure lines">${lines}</div>
              </div>
              <div class="wl-water-ctrl">
                <button type="button" class="g-btn sm" onclick="A.wset(${Math.max(0, W - 1)})" aria-label="Remove one glass">− 1</button>
                <button type="button" class="g-btn sm pri" onclick="A.waterAdd()" aria-label="Drink one glass">💧 ＋1 Glass (+250 ml)</button>
                ${W > 0 ? `<button type="button" class="g-btn sm" onclick="A.wset(0)" aria-label="Reset water">Reset</button>` : ""}
              </div>
            </div>`;
          })()}<details><summary>✎ Daily goals &amp; muscle targets</summary><div class="fl-auto-row"><label>Body wt (kg)<input id=gbw type=number min=0 step="0.5" placeholder="e.g. 65" value="${G.bw || ""}"></label><label>Height (cm)<input id=ght type=number min=0 step="0.5" placeholder="e.g. 170" value="${G.ht || ""}"></label><label class="fl-auto-goal">Goal<select id=ggoal><option value="muscle" ${(G.mgoal || "muscle") === "muscle" ? "selected" : ""}>Build muscle</option><option value="recomp" ${G.mgoal === "recomp" ? "selected" : ""}>Recomp</option><option value="cut" ${G.mgoal === "cut" ? "selected" : ""}>Cut (keep muscle)</option><option value="maintain" ${G.mgoal === "maintain" ? "selected" : ""}>Maintain</option></select></label><button type="button" class="g-btn sm pri fl-auto-btn" onclick="A.goalAuto()">Auto-set</button></div><div id="fl-goal-msg" class="fl-goal-msg" hidden></div><div class=row><label>Calories<input id=gk type=number value="${G.k}"></label><label>Protein g<input id=gp type=number value="${G.p}"></label></div><div class=row><label>Carbs g<input id=gc type=number value="${G.c}"></label><label>Fats g<input id=gf type=number value="${G.f}"></label></div><div class=row><label>Sugar max g<input id=gs type=number value="${G.s}"></label><label>Sodium max mg<input id=gna type=number value="${G.na}"></label></div><div class=row><label>Potassium mg<input id=gpo type=number value="${G.po}"></label><label>Cholesterol max mg<input id=gch type=number value="${G.ch}"></label></div><div class=row><label>Water (glasses)<input id=gw type=number value="${G.w || 8}"></label></div><button style="width:100%" onclick="A.goal()">Save goals</button></details>` +
          (MT.map((t, i) => {
            const M = L.filter((x) => mi(x) == i);
            return M.length
              ? `<div class=row><b>${MI[i]} ${t}</b><small>${sm("k", M)} kcal</small></div>` +
                  M.map((x) => {
                    const linked = x.moneyId
                        ? (S.money || []).find((m) => m.id === x.moneyId)
                        : null,
                      isOpen = openFoodId === x.id,
                      isEdit = isOpen && foodEditing,
                      pctOf = (val, goal) =>
                        goal > 0 ? Math.round(((+val || 0) / goal) * 100) : 0;
                    return `<div class="fl-item ${isOpen ? "is-open" : ""}">
                      <div class="meal fl-head" onclick="if(!event.target.closest('button,input,select,textarea'))A.fopen('${x.id}')">${x.img ? `<img src="${x.img}" alt="">` : `<span class=em>${MI[i]}</span>`}<span style="flex:1;min-width:0"><b>${esc(x.n)}</b><br><small>${x.tm || ""} · ${x.k} kcal · C${x.c} P${x.p} F${x.f}${+x.s ? ` · S${x.s}g` : ""}${+x.na ? ` · Na${x.na}mg` : ""}${+x.po ? ` · K${x.po}mg` : ""}${+x.ch ? ` · Ch${x.ch}mg` : ""}${linked ? ` · <button type="button" class="fl-exp-badge" onclick="A.mopenfood('${linked.id}')" title="Open in Safe box">💸 −${fmtM(linked.a)}</button>` : ""}</small>${x.note ? `<div class="fl-note-prev">${esc(x.note)}</div>` : ""}${linkingFoodId === x.id && !linked ? `<div class="row fl-link-row"><input id="flcost_${x.id}" type="number" min="0.01" step="any" placeholder="Cost" value="${x.cost || ""}"><select id="flcat_${x.id}">${ensureMoneyCategories().map((c) => `<option value="${esc(c.name)}" ${c.name === (x.costCat || "Food & Drink") ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select><button type="button" class="g-btn sm pri" onclick="A.flinkadd('${x.id}')">＋ Expense</button></div>` : ""}</span><button class=s onclick="A.fopen('${x.id}')" aria-label="${isOpen ? "Close" : "View"} ${esc(x.n)}" title="${isOpen ? "Close" : "View details"}">${isOpen ? "▾" : "👁"}</button><button class=s onclick="A.fedit('${x.id}')" aria-label="Edit ${esc(x.n)}" title="Edit entry">✎</button>${!linked ? `<button class=s onclick="A.flinktoggle('${x.id}')" aria-label="Link cost to Expense / Income" title="Add cost to Expense / Income">💸</button>` : ""}<button class=s onclick="A.fav('${x.id}')" aria-label="Save meal" title="Save to my meals">★</button><button class=s onclick="A.fdel('${x.id}')" aria-label="Delete">${dc === "f:" + x.id ? "?" : "✕"}</button></div>
                      ${
                        isEdit
                          ? `<div class="fl-panel fl-edit">
                              <div class="tq-field-grid">
                                <label class="fl" style="grid-column:1 / -1">Meal name<input id="fe_n" value="${esc(x.n)}"></label>
                                <label class="fl">Type<select id="fe_mt">${MT.map((mOpt) => `<option value="${esc(mOpt)}" ${x.mt === mOpt ? "selected" : ""}>${esc(mOpt)}</option>`).join("")}</select></label>
                                <label class="fl">Date<input id="fe_d" type="date" value="${esc(x.d || fd)}"></label>
                                <label class="fl">Time<input id="fe_tm" type="time" value="${esc(x.tm || "")}"></label>
                                <label class="fl">Calories (kcal)<input id="fe_k" type="number" min="0" value="${+x.k || 0}"></label>
                                <label class="fl">Carbs (g)<input id="fe_c" type="number" min="0" value="${+x.c || 0}"></label>
                                <label class="fl">Protein (g)<input id="fe_p" type="number" min="0" value="${+x.p || 0}"></label>
                                <label class="fl">Fats (g)<input id="fe_f" type="number" min="0" value="${+x.f || 0}"></label>
                                <label class="fl">Sugar (g)<input id="fe_s" type="number" min="0" step="any" value="${+x.s || 0}"></label>
                                <label class="fl">Sodium (mg)<input id="fe_na" type="number" min="0" value="${+x.na || 0}"></label>
                                <label class="fl">Potassium (mg)<input id="fe_po" type="number" min="0" value="${+x.po || 0}"></label>
                                <label class="fl">Cholesterol (mg)<input id="fe_ch" type="number" min="0" value="${+x.ch || 0}"></label>
                                <label class="fl">Cost (${linked ? "linked to Safe box" : "optional"})<input id="fe_cost" type="number" min="0" step="any" placeholder="0" value="${linked ? linked.a : x.cost || ""}"></label>
                                <label class="fl">Expense category<select id="fe_cat">${ensureMoneyCategories().map((c) => `<option value="${esc(c.name)}" ${c.name === (linked?.cat || x.costCat || "Food & Drink") ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
                              </div>
                              <label class="fl" style="margin-top:6px">Notes / ingredients<textarea id="fe_note" rows="2" placeholder="Portion size, ingredients, energy or digestion feel…">${esc(x.note || "")}</textarea></label>
                              <div class="fl-pic-row" id="fe_img_wrap">
                                ${x.img ? `<img src="${x.img}" alt="" class="fl-edit-thumb">` : ""}
                                <label class="g-btn sm" style="cursor:pointer">📷 ${x.img ? "Change photo" : "Add photo"}<input type="file" accept="image/*" hidden onchange="A.fepic(this)"></label>
                                ${x.img ? `<button type="button" class="g-btn sm" onclick="A.fepicclr()">Remove photo</button>` : ""}
                              </div>
                              <div class="row" style="justify-content:flex-end;gap:6px;margin-top:8px">
                                <button type="button" class="g-btn sm" onclick="A.fcancel()">Cancel</button>
                                <button type="button" class="g-btn sm pri" onclick="A.fsave('${x.id}')">Save changes</button>
                              </div>
                            </div>`
                          : isOpen
                            ? `<div class="fl-panel fl-view">
                                <div class="fl-view-top">
                                  ${x.img ? `<img src="${x.img}" alt="${esc(x.n)}" class="fl-view-img">` : ""}
                                  <div class="fl-view-meta">
                                    <b>${MI[i]} ${esc(x.n)}</b>
                                    <small>${esc(x.mt)} · ${esc(x.d || fd)}${x.tm ? ` at ${esc(x.tm)}` : ""}</small>
                                    ${linked ? `<div style="margin-top:4px"><button type="button" class="fl-exp-badge" onclick="A.mopenfood('${linked.id}')">💸 Linked expense: −${fmtM(linked.a)} (${esc(linked.cat)})</button></div>` : ""}
                                  </div>
                                </div>
                                <div class="fl-macro-grid">
                                  <div><small>Calories</small><b>${x.k || 0}</b><span>${pctOf(x.k, G.k)}% goal</span></div>
                                  <div><small>Carbs</small><b>${x.c || 0}g</b><span>${pctOf(x.c, G.c)}% goal</span></div>
                                  <div><small>Protein</small><b>${x.p || 0}g</b><span>${pctOf(x.p, G.p)}% goal</span></div>
                                  <div><small>Fats</small><b>${x.f || 0}g</b><span>${pctOf(x.f, G.f)}% goal</span></div>
                                  <div><small>Sugar</small><b>${x.s || 0}g</b><span>${pctOf(x.s, G.s)}% max</span></div>
                                  <div><small>Sodium</small><b>${x.na || 0}mg</b><span>${pctOf(x.na, G.na)}% max</span></div>
                                  <div><small>Potassium</small><b>${x.po || 0}mg</b><span>${pctOf(x.po, G.po)}% goal</span></div>
                                  <div><small>Cholest.</small><b>${x.ch || 0}mg</b><span>${pctOf(x.ch, G.ch)}% max</span></div>
                                </div>
                                ${x.note ? `<div class="fl-view-note">${esc(x.note)}</div>` : ""}
                                <div class="row" style="justify-content:flex-end;gap:6px;margin-top:6px">
                                  <button type="button" class="g-btn sm" onclick="A.fopen('${x.id}')">Close</button>
                                  <button type="button" class="g-btn sm" onclick="A.fav('${x.id}')">★ Save meal</button>
                                  <button type="button" class="g-btn sm pri" onclick="A.fedit('${x.id}')">✎ Edit</button>
                                </div>
                              </div>`
                            : ""
                      }
                    </div>`;
                  }).join("")
              : "";
          }).join("") || "<p>No meals logged for this day.</p>") +
          `<h4>Add meal</h4><div class=row><select id=fmt>${MT.map((t, i) => `<option ${i == gs ? "selected" : ""}>${t}</option>`).join("")}</select><input id=ftm type=time value="${new Date().toTimeString().slice(0, 5)}"></div><input id=fn placeholder="Meal name"><div class=row><input id=fk type=number min=0 placeholder="kcal"><input id=fc type=number min=0 placeholder="Carbs g"></div><div class=row><input id=fp type=number min=0 placeholder="Protein g"><input id=ff type=number min=0 placeholder="Fats g"></div><div class="fl-add-quad"><input id=fs type=number min=0 step="any" placeholder="Sugar g"><input id=fna type=number min=0 placeholder="Sodium mg"><input id=fpo type=number min=0 placeholder="Potassium mg"><input id=fch type=number min=0 placeholder="Cholesterol mg"></div><label class="fl fl-note-field">Notes (optional)<textarea id=fnote rows=2 placeholder="Ingredients, portion, energy or digestion feel…"></textarea></label><div class=row><input id=fcost type=number min=0 step="any" placeholder="Cost (optional → Expense)"><select id=fcat style="max-width:145px">${ensureMoneyCategories().map((c) => `<option value="${esc(c.name)}" ${c.name === "Food & Drink" ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div><label class=row style="justify-content:flex-start"><input type=checkbox id=fsv style="width:auto"> Save to my meals (meal prep)</label><button style="width:100%" onclick="A.fadd()">Add meal</button>` +
          (S.favs.length
            ? (() => {
                const fvQ = (window.__fvSearch || "").trim().toLowerCase();
                const fvEditId = window.__fvEditId || null;
                const filteredFavs = fvQ
                  ? S.favs.filter((x) =>
                      (x.n || "").toLowerCase().includes(fvQ),
                    )
                  : S.favs;
                return `<div class="fv-card">
                  <div class="fv-head"><b>★ Saved meals (${S.favs.length})</b><small>Tap ＋ to log on ${fd}</small></div>
                  ${S.favs.length > 4 ? `<input id="fv-q" class="fv-search" type="search" value="${esc(window.__fvSearch || "")}" placeholder="Search saved meals…" oninput="A.fvsearch(this.value)">` : ""}
                  <div class="fv-grid">${filteredFavs.length ? filteredFavs
                    .map((x) => {
                      const isEd = fvEditId === x.id;
                      if (isEd) {
                        return `<div class="fv-item is-edit">
                          <input id="fve_n" value="${esc(x.n)}" placeholder="Meal name">
                          <div class="fv-edit-nums">
                            <input id="fve_k" type="number" min="0" value="${+x.k || 0}" placeholder="kcal" title="Calories">
                            <input id="fve_c" type="number" min="0" value="${+x.c || 0}" placeholder="C" title="Carbs g">
                            <input id="fve_p" type="number" min="0" value="${+x.p || 0}" placeholder="P" title="Protein g">
                            <input id="fve_f" type="number" min="0" value="${+x.f || 0}" placeholder="F" title="Fats g">
                            <input id="fve_s" type="number" min="0" step="any" value="${+x.s || 0}" placeholder="S" title="Sugar g">
                            <input id="fve_na" type="number" min="0" value="${+x.na || 0}" placeholder="Na" title="Sodium mg">
                            <input id="fve_po" type="number" min="0" value="${+x.po || 0}" placeholder="K" title="Potassium mg">
                            <input id="fve_ch" type="number" min="0" value="${+x.ch || 0}" placeholder="Ch" title="Cholesterol mg">
                            <input id="fve_cost" type="number" min="0" step="any" value="${+x.cost || 0}" placeholder="฿" title="Cost">
                          </div>
                          <div class="row" style="justify-content:flex-end;gap:4px;margin:4px 0 0">
                            <button type="button" class="g-btn sm" onclick="A.fvedit(null)">Cancel</button>
                            <button type="button" class="g-btn sm pri" onclick="A.fvsave('${x.id}')">Save</button>
                          </div>
                        </div>`;
                      }
                      return `<div class="fv-item">
                        <button type="button" class="fv-use" onclick="A.fuse('${x.id}')" title="Add ${esc(x.n)} to ${fd}">
                          <b>${esc(x.n)}</b>
                          <small>${+x.k || 0} kcal${x.p || x.c || x.f ? ` · P${+x.p || 0} C${+x.c || 0} F${+x.f || 0}` : ""}${+x.s ? ` · S${+x.s}g` : ""}${+x.po ? ` · K${+x.po}mg` : ""}${+x.ch ? ` · Ch${+x.ch}mg` : ""}${x.cost ? ` · 💸${fmtM(x.cost)}` : ""}</small>
                        </button>
                        <div class="fv-acts">
                          <button type="button" class="s fv-add-btn" onclick="A.fuse('${x.id}')" title="Quick add">＋</button>
                          <button type="button" class="s" onclick="A.fvedit('${x.id}')" title="Edit saved meal" aria-label="Edit ${esc(x.n)}">✎</button>
                          <button type="button" class="s" onclick="A.fvdel('${x.id}')" title="Delete" aria-label="Remove">${dc === "fv:" + x.id ? "?" : "✕"}</button>
                        </div>
                      </div>`;
                    })
                    .join("") : `<small class="g-sub" style="padding:4px">No saved meals match "${esc(fvQ)}".</small>`}</div>
                </div>`;
              })()
            : "") +
          (() => {
            const fp = hbPeriod(foodGraphRange, foodGraphAnchor);
            const metrics = [
              {
                k: "k",
                label: "🔥 Calories",
                unit: "kcal",
                color: "#a8203a",
                goal: +G.k || 2000,
                hint: "Target 80–110% green · 60–80% / 110–125% yellow · <60% or >125% red",
                zone: (r) =>
                  r >= 0.8 && r <= 1.1
                    ? "#3ea46c"
                    : r >= 0.6 && r <= 1.25
                      ? "#e5b832"
                      : "#e05a68",
                bands: [
                  [0, 0.6, "#e05a68"],
                  [0.6, 0.8, "#e5b832"],
                  [0.8, 1.1, "#3ea46c"],
                  [1.1, 1.25, "#e5b832"],
                  [1.25, 9, "#e05a68"],
                ],
              },
              {
                k: "p",
                label: "🍗 Protein",
                unit: "g",
                color: "#e8833a",
                goal: +G.p || 100,
                hint: "≥85% green · 55–84% yellow · <55% red",
                zone: (r) =>
                  r >= 0.85 ? "#3ea46c" : r >= 0.55 ? "#e5b832" : "#e05a68",
                bands: [
                  [0, 0.55, "#e05a68"],
                  [0.55, 0.85, "#e5b832"],
                  [0.85, 9, "#3ea46c"],
                ],
              },
              {
                k: "c",
                label: "🍚 Carbs",
                unit: "g",
                color: "#7b5ea7",
                goal: +G.c || 220,
                hint: "Target 70–110% green · 45–70% / 110–130% yellow · <45% or >130% red",
                zone: (r) =>
                  r >= 0.7 && r <= 1.1
                    ? "#3ea46c"
                    : r >= 0.45 && r <= 1.3
                      ? "#e5b832"
                      : "#e05a68",
                bands: [
                  [0, 0.45, "#e05a68"],
                  [0.45, 0.7, "#e5b832"],
                  [0.7, 1.1, "#3ea46c"],
                  [1.1, 1.3, "#e5b832"],
                  [1.3, 9, "#e05a68"],
                ],
              },
              {
                k: "f",
                label: "🥑 Fats",
                unit: "g",
                color: "#d9a93b",
                goal: +G.f || 65,
                hint: "Target 65–110% green · 40–65% / 110–130% yellow · <40% or >130% red",
                zone: (r) =>
                  r >= 0.65 && r <= 1.1
                    ? "#3ea46c"
                    : r >= 0.4 && r <= 1.3
                      ? "#e5b832"
                      : "#e05a68",
                bands: [
                  [0, 0.4, "#e05a68"],
                  [0.4, 0.65, "#e5b832"],
                  [0.65, 1.1, "#3ea46c"],
                  [1.1, 1.3, "#e5b832"],
                  [1.3, 9, "#e05a68"],
                ],
              },
              {
                k: "s",
                label: "🍬 Sugar",
                unit: "g",
                color: "#c95d82",
                goal: +G.s || 30,
                hint: "≤100% cap green · 101–130% yellow · >130% red",
                zone: (r) =>
                  r <= 1 ? "#3ea46c" : r <= 1.3 ? "#e5b832" : "#e05a68",
                bands: [
                  [0, 1, "#3ea46c"],
                  [1, 1.3, "#e5b832"],
                  [1.3, 9, "#e05a68"],
                ],
              },
              {
                k: "na",
                label: "🧂 Sodium",
                unit: "mg",
                color: "#5b7fa6",
                goal: +G.na || 2300,
                hint: "≤100% cap green · 101–125% yellow · >125% red",
                zone: (r) =>
                  r <= 1 ? "#3ea46c" : r <= 1.25 ? "#e5b832" : "#e05a68",
                bands: [
                  [0, 1, "#3ea46c"],
                  [1, 1.25, "#e5b832"],
                  [1.25, 9, "#e05a68"],
                ],
              },
              {
                k: "po",
                label: "🍌 Potassium",
                unit: "mg",
                color: "#4d9a6f",
                goal: +G.po || 3500,
                hint: "≥80% green · 50–79% yellow · <50% red",
                zone: (r) =>
                  r >= 0.8 ? "#3ea46c" : r >= 0.5 ? "#e5b832" : "#e05a68",
                bands: [
                  [0, 0.5, "#e05a68"],
                  [0.5, 0.8, "#e5b832"],
                  [0.8, 9, "#3ea46c"],
                ],
              },
              {
                k: "ch",
                label: "🥚 Cholesterol",
                unit: "mg",
                color: "#9a7456",
                goal: +G.ch || 300,
                hint: "≤100% cap green · 101–125% yellow · >125% red",
                zone: (r) =>
                  r <= 1 ? "#3ea46c" : r <= 1.25 ? "#e5b832" : "#e05a68",
                bands: [
                  [0, 1, "#3ea46c"],
                  [1, 1.25, "#e5b832"],
                  [1.25, 9, "#e05a68"],
                ],
              },
            ];
            const foodByDate = new Map();
            (S.food || []).forEach((item) => {
              const dk = item.d || "";
              if (!dk) return;
              const cur = foodByDate.get(dk) || { k: 0, p: 0, c: 0, f: 0, s: 0, na: 0, po: 0, ch: 0 };
              cur.k += +item.k || 0;
              cur.p += +item.p || 0;
              cur.c += +item.c || 0;
              cur.f += +item.f || 0;
              cur.s += +item.s || 0;
              cur.na += +item.na || 0;
              cur.po += +item.po || 0;
              cur.ch += +item.ch || 0;
              foodByDate.set(dk, cur);
            });
            const todayStr = td();
            const fmtTick = (v) =>
              v >= 1000 ? (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + "k" : String(Math.round(v));
            const graphs = metrics
              .map((m) => {
                const pts = fp.buckets.map((b, bi) => {
                  const loggedDates = b.dates.filter((d) => foodByDate.has(d));
                  const sum = loggedDates.reduce((s, d) => s + (foodByDate.get(d)[m.k] || 0), 0);
                  const val = loggedDates.length
                    ? fp.range === "y"
                      ? sum / loggedDates.length
                      : sum
                    : 0;
                  return { b, bi, val: Math.round(val), has: loggedDates.length > 0, isCur: b.dates.includes(todayStr) };
                });
                const activePts = pts.filter((x) => x.has);
                const avg = activePts.length
                  ? Math.round(activePts.reduce((s, x) => s + x.val, 0) / activePts.length)
                  : 0;
                const maxV = Math.max(Math.round(m.goal * 1.25), ...pts.map((x) => x.val), 1);
                const W = 280,
                  H = 104,
                  padL = 26,
                  padR = 8,
                  padT = 10,
                  padB = 20,
                  iw = W - padL - padR,
                  ih = H - padT - padB,
                  colW = iw / pts.length,
                  barW = Math.max(2.5, Math.min(18, colW * 0.6)),
                  yAt = (v) => padT + ih - (Math.max(0, Math.min(maxV, v)) / maxV) * ih;
                const bandsSvg = m.bands
                  .map(([r0, r1, col]) => {
                    const v0 = Math.min(maxV, r0 * m.goal);
                    const v1 = Math.min(maxV, r1 * m.goal);
                    if (v1 <= v0) return "";
                    const yTop = yAt(v1),
                      yBot = yAt(v0);
                    return `<rect x="${padL}" y="${yTop.toFixed(1)}" width="${iw}" height="${Math.max(0, yBot - yTop).toFixed(1)}" fill="${col}" opacity="0.085"/>`;
                  })
                  .join("");
                const ticksSvg = [0, m.goal, maxV]
                  .map((v, ti) => {
                    const y = yAt(v).toFixed(1);
                    const isGoal = ti === 1;
                    return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" class="hb-svg-grid"${isGoal ? ' stroke-dasharray="3 3"' : ""}/><text x="${padL - 4}" y="${(+y + 3).toFixed(1)}" text-anchor="end" font-size="7.5" class="hb-svg-tick">${fmtTick(v)}</text>`;
                  })
                  .join("");
                const showEvery = fp.range === "m" ? 5 : 1;
                const barsSvg = pts
                  .map((x) => {
                    const cx = padL + x.bi * colW + colW / 2;
                    const bx = cx - barW / 2;
                    const zc = x.has ? m.zone(x.val / Math.max(1, m.goal)) : "rgba(168,144,232,0.18)";
                    const yTop = x.has ? yAt(x.val) : yAt(0) - 3;
                    const bh = Math.max(3, yAt(0) - yTop);
                    const showLbl = fp.range !== "m" || x.bi === 0 || x.bi === pts.length - 1 || (x.bi + 1) % showEvery === 0;
                    const lbl = fp.range === "w" || fp.range === "y" ? x.b.short.slice(0, 1) : x.b.short;
                    return `<rect x="${bx.toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(3, barW / 2).toFixed(1)}" fill="${zc}" opacity="${x.has ? (x.isCur ? "1" : "0.86") : "0.6"}"><title>${esc(x.b.label)}: ${x.val} / ${m.goal} ${m.unit}</title></rect>` +
                      (showLbl
                        ? `<text x="${cx.toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="8" font-weight="${x.isCur ? "800" : "600"}" class="hb-svg-lbl${x.isCur ? " is-cur" : ""}">${esc(lbl)}</text>`
                        : "");
                  })
                  .join("");
                const avgCol = avg > 0 ? m.zone(avg / Math.max(1, m.goal)) : "#7c6d84";
                return `<div class="fg-card jt-mini" style="--fc:${m.color}" title="${esc(m.hint)}">
                  <div class="jt-mini-h fg-card-head">
                    <b>${m.label}</b>
                    <small style="color:${avgCol}">${avg}/${m.goal}${m.unit === "kcal" ? "" : m.unit}</small>
                  </div>
                  <svg viewBox="0 0 ${W} ${H}" class="jt-svg" role="img" aria-label="${esc(m.label)} trend chart">${bandsSvg}${ticksSvg}${barsSvg}</svg>
                </div>`;
              })
              .join("");
            const summaryHtml = (() => {
              const totK = sm("k"),
                totP = sm("p"),
                totC = sm("c"),
                totF = sm("f"),
                totS = sm("s"),
                totNa = sm("na"),
                totPo = sm("po"),
                totCh = sm("ch");
              const makePieSvg = (slices, cTop, cBot) => {
                const total = slices.reduce((a, x) => a + Math.max(0, x.v), 0);
                if (total <= 0) {
                  return `<svg viewBox="0 0 120 120" class="fd-pie-svg" role="img" aria-label="Empty daily chart"><circle cx="60" cy="60" r="46" fill="none" stroke="rgba(168,144,232,0.22)" stroke-width="20"/><text x="60" y="58" text-anchor="middle" font-size="11" font-weight="700" class="fd-pie-c1">No data</text><text x="60" y="72" text-anchor="middle" font-size="8.5" class="fd-pie-c2">0 kcal</text></svg>`;
                }
                const R = 50,
                  ir = 28,
                  cx = 60,
                  cy = 60;
                const pt = (ang, rad) => [
                  cx + rad * Math.cos(ang),
                  cy + rad * Math.sin(ang),
                ];
                let a = -Math.PI / 2;
                const nonZero = slices.filter((x) => x.v > 0);
                const paths = nonZero
                  .map((s) => {
                    const frac = s.v / total;
                    if (nonZero.length === 1 || frac >= 0.9999) {
                      return `<circle cx="${cx}" cy="${cy}" r="${(R + ir) / 2}" fill="none" stroke="${s.color}" stroke-width="${R - ir}"><title>${esc(s.label)}: ${Math.round(s.v)} (${Math.round(frac * 100)}%)</title></circle>`;
                    }
                    const a2 = a + frac * Math.PI * 2;
                    const [x1, y1] = pt(a, R),
                      [x2, y2] = pt(a2, R),
                      [x3, y3] = pt(a2, ir),
                      [x4, y4] = pt(a, ir);
                    const large = frac > 0.5 ? 1 : 0;
                    const d = `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${ir} ${ir} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
                    a = a2;
                    return `<path d="${d}" fill="${s.color}" stroke="var(--fd-sep, #fff)" stroke-width="1.6"><title>${esc(s.label)}: ${Math.round(s.v)} kcal (${Math.round(frac * 100)}%)</title></path>`;
                  })
                  .join("");
                return `<svg viewBox="0 0 120 120" class="fd-pie-svg" role="img" aria-label="Daily food breakdown pie chart">${paths}<text x="60" y="58" text-anchor="middle" font-size="13" font-weight="800" class="fd-pie-c1">${esc(cTop)}</text><text x="60" y="71" text-anchor="middle" font-size="8.5" font-weight="600" class="fd-pie-c2">${esc(cBot)}</text></svg>`;
              };

              const MEAL_PAL = ["#e99573", "#a992dc", "#e8c468", "#77b897", "#e38fae", "#7aa6cc", "#b7a292"];
              let pieSlices = [],
                pieCenterTop = `${totK}`,
                pieCenterBot = "kcal";
              if (foodPieMode === "meals") {
                const sorted = [...L]
                  .map((x) => ({
                    label: x.n || x.mt || "Meal",
                    v: (+x.k || 0) || ((+x.p || 0) * 4 + (+x.c || 0) * 4 + (+x.f || 0) * 9),
                  }))
                  .filter((x) => x.v > 0)
                  .sort((a, b) => b.v - a.v);
                const top = sorted.slice(0, 6);
                const restSum = sorted.slice(6).reduce((a, x) => a + x.v, 0);
                if (restSum > 0) top.push({ label: "Other", v: restSum });
                pieSlices = top.map((item, idx) => ({
                  ...item,
                  color: MEAL_PAL[idx % MEAL_PAL.length],
                }));
                pieCenterTop = `${L.length}`;
                pieCenterBot = L.length === 1 ? "meal" : "meals";
              } else {
                pieSlices = [
                  { label: "Protein", v: totP * 4, g: totP, color: "#ee9d68" },
                  { label: "Carbs", v: totC * 4, g: totC, color: "#a992dc" },
                  { label: "Fats", v: totF * 9, g: totF, color: "#e8c96e" },
                ];
                pieCenterTop = `${totK}`;
                pieCenterBot = "kcal";
              }
              const pieTotal = pieSlices.reduce((a, x) => a + Math.max(0, x.v), 0);
              const pieLegend = pieSlices.length && pieTotal > 0
                ? pieSlices
                    .map((s) => {
                      const pct = Math.round((Math.max(0, s.v) / pieTotal) * 100);
                      const detail =
                        foodPieMode === "macros" && s.g != null
                          ? `${s.g}g`
                          : `${Math.round(s.v)} kcal`;
                      return `<div class="fd-pie-leg-row"><i style="background:${s.color}"></i><span class="nm">${esc(s.label)}</span><small>${detail}</small><b>${pct}%</b></div>`;
                    })
                    .join("")
                : `<div class="fd-pie-empty">Log meals on ${esc(fd)} to see your daily breakdown.</div>`;

              const BAD = "#dc6472",
                MID = "#dfaf37",
                OK = "#4aa876";
              const lines = [
                {
                  label: "🔥 Calories",
                  val: totK,
                  goal: +G.k || 2000,
                  unit: "kcal",
                  scale: 1.5,
                  segs: [
                    [0.6, BAD, "Low"],
                    [0.8, MID, ""],
                    [1.1, OK, "Balanced"],
                    [1.25, MID, ""],
                    [1.5, BAD, "Over"],
                  ],
                  status: (r) =>
                    r === 0
                      ? ["Low", BAD, false]
                      : r < 0.6
                        ? ["Too low", BAD, false]
                        : r < 0.8
                          ? ["Under", MID, false]
                          : r <= 1.1
                            ? ["Good", OK, true]
                            : r <= 1.25
                              ? ["A bit high", MID, false]
                              : ["Over", BAD, false],
                },
                {
                  label: "🍗 Protein",
                  val: totP,
                  goal: +G.p || 100,
                  unit: "g",
                  scale: 1.6,
                  segs: [
                    [0.55, BAD, "Low"],
                    [0.85, MID, ""],
                    [1.3, OK, "Good"],
                    [1.6, MID, "High"],
                  ],
                  status: (r) =>
                    r < 0.55
                      ? ["Low", BAD, false]
                      : r < 0.85
                        ? ["Building", MID, false]
                        : r <= 1.3
                          ? ["Good", OK, true]
                          : ["High", MID, false],
                },
                {
                  label: "🍚 Carbs",
                  val: totC,
                  goal: +G.c || 250,
                  unit: "g",
                  scale: 1.5,
                  segs: [
                    [0.45, BAD, "Low"],
                    [0.7, MID, ""],
                    [1.1, OK, "Balanced"],
                    [1.3, MID, ""],
                    [1.5, BAD, "Over"],
                  ],
                  status: (r) =>
                    r < 0.45
                      ? ["Low", BAD, false]
                      : r < 0.7
                        ? ["Light", MID, false]
                        : r <= 1.1
                          ? ["Balanced", OK, true]
                          : r <= 1.3
                            ? ["A bit high", MID, false]
                            : ["Over", BAD, false],
                },
                {
                  label: "🥑 Fats",
                  val: totF,
                  goal: +G.f || 65,
                  unit: "g",
                  scale: 1.5,
                  segs: [
                    [0.4, BAD, "Low"],
                    [0.65, MID, ""],
                    [1.1, OK, "Balanced"],
                    [1.3, MID, ""],
                    [1.5, BAD, "Over"],
                  ],
                  status: (r) =>
                    r < 0.4
                      ? ["Low", BAD, false]
                      : r < 0.65
                        ? ["Light", MID, false]
                        : r <= 1.1
                          ? ["Balanced", OK, true]
                          : r <= 1.3
                            ? ["A bit high", MID, false]
                            : ["Over", BAD, false],
                },
                {
                  label: "🍬 Sugar",
                  val: totS,
                  goal: +G.s || 30,
                  unit: "g",
                  isCap: true,
                  scale: 1.6,
                  segs: [
                    [0.7, OK, "Good"],
                    [1.0, MID, ""],
                    [1.3, "#e38c4e", ""],
                    [1.6, BAD, "High"],
                  ],
                  status: (r) =>
                    r <= 0.7
                      ? ["Good", OK, true]
                      : r <= 1.0
                        ? ["Balanced", OK, true]
                        : r <= 1.3
                          ? ["A bit high", MID, false]
                          : ["Bad · High", BAD, false],
                },
                {
                  label: "🧂 Sodium",
                  val: totNa,
                  goal: +G.na || 2300,
                  unit: "mg",
                  isCap: true,
                  scale: 1.6,
                  segs: [
                    [0.75, OK, "Good"],
                    [1.0, MID, ""],
                    [1.25, "#e38c4e", ""],
                    [1.6, BAD, "High"],
                  ],
                  status: (r) =>
                    r <= 0.75
                      ? ["Good", OK, true]
                      : r <= 1.0
                        ? ["Balanced", OK, true]
                        : r <= 1.25
                          ? ["A bit high", MID, false]
                          : ["Bad · High", BAD, false],
                },
                {
                  label: "🍌 Potassium",
                  val: totPo,
                  goal: +G.po || 3500,
                  unit: "mg",
                  scale: 1.5,
                  segs: [
                    [0.5, BAD, "Low"],
                    [0.8, MID, ""],
                    [1.3, OK, "Good"],
                    [1.5, MID, "High"],
                  ],
                  status: (r) =>
                    r < 0.5
                      ? ["Low", BAD, false]
                      : r < 0.8
                        ? ["Fair", MID, false]
                        : r <= 1.3
                          ? ["Good", OK, true]
                          : ["High", MID, false],
                },
                {
                  label: "🥚 Cholesterol",
                  val: totCh,
                  goal: +G.ch || 300,
                  unit: "mg",
                  isCap: true,
                  scale: 1.6,
                  segs: [
                    [0.75, OK, "Good"],
                    [1.0, MID, ""],
                    [1.25, "#e38c4e", ""],
                    [1.6, BAD, "High"],
                  ],
                  status: (r) =>
                    r <= 0.75
                      ? ["Good", OK, true]
                      : r <= 1.0
                        ? ["Balanced", OK, true]
                        : r <= 1.25
                          ? ["A bit high", MID, false]
                          : ["Bad · High", BAD, false],
                },
              ];
              let goodCnt = 0;
              const needMore = [],
                overList = [],
                keepList = [];
              const fmtUnit = (n, unit) =>
                unit === "kcal" ? `${Math.round(n)} kcal` : `${Math.round(n)}${unit}`;
              const LINE_KEYS = ["k", "p", "c", "f", "s", "na", "po", "ch"];
              const lineRows = lines
                .map((m, idx) => {
                  const mKey = LINE_KEYS[idx] || "k";
                  const r = m.val / Math.max(1, m.goal);
                  const [stTxt, stCol, isOk] = m.status(r);
                  if (isOk) {
                    goodCnt++;
                    keepList.push({
                      label: m.label,
                      note: m.isCap
                        ? `${fmtUnit(m.val, m.unit)} / max ${fmtUnit(m.goal, m.unit)}`
                        : `${fmtUnit(m.val, m.unit)} (${Math.round(r * 100)}%)`,
                    });
                  } else if (m.isCap || r > 1) {
                    const overAmt = Math.max(1, Math.round(m.val - m.goal));
                    overList.push({
                      label: m.label,
                      note: `+${fmtUnit(overAmt, m.unit)} over`,
                      severe: stCol === BAD,
                    });
                  } else {
                    const leftAmt = Math.max(1, Math.round(m.goal - m.val));
                    needMore.push({
                      label: m.label,
                      note: `+${fmtUnit(leftAmt, m.unit)} more`,
                    });
                  }
                  const pctPos = Math.max(0, Math.min(100, (r / m.scale) * 100));
                  let prev = 0;
                  const segsHtml = m.segs
                    .map(([end, col]) => {
                      const w = ((end - prev) / m.scale) * 100;
                      prev = end;
                      return `<span class="fd-seg" style="width:${w.toFixed(2)}%;background:${col}"></span>`;
                    })
                    .join("");
                  const endL = m.segs[0][2] || "Low";
                  const endR = m.segs[m.segs.length - 1][2] || "High";
                  const midSeg = m.segs.find((s) => s[2] === "Balanced" || s[2] === "Good");
                  const midLbl = midSeg && midSeg[2] !== endL && midSeg[2] !== endR ? midSeg[2] : "";
                  return `<div class="fd-line-row" role="button" tabindex="0" onclick="A.finfo('${mKey}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();A.finfo('${mKey}')}" aria-label="${esc(m.label)}: tap to see food sources">
                    <div class="fd-line-top">
                      <b>${m.label}<i class="fd-info-dot" aria-hidden="true">ⓘ</i></b>
                      <small>${m.val} / ${m.isCap ? "max " : ""}${m.goal}${m.unit === "kcal" ? "" : m.unit}</small>
                      <span class="fd-st-badge" style="color:${stCol};background:${stCol}1a;border-color:${stCol}55">${stTxt}</span>
                    </div>
                    <div class="fd-track">
                      <div class="fd-track-segs">${segsHtml}</div>
                      <i class="fd-marker" style="left:${pctPos.toFixed(1)}%;border-color:${stCol}" title="${esc(m.label)}: ${Math.round(r * 100)}% of ${m.isCap ? "limit" : "goal"}"></i>
                    </div>
                    <div class="fd-track-lbls"><span>${endL}</span><span>${midLbl}</span><span>${endR}</span></div>
                  </div>`;
                })
                .join("");

              const verdict = !L.length
                ? { txt: "No meals logged yet", col: "#8a7b90" }
                : goodCnt >= 6
                  ? { txt: `${goodCnt}/8 Good · Great day`, col: OK }
                  : goodCnt >= 4
                    ? { txt: `${goodCnt}/8 Balanced · Keep tuning`, col: MID }
                    : { txt: `${goodCnt}/8 On track · Needs adjust`, col: BAD };

              const renderInsList = (items, emptyTxt) =>
                items.length
                  ? items
                      .map(
                        (it) =>
                          `<div class="fd-ins-item"><span>${it.label}</span><b>${it.note}</b></div>`,
                      )
                      .join("")
                  : `<div class="fd-ins-empty">${emptyTxt}</div>`;

              const insightsHtml = L.length
                ? `<div class="fd-insights">
                    <div class="fd-ins-card is-need">
                      <div class="fd-ins-h"><span>📈 Still needed</span><small>${needMore.length}</small></div>
                      ${renderInsList(needMore, "Nothing short — targets covered")}
                    </div>
                    <div class="fd-ins-card is-over">
                      <div class="fd-ins-h"><span>⚠️ Overload · watch next</span><small>${overList.length}</small></div>
                      ${renderInsList(overList, "No overload today")}
                    </div>
                    <div class="fd-ins-card is-keep">
                      <div class="fd-ins-h"><span>✅ Good to keep</span><small>${keepList.length}</small></div>
                      ${renderInsList(keepList, "Nothing in target zone yet")}
                    </div>
                  </div>`
                : "";

              return `<div class="fd-sum-wrap fd-sum-top">
                <div class="fd-sum-head">
                  <div>
                    <b>🥗 Daily Summary</b>
                    <small>${esc(fd)} (daily only)</small>
                  </div>
                  <div class="hb-seg-mini">
                    <button type="button" class="${foodPieMode === "macros" ? "on" : ""}" onclick="A.fpie('macros')">Macros</button>
                    <button type="button" class="${foodPieMode === "meals" ? "on" : ""}" onclick="A.fpie('meals')">Meals</button>
                  </div>
                </div>
                <div class="fd-sum-pie">
                  <div class="fd-pie-box">${makePieSvg(pieSlices, pieCenterTop, pieCenterBot)}</div>
                  <div class="fd-pie-leg">${pieLegend}</div>
                </div>
                <div class="fd-verdict-row">
                  <span>Balance Check</span>
                  <b style="color:${verdict.col};background:${verdict.col}1a;border-color:${verdict.col}55">${verdict.txt}</b>
                </div>
                ${L.length ? `<div class="fd-lines">${lineRows}</div>${insightsHtml}` : `<div class="fd-pie-empty" style="text-align:center;padding:8px 0">Add a meal for ${esc(fd)} to see where each nutrient sits on the line.</div>`}
              </div>`;
            })();
            return `${summaryHtml}<div class="fg-wrap">
              <div class="fg-head">
                <b>📊 Nutrition Trends</b>
                <div class="hb-seg-mini">
                  <button type="button" class="${foodGraphRange === "w" ? "on" : ""}" onclick="A.fgRange('w')">Weekly</button>
                  <button type="button" class="${foodGraphRange === "m" ? "on" : ""}" onclick="A.fgRange('m')">Monthly</button>
                  <button type="button" class="${foodGraphRange === "y" ? "on" : ""}" onclick="A.fgRange('y')">Yearly</button>
                </div>
              </div>
              <div class="fg-nav">
                <button type="button" class="hb-nav-btn" onclick="A.fgNav(-1)" aria-label="Previous period">◀</button>
                <b>${esc(fp.title)}</b>
                <button type="button" class="hb-nav-btn" onclick="A.fgNav(1)" aria-label="Next period">▶</button>
              </div>
              <div class="jt-legend" style="margin:0 0 6px"><span><i style="background:#3ea46c"></i>On goal / In cap</span><span><i style="background:#e5b832"></i>Near</span><span><i style="background:#e05a68"></i>Low / Over</span><span><i class="dash" style="border-color:#7c6d84"></i>Goal</span></div>
              <div class="fg-grid">${graphs}</div>
            </div>`;
          })()
        );
      };
      // ---------- books
      const TPL = {
        m: [
          [
            "🌅 Morning",
            [
              ["int", "Today's intention"],
              ["aff", "Affirmation of the day"],
              ["gra", "One thing I'm grateful for"],
              ["goal", "My top goal for today"],
            ],
          ],
          [
            "✨ Manifestation & mindset",
            [
              ["man", "What I'm manifesting"],
              ["act", "Aligned action I'll take today"],
              ["lim", "Limiting belief I release"],
              ["emp", "Chosen empowered thought"],
            ],
          ],
          [
            "🌙 Evening reflection",
            [
              ["well", "What went well today"],
              ["les", "A lesson I learned"],
              ["win", "One win I'm celebrating"],
            ],
          ],
        ],
        j: [
          ["", [["title", "Title"]]],
          ["🐈 Mood", []],
          ["🌤 Weather", [["temp", "Temperature (°C)"]]],
          ["Things I'm grateful for", [["gra", ""]]],
          ["My goals & intentions", [["goal", ""]]],
          ["Space for creativity & thoughts", [["free", ""]]],
          ["Reflections", [["ref", ""]]],
          ["What I accomplished today", [["acc", ""]]],
        ],
      };
      const MN = ["Very sad", "Sad", "Okay", "Happy", "Very happy"],
        MP = [
          "M13 38q7-5 14 0",
          "M13 37q7-3 14 0",
          "M14 36h12",
          "M13 34q7 6 14 0",
          "M11 33q9 11 18 0",
        ];
      const cat = (m) =>
        `<svg viewBox="0 0 40 52" width="46" height="60" role="img" aria-label="${MN[m]}"><rect x="1.5" y="1.5" width="37" height="49" rx="6" fill="#fff" stroke="#a8203a" stroke-width="2"/><use href="#h" transform="translate(8 8) scale(.5)" fill="#a8203a"/><path d="M8 22l2-11 8 7zM32 22l-2-11-8 7z" fill="#c77dba"/><ellipse cx="20" cy="29" rx="13" ry="11" fill="#c77dba"/><path d="M16 19v3M20 18v3M24 19v3" stroke="#8a4a9a" stroke-width="1.5"/><circle cx="14.5" cy="27" r="3" fill="#f3ec7a"/><circle cx="25.5" cy="27" r="3" fill="#f3ec7a"/><path d="M14.5 25v4M25.5 25v4" stroke="#2b1a22" stroke-width="1.5"/><path d="${MP[m]}" fill="${m > 2 ? "#fff" : "none"}" stroke="#2b1a22" stroke-width="1.5" stroke-linecap="round"/></svg>`;
      let bk,
        pg = 0,
        fl = 0,
        lst = 0;
      const pgs = () => S.books[bk],
        srt = () => {
          const B = pgs(),
            c = B[pg];
          B.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
          pg = Math.max(0, B.indexOf(c));
        };
      const fld = (k, l, p, one) =>
        (l ? `<label class=fl>${l}</label>` : "") +
        (one
          ? `<input value="${esc(p.f[k])}" oninput="A.bf('${k}',this.value)">`
          : `<textarea rows=3 oninput="A.bf('${k}',this.value)">${esc(p.f[k])}</textarea>`);
      const vBook = () => {
        const B = pgs();
        if (!B.length) B.push({ d: td(), f: {} });
        pg = Math.min(Math.max(pg, 0), B.length - 1);
        const p = B[pg];
        p.f = p.f || {};
        if (lst)
          return (
            `<div class=row><button class=s onclick="lst=0;R()">← Back to page</button><b>${B.length} pages</b></div>` +
            [...B]
              .reverse()
              .map((q) => {
                const i = B.indexOf(q),
                  f = q.f || {};
                return `<div class=card onclick="A.bgo(${i})" style="cursor:pointer"><div class=row><b>${q.d}</b>${f.wx != null ? WX[f.wx].split(" ")[0] : ""}${f.mood != null ? cat(f.mood) : ""}</div><small>${esc((f.title || f.int || f.free || f.man || "").slice(0, 70))}</small></div>`;
              })
              .join("")
          );
        const c = fl;
        fl = 0;
        return (
          `<div class=row><b>${bk == "j" ? "Daily Journal" : "Manifest Journal"}</b><button class=s onclick="lst=1;R()">☰ All pages</button></div><div class=book><div class="page ${c ? "f" + c : ""}"><label class=fl>Date</label><input type=date value="${p.d}" onchange="A.bdate(this.value)">` +
          TPL[bk]
            .map(
              ([t, F]) =>
                (t ? `<h4>${t}</h4>` : "") +
                (t == "🌤 Weather"
                  ? `<div class=chips>${WX.map((w, i) => `<button class="s ${p.f.wx === i ? "on" : ""}" onclick="A.bwx(${i})">${w}</button>`).join("")}</div>`
                  : "") +
                (t == "🐈 Mood"
                  ? `<div class=cats>${[0, 1, 2, 3, 4].map((m) => `<button class="cat ${p.f.mood === m ? "on" : ""}" onclick="A.bmood(${m})" aria-label="${MN[m]}">${cat(m)}</button>`).join("")}</div><div class=row><small>very sad</small><small>very happy</small></div>`
                  : "") +
                F.map(([k, l]) =>
                  fld(k, l, p, k == "title" || k == "temp"),
                ).join(""),
            )
            .join("") +
          (bk == "m"
            ? `<h4>How I felt today (1–10)</h4><div class=chips>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button class="s ${p.f.rate === n ? "on" : ""}" onclick="A.brate(${n})">${n}</button>`).join("")}</div>`
            : "") +
          `</div></div><div class=row><button onclick="A.bp(-1)">◀</button><small>page ${pg + 1} of ${B.length}</small><button onclick="A.bp(2)">+ New page</button><button onclick="A.bp(1)">▶</button></div>`
        );
      };
      // ---------- money & bills
      const CT = [
          "Bills",
          "Subscriptions",
          "Entertainment",
          "Food & Drink",
          "Groceries",
          "Health",
          "Shopping",
          "Transport",
          "Travel",
          "Gifts",
          "Income",
          "Other",
        ],
        MS = [...Array(12)].map((_, i) =>
          new Date(2000, i, 1).toLocaleString("en", { month: "short" }),
        ),
        fmtM = (n) => {
          const val = Math.round((+n || 0) * 100) / 100;
          return val.toLocaleString("en", { maximumFractionDigits: 2 });
        },
        ordDay = (n) => {
          const num = Math.max(1, Math.min(31, +n || 1)),
            s = ["th", "st", "nd", "rd"],
            v = num % 100;
          return num + (s[(v - 20) % 10] || s[v] || s[0]);
        },
        ensureMoneyCategories = () => {
          if (!Array.isArray(S.moneyCategories) || !S.moneyCategories.length)
            S.moneyCategories = D.moneyCategories.map((c) => ({ ...c }));
          else if (S.moneyCategories === D.moneyCategories)
            S.moneyCategories = S.moneyCategories.map((c) => ({ ...c }));
          S.moneyCategories = S.moneyCategories
            .filter((c) => c && String(c.name || "").trim())
            .map((c) => ({ id: c.id || id(), name: String(c.name).trim() }));
          if (!S.moneyCategories.length)
            S.moneyCategories = D.moneyCategories.map((c) => ({ ...c }));
          const known = new Set(
            S.moneyCategories.map((c) => c.name.toLowerCase()),
          );
          (S.money || []).forEach((x) => {
            const name = String(x.cat || "Other").trim() || "Other";
            if (!known.has(name.toLowerCase())) {
              known.add(name.toLowerCase());
              S.moneyCategories.push({ id: id(), name });
            }
          });
          (S.bills || []).forEach((b) => {
            const name = String(b.category || "Bills").trim() || "Bills";
            if (!known.has(name.toLowerCase())) {
              known.add(name.toLowerCase());
              S.moneyCategories.push({ id: id(), name });
            }
          });
          return S.moneyCategories;
        },
        ct = (x) => {
          const cats = ensureMoneyCategories(),
            raw = String(x?.cat || "").trim().toLowerCase(),
            hit = cats.find((c) => c.name.toLowerCase() === raw);
          return hit ? hit.name : cats[0]?.name || "Other";
        },
        ensureBills = () => {
          if (!Array.isArray(S.bills)) S.bills = [];
          else if (S.bills === D.bills) S.bills = [];
          S.bills.forEach((b) => {
            b.id = b.id || id();
            b.kind = b.kind === "debt" ? "debt" : "bill";
            b.name = String(b.name || "Bill").trim() || "Bill";
            b.amount = Math.max(0, +b.amount || 0);
            b.total = Math.max(0, +b.total || 0);
            if (b.remaining == null) b.remaining = b.kind === "debt" ? b.total : 0;
            b.remaining = Math.max(0, +b.remaining || 0);
            b.paidTotal = Math.max(0, +b.paidTotal || 0);
            b.dueDate = String(b.dueDate || "");
            const badMonth = b.dueDate.match(/^(\d{4})-13-(\d{2})$/);
            if (badMonth) b.dueDate = `${+badMonth[1] + 1}-01-${badMonth[2]}`;
            b.repeatType = ["none", "monthday", "days"].includes(b.repeatType)
              ? b.repeatType
              : "none";
            b.repeatVal = Math.max(
              1,
              Math.min(b.repeatType === "monthday" ? 31 : 3650, +b.repeatVal || 1),
            );
            b.category = b.category || "Bills";
            b.logToMoney = b.logToMoney !== false;
            b.note = String(b.note || "");
            b.settled = !!b.settled;
            b.settledDate = b.settledDate || "";
            b.history = Array.isArray(b.history) ? b.history.slice(-20) : [];
          });
          return S.bills;
        },
        ensureWishWage = () => {
          if (!S.wishWage || typeof S.wishWage !== "object")
            S.wishWage = { daily: 300, food: 150, transport: 60 };
          S.wishWage.daily = Math.max(1, +S.wishWage.daily || 300);
          S.wishWage.food = Math.max(0, +S.wishWage.food || 0);
          S.wishWage.transport = Math.max(0, +S.wishWage.transport || 0);
          return S.wishWage;
        },
        ensureWishCart = () => {
          if (!Array.isArray(S.wishCart)) S.wishCart = [];
          else if (S.wishCart === D.wishCart) S.wishCart = [];
          return S.wishCart;
        };
      let mr = "m",
        ma0 = td(),
        moneyTab = "ledger",
        moneyPage = "overview",
        selectedMoneyCategory = "bills",
        editingMoneyCategory = null,
        moneyCatScope = "period",
        moneyEntriesShown = false,
        moneyBudgetEdit = false,
        moneySearch = "",
        moneyCatFilter = "",
        moneyCatMgrOpen = false,
        moneyAddMore = false,
        moneyAddType = "out",
        moneyShowAllTx = false,
        moneyListShown = false,
        wishFilter = "waiting",
        shoppingSub = "pause",
        boughtRange = "m",
        boughtListShown = false,
        wishFormOpen = null,
        wishWageOpen = false,
        wishGraphMode = "days",
        wishGraphRange = "w",
        expandedMoney = new Set(),
        expandedBills = new Set(),
        linkingFoodId = null,
        billFormOpen = null,
        billFormKind = "debt",
        billFormRepeat = "monthday";
      const SHOP_CATS = [
        "Clothes",
        "Beauty & Care",
        "Tech & Gadgets",
        "Home & Living",
        "Books & Study",
        "Food & Treats",
        "Hobbies & Gifts",
        "General",
      ];
      const mper = () => {
        const a = new Date(ma0 + "T12:00:00"),
          Y = a.getFullYear(),
          M = a.getMonth();
        if (mr == "y")
          return {
            sc: 12,
            t: String(Y),
            rows: MS.map((l, m) => ({ l, p: `${Y}-${pad(m + 1)}` })),
          };
        if (mr == "m")
          return {
            sc: 1,
            t: a.toLocaleString("en", { month: "long", year: "numeric" }),
            rows: [...Array(new Date(Y, M + 1, 0).getDate())].map((_, i) => ({
              l: String(i + 1),
              p: `${Y}-${pad(M + 1)}-${pad(i + 1)}`,
            })),
          };
        const w = wk(ma0);
        return {
          sc: 7 / 30,
          t: `${w[0].slice(5)} → ${w[6].slice(5)}`,
          rows: w.map((d) => ({
            l:
              new Date(d + "T12:00:00").toLocaleString("en", {
                weekday: "short",
              }) +
              " " +
              d.slice(8),
            p: d,
          })),
        };
      };
      const inMoneyPeriod = (dateStr, P) =>
          !!dateStr && P.rows.some((r) => dateStr.startsWith(r.p)),
        firstLine = (s) =>
          String(s || "")
            .split(/\r?\n/)
            .map((line) => line.trim())
            .find(Boolean) || "",
        moneyEntryCard = (x) => {
          const open = expandedMoney.has(x.id),
            isIn = x.t === "in",
            suit = isIn ? "♦" : "♥",
            qc = isIn ? "#3f9c72" : "#c9647f",
            catName = ct(x),
            noteText = String(x.c || "").trim(),
            headline = String(x.title || "").trim() || firstLine(noteText) || catName,
            notePreview =
              noteText && noteText !== headline
                ? noteText
                : noteText.length > 60 || noteText.includes("\n")
                  ? noteText
                  : "",
            cats = ensureMoneyCategories(),
            linkedMeal = x.foodId
              ? (S.food || []).find((f) => f.id === x.foodId)
              : null,
            recentFoods = (S.food || [])
              .slice()
              .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0))
              .slice(0, 25);
          if (!open) {
            return `<div class="tc tq-card tq-task-card mq-entry-card is-collapsed" data-money="${x.id}" data-suit="${suit}" style="--qc:${qc}"><div class="mq-tile-body" onclick="A.mtoggle('${x.id}')"><div class="mq-tile-top"><span class="q-suit">${suit}</span><span class="mq-tile-date">${esc(x.d.slice(5))}</span>${linkedMeal || x.foodName ? '<span class="mq-tile-tag" title="Linked Fridge meal">🍎</span>' : x.billName ? '<span class="mq-tile-tag" title="Linked bill">🌿</span>' : ""}</div><div class="mq-amt ${isIn ? "in" : "out"}">${isIn ? "+" : "−"}${fmtM(x.a)}</div><div class="mq-tile-title">${esc(headline)}</div><div class="mq-tile-cat">${esc(catName)}</div>${notePreview ? `<div class="mq-tile-note">${esc(notePreview.slice(0, 42))}</div>` : ""}</div><div class="mq-tile-foot"><button class="s tq-collapse-toggle" type="button" aria-expanded="false" aria-controls="money-details-${x.id}" onclick="A.mtoggle('${x.id}')">Full</button><button class="q-ico del" onclick="A.mdel('${x.id}')" aria-label="Delete entry">${dc === "m:" + x.id ? "?" : "🗑"}</button></div></div>`;
          }
          return `<div class="tc tq-card tq-task-card mq-entry-card is-open" data-money="${x.id}" data-suit="${suit}" style="--qc:${qc}"><div class="q-main"><div class="tq-task-head mq-entry-head" onclick="if(!event.target.closest('input,button,select,textarea'))A.mtoggle('${x.id}')"><span class="q-suit">${suit}</span><span class="mq-headline">${esc(headline)}</span><span class="mq-amt ${isIn ? "in" : "out"}">${isIn ? "+" : "−"}${fmtM(x.a)}</span></div><div class="tq-task-details" id="money-details-${x.id}"><div class="tq-field-grid"><label class="fl">Title<input value="${esc(x.title || "")}" placeholder="What was this for?" onchange="A.mset('${x.id}','title',this.value)"></label><label class="fl">Amount<input type=number min="0" step="any" value="${x.a}" onchange="A.mset('${x.id}','a',this.value)"></label><label class="fl">Type<select onchange="A.mset('${x.id}','t',this.value)"><option value="out" ${!isIn ? "selected" : ""}>Expense</option><option value="in" ${isIn ? "selected" : ""}>Income</option></select></label><label class="fl">Category<select onchange="A.mset('${x.id}','cat',this.value)">${cats.map((c) => `<option value="${esc(c.name)}" ${c.name === catName ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label><label class="fl">Date<input type=date value="${esc(x.d)}" onchange="A.mset('${x.id}','d',this.value)"></label>${!isIn && !linkedMeal && recentFoods.length ? `<label class="fl">Fridge meal<select onchange="if(this.value)A.mlinkfood('${x.id}',this.value)"><option value="">Link meal…</option>${recentFoods.map((f) => `<option value="${f.id}">${esc(f.d.slice(5))} · ${esc(f.n)}</option>`).join("")}</select></label>` : ""}</div><label class="tq-notes">Full note<textarea rows=3 oninput="this.style.height='auto';this.style.height=Math.max(76,this.scrollHeight)+'px'" onchange="A.mset('${x.id}','c',this.value)" placeholder="Receipt details, payment method, notes…">${esc(x.c || "")}</textarea></label>${x.billName ? `<div class="g-sub" style="margin-top:5px">🌿 Linked payment from <b>${esc(x.billName)}</b></div>` : ""}${linkedMeal ? `<div class="mq-linked-row"><span>🍎 Linked meal: <button type="button" class="mq-food-link" onclick="A.fjump('${esc(linkedMeal.d)}')">${esc(linkedMeal.n)} (${esc(linkedMeal.d)})</button></span><button type="button" class="bd-unlink" onclick="A.munlinkfood('${x.id}')" aria-label="Unlink meal">×</button></div>` : ""}</div></div><div class="q-acts tq-acts"><button class="s tq-collapse-toggle" type="button" aria-expanded="true" aria-controls="money-details-${x.id}" onclick="A.mtoggle('${x.id}')">Done</button><button class="q-ico del" onclick="A.mdel('${x.id}')" aria-label="Delete entry">${dc === "m:" + x.id ? "?" : "🗑"}</button></div></div>`;
        },
        nextBillDue = (b) => {
          const today = td();
          if (b.repeatType === "days") {
            const base = b.dueDate && b.dueDate > today ? b.dueDate : today;
            return pShift(base, Math.max(1, Math.min(3650, +b.repeatVal || 1)));
          }
          if (b.repeatType === "monthday") {
            const day = Math.max(1, Math.min(31, +b.repeatVal || 1));
            const makeDay = (y, m) => {
              const dt = new Date(y, m, 1),
                ny = dt.getFullYear(),
                nm = dt.getMonth(),
                last = new Date(ny, nm + 1, 0).getDate();
              return `${ny}-${pad(nm + 1)}-${pad(Math.min(day, last))}`;
            };
            if (b.dueDate && b.dueDate > today) {
              const dt = new Date(b.dueDate + "T12:00:00");
              if (!Number.isNaN(dt.getTime()))
                return makeDay(dt.getFullYear(), dt.getMonth() + 1);
            }
            const now = new Date(today + "T12:00:00");
            const thisMonth = makeDay(now.getFullYear(), now.getMonth());
            if (today < thisMonth && b.dueDate !== thisMonth) return thisMonth;
            return makeDay(now.getFullYear(), now.getMonth() + 1);
          }
          return b.dueDate;
        },
        billRepeatLabel = (b) => {
          if (b.repeatType === "monthday")
            return `Every ${ordDay(b.repeatVal)} of month`;
          if (b.repeatType === "days") {
            const n = Math.max(1, +b.repeatVal || 1);
            return n === 1 ? "Every day" : `Every ${n} days`;
          }
          return "One-time";
        },
        billDuePill = (b) => {
          const today = td(),
            lastPaid = b.history?.length
              ? b.history[b.history.length - 1].d
              : "",
            paidToday = lastPaid === today;
          if (!b.dueDate)
            return paidToday
              ? `<span class="mq-pill paid">✓ Paid today</span>`
              : `<span class="mq-pill soft">Flexible</span>`;
          const diff = pDiff(today, b.dueDate);
          if (Number.isNaN(diff))
            return `<span class="mq-pill soft">${esc(b.dueDate)}</span>`;
          if (diff < 0)
            return `<span class="mq-pill overdue">Past due · ${-diff}d</span>`;
          if (diff === 0) return `<span class="mq-pill today">Due today</span>`;
          if (diff <= 3)
            return `<span class="mq-pill soon">${paidToday ? "✓ Paid · " : ""}Next in ${diff}d · ${b.dueDate}</span>`;
          return `<span class="mq-pill ${paidToday ? "paid" : "soft"}">${paidToday ? "✓ Paid · " : ""}Next due ${b.dueDate}</span>`;
        },
        moneyCatMeta = (name) => {
          const n = String(name || "").toLowerCase();
          if (/bill|rent|util|electric|water/.test(n)) return { e: "🧾", c: "#818cf8" };
          if (/sub|stream|netflix|spotify/.test(n)) return { e: "📺", c: "#a78bfa" };
          if (/food|drink|dining|coffee|meal|lunch|dinner/.test(n)) return { e: "🍴", c: "#f59e0b" };
          if (/grocer|market|super/.test(n)) return { e: "🧺", c: "#34d399" };
          if (/shop|cloth|fashion|buy|cart/.test(n)) return { e: "🛍", c: "#f472b6" };
          if (/trans|bus|train|mrt|bts|grab|car|gas|fuel/.test(n)) return { e: "🚆", c: "#60a5fa" };
          if (/travel|trip|flight|hotel/.test(n)) return { e: "✈️", c: "#38bdf8" };
          if (/health|med|gym|fit|doc/.test(n)) return { e: "💊", c: "#10b981" };
          if (/entertain|game|movie|fun/.test(n)) return { e: "🎬", c: "#fb923c" };
          if (/gift|donat|love/.test(n)) return { e: "🎁", c: "#ec4899" };
          if (/income|sal|pay|bonus|earn/.test(n)) return { e: "💰", c: "#22c55e" };
          return { e: "🏷", c: "#94a3b8" };
        },
        vLedger = () => {
          const P = mper(),
            cats = ensureMoneyCategories(),
            buds = (S.bud = S.bud || {}),
            allMoney = S.money || [],
            periodEntriesAll = allMoney
              .filter((x) => inMoneyPeriod(x.d, P))
              .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0)),
            totInAll = periodEntriesAll
              .filter((x) => x.t === "in")
              .reduce((a, x) => a + (+x.a || 0), 0),
            totOutAll = periodEntriesAll
              .filter((x) => x.t === "out")
              .reduce((a, x) => a + (+x.a || 0), 0),
            netAll = totInAll - totOutAll,
            spentByCat = {};
          periodEntriesAll.forEach((x) => {
            if (x.t !== "out") return;
            const c = ct(x);
            spentByCat[c] = (spentByCat[c] || 0) + (+x.a || 0);
          });
          const catLimit = (name) => {
              const monthly = Math.max(0, +buds[name] || 0);
              if (!monthly) return 0;
              return Math.round(monthly * P.sc);
            },
            q = moneySearch.trim().toLowerCase(),
            activeCatFilter = cats.some((c) => c.name === moneyCatFilter)
              ? moneyCatFilter
              : "",
            shownEntries = periodEntriesAll.filter((x) => {
              if (activeCatFilter && ct(x) !== activeCatFilter) return false;
              if (!q) return true;
              const txt = `${x.title || ""} ${ct(x)} ${x.c || ""} ${x.foodName || ""} ${x.billName || ""}`.toLowerCase();
              return txt.includes(q);
            }),
            recentFoods = (S.food || [])
              .slice()
              .sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0))
              .slice(0, 25),
            fridgeSelect = recentFoods.length
              ? `<select id="mfood" class="mq-food-sel" aria-label="Link meal from Fridge" onchange="A.mfromfood(this.value)"><option value="">🍎 From Fridge…</option>${recentFoods.map((f) => `<option value="${f.id}">${esc(f.d.slice(5))} · ${esc(f.n)}${f.moneyId && allMoney.some((m) => m.id === f.moneyId) ? " ✓" : ""}</option>`).join("")}</select>`
              : "";

          // Top bar: Search + Period Nav + Range + Category/Budget manager toggle
          const topBar = `<div class="sb-top-bar">
            <div class="sb-search-wrap">
              <span>🔍</span>
              <input id="sb-search" value="${esc(moneySearch)}" placeholder="Search transactions…" oninput="A.msearch(this.value)" aria-label="Search transactions">
              ${moneySearch ? `<button type="button" class="sb-clr-x" onclick="A.msearch('')" aria-label="Clear search">✕</button>` : ""}
            </div>
            <div class="sb-top-r">
              <div class="mq-pnav">
                <button type="button" class="g-btn sm" onclick="A.mnav(-1)" aria-label="Previous period">◀</button>
                <b>${esc(P.t)}</b>
                <button type="button" class="g-btn sm" onclick="A.mnav(1)" aria-label="Next period">▶</button>
              </div>
              <div class="mq-rseg">${[["w", "W"], ["m", "M"], ["y", "Y"]].map(([k, n]) => `<button type="button" class="${mr == k ? "on" : ""}" onclick="A.mrange('${k}')">${n}</button>`).join("")}</div>
              <button type="button" class="g-btn sm ${moneyCatMgrOpen ? "pri" : ""}" onclick="A.mcatmgr()" title="Manage categories & budgets">⚙ ${moneyCatMgrOpen ? "Hide" : "Cats"}</button>
            </div>
          </div>`;

          // Circular Category Filter Rings (IMG_1180 style)
          const ringCard = (name, label, icon, col, amt, frac, active) => {
            const R = 17, C = 2 * Math.PI * R;
            const pct = Math.max(0, Math.min(1, frac || 0));
            const dash = (pct * C).toFixed(1);
            const ringCol = frac > 1 ? "#e05a68" : frac >= 0.8 ? "#f59e0b" : col;
            return `<button type="button" class="sb-ring-btn${active ? " on" : ""}" onclick="A.mfiltercat('${esc(name)}')" title="${esc(label)}${amt ? `: ฿${fmtM(amt)}` : ""}">
              <span class="sb-ring-wrap">
                <svg viewBox="0 0 42 42" class="sb-ring-svg">
                  <circle cx="21" cy="21" r="${R}" fill="none" class="sb-ring-bg" stroke-width="3"/>
                  ${pct > 0 ? `<circle cx="21" cy="21" r="${R}" fill="none" stroke="${ringCol}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${dash} ${C.toFixed(1)}" transform="rotate(-90 21 21)"/>` : ""}
                </svg>
                <span class="sb-ring-ico" style="--rc:${col}">${icon}</span>
              </span>
              <span class="sb-ring-lbl">${esc(label)}</span>
              <small class="sb-ring-amt">${amt > 0 ? `฿${amt >= 1000 ? (amt / 1000).toFixed(1) + "k" : fmtM(amt)}` : "—"}</small>
            </button>`;
          };
          const ringsHtml = `<div class="sb-rings">
            ${ringCard("", "All", "💳", "#34d399", totOutAll, totInAll > 0 ? Math.min(1, totOutAll / totInAll) : totOutAll > 0 ? 1 : 0, !activeCatFilter)}
            ${cats
              .map((c) => {
                const sp = spentByCat[c.name] || 0;
                const lim = catLimit(c.name);
                const meta = moneyCatMeta(c.name);
                const frac = lim > 0 ? sp / lim : totOutAll > 0 ? sp / totOutAll : 0;
                return ringCard(c.name, c.name, meta.e, meta.c, sp, frac, activeCatFilter === c.name);
              })
              .join("")}
          </div>`;

          // Hideable Categories & Budgets Manager Drawer
          const catMgrHtml = moneyCatMgrOpen
            ? `<div class="sb-mgr-card">
                <div class="sb-mgr-head">
                  <b>⚙ Categories &amp; Monthly Budgets</b>
                  <div class="sb-mgr-add">
                    <input id="mcn" placeholder="New category…" onkeydown="if(event.key==='Enter'){event.preventDefault();A.mcatadd();}">
                    <button type="button" class="g-btn sm gold" onclick="A.mcatadd()">＋ Add</button>
                  </div>
                </div>
                <div class="sb-mgr-grid">${cats
                  .map((c) => {
                    const meta = moneyCatMeta(c.name);
                    const bud = +buds[c.name] || "";
                    const isEdit = editingMoneyCategory === c.id;
                    return `<div class="sb-mgr-row${isEdit ? " is-edit" : ""}">
                      ${
                        isEdit
                          ? `<input id="mcr${c.id}" value="${esc(c.name)}" aria-label="Category name" onkeydown="if(event.key==='Enter'){event.preventDefault();A.mcatrename('${c.id}');}">
                             <button type="button" class="g-btn sm pri" onclick="A.mcatrename('${c.id}')">Save</button>
                             <button type="button" class="g-btn sm" onclick="A.mcatedit('${c.id}')">Cancel</button>`
                          : `<span class="sb-mgr-name">${meta.e} ${esc(c.name)}</span>
                             <input class="sb-mgr-bud" type="number" min="0" step="any" value="${bud}" placeholder="Budget" title="Monthly budget (0 = off)" onchange="A.mbud('${esc(c.name)}',this.value)">
                             <button type="button" class="s" onclick="A.mcatedit('${c.id}')" aria-label="Rename">✎</button>
                             <button type="button" class="s" onclick="A.mcatdel('${c.id}')" aria-label="Delete">${dc === "mcat:" + c.id ? "?" : "✕"}</button>`
                      }
                    </div>`;
                  })
                  .join("")}</div>
              </div>`
            : "";

          // Ultra-fast Compact Quick-Log Strip
          const defaultCat = activeCatFilter || (moneyAddType === "in" && cats.some((c) => c.name === "Income") ? "Income" : cats[0]?.name || "Other");
          const quickAddHtml = `<div class="sb-quick-add">
            <div class="sb-qa-main">
              <button type="button" class="sb-type-btn ${moneyAddType === "in" ? "in" : "out"}" onclick="A.mtogtype()" title="Switch Expense / Income">${moneyAddType === "in" ? "+ In" : "− Out"}</button>
              <input type="hidden" id="mt" value="${moneyAddType}">
              <input id="ma" type="number" min="0" step="any" placeholder="฿ Amount" class="sb-qa-amt" onkeydown="if(event.key==='Enter'){event.preventDefault();A.madd();}">
              <select id="mcat" class="sb-qa-cat" aria-label="Category">${cats.map((c) => `<option value="${esc(c.name)}" ${c.name === defaultCat ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
              <input id="mtitle" placeholder="What was it for?" class="sb-qa-title" onkeydown="if(event.key==='Enter'){event.preventDefault();A.madd();}">
              <button type="button" class="g-btn sm" onclick="A.maddmore()" title="Date, note & Fridge meal">${moneyAddMore ? "Less ▴" : "More ▾"}</button>
              <button type="button" class="g-btn sm pri" onclick="A.madd()">＋ Log</button>
            </div>
            ${
              moneyAddMore
                ? `<div class="sb-qa-extra">
                    <input id="md" type="date" value="${td()}" aria-label="Date">
                    ${fridgeSelect}
                    <textarea id="mc" rows="1" placeholder="Optional note / receipt details…"></textarea>
                  </div>`
                : ""
            }
          </div>`;

          // Cash Flow Hero + Paired Bars + Categories Donut (IMG_1180 + IMG_1181)
          const cashFlowBuckets = [];
          const anchorDt = new Date(ma0 + "T12:00:00");
          if (mr === "w") {
            wk(ma0).forEach((dk) => {
              const dt = new Date(dk + "T12:00:00");
              const dayItems = allMoney.filter((x) => x.d === dk && (!activeCatFilter || ct(x) === activeCatFilter));
              cashFlowBuckets.push({
                lbl: dt.toLocaleString("en", { weekday: "short" }),
                sub: dk.slice(8),
                inAmt: dayItems.filter((x) => x.t === "in").reduce((s, x) => s + (+x.a || 0), 0),
                outAmt: dayItems.filter((x) => x.t === "out").reduce((s, x) => s + (+x.a || 0), 0),
                cur: dk === td(),
              });
            });
          } else if (mr === "y") {
            const Y = anchorDt.getFullYear();
            const curYm = td().slice(0, 7);
            MS.forEach((lbl, m) => {
              const pfx = `${Y}-${pad(m + 1)}`;
              const mItems = allMoney.filter((x) => x.d && x.d.startsWith(pfx) && (!activeCatFilter || ct(x) === activeCatFilter));
              cashFlowBuckets.push({
                lbl,
                sub: "",
                inAmt: mItems.filter((x) => x.t === "in").reduce((s, x) => s + (+x.a || 0), 0),
                outAmt: mItems.filter((x) => x.t === "out").reduce((s, x) => s + (+x.a || 0), 0),
                cur: pfx === curYm,
              });
            });
          } else {
            // 6 months ending at anchor month
            const curYm = td().slice(0, 7);
            for (let i = -5; i <= 0; i++) {
              const dt = new Date(anchorDt.getFullYear(), anchorDt.getMonth() + i, 1);
              const pfx = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`;
              const mItems = allMoney.filter((x) => x.d && x.d.startsWith(pfx) && (!activeCatFilter || ct(x) === activeCatFilter));
              cashFlowBuckets.push({
                lbl: MS[dt.getMonth()],
                sub: String(dt.getFullYear()).slice(2),
                inAmt: mItems.filter((x) => x.t === "in").reduce((s, x) => s + (+x.a || 0), 0),
                outAmt: mItems.filter((x) => x.t === "out").reduce((s, x) => s + (+x.a || 0), 0),
                cur: pfx === `${anchorDt.getFullYear()}-${pad(anchorDt.getMonth() + 1)}` || pfx === curYm,
              });
            }
          }
          const maxBarV = Math.max(1, ...cashFlowBuckets.map((b) => Math.max(b.inAmt, b.outAmt)));
          const barW = cashFlowBuckets.length > 8 ? 22 : 42;
          const svgW = Math.max(240, cashFlowBuckets.length * barW + 28);
          const cashFlowSvg = `<svg viewBox="0 0 ${svgW} 102" class="sb-flow-svg" role="img" aria-label="Cash flow bars">
            ${[0, 0.5, 1]
              .map((r) => {
                const y = 12 + (1 - r) * 62;
                const val = maxBarV * r;
                const txt = val >= 1000 ? (val / 1000).toFixed(1) + "k" : Math.round(val);
                return `<line x1="24" y1="${y.toFixed(1)}" x2="${svgW - 4}" y2="${y.toFixed(1)}" class="sb-chart-grid" stroke-width="1"/><text x="20" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="7.5" class="sb-chart-lbl">${txt}</text>`;
              })
              .join("")}
            ${cashFlowBuckets
              .map((b, i) => {
                const slotW = (svgW - 28) / cashFlowBuckets.length;
                const x = 24 + i * slotW;
                const bw = Math.max(4, Math.min(11, slotW * 0.28));
                const hIn = (b.inAmt / maxBarV) * 62;
                const hOut = (b.outAmt / maxBarV) * 62;
                return `<rect x="${(x + slotW / 2 - bw - 1).toFixed(1)}" y="${(74 - hIn).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, hIn).toFixed(1)}" rx="2" fill="#22c55e"><title>${b.lbl}: +฿${fmtM(b.inAmt)}</title></rect>
                  <rect x="${(x + slotW / 2 + 1).toFixed(1)}" y="${(74 - hOut).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, hOut).toFixed(1)}" rx="2" fill="#f87171"><title>${b.lbl}: −฿${fmtM(b.outAmt)}</title></rect>
                  <text x="${(x + slotW / 2).toFixed(1)}" y="88" text-anchor="middle" font-size="8" font-weight="${b.cur ? "800" : "600"}" class="sb-chart-lbl${b.cur ? " is-cur" : ""}">${b.lbl}</text>
                  ${b.sub ? `<text x="${(x + slotW / 2).toFixed(1)}" y="97" text-anchor="middle" font-size="7" class="sb-chart-sub">${b.sub}</text>` : ""}`;
              })
              .join("")}
          </svg>`;

          // Categories Donut (IMG_1181)
          const donutEntries = Object.entries(spentByCat)
            .filter(([, amt]) => amt > 0)
            .map(([k, v]) => ({ k, v }))
            .sort((a, b) => b.v - a.v);
          const DONUT_COLS = ["#34d399", "#818cf8", "#f472b6", "#fbbf24", "#60a5fa", "#fb923c", "#a78bfa", "#2dd4bf"];
          const DR = 36, DC = 2 * Math.PI * DR;
          let dAcc = 0;
          const donutSvg = totOutAll > 0
            ? `<svg viewBox="0 0 100 100" class="sb-donut-svg" role="img" aria-label="Expenses by category">
                <circle cx="50" cy="50" r="${DR}" fill="none" class="sb-donut-track" stroke-width="14"/>
                ${donutEntries
                  .map((c, i) => {
                    const frac = c.v / totOutAll;
                    const len = frac * DC;
                    const col = moneyCatMeta(c.k).c || DONUT_COLS[i % DONUT_COLS.length];
                    const seg = `<circle cx="50" cy="50" r="${DR}" fill="none" stroke="${col}" stroke-width="14" stroke-dasharray="${len.toFixed(2)} ${DC.toFixed(2)}" stroke-dashoffset="${(-dAcc).toFixed(2)}" transform="rotate(-90 50 50)"><title>${esc(c.k)}: ฿${fmtM(c.v)} (${Math.round(frac * 100)}%)</title></circle>`;
                    dAcc += len;
                    return seg;
                  })
                  .join("")}
                <text x="50" y="47" text-anchor="middle" font-size="8.5" class="sb-chart-sub">Expenses</text>
                <text x="50" y="59" text-anchor="middle" font-size="10.5" font-weight="800" class="sb-donut-val">฿${totOutAll >= 1000 ? (totOutAll / 1000).toFixed(1) + "k" : Math.round(totOutAll)}</text>
              </svg>`
            : `<div class="sb-donut-empty">No expenses yet</div>`;

          const activeBillsList = ensureBills().filter((b) => !b.settled);
          const schedSum = activeBillsList.reduce(
            (s, b) => s + (b.kind === "debt" || b.total > 0 ? Math.max(0, b.remaining || b.amount) : b.amount || 0),
            0,
          );

          const overviewCard = `<div class="sb-overview">
            <div class="sb-cash-head">
              <div>
                <div class="sb-net-val ${netAll >= 0 ? "in" : "out"}">${netAll >= 0 ? "" : "−"}฿${fmtM(Math.abs(netAll))}</div>
                <small class="g-sub">Cash Flow · ${esc(P.t)}${activeCatFilter ? ` · Filter: ${esc(activeCatFilter)}` : ""}</small>
              </div>
              <div class="sb-in-out-pills">
                <span class="sb-pill in"><b>+</b>฿${fmtM(totInAll)}</span>
                <span class="sb-pill out"><b>−</b>฿${fmtM(totOutAll)}</span>
              </div>
            </div>
            <div class="sb-charts-grid">
              <div class="sb-chart-box">
                <div class="sb-box-lbl"><span>📊 Cash Flow</span><small>${mr === "w" ? "7 days" : mr === "y" ? "12 months" : "6 months"}</small></div>
                ${cashFlowSvg}
              </div>
              <div class="sb-chart-box">
                <div class="sb-box-lbl"><span>🍩 Categories</span><small>${donutEntries.length} active</small></div>
                <div class="sb-donut-row">
                  ${donutSvg}
                  <div class="sb-cat-leg">${donutEntries.length
                    ? donutEntries
                        .slice(0, 5)
                        .map((c) => {
                          const meta = moneyCatMeta(c.k);
                          const pct = Math.round((c.v / totOutAll) * 100);
                          return `<button type="button" class="sb-leg-item${activeCatFilter === c.k ? " on" : ""}" onclick="A.mfiltercat('${esc(c.k)}')">
                            <i style="background:${meta.c}"></i>
                            <span>${esc(c.k)}</span>
                            <em>${pct}%</em>
                            <b>฿${fmtM(c.v)}</b>
                          </button>`;
                        })
                        .join("")
                    : `<small class="g-sub">Log expenses to see breakdown</small>`}</div>
                </div>
              </div>
            </div>
          </div>`;

          // Compact Budgets progress strip (shown when any category has a budget set)
          const budgetedCats = cats.filter((c) => (+buds[c.name] || 0) > 0);
          const budgetsHtml = budgetedCats.length
            ? `<div class="sb-budgets-card">
                <div class="sb-box-lbl"><span>🎯 Category Budgets</span><button type="button" class="s" onclick="A.mcatmgr()">Edit</button></div>
                <div class="sb-bud-grid">${budgetedCats
                  .map((c) => {
                    const lim = catLimit(c.name);
                    const sp = spentByCat[c.name] || 0;
                    const left = lim - sp;
                    const pct = Math.min(100, Math.round((sp / Math.max(1, lim)) * 100));
                    const meta = moneyCatMeta(c.name);
                    return `<button type="button" class="sb-bud-item" onclick="A.mfiltercat('${esc(c.name)}')">
                      <div class="sb-bud-top"><span>${meta.e} ${esc(c.name)}</span><b class="${left < 0 ? "over" : "ok"}">${left >= 0 ? `฿${fmtM(left)} left` : `Over ฿${fmtM(-left)}`}</b></div>
                      <div class="mq-bud-bar"><i class="${left < 0 ? "over" : pct >= 80 ? "warn" : ""}" style="width:${pct}%"></i></div>
                    </button>`;
                  })
                  .join("")}</div>
              </div>`
            : "";

          // Scheduled Bills Banner (like IMG_1180's Scheduled card)
          const scheduledBar = activeBillsList.length
            ? `<button type="button" class="sb-sched-card" onclick="A.mtab('bills')">
                <span class="sb-sched-ico">🗓</span>
                <div class="sb-sched-mid"><b>Scheduled Bills &amp; Settles</b><small>${activeBillsList.length} pending</small></div>
                <b class="sb-sched-amt">−฿${fmtM(schedSum)}</b>
              </button>`
            : "";

          // Chronological Date-Grouped Feed (Today, Yesterday, Date)
          const todayStr = td();
          const yestStr = pShift(todayStr, -1);
          const fmtDayHead = (dk) => {
            if (dk === todayStr) return "Today";
            if (dk === yestStr) return "Yesterday";
            const dt = new Date(dk + "T12:00:00");
            return Number.isNaN(dt.getTime())
              ? dk
              : dt.toLocaleString("en", { month: "short", day: "numeric" });
          };
          const maxVisible = moneyShowAllTx ? shownEntries.length : 25;
          const slicedEntries = shownEntries.slice(0, maxVisible);
          const groups = new Map();
          slicedEntries.forEach((x) => {
            const dk = x.d || todayStr;
            if (!groups.has(dk)) groups.set(dk, []);
            groups.get(dk).push(x);
          });
          const feedHtml = slicedEntries.length
            ? `<div class="sb-feed">
                ${activeCatFilter || moneySearch ? `<div class="sb-filter-bar"><span>Showing ${shownEntries.length} ${activeCatFilter ? `in <b>${esc(activeCatFilter)}</b>` : "matching"}</span><button type="button" class="s" onclick="A.mclearfilters()">Show all</button></div>` : ""}
                ${[...groups.entries()]
                  .map(([dk, dayItems]) => {
                    const dayNet = dayItems.reduce((s, x) => s + (x.t === "in" ? +x.a || 0 : -(+x.a || 0)), 0);
                    return `<div class="sb-day-grp">
                      <div class="sb-day-head"><span>${esc(fmtDayHead(dk))}</span><b class="${dayNet >= 0 ? "in" : "out"}">${dayNet >= 0 ? "+" : "−"}฿${fmtM(Math.abs(dayNet))}</b></div>
                      <div class="sb-day-list">${dayItems
                        .map((x) => {
                          const open = expandedMoney.has(x.id);
                          if (open) return moneyEntryCard(x);
                          const isIn = x.t === "in";
                          const catName = ct(x);
                          const meta = moneyCatMeta(catName);
                          const noteText = String(x.c || "").trim();
                          const headline = String(x.title || "").trim() || firstLine(noteText) || catName;
                          const sub = [catName, noteText && noteText !== headline ? firstLine(noteText).slice(0, 36) : "", x.foodId ? "🍎" : "", x.billName ? "🌿" : ""]
                            .filter(Boolean)
                            .join(" · ");
                          return `<div class="sb-tx-row" onclick="if(!event.target.closest('button'))A.mtoggle('${x.id}')">
                            <span class="sb-tx-ico" style="--tc:${isIn ? "#22c55e" : meta.c}">${meta.e}</span>
                            <div class="sb-tx-mid">
                              <b>${esc(headline)}</b>
                              <small>${esc(sub)}</small>
                            </div>
                            <strong class="sb-tx-amt ${isIn ? "in" : "out"}">${isIn ? "+" : "−"}฿${fmtM(x.a)}</strong>
                            <button type="button" class="sb-tx-del" onclick="A.mdel('${x.id}')" aria-label="Delete">${dc === "m:" + x.id ? "?" : "🗑"}</button>
                          </div>`;
                        })
                        .join("")}</div>
                    </div>`;
                  })
                  .join("")}
                ${shownEntries.length > maxVisible ? `<button type="button" class="g-btn sm" style="width:100%" onclick="A.mshowall()">Show all ${shownEntries.length} transactions</button>` : ""}
              </div>`
            : `<div class="g-empty"><b>💳</b>No transactions match this view. Use the quick-log bar above to add one!</div>`;

          const listToggleBar = `<div class="sb-list-bar"><button type="button" class="g-btn sm" onclick="A.mlisttog()">${moneyListShown ? "Hide Expense &amp; Income list ▴" : `Show Expense &amp; Income list (${shownEntries.length}) ▾`}</button></div>`;
          return topBar + ringsHtml + catMgrHtml + quickAddHtml + overviewCard + budgetsHtml + scheduledBar + listToggleBar + (moneyListShown ? feedHtml : "");
        },
        vBills = () => {
          const bills = ensureBills(),
            cats = ensureMoneyCategories(),
            active = bills
              .filter((b) => !b.settled)
              .sort((a, b) => {
                const da = a.dueDate || "9999-99-99",
                  db = b.dueDate || "9999-99-99";
                return da.localeCompare(db);
              }),
            settled = bills.filter((b) => b.settled),
            toClear = active.reduce(
              (sum, b) =>
                sum +
                (b.kind === "debt" || b.total > 0
                  ? Math.max(0, b.remaining)
                  : b.amount),
              0,
            ),
            clearedTotal = bills.reduce((sum, b) => sum + (b.paidTotal || 0), 0),
            activeBillsList = active.filter((b) => !(b.kind === "debt" || b.total > 0)),
            activeSettlesList = active.filter((b) => b.kind === "debt" || b.total > 0),
            billsNeedPay = activeBillsList.reduce((sum, b) => sum + (+b.amount || 0), 0),
            billsPaidSum = bills
              .filter((b) => !(b.kind === "debt" || b.total > 0))
              .reduce((sum, b) => sum + (b.paidTotal || 0), 0),
            settlesNeedPay = activeSettlesList.reduce(
              (sum, b) => sum + Math.max(0, +b.remaining || +b.amount || 0),
              0,
            ),
            settlesPaidSum = bills
              .filter((b) => b.kind === "debt" || b.total > 0)
              .reduce((sum, b) => sum + (b.paidTotal || 0), 0),
            debtTotals = bills.filter((b) => b.kind === "debt" || b.total > 0),
            debtBase = debtTotals.reduce(
              (sum, b) => sum + Math.max(b.total, b.paidTotal + b.remaining),
              0,
            ),
            debtPaid = debtTotals.reduce((sum, b) => sum + (b.paidTotal || 0), 0),
            progressPct = debtBase
              ? Math.min(100, Math.round((debtPaid / debtBase) * 100))
              : bills.length
                ? Math.round((settled.length / bills.length) * 100)
                : 0,
            showAdd = billFormOpen === null ? !bills.length : billFormOpen;

          const topCard = `<div class="q-top mq-bills-top"><div class="q-top-row"><b style="font-family:inherit">🌿 Bills &amp; Settle</b><small>${active.length} active · ${settled.length} settled</small></div><div class="g-bar lt" style="margin-top:5px"><i style="width:${progressPct}%;background:#3f9c72"></i></div><div class="bs-summary-grid"><div class="bs-sum-box need"><span>Need to pay</span><b>฿${fmtM(toClear)}</b><small>Bills ฿${fmtM(billsNeedPay)} · Settle ฿${fmtM(settlesNeedPay)}</small></div><div class="bs-sum-box paid"><span>Already paid</span><b>฿${fmtM(clearedTotal)}</b><small>Bills ฿${fmtM(billsPaidSum)} · Settle ฿${fmtM(settlesPaidSum)}</small></div></div></div>`;

          const toggleAddRow = `<div class="row" style="margin:6px 0"><button class="g-btn sm ${showAdd ? "" : "gold"}" style="width:100%" onclick="A.bformtoggle()">${showAdd ? "Hide form" : "＋ Add bill, subscription or settle"}</button></div>`;

          const addForm = showAdd
            ? `<div class="q-form tq-add mq-add"><div class="g-seg tq-tabs" style="margin-bottom:4px"><button type="button" class="${billFormKind === "debt" ? "on" : ""}" onclick="A.bformkind('debt')">🌱 Payoff / Settle</button><button type="button" class="${billFormKind === "bill" ? "on" : ""}" onclick="A.bformkind('bill')">🧾 Bill / Subscription</button></div><div class="q-form-row"><input id="bn" placeholder="${billFormKind === "debt" ? "What to clear (e.g. Card, Loan, Alex)" : "Bill / sub name (e.g. Netflix, Phone, Rent)"}"></div><div class="q-form-row"><label class="fl">${billFormKind === "debt" ? "Usual payment" : "Amount"}<input id="ba" type="number" min="0" step="any" placeholder="0"></label>${billFormKind === "debt" ? `<label class="fl">Total balance<input id="btot" type="number" min="0" step="any" placeholder="Total owed"></label>` : ""}<label class="fl">Due date<input id="bdue" type="date" value="${td()}"></label></div><div class="q-form-row"><label class="fl">Repeat<select id="brep" onchange="A.bformrep(this.value)"><option value="monthday" ${billFormRepeat === "monthday" ? "selected" : ""}>Every Nth of month</option><option value="days" ${billFormRepeat === "days" ? "selected" : ""}>Every N days</option><option value="none" ${billFormRepeat === "none" ? "selected" : ""}>One-time</option></select></label>${billFormRepeat === "monthday" ? `<label class="fl">Day (1–31)<input id="bval" type="number" min="1" max="31" value="1"></label>` : billFormRepeat === "days" ? `<label class="fl">Every N days<input id="bval" type="number" min="1" max="3650" value="30"></label>` : ""}<label class="fl">Category<select id="bcat">${cats.map((c) => `<option value="${esc(c.name)}" ${c.name === "Bills" ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label></div><label class="mq-check-row"><input id="blog" type="checkbox" checked><span>Log payments in Expense / Income</span></label><textarea id="bnote" rows="2" placeholder="Optional note…"></textarea><div class="q-form-acts"><button class="g-btn pri sm" style="width:100%" onclick="A.badd()">Save</button></div></div>`
            : "";

          const today = td();
          const billCard = (b) => {
            const open = expandedBills.has(b.id),
              isDebt = b.kind === "debt" || b.total > 0,
              suit = isDebt ? "♦" : "♣",
              isOverdue = !b.settled && !!b.dueDate && b.dueDate < today,
              qc = isOverdue ? "#d93848" : isDebt ? "#3f9c72" : "#7d7bb5",
              lastPaid = b.history?.length
                ? b.history[b.history.length - 1].d
                : "",
              baseTotal = isDebt ? Math.max(b.total, b.paidTotal + b.remaining) : 0,
              pct =
                isDebt && baseTotal > 0
                  ? Math.min(100, Math.round((b.paidTotal / baseTotal) * 100))
                  : 0,
              payAmt = isDebt
                ? b.remaining > 0
                  ? Math.min(b.amount || b.remaining, b.remaining)
                  : b.amount
                : b.amount,
              finishes = isDebt && b.remaining > 0 && payAmt >= b.remaining,
              stepsLeft =
                isDebt && b.remaining > 0 && b.amount > 0
                  ? Math.ceil(b.remaining / b.amount)
                  : 0;
            return `<div class="tc tq-card tq-task-card mq-bill-card${isOverdue ? " is-overdue" : ""}${open ? "" : " is-collapsed"}" data-bill="${b.id}" data-suit="${suit}" style="--qc:${qc}"><div class="q-main"><div class="tq-task-head" onclick="if(!event.target.closest('input,button,select,textarea'))A.btoggle('${b.id}')"><span class="q-suit">${suit}</span><span class="mq-headline">${esc(b.name)}</span>${billDuePill(b)}</div><div class="mq-bill-meta">${b.dueDate ? `<span>${isOverdue ? "Was due" : "Next due"} <b>${esc(b.dueDate)}</b></span>` : ""}${lastPaid ? `<span>✓ Paid <b>${esc(lastPaid === today ? "today" : lastPaid)}</b></span>` : ""}<span>${esc(billRepeatLabel(b))}</span><span>${esc(b.category)}</span>${b.amount ? `<span>${isDebt ? "Step" : "Amount"} <b>${fmtM(b.amount)}</b></span>` : ""}${isDebt && b.remaining > 0 ? `<span><b>${fmtM(b.remaining)}</b> left${baseTotal ? ` of ${fmtM(baseTotal)}` : ""}${stepsLeft ? ` · ~${stepsLeft}×` : ""}</span>` : ""}</div>${isDebt && baseTotal > 0 ? `<div class="mq-payoff-bar"><div class="g-bar"><i style="width:${pct}%;background:#3f9c72"></i></div><small>${pct}%</small></div>` : ""}${b.note && !open ? `<div class="tq-note-preview" style="margin-top:2px;font-size:11px;color:#8a7b83">📝 ${esc(firstLine(b.note).slice(0, 80))}</div>` : ""}<div class="mq-pay-row"><button class="g-btn sm ${finishes ? "gold" : "pri"}" onclick="A.bpay('${b.id}')">${finishes ? `✨ Settle ${fmtM(payAmt)}` : payAmt > 0 ? `✓ Pay ${fmtM(payAmt)}` : "✓ Paid"}</button>${isDebt && b.remaining > 0 ? `<div class="mq-chip-in"><input id="bchip_${b.id}" type="number" min="0.01" step="any" placeholder="Extra"><button class="g-btn sm" onclick="A.bpay('${b.id}','bchip_${b.id}')">Chip in</button></div>` : ""}</div><div class="tq-task-details" id="bill-details-${b.id}"><div class="tq-field-grid"><label class="fl">Name<input value="${esc(b.name)}" onchange="A.bset('${b.id}','name',this.value)"></label><label class="fl">Type<select onchange="A.bset('${b.id}','kind',this.value)"><option value="debt" ${b.kind === "debt" ? "selected" : ""}>Payoff / Debt</option><option value="bill" ${b.kind === "bill" ? "selected" : ""}>Recurring Bill</option></select></label><label class="fl">${isDebt ? "Usual payment" : "Amount"}<input type="number" min="0" step="any" value="${b.amount}" onchange="A.bset('${b.id}','amount',this.value)"></label>${b.kind === "debt" || b.total > 0 ? `<label class="fl">Remaining<input type="number" min="0" step="any" value="${b.remaining}" onchange="A.bset('${b.id}','remaining',this.value)"></label><label class="fl">Starting total<input type="number" min="0" step="any" value="${b.total}" onchange="A.bset('${b.id}','total',this.value)"></label>` : ""}<label class="fl">Next due<input type="date" value="${esc(b.dueDate)}" onchange="A.bset('${b.id}','dueDate',this.value)"></label><label class="fl">Repeat<select onchange="A.bset('${b.id}','repeatType',this.value)"><option value="monthday" ${b.repeatType === "monthday" ? "selected" : ""}>Every Nth of month</option><option value="days" ${b.repeatType === "days" ? "selected" : ""}>Every N days</option><option value="none" ${b.repeatType === "none" ? "selected" : ""}>One-time</option></select></label>${b.repeatType !== "none" ? `<label class="fl">${b.repeatType === "monthday" ? "Day (1–31)" : "Every N days"}<input type="number" min="1" max="${b.repeatType === "monthday" ? 31 : 3650}" value="${b.repeatVal}" onchange="A.bset('${b.id}','repeatVal',this.value)"></label>` : ""}<label class="fl">Category<select onchange="A.bset('${b.id}','category',this.value)">${cats.map((c) => `<option value="${esc(c.name)}" ${c.name === b.category ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label></div><label class="mq-check-row" style="margin-top:6px"><input type="checkbox" ${b.logToMoney ? "checked" : ""} onchange="A.bset('${b.id}','logToMoney',this.checked)"><span>Log payments in Expense / Income</span></label><label class="tq-notes">Full note<textarea rows="2" oninput="this.style.height='auto';this.style.height=Math.max(72,this.scrollHeight)+'px'" onchange="A.bset('${b.id}','note',this.value)" placeholder="Account info, link, reminder…">${esc(b.note)}</textarea></label>${b.history.length ? `<div class="mq-history"><div class="row" style="margin:0 0 4px"><small><b>Recent payments</b></small><button class="g-btn sm" onclick="A.bundo('${b.id}')">↶ Undo last</button></div>${b.history.slice(-5).reverse().map((h) => `<div class="mq-hist-row"><span>${esc(h.d)}</span><b>−${fmtM(h.a)}</b></div>`).join("")}</div>` : ""}</div></div><div class="q-acts tq-acts"><button class="s tq-collapse-toggle" type="button" aria-expanded="${open}" aria-controls="bill-details-${b.id}" onclick="A.btoggle('${b.id}')">${open ? "Done" : "Full"}</button><button class="q-ico del" onclick="A.bdel('${b.id}')" aria-label="Delete">${dc === "b:" + b.id ? "?" : "🗑"}</button></div></div>`;
          };

          const twoColHtml = `<div class="bs-two-col">
            <div class="bs-col">
              <div class="bs-col-head"><b>🧾 Bills &amp; Subscriptions</b><span>฿${fmtM(billsNeedPay)} due</span></div>
              ${activeBillsList.length ? `<div class="gal tq-task-list">${activeBillsList.map(billCard).join("")}</div>` : `<div class="g-empty"><b>🧾</b>No active bills or subscriptions.</div>`}
            </div>
            <div class="bs-col">
              <div class="bs-col-head"><b>🌱 Settles</b><span>฿${fmtM(settlesNeedPay)} left</span></div>
              ${activeSettlesList.length ? `<div class="gal tq-task-list">${activeSettlesList.map(billCard).join("")}</div>` : `<div class="g-empty"><b>✨</b>Nothing to settle right now.</div>`}
            </div>
          </div>`;

          const settledHtml = settled.length
            ? `<details class="g-more" style="margin-top:10px"><summary>✨ Settled &amp; cleared (${settled.length})</summary><div class="gal tq-task-list" style="margin-top:8px">${settled
                .map(
                  (b) =>
                    `<div class="tc tq-card tq-done mq-settled-card" data-suit="✨"><span class="q-chk" aria-hidden="true">✓</span><div class="q-main"><div class="q-title"><span class="t">${esc(b.name)}</span></div><div class="q-meta"><span>Cleared ${esc(b.settledDate || "")}</span><span>Total paid ${fmtM(b.paidTotal)}</span></div></div><div class="q-acts"><button class="q-ico" title="Reopen" aria-label="Reopen" onclick="A.breopen('${b.id}')">↶</button><button class="q-ico del" aria-label="Delete" onclick="A.bdel('${b.id}')">${dc === "b:" + b.id ? "?" : "🗑"}</button></div></div>`,
                )
                .join("")}</div></details>`
            : "";

          return topCard + toggleAddRow + addForm + twoColHtml + settledHtml;
        };
      const calcShouldBuy = (price, need, want, why = "", use = "", dispose = "") => {
        const w = ensureWishWage(),
          netDaily = Math.max(1, w.daily - w.food - w.transport),
          netDays = price / netDaily,
          wl = why.toLowerCase(),
          ul = use.toLowerCase(),
          dl = dispose.toLowerCase();
        let whyMod = 0;
        if (/broken|replace|need|essential|health|work|school/.test(wl)) whyMod = 1.5;
        else if (/sale|fomo|bored|stress|trend|aesthetic|impulse|cute/.test(wl)) whyMod = -2;
        let useMod = 0;
        if (/daily|every day|everyday|always|work|often/.test(ul)) useMod = 1.5;
        else if (/dust|rarely|never|once|forget|clutter/.test(ul)) useMod = -2.5;
        let dispMod = 0;
        if (/sell|pass|resell/.test(dl)) dispMod = 0.5;
        else if (/landfill|trash|clutter|throw|waste/.test(dl)) dispMod = -1.5;
        const costMod =
          netDays >= 30
            ? -3.5
            : netDays >= 15
              ? -2.5
              : netDays >= 7
                ? -1.5
                : netDays >= 3
                  ? -0.5
                  : netDays > 0 && netDays < 1
                    ? 0.5
                    : 0;
        const raw =
          need * 0.9 -
          Math.max(0, want - need) * 0.25 +
          whyMod +
          useMod +
          dispMod +
          costMod;
        return Math.max(1, Math.min(10, Math.round(raw)));
      };
      const wishWorkStats = (price, need, want, why = "", use = "", dispose = "", legacyShouldBuy = null) => {
        const w = ensureWishWage(),
          netDaily = Math.max(1, w.daily - w.food - w.transport),
          grossDays = price / w.daily,
          grossHrs = price / (w.daily / 8),
          netDays = price / netDaily,
          meals = Math.round(price / 50),
          shouldBuy =
            legacyShouldBuy && !why && !use && !dispose
              ? legacyShouldBuy
              : calcShouldBuy(price, need, want, why, use, dispose);
        let verdict = "🚨 Overpriced impulse — skip it!",
          cls = "";
        if (shouldBuy >= 7 && need >= 6 && netDays < 7) {
          verdict = `✓ Reasonable (${shouldBuy}/10 buy score)`;
          cls = "is-ok";
        } else if (shouldBuy >= 5 && need >= 5 && netDays < 12) {
          verdict = `⚠️ Sleep on it — pause 7 days (${shouldBuy}/10)`;
          cls = "is-warn";
        } else if (netDays >= 15 && need < 8) {
          verdict = `🚨 ${netDays.toFixed(0)} spare days wiped out — DON'T buy! (${shouldBuy}/10)`;
        } else if (need <= 3) {
          verdict = `🚨 Low need impulse — skip & save! (${shouldBuy}/10)`;
        } else {
          verdict = `🚨 Not worth ${netDays.toFixed(1)} spare days (${shouldBuy}/10)`;
        }
        return { w, netDaily, grossDays, grossHrs, netDays, meals, shouldBuy, verdict, cls };
      };
      const vWishCart = () => {
        const list = ensureWishCart(),
          wage = ensureWishWage(),
          netDaily = Math.max(1, wage.daily - wage.food - wage.transport),
          waiting = list.filter((x) => x.status !== "skipped" && x.status !== "bought"),
          skipped = list.filter((x) => x.status === "skipped"),
          bought = list.filter((x) => x.status === "bought"),
          waitingSum = waiting.reduce((s, x) => s + (+x.price || 0), 0),
          savedSum = skipped.reduce((s, x) => s + (+x.price || 0), 0),
          shown = list.filter((x) =>
            wishFilter === "waiting"
              ? x.status !== "skipped" && x.status !== "bought"
              : wishFilter === "skipped"
                ? x.status === "skipped"
                : wishFilter === "bought"
                  ? x.status === "bought"
                  : true,
          );

        const topBar =
          `<div class="q-top mq-top"><div class="mq-top-head"><b style="font-family:inherit;color:var(--k)">🛒 Pause Cart</b><button type="button" class="g-btn sm" onclick="A.wcwageedit()">${wishWageOpen ? "Done" : "⚙ Wage rate"}</button></div>` +
          `<div class="mq-top-stats"><span>Paused <b class="out">${fmtM(waitingSum)}฿</b></span><span>Saved <b class="in">${fmtM(savedSum)}฿</b></span><span>Baseline <b>${netDaily}฿/day left</b></span></div>` +
          `<div class="g-sub" style="margin-top:3px">Thailand ~${wage.daily}฿/day − ${wage.food}฿ food − ${wage.transport}฿ transport &amp; basics = <b>${netDaily}฿/day real savings</b></div>` +
          (wishWageOpen
            ? `<div class="wc-wage-edit"><label>Daily wage (฿)<input type="number" min="1" value="${wage.daily}" onchange="A.wcwageset('daily',this.value)"></label><label>Food/day (฿)<input type="number" min="0" value="${wage.food}" onchange="A.wcwageset('food',this.value)"></label><label>Transport/misc<input type="number" min="0" value="${wage.transport}" onchange="A.wcwageset('transport',this.value)"></label></div>`
            : "") +
          `</div>`;

        const vWishLineGraph = () => {
          const buckets = [],
            now = new Date();
          if (wishGraphRange === "m") {
            const y = now.getFullYear(),
              mo = now.getMonth(),
              daysInM = new Date(y, mo + 1, 0).getDate();
            for (let d = 1; d <= daysInM; d++) {
              const key = `${y}-${pad(mo + 1)}-${pad(d)}`;
              buckets.push({
                key,
                label: d === 1 || d === daysInM || d % 7 === 1 ? String(d) : "",
                fullLabel: key,
              });
            }
          } else {
            const sun = new Date(now);
            sun.setDate(now.getDate() - now.getDay());
            const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
            for (let i = 0; i < 7; i++) {
              const d = new Date(sun);
              d.setDate(sun.getDate() + i);
              const key = td(d);
              buckets.push({
                key,
                label: DOW[d.getDay()],
                fullLabel: `${DOW[d.getDay()]} ${key.slice(5)}`,
              });
            }
          }

          const bucketMap = new Map(
            buckets.map((b) => [b.key, { ...b, skipBaht: 0, buyBaht: 0 }]),
          );
          let periodSkipBaht = 0,
            periodBuyBaht = 0;
          list.forEach((x) => {
            if (x.status !== "skipped" && x.status !== "bought") return;
            const dKey = x.statusDate || x.created || td(),
              amt = Math.max(0, +x.price || 0),
              b = bucketMap.get(dKey);
            if (!b) return;
            if (x.status === "skipped") {
              b.skipBaht += amt;
              periodSkipBaht += amt;
            } else {
              b.buyBaht += amt;
              periodBuyBaht += amt;
            }
          });

          const valOf = (baht) =>
              wishGraphMode === "days" ? baht / wage.daily : baht,
            pts = [...bucketMap.values()].map((b) => ({
              ...b,
              skipVal: valOf(b.skipBaht),
              buyVal: valOf(b.buyBaht),
            })),
            maxVal = Math.max(
              wishGraphMode === "days" ? 1 : 100,
              ...pts.map((p) => Math.max(p.skipVal, p.buyVal)),
            ),
            W = 320,
            H = 108,
            pL = 28,
            pR = 10,
            pT = 12,
            pB = 20,
            plotW = W - pL - pR,
            plotH = H - pT - pB,
            xAt = (i) =>
              pts.length <= 1 ? pL + plotW / 2 : pL + (i / (pts.length - 1)) * plotW,
            yAt = (v) => pT + plotH - (v / maxVal) * plotH,
            skipLine = pts
              .map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.skipVal).toFixed(1)}`)
              .join(" "),
            buyLine = pts
              .map((p, i) => `${xAt(i).toFixed(1)},${yAt(p.buyVal).toFixed(1)}`)
              .join(" "),
            fmtAxis = (v) =>
              wishGraphMode === "days"
                ? `${v >= 10 ? Math.round(v) : v.toFixed(1)}d`
                : v >= 1000
                  ? `${(v / 1000).toFixed(1)}k`
                  : `${Math.round(v)}`,
            gridVals = [0, 0.5, 1].map((r) => maxVal * r),
            skipWorkDays = (savedSum / wage.daily).toFixed(1),
            skipSpareDays = (savedSum / netDaily).toFixed(1),
            boughtSum = bought.reduce((s, x) => s + (+x.price || 0), 0),
            buyWorkDays = (boughtSum / wage.daily).toFixed(1),
            buySpareDays = (boughtSum / netDaily).toFixed(1),
            periodLabel = wishGraphRange === "m" ? "this month" : "this week";

          const svg =
            `<svg class="wc-graph-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rejected vs Bought line graph">` +
            gridVals
              .map((gv) => {
                const y = yAt(gv).toFixed(1);
                return `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="#efe7f3" stroke-width="1"/><text x="${pL - 4}" y="${(+y + 3).toFixed(1)}" text-anchor="end" font-size="8.5" fill="#8b7d88">${fmtAxis(gv)}</text>`;
              })
              .join("") +
            `<polyline fill="none" stroke="#2e9d5a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${skipLine}"/>` +
            `<polyline fill="none" stroke="#c8102e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${buyLine}"/>` +
            pts
              .map((p, i) => {
                const x = xAt(i).toFixed(1),
                  ys = yAt(p.skipVal).toFixed(1),
                  yb = yAt(p.buyVal).toFixed(1),
                  showDots = pts.length <= 10 || p.skipVal > 0 || p.buyVal > 0;
                return (
                  (p.label
                    ? `<text x="${x}" y="${H - 5}" text-anchor="middle" font-size="8.5" font-weight="600" fill="#7c6d84">${esc(p.label)}</text>`
                    : "") +
                  (showDots
                    ? `<circle cx="${x}" cy="${ys}" r="${p.skipVal > 0 ? 3.2 : 2}" fill="#2e9d5a"><title>${esc(p.fullLabel)} · Rejected: ฿${fmtM(p.skipBaht)} (${(p.skipBaht / wage.daily).toFixed(1)} workdays)</title></circle>` +
                      `<circle cx="${x}" cy="${yb}" r="${p.buyVal > 0 ? 3.2 : 2}" fill="#c8102e"><title>${esc(p.fullLabel)} · Bought: ฿${fmtM(p.buyBaht)} (${(p.buyBaht / wage.daily).toFixed(1)} workdays)</title></circle>`
                    : "")
                );
              })
              .join("") +
            `</svg>`;

          return (
            `<div class="wc-graph-card">` +
            `<div class="wc-graph-head"><b>📈 Rejected vs Bought</b><div class="wc-graph-ctrls">` +
            `<div class="mq-rseg"><button type="button" class="${wishGraphMode === "days" ? "on" : ""}" onclick="A.wcgmode('days')">🕒 Workdays</button><button type="button" class="${wishGraphMode === "baht" ? "on" : ""}" onclick="A.wcgmode('baht')">฿ Baht</button></div>` +
            `<div class="mq-rseg"><button type="button" class="${wishGraphRange === "w" ? "on" : ""}" onclick="A.wcgrange('w')">W</button><button type="button" class="${wishGraphRange === "m" ? "on" : ""}" onclick="A.wcgrange('m')">M</button></div>` +
            `</div></div>` +
            `<div class="wc-graph-pills">` +
            `<div class="wc-gpill skip"><b>🚫 Rejected: ฿${fmtM(savedSum)}</b><span>= Working <strong>${skipWorkDays}d</strong> saved (${skipSpareDays}d spare)</span></div>` +
            `<div class="wc-gpill buy"><b>🛍 Bought: ฿${fmtM(boughtSum)}</b><span>= Working <strong>${buyWorkDays}d</strong> spent (${buySpareDays}d spare)</span></div>` +
            `</div>` +
            svg +
            `<div class="wc-graph-leg"><div class="wc-leg-dots"><span style="color:#2e9d5a"><i style="background:#2e9d5a"></i>Rejected (฿${fmtM(periodSkipBaht)})</span><span style="color:#c8102e"><i style="background:#c8102e"></i>Bought (฿${fmtM(periodBuyBaht)})</span></div><span>${wishGraphRange === "m" ? "1st–end" : "Sun–Sat"} · ${periodLabel}</span></div>` +
            `</div>`
          );
        };

        const showForm = wishFormOpen === null ? !list.length : wishFormOpen;
        const formToggle = `<div class="mn-toolbar" style="margin:6px 0"><div class="g-seg" style="margin:0;flex:1;min-width:210px"><button type="button" class="${wishFilter === "waiting" ? "on" : ""}" onclick="A.wcfilter('waiting')">⏳ Paused (${waiting.length})</button><button type="button" class="${wishFilter === "skipped" ? "on" : ""}" onclick="A.wcfilter('skipped')">🚫 Skipped (${skipped.length})</button><button type="button" class="${wishFilter === "bought" ? "on" : ""}" onclick="A.wcfilter('bought')">🛍 Bought (${bought.length})</button></div><button type="button" class="g-btn pri sm" onclick="A.wcform()">${showForm ? "Hide form" : "＋ Add item"}</button></div>`;

        const formHtml =
          showForm
            ? `<div class="q-form">` +
              `<div class="q-form-title">🛒 Pause before you buy</div>` +
              `<div class="q-form-row"><input id="wc_n" placeholder="What do you want to buy?" style="flex:2"><input id="wc_p" type="number" min="1" step="any" placeholder="Price (฿)" oninput="A.wcpreview()" style="flex:1;min-width:90px"><select id="wc_cat" aria-label="Shopping category" style="flex:1;min-width:115px">${SHOP_CATS.map((c) => `<option value="${esc(c)}" ${c === "General" ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>` +
              `<div id="wc_live" class="wc-live">Enter a price &amp; rate Need / Want — your <b>Should I buy?</b> score calculates automatically (at ${netDaily}฿/day spare).</div>` +
              `<div class="wc-sliders">` +
              `<label class="wc-sl-row"><span>Need ↔ Want</span><input id="wc_nw" type="range" min="0" max="100" value="60" oninput="A.wcpreview()"><b id="wc_nw_v">Want 60</b></label>` +
              `<label class="wc-sl-row"><span>Need it?</span><input id="wc_need" type="range" min="1" max="10" value="4" oninput="A.wcpreview()"><b id="wc_need_v">4/10</b></label>` +
              `<label class="wc-sl-row"><span>Want it?</span><input id="wc_want" type="range" min="1" max="10" value="6" oninput="A.wcpreview()"><b id="wc_want_v">6/10</b></label>` +
              `</div>` +
              `<div class="q-form-row"><label class="fl">Why do I want it?<div class="wc-chips" style="margin:2px 0 4px"><button type="button" onclick="A.wcpick('wc_why','On sale / FOMO',this)">On sale / FOMO</button><button type="button" onclick="A.wcpick('wc_why','Boredom / stress',this)">Boredom</button><button type="button" onclick="A.wcpick('wc_why','Aesthetic / trend',this)">Trend</button><button type="button" onclick="A.wcpick('wc_why','Replace broken item',this)">Replace broken</button></div><input id="wc_why" oninput="A.wcpreview()" placeholder="Or type why…"></label></div>` +
              `<div class="q-form-row"><label class="fl">What will I do if I got it?<div class="wc-chips" style="margin:2px 0 4px"><button type="button" onclick="A.wcpick('wc_use','Use daily',this)">Use daily</button><button type="button" onclick="A.wcpick('wc_use','Use sometimes',this)">Sometimes</button><button type="button" onclick="A.wcpick('wc_use','Probably collect dust',this)">Collect dust</button></div><input id="wc_use" oninput="A.wcpreview()" placeholder="Or type how you will use it…"></label></div>` +
              `<div class="q-form-row"><label class="fl">How will I throw it away later?<div class="wc-chips" style="margin:2px 0 4px"><button type="button" onclick="A.wcpick('wc_dispose','Sell / pass on',this)">Sell / pass on</button><button type="button" onclick="A.wcpick('wc_dispose','Donate / recycle',this)">Donate</button><button type="button" onclick="A.wcpick('wc_dispose','Landfill / clutter',this)">Trash / clutter</button></div><input id="wc_dispose" oninput="A.wcpreview()" placeholder="Or type disposal plan…"></label><button type="button" class="g-btn gold" onclick="A.wcadd()">＋ Put in Cart</button></div>` +
              `</div>`
            : "";

        const cards = shown.length
          ? `<div class="wc-grid">${shown
              .map((item) => {
                const st = wishWorkStats(
                    +item.price || 0,
                    +item.need || 1,
                    +item.want || 1,
                    item.why || "",
                    item.use || "",
                    item.dispose || "",
                    item.shouldBuy || null,
                  ),
                  statusCls =
                    item.status === "skipped"
                      ? "is-skipped"
                      : item.status === "bought"
                        ? "is-bought"
                        : st.cls,
                  itemCat = item.cat || "General",
                  isLogged = item.logged || (item.moneyId && (S.money || []).some((m) => m.id === item.moneyId));
                return (
                  `<div class="wc-card ${statusCls}">` +
                  `<div class="wc-head"><b>${esc(item.name)}</b><span class="wc-price">฿${fmtM(item.price)}</span><button type="button" class="q-ico del" onclick="A.wcdel('${item.id}')" aria-label="Delete item">${dc === "wc:" + item.id ? "?" : "🗑"}</button></div>` +
                  `<div class="wc-cat-row"><small>Category</small><select class="wc-cat-sel" aria-label="Shopping category" onchange="A.wccat('${item.id}',this.value)">${SHOP_CATS.map((c) => `<option value="${esc(c)}" ${c === itemCat ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>` +
                  `<div class="wc-verdict">${item.status === "skipped" ? `🚫 Skipped! Saved ฿${fmtM(item.price)} (+${st.netDays.toFixed(1)} spare days kept)` : item.status === "bought" ? `🛍 Bought${item.statusDate ? ` · ${esc(item.statusDate)}` : ""}` : st.verdict}</div>` +
                  `<div class="wc-work">` +
                  `<div>🕒 <b>${st.grossDays.toFixed(1)}</b> full workdays (${st.grossHrs.toFixed(1)} hrs @ ${st.w.daily}฿/day)</div>` +
                  `<div>🔥 Real cost: <strong>${st.netDays.toFixed(1)} days</strong> of leftover pay (${st.netDaily}฿/day after ${st.w.food}฿ food &amp; ${st.w.transport}฿ transport) · ≈ <b>${st.meals}</b> meals (฿50)</div>` +
                  `</div>` +
                  `<div class="wc-meters"><div class="wc-meter"><b>${item.need}/10</b>Need</div><div class="wc-meter"><b>${item.want}/10</b>Want</div><div class="wc-meter"><b>${st.shouldBuy}/10</b>Auto score</div></div>` +
                  (() => {
                    const nw = typeof item.needWant === "number" ? item.needWant : Math.round((+item.want || 5) * 10);
                    const autoRec = nw <= 35 && st.netDays <= 2 ? "Buy" : nw <= 65 && st.netDays <= 5 ? "Wait" : "Drop";
                    const curRec = item.overrideRec || autoRec;
                    return `<div class="wc-nw-bar"><label class="wc-sl-row"><span>Need (${100 - nw}) ↔ Want (${nw})</span><input type="range" min="0" max="100" value="${nw}" onchange="A.wcnw('${item.id}',this.value)"></label><div class="row" style="gap:6px;margin-top:4px"><small>Auto: <b>${autoRec}</b></small><select onchange="A.wcrec('${item.id}',this.value)" aria-label="Status override" style="width:auto;padding:3px 6px"><option value="" ${!item.overrideRec ? "selected" : ""}>Auto (${autoRec})</option><option value="Buy" ${curRec === "Buy" && item.overrideRec ? "selected" : ""}>Buy</option><option value="Wait" ${curRec === "Wait" && item.overrideRec ? "selected" : ""}>Wait</option><option value="Drop" ${curRec === "Drop" && item.overrideRec ? "selected" : ""}>Drop</option></select><button type="button" class="g-btn sm" onclick="A.wctotask('${item.id}')">→ Task</button></div></div>`;
                  })() +
                  (item.why || item.use || item.dispose
                    ? `<div class="wc-qa">` +
                      (item.why ? `<div><span>Why:</span> ${esc(item.why)}</div>` : "") +
                      (item.use ? `<div><span>If got it:</span> ${esc(item.use)}</div>` : "") +
                      (item.dispose ? `<div><span>Throw away:</span> ${esc(item.dispose)}</div>` : "") +
                      `</div>`
                    : "") +
                  `<div class="wc-acts">` +
                  (item.status === "bought"
                    ? `<span class="wc-bought-pill">🛍 Bought</span>` +
                      (isLogged
                        ? `<small class="g-sub">✓ Added to Safe Box &amp; Bought</small>`
                        : `<button type="button" class="g-btn sm gold" onclick="A.wclog('${item.id}')">💸 Log Shopping</button>`)
                    : (item.status !== "skipped"
                        ? `<button type="button" class="g-btn sm pri" onclick="A.wcstatus('${item.id}','skipped')">🚫 Skip &amp; Save</button>`
                        : `<button type="button" class="g-btn sm" onclick="A.wcstatus('${item.id}','waiting')">⏳ Back to Pause</button>`) +
                      `<button type="button" class="g-btn sm" onclick="A.wcstatus('${item.id}','bought')">🛍 Bought</button>`) +
                  `</div></div>`
                );
              })
              .join("")}</div>`
          : `<div class="g-empty"><b>🛒</b>No items in this view. Add impulse wants here before spending real workdays!</div>`;

        return topBar + vWishLineGraph() + formToggle + formHtml + cards;
      };
      const vBought = () => {
        const now = new Date();
        const y = now.getFullYear(), mo = now.getMonth();
        const sun = new Date(now);
        sun.setDate(now.getDate() - now.getDay());
        const weekStart = td(sun);
        const weekEnd = td(new Date(sun.getTime() + 6 * 864e5));
        const inRange = (dStr) => {
          const d = String(dStr || td()).slice(0, 10);
          if (boughtRange === "w") return d >= weekStart && d <= weekEnd;
          if (boughtRange === "y") return d.startsWith(`${y}-`);
          return d.startsWith(`${y}-${pad(mo + 1)}-`);
        };
        const items = ensureWishCart()
          .filter((x) => x.status === "bought" && inRange(x.statusDate || x.created))
          .map((x) => ({
            id: x.id,
            name: x.name,
            cat: x.cat || "General",
            amt: Math.max(0, +x.price || 0),
            d: x.statusDate || x.created || td(),
            why: x.why || "",
          }))
          .sort((a, b) => (b.d || "").localeCompare(a.d || ""));
        const totalSpent = items.reduce((s, x) => s + x.amt, 0);
        const catMap = new Map();
        items.forEach((x) => catMap.set(x.cat, (catMap.get(x.cat) || 0) + x.amt));
        const cats = [...catMap.entries()].map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v);
        const PIE_COLS = ["#f472b6", "#818cf8", "#34d399", "#fbbf24", "#60a5fa", "#fb923c", "#a78bfa", "#f87171", "#2dd4bf", "#a3e635"];
        const R = 36, C = 2 * Math.PI * R;
        let acc = 0;
        const pieSvg = totalSpent > 0
          ? `<svg viewBox="0 0 100 100" class="shop-pie-svg" role="img" aria-label="Bought categories pie chart">
              <circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(168,144,232,0.16)" stroke-width="18"/>
              ${cats
                .map((c, i) => {
                  const frac = c.v / totalSpent;
                  const len = frac * C;
                  const col = PIE_COLS[i % PIE_COLS.length];
                  const out = `<circle cx="50" cy="50" r="${R}" fill="none" stroke="${col}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}" transform="rotate(-90 50 50)"><title>${esc(c.k)}: ฿${fmtM(c.v)} (${(frac * 100).toFixed(1)}%)</title></circle>`;
                  acc += len;
                  return out;
                })
                .join("")}
              <text x="50" y="49" text-anchor="middle" font-size="9" class="shop-pie-lbl">Shopping</text>
              <text x="50" y="59" text-anchor="middle" font-size="10" font-weight="800" class="shop-pie-val">฿${totalSpent >= 1000 ? (totalSpent / 1000).toFixed(1) + "k" : Math.round(totalSpent)}</text>
            </svg>`
          : `<div class="shop-pie-empty">No Pause Cart purchases yet</div>`;
        const legend = cats
          .map((c, i) => {
            const pct = totalSpent > 0 ? ((c.v / totalSpent) * 100).toFixed(1) : "0.0";
            return `<div class="shop-leg-row"><i style="background:${PIE_COLS[i % PIE_COLS.length]}"></i><span>${esc(c.k)}</span><b>${pct}%</b><small>฿${fmtM(c.v)}</small></div>`;
          })
          .join("");
        const rangeLbl = boughtRange === "w" ? "This week" : boughtRange === "y" ? `${y}` : new Date(y, mo, 1).toLocaleString("en", { month: "long", year: "numeric" });
        const listToggleBar = items.length
          ? `<div class="shop-list-bar"><button type="button" class="g-btn sm" onclick="A.shopBList()">${boughtListShown ? "Hide list ▴" : `View full list (${items.length}) ▾`}</button></div>`
          : "";
        const boughtList = boughtListShown
          ? (items.length
              ? `<div class="shop-bought-list">${items
                  .map(
                    (it) =>
                      `<div class="shop-b-row"><div><b>${esc(it.name)}</b><small>${esc(it.cat)} · ${esc(it.d)}${it.why ? ` · ${esc(it.why)}` : ""}</small></div><strong>−฿${fmtM(it.amt)}</strong></div>`,
                  )
                  .join("")}</div>`
              : `<div class="g-empty"><b>🛍</b>No Pause Cart items bought in ${esc(rangeLbl)} yet.</div>`)
          : (!items.length ? `<div class="g-empty"><b>🛍</b>Mark an item as <b>🛍 Bought</b> in Pause Cart to summarize your shopping here.</div>` : "");
        return `<div class="q-top mq-top"><div class="mq-top-head"><b style="font-family:inherit;color:var(--k)">🛍 Bought Overview</b><div class="mq-rseg"><button type="button" class="${boughtRange === "w" ? "on" : ""}" onclick="A.shopBRange('w')">Weekly</button><button type="button" class="${boughtRange === "m" ? "on" : ""}" onclick="A.shopBRange('m')">Monthly</button><button type="button" class="${boughtRange === "y" ? "on" : ""}" onclick="A.shopBRange('y')">Yearly</button></div></div><small class="g-sub">${esc(rangeLbl)} · ${items.length} Pause Cart purchase${items.length === 1 ? "" : "s"}</small></div>` +
          `<div class="shop-bought-hero"><div class="shop-pie-wrap">${pieSvg}</div><div class="shop-hero-side"><div class="shop-spent-box"><span>Shopping spent (${esc(boughtRange === "w" ? "Week" : boughtRange === "y" ? "Year" : "Month")})</span><b>฿${fmtM(totalSpent)}</b><small>${cats.length} categor${cats.length === 1 ? "y" : "ies"}</small></div>${legend ? `<div class="shop-leg">${legend}</div>` : ""}</div></div>` +
          listToggleBar +
          boughtList;
      };
      const vShopping = () => {
        const pausedCount = ensureWishCart().filter(
            (x) => x.status !== "skipped" && x.status !== "bought",
          ).length,
          activeBills = ensureBills().filter((b) => !b.settled).length;
        const subTabs = `<div class="g-seg shop-sub-tabs"><button type="button" class="${shoppingSub === "pause" ? "on" : ""}" onclick="A.shopSub('pause')">⏸ Pause Cart${pausedCount ? ` (${pausedCount})` : ""}</button><button type="button" class="${shoppingSub === "bought" ? "on" : ""}" onclick="A.shopSub('bought')">🛍 Bought</button><button type="button" class="${shoppingSub === "bills" ? "on" : ""}" onclick="A.shopSub('bills')">🌿 Bills &amp; Settle${activeBills ? ` (${activeBills})` : ""}</button></div>`;
        return (
          subTabs +
          (shoppingSub === "bought"
            ? vBought()
            : shoppingSub === "bills"
              ? vBills()
              : vWishCart())
        );
      };
      const vMoney = () => {
        const activeCount = ensureBills().filter((b) => !b.settled).length,
          pausedCount = ensureWishCart().filter(
            (x) => x.status !== "skipped" && x.status !== "bought",
          ).length;
        const shopBadge = pausedCount + activeCount;
        const tabs = `<div class="g-seg tq-tabs tq-main-tabs"><button class="${moneyTab === "ledger" ? "on" : ""}" onclick="A.mtab('ledger')">💸 Expense / Income</button><button class="${moneyTab === "cart" || moneyTab === "bills" ? "on" : ""}" onclick="A.mtab('cart')">🛍 Shopping${shopBadge ? ` (${shopBadge})` : ""}</button></div>`;
        return (
          tabs +
          (moneyTab === "cart" || moneyTab === "bills"
            ? vShopping()
            : vLedger())
        );
      };
      // ---------- tasks
      const dd = (x) =>
          x ? Math.round((new Date(x) - new Date(td())) / 864e5) : 99,
        eu = (t) => {
          const d = Math.min(dd(t.dl), dd(t.pl));
          return d >= 99
            ? t.ur || 1
            : d <= 0
              ? 5
              : d <= 1
                ? 4
                : d <= 3
                  ? 3
                  : d <= 7
                    ? 2
                    : 1;
        },
        qd = (t) => {
          const i = t.im >= 3,
            u = eu(t) >= 3;
          return i && u ? 0 : i ? 1 : u ? 2 : 3;
        },
        sc = (t) => {
          const reqLv = taskEnergyLevel(t);
          const base = t.im * 3 + eu(t) * 3 - t.ef;
          const e = typeof S.energy === "number" ? S.energy : 80;
          const prof = energyProfileFor(e);
          const deadlineToday = t.dl && dd(t.dl) <= 0;
          if (!deadlineToday && reqLv > prof.maxEffort) {
            return base - 8 - (reqLv - prof.maxEffort) * 2;
          }
          if (reqLv <= prof.maxEffort) return base + 2;
          return base;
        },
        recentDone = () => (S.doneTasks || []).slice(-50);
      let taskPage = "overview",
        taskSection = "tasks",
        timelineScale = "day",
        rewardPage = "board",
        tx = null,
        selectedTaskCategory = "general",
        selectedTaskLevel = null,
        editingTaskCategory = null,
        collapsedTasks = new Set((S.tasks || []).map((task) => task.id));
      const ensureBrainDump = (state = S) => {
        if (!state.brainDump || typeof state.brainDump !== "object")
          state.brainDump = { days: {}, postits: {} };
        return state.brainDump;
      };
      const QC = ["#c9647f", "#c99a3f", "#7d7bb5", "#5a9b76"],
        QS = ["🔥 Do now", "📅 Plan", "⚡ Quick", "🍃 Later"],
        QT = ["♥", "♦", "♠", "♣"],
        RP = ["none", "daily", "weekly", "monthly", "interval"],
        RL = {
          none: "No repeat",
          daily: "Every day",
          weekly: "Every week",
          monthly: "Every month",
          interval: "Every N days",
        },
        ensureTaskCategories = () => {
          if (!Array.isArray(S.taskCategories) || !S.taskCategories.length)
            S.taskCategories = D.taskCategories.map((category) => ({ ...category }));
          else if (S.taskCategories === D.taskCategories)
            S.taskCategories = S.taskCategories.map((category) => ({ ...category }));
          const validIds = new Set(S.taskCategories.map((category) => category.id));
          S.tasks.forEach((task) => {
            if (!validIds.has(task.cat)) task.cat = S.taskCategories[0].id;
          });
          return S.taskCategories;
        },
        categoryName = (task) =>
          ensureTaskCategories().find((category) => category.id === task.cat)?.name ||
          "General",
        sl = (i, f, n) =>
          `<select onchange="A.tset('${i}','${f}',+this.value)">${[1, 2, 3, 4, 5].map((k) => `<option ${k == n ? "selected" : ""}>${k}</option>`).join("")}</select>`,
        dch = (x, l) =>
          x
            ? `<em class="${dd(x) < 0 ? "od" : ""}">${l} ${x.slice(5)}</em>`
            : "",
        tcard = (t, isSub = false) => {
          const q = qd(t),
            collapsed = collapsedTasks.has(t.id),
            timeLine = t.tstart || t.tend ? `${t.tstart || "?"}–${t.tend || "?"}` : "",
            targetDate = t.pl || t.dl || td(),
            pTitle = parentTitleOf(t),
            fullLabel = taskDisplayTitle(t),
            reqEn = taskEnergyLevel(t),
            subs = !isSub && !t.parentId ? subTasksOf(t.id) : [],
            notes = (t.no || "").trim(),
            summary = [
              pTitle ? `↳ ${pTitle}` : categoryName(t),
              `⚡${reqEn} ${ENERGY_LV_LABELS[reqEn] || ""}`.trim(),
              t.pl && `Plan ${t.pl}`,
              t.dl && `Due ${t.dl}`,
              timeLine,
              subs.length ? `${subs.length} sub-task${subs.length === 1 ? "" : "s"}` : "",
            ]
              .filter(Boolean)
              .join(" · ");
          const subAddHtml =
            !isSub && !t.parentId
              ? `<div class="tq-sub-box">
                  <div class="tq-sub-head"><b>↳ Sub-tasks</b><small>${subs.length ? `${subs.length} active` : "Split this task into schedulable steps"}</small></div>
                  <div class="tq-sub-add-row">
                    <input id="tsub-${t.id}" placeholder="Add sub-task…" onkeydown="if(event.key==='Enter')A.tsubadd('${t.id}')" aria-label="New sub-task for ${esc(t.n)}">
                    <button type="button" class="g-btn sm gold" onclick="A.tsubadd('${t.id}')">＋ Add</button>
                  </div>
                  <div class="tq-sub-time-row">
                    <label>Plan<input id="tsub-pl-${t.id}" type="date" aria-label="Sub-task plan date"></label>
                    <label>Start<input id="tsub-s-${t.id}" type="time" aria-label="Sub-task start time"></label>
                    <label>End<input id="tsub-e-${t.id}" type="time" aria-label="Sub-task end time"></label>
                  </div>
                </div>`
              : "";
          const nestedSubsHtml = subs.length
            ? `<div class="tq-sub-list">${subs.map((st) => tcard(st, true)).join("")}</div>`
            : "";
          const energyOpts = [1, 2, 3, 4, 5]
            .map(
              (lv) =>
                `<option value="${lv}" ${lv === reqEn ? "selected" : ""}>⚡${lv} ${ENERGY_LV_LABELS[lv]}</option>`,
            )
            .join("");
          const mainCard = `<div class="tc tq-card tq-task-card${collapsed ? " is-collapsed" : ""}${isSub || t.parentId ? " is-subtask" : ""}" data-task="${t.id}" data-suit="${QT[q]}" style="--qc:${QC[q]}"><div class="q-main"><div class="tq-task-head"><button class="q-chk tq-check" onclick="A.tdone('${t.id}')" aria-label="Complete task ${esc(fullLabel)}">✓</button><span class="q-suit">${isSub || t.parentId ? "↳" : QT[q]}</span><input class="tq-name" value="${esc(t.n)}" onchange="A.tset('${t.id}','n',this.value)" aria-label="Task name" title="${esc(fullLabel)}"><button type="button" class="tq-urgency-mini tq-time-link${timeLine ? " has-time" : ""}" onclick="A.openTimelineDay('${targetDate}')" title="${timeLine ? `Open ${esc(targetDate)} in Timeline (${esc(timeLine)})` : `Set time on ${esc(targetDate)} Timeline`}">⏱ ${timeLine || "No time set"}</button></div><div class="tq-collapsed-summary">${esc(summary || "No extra details")}${notes ? `<span class="tq-note-preview">📝 ${esc(notes.slice(0, 100))}${notes.length > 100 ? "…" : ""}</span>` : ""}</div><div class="tq-task-details" id="task-details-${t.id}">${pTitle ? `<div class="tq-sub-parent-tag">Main task: <b>${esc(pTitle)}</b> · shows in planner as <em>${esc(fullLabel)}</em></div>` : ""}<label class="tq-notes">Notes<textarea rows=4 oninput="this.style.height='auto';this.style.height=Math.max(96,this.scrollHeight)+'px'" onchange="A.tset('${t.id}','no',this.value)" placeholder="Write anything…">${esc(t.no)}</textarea></label><div class="tq-field-grid"><label class="fl">Category<select onchange="A.tset('${t.id}','cat',this.value)">${ensureTaskCategories().map((category) => `<option value="${category.id}" ${category.id === t.cat ? "selected" : ""}>${esc(category.name)}</option>`).join("")}</select></label><label class="fl">Plan date<input type=date value="${t.pl || ""}" onchange="A.tset('${t.id}','pl',this.value)"></label><label class="fl">Start time<input type=time value="${t.tstart || ""}" onchange="A.tset('${t.id}','tstart',this.value)"></label><label class="fl">End time<input type=time value="${t.tend || ""}" onchange="A.tset('${t.id}','tend',this.value)"></label><label class="fl">Deadline<input type=date value="${t.dl || ""}" onchange="A.tset('${t.id}','dl',this.value)"></label><label class="fl">Repeat<select onchange="A.tset('${t.id}','rp',this.value)">${RP.map((r) => `<option value=${r} ${(t.rp || "none") == r ? "selected" : ""}>${RL[r]}</option>`).join("")}</select></label>${t.rp === "interval" ? `<label class="fl">Every N days<input type=number min=1 max=3650 value="${Math.max(1, Math.min(3650, +t.rpi || 1))}" onchange="A.tset('${t.id}','rpi',this.value)"></label>` : ""}<label class="fl">Effort${sl(t.id, "ef", t.ef)}</label><label class="fl">Energy needed<select onchange="A.tset('${t.id}','energyReq',+this.value)">${energyOpts}</select></label><label class="fl">Importance${sl(t.id, "im", t.im)}</label></div><div class="tq-link-row"><button type="button" class="g-btn sm" onclick="A.openTimelineDay('${targetDate}')">🕒 Timeline</button><button type="button" class="g-btn sm" onclick="A.openPlannerDay('${targetDate}')">📅 Planner</button>${t.tstart || t.tend ? `<button type="button" class="s" onclick="A.taskUnassignTime('${t.id}')">Clear time</button>` : ""}</div>${subAddHtml}</div></div><div class="q-acts tq-acts"><button class="s tq-collapse-toggle" type="button" aria-expanded="${!collapsed}" aria-controls="task-details-${t.id}" onpointerdown="this.dataset.pointerToggle='1';event.preventDefault();A.ttoggle('${t.id}')" onclick="if(this.dataset.pointerToggle){delete this.dataset.pointerToggle;return}A.ttoggle('${t.id}')">${collapsed ? "View full" : "Finish editing"}</button><button class="q-ico del" onclick="A.tdel('${t.id}')" aria-label="Delete task ${esc(fullLabel)}">${dc == t.id ? "?" : "🗑"}</button></div></div>`;
          return nestedSubsHtml ? `<div class="tq-task-group">${mainCard}${nestedSubsHtml}</div>` : mainCard;
        };
        vTimeline = () => {
          const categories = ensureTaskCategories(),
            all = S.tasks.slice().sort((a,b) => (a.tstart||"99:99").localeCompare(b.tstart||"99:99")),
            doneList = S.doneTasks || [],
            CAT = [
              { g: "♥", c: "#c9647f" },
              { g: "♦", c: "#c99a3f" },
              { g: "♠", c: "#7d7bb5" },
              { g: "♣", c: "#5a9b76" },
            ],
            DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
            todayStr = td();
          const isTaskDoneForDay = (task, day) => {
            // A task is "done" if any done entry matches task id and was completed on that day (or generally completed)
            return doneList.some(d => (d.task?.id === task.id) && (d.completedDate === day || d.completedDate <= todayStr && (task.pl === day || task.dl === day)));
          };
          const taskStatusStyle = (task, day) => {
            const deadline = task.dl || task.pl || "";
            // if completed on that day
            if (doneList.some(d => d.task?.id === task.id && d.completedDate === day)) return 'border-left:3px solid #2e9d5a;background:#eaf7ee';
            // if deadline passed and not done
            if (deadline && deadline < todayStr && day <= todayStr) return 'border-left:3px solid #d33;background:#fff1f1';
            return '';
          };
          const chip = (t, day) => {
            const timeStr = t.tstart ? (t.tend ? `${t.tstart}–${t.tend}` : t.tstart) : "";
            const done = doneList.some(d => d.task?.id === t.id && d.completedDate === (day||todayStr));
            const overdue = t.dl && t.dl < todayStr && !doneList.some(d => d.task?.id === t.id);
            let style = "";
            if (done) style = "border:2px solid #2e9d5a;background:#eaf7ee";
            else if (overdue) style = "border:2px solid #d33;background:#fff1f1";
            return `<button class="tq-tl-chip" style="--qc:${QC[qd(t)]};${style}" onclick="A.tchip('${t.id}')" title="${esc(t.n)}${timeStr ? ' @ ' + esc(timeStr) : ''}"><span class="suit">${QT[qd(t)]}</span><b>${esc(t.n)}</b>${timeStr ? `<small class="tq-tl-time">${esc(timeStr)}</small>` : ""}${t.dl ? '<span class="due">⚑</span>' : ""}</button>`;
          };
          if (timelineScale === "day") {
            const dKey = cd || todayStr;
            const nowHour = dKey === todayStr ? new Date().getHours() : -1;
            const workCount = HRS.filter((h) => isWorkSlot(dKey, h)).length;
            const unscheduled = all.filter((t) => {
              if (t.pl === dKey && parseHourOf(t.tstart) >= 0) return false;
              return true;
            });
            const hourRows = HRS.map((h) => {
              const lbl = slotLabelFor(dKey, h);
              const isW = isWorkSlot(dKey, h);
              const isNow = h === nowHour;
              const isSel = slotSelDate === dKey && slotSelHours.has(h);
              const { active: hrTasks, done: hrDone } = tasksAtHour(dKey, h);
              const hrApts = aptsAtHour(dKey, h);
              const hasAssigned =
                hrTasks.length > 0 || hrDone.length > 0 || hrApts.length > 0 || !!String(lbl || "").trim();
              const isWorkFilled = isW && (hrTasks.length > 0 || hrDone.length > 0 || hrApts.length > 0);
              const taskCards = [
                ...hrApts.map(
                  (a) => `<div class="tl-task-chip is-apt${a.d ? " is-done" : ""}">
                    <span>📌</span>
                    <button type="button" class="tl-tk-main" onclick="${a.taskId ? `A.tchip('${a.taskId}')` : "void(0)"}" title="${esc(a.t)}"><b>${esc(a.t)}</b><small>${esc(a.time || hhLabel(h))}${a.end ? "–" + esc(a.end) : ""}</small></button>
                  </div>`,
                ),
                ...hrTasks.map((t) => {
                  const overdue = t.dl && t.dl < todayStr;
                  const label = taskDisplayTitle(t);
                  return `<div class="tl-task-chip${overdue ? " is-overdue" : ""}${t.parentId ? " is-sub" : ""}" style="--qc:${QC[qd(t)]}">
                    <button type="button" class="tl-tk-chk" onclick="A.tdone('${t.id}')" aria-label="Complete ${esc(label)}">✓</button>
                    <button type="button" class="tl-tk-main" onclick="A.tchip('${t.id}')" title="${esc(label)}"><span class="suit">${t.parentId ? "↳" : QT[qd(t)]}</span><b>${esc(label)}</b><small>${esc(t.tstart || hhLabel(h))}${t.tend ? "–" + esc(t.tend) : ""}</small></button>
                    <button type="button" class="tl-tk-x" onclick="A.taskUnassignTime('${t.id}')" title="Remove from this slot" aria-label="Unassign ${esc(label)}">×</button>
                  </div>`;
                }),
                ...hrDone.map((t) => `<div class="tl-task-chip is-done"><span>✓</span><b>${esc(taskDisplayTitle(t))}</b><small>Done</small></div>`),
              ].join("");
              const slotCat = slotCatFor(dKey, h);
              const catOpts =
                `<option value="">— Cat —</option>` +
                ensureSlotCategories()
                  .map(
                    (c) =>
                      `<option value="${esc(c.id)}" ${slotCat?.id === c.id ? "selected" : ""}>${esc(c.icon)} ${esc(c.name)}</option>`,
                  )
                  .join("");
              return `<div class="tl-hr-row${isSel ? " is-sel" : ""}${isWorkFilled ? " is-work-filled" : isW ? " is-work" : slotCat ? " is-cat" : hasAssigned ? " is-assigned" : ""}${isNow ? " is-now" : ""}"${!isW && slotCat?.color ? ` style="--dp-cat-bg:${esc(slotCat.color)}"` : ""}>
                <button type="button" class="dp-hr-btn${isSel ? " is-sel" : ""}${isWorkFilled ? " is-work-filled" : isW ? " is-work" : hasAssigned ? " is-assigned" : ""}" onclick="A.slotToggle('${dKey}',${h})" aria-pressed="${isSel}">
                  <span>${isSel ? "✓ " : ""}${hhLabel(h)}</span>
                  ${isNow ? `<em class="tl-now-tag">NOW</em>` : isWorkFilled ? `<small>🔴 Filled</small>` : isW ? `<small>🟡 Work</small>` : slotCat ? `<small>${esc(slotCat.icon)}</small>` : hasAssigned ? `<small>🟢 Assigned</small>` : ""}
                </button>
                <div class="tl-hr-body">
                  <div class="tl-hr-top">
                    <input class="tl-hr-in" value="${esc(lbl)}" placeholder="${slotCat ? `${esc(slotCat.name)}…` : "Free — tap hour to plan"}" onchange="A.psDay('${dKey}',${h},this.value)" aria-label="${hrl(h)} schedule">
                    <select class="dp-cat-sel${slotCat ? " has-cat" : ""}" onchange="A.slotSetCat('${dKey}',${h},this.value)" aria-label="Hour category ${hrl(h)}">${catOpts}</select>
                    <button type="button" class="s tl-add-btn" title="Select this slot to assign a task" onclick="A.slotPickSingle('${dKey}',${h})">＋</button>
                  </div>
                  ${taskCards ? `<div class="tl-hr-tasks">${taskCards}</div>` : ""}
                </div>
              </div>`;
            }).join("");
            const unschedHtml = unscheduled.length
              ? `<div class="card tl-unsched-box">
                  <div class="row" style="margin:0 0 6px"><b>📋 Unscheduled tasks (${unscheduled.length})</b><small class="g-sub">${workCount ? `Tap a slot above or Fit into ${workCount} work slot${workCount === 1 ? "" : "s"}` : "Mark Work Session hours first, or Fit into daytime"}</small></div>
                  <div class="tl-unsched-list">${unscheduled
                    .map(
                      (t) => {
                        const label = taskDisplayTitle(t);
                        const reqEn = taskEnergyLevel(t);
                        return `<button type="button" class="tq-tl-chip${t.parentId ? " is-sub" : ""}" style="--qc:${QC[qd(t)]}" onclick="A.taskQuickAssign('${dKey}','${t.id}')" title="Assign ${esc(label)} to selected/next free slot"><span class="suit">${t.parentId ? "↳" : QT[qd(t)]}</span><b>${esc(label)}</b><small>⚡${reqEn} ${ENERGY_LV_LABELS[reqEn]}${t.dl ? ` · due ${t.dl.slice(5)}` : ""}</small></button>`;
                      },
                    )
                    .join("")}</div>
                </div>`
              : "";
            return `<div class="g-seg tq-tabs"><button class="on">Daily (hour-by-hour)</button><button onclick="A.tscale('week')">Weekly</button><button onclick="A.tscale('month')">Monthly</button></div>
              <div class="card tl-day-head">
                <div class="row" style="margin:0;flex-wrap:wrap;gap:6px">
                  <button type="button" class="g-btn sm" onclick="A.tlDayShift(-1)" aria-label="Previous day">◀</button>
                  <input type="date" value="${dKey}" onchange="A.day(this.value)" style="max-width:155px">
                  <button type="button" class="g-btn sm" onclick="A.tlDayShift(1)" aria-label="Next day">▶</button>
                  ${dKey !== todayStr ? `<button type="button" class="g-btn sm" onclick="A.day('${todayStr}')">Today</button>` : ""}
                  <button type="button" class="g-btn sm" style="margin-left:auto" onclick="A.open('cal');A.day('${dKey}');A.calTab('schedule')">📅 Calendar</button>
                </div>
                ${energySliderHtml("tl-energy-lbl", true)}
                <div class="dp-quick-bar" style="margin:4px 0 0">
                  <small><b>${workCount}</b> work session${workCount === 1 ? "" : "s"} · tap hours to select 1 or more</small>
                  <div class="dp-qbtns">
                    <button type="button" class="s" onclick="A.slotSelPreset('${dKey}',9,12)">9–12</button>
                    <button type="button" class="s" onclick="A.slotSelPreset('${dKey}',13,17)">13–17</button>
                    <button type="button" class="s" onclick="A.slotSelPreset('${dKey}',18,21)">18–21</button>
                    <button type="button" class="g-btn sm ${slotCatMgrOpen ? "pri" : ""}" onclick="A.slotCatMgr()">🏷 Categories</button>
                  </div>
                </div>
              </div>
              ${renderSlotCatMgr()}
              ${renderSlotActionBar(dKey)}
              ${unschedHtml}
              <div class="tl-hr-grid">${hourRows}</div>`;
          }
          if (timelineScale === "week") {
            // start from Sunday of current week
            const now = new Date();
            const dow = now.getDay(); // 0 Sun .. 6 Sat
            const start = new Date(now);
            start.setDate(now.getDate() - dow); // Sunday
            const buckets = [...Array(7)].map((_, i) => {
              const d = new Date(start);
              d.setDate(start.getDate() + i);
              const key = td(d);
              return { key, label: DOW[d.getDay()], sub: key.slice(5) };
            });
            const rows = buckets.map(b => {
              const dayTasks = all.filter(t => (t.pl || t.dl) === b.key).sort((a,b)=> (a.tstart||"99:99").localeCompare(b.tstart||"99:99"));
              const items = dayTasks.length ? dayTasks.map(t => {
                const done = doneList.some(d => d.task?.id === t.id && d.completedDate === b.key);
                const overdue = t.dl && t.dl < todayStr && b.key <= todayStr && !done;
                const style = done ? 'border-left:3px solid #2e9d5a;background:#eaf7ee' : (overdue ? 'border-left:3px solid #d33;background:#fff1f1' : '');
                return `<div class="row" style="margin:4px 0;align-items:flex-start;${style}padding:4px 6px;border-radius:6px"><span class="tq-urgency-mini" style="min-width:90px">${t.tstart ? (t.tend ? `${t.tstart}–${t.tend}` : t.tstart) : "—"}</span><div style="flex:1"><b>${t.parentId ? "↳ " : ""}${esc(taskDisplayTitle(t))}</b><div class="g-sub">${esc(categoryName(t))}${done?' · ✅ done':''}${overdue?' · ⚠ overdue':''}</div></div>${done ? "" : `<button class="g-btn sm gold" onclick="A.tdone('${t.id}')">✓</button>`}<button class="g-btn sm" onclick="A.tchip('${t.id}')">Open</button></div>`;
              }).join("") : `<small class="g-sub">No tasks</small>`;
              const isToday = b.key === todayStr;
              return `<div class="card" style="margin:6px 0;${isToday?'border-color:var(--r)':''}"><div class="row" style="margin:0 0 4px"><button type="button" class="tl-day-jump" onclick="A.openTimelineDay('${b.key}')" title="Open ${esc(b.key)} hour-by-hour"><b>${b.label}${isToday?' (Today)':''}</b> <span class="g-sub">${b.sub}</span></button><button type="button" class="g-btn sm" onclick="A.openTimelineDay('${b.key}')">🕒 Hours</button></div>${items}</div>`;
            }).join("");
            return `<div class="g-seg tq-tabs"><button onclick="A.tscale('day')">Daily</button><button class="on">Weekly</button><button onclick="A.tscale('month')">Monthly</button></div>
              <div class="g-sub" style="margin:6px 0">Week (Sun–Sat). Green = done that day, red = overdue (past deadline, not done). Shows this week (and past days) so you can see if finished.</div>
              ${rows}`;
          }
          // monthly
          const now = new Date();
          const y = now.getFullYear(), mo = now.getMonth();
          const daysInMonth = new Date(y, mo + 1, 0).getDate();
          const buckets = [...Array(daysInMonth)].map((_, i) => {
            const d = i + 1;
            const key = `${y}-${pad(mo+1)}-${pad(d)}`;
            const dow = DOW[new Date(key+"T12:00:00").getDay()];
            return { key, label: `${dow} ${pad(d)}`, sub: key };
          });
          const rows = buckets.map(b => {
            const dayTasks = all.filter(t => (t.pl || t.dl) === b.key).sort((a,b)=> (a.tstart||"99:99").localeCompare(b.tstart||"99:99"));
            if (!dayTasks.length) return "";
            const items = dayTasks.map(t => {
              const done = doneList.some(d => d.task?.id === t.id && d.completedDate === b.key);
              const overdue = t.dl && t.dl < todayStr && b.key <= todayStr && !done;
              const style = done ? 'border-left:3px solid #2e9d5a;background:#eaf7ee' : (overdue ? 'border-left:3px solid #d33;background:#fff1f1' : '');
              return `<div class="row" style="margin:4px 0;align-items:flex-start;${style}padding:4px 6px;border-radius:6px"><span class="tq-urgency-mini" style="min-width:90px">${t.tstart ? (t.tend ? `${t.tstart}–${t.tend}` : t.tstart) : "—"}</span><div style="flex:1"><b>${t.parentId ? "↳ " : ""}${esc(taskDisplayTitle(t))}</b><div class="g-sub">${esc(categoryName(t))}${done?' · ✅ done':''}${overdue?' · ⚠ overdue':''}</div></div>${done ? "" : `<button class="g-btn sm gold" onclick="A.tdone('${t.id}')">✓</button>`}<button class="g-btn sm" onclick="A.tchip('${t.id}')">Open</button></div>`;
            }).join("");
            const isToday = b.key === todayStr;
            return `<div class="card" style="margin:6px 0;${isToday?'border-color:var(--r)':''}"><div class="row" style="margin:0 0 4px"><button type="button" class="tl-day-jump" onclick="A.openTimelineDay('${b.key}')" title="Open ${esc(b.key)} hour-by-hour"><b>${b.label}${isToday?' (Today)':''}</b> <span class="g-sub">${b.sub}</span></button><button type="button" class="g-btn sm" onclick="A.openTimelineDay('${b.key}')">🕒 Hours</button></div>${items}</div>`;
          }).join("");
          return `<div class="g-seg tq-tabs"><button onclick="A.tscale('day')">Daily</button><button onclick="A.tscale('week')">Weekly</button><button class="on">Monthly (${now.toLocaleString('en',{month:'long',year:'numeric'})})</button></div>
            <div class="g-sub" style="margin:6px 0">This month: days with planned tasks. Green = done that day, red = overdue (past deadline, not done).</div>
            ${rows || '<div class="g-empty"><b>♠</b>No planned tasks this month.</div>'}`;
        },
        doneCard = (x) =>
          `<div class="tc tq-card tq-done" data-suit="♦"><button class="q-chk" aria-label="Completed task">✓</button><div class="q-main"><div class="q-title"><span class="q-suit">♦</span><span class="t">${esc(taskDisplayTitle(x.task))}</span></div><div class="q-meta"><span>Done ${esc(x.completedDate)}</span><span>+${x.points || 0} pts</span></div></div><div class="q-acts"><button class="q-ico" title="Undo" aria-label="Undo completed task" onclick="A.tundo('${x.cid}')">↶</button></div></div>`,
        claimedCard = (x) =>
          `<div class="tc tq-card tq-done tq-claimed" data-suit="♦"><span class="q-chk" aria-hidden="true">✓</span><div class="q-main"><div class="q-title"><span class="q-suit">♦</span><span class="t">${esc(x.reward.n)}</span></div><div class="q-meta"><span>Claimed ${esc(x.claimedDate)}</span><span>−${x.reward.c} pts</span></div></div><div class="q-acts"><button class="q-ico" title="Undo claim" aria-label="Undo claimed reward" onclick="A.runclaim('${x.cid}')">↶</button></div></div>`,
        vTask = () => {
          const categories = ensureTaskCategories();
          const all = [...S.tasks].sort(
              (a, b) => qd(a) - qd(b) || sc(b) - sc(a),
            ),
            done = recentDone().sort((a, b) => b.completedAt - a.completedAt),
            categoryTasks = (category) => all.filter((task) => task.cat === category.id),
            activeCategory = categories.find((category) => category.id === selectedTaskCategory) || categories[0],
            importanceBands = [
              { key: "low", label: "1–2 · Low", match: (task) => +task.im <= 2 },
              { key: "med", label: "3 · Medium", match: (task) => +task.im === 3 },
              { key: "high", label: "4 · High", match: (task) => +task.im === 4 },
              { key: "top", label: "5 · Top", match: (task) => +task.im >= 5 },
            ];
          const activeBand = selectedTaskLevel
            ? importanceBands.find((b) => b.key === selectedTaskLevel)
            : null;
          const levelFilteredTasks = activeBand
            ? all.filter(activeBand.match)
            : [];
          const levelPanelHtml = activeBand
            ? `<div class="tq-level-panel">
                <div class="row" style="margin:0 0 8px"><b>${activeBand.label} (${levelFilteredTasks.length})</b><button type="button" class="g-btn sm" onclick="A.tlevel(null)">Clear filter ✕</button></div>
                ${levelFilteredTasks.length ? `<div class="gal tq-task-list">${levelFilteredTasks.map((t) => tcard(t, false)).join("")}</div>` : `<small class="g-sub">No active tasks at this importance level.</small>`}
              </div>`
            : "";
          const rewards = (S.rewards || []),
            claimedRewards = (S.claimedRewards || []).slice(-50).reverse();
          const CAT_COLS = ["#f472b6", "#818cf8", "#34d399", "#fbbf24", "#60a5fa", "#fb923c", "#a78bfa", "#2dd4bf"];
          const catStats = categories.map((category, index) => {
            const tasks = categoryTasks(category);
            return { category, tasks, count: tasks.length, col: CAT_COLS[index % CAT_COLS.length] };
          });
          const catTotalTasks = all.length;
          const CR = 36, CC = 2 * Math.PI * CR;
          let cAcc = 0;
          const catPieSvg = catTotalTasks > 0
            ? `<svg viewBox="0 0 100 100" class="shop-pie-svg" role="img" aria-label="Tasks by category chart">
                <circle cx="50" cy="50" r="${CR}" fill="none" stroke="rgba(168,144,232,0.16)" stroke-width="18"/>
                ${catStats
                  .filter((c) => c.count > 0)
                  .map((c) => {
                    const frac = c.count / catTotalTasks;
                    const len = frac * CC;
                    const out = `<circle cx="50" cy="50" r="${CR}" fill="none" stroke="${c.col}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${CC.toFixed(2)}" stroke-dashoffset="${(-cAcc).toFixed(2)}" transform="rotate(-90 50 50)"><title>${esc(c.category.name)}: ${c.count} (${(frac * 100).toFixed(1)}%)</title></circle>`;
                    cAcc += len;
                    return out;
                  })
                  .join("")}
                <text x="50" y="49" text-anchor="middle" font-size="9" class="shop-pie-lbl">Tasks</text>
                <text x="50" y="59" text-anchor="middle" font-size="11" font-weight="800" class="shop-pie-val">${catTotalTasks}</text>
              </svg>`
            : `<div class="shop-pie-empty">No active tasks yet</div>`;
          const catHero = `<div class="shop-bought-hero tq-cat-hero">
            <div class="shop-pie-wrap">${catPieSvg}</div>
            <div class="shop-hero-side">
              <div class="shop-spent-box"><span>Category Overview</span><b>${catTotalTasks} Task${catTotalTasks === 1 ? "" : "s"}</b><small>${categories.length} categor${categories.length === 1 ? "y" : "ies"}</small></div>
              <div class="shop-leg">${catStats
                .map((c) => {
                  const pct = catTotalTasks > 0 ? ((c.count / catTotalTasks) * 100).toFixed(0) : "0";
                  return `<button type="button" class="shop-leg-row tq-cat-leg-btn" onclick="A.tcatopen('${c.category.id}')"><i style="background:${c.col}"></i><span>${esc(c.category.name)}</span><b>${pct}%</b><small>${c.count}</small></button>`;
                })
                .join("")}</div>
            </div>
          </div>`;
          const overview = `<div class="tq-priority-board"><div class="row" style="margin:0"><h4>Importance at a glance</h4><small style="color:#71636a">Tap a box to view tasks</small></div><div class="tq-priority-grid">${importanceBands.map((band) => {
            const cnt = all.filter(band.match).length;
            const on = selectedTaskLevel === band.key;
            return `<button type="button" class="tq-priority-note${on ? " on" : ""}" onclick="A.tlevel('${band.key}')" aria-pressed="${on}"><small>${band.label}</small><b>${cnt}</b><span>active task${cnt === 1 ? "" : "s"}</span></button>`;
          }).join("")}</div>${levelPanelHtml}</div><div class="tq-category-board"><div class="tq-category-heading"><h4>Categories</h4><span>${all.length} active task${all.length === 1 ? "" : "s"} across ${categories.length} categor${categories.length === 1 ? "y" : "ies"}</span></div>${catHero}<div class="tq-cat-box-grid">${catStats.map(({ category, tasks, count, col }) => {
            const pct = catTotalTasks > 0 ? Math.round((count / catTotalTasks) * 100) : 0;
            return `<div class="tq-cat-box" style="--catc:${col}">
              <div class="tq-cat-box-top">
                <button type="button" class="tq-cat-box-head" onclick="A.tcatopen('${category.id}')">
                  <i class="tq-cat-dot" style="background:${col}"></i>
                  <div class="tq-cat-title-wrap"><b>${esc(category.name)}</b><small>${count} task${count === 1 ? "" : "s"} · ${pct}%</small></div>
                </button>
                <div class="tq-cat-box-acts">
                  <button type="button" class="q-ico" onclick="A.tcatedit('${category.id}')" aria-label="Rename ${esc(category.name)}">✎</button>
                  <button type="button" class="q-ico del" onclick="A.tcatdel('${category.id}')" aria-label="Delete ${esc(category.name)}">${dc === "category:" + category.id ? "?" : "×"}</button>
                </div>
              </div>
              <div class="tq-cat-bar"><i style="width:${pct}%;background:${col}"></i></div>
              <button type="button" class="tq-cat-box-body" onclick="A.tcatopen('${category.id}')">
                ${tasks.length ? `<ul>${tasks.slice(0, 4).map((task) => `<li>${task.parentId ? "↳ " : ""}${esc(taskDisplayTitle(task))}</li>`).join("")}${tasks.length > 4 ? `<li class="more">+${tasks.length - 4} more…</li>` : ""}</ul>` : `<p class="empty">No active tasks — tap to add</p>`}
              </button>
              ${editingTaskCategory === category.id ? `<div class="tq-cat-rename"><input id="tcr${category.id}" aria-label="New category name" value="${esc(category.name)}" onkeydown="if(event.key==='Enter'){event.preventDefault();A.tcatrename('${category.id}');}"><button type="button" class="g-btn sm pri" onclick="A.tcatrename('${category.id}')">Save</button></div>` : ""}
            </div>`;
          }).join("")}</div><div class="tq-add-category"><input id=tcn placeholder="New category name" onkeydown="event.key=='Enter'&&A.tcatadd()"><button class="g-btn gold" onclick="A.tcatadd()">＋ Add category</button></div></div>`;
          const activeCatTasks = categoryTasks(activeCategory);
          const activeCatIds = new Set(activeCatTasks.map((t) => t.id));
          const notebookRoots = activeCatTasks.filter(
            (t) => !t.parentId || !activeCatIds.has(t.parentId),
          );
          const notebook = `<div class="tq-notebook-heading"><button class="s" onclick="A.tpage('overview')">← All categories</button><h4>${esc(activeCategory.name)} notebook</h4><span>${activeCatTasks.length} active</span></div><div class="q-form tq-add"><div class="q-form-title">＋ Add to ${esc(activeCategory.name)}</div><div class="q-form-row"><input id=tn placeholder="Type a task, then press Enter" onkeydown="event.key=='Enter'&&A.tadd()"><button class="g-btn gold" onclick="A.tnew()">＋ New Task</button></div><div class="tq-add-time-row"><label class="tq-add-field">Plan date<input id=tpl type=date aria-label="Plan date"></label><label class="tq-add-field">Start<input id=tstart type=time aria-label="Start time"></label><label class="tq-add-field">End<input id=tend type=time aria-label="End time"></label></div><small class="tq-add-hint">Optional — setting a time links this task to Calendar Daily Planner &amp; Timeline.</small></div><div class="gal tq-task-list">${notebookRoots.map((t) => tcard(t, false)).join("")}</div>${activeCatTasks.length ? "" : '<div class="g-empty"><b>♠</b>This notebook is empty. Add a task to get started.</div>'}`;
          // done summary graph
          const dayCounts = {};
          done.forEach((x) => { const k = x.completedDate || "Unknown"; dayCounts[k] = (dayCounts[k] || 0) + 1; });
          const dayKeys = Object.keys(dayCounts).sort().slice(-14);
          const maxCount = Math.max(1, ...dayKeys.map(k => dayCounts[k]));
          const graphBars = dayKeys.map(k => `<div class="tq-done-bar" title="${esc(k)}: ${dayCounts[k]}"><div class="tq-done-bar-fill" style="height:${Math.round((dayCounts[k]/maxCount)*60)+8}px"></div><small>${esc(k.slice(5))}</small></div>`).join("");
          const doneSummary = `<div class="card" style="margin-bottom:10px"><div class="row" style="margin:0 0 6px"><b>Completed (last ${dayKeys.length || 0} days)</b><button class="g-btn sm" onclick="A.toggleDoneExpand()">${window.__doneExpand ? "Hide list" : "Expand list"}</button></div><div class="tq-done-chart">${graphBars || '<small class="g-sub">No completed tasks yet.</small>'}</div><div class="g-sub">Total shown: ${done.length} (most recent first)</div></div>`;
          // Notes corner state & renderer inside Desk (Normal, Bullets, Tickable To-do, Long)
          const noteKindMeta = {
            quick: { lbl: "Normal", hint: "Normal note" },
            bullet: { lbl: "Bullets", hint: "Bullet points" },
            todo: { lbl: "To-do", hint: "To-do list" },
            long: { lbl: "Long", hint: "Long note" },
          };
          const ensureNoteItems = (n) => {
            if (Array.isArray(n.items) && n.items.length) return n.items;
            const lines = String(n.body || "")
              .split(/\r?\n/)
              .map((s) => s.replace(/^\s*(?:[-*•]|\[[ xX]?\])\s*/, "").trim())
              .filter(Boolean);
            return lines.map((text) => ({ id: id(), text, done: false }));
          };
          const noteCardHtml = (n, editingId) => {
            const isEdit = editingId === n.id,
              kind = noteKindMeta[n.kind] ? n.kind : "quick",
              dateLabel = td(new Date(n.updatedAt || n.createdAt || Date.now())),
              items = kind === "bullet" || kind === "todo" ? ensureNoteItems(n) : [];
            if (isEdit) {
              return `<div class="nc-card${n.pinned ? " is-pinned" : ""}">
                <div class="nc-head">
                  <div class="g-seg nc-kind-seg" style="margin:0">
                    <button type="button" class="${kind === "quick" ? "on" : ""}" onclick="A.nsetkind('${n.id}','quick')">Normal</button>
                    <button type="button" class="${kind === "bullet" ? "on" : ""}" onclick="A.nsetkind('${n.id}','bullet')">Bullets</button>
                    <button type="button" class="${kind === "todo" ? "on" : ""}" onclick="A.nsetkind('${n.id}','todo')">To-do</button>
                    <button type="button" class="${kind === "long" ? "on" : ""}" onclick="A.nsetkind('${n.id}','long')">Long</button>
                  </div>
                  <button type="button" class="g-btn sm pri" onclick="A.nedit(null)">Done</button>
                </div>
                <input value="${esc(n.title || "")}" placeholder="Title (optional)" oninput="A.nset('${n.id}','title',this.value,true)">
                ${
                  kind === "bullet" || kind === "todo"
                    ? `<div class="nc-edit-items">
                        ${(n.items || ensureNoteItems(n))
                          .map(
                            (it, idx) => `<div class="nc-draft-row">
                              <span class="nc-draft-mark">${kind === "todo" ? (it.done ? "☑" : "☐") : "•"}</span>
                              <input value="${esc(it.text || "")}" placeholder="Item ${idx + 1}" oninput="A.nitemset('${n.id}','${it.id}',this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();A.nitemadd('${n.id}');}">
                              <button type="button" class="s" onclick="A.nitemdel('${n.id}','${it.id}')" aria-label="Remove item">✕</button>
                            </div>`,
                          )
                          .join("")}
                        <button type="button" class="g-btn sm" onclick="A.nitemadd('${n.id}')">＋ Add item</button>
                      </div>`
                    : `<textarea rows="${kind === "long" ? 5 : 2}" oninput="A.nset('${n.id}','body',this.value,true)">${esc(n.body || "")}</textarea>`
                }
              </div>`;
            }
            const todoDoneCount = kind === "todo" ? items.filter((x) => x.done).length : 0,
              metaLbl =
                kind === "todo" && items.length
                  ? `To-do · ${todoDoneCount}/${items.length}`
                  : noteKindMeta[kind].hint;
            const bodyHtml =
              kind === "todo"
                ? `<div class="nc-todo-list">${
                    items.length
                      ? items
                          .map(
                            (it) => `<label class="nc-todo-row${it.done ? " is-done" : ""}">
                              <input type="checkbox" ${it.done ? "checked" : ""} onchange="A.ntodo('${n.id}','${it.id}',this.checked)">
                              <span>${esc(it.text)}</span>
                            </label>`,
                          )
                          .join("")
                      : `<small class="g-sub">Empty checklist — tap Edit to add items.</small>`
                  }</div>`
                : kind === "bullet"
                  ? `<ul class="nc-bullets">${
                      items.length
                        ? items.map((it) => `<li>${esc(it.text)}</li>`).join("")
                        : `<li>Empty bullet note</li>`
                    }</ul>`
                  : `<div class="nc-body">${esc(n.body || "")}</div>`;
            return `<div class="nc-card${n.pinned ? " is-pinned" : ""}">
              <div class="nc-head">
                <span class="nc-meta">${n.pinned ? "Pinned · " : ""}${esc(metaLbl)} · ${esc(dateLabel)}</span>
                <div class="nc-acts">
                  <button type="button" class="s" onclick="A.npin('${n.id}')" title="${n.pinned ? "Unpin" : "Pin"}">${n.pinned ? "📌 Pinned" : "Pin"}</button>
                  <button type="button" class="s" onclick="A.nedit('${n.id}')">Edit</button>
                  <button type="button" class="s" onclick="A.ntotask('${n.id}')" title="Turn into task">→ Task</button>
                  <button type="button" class="q-ico del" onclick="A.ndel('${n.id}')" aria-label="Delete note">${dc === "note:" + n.id ? "?" : "🗑"}</button>
                </div>
              </div>
              ${n.title ? `<b class="nc-title">${esc(n.title)}</b>` : ""}
              ${bodyHtml}
            </div>`;
          };
          const filteredNotes = () => {
            const notes = ensureNotesList()
                .slice()
                .sort(
                  (a, b) =>
                    (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) ||
                    (b.updatedAt || 0) - (a.updatedAt || 0),
                ),
              q = (window.__notesSearch || "").trim().toLowerCase(),
              kindFilter = window.__notesKindFilter || "all";
            return notes.filter((n) => {
              const kind = noteKindMeta[n.kind] ? n.kind : "quick";
              if (kindFilter !== "all" && kind !== kindFilter) return false;
              if (!q) return true;
              const itemsText = Array.isArray(n.items)
                ? n.items.map((x) => x.text || "").join(" ").toLowerCase()
                : "";
              return (
                (n.title || "").toLowerCase().includes(q) ||
                (n.body || "").toLowerCase().includes(q) ||
                itemsText.includes(q)
              );
            });
          };
          window.__buildNotesGridHtml = () => {
            const filtered = filteredNotes(),
              editingId = window.__notesEditingId || null,
              q = (window.__notesSearch || "").trim();
            return filtered.length
              ? filtered.map((n) => noteCardHtml(n, editingId)).join("")
              : `<div class="g-empty"><b>📝</b>${q ? "No notes match that search." : "No notes yet — pick a template above or keep a Mind Dump."}</div>`;
          };
          const renderNotesCorner = () => {
            const notes = ensureNotesList(),
              kindFilter = window.__notesKindFilter || "all",
              newKind = noteKindMeta[window.__notesNewKind] ? window.__notesNewKind : "quick";
            if (!Array.isArray(window.__noteDraftItems) || !window.__noteDraftItems.length) {
              window.__noteDraftItems = [
                { id: id(), text: "", done: false },
                { id: id(), text: "", done: false },
              ];
            }
            const cardsHtml = window.__buildNotesGridHtml();
            const isListTemplate = newKind === "bullet" || newKind === "todo";

            return `<div class="nc-toolbar">
                <input id="notes-search" type="search" value="${esc(window.__notesSearch || "")}" placeholder="Search normal, bullets, to-do & long notes…" oninput="A.nsearch(this.value)">
                <div class="g-seg nc-kind-seg" style="margin:0">
                  <button type="button" class="${kindFilter === "all" ? "on" : ""}" onclick="A.nfilter('all')">All (${notes.length})</button>
                  <button type="button" class="${kindFilter === "quick" ? "on" : ""}" onclick="A.nfilter('quick')">Normal</button>
                  <button type="button" class="${kindFilter === "bullet" ? "on" : ""}" onclick="A.nfilter('bullet')">Bullets</button>
                  <button type="button" class="${kindFilter === "todo" ? "on" : ""}" onclick="A.nfilter('todo')">To-do</button>
                  <button type="button" class="${kindFilter === "long" ? "on" : ""}" onclick="A.nfilter('long')">Long</button>
                </div>
              </div>
              <div class="q-form tq-add">
                <div class="row" style="margin:0 0 6px;flex-wrap:wrap;gap:6px">
                  <span style="font-size:12px;font-weight:700;color:#6b5e78">Template</span>
                  <div class="g-seg nc-kind-seg" style="margin:0;flex:1">
                    <button type="button" class="${newKind === "quick" ? "on" : ""}" onclick="A.nnewkind('quick')">📝 Normal</button>
                    <button type="button" class="${newKind === "bullet" ? "on" : ""}" onclick="A.nnewkind('bullet')">• Bullets</button>
                    <button type="button" class="${newKind === "todo" ? "on" : ""}" onclick="A.nnewkind('todo')">☑ To-do</button>
                    <button type="button" class="${newKind === "long" ? "on" : ""}" onclick="A.nnewkind('long')">📄 Long</button>
                  </div>
                </div>
                ${newKind !== "quick" ? `<div class="q-form-row"><input id="nn-title" value="${esc(window.__noteDraftTitle || "")}" oninput="window.__noteDraftTitle=this.value" placeholder="Title (optional)"></div>` : ""}
                ${
                  isListTemplate
                    ? `<div class="nc-draft-list">
                        ${window.__noteDraftItems
                          .map(
                            (it, idx) => `<div class="nc-draft-row">
                              <span class="nc-draft-mark">${newKind === "todo" ? "☐" : "•"}</span>
                              <input id="nn-item-${idx}" value="${esc(it.text || "")}" placeholder="${newKind === "todo" ? `To-do item ${idx + 1}…` : `Bullet point ${idx + 1}…`}" oninput="A.ndraftSet(${idx},this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();A.ndraftAdd(${idx});}">
                              ${window.__noteDraftItems.length > 1 ? `<button type="button" class="s" onclick="A.ndraftDel(${idx})" aria-label="Remove line">✕</button>` : ""}
                            </div>`,
                          )
                          .join("")}
                        <div class="row" style="margin:4px 0 0;justify-content:flex-start;gap:6px">
                          <button type="button" class="g-btn sm" onclick="A.ndraftAdd()">＋ Add line</button>
                        </div>
                      </div>`
                    : `<div class="q-form-row"><textarea id="nn-body" rows="${newKind === "long" ? 5 : 2}" oninput="window.__noteDraftBody=this.value" placeholder="${newKind === "long" ? "Write a detailed long note…" : "Jot a normal quick note…"}">${esc(window.__noteDraftBody || "")}</textarea></div>`
                }
                <div class="q-form-acts"><button type="button" class="g-btn pri sm" onclick="A.nadd()">＋ Save ${noteKindMeta[newKind].lbl.toLowerCase()} note</button></div>
              </div>
              <div id="notes-list-grid" class="nc-list">${cardsHtml}</div>`;
          };

          const notesCount = ensureNotesList().length;
          if (taskSection === "brain") taskSection = "tasks";
          return (
            `<div class="q-top tq-top"><div class="q-top-row"><div class="q-day">${taskSection == "tasks" ? "TASKS" : taskSection == "notes" ? "NOTES" : "REWARDS"} <small>notebook</small></div><small>${taskSection == "tasks" ? `${all.length} active · ${done.length} done` : taskSection == "notes" ? `${notesCount} saved note${notesCount === 1 ? "" : "s"}` : `${rewards.length} available · ${claimedRewards.length} claimed`}</small></div><div class="g-bar lt"><i style="width:${taskSection == "tasks" ? (all.length ? Math.min(100, (done.length / (done.length + all.length)) * 100) : 100) : taskSection == "notes" ? 100 : (rewards.length ? Math.min(100, (claimedRewards.length / (rewards.length + claimedRewards.length)) * 100) : 100)}%"></i></div><div class="tq-summary"><span>Points <b>${S.pts}</b></span><span>Rewards claimed <b>${S.claimed}</b></span></div>${taskSection === "tasks" ? `<details class="tq-advanced"><summary>⚙ Schedule &amp; Scoring · Energy ${S.energy ?? 80}%</summary><div class="tq-advanced-body">${energySliderHtml("task-energy-lbl", true)}<small style="display:block;margin-top:4px;opacity:.9">Slide Energy to automatically re-slot tasks into your available Work Session hours.</small></div></details>` : ""}</div><div class="g-seg tq-tabs tq-main-tabs"><button class="${taskSection == "tasks" ? "on" : ""}" onclick="A.tsection('tasks')">♠ Tasks</button><button class="${taskSection == "notes" ? "on" : ""}" onclick="A.tsection('notes')">📝 Notes${notesCount ? ` (${notesCount})` : ""}</button><button class="${taskSection == "rewards" ? "on" : ""}" onclick="A.tsection('rewards')">♦ Rewards</button></div>` +
            (taskSection == "notes"
              ? renderNotesCorner()
              : taskSection == "rewards"
              ? `<div class="g-seg tq-tabs"><button class="${rewardPage == "board" ? "on" : ""}" onclick="A.rpage('board')">Reward board (${rewards.length})</button><button class="${rewardPage == "claimed" ? "on" : ""}" onclick="A.rpage('claimed')">✓ Claimed (${claimedRewards.length})</button></div>` +
                (rewardPage == "claimed"
                  ? `<div class=gal>${claimedRewards.map(claimedCard).join("")}</div>` +
                    (claimedRewards.length ? "" : `<div class="g-empty"><b>♦</b>No rewards claimed yet.</div>`)
                  : `<div class="q-form tq-add"><div class="q-form-title">♦ Add a Reward</div><div class="q-form-row"><input id=rn placeholder="Reward name"><input id=rc type=number min=1 placeholder="Cost in points"><button class="g-btn gold" onclick="A.radd()">＋ Add</button></div></div><div class=gal>` +
                rewards
                  .map((r) => {
                    const ok = S.pts >= r.c;
                    return `<div class="tc tq-card tq-reward" data-suit="♦" style="--qc:#d9a93b"><button class="q-chk tq-check" aria-label="Reward">✓</button><div class="q-main"><div class="q-title"><span class="q-suit">♦</span><span class="t">${esc(r.n)}</span><span class="q-fire">${r.c} pts</span></div><div class="g-bar tq-progress"><i style="width:${Math.min(100, (S.pts / r.c) * 100)}%"></i></div><div class="q-form-acts"><button class="g-btn sm ${ok ? "gold" : ""}" ${ok ? "" : "disabled"} onclick="A.rclaim('${r.id}')">${ok ? "Claim" : r.c - S.pts + " to go"}</button></div></div><div class="q-acts"><button class="q-ico del" onclick="A.rdel('${r.id}')">🗑</button></div></div>`;
                  })
                  .join("") +
                `</div>` +
                (rewards.length ? "" : `<div class="g-empty"><b>♦</b>Add a reward you want to earn.</div>`))
              : `<div class="g-seg tq-tabs tq-page-tabs"><button class="${taskPage === "overview" || taskPage === "category" ? "on" : ""}" onclick="A.tpage('overview')">📖 Overview</button><button class="${taskPage === "timeline" ? "on" : ""}" onclick="A.tpage('timeline')">🗓 Timeline</button><button class="${taskPage === "done" ? "on" : ""}" onclick="A.tpage('done')">✓ Completed (${done.length})</button></div>` +
                (taskPage === "timeline"
                  ? vTimeline()
                  : taskPage === "done"
                    ? doneSummary + (window.__doneExpand ? `<div class=gal>${done.map(doneCard).join("")}</div>` : `<div class="g-sub">Click "Expand list" to view all completed entries.</div>`) + (done.length ? "" : `<div class="g-empty"><b>♥</b>No completed tasks to undo.</div>`)
                    : taskPage === "category"
                      ? notebook
                      : overview))
          );
        };
      // ---------- timer / tv / radio
      const fmt = (n) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`,
        dur = (k) => Math.max(1, +(S.timer?.[k] || (k == "f" ? 25 : 5))) * 60;
      let T = { m: "f", left: dur("f"), run: 0, end: 0, iv: 0 },
        ac = null;
      const oscillatorChime = () => {
        try {
          const C = window.AudioContext || window.webkitAudioContext;
          if (!C) return;
          ac = ac || new C();
          if (ac.state == "suspended") ac.resume();
          const c = ac;
          [880, 1100, 1320].forEach((hz, i) => {
            const t = c.currentTime + i * 0.22,
              o = c.createOscillator(),
              g = c.createGain();
            o.type = "sine";
            o.frequency.value = hz;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
            o.connect(g);
            g.connect(c.destination);
            o.start(t);
            o.stop(t + 0.2);
          });
        } catch {}
      };
      const chime = () => {
        const audio = new Audio("notify.mp3");
        audio.play().catch(oscillatorChime);
      };
      const notify = (body) => {
        if (
          typeof Notification === "undefined" ||
          Notification.permission !== "granted"
        )
          return;
        try {
          new Notification("My Wonderland · Timer", {
            body,
            icon: "icon/icon-192.png?v=18",
            tag: "wl-timer",
          });
        } catch {}
      };
      const tick2 = () => {
        T.left = Math.max(0, Math.ceil((T.end - Date.now()) / 1000));
        const e = $("#tclk");
        if (e) e.textContent = fmt(T.left);
        if (!T.left) {
          clearInterval(T.iv);
          T.run = 0;
          const finished = T.m;
          if (finished == "f") {
            S.focus[td()] = (S.focus[td()] || 0) + 1;
            xp(20);
            save();
          }
          chime();
          notify(
            finished == "f"
              ? "Focus session complete. Time for a break! ☕"
              : "Break is over. Ready to focus? ♥",
          );
          navigator.vibrate?.([300, 100, 300]);
          T.m = finished == "f" ? "b" : "f";
          T.left = dur(T.m);
          if (curF == vTimer) R();
        }
        drawT();
      };
      const vTimer = () => {
        drawT();
        const tot = Object.values(S.focus).reduce((a, b) => a + b, 0),
          tm = S.timer || { f: 25, b: 5 },
          np =
            typeof Notification === "undefined" ? "unsupported" : Notification.permission;
        return `<div class=sum><span>Focus today<br><b>${S.focus[td()] || 0}</b></span><span>All time<br><b>${tot}</b></span></div><div class=tabs><button class="${T.m == "f" ? "on" : ""}" onclick="A.tmode('f')">Focus ${tm.f}</button><button class="${T.m == "b" ? "on" : ""}" onclick="A.tmode('b')">Break ${tm.b}</button></div><div class=row><label style="flex:1">Focus min<input id=dfm type=number min=1 max=180 value="${tm.f}" onchange="A.tsetdur('f',this.value)"></label><label style="flex:1">Break min<input id=dbm type=number min=1 max=180 value="${tm.b}" onchange="A.tsetdur('b',this.value)"></label></div><div id=tclk style="font:700 72px 'Dancing Script',Mali,cursive;text-align:center;color:var(--r)">${fmt(T.left)}</div><div class=row><button style="flex:1" onclick="A.tgo()">${T.run ? "Pause" : "Start"}</button><button class=s onclick="A.trs()">Reset</button></div><button class=s style="margin:8px 0" onclick="A.tpip()">🪟 Float timer</button>${np == "granted" ? `<small>🔔 Device notifications are on.</small>` : `<button class=s style="margin:0 0 8px" onclick="A.notif()">🔔 Enable notifications</button>`}<h4>⏳ Daily time allowance</h4><small>Start when you begin an activity (such as scrolling); pause when you stop. Only active time counts down. Your remaining allowance is saved for today.</small><div id=budgetlist>${budgetRows()}</div><div class=card><b>New allowance</b><div class=row><input id=budgetname placeholder="Activity, e.g. Doomscrolling"><input id=budgethours type=number min="0.1" max="24" step="0.1" value="4" style="max-width:90px"><span>hours</span><button onclick="A.budgetAdd()">Add</button></div></div><h4>Timer presets</h4><div class=card><div class=row><input id=tpname placeholder="Preset name"><input id=tpf type=number min=1 max=180 placeholder="Focus" style="max-width:78px"><input id=tpb type=number min=1 max=180 placeholder="Break" style="max-width:78px"><button onclick="A.tpadd()">Save</button></div><div class=chips>${(S.presets || [])
          .map(
            (p) =>
              `<span class=chip><button onclick="A.tpload('${p.id}')">${esc(p.n)} · ${p.f}/${p.b}</button><button class=s onclick="A.tpdel('${p.id}')" aria-label="Delete">✕</button></span>`,
          )
          .join("") || "<small>No presets saved yet.</small>"}</div></div><small>When a session ends you get a chime, a vibration and a device notification. Finish a focus session to earn 20 XP. Float timer opens a small always-on-top window.</small>`;
      };
      // Daily countdown budgets (e.g. doomscrolling allowance). Only the active
      // budget runs; remaining seconds are stored in S and survive reloads.
      let budgetIv = 0, budgetLast = 0, budgetSyncAt = 0;
      const budgetData = () => {
        if (!S.detBudget || S.detBudget.date !== td()) S.detBudget = { date: td(), items: (S.detBudget?.items || []).map(x => ({...x, remaining: x.limit})) };
        S.detBudget.items = S.detBudget.items || [];
        return S.detBudget;
      };
      const budgetFmt = (sec) => `${Math.floor(Math.max(0,sec)/3600)}h ${pad(Math.floor(Math.max(0,sec)%3600/60))}m`;
      const budgetTick = () => {
        const b = budgetData(), now = Date.now(), elapsed = Math.max(0, Math.floor((now-budgetLast)/1000)); budgetLast = now;
        const x = b.items.find(x => x.running);
        if (x && elapsed) {
          x.remaining = Math.max(0, x.remaining-elapsed);
          if (!x.remaining) x.running = false;
          if (!x.running || now - budgetSyncAt >= 60000) {
            budgetSyncAt = now;
            save();
          } else persistLocal();
        }
        const el = $("#budgetlist"); if (el) el.innerHTML = budgetRows();
        if (!x || !x.running) { clearInterval(budgetIv); budgetIv = 0; if (!x) save(); }
      };
      const budgetRows = () => budgetData().items.map(x => `<div class=card><b>${esc(x.name)}</b><div class=sum><span>Remaining<br><b>${budgetFmt(x.remaining)}</b></span><span>Daily limit<br><b>${budgetFmt(x.limit)}</b></span></div><div class=row><button onclick="A.budgetToggle('${x.id}')">${x.running ? 'Pause' : x.remaining ? 'Start use' : 'Used up'}</button><button class=s onclick="A.budgetReset('${x.id}')">Reset</button><button class=s onclick="A.budgetDel('${x.id}')">✕</button></div></div>`).join("") || "<small>Add a countdown allowance below.</small>";
      const TS = ["To watch", "Watching", "Done"],
        yt = (u) => window.open(u, "_blank", "noopener");
      const vTV = () => {
        const body = [0, 1, 2]
          .map((s) => {
            const L = S.tv.filter((x) => x.s == s);
            return L.length
              ? `<h4>${TS[s]} (${L.length})</h4><div class=gal>${L.map((x) => `<div class=tc style="border-top-color:${QC[s + 1]}"><b style="cursor:pointer" onclick="A.ytn('${x.id}')">▶ ${esc(x.n)}</b><div class=tags><em>${esc(x.k)}</em></div><div class=row><button class=s onclick="A.vnext('${x.id}')">${s < 2 ? "→ " + TS[s + 1] : "↺ Again"}</button><button class=s onclick="A.vdel('${x.id}')">✕</button></div></div>`).join("")}</div>`
              : "";
          })
          .join("");
        return (
          `<div class=row><input id=vq placeholder="Search YouTube" onkeydown="event.key=='Enter'&&A.ytq('v')"><button onclick="A.ytq('v')">Search</button></div><button style="width:100%" onclick="yt('https://www.youtube.com')">▶ Open YouTube</button><h4>My watchlist</h4><small>Tap a title to search it on YouTube.</small><div class=row><input id=vn placeholder="Show, channel or video"><select id=vk style="max-width:100px"><option>Video</option><option>Series</option><option>Movie</option><option>Channel</option></select><button onclick="A.vadd()">Add</button></div>` +
          (body || "<p>Nothing saved yet.</p>")
        );
      };
      const vRadio = () =>
        `<div class=row><input id=rq placeholder="Search YouTube Music" onkeydown="event.key=='Enter'&&A.ytq('r')"><button onclick="A.ytq('r')">Search</button></div><button style="width:100%" onclick="yt('https://music.youtube.com')">🎵 Open YouTube Music</button><h4>My playlists</h4><input id=rdn placeholder="Playlist name"><div class=row><input id=rdu placeholder="Paste a YouTube Music link"><button onclick="A.oadd()">Save</button></div>` +
        (S.radio
          .map(
            (x) =>
              `<div class=row><a href="${esc(x.u)}" target=_blank rel=noopener style="flex:1;color:var(--r);font-weight:700">🎵 ${esc(x.n)}</a><button class=s onclick="A.odel('${x.id}')">✕</button></div>`,
          )
          .join("") || "<p>Paste a playlist link to keep it here.</p>");
      const WX = [
        "☀️ Sunny",
        "⛅ Partly cloudy",
        "☁️ Cloudy",
        "🌧 Rainy",
        "⛈ Stormy",
        "🌫 Foggy",
        "🥵 Hot",
        "❄️ Cold",
      ];
      let pc, pv;
      function drawT() {
        if (!pc) return;
        const x = pc.getContext("2d");
        x.fillStyle = "#a8203a";
        x.fillRect(0, 0, 320, 180);
        x.fillStyle = "#fff3e0";
        x.textAlign = "center";
        x.font = "bold 78px serif";
        x.fillText(fmt(T.left), 160, 105);
        x.font = "22px sans-serif";
        x.fillText(
          (T.m == "f" ? "♥ Focus" : "☕ Break") + (T.run ? "" : " · paused"),
          160,
          150,
        );
      }
      // ---------- manifest hub
      const PA = [
          "What would make today feel magical?",
          "Who do I want to be today?",
          "What am I ready to receive?",
          "Which small action moves me closer to my vision?",
          "What am I excited about today?",
          "How do I want to feel today, and how will I create it?",
          "What would my future self thank me for today?",
        ],
        PN = [
          "What made me smile today?",
          "What did I learn about myself?",
          "What am I proud of today?",
          "What would I do differently tomorrow?",
          "Where did I feel most aligned today?",
          "What am I letting go of tonight?",
          "What small win deserves a celebration?",
        ],
        AF = [
          "I am worthy of everything I desire.",
          "I attract love, abundance and joy.",
          "I am becoming the best version of myself.",
          "Everything I need is already on its way to me.",
          "I am calm, confident and grateful.",
          "My dreams are unfolding beautifully.",
        ],
        MG = [
          ["💝", "Loving"],
          ["🌺", "Content"],
          ["💭", "Reflective"],
          ["🌟", "Energetic"],
          ["🌸", "Peaceful"],
          ["💫", "Motivated"],
          ["🙏", "Grateful"],
          ["🌧", "Anxious"],
          ["😴", "Tired"],
        ];
      let md = td(),
        mtab = "am",
        wf = "all";
      const pick = (a, d, o) => {
          const n = Math.floor(new Date(d + "T12:00:00") / 864e5) + (o || 0);
          return a[((n % a.length) + a.length) % a.length];
        },
        dayoff = (d, n) => td(new Date(+new Date(d + "T12:00:00") + n * 864e5)),
        mw = (k, l, r = 2) =>
          `<label class=fl>${l}</label><textarea rows=${r} oninput="A.mf('${k}',this.value)">${esc((S.mj[md] || {})[k])}</textarea>`,
        auto = (d) => {
          const H = S.habits,
            hd = H.filter((h) => S.hl[d + h.id]).length,
            tn = (S.tdn || {})[d] || 0,
            ml = S.food.filter((x) => x.d == d).length,
            wa = (S.water || {})[d] || 0,
            fo = S.focus[d] || 0,
            P = [];
          if (H.length) P.push(`ticked ${hd} of ${H.length} habits`);
          if (tn) P.push(`finished ${tn} task${tn > 1 ? "s" : ""}`);
          if (ml) P.push(`logged ${ml} meal${ml > 1 ? "s" : ""}`);
          if (wa) P.push(`drank ${wa} glass${wa > 1 ? "es" : ""} of water`);
          if (fo) P.push(`completed ${fo} focus session${fo > 1 ? "s" : ""}`);
          const r = H.length ? hd / H.length : 0;
          return (
            (P.length
              ? `On this day you ${P.join(", ")}. `
              : "No activity recorded for this day. ") +
            (r >= 0.7
              ? "Beautiful consistency, you are showing up for your vision. ✨"
              : r > 0
                ? "Every small step counts. Be proud of what you did. 🌷"
                : "Tomorrow is a fresh page. Be gentle with yourself. 🌙")
          );
        };
      const vMani = () => {
        const f = S.mj[md] || {},
          T = [
            ["am", "☀️ Morning"],
            ["pm", "🌙 Night"],
            ["vg", "🎯 Vision"],
            ["wn", "🏆 Wins"],
          ],
          nav = `<div class=row><button class=s onclick="A.mday(-1)">◀</button><input type=date value="${md}" onchange="A.mdate(this.value)" style="max-width:170px"><button class=s onclick="A.mday(1)">▶</button></div>`,
          mood = `<h4>How I feel</h4><div class=chips>${MG.map(([e, n]) => `<button class="s ${(f.moods || []).includes(n) ? "on" : ""}" onclick="A.mmood('${n}')">${e} ${n}</button>`).join("")}</div>`;
        let b = `<div class="tabs sc">${T.map(([k, l]) => `<button class="${mtab == k ? "on" : ""}" onclick="mtab='${k}';R()">${l}</button>`).join("")}</div>`;
        if (mtab == "am") {
          const af = pick([...S.affs, ...AF], md, f.ao),
            tm = (S.mj[dayoff(md, -1)] || {}).tom;
          b +=
            nav +
            `<div class=card style="background:#fff3e0;text-align:center"><small>Affirmation of the day</small><div style="font:700 22px 'Dancing Script',Mali,Mali,cursive;color:var(--r)">${esc(af)}</div><div class=row><button class=s onclick="A.mshuf('ao')">🔀 Another</button><button class="s ${f.said ? "on" : ""}" onclick="A.mtog('said')">${f.said ? "✔ Said it" : "Say it aloud"}</button></div></div>` +
            mw("aff", "My own affirmation") +
            `<details><summary>My affirmation list</summary>${S.affs.map((a, i) => `<div class=row><span>${esc(a)}</span><button class=s onclick="A.adel(${i})">✕</button></div>`).join("")}<div class=row><input id=afn placeholder="Add an affirmation"><button onclick="A.aadd()">Add</button></div></details>` +
            `<h4>✨ Guided prompt</h4><div class=row><i style="flex:1">${esc(pick(PA, md, f.po))}</i><button class=s onclick="A.mshuf('po')">🔀</button></div>` +
            mw("pa", "My answer", 3) +
            (tm
              ? `<div class=card><small>The intention you set last night</small><br>${esc(tm)}</div>`
              : "") +
            mw("int", "Today's intention") +
            mw("gra", "I'm grateful for (3 things)", 3) +
            mw("goal", "My top goal for today") +
            mw("man", "What I'm manifesting") +
            mw("act", "Aligned action I'll take today") +
            `<button class="${f.viz ? "on" : ""}" style="width:100%;margin-top:8px" onclick="A.mtog('viz')">${f.viz ? "✔ Visualized my vision" : "🔮 I visualized my vision (2 min)"}</button>` +
            mood;
        } else if (mtab == "pm") {
          b +=
            nav +
            `<div class=card style="background:#fff3e0"><small>🌙 Automated reflection</small><br>${esc(auto(md))}</div><h4>✨ Reflection prompt</h4><div class=row><i style="flex:1">${esc(pick(PN, md, f.no2))}</i><button class=s onclick="A.mshuf('no2')">🔀</button></div>` +
            mw("pa2", "My answer", 3) +
            mw("well", "What went well today") +
            mw("les", "A lesson I learned") +
            mw("win", "One win I'm celebrating") +
            `<button class=s onclick="A.wfrom()">🏆 Add this win to my log</button>` +
            mw("lim", "Limiting belief I release") +
            mw("emp", "Chosen empowered thought") +
            mw("gran", "Grateful tonight") +
            mw("tom", "Tomorrow's intention") +
            mood +
            `<h4>How I felt today (1–10)</h4><div class=chips>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button class="s ${f.rate === n ? "on" : ""}" onclick="A.mrate(${n})">${n}</button>`).join("")}</div>`;
        } else if (mtab == "vg") {
          b +=
            `<div class=row><input id=vgn placeholder="A long-term vision goal"><input id=vgd type=date style="max-width:150px"></div><button style="width:100%" onclick="A.vgadd()">Add goal</button>` +
            (S.vg
              .map(
                (g) =>
                  `<div class=card><div class=row>${ring(g.p || 0, "#a8203a")}<b style="flex:1">${esc(g.n)}</b><button class=s onclick="A.vgdel('${g.id}')">${dc == g.id ? "Delete?" : "✕"}</button></div><small>${g.d ? "Target " + g.d + " · " + Math.max(0, dd(g.d)) + " days left" : "No target date"}</small><input type=range min=0 max=100 step=5 value="${g.p || 0}" onchange="A.vgset('${g.id}','p',+this.value)"><textarea rows=2 placeholder="Why this matters, next steps…" onchange="A.vgset('${g.id}','w',this.value)">${esc(g.w)}</textarea></div>`,
              )
              .join("") ||
              "<p>Dream big. Add your first long-term vision.</p>");
        } else {
          const t = td(),
            tw = wk(t),
            L = S.wins.filter(
              (w) =>
                wf == "all" ||
                (wf == "t"
                  ? w.d == t
                  : wf == "w"
                    ? w.d >= tw[0] && w.d <= tw[6]
                    : w.d.startsWith(t.slice(0, 7))),
            );
          b +=
            `<div class=row><input id=wnt placeholder="Celebrate a win 🎉" onkeydown="event.key=='Enter'&&A.wadd()"><button onclick="A.wadd()">Add</button></div><div class="tabs sc">${[
              ["t", "Today"],
              ["w", "Week"],
              ["m", "Month"],
              ["all", "All time"],
            ]
              .map(
                ([k, l]) =>
                  `<button class="${wf == k ? "on" : ""}" onclick="wf='${k}';R()">${l}</button>`,
              )
              .join("")}</div>` +
            (L.length
              ? [...L]
                  .reverse()
                  .map(
                    (w) =>
                      `<div class=card><div class=row><span>🎉 ${esc(w.t)}</span><button class=s onclick="A.wdel('${w.id}')" aria-label="Delete">✕</button></div><small>${w.d}</small></div>`,
                  )
                  .join("")
              : "<p>No wins here yet. You deserve to celebrate!</p>") +
            `<small>${S.wins.length} wins so far</small>`;
        }
        return b;
      };
      const AV = () =>
          S.prof.img
            ? `<img src="${S.prof.img}" alt="">`
            : `<img src="icon/icon-192.png?v=18" alt="">`,
        ios =
          /iPad|iPhone|iPod/.test(navigator.userAgent) ||
          (navigator.platform == "MacIntel" && navigator.maxTouchPoints > 1),
        sa =
          matchMedia("(display-mode: standalone)").matches ||
          navigator.standalone;
      const vSet = () => {
        const loc = ensureWeatherLoc(),
          z = zodiacFromDate(S.prof.birthday);
        return `<h4>👤 Profile</h4><div class=row><span class="av big${S.prof.img ? "" : " raw"}">${AV()}</span><div style="flex:1"><input id=pn placeholder="Your name" value="${esc(S.prof.name)}" onchange="A.pname(this.value)"><input type=file accept="image/*" onchange="A.ppic(this)"></div></div><div class="row" style="margin-top:6px"><label style="flex:1">🎂 Birthday (for Morning Horoscope)<input id="pn-bday" type="date" value="${esc(S.prof.birthday || "")}" onchange="A.pbday(this.value)"></label><div style="min-width:110px;text-align:right"><small class="g-sub">${z ? esc(z.label) : "Not set"}</small></div></div><div class=sum><span>Level<br><b>${1 + Math.floor(S.xp / 100)}</b></span><span>Total XP<br><b>${S.xp}</b></span></div><div class=bar><i style="width:${S.xp % 100}%"></i></div><small>${100 - (S.xp % 100)} XP to the next level</small>
<h4>🌗 Appearance &amp; Energy</h4><div class=card><div class="row" style="margin:0 0 8px"><span>Dark glass theme</span><button type="button" class="g-btn sm ${S.darkMode ? "pri" : ""}" onclick="A.toggleDarkMode()">${S.darkMode ? "🌙 Dark Mode ON" : "☀️ Light Mode"}</button></div>${energySliderHtml("energy-val-lbl", true)}<small>Sliding Energy automatically moves tasks into available Work Session slots each day.</small></div>
<h4>☁️ Google Sign-In &amp; Drive Sync (Free)</h4>${driveCardHtml(false)}
<h4>🌤 Weather, PM2.5 &amp; Daily Brief</h4><div class=card><div class="row" style="margin:0 0 6px"><span>Saved location: <b>${esc(loc.name)}</b> <small class="g-sub">(${(+loc.lat).toFixed(2)}, ${(+loc.lon).toFixed(2)})</small></span><button type="button" class="g-btn sm" onclick="A.briefGps()">📍 Use GPS</button></div><div class="row"><input id="set-city-q" placeholder="Search city (e.g. Bangkok, Chiang Mai, Tokyo)" onkeydown="if(event.key==='Enter')A.briefCitySearch('set-city-q')"><button type="button" class="g-btn sm pri" onclick="A.briefCitySearch('set-city-q')">Search</button></div>${(window.__briefCityResults || []).length ? `<div class="br-city-picks">${window.__briefCityResults.map((c, idx) => `<button type="button" class="g-btn sm" onclick="A.briefPickCity(${idx})">${esc(c.label)}</button>`).join("")}</div>` : ""}</div>
<h4>⏰ Daily check-in</h4><div class=card><label class=rem-toggle><input id=rem-enabled type=checkbox ${S.reminder.enabled ? "checked" : ""}> Remind me daily</label><label>Reminder time<input id=rem-time type=time value="${esc(S.reminder.time)}"></label><small>This reminder is checked only while Wonderland is open. If the time passes while the app is closed, you’ll see it when you reopen the app later that day.</small><button style="width:100%;margin-top:6px" onclick="A.remSave()">Save reminder</button></div>
<h4>🏋️ Gym challenge</h4><div class=card><div class=row><label style="flex:1">Start date (Day 1)<input id=gy-start type=date value="${S.gym?.startDay || td()}"></label><label style="flex:1">Challenge length<input id=gy-days type=number min=1 max=365 value="${S.gym?.challengeDays || 66}"></label></div><small>Day 1 is detected from your first recorded workout — change it here if you started earlier.</small><div class=row style="margin-top:6px"><button onclick="window.GTV&&GTV.settings()">Save gym settings</button><button onclick="window.GTV&&GTV.clean()">🧹 Clean old gym history</button></div></div>
<h4>💾 Storage</h4><div class=card><div class=row><span>Data size: <b>${(bytes() / 1048576).toFixed(2)} MB</b></span><span>Last clean: ${S.lastClean ? esc(new Date(S.lastClean).toLocaleString()) : "never"}</span></div><button class=s style="width:100%;margin-top:6px" onclick="A.clean()">Export &amp; clean old data</button><small>Everything saves locally first (offline-ready) and syncs to your Google Drive folder "Wonderland data" at full quality with no auto-clean cap.</small></div>
<h4>🛋 Arrange room</h4><small>Drag, resize, hide, or move furniture between Main Room and Gym.</small><button style="width:100%" onclick="A.arr()">Start arranging</button><button class=s onclick="A.rlay()">↺ Reset layout</button>
<h4>📲 Install on this device</h4>${sa ? "<p>✅ Already installed.</p>" : '<button style="width:100%" onclick="A.inst()">Install app</button>'}<div class=card><b>iPhone / iPad${ios ? " (this device)" : ""}</b><br><small>Open in Safari, tap Share, then Add to Home Screen, then Add.</small></div><div class=card><b>Android / Chrome${ios ? "" : " (this device)"}</b><br><small>Chrome menu ⋮, then Install app (or Add to Home screen).</small></div>`;
      };
      // ---------- level, install, arrange
      const xp = (n) => {
        S.xp = Math.max(0, (S.xp || 0) + n);
      };
      function badge() {
        $("#lv").innerHTML =
          `<span class="av${S.prof.img ? "" : " raw"}">${AV()}</span>${esc(S.prof.name || "")} Lv ${1 + Math.floor(S.xp / 100)}<i style="width:${S.xp % 100}%"></i>`;
      }
      let dip,
        arr = 0,
        dg,
        selK,
        lockAspect = 0,
        dockPos = null,
        dragDock = null;
      const sv = $("svg"),
        centers = new Map();
      document.querySelectorAll(".w").forEach((g) => {
        const b = g.getBBox();
        centers.set(g.dataset.k, [b.x + b.width / 2, b.y + b.height / 2]);
      });
      addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        dip = e;
      });
      const homeSvgMap = new Map();
      const registerFurnitureHomes = () => {
        document.querySelectorAll(".w").forEach((g) => {
          const k = g.dataset.k;
          if (k && !homeSvgMap.has(k)) {
            const owner = g.closest("svg");
            if (owner) homeSvgMap.set(k, owner.id === "sv-gym" ? "gym" : "main");
          }
        });
      };
      registerFurnitureHomes();
      function renderHiddenFurnitureBar() {
        const bar = $("#hidden-f-bar");
        if (!bar) return;
        const hiddenKeys = Object.keys(S.hideF || {}).filter((k) => S.hideF[k]);
        if (!hiddenKeys.length) {
          bar.hidden = true;
          bar.innerHTML = "";
          return;
        }
        bar.hidden = false;
        bar.innerHTML =
          `<small>Hidden: </small>` +
          hiddenKeys
            .map((k) => {
              const el = document.querySelector(`.w[data-k="${CSS.escape(k)}"]`);
              const label = el?.dataset.n || el?.querySelector("text.lb")?.textContent || k;
              return `<button type="button" class="s" onclick="A.showF('${esc(k)}')">👁 ${esc(label)}</button>`;
            })
            .join("");
      }
      function applyPos() {
        registerFurnitureHomes();
        const mainLayer = document.getElementById("furniture-layer") || sv;
        const gymSvg = document.getElementById("sv-gym");
        document.querySelectorAll(".w").forEach((g) => {
          const k = g.dataset.k,
            [b, c] = g.dataset.b.split(" ").map(Number),
            p = S.pos[k] || [0, 0],
            [sx, sy] = S.size[k] || [1, 1],
            [cx, cy] = centers.get(k) || [0, 0];
          const targetRoom = S.roomMap?.[k] || homeSvgMap.get(k) || "main";
          if (targetRoom === "gym" && gymSvg && g.closest("svg") !== gymSvg) {
            gymSvg.appendChild(g);
          } else if (targetRoom === "main" && mainLayer && g.closest("svg") !== sv) {
            mainLayer.appendChild(g);
          }
          g.style.display = S.hideF?.[k] ? "none" : "";
          g.setAttribute(
            "transform",
            `translate(${b + p[0] + cx - cx * sx} ${c + p[1] + cy - cy * sy}) scale(${sx} ${sy})`,
          );
          const lab = g.querySelector("text.lb, text.pc");
          if (lab) {
            const lp = S.labelPos[k] || [0, 0],
              lf = S.labelFont[k];
            lab.setAttribute("transform", `translate(${lp[0]} ${lp[1]})`);
            lab.style.fontSize = lf?.s ? lf.s + "px" : "";
            lab.style.fontFamily = lf?.f || "";
            lab.style.display = S.labelHide[k] ? "none" : "";
          }
        });
        applyZ(sv);
        if (gymSvg) applyZ(gymSvg);
        renderHiddenFurnitureBar();
      }
      // ---- layers: furniture keep their DOM "slots"; we only swap which furniture sits in which slot
      const zSlots = new Map(),
        zDef = new Map(),
        roomSvgFor = (key = selK) => {
          const gymSvg = document.getElementById("sv-gym");
          return key && gymSvg &&
            [...gymSvg.querySelectorAll(".w")].some((g) => g.dataset.k == key)
            ? gymSvg
            : sv;
        },
        zWs = (root = roomSvgFor()) => [...root.querySelectorAll(".w")],
        zEl = (k, root = roomSvgFor(k)) =>
          zWs(root).find((w) => w.dataset.k == k),
        zBuild = (root = roomSvgFor()) => {
          const ws = zWs(root),
            slots = zSlots.get(root);
          if (slots && slots.length == ws.length) return;
          if (slots) slots.forEach((m) => m.remove());
          zSlots.set(root, ws.map((w) => {
            const m = document.createComment("");
            w.before(m);
            return m;
          }));
          zDef.set(root, ws.map((w) => w.dataset.k));
        },
        zOrder = (root = roomSvgFor()) => {
          zBuild(root);
          const defs = zDef.get(root) || [],
            saved = root === sv ? S.zo : S.zoGym,
            base = [...new Set(saved || [])].filter((k) => defs.includes(k));
          return [...base, ...defs.filter((k) => !base.includes(k))];
        },
        overlap = (a, b) => {
          const r = a.getBoundingClientRect(),
            q = b.getBoundingClientRect();
          return r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top;
        },
        updZ = () => {
          const e = $("#zl");
          if (!e) return;
          const o = zOrder();
          e.textContent = selK ? o.indexOf(selK) + 1 + " / " + o.length : "";
        };
      function applyZ(root = roomSvgFor()) {
        if (!window.zReady) return; // wait until the add-on has inserted its furniture
        const ord = zOrder(root),
          ws = zWs(root),
          slots = zSlots.get(root);
        if (ws.map((w) => w.dataset.k).join() == ord.join()) return;
        ord.forEach((k, i) => slots[i].after(zEl(k, root)));
      }
      const pt = (e, targetSvg = sv) => {
        const q = targetSvg.createSVGPoint();
        q.x = e.clientX;
        q.y = e.clientY;
        return q.matrixTransform(targetSvg.getScreenCTM().inverse());
      };
      function updateLock() {
        const b = $("#lk");
        if (b) {
          b.textContent = lockAspect ? "🔗 Locked" : "🔗 Free";
          b.classList.toggle("on", !!lockAspect);
        }
      }
      function updateHide() {
        const b = $("#lh");
        if (b) {
          b.textContent = S.labelHide[selK] ? "🙈 Hidden" : "👁 Visible";
          b.classList.toggle("on", !!S.labelHide[selK]);
        }
        const fh = $("#fh");
        if (fh && selK) {
          fh.textContent = S.hideF?.[selK] ? "👁 Show item" : "🙈 Hide item";
          fh.classList.toggle("on", !!S.hideF?.[selK]);
        }
        const fr = $("#fr");
        if (fr && selK) {
          const curRoom = S.roomMap?.[selK] || homeSvgMap.get(selK) || "main";
          fr.textContent = curRoom === "gym" ? "🏠 Move to Main" : "🚪 Move to Gym";
        }
      }
      function bindArrangeSvg(targetSvg) {
        if (targetSvg.dataset.arrangeBound) return;
        targetSvg.dataset.arrangeBound = "true";
        targetSvg.addEventListener("pointerdown", (e) => {
          if (!arr) return;
          const g = e.target.closest(".w");
          if (!g || !targetSvg.contains(g)) return;
          e.preventDefault();
          targetSvg.setPointerCapture(e.pointerId);
          const p = pt(e, targetSvg),
            k = g.dataset.k;
          selK = k;
          const sz = $("#sz");
          if (sz) {
            sz.hidden = false;
            sz.dataset.k = k;
            $("#szn").textContent =
              g.dataset.n || g.querySelector("text.lb")?.textContent || k;
            updZ();
            const lf = S.labelFont[k];
            if ($("#lf")) $("#lf").value = lf?.f || "Dancing Script";
            updateHide();
            updateLock();
          }
          dg = { k, svg: targetSvg, x: p.x, y: p.y, o: [...(S.pos[k] || [0, 0])] };
        });
        targetSvg.addEventListener("pointermove", (e) => {
          if (!dg || dg.svg !== targetSvg) return;
          const p = pt(e, targetSvg);
          S.pos[dg.k] = [
            Math.round(dg.o[0] + p.x - dg.x),
            Math.round(dg.o[1] + p.y - dg.y),
          ];
          applyPos();
        });
        const finishDrag = () => {
          if (!dg || dg.svg !== targetSvg) return;
          save();
          dg = null;
        };
        targetSvg.addEventListener("pointerup", finishDrag);
        targetSvg.addEventListener("pointercancel", finishDrag);
      }
      bindArrangeSvg(sv);
      const setupArrangeDock = () => {
        const dh = $("#dockhead");
        if (!dh) return;
        dh.addEventListener("pointerdown", (e) => {
          e.preventDefault();
          try {
            dh.setPointerCapture(e.pointerId);
          } catch {}
          const r = $("#ab").getBoundingClientRect();
          dragDock = { x: e.clientX, y: e.clientY, l: r.left, t: r.top };
        });
        dh.addEventListener("pointermove", (e) => {
          if (!dragDock) return;
          const ab = $("#ab"),
            x = Math.max(
              0,
              Math.min(
                innerWidth - ab.offsetWidth,
                dragDock.l + e.clientX - dragDock.x,
              ),
            ),
            y = Math.max(
              0,
              Math.min(
                innerHeight - ab.offsetHeight,
                dragDock.t + e.clientY - dragDock.y,
              ),
            );
          ab.style.left = x + "px";
          ab.style.top = y + "px";
          dockPos = [x, y];
        });
        dh.addEventListener("pointerup", () => {
          dragDock = null;
        });
      };
      if (document.readyState === "loading")
        document.addEventListener("DOMContentLoaded", setupArrangeDock, {
          once: true,
        });
      else setupArrangeDock();
      applyPos();
      badge();
      // ---------- Daily Brief (00:00-12:00 / 12:01-23:59), Weather & PM2.5, Discipline & Reread Space
      let briefTab = "brief",
        briefLocOpen = false,
        briefOutlookOpen = true,
        briefLoading = false,
        briefStatusErr = "";
      const defaultBriefTab = () => {
        const now = new Date();
        return now.getHours() < 12 || (now.getHours() === 12 && now.getMinutes() === 0)
          ? "morning"
          : "evening";
      };
      const activeBriefSection = () =>
        briefTab === "discipline" ? "discipline" : defaultBriefTab();
      const wmoDescribe = (code) => {
        const c = +code || 0;
        if (c === 0) return { label: "Clear sky", rain: false };
        if (c <= 3) return { label: "Partly cloudy", rain: false };
        if (c === 45 || c === 48) return { label: "Foggy", rain: false };
        if (c >= 51 && c <= 67) return { label: "Rain / drizzle", rain: true };
        if (c >= 71 && c <= 77) return { label: "Snow", rain: false };
        if (c >= 80 && c <= 82) return { label: "Rain showers", rain: true };
        if (c >= 95) return { label: "Thunderstorm", rain: true };
        return { label: "Mixed clouds", rain: false };
      };
      const pm25LevelOf = (pm) => {
        if (pm == null || !Number.isFinite(+pm))
          return { band: "Unavailable", advice: "PM2.5 sensor data is unavailable right now." };
        const v = +pm;
        if (v <= 15) return { band: "Good", advice: `PM2.5 is ${v.toFixed(1)} µg/m³ (Good) — fine for normal outdoor activities.` };
        if (v <= 35) return { band: "Moderate", advice: `PM2.5 is ${v.toFixed(1)} µg/m³ (Moderate) — fine for most people, carry a mask if sensitive.` };
        if (v <= 55) return { band: "Sensitive", advice: `PM2.5 is ${v.toFixed(1)} µg/m³ (Elevated) — wear a KN95/N95 mask outdoors and avoid intense outdoor runs.` };
        return { band: "Unhealthy", advice: `PM2.5 is ${v.toFixed(1)} µg/m³ (High) — wear a well-fitted N95 mask outdoors and keep windows closed.` };
      };
      const fetchWeatherSnapshot = async (force = false) => {
        const today = td(),
          loc = ensureWeatherLoc(),
          cache = (S.dailyBriefs[today] = S.dailyBriefs[today] || {}),
          prevW = cache.weather;
        if (
          !force &&
          prevW &&
          Date.now() - (prevW.fetchedAt || 0) < 45 * 60 * 1000 &&
          Math.abs((prevW.lat || 0) - (+loc.lat || 0)) < 0.05 &&
          Math.abs((prevW.lon || 0) - (+loc.lon || 0)) < 0.05
        ) {
          return prevW;
        }
        const lat = +loc.lat || 13.7563,
          lon = +loc.lon || 100.5018;
        try {
          const [wRes, aRes] = await Promise.all([
            fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,precipitation&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`,
            ),
            fetch(
              `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,us_aqi&timezone=auto`,
            ).catch(() => null),
          ]);
          const wJson = wRes.ok ? await wRes.json() : null,
            aJson = aRes && aRes.ok ? await aRes.json() : null,
            curW = wJson?.current || {},
            dailyW = wJson?.daily || {},
            curA = aJson?.current || {},
            desc = wmoDescribe(curW.weather_code),
            rainProb = dailyW.precipitation_probability_max?.[0] ?? null,
            precipNow = curW.precipitation ?? 0,
            pm25 = curA.pm2_5 ?? null,
            pmInfo = pm25LevelOf(pm25),
            umbrella = !!(desc.rain || precipNow > 0 || (rainProb != null && rainProb >= 40));
          const snap = {
            city: loc.name,
            lat,
            lon,
            tempC: curW.temperature_2m ?? null,
            feelsC: curW.apparent_temperature ?? null,
            tempMin: dailyW.temperature_2m_min?.[0] ?? null,
            tempMax: dailyW.temperature_2m_max?.[0] ?? null,
            condition: desc.label,
            rainProb,
            umbrella,
            pm25,
            usAqi: curA.us_aqi ?? null,
            pmBand: pmInfo.band,
            pmAdvice: pmInfo.advice,
            fetchedAt: Date.now(),
          };
          cache.weather = snap;
          save(false);
          return snap;
        } catch {
          return prevW || {
            city: loc.name,
            lat,
            lon,
            tempC: null,
            condition: "Offline / unavailable",
            rainProb: null,
            umbrella: false,
            pm25: null,
            pmBand: "Unavailable",
            pmAdvice: "Connect online to load live weather and PM2.5.",
            fetchedAt: Date.now(),
          };
        }
      };
      const buildBriefContext = (weather) => {
        const today = td(),
          now = new Date(),
          localTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`,
          z = zodiacFromDate(S.prof?.birthday),
          jToday = (S.jr || {})[today] || {},
          doneTasksToday = (S.doneTasks || [])
            .filter((x) => x.completedDate === today)
            .map((x) => `Task: ${x.task?.n || "Task"}`),
          doneHabitsToday = (S.habits || [])
            .filter((h) => !!S.hl?.[today + h.id])
            .map((h) => `Habit: ${h.n}`),
          doneGymToday = (S.gym?.quests || [])
            .filter((q) => !!q.doneDates?.[today])
            .map((q) => `Move me: ${q.n || q.t || "Workout"}`),
          mealsToday = (S.food || []).filter((f) => f.d === today).length,
          waterToday = +(S.water || {})[today] || 0,
          focusToday = +(S.focus || {})[today] || 0,
          doneToday = [...doneTasksToday, ...doneHabitsToday, ...doneGymToday];
        if (mealsToday) doneToday.push(`${mealsToday} meal(s) logged`);
        if (waterToday) doneToday.push(`${waterToday} glass(es) of water`);
        if (focusToday) doneToday.push(`${focusToday} focus session(s)`);
        if (jToday.wakeTime) doneToday.push(`Woke up at ${jToday.wakeTime}`);

        const openTasks = [...(S.tasks || [])]
          .filter((t) => !t.pl || t.pl <= today || (t.dl && t.dl <= dayoff(today, 2)))
          .sort((a, b) => (+b.im || 3) - (+a.im || 3) || (a.pl || a.dl || "9").localeCompare(b.pl || b.dl || "9"))
          .slice(0, 8)
          .map((t) => `Task (P${t.im || 3}): ${t.n}${t.dl ? ` (due ${t.dl})` : ""}`);
        const openHabits = (S.habits || [])
          .filter((h) => !S.hl?.[today + h.id])
          .map((h) => `Habit: ${h.n}`);
        const remainingToday = [...openTasks, ...openHabits];

        const curMonth = today.slice(0, 7),
          todayDay = +today.slice(8, 10),
          upcomingBills = (S.bills || [])
            .filter((b) => !(b.paid && b.paid[curMonth]) && b.day >= todayDay - 2 && b.day <= todayDay + 5)
            .map((b) => `${b.n} (${b.a} on day ${b.day})`);

        const st = calcStats(),
          wish = (S.wishCart || []),
          wishSkipped = wish.filter((x) => x.status === "skipped").length,
          wishBought = wish.filter((x) => x.status === "bought").length,
          sleepLogged7 = last(7).filter((d) => {
            const r = (S.jr || {})[d];
            return r && (r.sleep != null || r.wakeTime || r.bedTime);
          }).length;

        return {
          today,
          localTime,
          city: ensureWeatherLoc().name,
          weather,
          birthday: S.prof?.birthday || "",
          zodiac: z ? z.name : "",
          sleepToday: jToday.sleep ?? null,
          wakeTimeToday: jToday.wakeTime || "",
          doneToday,
          remainingToday,
          upcomingBills,
          stats7d: {
            activeDaysAllTime: st.activeDays,
            habitRate7dPct: Math.round((st.hr || 0) * 100),
            tasksCompletedTotal: st.tasks,
            gymDoneTotal: st.questsDone,
            focusTotal: st.focus,
            sleepLogsLast7d: sleepLogged7,
            pauseCartSkipped: wishSkipped,
            pauseCartBought: wishBought,
          },
        };
      };
      const horoscopeFallbackEntry = (today, birthday) => {
        const z = zodiacFromDate(birthday);
        if (!z) return null;
        const dayNum = Number(String(today || td()).replace(/-/g, "")) || 0,
          signOffset = z.name.charCodeAt(0),
          horoscopePool = [
            {
              text: "Steady focus and calm routines favor deep work today over rushed multitasking.",
              pros: "Working carefully on priority tasks brings good fortune and smooth results.",
              cons: "Shouldn't push through intense physical activities; beware of laziness early on.",
            },
            {
              text: "Clear communication opens helpful support, while scattered errands drain momentum.",
              pros: "Organizing plans, messaging people, and finishing creative work go smoothly.",
              cons: "Avoid starting too many tasks at once or skipping midday hydration and rest.",
            },
            {
              text: "Practical, measured pacing beats sudden sprints; protect quiet thinking space.",
              pros: "Reviewing notes, studying, and steady financial discipline reward you today.",
              cons: "Shouldn't rush heavy chores or stay up late chasing extra perfection.",
            },
            {
              text: "Small completed follow-throughs lift confidence and settle lingering mental clutter.",
              pros: "Completing delayed responsibilities and keeping promises bring quiet good luck.",
              cons: "Beware of procrastination after meals and avoid unnecessary arguments.",
            },
          ];
        return { z, ...horoscopePool[(dayNum + signOffset) % horoscopePool.length] };
      };
      const resolveHoroscopeDisplay = (d, today, birthday) => {
        const data = d || {};
        let text = String(data.horoscope || "").trim(),
          pros = String(data.horoscopePros || "").trim(),
          cons = String(data.horoscopeCons || "").trim();
        if (!pros) {
          const pm = text.match(/Pros\s*:\s*([^\n]+?)(?=\s*(?:Cons\s*:|$))/i);
          if (pm && pm[1]) pros = pm[1].trim();
        }
        if (!cons) {
          const cm = text.match(/Cons\s*:\s*([^\n]+)/i);
          if (cm && cm[1]) cons = cm[1].trim();
        }
        if (birthday && (!pros || !cons)) {
          const fb = horoscopeFallbackEntry(today, birthday);
          if (fb) {
            if (!text) text = `${fb.z.label}: ${fb.text}`;
            if (!pros) pros = fb.pros;
            if (!cons) cons = fb.cons;
          }
        }
        return { text, pros, cons };
      };
      const buildLocalFallbackBrief = (section, ctx) => {
        const w = ctx.weather || {},
          tempStr = w.tempC != null ? `${Math.round(w.tempC)}°C (${w.condition})` : "Weather data unavailable",
          rainStr = w.umbrella
            ? `Carry an umbrella — rain probability is ${w.rainProb ?? 45}% (${w.condition}).`
            : `No umbrella urgently needed (${w.rainProb != null ? `${w.rainProb}% rain chance` : "dry conditions"}).`,
          pmStr = w.pmAdvice || "PM2.5 data unavailable.";
        if (section === "morning") {
          const pick = horoscopeFallbackEntry(ctx.today, ctx.birthday);
          return {
            mode: "local",
            fetchedAt: Date.now(),
            weather: w,
            sources: [],
            data: {
              overview: `Good morning for ${ctx.city}: ${tempStr}. You have ${ctx.remainingToday.length} scheduled item${ctx.remainingToday.length === 1 ? "" : "s"} queued today${ctx.sleepToday != null ? ` and ${ctx.sleepToday}h logged sleep` : ""}.`,
              weatherAdvice: w.tempC != null
                ? `Current temperature is ${Math.round(w.tempC)}°C${w.tempMax != null ? ` (range ${Math.round(w.tempMin)}°–${Math.round(w.tempMax)}°C)` : ""}.`
                : "Outdoor temperature could not be loaded right now.",
              umbrellaAdvice: rainStr,
              pm25Advice: pmStr,
              horoscope: pick
                ? `${pick.z.label}: ${pick.text}`
                : "Set your Birthday above or in Settings to see your daily zodiac horoscope.",
              horoscopePros: pick ? pick.pros : "",
              horoscopeCons: pick ? pick.cons : "",
              morningSteps: (ctx.remainingToday.length
                ? ctx.remainingToday.slice(0, 3)
                : ["Drink water and log morning sleep/mood", "Pick Today's one thing on the home bar", "Take a deliberate rest break without guilt"]),
            },
          };
        }
        if (section === "evening") {
          const ordered = [];
          ctx.remainingToday.slice(0, 4).forEach((item, idx) => ordered.push(`${idx + 1}. ${item}`));
          if (ctx.upcomingBills.length) ordered.push(`${ordered.length + 1}. Check upcoming bill: ${ctx.upcomingBills[0]}`);
          if (!ordered.length) ordered.push("1. All key tasks and habits are clear — wind down and log sleep later.");
          const warns = [pmStr];
          if (w.umbrella) warns.push(rainStr);
          if (ctx.upcomingBills.length) warns.push(`Upcoming bill reminder: ${ctx.upcomingBills.join(", ")}.`);
          warns.push("Evening cue: pause heavy tasks 60–90 minutes before hitting Going to bed.");
          return {
            mode: "local",
            fetchedAt: Date.now(),
            weather: w,
            sources: [],
            data: {
              doneSummary: ctx.doneToday.length
                ? `Logged ${ctx.doneToday.length} completed item${ctx.doneToday.length === 1 ? "" : "s"} today so far.`
                : "Nothing checked off yet today — starting with one small item shifts momentum immediately.",
              leftSummary: ctx.remainingToday.length
                ? `${ctx.remainingToday.length} item${ctx.remainingToday.length === 1 ? "" : "s"} remaining on today's list.`
                : "No remaining tasks or open habits for today.",
              orderedPlan: ordered,
              warningsAndFocus: warns,
            },
          };
        }
        const st = ctx.stats7d || {},
          hr = st.habitRate7dPct || 0;
        return {
          mode: "local",
          fetchedAt: Date.now(),
          weather: w,
          sources: [],
          data: {
            disciplineState: `Over the last 7 days, your habit completion sits at ${hr}% with ${st.sleepLogsLast7d || 0}/7 sleep logs and ${st.activeDaysAllTime || 0} total active days recorded.`,
            dailyLifeEffect:
              hr >= 65
                ? "Your steady follow-through is building predictable daily rhythm and lowering decision friction."
                : "Uneven check-ins can leave mental clutter carrying over day-to-day; tightening just 1–2 anchor habits helps stabilize energy.",
            improvements: [
              "Lock one non-negotiable Today's one thing each morning before checking extra lists.",
              "Tap I'm up and Going to bed daily so sleep timing supports daytime focus.",
              `Pause impulse purchases via Pause Cart (you've skipped ${st.pauseCartSkipped || 0} so far).`,
            ],
            rereadTakeaways: [
              "Consistency grows from repeating small minimum actions—not from zero-mistake streaks.",
              "Protecting sleep and reducing open loops tomorrow matters more than rushing late tonight.",
            ],
          },
        };
      };
      const fetchBriefSection = async (section, forceRefresh = false) => {
        const today = td(),
          cache = (S.dailyBriefs[today] = S.dailyBriefs[today] || {});
        if (
          !forceRefresh &&
          cache[section]?.data &&
          !(section === "morning" && S.prof?.birthday && !cache[section].data.horoscopePros)
        )
          return;
        briefLoading = true;
        briefStatusErr = "";
        R();
        try {
          const weather = await fetchWeatherSnapshot(forceRefresh);
          const ctx = buildBriefContext(weather);
          const localBrief = buildLocalFallbackBrief(section, ctx);
          localBrief.staticNote =
            "Live Open-Meteo Weather + PM2.5 + Local Analysis (100% free, no AI API).";
          cache[section] = localBrief;
          save(false);
        } catch (err) {
          briefStatusErr = err?.message || "Could not refresh brief.";
        } finally {
          briefLoading = false;
          R();
        }
      };
      const vBrief = () => {
        const today = td(),
          loc = ensureWeatherLoc(),
          cache = S.dailyBriefs[today] || {},
          section = activeBriefSection(),
          entry = cache[section],
          morningEntry = cache.morning,
          w = entry?.weather || cache.weather || {},
          z = zodiacFromDate(S.prof?.birthday),
          ctx = buildBriefContext(w),
          rereads = ensureRereadNotes().slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.createdAt || 0) - (a.createdAt || 0));

        const topStrip = `<div class="br-weather-strip">
          <div class="br-w-main">
            <div class="br-w-city"><b>📍 ${esc(w.city || loc.name)}</b><span>${w.tempC != null ? `${Math.round(w.tempC)}°C · ${esc(w.condition)}` : "Loading weather…"}</span></div>
            <div class="br-w-metrics">
              <span>☔ Rain ${w.rainProb != null ? `${w.rainProb}%` : "—"}${w.umbrella ? " · Umbrella" : ""}</span>
              <span>💨 PM2.5 ${w.pm25 != null ? `${Number(w.pm25).toFixed(1)} µg/m³ (${w.pmBand})` : "—"}</span>
            </div>
          </div>
          <div class="br-w-acts">
            <button type="button" class="g-btn sm" onclick="A.briefToggleLoc()">${briefLocOpen ? "Close" : "City / GPS"}</button>
            <button type="button" class="g-btn sm pri" ${briefLoading ? "disabled" : ""} onclick="A.briefRefresh()">${briefLoading ? "Analyzing…" : "↻ Refresh"}</button>
          </div>
        </div>
        ${
          briefLocOpen
            ? `<div class="br-loc-drawer">
                <div class="row" style="margin:0"><input id="br-city-q" placeholder="Enter city (e.g. Bangkok, Chiang Mai)" onkeydown="if(event.key==='Enter')A.briefCitySearch('br-city-q')"><button type="button" class="g-btn sm pri" onclick="A.briefCitySearch('br-city-q')">Find</button><button type="button" class="g-btn sm" onclick="A.briefGps()">📍 GPS</button></div>
                ${(window.__briefCityResults || []).length ? `<div class="br-city-picks">${window.__briefCityResults.map((c, idx) => `<button type="button" class="g-btn sm" onclick="A.briefPickCity(${idx})">${esc(c.label)}</button>`).join("")}</div>` : ""}
                <div class="row" style="margin:6px 0 0"><label style="flex:1;font-size:12px">🎂 Birthday (Horoscope)<input type="date" value="${esc(S.prof?.birthday || "")}" onchange="A.pbday(this.value)"></label></div>
              </div>`
            : ""
        }`;

        const tabsBar = `<div class="g-seg br-tabs">
          <button type="button" class="${briefTab === "brief" ? "on" : ""}" onclick="A.briefTab('brief')">✨ Daily Brief</button>
          <button type="button" class="${briefTab === "discipline" ? "on" : ""}" onclick="A.briefTab('discipline')">🧭 Discipline &amp; Reread</button>
        </div>`;

        const bannerNotice = entry?.staticNote
          ? `<div class="br-notice">${esc(entry.staticNote)}</div>`
          : entry?.serverNotice
            ? `<div class="br-notice warn">${esc(entry.serverNotice)}</div>`
            : entry?.mode === "gemini"
              ? `<div class="br-meta-line">Analyzed by Gemini free tier · Synced ${esc(new Date(entry.fetchedAt || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</div>`
              : "";

        let bodyHtml = "";
        if (briefLoading && !entry?.data) {
          bodyHtml = `<div class="card" style="text-align:center;padding:24px"><b style="color:#6c4ec4">Analyzing today's data…</b><div class="g-sub" style="margin-top:4px">Checking outdoor weather, PM2.5, and your daily logs.</div></div>`;
        } else if (section === "morning") {
          const d = entry?.data || {},
            hc = resolveHoroscopeDisplay(d, today, S.prof?.birthday);
          bodyHtml = `<div class="br-cols">
            <div class="br-panel">
              <h4>🌤 Overall Day Analysis</h4>
              <p class="br-prose">${esc(d.overview || d.rawText || "Tap Refresh to generate your Morning Brief.")}</p>
              <div class="br-subcard"><b>🌡 Weather &amp; Temperature</b><p>${esc(d.weatherAdvice || (w.tempC != null ? `${Math.round(w.tempC)}°C` : "—"))}</p></div>
              <div class="br-subcard"><b>☔ Umbrella &amp; PM2.5</b><p>${esc(d.umbrellaAdvice || "")}</p><p style="margin-top:4px">${esc(d.pm25Advice || w.pmAdvice || "")}</p></div>
            </div>
            <div class="br-panel">
              <h4>✨ Daily Horoscope ${z ? `· ${esc(z.label)}` : ""}</h4>
              <div class="br-bday-row">
                <label>🎂 Birthday <input type="date" aria-label="Birthday" value="${esc(S.prof?.birthday || "")}" onchange="A.pbday(this.value)"></label>
                ${S.prof?.birthday ? `<button type="button" class="s" onclick="A.pbday('')" aria-label="Clear birthday">✕</button>` : ""}
              </div>
              <p class="br-prose">${esc(hc.text || "Set your birthday above to unlock your daily horoscope.")}</p>
              ${
                hc.pros || hc.cons
                  ? `<div class="br-hc-box">
                      ${hc.pros ? `<div class="br-hc-row pro"><b>Pros :</b> <span>${esc(hc.pros)}</span></div>` : ""}
                      ${hc.cons ? `<div class="br-hc-row con"><b>Cons :</b> <span>${esc(hc.cons)}</span></div>` : ""}
                    </div>`
                  : ""
              }
              ${(d.morningSteps || []).length ? `<h4 style="margin-top:12px">🎯 Priorities</h4><ol class="br-steps">${d.morningSteps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
            </div>
          </div>`;
        } else if (section === "evening") {
          const d = entry?.data || {},
            md = morningEntry?.data,
            hc = resolveHoroscopeDisplay(md, today, S.prof?.birthday);
          bodyHtml = `<div class="br-cols">
            <div class="br-panel">
              <h4>✓ Done Until Now</h4>
              <p class="br-prose">${esc(d.doneSummary || "")}</p>
              ${ctx.doneToday.length ? `<ul class="br-list">${ctx.doneToday.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<small class="g-sub">Nothing checked off yet today.</small>`}
              <h4 style="margin-top:12px">⏳ Still Left Today</h4>
              <p class="br-prose">${esc(d.leftSummary || "")}</p>
              ${ctx.remainingToday.length ? `<ul class="br-list">${ctx.remainingToday.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<small class="g-sub">All scheduled items are clear.</small>`}
            </div>
            <div class="br-panel">
              <h4>📋 What To Do In Order</h4>
              ${(d.orderedPlan || []).length ? `<ol class="br-steps">${d.orderedPlan.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : `<p class="br-prose">${esc(d.rawText || "Tap Refresh to build your ordered plan.")}</p>`}
              <h4 style="margin-top:12px">🔔 Focus &amp; Warnings (No Trade)</h4>
              ${(d.warningsAndFocus || []).length ? `<ul class="br-list">${d.warningsAndFocus.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
              ${(entry?.sources || []).length ? `<div class="br-sources"><span>Sources:</span> ${entry.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`).join(" · ")}</div>` : ""}
            </div>
          </div>
          <div class="br-prev-details">
            <button type="button" class="br-prev-toggle" onclick="A.briefToggleOutlook()" aria-expanded="${briefOutlookOpen ? "true" : "false"}">
              <span>🌤 Weather &amp; Horoscope Outlook ${z ? `· ${esc(z.label)}` : ""}</span>
              <span>${briefOutlookOpen ? "▲" : "▼"}</span>
            </button>
            ${
              briefOutlookOpen
                ? `<div class="br-prev-body">
                    <div class="br-bday-row">
                      <label>🎂 Birthday <input type="date" aria-label="Birthday" value="${esc(S.prof?.birthday || "")}" onchange="A.pbday(this.value)"></label>
                      ${S.prof?.birthday ? `<button type="button" class="s" onclick="A.pbday('')" aria-label="Clear birthday">✕</button>` : ""}
                    </div>
                    ${
                      md
                        ? `<p class="br-prose">${esc(md.overview || "")}</p>
                           <p class="br-prose" style="margin-top:6px"><b>☔ &amp; 💨:</b> ${esc(md.umbrellaAdvice || "")} ${esc(md.pm25Advice || "")}</p>
                           <p class="br-prose" style="margin-top:6px"><b>✨ Horoscope:</b> ${esc(hc.text || "")}</p>
                           ${
                             hc.pros || hc.cons
                               ? `<div class="br-hc-box">
                                   ${hc.pros ? `<div class="br-hc-row pro"><b>Pros :</b> <span>${esc(hc.pros)}</span></div>` : ""}
                                   ${hc.cons ? `<div class="br-hc-row con"><b>Cons :</b> <span>${esc(hc.cons)}</span></div>` : ""}
                                 </div>`
                               : ""
                           }`
                        : `<small class="g-sub">${briefLoading ? "Loading outlook & horoscope…" : "Tap ↻ Refresh above to sync today's weather & horoscope."}</small>`
                    }
                  </div>`
                : ""
            }
          </div>`;
        } else {
          const d = entry?.data || {},
            st = ctx.stats7d || {},
            saveBtn = (text, source) =>
              text
                ? `<button type="button" class="g-btn sm" onclick="A.rereadSaveText(${esc(JSON.stringify(text))},${esc(JSON.stringify(source))})">📌 Save to Reread</button>`
                : "";
          bodyHtml = `<div class="g-tiles br-kpi-strip">
              <div class="g-tile"><b>${st.habitRate7dPct || 0}%</b><small>7d Habits</small></div>
              <div class="g-tile"><b>${st.activeDaysAllTime || 0}</b><small>Active Days</small></div>
              <div class="g-tile"><b>${st.sleepLogsLast7d || 0}/7</b><small>Sleep Logs</small></div>
              <div class="g-tile"><b>${st.pauseCartSkipped || 0}</b><small>Impulse Skips</small></div>
            </div>
            <div class="br-cols">
              <div class="br-panel">
                <div class="br-head-act"><h4>🧭 How Discipline Is Right Now</h4>${saveBtn(d.disciplineState, "Discipline check")}</div>
                <p class="br-prose">${esc(d.disciplineState || d.rawText || "Tap Refresh to analyze your consistency.")}</p>
                <div class="br-head-act" style="margin-top:10px"><h4>🌿 How It Affects Daily Life</h4>${saveBtn(d.dailyLifeEffect, "Daily life effect")}</div>
                <p class="br-prose">${esc(d.dailyLifeEffect || "")}</p>
                ${(d.improvements || []).length ? `<h4 style="margin-top:10px">🛠 Practical Improvements</h4><div class="br-imp-list">${d.improvements.map((imp) => `<div class="br-imp-row"><span>${esc(imp)}</span>${saveBtn(imp, "Improvement")}</div>`).join("")}</div>` : ""}
                ${(d.rereadTakeaways || []).length ? `<h4 style="margin-top:10px">💡 Suggested Reread Notes</h4><div class="br-imp-list">${d.rereadTakeaways.map((tk) => `<div class="br-imp-row"><span>${esc(tk)}</span>${saveBtn(tk, "Gemini reflection")}</div>`).join("")}</div>` : ""}
              </div>
              <div class="br-panel">
                <h4>📖 What I Want to Reread</h4>
                <div class="row" style="margin:4px 0 8px">
                  <input id="rr-in" placeholder="Write a reminder or lesson to reread when tired…" onkeydown="if(event.key==='Enter')A.rereadAdd()">
                  <button type="button" class="g-btn sm pri" onclick="A.rereadAdd()">＋ Save</button>
                </div>
                <div class="br-reread-list">
                  ${
                    rereads.length
                      ? rereads
                          .map(
                            (r) => `<div class="br-rr-card${r.pinned ? " is-pinned" : ""}">
                              <div class="br-rr-meta"><span>${r.pinned ? "Pinned · " : ""}${esc(r.source || "Personal")} · ${esc(td(new Date(r.createdAt || Date.now())))}</span><div><button type="button" class="s" onclick="A.rereadPin('${r.id}')">${r.pinned ? "📌" : "Pin"}</button><button type="button" class="s" onclick="A.rereadDel('${r.id}')">${dc === "rr:" + r.id ? "?" : "✕"}</button></div></div>
                              <p>${esc(r.text)}</p>
                            </div>`,
                          )
                          .join("")
                      : `<div class="g-empty"><b>📖</b>Save insights from the left or write personal consistency reminders to reread anytime.</div>`
                  }
                </div>
              </div>
            </div>`;
        }
        return topStrip + tabsBar + bannerNotice + bodyHtml;
      };
      const completeTaskById = (i, shouldRender = true) => {
        const t = (S.tasks || []).find((x) => x.id == i);
        if (!t) return false;
        const pt = 10 + (t.ef || 0) * 5,
          completedAt = Date.now(),
          completedDate = td();
        S.doneTasks = S.doneTasks || [];
        S.doneTasks.push({
          cid: id(),
          task: { ...t },
          completedAt,
          completedDate,
          points: pt,
        });
        if (S.doneTasks.length > 50) S.doneTasks.splice(0, S.doneTasks.length - 50);
        S.pts += pt;
        xp(pt);
        S.tdn[completedDate] = (S.tdn[completedDate] || 0) + 1;
        if (t.rp && t.rp != "none") {
          const adv = (x) => {
            const d = new Date((x && x > td() ? x : td()) + "T12:00:00");
            if (t.rp == "daily") d.setDate(d.getDate() + 1);
            else if (t.rp == "weekly") d.setDate(d.getDate() + 7);
            else if (t.rp == "monthly") d.setMonth(d.getMonth() + 1);
            else d.setDate(d.getDate() + Math.max(1, Math.min(3650, +t.rpi || 1)));
            return td(d);
          };
          if (t.dl) t.dl = adv(t.dl);
          t.pl = adv(t.pl);
          collapsedTasks.add(i);
        } else {
          // Keep parentName on any remaining sub-tasks so their Planner/Timeline label stays "Main task - sub-task"
          (S.tasks || []).forEach((x) => {
            if (x.parentId === i) x.parentName = t.n;
          });
          S.tasks = S.tasks.filter((x) => x.id != i);
          collapsedTasks.delete(i);
        }
        Object.values(S.plan || {}).forEach((p) => {
          if (Array.isArray(p?.pri)) {
            p.pri.forEach((item) => {
              if (item && item.taskId === i) item.d = true;
            });
          }
        });
        if (shouldRender) {
          save();
          R();
        }
        return true;
      };
      const undoTaskById = (cid, shouldRender = true) => {
        const x = (S.doneTasks || []).find((d) => d.cid == cid);
        if (!x) return false;
        const task = S.tasks.find((t) => t.id == x.task.id);
        if (task) Object.assign(task, x.task);
        else S.tasks.push({ ...x.task });
        collapsedTasks.add(x.task.id);
        S.doneTasks = S.doneTasks.filter((d) => d.cid != cid);
        S.pts = Math.max(0, S.pts - x.points);
        xp(-x.points);
        const count = (S.tdn[x.completedDate] || 0) - 1;
        if (count > 0) S.tdn[x.completedDate] = count;
        else delete S.tdn[x.completedDate];
        Object.values(S.plan || {}).forEach((p) => {
          if (Array.isArray(p?.pri)) {
            p.pri.forEach((item) => {
              if (item && item.taskId === x.task.id) item.d = false;
            });
          }
        });
        tx = null;
        if (shouldRender) {
          taskPage = "overview";
          taskSection = "tasks";
          save();
          R();
        }
        return true;
      };
      // ---------- actions
      const A = {
        open: (k) =>
          arr
            ? 0
            : {
                set: () => show("⚙ Settings", vSet),
                stats: () => show("📊 Your stats", vStats),
                brief: () => {
                  briefTab = "brief";
                  show("✨ Daily Brief & Consistency", vBrief);
                  const sec = activeBriefSection();
                  fetchBriefSection(sec, false).then(() => {
                    if (sec === "evening") fetchBriefSection("morning", false);
                  });
                },
                guide: () => openGuidePop(false),
              timer: () => show("⏱ Focus timer", vTimer),
                mani: () => {
                  md = td();
                  show("📚 Logs", vMani);
                },
                tv: () => show("📺 Watchlist", vTV),
                radio: () => show("📻 Radio", vRadio),
                cal: () => show("🗓 Calendar", vCal),
                hab: () => show("📌 Habit board", vHabitPage),
                food: () => show("🍎 Fridge", vFood),
                book: () => {
                  bk = "j";
                  pg = 1e9;
                  lst = 0;
                  show("📚 Journal shelf", vBook);
                },
                safe: () => show("🔐 Safe box", vMoney),
                task: () => show("💻 Desk", vTask),
              }[k](),
        close: () => {
          $("#m").hidden = true;
          cur = 0;
        },
        closeQuickPop: () => closeQuickPop(),
        guideNext: () => {
          guideIdx = (guideIdx + 1) % guideSuggestionsList().length;
          R();
        },
        openDump: () => {
          openQuickPop(
            `<div class="guide-pop md-pop">
              <div class="guide-pop-head">
                <span class="guide-pop-greet">💭 Mind Dump</span>
                <button type="button" class="s" onclick="A.closeQuickPop()" aria-label="Close">✕</button>
              </div>
              <textarea id="md_text" class="md-box" rows="5" placeholder="Empty your head here… nothing saves unless you choose to."></textarea>
              <div id="md_msg" class="g-sub" style="margin-top:4px"></div>
              <div class="md-acts">
                <button type="button" class="g-btn pri" onclick="A.dumpKeep()">Keep it</button>
                <button type="button" class="g-btn gold" onclick="A.dumpToTask()">Turn into task</button>
                <button type="button" class="g-btn" onclick="A.dumpDiscard()">Delete</button>
              </div>
            </div>`,
            true,
          );
          setTimeout(() => $("#md_text")?.focus(), 20);
        },
        dumpKeep: () => {
          const txt = ($("#md_text")?.value || "").trim();
          if (!txt) {
            if ($("#md_msg")) $("#md_msg").textContent = "Write a thought first, or press Delete to close.";
            $("#md_text")?.focus();
            return;
          }
          const now = Date.now(),
            isLong = txt.includes("\n") || txt.length > 140;
          ensureNotesList().unshift({
            id: id(),
            kind: isLong ? "long" : "quick",
            title: "",
            body: txt,
            pinned: false,
            createdAt: now,
            updatedAt: now,
          });
          save();
          closeQuickPop();
          R();
        },
        dumpToTask: () => {
          const txt = ($("#md_text")?.value || "").trim();
          if (!txt) {
            if ($("#md_msg")) $("#md_msg").textContent = "Write a task first, or press Delete to close.";
            $("#md_text")?.focus();
            return;
          }
          const lines = txt.split(/\r?\n/),
            title = lines[0].trim().slice(0, 120) || "Task from Mind Dump",
            rest = lines.slice(1).join("\n").trim(),
            cats = ensureTaskCategories(),
            tid = id();
          S.tasks.push({
            id: tid,
            n: title,
            no: rest,
            cat: cats[0].id,
            pl: td(),
            dl: "",
            rp: "none",
            ef: 2,
            im: 3,
          });
          collapsedTasks.add(tid);
          save();
          closeQuickPop();
          R();
        },
        dumpDiscard: () => {
          closeQuickPop();
        },
        closeQuickPop: () => closeQuickPop(),
        otToggleHide: () => {
          S.otHidden = !S.otHidden;
          if (S.otHidden) otEditOpen = false;
          save();
          renderOneThingBar();
        },
        otToggleEdit: () => {
          otEditOpen = !otEditOpen;
          renderOneThingBar();
          if (otEditOpen) setTimeout(() => $("#ot-custom-in")?.focus(), 20);
        },
        otNext: () => {
          const ot = ensureOneThing();
          ot.mode = "auto";
          ot.refId = "";
          ot.done = false;
          ot.doneTitle = "";
          ot.skipIdx = (ot.skipIdx || 0) + 1;
          save();
          renderOneThingBar();
        },
        otPick: (kind, refId) => {
          const ot = ensureOneThing();
          ot.mode = kind;
          ot.refId = refId;
          ot.done = false;
          otEditOpen = false;
          save();
          renderOneThingBar();
        },
        otSetCustom: () => {
          const txt = ($("#ot-custom-in")?.value || "").trim();
          if (!txt) return;
          const ot = ensureOneThing();
          ot.mode = "custom";
          ot.customText = txt;
          ot.refId = "";
          ot.done = false;
          otEditOpen = false;
          save();
          renderOneThingBar();
        },
        otResetAuto: () => {
          const ot = ensureOneThing();
          ot.mode = "auto";
          ot.refId = "";
          ot.customText = "";
          ot.done = false;
          ot.doneTitle = "";
          otEditOpen = false;
          save();
          renderOneThingBar();
        },
        otDone: () => {
          const item = resolveOneThing(),
            ot = ensureOneThing(),
            today = td();
          if (!item || item.done) return;
          if (item.rawKind === "task") {
            ot.done = true;
            ot.doneTitle = item.title;
            A.tdone(item.refId);
            return;
          }
          if (item.rawKind === "habit") {
            ot.done = true;
            ot.doneTitle = item.title;
            A.tick(today, item.refId);
            return;
          }
          ot.done = true;
          ot.doneTitle = item.title;
          xp(10);
          save();
          renderOneThingBar();
        },
        wbStartToday: () => {
          S.lastVisitDate = td();
          closeQuickPop();
          save();
          const curWeek = weekStartOf(td()),
            prevWeek = dayoff(curWeek, -7);
          if (S.weeklyRecapSeenWeek !== curWeek && buildWeeklyRecap(prevWeek).hasAny) {
            openWeeklyRecapPop(prevWeek, true);
          }
        },
        wbPickOne: () => {
          S.lastVisitDate = td();
          otEditOpen = true;
          closeQuickPop();
          save();
          renderOneThingBar();
          setTimeout(() => $("#ot-custom-in")?.focus(), 20);
        },
        openWeeklyRecap: (wStart) => {
          const targetWeek = wStart || weekStartOf(td());
          openWeeklyRecapPop(targetWeek, false);
        },
        toggleDarkMode: () => {
          S.darkMode = !S.darkMode;
          applyTheme();
          save();
          R();
        },
        otPickEnergy: () => {
          const ot = ensureOneThing();
          ot.mode = "auto";
          ot.refId = "";
          ot.customText = "";
          ot.done = false;
          ot.doneTitle = "";
          ot.skipIdx = 0;
          otEditOpen = false;
          save();
          renderOneThingBar();
        },
        previewEnergy: (val) => {
          const n = Math.max(0, Math.min(100, Math.round(+val || 0)));
          const prof = energyProfileFor(n);
          ["energy-val-lbl", "task-energy-lbl", "ot-energy-lbl", "tl-energy-lbl"].forEach((idName) => {
            const el = document.getElementById(idName);
            if (el) el.textContent = n + "%";
          });
          document.querySelectorAll("[data-energy-mode]").forEach((el) => {
            el.textContent = `${prof.label} (≤ ⚡${prof.maxEffort})`;
          });
        },
        setEnergy: (val, autoMove = true) => {
          S.energy = Math.max(0, Math.min(100, Math.round(+val || 0)));
          A.previewEnergy(S.energy);
          if (autoMove) {
            autoSlotTasksForDate(cd || td(), false);
          }
          save();
          renderOneThingBar();
          if (curF === vTask || curF === vCal || curF === vSet) R();
        },
        gcalLoad: async () => {
          if (!driveAccessToken) {
            const ok = await A.driveConnect(true);
            if (!ok) return;
          }
          await fetchGoogleCalendarEvents(cd);
        },
        gcal: () =>
          window.open(
            "https://calendar.google.com/calendar/u/0/r",
            "_blank",
            "noopener",
          ),
        day: (k) => {
          cd = k || td();
          slotSelDate = cd;
          slotSelHours.clear();
          R();
        },
        tlDayShift: (delta) => {
          cd = dayoff(cd || td(), delta);
          slotSelDate = cd;
          slotSelHours.clear();
          R();
        },
        openTimelineDay: (d) => {
          cd = d || td();
          taskSection = "tasks";
          taskPage = "timeline";
          timelineScale = "day";
          slotSelDate = cd;
          slotSelHours.clear();
          A.open("task");
        },
        openPlannerDay: (d) => {
          cd = d || td();
          calTab = "schedule";
          slotSelDate = cd;
          slotSelHours.clear();
          A.open("cal");
        },
        psDay: (d, h, x) => {
          const P = ensurePlanDay(d);
          P.s[h] = x;
          save();
        },
        slotToggle: (d, h) => {
          if (slotSelDate !== d) {
            slotSelDate = d;
            slotSelHours.clear();
          }
          if (slotSelHours.has(h)) slotSelHours.delete(h);
          else slotSelHours.add(h);
          R();
        },
        slotPickSingle: (d, h) => {
          slotSelDate = d;
          slotSelHours = new Set([h]);
          R();
          setTimeout(() => document.getElementById("dp-slot-task")?.focus(), 30);
        },
        slotSelPreset: (d, startH, endH) => {
          slotSelDate = d;
          slotSelHours.clear();
          for (let h = startH; h < endH; h++) slotSelHours.add(h);
          R();
        },
        slotSelClear: () => {
          slotSelHours.clear();
          R();
        },
        slotCatMgr: () => {
          slotCatMgrOpen = !slotCatMgrOpen;
          if (!slotCatMgrOpen) {
            editingSlotCatId = null;
            editingTaskCategory = null;
          }
          R();
        },
        slotCatAdd: () => {
          const name = (document.getElementById("sc_name")?.value || "").trim(),
            icon = (document.getElementById("sc_ico")?.value || "").trim() || "🏷",
            color = document.getElementById("sc_col")?.value || "#dbeafe",
            isWork = !!document.getElementById("sc_work")?.checked,
            cats = ensureSlotCategories();
          if (!name) return;
          if (cats.some((c) => c.name.toLowerCase() === name.toLowerCase()))
            return showNoticePop("Category exists", `“${name}” is already in your Hour Session categories.`);
          cats.push({ id: id(), name, icon, color, isWork });
          save();
          R();
        },
        slotCatEdit: (cid) => {
          editingSlotCatId = editingSlotCatId === cid ? null : cid;
          R();
        },
        slotCatSave: (cid) => {
          const cats = ensureSlotCategories(),
            c = cats.find((x) => x.id === cid);
          if (!c) return;
          const name = (document.getElementById("sce_name_" + cid)?.value || "").trim(),
            icon = (document.getElementById("sce_ico_" + cid)?.value || "").trim() || "🏷",
            color = document.getElementById("sce_col_" + cid)?.value || c.color,
            isWork = !!document.getElementById("sce_work_" + cid)?.checked;
          if (!name) return;
          if (cats.some((x) => x.id !== cid && x.name.toLowerCase() === name.toLowerCase()))
            return showNoticePop("Category exists", `“${name}” already exists.`);
          c.name = name;
          c.icon = icon;
          c.color = color;
          c.isWork = isWork;
          editingSlotCatId = null;
          save();
          R();
        },
        slotCatDel: (cid) => {
          const cats = ensureSlotCategories();
          if (cats.length <= 1)
            return showNoticePop("Keep one category", "At least one hour session category is required.");
          if (!sure("slotcat:" + cid)) return;
          S.slotCategories = cats.filter((x) => x.id !== cid);
          Object.values(S.plan || {}).forEach((p) => {
            if (p?.slotCat) {
              Object.keys(p.slotCat).forEach((h) => {
                if (p.slotCat[h] === cid) delete p.slotCat[h];
              });
            }
          });
          if (editingSlotCatId === cid) editingSlotCatId = null;
          save();
          R();
        },
        slotTaskCatAdd: () => {
          const name = (document.getElementById("dp_tcn")?.value || "").trim(),
            categories = ensureTaskCategories();
          if (!name) return;
          if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase()))
            return showNoticePop("Category exists", `“${name}” already exists.`);
          const category = { id: id(), name };
          categories.push(category);
          selectedTaskCategory = category.id;
          save();
          R();
        },
        slotTaskCatRename: (i) => {
          const name = (document.getElementById("dp_tcr_" + i)?.value || "").trim(),
            categories = ensureTaskCategories(),
            category = categories.find((item) => item.id === i);
          if (!category || !name) return;
          if (categories.some((item) => item.id !== i && item.name.toLowerCase() === name.toLowerCase()))
            return showNoticePop("Category exists", `“${name}” already exists.`);
          category.name = name;
          editingTaskCategory = null;
          save();
          R();
        },
        slotSetCat: (d, h, catId) => {
          const P = ensurePlanDay(d);
          const cats = ensureSlotCategories();
          const c = catId ? cats.find((x) => x.id === catId) : null;
          if (!catId) {
            delete P.slotCat[h];
            delete P.work[h];
          } else {
            P.slotCat[h] = catId;
            if (c?.isWork) P.work[h] = true;
            else delete P.work[h];
          }
          (S.calRep || []).forEach((r) => {
            if (+r.h === +h && r.from <= d && repMatch(r, d)) {
              r.catId = catId || "";
              r.work = !!c?.isWork;
            }
          });
          save();
          R();
        },
        slotApplyCat: (d, catId) => {
          if (!slotSelHours.size) return;
          const P = ensurePlanDay(d);
          const cats = ensureSlotCategories();
          const c = catId ? cats.find((x) => x.id === catId) : null;
          slotSelHours.forEach((h) => {
            if (!c) {
              delete P.slotCat[h];
              delete P.work[h];
            } else {
              P.slotCat[h] = c.id;
              if (c.isWork) P.work[h] = true;
              else delete P.work[h];
            }
            (S.calRep || []).forEach((r) => {
              if (+r.h === +h && r.from <= d && repMatch(r, d)) {
                r.catId = c ? c.id : "";
                r.work = !!c?.isWork;
              }
            });
          });
          save();
          R();
        },
        slotTogWork: (d, h) => {
          const P = ensurePlanDay(d);
          if (P.work[h]) {
            delete P.work[h];
            if (P.slotCat[h] === "work") delete P.slotCat[h];
          } else {
            P.work[h] = true;
            P.slotCat[h] = "work";
          }
          save();
          R();
        },
        slotMarkWork: (d, makeWork) => {
          if (!slotSelHours.size) return;
          const P = ensurePlanDay(d);
          slotSelHours.forEach((h) => {
            if (makeWork) {
              P.work[h] = true;
              P.slotCat[h] = "work";
            } else {
              delete P.work[h];
              if (P.slotCat[h] === "work") delete P.slotCat[h];
            }
          });
          save();
          R();
        },
        slotApplyLbl: (d) => {
          const val = (document.getElementById("dp-slot-lbl")?.value || "").trim();
          if (!slotSelHours.size || !val) return;
          const P = ensurePlanDay(d);
          slotSelHours.forEach((h) => {
            P.s[h] = val;
          });
          save();
          R();
        },
        slotClearLbl: (d) => {
          if (!slotSelHours.size) return;
          const P = ensurePlanDay(d);
          slotSelHours.forEach((h) => {
            delete P.s[h];
          });
          save();
          R();
        },
        slotRepPick: (mode) => {
          slotRepMode = REPS.includes(mode) ? mode : "none";
          R();
        },
        slotRepN: (n) => {
          slotRepEveryN = Math.max(2, Math.min(365, Math.round(+n || 2)));
        },
        slotApplyRepeat: (d) => {
          if (!slotSelHours.size) return;
          const P = ensurePlanDay(d);
          const draftLbl = (
            document.getElementById("dp-slot-lbl")?.value || ""
          ).trim();
          const nInput = +(
            document.getElementById("dp-slot-rep-n")?.value || slotRepEveryN
          );
          const every = Math.max(2, Math.min(365, Math.round(nInput || 2)));
          slotRepEveryN = every;
          slotSelHours.forEach((h) => {
            if (draftLbl) P.s[h] = draftLbl;
            const text = P.s[h] !== undefined ? P.s[h] : slotLabelFor(d, h);
            const work = isWorkSlot(d, h);
            const cat = slotCatFor(d, h);
            const catId = P.slotCat?.[h] || cat?.id || "";
            S.calRep = (S.calRep || []).filter(
              (r) => !(r.h == +h && r.from <= d),
            );
            if (slotRepMode !== "none" && (text || work || catId)) {
              const entry = {
                id: id(),
                h: +h,
                t: text || "",
                work,
                catId,
                rep: slotRepMode,
                from: d,
              };
              if (slotRepMode === "everyN") entry.every = every;
              S.calRep.push(entry);
            }
          });
          save();
          R();
        },
        slotAssignTask: (d) => {
          const tid = document.getElementById("dp-slot-task")?.value;
          const t = (S.tasks || []).find((x) => x.id === tid);
          if (!t || !slotSelHours.size) return;
          const sorted = [...slotSelHours].sort((a, b) => a - b);
          const startH = sorted[0];
          const endH = sorted[sorted.length - 1] + 1;
          t.pl = d;
          t.tstart = `${pad(startH)}:00`;
          t.tend = `${pad(Math.min(24, endH))}:00`;
          delete t.autoDeferredFrom;
          // Apply repeat if chosen on the multi-slot bar
          if (slotRepMode && slotRepMode !== "none") {
            const every = Math.max(
              2,
              Math.min(
                365,
                Math.round(
                  +(
                    document.getElementById("dp-slot-rep-n")?.value ||
                    slotRepEveryN
                  ) || 2,
                ),
              ),
            );
            sorted.forEach((h) => {
              S.calRep = (S.calRep || []).filter(
                (r) => !(r.h == +h && r.from <= d),
              );
              const entry = {
                id: id(),
                h: +h,
                t: taskDisplayTitle(t),
                work: isWorkSlot(d, h),
                catId: S.plan[d]?.slotCat?.[h] || slotCatFor(d, h)?.id || "",
                taskCatId: t.cat || "",
                rep: slotRepMode,
                from: d,
              };
              if (slotRepMode === "everyN") entry.every = every;
              S.calRep.push(entry);
            });
          }
          slotSelHours.clear();
          save();
          R();
        },
        taskQuickAssign: (d, tid) => {
          const t = (S.tasks || []).find((x) => x.id === tid);
          if (!t) return;
          if (slotSelDate === d && slotSelHours.size) {
            const sorted = [...slotSelHours].sort((a, b) => a - b);
            t.pl = d;
            t.tstart = `${pad(sorted[0])}:00`;
            t.tend = `${pad(Math.min(24, sorted[sorted.length - 1] + 1))}:00`;
            delete t.autoDeferredFrom;
            slotSelHours.clear();
            save();
            R();
            return;
          }
          const P = ensurePlanDay(d);
          const isToday = d === td();
          const minHour = isToday ? new Date().getHours() + 1 : 0;
          const pool = HRS.filter((h) => P.work[h] && h >= minHour);
          const fallback = pool.length
            ? pool
            : HRS.filter(
                (h) =>
                  h >= Math.max(9, minHour) &&
                  h <= (isToday ? 23 : 20) &&
                  !slotLabelFor(d, h),
              );
          if (!fallback.length) {
            return alert(
              isToday
                ? "No future hours left today — switch to tomorrow or tap a slot directly."
                : "No free slots available on this day.",
            );
          }
          const free =
            fallback.find((h) => tasksAtHour(d, h).active.length === 0) ??
            fallback[0];
          t.pl = d;
          t.tstart = `${pad(free)}:00`;
          t.tend = `${pad(Math.min(24, free + 1))}:00`;
          save();
          R();
        },
        taskUnassignTime: (tid) => {
          const t = (S.tasks || []).find((x) => x.id === tid);
          if (!t) return;
          delete t.tstart;
          delete t.tend;
          save();
          R();
        },
        nav: (n) => {
          cm = new Date(cm.getFullYear(), cm.getMonth() + n, 1);
          R();
        },
        cadd: () => {
          const t = v("et").trim();
          if (!t) return;
          const stamp = (time) =>
            cd.replaceAll("-", "") + "T" + time.replace(":", "") + "00";
          window.open(
            "https://calendar.google.com/calendar/u/0/r/eventedit?text=" +
              encodeURIComponent(t) +
              "&dates=" +
              stamp(v("es")) +
              "/" +
              stamp(v("ee")),
            "_blank",
            "noopener",
          );
        },
        hadd: () => {
          const n = v("hn").trim();
          if (n) {
            S.habits.push({ id: id(), n });
            save();
            R();
          }
        },
        hx: (i) => {
          hx = hx == i ? null : i;
          R();
        },
        hset: (i, x) => {
          if (x.trim()) {
            S.habits.find((h) => h.id == i).n = x.trim();
            save();
          }
        },
        hcolor: (i, x) => {
          const h = S.habits.find((item) => item.id == i);
          if (!h || !/^#[0-9a-f]{6}$/i.test(x)) return;
          h.c = x;
          save();
          R();
        },
        hdel: (i) => {
          if (sure(i)) {
            S.habits = S.habits.filter((x) => x.id != i);
            save();
            R();
          }
        },
        habtab: (k) => {
          if (k === "manifest") {
            calTab = "manifest";
            return A.open("cal");
          }
          habitTab = k;
          R();
        },
        hgrange: (r) => {
          habitGraphRange = ["w", "m", "y"].includes(r) ? r : "w";
          R();
        },
        hgnav: (delta) => {
          habitGraphAnchor = shiftAnchor(
            habitGraphAnchor,
            habitGraphRange,
            delta,
          );
          R();
        },
        hgscope: (s) => {
          habitGraphScope = ["all", "manual", "auto"].includes(s) ? s : "all";
          R();
        },
        hgfocus: (hid) => {
          habitGraphFocus = habitGraphFocus === hid ? "" : hid;
          R();
        },
        hgtable: () => {
          habitTableOpen = !habitTableOpen;
          R();
        },
        fgRange: (r) => {
          foodGraphRange = ["w", "m", "y"].includes(r) ? r : "w";
          R();
        },
        fgNav: (delta) => {
          foodGraphAnchor = shiftAnchor(foodGraphAnchor, foodGraphRange, delta);
          R();
        },
        fpie: (m) => {
          foodPieMode = m === "meals" ? "meals" : "macros";
          R();
        },
        finfo: (key) => {
          const INFO = {
            k: {
              title: "🔥 Calories",
              role: "Total daily energy from carbs, protein, and fats.",
              sources: [
                "Rice, noodles, bread, pasta, potatoes, oats",
                "Meat, chicken, fish, eggs, tofu, beans",
                "Cooking oils, nuts, seeds, avocado, dairy",
                "Sweetened drinks, pastries, desserts",
              ],
              thai: [
                "ข้าวผัด",
                "ผัดไทย",
                "ข้าวมันไก่",
                "ข้าวเหนียวหมูปิ้ง",
                "ผัดซีอิ๊ว",
              ],
              tip: "For lighter calories, pick clear soups (แกงจืด, ก๋วยเตี๋ยวน้ำใส) and steamed or grilled dishes over deep-fried ones.",
            },
            p: {
              title: "🍗 Protein",
              role: "Builds and repairs muscle, supports recovery, and keeps you full longer.",
              sources: [
                "Chicken breast, turkey, lean pork, lean beef",
                "Eggs & egg whites",
                "Fish, salmon, tuna, shrimp, squid",
                "Tofu, tempeh, edamame, beans, lentils",
                "Greek yogurt, milk, soy milk, protein powder",
              ],
              thai: [
                "ไก่ย่าง",
                "หมูปิ้ง",
                "ปลาเผา / ปลานึ่งซีอิ๊ว",
                "แกงจืดเต้าหู้หมูสับ",
                "ไข่ต้ม / น้ำเต้าหู้",
              ],
              tip: "Spread protein evenly across meals (~20–35g each) to support steady muscle building and recovery.",
            },
            c: {
              title: "🍚 Carbs",
              role: "Primary fuel for workouts, brain focus, and everyday energy.",
              sources: [
                "Rice, bread, toast, oats, cereal",
                "Noodles, pasta, wraps, tortillas",
                "Potatoes, sweet potatoes, corn, taro",
                "Fruits (banana, mango, apple, berries)",
                "Beans, lentils, chickpeas",
              ],
              thai: [
                "ข้าวสวย / ข้าวเหนียว",
                "เส้นเล็ก / เส้นใหญ่ (ก๋วยเตี๋ยวน้ำใส)",
                "วุ้นเส้น",
                "ผัดซีอิ๊ว / ข้าวต้ม",
                "ขนมครก / ข้าวเหนียวมะม่วง",
              ],
              tip: "Choose ข้าวกล้อง, ข้าวไรซ์เบอร์รี่, or sweet potato for longer-lasting energy instead of sweet drinks.",
            },
            f: {
              title: "🥑 Fats",
              role: "Supports hormone balance, vitamin absorption, and brain & joint health.",
              sources: [
                "Avocado, olive oil, canola oil, sesame oil",
                "Nuts (almonds, cashews, walnuts, peanuts)",
                "Seeds (chia, flax, sunflower, sesame)",
                "Fatty fish (salmon, mackerel, sardines)",
                "Egg yolks, cheese, butter, coconut milk",
              ],
              thai: [
                "แกงมัสมั่น / อาหารใส่กะทิ",
                "ถั่วลิสงคั่วในผัดไทย",
                "คอหมูย่าง / หมูกรอบ",
                "ผัดผักใส่น้ำมัน",
                "กล้วยทอด / ปอเปี๊ยะทอด",
              ],
              tip: "Lean toward unsaturated fats from fish, nuts, and avocado, and keep deep-fried dishes and heavy coconut cream moderate.",
            },
            s: {
              title: "🍬 Sugar",
              isCap: true,
              role: "Fast energy — best kept under your daily limit to avoid energy crashes.",
              sources: [
                "Soda, iced teas, sweetened coffee & energy drinks",
                "Cookies, cakes, pastries, candy, ice cream",
                "Flavored yogurt, sweetened milk & boxed juices",
                "Sweet sauces, ketchup, honey, syrups",
              ],
              thai: [
                "ชาเย็น / โอเลี้ยง",
                "ชามะนาว / นมเย็น",
                "ข้าวเหนียวมะม่วง",
                "บัวลอย / ลอดช่อง",
                "ทองหยิบ / ฝอยทอง / โรตีนมข้น",
              ],
              tip: "Ask for less sweet (หวานน้อย / 0–25%) at drink stalls and grab fresh whole fruit (guava, papaya, dragon fruit) for sweet cravings.",
            },
            na: {
              title: "🧂 Sodium",
              isCap: true,
              role: "Supports hydration and nerve signals, though excess causes bloating and high blood pressure.",
              sources: [
                "Table salt, soy sauce, fish sauce, oyster sauce",
                "Instant noodles, canned soups & frozen meals",
                "Chips, crackers, salted nuts & fast food",
                "Processed meats (sausage, ham, bacon, meatballs)",
              ],
              thai: [
                "น้ำปลา / ซอสหอยนางรม / ซีอิ๊วขาว",
                "ไข่เค็ม",
                "บะหมี่กึ่งสำเร็จรูป (มาม่า)",
                "น้ำซุปก๋วยเตี๋ยว",
                "หมูยอ / ลูกชิ้น",
              ],
              tip: "Leave some noodle or soup broth in the bowl and skip adding extra fish sauce at the table to cut sodium easily.",
            },
            po: {
              title: "🍌 Potassium",
              role: "Balances sodium, helps prevent muscle cramps, and supports heart & nerve health.",
              sources: [
                "Bananas, oranges, avocado, kiwi, melon",
                "Potatoes, sweet potatoes, pumpkin, squash",
                "Spinach, leafy greens, tomatoes, mushrooms",
                "Beans, lentils, yogurt, salmon, coconut water",
              ],
              thai: [
                "กล้วยน้ำว้า / กล้วยหอม",
                "น้ำมะพร้าวสด (ไม่ใส่น้ำตาล)",
                "ผักบุ้ง / คะน้า",
                "ฟักทอง / ข้าวโพดต้ม",
                "มะละกอ / มะม่วง / แตงโม",
              ],
              tip: "Pairing potassium-rich foods like bananas or coconut water with higher-sodium Thai meals helps balance electrolytes.",
            },
            ch: {
              title: "🥚 Cholesterol",
              isCap: true,
              role: "Needed in small amounts for cells and hormones — keep within your limit, especially with saturated fat.",
              sources: [
                "Egg yolks & rich bakery items",
                "Shellfish (shrimp, squid, crab, lobster)",
                "Organ meats (liver, kidney, heart)",
                "Fatty cuts of meat, pork belly, butter, cream, cheese",
              ],
              thai: [
                "ไข่เจียว / ไข่ดาว",
                "กุ้ง / ปลาหมึก (เช่น ผัดไทย, ข้าวผัดทะเล)",
                "ต้มเลือดหมู / เครื่องในหมู",
                "หมูกรอบ / หนังไก่",
                "ข้าวผัดปู",
              ],
              tip: "Mix 1 whole egg with extra egg whites and alternate shrimp/organ dishes with skinless chicken, fish, or tofu.",
            },
          };
          const item = INFO[key];
          if (!item) return;
          const G = {
            k: 2000,
            p: 100,
            c: 250,
            f: 65,
            s: 30,
            na: 2300,
            po: 3500,
            ch: 300,
            ...(S.goals || {}),
          };
          const unit = key === "k" ? " kcal" : key === "na" || key === "po" || key === "ch" ? "mg" : "g";
          const todayVal = Math.round(
            (S.food || [])
              .filter((x) => x.d == fd)
              .reduce((a, x) => a + (+x[key] || 0), 0),
          );
          const goalVal = Math.max(1, +G[key] || 1);
          openQuickPop(
            `<div class="guide-pop fd-info-pop" role="dialog" aria-modal="true" aria-label="${esc(item.title)} food sources">
              <div class="guide-pop-head">
                <div>
                  <span class="guide-pop-greet">${item.isCap ? "Limit guide" : "Food source guide"}</span>
                  <div class="fd-info-today">Today: <b>${todayVal}${unit}</b> / ${item.isCap ? "max " : ""}${goalVal}${unit}</div>
                </div>
                <button type="button" class="guide-pop-x" onclick="A.closeQuickPop()" aria-label="Close">✕</button>
              </div>
              <div class="guide-pop-card fd-info-card">
                <h2 class="guide-pop-title">${item.title}</h2>
                <p class="guide-pop-detail">${esc(item.role)}</p>
                <div class="fd-info-sec">
                  <b>Common sources</b>
                  <ul>${item.sources.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
                </div>
                <div class="fd-info-sec is-thai">
                  <b>🇹🇭 Thai food examples</b>
                  <ul>${item.thai.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
                </div>
                <div class="fd-info-tip">💡 ${esc(item.tip)}</div>
              </div>
              <div class="guide-pop-foot">
                <button type="button" class="g-btn sm pri" onclick="A.closeQuickPop()">Got it</button>
              </div>
            </div>`,
          );
        },
        hgchart: (t) => {
          habitChartType = t === "line" ? "line" : "bar";
          R();
        },
        jtrrange: (r) => {
          jrnTrackRange = ["w", "m", "y"].includes(r) ? r : "w";
          R();
        },
        jtrnav: (delta) => {
          jrnTrackAnchor = shiftAnchor(jrnTrackAnchor, jrnTrackRange, delta);
          R();
        },
        mnform: (forceVal) => {
          manifestFormOpen = typeof forceVal === "boolean" ? forceVal : !manifestFormOpen;
          R();
        },
        mnfilter: (f) => {
          manifestFormOpen = false;
          manifestFilter = ["all", "active", "manifested"].includes(f)
            ? f
            : "active";
          R();
        },
        mncat: (cat) => {
          manifestCatFilter = cat || "all";
          R();
        },
        mncatMgr: () => {
          manifestCatMgrOpen = !manifestCatMgrOpen;
          if (!manifestCatMgrOpen) manifestCatEditId = null;
          R();
        },
        mncatAdd: () => {
          const name = (document.getElementById("mnc_n")?.value || "").trim();
          const emo = (document.getElementById("mnc_e")?.value || "✨").trim() || "✨";
          const col = document.getElementById("mnc_c")?.value || "#8f6fe0";
          if (!name) return;
          const cats = ensureManifestCats();
          if (cats.some((c) => c.k.toLowerCase() === name.toLowerCase())) {
            showNoticePop("Category exists", `“${name}” is already in your Manifestation categories.`);
            return;
          }
          cats.push({ id: id(), k: name, e: emo, c: col });
          save();
          R();
        },
        mncatEdit: (cid) => {
          manifestCatEditId = cid || null;
          R();
        },
        mncatSave: (cid) => {
          const cats = ensureManifestCats();
          const cat = cats.find((c) => c.id === cid);
          if (!cat) return;
          const nextName = (document.getElementById("mce_n_" + cid)?.value || "").trim();
          const nextEmo = (document.getElementById("mce_e_" + cid)?.value || "✨").trim() || "✨";
          const nextCol = document.getElementById("mce_c_" + cid)?.value || cat.c;
          if (!nextName) return;
          if (cats.some((c) => c.id !== cid && c.k.toLowerCase() === nextName.toLowerCase())) {
            showNoticePop("Duplicate name", `Another category is already named “${nextName}”.`);
            return;
          }
          const prevName = cat.k;
          cat.k = nextName;
          cat.e = nextEmo;
          cat.c = nextCol;
          if (prevName.toLowerCase() !== nextName.toLowerCase()) {
            ensureManifestations().forEach((m) => {
              if (String(m.cat || "").trim().toLowerCase() === prevName.toLowerCase()) {
                m.cat = nextName;
              }
            });
            Object.values(S.jr || {}).forEach((j) => {
              if (Array.isArray(j?.mnCats)) {
                j.mnCats = j.mnCats.map((c) =>
                  String(c || "").trim().toLowerCase() === prevName.toLowerCase() ? nextName : c,
                );
              }
            });
            if (manifestCatFilter.toLowerCase() === prevName.toLowerCase()) {
              manifestCatFilter = nextName;
            }
          }
          manifestCatEditId = null;
          save();
          R();
        },
        mncatDel: (cid) => {
          const cats = ensureManifestCats();
          if (cats.length <= 1) {
            showNoticePop("Keep one category", "At least one Manifestation category is required.");
            return;
          }
          if (!sure("mncat:" + cid)) return;
          const target = cats.find((c) => c.id === cid);
          if (!target) return;
          const nextList = cats.filter((c) => c.id !== cid);
          S.manifestCats = nextList;
          const fallback = nextList[0].k;
          ensureManifestations().forEach((m) => {
            if (String(m.cat || "").trim().toLowerCase() === target.k.toLowerCase()) {
              m.cat = fallback;
            }
          });
          Object.values(S.jr || {}).forEach((j) => {
            if (Array.isArray(j?.mnCats)) {
              j.mnCats = j.mnCats.filter(
                (c) => String(c || "").trim().toLowerCase() !== target.k.toLowerCase(),
              );
            }
          });
          if (manifestCatFilter.toLowerCase() === target.k.toLowerCase()) {
            manifestCatFilter = "all";
          }
          if (manifestCatEditId === cid) manifestCatEditId = null;
          save();
          R();
        },
        openManifestCat: (slotIdx) => {
          const slot = ensureVisionPics()[slotIdx];
          manifestCatFilter = slot?.label || "all";
          manifestFilter = "all";
          manifestFormOpen = !ensureManifestations().some(
            (m) => normManifestCat(m.cat).toLowerCase() === manifestCatFilter.toLowerCase(),
          );
          calTab = "manifest";
          if (curF !== vCal) A.open("cal");
          else R();
        },
        openVisionCat: (cat) => {
          visionFocusLabel = normManifestCat(cat);
          calTab = "vision";
          if (curF !== vCal) A.open("cal");
          else R();
          setTimeout(() => {
            if (visionFocusLabel === normManifestCat(cat)) {
              visionFocusLabel = "";
              document.querySelector(".vision-slot.is-linked-focus")?.classList.remove("is-linked-focus");
            }
          }, 2200);
        },
        mnpreset: (key) => {
          const t = MN_TEMPLATES[key];
          if (!t) return;
          if ($("#mnc")) $("#mnc").value = normManifestCat(t.cat);
          if ($("#mnd")) $("#mnd").value = t.desire;
          if ($("#mnf")) $("#mnf").value = t.feeling;
          if ($("#mna")) $("#mna").value = t.action;
          if ($("#mnp")) $("#mnp").value = t.affirmation;
        },
        mnadd: () => {
          const desire = v("mnd").trim();
          if (!desire) return alert("Write what you are manifesting first.");
          const actionText = v("mna").trim();
          const steps = actionText
            ? actionText
                .split(/[,;\n+]+/)
                .map((s) => s.replace(/^[\s•\-*]+/, "").trim())
                .filter(Boolean)
                .map((text) => ({ id: id(), text, done: false }))
            : [];
          ensureManifestations().unshift({
            id: id(),
            cat: v("mnc") || "Mindset",
            desire,
            feeling: v("mnf").trim(),
            action: actionText,
            steps,
            affirmation: v("mnp").trim(),
            status: "active",
            on: {},
            created: td(),
          });
          manifestFormOpen = false;
          manifestFilter = "active";
          xp(3);
          save();
          R();
        },
        mnensureSteps: (m) => {
          if (!Array.isArray(m.steps)) {
            m.steps = m.action
              ? String(m.action)
                  .split(/[,;\n+]+/)
                  .map((s) => s.replace(/^[\s•\-*]+/, "").trim())
                  .filter(Boolean)
                  .map((text) => ({ id: id(), text, done: false }))
              : [];
          }
          return m.steps;
        },
        mnstepadd: (mid) => {
          const m = ensureManifestations().find((x) => x.id === mid);
          const inp = document.getElementById("mns_" + mid);
          const text = (inp?.value || "").replace(/^[\s•\-*]+/, "").trim();
          if (!m || !text) return;
          A.mnensureSteps(m).push({ id: id(), text, done: false });
          save();
          R();
        },
        mnsteptog: (mid, sid) => {
          const m = ensureManifestations().find((x) => x.id === mid);
          if (!m) return;
          const st = A.mnensureSteps(m).find((x) => x.id === sid);
          if (!st) return;
          st.done = !st.done;
          if (st.done) xp(3);
          save();
          R();
        },
        mnstepdel: (mid, sid) => {
          if (!sure("mns:" + sid)) return;
          const m = ensureManifestations().find((x) => x.id === mid);
          if (!m) return;
          m.steps = A.mnensureSteps(m).filter((x) => x.id !== sid);
          save();
          R();
        },
        mnsteptotask: (mid, sid) => {
          const m = ensureManifestations().find((x) => x.id === mid);
          if (!m) return;
          const st = A.mnensureSteps(m).find((x) => x.id === sid);
          if (!st) return;
          S.tasks = S.tasks || [];
          S.tasks.push({
            id: id(),
            n: st.text,
            cat: ensureTaskCategories()[0].id,
            im: 4,
            ur: 3,
            ef: 2,
            pl: td(),
            rep: "none",
            no: `From Manifest: ${m.desire}`,
          });
          xp(2);
          save();
          alert(`Added "${st.text}" to Tasks!`);
        },
        mnsteptohabit: (mid, sid) => {
          const m = ensureManifestations().find((x) => x.id === mid);
          if (!m) return;
          const st = A.mnensureSteps(m).find((x) => x.id === sid);
          if (!st) return;
          S.habits = S.habits || [];
          S.habits.push({ id: id(), n: st.text });
          xp(2);
          save();
          alert(`Added "${st.text}" to Habits!`);
        },
        mnedit: (mid) => {
          if (expandedManifest.has(mid)) expandedManifest.delete(mid);
          else expandedManifest.add(mid);
          R();
        },
        mnset: (mid, f, x) => {
          const m = ensureManifestations().find((item) => item.id === mid);
          if (!m) return;
          m[f] = f === "cat" ? x : x.trim();
          if (f === "action") {
            m.steps = x
              .split(/[,;\n+]+/)
              .map((s) => s.replace(/^[\s•\-*]+/, "").trim())
              .filter(Boolean)
              .map((text) => ({ id: id(), text, done: false }));
          }
          save();
          R();
        },
        mntogstatus: (mid) => {
          const m = ensureManifestations().find((item) => item.id === mid);
          if (!m) return;
          const nextDone = m.status !== "manifested";
          m.status = nextDone ? "manifested" : "active";
          if (nextDone) xp(10);
          save();
          R();
        },
        mndel: (mid) => {
          if (!sure("mn:" + mid)) return;
          S.manifestations = ensureManifestations().filter(
            (item) => item.id !== mid,
          );
          expandedManifest.delete(mid);
          save();
          R();
        },
        mntick: (d, mid) => {
          const m = ensureManifestations().find((item) => item.id === mid);
          if (!m) return;
          m.on = m.on || {};
          const on = !m.on[d];
          m.on[d] = on;
          xp(on ? 4 : -4);
          save();
          R();
        },
        tick: (d, i) => {
          S.hl[d + i] = !S.hl[d + i];
          xp(S.hl[d + i] ? 5 : -5);
          save();
          R();
        },
        note: () => {
          S.notes[td()] = v("nt");
          save();
        },
        pic: (i) => {
          const f = i.files[0];
          if (!f) return;
          const im = new Image();
          im.onload = () => {
            const c = document.createElement("canvas");
            c.width = c.height = 96;
            const s = Math.min(im.width, im.height);
            c.getContext("2d").drawImage(
              im,
              (im.width - s) / 2,
              (im.height - s) / 2,
              s,
              s,
              0,
              0,
              96,
              96,
            );
            fimg = c.toDataURL("image/jpeg", 0.6);
          };
          im.src = URL.createObjectURL(f);
        },
        vpicSlot: async (input, i) => {
          const mode = visionBoardMode,
            period = mode === "monthly" ? visionMonth : visionYear;
          const file = input.files && input.files[0];
          input.value = "";
          if (!file) return;
          if (visionBusy)
            return alert("Please wait for the current picture to finish processing.");
          if (!file.type.startsWith("image/"))
            return alert("Please choose an image file.");
          if (file.size > VISION_HD_MAX_FILE_BYTES)
            return alert("Please choose a photo smaller than 12 MB.");
          visionBusy = true;
          R();
          try {
            // Keep the exact original file bytes & pixels (zero downsampling or re-encoding loss)
            const fullSrc = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result || ""));
              reader.onerror = () => reject(new Error("Could not read this picture."));
              reader.readAsDataURL(file);
            });
            // Create a lightweight preview only for localStorage/instant fallback while full-res loads
            const thumbSrc = await new Promise((resolve) => {
              const image = new Image(),
                url = URL.createObjectURL(file);
              image.onload = () => {
                URL.revokeObjectURL(url);
                try {
                  const scale = Math.min(
                      1,
                      320 / Math.max(image.naturalWidth, image.naturalHeight),
                    ),
                    canvas = document.createElement("canvas");
                  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
                  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
                  const context = canvas.getContext("2d");
                  if (!context) return resolve("");
                  context.imageSmoothingEnabled = true;
                  context.imageSmoothingQuality = "high";
                  context.drawImage(image, 0, 0, canvas.width, canvas.height);
                  let dataUrl = canvas.toDataURL("image/jpeg", 0.68);
                  if (dataUrl.length > 28000) dataUrl = canvas.toDataURL("image/jpeg", 0.56);
                  resolve(dataUrl);
                } catch {
                  resolve("");
                }
              };
              image.onerror = () => {
                URL.revokeObjectURL(url);
                resolve("");
              };
              image.src = url;
            });
            const hdId = `hd_${id()}`;
            await putVisionHdLocal(hdId, fullSrc);
            const slot = ensureVisionPics(mode, period)[i];
            if (slot) {
              const oldHdId = slot.hdId;
              slot.hdId = hdId;
              slot.src = thumbSrc;
              save(false);
              scheduleDriveVisionSync(2000);
              if (oldHdId && oldHdId !== hdId) {
                if (!collectVisionHdIds(S.visionBoards).has(oldHdId))
                  deleteVisionHdLocal(oldHdId);
              }
            }
          } catch (error) {
            console.error("Vision picture could not be added:", error);
            alert(`Could not add picture: ${error.message}`);
          } finally {
            visionBusy = false;
            R();
            const qp = $("#quick-pop");
            if (qp && !qp.hidden && qp.querySelector(".vision-lightbox")) A.vpicOpen(i);
          }
        },
        vpicOpen: (i) => {
          const mode = visionBoardMode,
            period = mode === "monthly" ? visionMonth : visionYear,
            pics = ensureVisionPics(mode, period),
            pic = pics[i];
          if (!pic || (!pic.src && !pic.hdId)) return;
          const renderSrc = getVisionRenderSrc(pic);
          const filledIdx = pics
              .map((p, idx) => (p.src || p.hdId ? idx : -1))
              .filter((x) => x >= 0),
            pos = filledIdx.indexOf(i),
            prevIdx = filledIdx.length > 1 ? filledIdx[(pos - 1 + filledIdx.length) % filledIdx.length] : -1,
            nextIdx = filledIdx.length > 1 ? filledIdx[(pos + 1) % filledIdx.length] : -1;
          openQuickPop(`
            <div class="guide-pop vision-lightbox" role="dialog" aria-modal="true" aria-label="${esc(pic.label)}">
              <div class="guide-pop-head">
                <div>
                  <div class="guide-pop-kicker">${mode === "monthly" ? "Monthly" : "Yearly"} Vision · ${i + 1}/10</div>
                  <b>${esc(pic.label)}</b>
                </div>
                <button type="button" class="s" onclick="A.closeQuickPop()" aria-label="Close full picture">✕</button>
              </div>
              <div class="vlb-stage">
                ${prevIdx >= 0 ? `<button type="button" class="vlb-nav prev" onclick="A.vpicOpen(${prevIdx})" aria-label="Previous picture">◀</button>` : ""}
                <img class="vlb-img"${renderSrc ? ` src="${renderSrc}"` : ""}${pic.hdId ? ` data-vhd="${esc(pic.hdId)}"` : ""} alt="${esc(pic.label)}">
                ${nextIdx >= 0 ? `<button type="button" class="vlb-nav next" onclick="A.vpicOpen(${nextIdx})" aria-label="Next picture">▶</button>` : ""}
              </div>
              <div class="vlb-acts">
                <label class="g-btn sm vlb-replace">
                  📷 Replace photo
                  <input type="file" accept="image/*" hidden onchange="A.vpicSlot(this,${i})" ${visionBusy ? "disabled" : ""}>
                </label>
                <button type="button" class="g-btn sm pri" onclick="A.closeQuickPop()">Done</button>
              </div>
            </div>
          `);
          if (pic.hdId) hydrateVisionHdIds([pic.hdId]);
        },
        vplabel: (i, x) => {
          const slot = ensureVisionPics()[i];
          if (!slot) return;
          const prevLabel = slot.label;
          const nextLabel = x.trim() || VISION_LABELS[i] || "Vision";
          slot.label = nextLabel;
          if (prevLabel && prevLabel.toLowerCase() !== nextLabel.toLowerCase()) {
            ensureManifestations().forEach((m) => {
              if (normManifestCat(m.cat).toLowerCase() === prevLabel.toLowerCase()) {
                m.cat = nextLabel;
              }
            });
            if (manifestCatFilter.toLowerCase() === prevLabel.toLowerCase()) {
              manifestCatFilter = nextLabel;
            }
            Object.values(S.jr || {}).forEach((entry) => {
              if (Array.isArray(entry?.mnCats)) {
                entry.mnCats = entry.mnCats.map((c) =>
                  normManifestCat(c).toLowerCase() === prevLabel.toLowerCase() ? nextLabel : c,
                );
              }
            });
          }
          save(false);
          scheduleDriveVisionSync(2500);
          R();
        },
        vpicSlotDel: (i) => {
          if (!sure(visionConfirmKey(i))) return;
          const slot = ensureVisionPics()[i];
          if (slot) {
            const oldHdId = slot.hdId;
            slot.src = "";
            delete slot.hdId;
            save(false);
            scheduleDriveVisionSync(2000);
            if (oldHdId && !collectVisionHdIds(S.visionBoards).has(oldHdId))
              deleteVisionHdLocal(oldHdId);
          }
          R();
        },
        vboardMode: (mode) => {
          if (mode !== "monthly" && mode !== "yearly") return;
          visionBoardMode = mode;
          R();
        },
        vboardShift: (delta) => {
          if (visionBoardMode === "monthly") {
            const date = new Date(`${visionMonth}-01T12:00:00`);
            date.setMonth(date.getMonth() + delta);
            visionMonth = td(date).slice(0, 7);
          } else visionYear = String(+visionYear + delta);
          R();
        },
        driveConfirmOk: async () => {
          const fn = pendingDriveAction;
          pendingDriveAction = null;
          closeQuickPop();
          if (typeof fn === "function") await fn();
        },
        driveToggleAutoSync: () => {
          S.driveAutoSync = S.driveAutoSync === false ? true : false;
          save(false);
          if (S.driveAutoSync && driveAccessToken) {
            setDriveMsg("Auto-sync turned ON — changes save to Google Drive automatically.");
            scheduleDrivePush(1500);
          } else {
            clearTimeout(drivePushTimer);
            clearTimeout(driveVisionTimer);
            setDriveMsg("Auto-sync turned OFF — use Sync All Now whenever you want.");
          }
          R();
        },
        driveSwitchAccount: () => A.driveConnect(true),
        driveConnect: async (forceChooser = true) => {
          if (driveBusy) return false;
          driveBusy = true;
          driveSigningIn = true;
          setDriveMsg("Choose the Google account to use for Drive & Calendar…");
          R();
          try {
            const cfg = await resolveDriveConfig();
            if (!cfg?.oAuthClientId) {
              throw new Error(
                "Could not load Google OAuth Client ID. Check firebase-drive-config.js.",
              );
            }
            if (forceChooser) {
              driveAccessToken = null;
            }
            const ok = await ensureDriveAccess(true, forceChooser);
            if (!ok) {
              setDriveMsg("Sign-in cancelled or access was not granted.");
              return false;
            }
            setDriveMsg(
              `Connected as ${driveEmail || driveUser?.email || "Google user"} · Folder: "Wonderland data"`,
            );
            driveBusy = false;
            driveSigningIn = false;
            R();
            await A.driveSyncAll({ silentFirstCheck: true });
            return true;
          } catch (e) {
            console.error("Google Drive sign-in failed:", e);
            setDriveMsg(e?.message || "Could not connect Google Drive.");
            return false;
          } finally {
            driveSigningIn = false;
            driveBusy = false;
            R();
          }
        },
        driveDisconnect: async () => {
          clearTimeout(drivePushTimer);
          clearTimeout(driveVisionTimer);
          const oldToken = driveAccessToken;
          driveAccessToken = null;
          driveUser = null;
          driveStorageQuota = null;
          driveLinked = false;
          gcalEventsByDate = {};
          gcalMsg = "";
          setDriveEmail("");
          try { localStorage.removeItem(KEY + "_gdrive_linked"); } catch {}
          try {
            if (oldToken && window.google?.accounts?.oauth2?.revoke) {
              window.google.accounts.oauth2.revoke(oldToken, () => {});
            }
          } catch {}
          setDriveMsg("Disconnected from Google Drive.");
          R();
        },
        driveSyncAll: async (opts = {}) => {
          if (driveBusy) return;
          driveBusy = true;
          setDriveMsg('Syncing all data & Vision Board photos to "Wonderland data"…');
          R();
          try {
            if (!driveAccessToken) {
              const ok = await ensureDriveAccess(true);
              if (!ok) {
                setDriveMsg("Could not refresh Google Drive access — please try again.");
                return;
              }
            }
            const rootId = await driveEnsureFolder(DRIVE_ROOT_FOLDER, "", "root");
            const backupFile = await driveFindFile(DRIVE_BACKUP_NAME, rootId, "app_backup");
            let remotePayload = null;
            if (backupFile) {
              remotePayload = await driveDownloadJson(backupFile.id);
              if (!remotePayload?.data || typeof remotePayload.data !== "object") {
                throw new Error("Existing Google Drive backup could not be read — sync stopped so your Drive data is not overwritten.");
              }
            }
            const localT = Number(S.t || 0);
            const remoteT = Number(remotePayload?.clientUpdatedAt || 0);
            const localHasData = stateHasCoreData(S);
            const remoteHasData = !!(remotePayload?.data && stateHasCoreData(remotePayload.data));
            const remoteHasMissingProfileOrLayout = !!(
              remotePayload?.data &&
              ((!S.prof?.img && !!remotePayload.data?.prof?.img) ||
                (!S.prof?.name && !!remotePayload.data?.prof?.name) ||
                (!Object.keys(S.pos || {}).length && !!Object.keys(remotePayload.data?.pos || {}).length) ||
                (!Object.keys(S.roomMap || {}).length && !!Object.keys(remotePayload.data?.roomMap || {}).length) ||
                (!Object.keys(S.size || {}).length && !!Object.keys(remotePayload.data?.size || {}).length))
            );
            let appStatus = "App data up to date";
            if (!remotePayload?.data) {
              await driveUploadAppDataSilent();
              appStatus = `Uploaded (${driveDataSummary(S)})`;
            } else if (
              remoteT > localT + 2000 ||
              (!localHasData && remoteHasData) ||
              (opts.silentFirstCheck && remoteHasMissingProfileOrLayout)
            ) {
              const visRes = await driveSyncVisionSilent(true);
              driveBusy = false;
              R();
              driveOpenConfirm(
                "Load profile & data from Google Drive?",
                `Found Drive backup (${remotePayload.exportedAt ? new Date(remotePayload.exportedAt).toLocaleString() : "saved"}): ${driveDataSummary(remotePayload.data)}. Replace this device's data (including profile pic, XP, and room arrangement)? Vision photos: ${visRes.total} total.`,
                "Load from Drive",
                async () => {
                  if (driveApplyAppBackup(remotePayload, false)) {
                    markDriveSynced();
                    setDriveMsg(`Loaded from Drive (${driveLastSync}): ${driveDataSummary(S)} · ${visRes.total} photo(s).`);
                  }
                },
              );
              return;
            } else if (localT > remoteT || !opts.silentFirstCheck) {
              await driveUploadAppDataSilent();
              appStatus = `Saved (${driveDataSummary(S)})`;
            }
            const visRes = await driveSyncVisionSilent(true);
            setDriveMsg(
              `Synced (${driveLastSync}) · ${appStatus} · ${visRes.total} Vision photo(s) (${visRes.uploaded} up, ${visRes.downloaded} down).`,
            );
          } catch (e) {
            console.error("Google Drive sync failed:", e);
            setDriveMsg(`Sync failed: ${e.message}`);
          } finally {
            driveBusy = false;
            R();
          }
        },
        driveSaveVision: async () => {
          if (driveBusy) return;
          if (!driveAccessToken && !(await ensureDriveAccess(true))) return;
          const localCount = countLocalVisionPhotos(S.visionBoards);
          driveOpenConfirm(
            "Save Vision Board photos to Google Drive?",
            `This will back up ${localCount} photo(s) at full original quality to the "Wonderland data / Vision Board" folder in your Google Drive and update vision-board-manifest.json.`,
            "Save to Drive",
            async () => {
              driveBusy = true;
              setDriveMsg("Saving Vision Board photos to Google Drive…");
              R();
              try {
                const rootId = await driveEnsureFolder(DRIVE_ROOT_FOLDER, "", "root");
                const visFolderId = await driveEnsureFolder(DRIVE_VISION_FOLDER, rootId, "vision");
                const existingManifestFile = await driveFindFile(DRIVE_MANIFEST_NAME, rootId, "vision_manifest");
                let prevMap = {};
                if (existingManifestFile) {
                  try {
                    const prev = await driveDownloadJson(existingManifestFile.id);
                    (prev?.items || []).forEach((it) => {
                      if (it.hdId && it.driveFileId) prevMap[it.hdId] = it.driveFileId;
                    });
                  } catch {}
                }
                const items = [];
                let uploaded = 0;
                for (const mode of ["monthly", "yearly"]) {
                  const periods = S.visionBoards?.[mode] || {};
                  for (const [period, pics] of Object.entries(periods)) {
                    if (!Array.isArray(pics)) continue;
                    for (let i = 0; i < pics.length; i++) {
                      const pic = pics[i];
                      if (!pic) continue;
                      const label = String(pic.label || VISION_LABELS[i] || "Vision");
                      const hdId = pic.hdId || (pic.src ? `legacy_${mode}_${period}_${i}` : "");
                      if (!pic.src && !pic.hdId) {
                        if (label !== VISION_LABELS[i]) {
                          items.push({ mode, period, slot: i, label, hdId: "", driveFileId: "" });
                        }
                        continue;
                      }
                      let driveFileId = hdId ? prevMap[hdId] || "" : "";
                      if (!driveFileId) {
                        const rawUrl = (pic.hdId ? await getVisionHdLocal(pic.hdId) : "") || pic.src || "";
                        if (!rawUrl) continue;
                        const blob = driveDataUrlToBlob(rawUrl);
                        const ext = driveExtForMime(blob.type);
                        const fileName = `vision_${mode}_${period}_${i + 1}.${ext}`;
                        const meta = {
                          name: fileName,
                          parents: [visFolderId],
                          appProperties: { app: "wonderland", kind: "vision_photo", hdId },
                        };
                        const up = await driveUploadMultipart(meta, blob);
                        driveFileId = up.id;
                        uploaded++;
                      }
                      items.push({ mode, period, slot: i, label, hdId, driveFileId });
                    }
                  }
                }
                const manifest = { app: "wonderland", version: 1, updatedAt: new Date().toISOString(), items };
                const manifestBlob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
                const manifestMeta = {
                  name: DRIVE_MANIFEST_NAME,
                  appProperties: { app: "wonderland", kind: "vision_manifest" },
                  ...(existingManifestFile ? {} : { parents: [rootId] }),
                };
                await driveUploadMultipart(manifestMeta, manifestBlob, existingManifestFile?.id || "");
                setDriveMsg(`Saved to Drive (${uploaded} new photo${uploaded === 1 ? "" : "s"}, ${items.filter((x) => x.driveFileId).length} total).`);
              } catch (e) {
                console.error("Drive vision save failed:", e);
                setDriveMsg(`Save failed: ${e.message}`);
              } finally {
                driveBusy = false;
                R();
              }
            },
          );
        },
        driveRestoreVision: async () => {
          if (driveBusy) return;
          if (!driveAccessToken && !(await ensureDriveAccess(true))) return;
          driveBusy = true;
          setDriveMsg("Checking Google Drive for Vision Board backup…");
          R();
          try {
            const rootId = await driveEnsureFolder(DRIVE_ROOT_FOLDER, "", "root");
            const manifestFile = await driveFindFile(DRIVE_MANIFEST_NAME, rootId, "vision_manifest");
            if (!manifestFile) {
              setDriveMsg("No Vision Board backup found in Google Drive yet.");
              driveBusy = false;
              R();
              return;
            }
            const manifest = await driveDownloadJson(manifestFile.id);
            const items = Array.isArray(manifest?.items) ? manifest.items : [];
            const photoItems = items.filter((x) => x.driveFileId);
            const localCount = countLocalVisionPhotos(S.visionBoards);
            driveBusy = false;
            R();
            driveOpenConfirm(
              "Restore Vision Board photos from Google Drive?",
              `Found ${photoItems.length} photo(s) in Drive${manifest?.updatedAt ? ` (saved ${new Date(manifest.updatedAt).toLocaleString()})` : ""}. Restoring will replace your current ${localCount} local photo(s) on this device with the full-quality versions from Drive.`,
              "Restore from Drive",
              async () => {
                driveBusy = true;
                setDriveMsg(`Restoring ${photoItems.length} photo(s) from Google Drive…`);
                R();
                try {
                  const nextBoards = { monthly: {}, yearly: {} };
                  let restored = 0;
                  for (const item of items) {
                    const mode = item.mode === "yearly" ? "yearly" : "monthly";
                    const period = String(item.period || "");
                    const slotIdx = Number(item.slot);
                    if (!period || Number.isNaN(slotIdx) || slotIdx < 0 || slotIdx >= VISION_LABELS.length) continue;
                    if (!nextBoards[mode][period]) {
                      nextBoards[mode][period] = VISION_LABELS.map((l) => ({ id: id(), label: l, src: "" }));
                    }
                    const slot = nextBoards[mode][period][slotIdx];
                    slot.label = String(item.label || VISION_LABELS[slotIdx]);
                    if (item.driveFileId) {
                      const hdId = item.hdId || `hd_${id()}`;
                      let dataUrl = await getVisionHdLocal(hdId);
                      if (!dataUrl) {
                        const res = await driveFetch(
                          `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(item.driveFileId)}?alt=media`,
                        );
                        if (!res.ok) continue;
                        const blob = await res.blob();
                        dataUrl = await driveBlobToDataUrl(blob);
                        await putVisionHdLocal(hdId, dataUrl);
                      }
                      const thumb = await driveMakeThumbFromDataUrl(dataUrl);
                      slot.hdId = hdId;
                      slot.src = thumb;
                      restored++;
                    }
                  }
                  S.visionBoards = nextBoards;
                  delete S.visionPics;
                  save(false);
                  await pruneVisionHdLocal(S.visionBoards);
                  hydrateVisionBoardHd(S.visionBoards);
                  setDriveMsg(`Restored ${restored} full-quality photo(s) from Google Drive.`);
                } catch (e) {
                  console.error("Drive vision restore failed:", e);
                  setDriveMsg(`Restore failed: ${e.message}`);
                } finally {
                  driveBusy = false;
                  R();
                }
              },
            );
          } catch (e) {
            console.error("Drive check failed:", e);
            setDriveMsg(`Could not check Drive: ${e.message}`);
            driveBusy = false;
            R();
          }
        },
        driveBackupAll: async () => {
          if (driveBusy) return;
          if (!driveAccessToken && !(await ensureDriveAccess(true))) return;
          driveOpenConfirm(
            "Back up app data to Google Drive?",
            `This saves (or overwrites) "${DRIVE_BACKUP_NAME}" in your "Wonderland data" folder with all your tasks, habits, journal, notes, planner, food, money, gym, and settings. Vision Board photos sync separately at full quality in the "Vision Board" subfolder.`,
            "Save backup",
            async () => {
              driveBusy = true;
              setDriveMsg("Backing up app data to Google Drive…");
              R();
              try {
                await driveUploadAppDataSilent();
                setDriveMsg(`App data backed up to Drive (${driveLastSync}).`);
              } catch (e) {
                console.error("Drive backup failed:", e);
                setDriveMsg(`Backup failed: ${e.message}`);
              } finally {
                driveBusy = false;
                R();
              }
            },
          );
        },
        driveRestoreAll: async () => {
          if (driveBusy) return;
          if (!driveAccessToken && !(await ensureDriveAccess(true))) return;
          driveBusy = true;
          setDriveMsg("Checking Google Drive for app backup…");
          R();
          try {
            const rootId = await driveEnsureFolder(DRIVE_ROOT_FOLDER, "", "root");
            const file = await driveFindFile(DRIVE_BACKUP_NAME, rootId, "app_backup");
            if (!file) {
              setDriveMsg("No app data backup found in Google Drive yet.");
              driveBusy = false;
              R();
              return;
            }
            const payload = await driveDownloadJson(file.id);
            driveBusy = false;
            R();
            if (!payload?.data || typeof payload.data !== "object") {
              setDriveMsg("Backup file format was invalid.");
              return;
            }
            driveOpenConfirm(
              "Restore app data from Google Drive?",
              `Found backup (${payload.exportedAt ? new Date(payload.exportedAt).toLocaleString() : "Google Drive"}): ${driveDataSummary(payload.data)}. This replaces your profile, XP, tasks, habits, journal, notes, room arrangement, and settings on this device. Your local Vision Board photos stay untouched.`,
              "Restore backup",
              async () => {
                if (!driveApplyAppBackup(payload, false)) return;
                markDriveSynced();
                setDriveMsg(`Restored from Drive (${driveLastSync}): ${driveDataSummary(S)}.`);
              },
            );
          } catch (e) {
            console.error("Drive restore failed:", e);
            setDriveMsg(`Restore failed: ${e.message}`);
            driveBusy = false;
            R();
          }
        },
        fadd: () => {
          const n = v("fn").trim();
          if (!n) return;
          const cost = Math.max(
              0,
              +(document.getElementById("fcost")?.value || 0),
            ),
            costCat =
              document.getElementById("fcat")?.value || "Food & Drink",
            x = {
              id: id(),
              d: fd,
              n,
              mt: v("fmt"),
              tm: v("ftm"),
              k: +v("fk") || 0,
              p: +v("fp") || 0,
              c: +v("fc") || 0,
              f: +v("ff") || 0,
              img: fimg,
            };
          const sVal = Math.max(0, +(document.getElementById("fs")?.value || 0)),
            naVal = Math.max(0, +(document.getElementById("fna")?.value || 0)),
            poVal = Math.max(0, +(document.getElementById("fpo")?.value || 0)),
            chVal = Math.max(0, +(document.getElementById("fch")?.value || 0)),
            noteVal = (document.getElementById("fnote")?.value || "").trim();
          if (sVal > 0) x.s = sVal;
          if (naVal > 0) x.na = naVal;
          if (poVal > 0) x.po = poVal;
          if (chVal > 0) x.ch = chVal;
          if (noteVal) x.note = noteVal;
          if (cost > 0) {
            const mEntry = {
              id: id(),
              t: "out",
              a: cost,
              cat: costCat,
              title: n,
              c: `🍎 ${x.mt}${x.k ? ` · ${x.k} kcal` : ""}`,
              d: fd,
              foodId: x.id,
              foodName: n,
            };
            S.money.push(mEntry);
            x.cost = cost;
            x.costCat = costCat;
            x.moneyId = mEntry.id;
          }
          S.food.push(x);
          if ($("#fsv").checked) {
            const { moneyId: _mid, ...favSrc } = x;
            savefav(favSrc);
          }
          fimg = "";
          xp(3);
          save();
          R();
        },
        fdel: (i) => {
          if (!sure("f:" + i)) return;
          const removed = (S.food || []).find((x) => x.id == i);
          if (removed?.moneyId) {
            const m = (S.money || []).find((x) => x.id === removed.moneyId);
            if (m) {
              delete m.foodId;
              m.foodName = m.foodName || removed.n;
            }
          }
          S.food = S.food.filter((x) => x.id != i);
          if (linkingFoodId === i) linkingFoodId = null;
          if (openFoodId === i) {
            openFoodId = null;
            foodEditing = false;
            feditImg = undefined;
          }
          save();
          R();
        },
        fopen: (i) => {
          if (openFoodId === i && !foodEditing) openFoodId = null;
          else {
            openFoodId = i;
            foodEditing = false;
          }
          feditImg = undefined;
          R();
        },
        fedit: (i) => {
          openFoodId = i;
          foodEditing = true;
          feditImg = undefined;
          R();
        },
        fcancel: () => {
          foodEditing = false;
          feditImg = undefined;
          R();
        },
        fepic: (inp) => {
          const f = inp?.files?.[0];
          if (!f) return;
          const im = new Image();
          im.onload = () => {
            const c = document.createElement("canvas");
            c.width = c.height = 128;
            const s = Math.min(im.width, im.height);
            c.getContext("2d").drawImage(
              im,
              (im.width - s) / 2,
              (im.height - s) / 2,
              s,
              s,
              0,
              0,
              128,
              128,
            );
            feditImg = c.toDataURL("image/jpeg", 0.68);
            const wrap = document.getElementById("fe_img_wrap");
            if (wrap) {
              wrap.innerHTML = `<img src="${feditImg}" alt="" class="fl-edit-thumb"><label class="g-btn sm" style="cursor:pointer">📷 Change photo<input type="file" accept="image/*" hidden onchange="A.fepic(this)"></label><button type="button" class="g-btn sm" onclick="A.fepicclr()">Remove photo</button>`;
            }
          };
          im.src = URL.createObjectURL(f);
        },
        fepicclr: () => {
          feditImg = "";
          const wrap = document.getElementById("fe_img_wrap");
          if (wrap) {
            wrap.innerHTML = `<label class="g-btn sm" style="cursor:pointer">📷 Add photo<input type="file" accept="image/*" hidden onchange="A.fepic(this)"></label>`;
          }
        },
        fsave: (i) => {
          const meal = (S.food || []).find((x) => x.id == i);
          if (!meal) return;
          const n = v("fe_n").trim();
          if (!n) return alert("Enter a meal name.");
          const nextD = v("fe_d") || meal.d || fd,
            nextMt = v("fe_mt") || meal.mt || "Other",
            nextTm = v("fe_tm"),
            nextK = Math.max(0, +v("fe_k") || 0),
            nextC = Math.max(0, +v("fe_c") || 0),
            nextP = Math.max(0, +v("fe_p") || 0),
            nextF = Math.max(0, +v("fe_f") || 0),
            nextS = Math.max(0, +(document.getElementById("fe_s")?.value || 0)),
            nextNa = Math.max(0, +(document.getElementById("fe_na")?.value || 0)),
            nextPo = Math.max(0, +(document.getElementById("fe_po")?.value || 0)),
            nextCh = Math.max(0, +(document.getElementById("fe_ch")?.value || 0)),
            nextNote = (document.getElementById("fe_note")?.value || "").trim(),
            cost = Math.max(0, +(document.getElementById("fe_cost")?.value || 0)),
            costCat = document.getElementById("fe_cat")?.value || "Food & Drink";

          meal.n = n;
          meal.d = nextD;
          meal.mt = nextMt;
          meal.tm = nextTm;
          meal.k = nextK;
          meal.c = nextC;
          meal.p = nextP;
          meal.f = nextF;
          if (nextS > 0) meal.s = nextS;
          else delete meal.s;
          if (nextNa > 0) meal.na = nextNa;
          else delete meal.na;
          if (nextPo > 0) meal.po = nextPo;
          else delete meal.po;
          if (nextCh > 0) meal.ch = nextCh;
          else delete meal.ch;
          if (nextNote) meal.note = nextNote;
          else delete meal.note;
          if (feditImg !== undefined) meal.img = feditImg;

          const linked = meal.moneyId
            ? (S.money || []).find((m) => m.id === meal.moneyId)
            : null;
          if (linked) {
            if (cost > 0) {
              linked.a = cost;
              linked.cat = costCat;
              linked.title = meal.n;
              linked.foodName = meal.n;
              linked.d = meal.d;
              linked.c = `🍎 ${meal.mt}${meal.k ? ` · ${meal.k} kcal` : ""}`;
              meal.cost = cost;
              meal.costCat = costCat;
            } else {
              delete linked.foodId;
              delete meal.moneyId;
              delete meal.cost;
              delete meal.costCat;
            }
          } else if (cost > 0) {
            const mEntry = {
              id: id(),
              t: "out",
              a: cost,
              cat: costCat,
              title: meal.n,
              c: `🍎 ${meal.mt}${meal.k ? ` · ${meal.k} kcal` : ""}`,
              d: meal.d,
              foodId: meal.id,
              foodName: meal.n,
            };
            S.money.push(mEntry);
            meal.cost = cost;
            meal.costCat = costCat;
            meal.moneyId = mEntry.id;
          }

          fd = nextD;
          foodEditing = false;
          feditImg = undefined;
          save();
          R();
        },
        flinktoggle: (i) => {
          linkingFoodId = linkingFoodId === i ? null : i;
          R();
        },
        flinkadd: (i) => {
          const meal = (S.food || []).find((x) => x.id == i);
          if (!meal) return;
          const cost = Math.max(
              0,
              +(document.getElementById("flcost_" + i)?.value || 0),
            ),
            cat =
              document.getElementById("flcat_" + i)?.value || "Food & Drink";
          if (!(cost > 0)) return alert("Enter a cost amount.");
          const mEntry = {
            id: id(),
            t: "out",
            a: cost,
            cat,
            title: meal.n,
            c: `🍎 ${meal.mt}${meal.k ? ` · ${meal.k} kcal` : ""}`,
            d: meal.d || fd,
            foodId: meal.id,
            foodName: meal.n,
          };
          S.money.push(mEntry);
          meal.cost = cost;
          meal.costCat = cat;
          meal.moneyId = mEntry.id;
          linkingFoodId = null;
          save();
          R();
        },
        fjump: (dateStr) => {
          fd = dateStr || td();
          show("🍎 Fridge", vFood);
        },
        mopenfood: (moneyId) => {
          const entry = (S.money || []).find((m) => m.id === moneyId);
          moneyTab = "ledger";
          moneyListShown = true;
          if (entry) {
            ma0 = entry.d || td();
            expandedMoney.add(entry.id);
          }
          moneyPage = "overview";
          show("🔐 Safe box", vMoney);
        },
        fav: (i) => {
          const item = S.food.find((x) => x.id == i);
          if (item) {
            const { moneyId: _mid, ...rest } = item;
            savefav(rest);
          }
          save();
          R();
        },
        fuse: (i) => {
          const x = S.favs.find((y) => y.id == i);
          if (!x) return;
          const { moneyId: _mid, ...rest } = x,
            entry = { ...rest, id: id(), d: fd, mt: v("fmt"), tm: v("ftm") },
            cost =
              Math.max(0, +(document.getElementById("fcost")?.value || 0)) ||
              Math.max(0, +x.cost || 0),
            costCat =
              document.getElementById("fcat")?.value ||
              x.costCat ||
              "Food & Drink";
          if (cost > 0) {
            const mEntry = {
              id: id(),
              t: "out",
              a: cost,
              cat: costCat,
              title: entry.n,
              c: `🍎 ${entry.mt}${entry.k ? ` · ${entry.k} kcal` : ""}`,
              d: fd,
              foodId: entry.id,
              foodName: entry.n,
            };
            S.money.push(mEntry);
            entry.cost = cost;
            entry.costCat = costCat;
            entry.moneyId = mEntry.id;
          }
          S.food.push(entry);
          xp(3);
          save();
          R();
        },
        fvsearch: (q) => {
          window.__fvSearch = q;
          R();
          const el = document.getElementById("fv-q");
          if (el) {
            el.focus();
            try {
              el.setSelectionRange(q.length, q.length);
            } catch {}
          }
        },
        fvedit: (i) => {
          window.__fvEditId = i || null;
          R();
        },
        fvsave: (i) => {
          const item = (S.favs || []).find((x) => x.id == i);
          if (!item) return;
          const n = (document.getElementById("fve_n")?.value || "").trim();
          if (!n) return alert("Enter a meal name.");
          item.n = n;
          item.k = Math.max(0, +(document.getElementById("fve_k")?.value || 0));
          item.c = Math.max(0, +(document.getElementById("fve_c")?.value || 0));
          item.p = Math.max(0, +(document.getElementById("fve_p")?.value || 0));
          item.f = Math.max(0, +(document.getElementById("fve_f")?.value || 0));
          const fvS = Math.max(0, +(document.getElementById("fve_s")?.value || 0));
          const fvNa = Math.max(0, +(document.getElementById("fve_na")?.value || 0));
          const fvPo = Math.max(0, +(document.getElementById("fve_po")?.value || 0));
          const fvCh = Math.max(0, +(document.getElementById("fve_ch")?.value || 0));
          if (fvS > 0) item.s = fvS;
          else delete item.s;
          if (fvNa > 0) item.na = fvNa;
          else delete item.na;
          if (fvPo > 0) item.po = fvPo;
          else delete item.po;
          if (fvCh > 0) item.ch = fvCh;
          else delete item.ch;
          const cost = Math.max(
            0,
            +(document.getElementById("fve_cost")?.value || 0),
          );
          if (cost > 0) item.cost = cost;
          else delete item.cost;
          window.__fvEditId = null;
          save();
          R();
        },
        fvdel: (i) => {
          if (!sure("fv:" + i)) return;
          S.favs = S.favs.filter((x) => x.id != i);
          if (window.__fvEditId == i) window.__fvEditId = null;
          save();
          R();
        },
        fw: (n) => {
          fd = td(new Date(+new Date(fd + "T12:00:00") + n * 864e5));
          R();
        },
        fm: (n) => {
          const x = new Date(fd + "T12:00:00");
          x.setDate(1);
          x.setMonth(x.getMonth() + n);
          fd = td(x);
          R();
        },
        goal: () => {
          const k = +v("gk"),
            p = +v("gp"),
            c = +v("gc"),
            f = +v("gf");
          if (k > 0 && p > 0 && c > 0 && f > 0) {
            S.goals = {
              ...(S.goals || {}),
              k,
              p,
              c,
              f,
              s: Math.max(1, +(document.getElementById("gs")?.value || 30)),
              na: Math.max(100, +(document.getElementById("gna")?.value || 2300)),
              po: Math.max(100, +(document.getElementById("gpo")?.value || 3500)),
              ch: Math.max(50, +(document.getElementById("gch")?.value || 300)),
              bw: Math.max(0, +(document.getElementById("gbw")?.value || 0)),
              ht: Math.max(0, +(document.getElementById("ght")?.value || 0)),
              mgoal: document.getElementById("ggoal")?.value || "muscle",
              w: Math.max(1, +v("gw") || 8),
            };
            save();
            R();
          }
        },
        goalAuto: () => {
          const bwEl = document.getElementById("gbw"),
            htEl = document.getElementById("ght"),
            msgEl = document.getElementById("fl-goal-msg"),
            bw = +(bwEl?.value || 0),
            ht = +(htEl?.value || 0),
            mgoal = document.getElementById("ggoal")?.value || "muscle";
          if (!(bw >= 25 && bw <= 300)) {
            if (msgEl) {
              msgEl.hidden = false;
              msgEl.textContent = "Enter your body weight in kg (25–300, e.g. 65) to auto-set targets.";
            }
            bwEl?.focus();
            return;
          }
          if (!(ht >= 100 && ht <= 250)) {
            if (msgEl) {
              msgEl.hidden = false;
              msgEl.textContent = "Enter your height in cm (100–250, e.g. 170) to auto-set targets.";
            }
            htEl?.focus();
            return;
          }
          // Neutral Mifflin-St Jeor estimate (midpoint between +5 and -161, age 28) with moderate training (1.55)
          const bmr = 10 * bw + 6.25 * ht - 5 * 28 - 78;
          const tdee = bmr * 1.55;
          const adj = mgoal === "muscle" ? 250 : mgoal === "cut" ? -400 : 0;
          const k = Math.max(1200, Math.round((tdee + adj) / 10) * 10);
          const pPerKg = mgoal === "cut" ? 2.1 : mgoal === "muscle" ? 1.9 : mgoal === "recomp" ? 2.0 : 1.6;
          const fPerKg = mgoal === "cut" ? 0.7 : 0.85;
          const p = Math.round(bw * pPerKg);
          const f = Math.round(bw * fPerKg);
          const c = Math.max(50, Math.round((k - p * 4 - f * 9) / 4));
          const s = Math.round(Math.min(50, Math.max(20, (k * 0.06) / 4)));
          const na = 2300;
          const po = Math.min(4700, Math.max(3000, Math.round((bw * 50) / 100) * 100));
          const ch = 300;
          const w = Math.max(8, Math.round((bw * 35) / 250));
          S.goals = { ...(S.goals || {}), k, p, c, f, s, na, po, ch, bw, ht, mgoal, w };
          save();
          R();
        },
        bf: (k, x) => {
          pgs()[pg].f[k] = x;
          save();
        },
        bmood: (m) => {
          const p = pgs()[pg];
          p.f.mood = p.f.mood === m ? null : m;
          save();
          R();
        },
        brate: (n) => {
          const p = pgs()[pg];
          p.f.rate = p.f.rate === n ? null : n;
          save();
          R();
        },
        bdate: (x) => {
          pgs()[pg].d = x || td();
          srt();
          save();
          R();
        },
        bgo: (i) => {
          pg = i;
          lst = 0;
          fl = 1;
          R();
        },
        bp: (k) => {
          const B = pgs();
          if (k == 2) {
            B.push({ d: td(), f: {} });
            xp(5);
            pg = B.length - 1;
            srt();
            fl = 1;
          } else if (k < 0) {
            pg = Math.max(0, pg - 1);
            fl = 2;
          } else {
            pg = Math.min(B.length - 1, pg + 1);
            fl = 1;
          }
          save();
          R();
        },
        mtab: (t) => {
          if (t === "bills") {
            moneyTab = "cart";
            shoppingSub = "bills";
          } else {
            moneyTab = ["ledger", "cart"].includes(t) ? t : "ledger";
          }
          R();
        },
        shopSub: (s) => {
          shoppingSub = ["pause", "bought", "bills"].includes(s) ? s : "pause";
          R();
        },
        shopBRange: (r) => {
          boughtRange = ["w", "m", "y"].includes(r) ? r : "m";
          boughtListShown = false;
          R();
        },
        shopBList: () => {
          boughtListShown = !boughtListShown;
          R();
        },
        msearch: (val) => {
          moneySearch = String(val || "");
          R();
          const el = document.getElementById("sb-search");
          if (el) {
            el.focus();
            el.setSelectionRange(el.value.length, el.value.length);
          }
        },
        mfiltercat: (name) => {
          moneyCatFilter = moneyCatFilter === name ? "" : name;
          moneyShowAllTx = false;
          R();
        },
        mclearfilters: () => {
          moneyCatFilter = "";
          moneySearch = "";
          R();
        },
        mcatmgr: () => {
          moneyCatMgrOpen = !moneyCatMgrOpen;
          if (!moneyCatMgrOpen) editingMoneyCategory = null;
          R();
        },
        maddmore: () => {
          const prevAmt = document.getElementById("ma")?.value || "",
            prevTitle = document.getElementById("mtitle")?.value || "",
            prevCat = document.getElementById("mcat")?.value || "";
          moneyAddMore = !moneyAddMore;
          R();
          const maEl = document.getElementById("ma"),
            mtEl = document.getElementById("mtitle"),
            mcEl = document.getElementById("mcat");
          if (maEl && prevAmt) maEl.value = prevAmt;
          if (mtEl && prevTitle) mtEl.value = prevTitle;
          if (mcEl && prevCat && [...mcEl.options].some((o) => o.value === prevCat)) mcEl.value = prevCat;
        },
        mtogtype: () => {
          const prevAmt = document.getElementById("ma")?.value || "",
            prevTitle = document.getElementById("mtitle")?.value || "",
            prevDate = document.getElementById("md")?.value || "",
            prevNote = document.getElementById("mc")?.value || "";
          moneyAddType = moneyAddType === "out" ? "in" : "out";
          R();
          const maEl = document.getElementById("ma"),
            mtEl = document.getElementById("mtitle"),
            mdEl = document.getElementById("md"),
            mcEl = document.getElementById("mc");
          if (maEl && prevAmt) maEl.value = prevAmt;
          if (mtEl && prevTitle) mtEl.value = prevTitle;
          if (mdEl && prevDate) mdEl.value = prevDate;
          if (mcEl && prevNote) mcEl.value = prevNote;
        },
        mshowall: () => {
          moneyShowAllTx = true;
          R();
        },
        mlisttog: () => {
          moneyListShown = !moneyListShown;
          R();
        },
        mpage: (p) => {
          moneyPage = p === "category" ? "category" : "overview";
          R();
        },
        mrange: (k) => {
          mr = k;
          moneyShowAllTx = false;
          R();
        },
        mcatscope: (s) => {
          moneyCatScope = s === "all" ? "all" : "period";
          R();
        },
        mcatopen: (catId) => {
          selectedMoneyCategory = catId;
          moneyPage = "category";
          moneyCatScope = "period";
          R();
        },
        mcatadd: () => {
          const name = (document.getElementById("mcn")?.value || "").trim(),
            cats = ensureMoneyCategories();
          if (!name) return;
          if (cats.some((c) => c.name.toLowerCase() === name.toLowerCase()))
            return showNoticePop("Category exists", `“${name}” already exists.`);
          const category = { id: id(), name };
          cats.push(category);
          selectedMoneyCategory = category.id;
          editingMoneyCategory = null;
          save();
          R();
        },
        mcatedit: (catId) => {
          editingMoneyCategory = editingMoneyCategory === catId ? null : catId;
          R();
        },
        mcatrename: (catId) => {
          const name = (document.getElementById("mcr" + catId)?.value || "").trim(),
            cats = ensureMoneyCategories(),
            category = cats.find((c) => c.id === catId);
          if (!category || !name) return;
          if (
            cats.some(
              (c) => c.id !== catId && c.name.toLowerCase() === name.toLowerCase(),
            )
          )
            return showNoticePop("Category exists", `“${name}” already exists.`);
          const oldName = category.name;
          category.name = name;
          if (S.bud && oldName in S.bud && oldName !== name) {
            S.bud[name] = S.bud[oldName];
            delete S.bud[oldName];
          }
          if (moneyCatFilter === oldName) moneyCatFilter = name;
          (S.money || []).forEach((x) => {
            if (x.cat === oldName) x.cat = name;
          });
          (S.bills || []).forEach((b) => {
            if (b.category === oldName) b.category = name;
          });
          editingMoneyCategory = null;
          save();
          R();
        },
        mcatdel: (catId) => {
          const cats = ensureMoneyCategories();
          if (cats.length <= 1)
            return showNoticePop("Keep one category", "At least one category is required.");
          if (!sure("mcat:" + catId)) return;
          const removed = cats.find((c) => c.id === catId),
            fallback = cats.find((c) => c.id !== catId);
          if (removed && fallback) {
            if (S.bud && removed.name in S.bud) delete S.bud[removed.name];
            if (moneyCatFilter === removed.name) moneyCatFilter = "";
            (S.money || []).forEach((x) => {
              if (x.cat === removed.name) x.cat = fallback.name;
            });
            (S.bills || []).forEach((b) => {
              if (b.category === removed.name) b.category = fallback.name;
            });
          }
          S.moneyCategories = cats.filter((c) => c.id !== catId);
          if (selectedMoneyCategory === catId) selectedMoneyCategory = fallback.id;
          if (editingMoneyCategory === catId) editingMoneyCategory = null;
          save();
          R();
        },
        mtoggle: (entryId) => {
          const active = document.activeElement;
          if (
            active instanceof HTMLElement &&
            active.matches("input, textarea, select")
          )
            active.blur();
          if (expandedMoney.has(entryId)) expandedMoney.delete(entryId);
          else expandedMoney.add(entryId);
          R();
        },
        mfromfood: (foodId) => {
          const meal = (S.food || []).find((f) => f.id === foodId);
          if (!meal) return;
          moneyAddType = "out";
          const tEl = document.getElementById("mt"),
            cEl = document.getElementById("mcat"),
            titleEl = document.getElementById("mtitle"),
            aEl = document.getElementById("ma"),
            dEl = document.getElementById("md"),
            noteEl = document.getElementById("mc");
          if (tEl) tEl.value = "out";
          if (cEl) {
            const pref = meal.costCat || "Food & Drink";
            if ([...cEl.options].some((o) => o.value === pref))
              cEl.value = pref;
          }
          if (titleEl && !titleEl.value.trim()) titleEl.value = meal.n;
          if (dEl && meal.d) dEl.value = meal.d;
          if (aEl && !aEl.value && meal.cost > 0) aEl.value = meal.cost;
          if (noteEl && !noteEl.value.trim())
            noteEl.value = `🍎 ${meal.mt}${meal.k ? ` · ${meal.k} kcal` : ""}`;
        },
        madd: (presetCat) => {
          const a = Math.abs(+(document.getElementById("ma")?.value || 0));
          if (!a) return showNoticePop("Enter amount", "Type an amount first before logging.");
          const catEl = document.getElementById("mcat"),
            catName = presetCat || (catEl ? catEl.value : "Other"),
            title = (document.getElementById("mtitle")?.value || "").trim(),
            foodId = document.getElementById("mfood")?.value || "",
            meal = foodId ? (S.food || []).find((f) => f.id === foodId) : null,
            entry = {
              id: id(),
              t: (document.getElementById("mt")?.value || moneyAddType) === "in" ? "in" : "out",
              a,
              cat: catName,
              title: title || meal?.n || "",
              c: document.getElementById("mc")?.value || "",
              d: document.getElementById("md")?.value || td(),
            };
          if (meal) {
            entry.foodId = meal.id;
            entry.foodName = meal.n;
            meal.moneyId = entry.id;
            meal.cost = a;
            meal.costCat = catName;
          }
          S.money.push(entry);
          xp(2);
          save();
          R();
        },
        mlinkfood: (entryId, foodId) => {
          const entry = (S.money || []).find((x) => x.id === entryId),
            meal = (S.food || []).find((f) => f.id === foodId);
          if (!entry || !meal) return;
          entry.foodId = meal.id;
          entry.foodName = meal.n;
          if (!entry.title) entry.title = meal.n;
          meal.moneyId = entry.id;
          meal.cost = entry.a;
          meal.costCat = ct(entry);
          save();
          R();
        },
        munlinkfood: (entryId) => {
          const entry = (S.money || []).find((x) => x.id === entryId);
          if (!entry) return;
          if (entry.foodId) {
            const meal = (S.food || []).find((f) => f.id === entry.foodId);
            if (meal && meal.moneyId === entry.id) delete meal.moneyId;
          }
          delete entry.foodId;
          delete entry.foodName;
          save();
          R();
        },
        mset: (entryId, field, val) => {
          const item = (S.money || []).find((x) => x.id === entryId);
          if (!item) return;
          if (field === "a") item.a = Math.max(0, +val || 0);
          else if (field === "d") item.d = val || td();
          else if (field === "t") item.t = val === "in" ? "in" : "out";
          else item[field] = val;
          save();
          R();
        },
        mdel: (i) => {
          if (!sure("m:" + i)) return;
          const removed = (S.money || []).find((x) => x.id == i);
          if (removed?.foodId) {
            const meal = (S.food || []).find((f) => f.id === removed.foodId);
            if (meal && meal.moneyId === removed.id) delete meal.moneyId;
          }
          S.money = S.money.filter((x) => x.id != i);
          expandedMoney.delete(i);
          save();
          R();
        },
        mnav: (n) => {
          const a = new Date(ma0 + "T12:00:00");
          if (mr == "y") a.setFullYear(a.getFullYear() + n);
          else if (mr == "m") {
            a.setDate(1);
            a.setMonth(a.getMonth() + n);
          } else a.setDate(a.getDate() + 7 * n);
          ma0 = td(a);
          R();
        },
        mbud: (c, x) => {
          S.bud = S.bud || {};
          S.bud[c] = Math.max(0, +x || 0);
          save();
          R();
        },
        mbudedit: () => {
          moneyBudgetEdit = !moneyBudgetEdit;
          R();
        },
        mtoggleentries: () => {
          moneyEntriesShown = !moneyEntriesShown;
          R();
        },
        wcwageedit: () => {
          wishWageOpen = !wishWageOpen;
          R();
        },
        wcwageset: (field, val) => {
          const w = ensureWishWage();
          w[field] = field === "daily" ? Math.max(1, +val || 300) : Math.max(0, +val || 0);
          save();
          R();
        },
        wcform: () => {
          const cur = wishFormOpen === null ? !ensureWishCart().length : wishFormOpen;
          wishFormOpen = !cur;
          R();
        },
        wcfilter: (f) => {
          wishFilter = ["waiting", "skipped", "bought"].includes(f)
            ? f
            : "waiting";
          R();
        },
        wcpick: (inputId, txt, btn) => {
          const el = $("#" + inputId);
          if (el) el.value = txt;
          if (btn?.parentElement) {
            [...btn.parentElement.children].forEach((b) =>
              b.classList.toggle("on", b === btn),
            );
          }
          A.wcpreview();
        },
        wcpreview: () => {
          const nwEl = $("#wc_nw");
          if (nwEl) {
            const nw = +nwEl.value;
            if ($("#wc_nw_v"))
              $("#wc_nw_v").textContent = nw <= 35 ? `Need ${100 - nw}` : nw >= 65 ? `Want ${nw}` : `Mix ${nw}`;
            if ($("#wc_need")) $("#wc_need").value = Math.max(1, Math.min(10, Math.round((100 - nw) / 10) || 1));
            if ($("#wc_want")) $("#wc_want").value = Math.max(1, Math.min(10, Math.round(nw / 10) || 1));
          }
          const need = +($("#wc_need")?.value || 4),
            want = +($("#wc_want")?.value || 6),
            why = ($("#wc_why")?.value || "").trim(),
            use = ($("#wc_use")?.value || "").trim(),
            dispose = ($("#wc_dispose")?.value || "").trim(),
            price = Math.max(0, +($("#wc_p")?.value || 0));
          if ($("#wc_need_v")) $("#wc_need_v").textContent = `${need}/10`;
          if ($("#wc_want_v")) $("#wc_want_v").textContent = `${want}/10`;
          const live = $("#wc_live");
          if (!live) return;
          const autoScore = calcShouldBuy(price, need, want, why, use, dispose);
          if (!price) {
            const w = ensureWishWage(),
              netDaily = Math.max(1, w.daily - w.food - w.transport);
            live.className = "wc-live";
            live.innerHTML = `Auto buy score: <b>${autoScore}/10</b> · Enter price to see workdays &amp; spare days drained (at ${netDaily}฿/day spare).`;
            return;
          }
          const st = wishWorkStats(price, need, want, why, use, dispose);
          live.className = `wc-live ${st.cls === "is-ok" ? "ok" : ""}`;
          live.innerHTML = `⏱ <b>${st.grossDays.toFixed(1)} workdays</b> (${st.grossHrs.toFixed(1)} hrs) · 🔥 <b>${st.netDays.toFixed(1)} spare days</b> drained (≈ ${st.meals} meals)<br>${st.verdict}`;
        },
        wcnw: (wid, val) => {
          const item = ensureWishCart().find((x) => x.id === wid);
          if (!item) return;
          const nw = Math.max(0, Math.min(100, Math.round(+val || 0)));
          item.needWant = nw;
          item.need = Math.max(1, Math.min(10, Math.round((100 - nw) / 10) || 1));
          item.want = Math.max(1, Math.min(10, Math.round(nw / 10) || 1));
          save();
          R();
        },
        wcrec: (wid, val) => {
          const item = ensureWishCart().find((x) => x.id === wid);
          if (!item) return;
          if (val) item.overrideRec = val;
          else delete item.overrideRec;
          save();
          R();
        },
        wccat: (wid, val) => {
          const item = ensureWishCart().find((x) => x.id === wid);
          if (!item) return;
          item.cat = val || "General";
          save();
          R();
        },
        wctotask: (wid) => {
          const item = ensureWishCart().find((x) => x.id === wid);
          if (!item) return;
          S.tasks = S.tasks || [];
          S.tasks.push({
            id: id(),
            n: `Decide/Buy: ${item.name} (฿${fmtM(item.price)})`,
            cat: ensureTaskCategories()[0].id,
            im: 3,
            ur: 2,
            ef: 1,
            pl: td(),
            rep: "none",
          });
          save();
          showNoticePop("Added to Tasks", `“${item.name}” has been added to your Desk tasks.`);
        },
        wcadd: () => {
          const name = ($("#wc_n")?.value || "").trim(),
            price = Math.max(0, +($("#wc_p")?.value || 0));
          if (!name || !price) {
            const live = $("#wc_live");
            if (live) {
              live.className = "wc-live";
              live.innerHTML = !name
                ? "⚠️ Name the item first before adding it."
                : "⚠️ Enter the price in baht first.";
            }
            if (!name) $("#wc_n")?.focus();
            else $("#wc_p")?.focus();
            return;
          }
          const needWant = +($("#wc_nw")?.value || 60),
            need = +($("#wc_need")?.value || 4),
            want = +($("#wc_want")?.value || 6),
            cat = ($("#wc_cat")?.value || "General").trim() || "General",
            why = ($("#wc_why")?.value || "").trim(),
            use = ($("#wc_use")?.value || "").trim(),
            dispose = ($("#wc_dispose")?.value || "").trim(),
            shouldBuy = calcShouldBuy(price, need, want, why, use, dispose);
          ensureWishCart().unshift({
            id: id(),
            name,
            price,
            cat,
            needWant,
            need,
            want,
            shouldBuy,
            why,
            use,
            dispose,
            status: "waiting",
            logged: false,
            created: td(),
          });
          wishFormOpen = false;
          wishFilter = "waiting";
          save();
          R();
        },
        wcgmode: (m) => {
          wishGraphMode = m === "baht" ? "baht" : "days";
          R();
        },
        wcgrange: (r) => {
          wishGraphRange = r === "m" ? "m" : "w";
          R();
        },
        wcstatus: (wid, nextStatus) => {
          const item = ensureWishCart().find((x) => x.id === wid);
          if (!item) return;
          const prev = item.status;
          item.status = nextStatus;
          item.statusDate = td();
          if (nextStatus === "skipped" && prev !== "skipped") xp(5);
          if (prev === "bought" && nextStatus !== "bought" && item.moneyId) {
            S.money = (S.money || []).filter((m) => m.id !== item.moneyId);
            delete item.moneyId;
            item.logged = false;
          }
          if (nextStatus === "bought") {
            const alreadyLogged =
              item.logged ||
              (item.moneyId && (S.money || []).some((m) => m.id === item.moneyId));
            if (!alreadyLogged) {
              const shopCat =
                ensureMoneyCategories().find(
                  (c) => c.name.toLowerCase() === "shopping",
                )?.name || "Shopping";
              const mid = id();
              S.money = S.money || [];
              S.money.push({
                id: mid,
                t: "out",
                a: Math.max(0, +item.price || 0),
                cat: shopCat,
                title: item.name,
                c: item.why ? `Pause Cart: ${item.why}` : "From Pause Cart",
                d: td(),
              });
              item.moneyId = mid;
              item.logged = true;
            }
          }
          save();
          R();
        },
        wclog: (wid) => {
          const item = ensureWishCart().find((x) => x.id === wid);
          if (!item || item.logged) return;
          const shopCat =
            ensureMoneyCategories().find(
              (c) => c.name.toLowerCase() === "shopping",
            )?.name || "Shopping";
          const mid = id();
          S.money = S.money || [];
          S.money.push({
            id: mid,
            t: "out",
            a: Math.max(0, +item.price || 0),
            cat: shopCat,
            title: item.name,
            c: item.why ? `Pause Cart: ${item.why}` : "From Pause Cart",
            d: td(),
          });
          item.moneyId = mid;
          item.logged = true;
          save();
          R();
        },
        wcdel: (wid) => {
          if (!sure("wc:" + wid)) return;
          S.wishCart = ensureWishCart().filter((x) => x.id !== wid);
          save();
          R();
        },
        bformtoggle: () => {
          const cur = billFormOpen === null ? !ensureBills().length : billFormOpen;
          billFormOpen = !cur;
          R();
        },
        bformkind: (k) => {
          billFormKind = k === "bill" ? "bill" : "debt";
          R();
        },
        bformrep: (r) => {
          billFormRepeat = ["none", "monthday", "days"].includes(r) ? r : "none";
          R();
        },
        badd: () => {
          const name = (document.getElementById("bn")?.value || "").trim(),
            amount = Math.max(0, +(document.getElementById("ba")?.value || 0)),
            totalRaw = Math.max(
              0,
              +(document.getElementById("btot")?.value || 0),
            ),
            dueDate = document.getElementById("bdue")?.value || "",
            repeatType = document.getElementById("brep")?.value || "none",
            repeatVal = Math.max(
              1,
              Math.min(
                repeatType === "monthday" ? 31 : 3650,
                +(document.getElementById("bval")?.value || 1),
              ),
            ),
            category = document.getElementById("bcat")?.value || "Bills",
            logToMoney = !!document.getElementById("blog")?.checked,
            note = document.getElementById("bnote")?.value || "";
          if (!name) return alert("Give this bill or payoff a name.");
          const total =
            billFormKind === "debt" ? Math.max(totalRaw, amount) : 0;
          const item = {
            id: id(),
            kind: billFormKind,
            name,
            amount,
            total,
            remaining: billFormKind === "debt" ? total : 0,
            paidTotal: 0,
            dueDate,
            repeatType,
            repeatVal,
            category,
            logToMoney,
            note,
            settled: false,
            settledDate: "",
            history: [],
          };
          ensureBills().push(item);
          billFormOpen = false;
          save();
          R();
        },
        btoggle: (billId) => {
          const active = document.activeElement;
          if (
            active instanceof HTMLElement &&
            active.matches("input, textarea, select")
          )
            active.blur();
          if (expandedBills.has(billId)) expandedBills.delete(billId);
          else expandedBills.add(billId);
          R();
        },
        bset: (billId, field, val) => {
          const b = ensureBills().find((x) => x.id === billId);
          if (!b) return;
          if (field === "name") {
            if (!String(val || "").trim()) return;
            b.name = String(val).trim();
          } else if (field === "kind") {
            b.kind = val === "debt" ? "debt" : "bill";
            if (b.kind === "debt" && !b.total && !b.remaining) {
              b.total = b.amount;
              b.remaining = b.amount;
            }
          } else if (field === "amount") {
            b.amount = Math.max(0, +val || 0);
          } else if (field === "remaining") {
            b.remaining = Math.max(0, +val || 0);
            if (b.total < b.paidTotal + b.remaining)
              b.total = b.paidTotal + b.remaining;
            if ((b.kind === "debt" || b.total > 0) && b.remaining <= 0) {
              b.settled = true;
              b.settledDate = td();
            } else {
              b.settled = false;
              b.settledDate = "";
            }
          } else if (field === "total") {
            b.total = Math.max(0, +val || 0);
            b.remaining = Math.max(0, b.total - b.paidTotal);
          } else if (field === "repeatVal") {
            b.repeatVal = Math.max(
              1,
              Math.min(b.repeatType === "monthday" ? 31 : 3650, +val || 1),
            );
          } else if (field === "logToMoney") {
            b.logToMoney = !!val;
          } else {
            b[field] = val;
          }
          save();
          R();
        },
        bpay: (billId, customInputId) => {
          const b = ensureBills().find((x) => x.id === billId);
          if (!b) return;
          const isDebt = b.kind === "debt" || b.total > 0;
          let payAmt = b.amount;
          if (customInputId) {
            const customVal = +(
              document.getElementById(customInputId)?.value || 0
            );
            if (!(customVal > 0)) return alert("Enter an amount to chip in.");
            payAmt = customVal;
          } else if (isDebt && b.remaining > 0) {
            payAmt = Math.min(b.amount || b.remaining, b.remaining);
          }
          const today = td(),
            prevDue = b.dueDate,
            prevRemaining = b.remaining;
          let moneyId = "";
          if (b.logToMoney && payAmt > 0) {
            moneyId = id();
            S.money.push({
              id: moneyId,
              t: "out",
              a: payAmt,
              cat: b.category || "Bills",
              title: b.name,
              c: b.note
                ? `${isDebt ? "Payoff payment" : "Bill payment"}\n${b.note}`
                : isDebt
                  ? "Payoff payment"
                  : "Bill payment",
              d: today,
              billId: b.id,
              billName: b.name,
            });
          }
          b.paidTotal = Math.max(0, (b.paidTotal || 0) + payAmt);
          b.history = b.history || [];
          b.history.push({
            id: id(),
            d: today,
            a: payAmt,
            prevDue,
            prevRemaining,
            moneyId,
          });
          if (b.history.length > 20)
            b.history.splice(0, b.history.length - 20);

          if (isDebt) {
            b.remaining = Math.max(0, +(b.remaining - payAmt).toFixed(2));
            if (b.remaining <= 0) {
              b.settled = true;
              b.settledDate = today;
              xp(15);
            } else {
              if (b.repeatType !== "none") b.dueDate = nextBillDue(b);
              else if (b.dueDate && b.dueDate <= today) b.dueDate = "";
              xp(5);
            }
          } else {
            if (b.repeatType !== "none") b.dueDate = nextBillDue(b);
            else {
              b.settled = true;
              b.settledDate = today;
            }
            xp(5);
          }
          save();
          R();
        },
        bundo: (billId) => {
          const b = ensureBills().find((x) => x.id === billId);
          if (!b || !b.history?.length) return;
          const lastPay = b.history.pop();
          b.paidTotal = Math.max(0, +(b.paidTotal - lastPay.a).toFixed(2));
          if (lastPay.prevRemaining != null) b.remaining = lastPay.prevRemaining;
          if (lastPay.prevDue !== undefined) b.dueDate = lastPay.prevDue;
          b.settled = false;
          b.settledDate = "";
          if (lastPay.moneyId)
            S.money = (S.money || []).filter((x) => x.id !== lastPay.moneyId);
          save();
          R();
        },
        breopen: (billId) => {
          const b = ensureBills().find((x) => x.id === billId);
          if (!b) return;
          b.settled = false;
          b.settledDate = "";
          if ((b.kind === "debt" || b.total > 0) && b.remaining <= 0) {
            b.remaining = b.amount || b.total || 0;
          }
          save();
          R();
        },
        bdel: (billId) => {
          if (!sure("b:" + billId)) return;
          S.bills = ensureBills().filter((x) => x.id !== billId);
          expandedBills.delete(billId);
          save();
          R();
        },
        ytq: (k) => {
          const q = v(k == "v" ? "vq" : "rq").trim(),
            h =
              k == "v"
                ? "https://www.youtube.com"
                : "https://music.youtube.com";
          yt(
            q
              ? (k == "v" ? h + "/results?search_query=" : h + "/search?q=") +
                  encodeURIComponent(q)
              : h,
          );
        },
        ytn: (i) =>
          yt(
            "https://www.youtube.com/results?search_query=" +
              encodeURIComponent(S.tv.find((x) => x.id == i).n),
          ),
        tadd: () => {
          const n = v("tn").trim();
          if (!n) return;
          const categories = ensureTaskCategories();
          if (!categories.some((category) => category.id === selectedTaskCategory))
            selectedTaskCategory = categories[0].id;
          let pl = v("tpl").trim();
          let tstart = v("tstart").trim();
          let tend = v("tend").trim();
          if ((tstart || tend) && !pl) pl = cd || td();
          if (tstart && (!tend || parseMinsOf(tend) <= parseMinsOf(tstart)))
            tend = addOneHourHHMM(tstart);
          const t = {
            id: id(),
            n,
            cat: selectedTaskCategory,
            dl: "",
            pl,
            ...(tstart ? { tstart } : {}),
            ...(tend ? { tend } : {}),
            rp: "none",
            rpi: 1,
            ef: 2,
            im: 3,
            ur: 1,
            no: "",
          };
          S.tasks.push(t);
          collapsedTasks.delete(t.id);
          tx = t.id;
          taskSection = "tasks";
          taskPage = "category";
          save();
          R();
          setTimeout(() => {
            const e = document.querySelector(`[data-task="${t.id}"] .tq-notes textarea`);
            if (e) {
              e.scrollIntoView({ block: "center", behavior: "smooth" });
              e.focus();
            }
          }, 80);
        },
        tx: (i) => {
          tx = tx == i ? null : i;
          R();
          setTimeout(
            () =>
              document
                .querySelector(".tc.wide")
                ?.scrollIntoView({ block: "nearest" }),
            50,
          );
        },
        tpage: (k) => {
          if (k == "timeline") timelineScale = "day";
          if (k == "tasks") taskPage = "overview";
          else taskPage = k;
          tx = null;
          R();
        },
        tscale: (k) => {
          timelineScale = k;
          R();
        },
        toggleDoneExpand: () => {
          window.__doneExpand = !window.__doneExpand;
          R();
        },
        tchip: (i) => {
          const task = S.tasks.find((t) => t.id == i);
          if (!task) return;
          selectedTaskCategory = task.cat;
          taskSection = "tasks";
          taskPage = "category";
          collapsedTasks.delete(i);
          tx = i;
          R();
          setTimeout(
            () =>
              document
                .querySelector(`[data-task="${i}"]`)
                ?.scrollIntoView({ block: "center", behavior: "smooth" }),
            60,
          );
        },
        tsection: (k) => {
          taskSection = ["tasks", "notes", "rewards"].includes(k) ? k : "tasks";
          if (taskSection == "tasks") taskPage = "overview";
          R();
        },
        nsearch: (val) => {
          window.__notesSearch = val || "";
          const el = $("#notes-list-grid");
          if (el && typeof window.__buildNotesGridHtml === "function") {
            el.innerHTML = window.__buildNotesGridHtml();
          } else R();
        },
        nfilter: (k) => {
          window.__notesKindFilter = ["all", "quick", "bullet", "todo", "long"].includes(k) ? k : "all";
          R();
        },
        nnewkind: (k) => {
          const next = ["quick", "bullet", "todo", "long"].includes(k) ? k : "quick",
            prev = window.__notesNewKind || "quick";
          if ((prev === "quick" || prev === "long") && (next === "bullet" || next === "todo")) {
            const raw = ($("#nn-body")?.value || window.__noteDraftBody || "").trim();
            if (raw) {
              window.__noteDraftItems = raw
                .split(/\r?\n/)
                .map((s) => s.replace(/^\s*(?:[-*•]|\[[ xX]?\])\s*/, "").trim())
                .filter(Boolean)
                .map((text) => ({ id: id(), text, done: false }));
            }
          } else if ((prev === "bullet" || prev === "todo") && (next === "quick" || next === "long")) {
            const texts = (window.__noteDraftItems || []).map((x) => x.text.trim()).filter(Boolean);
            if (texts.length) window.__noteDraftBody = texts.join("\n");
          }
          window.__notesNewKind = next;
          R();
        },
        ndraftSet: (idx, val) => {
          if (!Array.isArray(window.__noteDraftItems)) window.__noteDraftItems = [];
          if (window.__noteDraftItems[idx]) window.__noteDraftItems[idx].text = val;
        },
        ndraftAdd: (afterIdx) => {
          if (!Array.isArray(window.__noteDraftItems)) window.__noteDraftItems = [];
          const newItem = { id: id(), text: "", done: false };
          const pos = typeof afterIdx === "number" ? afterIdx + 1 : window.__noteDraftItems.length;
          window.__noteDraftItems.splice(pos, 0, newItem);
          R();
          setTimeout(() => document.getElementById(`nn-item-${pos}`)?.focus(), 20);
        },
        ndraftDel: (idx) => {
          if (!Array.isArray(window.__noteDraftItems)) return;
          window.__noteDraftItems.splice(idx, 1);
          if (!window.__noteDraftItems.length) window.__noteDraftItems.push({ id: id(), text: "", done: false });
          R();
        },
        nadd: () => {
          const kind = ["quick", "bullet", "todo", "long"].includes(window.__notesNewKind) ? window.__notesNewKind : "quick",
            title = ($("#nn-title")?.value || window.__noteDraftTitle || "").trim(),
            now = Date.now();
          if (kind === "bullet" || kind === "todo") {
            const items = (window.__noteDraftItems || [])
              .map((x) => ({ id: x.id || id(), text: String(x.text || "").trim(), done: false }))
              .filter((x) => x.text);
            if (!title && !items.length) return;
            ensureNotesList().unshift({
              id: id(),
              kind,
              title,
              body: items.map((x) => x.text).join("\n"),
              items,
              pinned: false,
              createdAt: now,
              updatedAt: now,
            });
            window.__noteDraftTitle = "";
            window.__noteDraftItems = [
              { id: id(), text: "", done: false },
              { id: id(), text: "", done: false },
            ];
          } else {
            const body = ($("#nn-body")?.value || window.__noteDraftBody || "").trim();
            if (!title && !body) return;
            ensureNotesList().unshift({
              id: id(),
              kind,
              title,
              body,
              pinned: false,
              createdAt: now,
              updatedAt: now,
            });
            window.__noteDraftTitle = "";
            window.__noteDraftBody = "";
          }
          save();
          R();
        },
        npin: (nid) => {
          const n = ensureNotesList().find((x) => x.id === nid);
          if (!n) return;
          n.pinned = !n.pinned;
          save();
          R();
        },
        nedit: (nid) => {
          window.__notesEditingId = window.__notesEditingId === nid ? null : nid;
          R();
        },
        nset: (nid, field, val, noRerender) => {
          const n = ensureNotesList().find((x) => x.id === nid);
          if (!n) return;
          n[field] = val;
          n.updatedAt = Date.now();
          save();
          if (!noRerender) R();
        },
        nsetkind: (nid, nextKind) => {
          const n = ensureNotesList().find((x) => x.id === nid);
          if (!n || !["quick", "bullet", "todo", "long"].includes(nextKind)) return;
          const prev = n.kind || "quick";
          if ((prev === "quick" || prev === "long") && (nextKind === "bullet" || nextKind === "todo")) {
            const lines = String(n.body || "")
              .split(/\r?\n/)
              .map((s) => s.replace(/^\s*(?:[-*•]|\[[ xX]?\])\s*/, "").trim())
              .filter(Boolean);
            n.items = lines.length
              ? lines.map((text) => ({ id: id(), text, done: false }))
              : [{ id: id(), text: "", done: false }];
          } else if ((prev === "bullet" || prev === "todo") && (nextKind === "quick" || nextKind === "long")) {
            if (Array.isArray(n.items) && n.items.length) {
              n.body = n.items.map((x) => x.text).filter(Boolean).join("\n");
            }
          }
          n.kind = nextKind;
          n.updatedAt = Date.now();
          save();
          R();
        },
        ntodo: (nid, itemId, checked) => {
          const n = ensureNotesList().find((x) => x.id === nid);
          if (!n || !Array.isArray(n.items)) return;
          const it = n.items.find((x) => x.id === itemId);
          if (!it) return;
          it.done = !!checked;
          n.updatedAt = Date.now();
          save();
          const el = $("#notes-list-grid");
          if (el && typeof window.__buildNotesGridHtml === "function") {
            el.innerHTML = window.__buildNotesGridHtml();
          } else R();
        },
        nitemset: (nid, itemId, val) => {
          const n = ensureNotesList().find((x) => x.id === nid);
          if (!n) return;
          if (!Array.isArray(n.items)) n.items = [];
          const it = n.items.find((x) => x.id === itemId);
          if (!it) return;
          it.text = val;
          n.body = n.items.map((x) => x.text).filter(Boolean).join("\n");
          n.updatedAt = Date.now();
          save();
        },
        nitemadd: (nid) => {
          const n = ensureNotesList().find((x) => x.id === nid);
          if (!n) return;
          if (!Array.isArray(n.items)) n.items = [];
          n.items.push({ id: id(), text: "", done: false });
          n.updatedAt = Date.now();
          save();
          R();
        },
        nitemdel: (nid, itemId) => {
          const n = ensureNotesList().find((x) => x.id === nid);
          if (!n || !Array.isArray(n.items)) return;
          n.items = n.items.filter((x) => x.id !== itemId);
          n.body = n.items.map((x) => x.text).filter(Boolean).join("\n");
          n.updatedAt = Date.now();
          save();
          R();
        },
        ntotask: (nid) => {
          const n = ensureNotesList().find((x) => x.id === nid);
          if (!n) return;
          const cats = ensureTaskCategories(),
            tid = id(),
            itemLines = Array.isArray(n.items) && n.items.length ? n.items.map((x) => `${x.done ? "[x] " : ""}${x.text}`).filter(Boolean) : [];
          const bodyStr = itemLines.length ? itemLines.join("\n") : n.body || "";
          const title = (n.title || bodyStr.split(/\r?\n/)[0] || "Task").trim().slice(0, 120);
          S.tasks.push({
            id: tid,
            n: title,
            no: n.title ? bodyStr : bodyStr.split(/\r?\n/).slice(1).join("\n"),
            cat: cats[0].id,
            pl: td(),
            dl: "",
            rp: "none",
            ef: 2,
            im: 3,
          });
          collapsedTasks.add(tid);
          S.notesList = ensureNotesList().filter((x) => x.id !== nid);
          save();
          R();
        },
        ndel: (nid) => {
          if (!sure("note:" + nid)) return;
          S.notesList = ensureNotesList().filter((x) => x.id !== nid);
          if (window.__notesEditingId === nid) window.__notesEditingId = null;
          save();
          R();
        },
        rpage: (k) => {
          rewardPage = k;
          R();
        },
        tset: (i, f, x) => {
          if (f == "n" && !x.trim()) return;
          const task = S.tasks.find((t) => t.id == i);
          if (!task) return;
          if (f === "rpi") x = Math.max(1, Math.min(3650, +x || 1));
          task[f] = x;
          if (f === "n") {
            (S.tasks || []).forEach((sub) => {
              if (sub.parentId === i) sub.parentName = x;
            });
          }
          if ((f === "tstart" || f === "tend") && x) {
            if (!task.pl) task.pl = cd || td();
            if (f === "tstart") {
              const sm = parseMinsOf(x);
              const em = parseMinsOf(task.tend);
              if (sm >= 0 && (em < 0 || em <= sm))
                task.tend = addOneHourHHMM(x);
            }
          }
          if (f === "tstart" && !x) delete task.tstart;
          if (f === "tend" && !x) delete task.tend;
          if (f === "pl" && x) cd = x;
          if (["pl", "tstart", "tend", "energyReq"].includes(f))
            delete task.autoDeferredFrom;
          save();
          R();
        },
        ttoggle: (i) => {
          const active = document.activeElement;
          if (
            active instanceof HTMLElement &&
            active.matches("input, textarea, select")
          )
            active.blur();
          if (collapsedTasks.has(i)) collapsedTasks.delete(i);
          else collapsedTasks.add(i);
          R();
        },
        tcatopen: (i) => {
          selectedTaskCategory = i;
          taskPage = "category";
          tx = null;
          R();
        },
        tcatadd: () => {
          const name = v("tcn").trim(),
            categories = ensureTaskCategories();
          if (!name) return;
          if (categories.some((category) => category.name.toLowerCase() === name.toLowerCase()))
            return alert("A category with that name already exists.");
          const category = { id: id(), name };
          categories.push(category);
          selectedTaskCategory = category.id;
          editingTaskCategory = null;
          save();
          R();
        },
        tcatedit: (i) => {
          editingTaskCategory = editingTaskCategory === i ? null : i;
          R();
        },
        tcatrename: (i) => {
          const name = v("tcr" + i).trim(),
            categories = ensureTaskCategories(),
            category = categories.find((item) => item.id === i);
          if (!category || !name) return;
          if (categories.some((item) => item.id !== i && item.name.toLowerCase() === name.toLowerCase()))
            return alert("A category with that name already exists.");
          category.name = name;
          editingTaskCategory = null;
          save();
          R();
        },
        tcatdel: (i) => {
          const categories = ensureTaskCategories();
          if (categories.length <= 1)
            return alert("Keep at least one task category.");
          if (!sure("category:" + i)) return;
          const fallback = categories.find((category) => category.id !== i);
          S.tasks.forEach((task) => {
            if (task.cat === i) task.cat = fallback.id;
          });
          S.taskCategories = categories.filter((category) => category.id !== i);
          if (selectedTaskCategory === i) selectedTaskCategory = fallback.id;
          if (editingTaskCategory === i) editingTaskCategory = null;
          save();
          R();
        },
        tdone: (i) => {
          const t = S.tasks.find((x) => x.id == i);
          if (!t) return;
          const card = document.querySelector(`[data-task="${i}"]`);
          const finish = () => {
            completeTaskById(i, true);
          };
          if (card) {
            card.classList.add("tq-collapsing");
            setTimeout(finish, 220);
          } else finish();
        },
        tsubadd: (parentId) => {
          const parent = S.tasks.find((x) => x.id === parentId);
          if (!parent) return;
          const name = v("tsub-" + parentId).trim();
          if (!name) {
            document.getElementById("tsub-" + parentId)?.focus();
            return;
          }
          let pl = v("tsub-pl-" + parentId).trim() || parent.pl || "";
          let tstart = v("tsub-s-" + parentId).trim();
          let tend = v("tsub-e-" + parentId).trim();
          if ((tstart || tend) && !pl) pl = cd || td();
          if (tstart && (!tend || parseMinsOf(tend) <= parseMinsOf(tstart)))
            tend = addOneHourHHMM(tstart);
          const sub = {
            id: id(),
            n: name,
            parentId: parent.id,
            parentName: parent.n,
            cat: parent.cat || selectedTaskCategory,
            dl: parent.dl || "",
            pl,
            ...(tstart ? { tstart } : {}),
            ...(tend ? { tend } : {}),
            rp: "none",
            rpi: 1,
            ef: parent.ef || 2,
            im: parent.im || 3,
            ur: parent.ur || 1,
            no: "",
          };
          S.tasks.push(sub);
          collapsedTasks.delete(sub.id);
          tx = sub.id;
          save();
          R();
          setTimeout(() => {
            const el = document.querySelector(`[data-task="${sub.id}"]`);
            if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
          }, 70);
        },
        tundo: (i) => {
          undoTaskById(i, true);
        },
        tdel: (i) => {
          if (sure(i)) {
            (S.tasks || []).forEach((x) => {
              if (x.parentId === i) {
                delete x.parentId;
                delete x.parentName;
              }
            });
            S.tasks = S.tasks.filter((x) => x.id != i);
            collapsedTasks.delete(i);
            save();
            R();
          }
        },
        radd: () => {
          if (v("rn") && +v("rc") > 0) {
            S.rewards.push({ id: id(), n: v("rn"), c: +v("rc") });
            save();
            R();
          }
        },
        rclaim: (i) => {
          const r = S.rewards.find((x) => x.id == i);
          if (!r) return;
          if (S.pts < r.c) return alert("Not enough points yet. Keep going!");
          S.claimedRewards = S.claimedRewards || [];
          S.claimedRewards.push({
            cid: id(),
            reward: { ...r },
            claimedDate: td(),
          });
          if (S.claimedRewards.length > 50)
            S.claimedRewards.splice(0, S.claimedRewards.length - 50);
          S.pts -= r.c;
          S.claimed++;
          S.rewards = S.rewards.filter((x) => x.id != i);
          rewardPage = "board";
          taskSection = "rewards";
          save();
          R();
        },
        runclaim: (i) => {
          const x = (S.claimedRewards || []).find((claim) => claim.cid == i);
          if (!x) return;
          S.claimedRewards = S.claimedRewards.filter((claim) => claim.cid != i);
          S.pts += x.reward.c;
          S.claimed = Math.max(0, S.claimed - 1);
          if (!S.rewards.some((reward) => reward.id == x.reward.id))
            S.rewards.push({ ...x.reward });
          taskSection = "rewards";
          rewardPage = "board";
          save();
          R();
        },
        arr: () => {
          arr = !arr;
          document.body.classList.toggle("arr", arr);
          $("#ab").hidden = !arr;
          if (arr) {
            A.close();
            const ab = $("#ab"),
              p = dockPos || [
                Math.max(0, (innerWidth - ab.offsetWidth) / 2),
                Math.max(0, innerHeight - ab.offsetHeight - 14),
              ];
            ab.style.left = p[0] + "px";
            ab.style.top = p[1] + "px";
          } else {
            const sz = $("#sz");
            if (sz) sz.hidden = true;
            selK = null;
          }
        },
        tpip: async () => {
          try {
            if (!pc) {
              pc = document.createElement("canvas");
              pc.width = 320;
              pc.height = 180;
              pv = document.createElement("video");
              pv.muted = true;
              pv.playsInline = true;
              pv.style.cssText =
                "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none";
              document.body.appendChild(pv);
              pv.srcObject = pc.captureStream(5);
            }
            drawT();
            await pv.play();
            if (pv.requestPictureInPicture) await pv.requestPictureInPicture();
            else if (pv.webkitSetPresentationMode)
              pv.webkitSetPresentationMode("picture-in-picture");
            else throw 0;
          } catch (e) {
            alert(
              "Floating timer is not supported in this browser. Try Chrome or Safari on a recent device.",
            );
          }
        },
        calTab: (t) => {
          calTab = t;
          pediting = null;
          R();
        },
        calSub: (s) => {
          calScheduleSub = s === "year" ? "year" : "daily";
          R();
        },
        calYearNav: (delta) => {
          calYearView += delta;
          R();
        },
        calYearJump: (dk) => {
          cd = dk;
          cm = new Date(dk + "T12:00:00");
          calScheduleSub = "daily";
          R();
        },
        calRepDel: (repId) => {
          S.calRep = (S.calRep || []).filter((r) => r.id !== repId);
          save();
          R();
        },
        yrMonthOpen: (ym) => {
          if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return;
          if (!S.yearPlan || typeof S.yearPlan !== "object") S.yearPlan = {};
          const mp = (S.yearPlan[ym] && typeof S.yearPlan[ym] === "object")
            ? S.yearPlan[ym]
            : { resolves: [], goals: [], reminders: [] };
          mp.resolves = Array.isArray(mp.resolves) ? mp.resolves : [];
          mp.goals = Array.isArray(mp.goals) ? mp.goals : [];
          mp.reminders = Array.isArray(mp.reminders) ? mp.reminders : [];
          const [yStr, mStr] = ym.split("-");
          const yr = +yStr,
            mi = +mStr - 1;
          const mLabel = new Date(yr, mi, 1).toLocaleString("en", { month: "long" }).toUpperCase();
          const renderSec = (sec, title, ico, placeholder, items) => {
            const rows = items.length
              ? items
                  .map(
                    (it) => `<div class="yr-pop-row${it.done ? " is-done" : ""}">
                      <input type="checkbox" ${it.done ? "checked" : ""} onchange="A.yrMonthTog('${ym}','${sec}','${it.id}',this.checked)" aria-label="Mark done">
                      <span class="yr-pop-txt">${esc(it.text || "")}</span>
                      <button type="button" class="s" onclick="A.yrMonthDel('${ym}','${sec}','${it.id}')" aria-label="Delete">✕</button>
                    </div>`,
                  )
                  .join("")
              : `<div class="yr-pop-row is-blank"><span class="yr-pop-empty">No ${title.toLowerCase()} yet</span></div>`;
            return `<div class="yr-pop-sec">
              <div class="yr-pop-sec-h"><span>${ico} ${title}</span><small>${items.length}</small></div>
              <div class="yr-pop-sheet">${rows}</div>
              <div class="yr-pop-add">
                <input id="yp_in_${sec}" placeholder="${placeholder}" onkeydown="if(event.key==='Enter'){event.preventDefault();A.yrMonthAdd('${ym}','${sec}');}">
                <button type="button" class="g-btn sm pri" onclick="A.yrMonthAdd('${ym}','${sec}')">＋ Add</button>
              </div>
            </div>`;
          };
          openQuickPop(
            `<div class="guide-pop yr-pop" role="dialog" aria-modal="true" aria-label="${esc(mLabel)} ${yr} Plan">
              <div class="guide-pop-head yr-pop-head">
                <div class="yr-pop-nav">
                  <button type="button" class="s" onclick="A.yrMonthNav('${ym}',-1)" aria-label="Previous month">◀</button>
                  <div>
                    <div class="guide-pop-kicker">YEAR PLAN · ${yr}</div>
                    <h2 class="guide-pop-title yr-pop-title">${esc(mLabel)}</h2>
                  </div>
                  <button type="button" class="s" onclick="A.yrMonthNav('${ym}',1)" aria-label="Next month">▶</button>
                </div>
                <button type="button" class="guide-pop-x" onclick="A.closeQuickPop()" aria-label="Close">✕</button>
              </div>
              <div class="guide-pop-card yr-pop-body">
                ${renderSec("resolves", "Resolves", "✦", "Add a monthly resolve…", mp.resolves)}
                ${renderSec("goals", "Goals", "🎯", "Add a goal for this month…", mp.goals)}
                ${renderSec("reminders", "Reminders", "🔔", "Add a reminder (e.g. Pay bills on 25th)…", mp.reminders)}
              </div>
              <div class="guide-pop-foot">
                <button type="button" class="g-btn sm" onclick="A.calYearJump('${ym}-01');A.closeQuickPop()">Open month in Daily Planner</button>
                <button type="button" class="g-btn sm pri" onclick="A.closeQuickPop()">Done</button>
              </div>
            </div>`,
          );
        },
        yrMonthNav: (ym, delta) => {
          const [yStr, mStr] = ym.split("-");
          const d = new Date(+yStr, +mStr - 1 + delta, 1);
          const nextYm = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
          calYearView = d.getFullYear();
          R();
          A.yrMonthOpen(nextYm);
        },
        yrMonthAdd: (ym, sec) => {
          if (!["resolves", "goals", "reminders"].includes(sec)) return;
          const inp = document.getElementById("yp_in_" + sec);
          const text = (inp?.value || "").trim();
          if (!text) return;
          if (!S.yearPlan || typeof S.yearPlan !== "object") S.yearPlan = {};
          const mp = (S.yearPlan[ym] && typeof S.yearPlan[ym] === "object")
            ? S.yearPlan[ym]
            : (S.yearPlan[ym] = { resolves: [], goals: [], reminders: [] });
          if (!Array.isArray(mp[sec])) mp[sec] = [];
          mp[sec].push({ id: id(), text, done: false });
          save();
          R();
          A.yrMonthOpen(ym);
          setTimeout(() => document.getElementById("yp_in_" + sec)?.focus(), 10);
        },
        yrMonthTog: (ym, sec, itemId, checked) => {
          const list = S.yearPlan?.[ym]?.[sec];
          if (!Array.isArray(list)) return;
          const hit = list.find((x) => x.id === itemId);
          if (!hit) return;
          hit.done = !!checked;
          save();
          R();
          A.yrMonthOpen(ym);
        },
        yrMonthDel: (ym, sec, itemId) => {
          const mp = S.yearPlan?.[ym];
          if (!mp || !Array.isArray(mp[sec])) return;
          mp[sec] = mp[sec].filter((x) => x.id !== itemId);
          if (!mp.resolves?.length && !mp.goals?.length && !mp.reminders?.length) delete S.yearPlan[ym];
          save();
          R();
          A.yrMonthOpen(ym);
        },
        peditToggle: (key) => {
          pediting = pediting === key ? null : key;
          R();
        },
        pstart: () => {
          const d = v("pstart-date") || td();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return alert("Choose a real start date.");
          S.period = S.period || { cycles: [], len: 28, plen: 5, daily: {} };
          S.period.cycles = S.period.cycles || [];
          S.period.daily = S.period.daily || {};
          if (S.period.cycles.some((c) => c.start === d))
            return alert("A period already starts on that date.");
          S.period.cycles.push({ id: id(), start: d, end: "" });
          S.period.cycles.sort((a, b) => (a.start < b.start ? -1 : 1));
          save();
          R();
        },
        pend: () => {
          const d = v("pend-date") || td();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return alert("Choose a real end date.");
          const cs = (S.period?.cycles || [])
            .filter((c) => c.start)
            .sort((a, b) => (a.start < b.start ? -1 : 1));
          const open = cs.filter((c) => !c.end).pop();
          if (!open) return alert("Log a start date first.");
          if (d < open.start) return alert("End date cannot be before the start date.");
          open.end = d;
          save();
          R();
        },
        pedit: (key, field, val) => {
          const c = (S.period?.cycles || []).find(
            (x) => (x.id || x.start) == key,
          );
          if (!c) return;
          if (field === "end" && !val) delete c.end;
          else {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(val || ""))
              return alert("Enter a valid date.");
            if (field === "start" && (S.period.cycles || []).some((x) => x !== c && x.start === val))
              return alert("Another cycle already starts on that date.");
            c[field] = val;
            if (c.end && c.end < c.start) delete c.end;
          }
          S.period.cycles.sort((a, b) => (a.start < b.start ? -1 : 1));
          save();
          R();
        },
        pdel: (key) => {
          S.period = S.period || { cycles: [], len: 28, plen: 5 };
          S.period.cycles = (S.period.cycles || []).filter(
            (c) => (c.id || c.start) != key,
          );
          save();
          R();
        },
        pundo: () => {
          const cs = (S.period?.cycles || [])
            .filter((c) => c.start)
            .sort((a, b) => (a.start < b.start ? -1 : 1));
          const last = cs[cs.length - 1];
          if (!last) return;
          if (last.end) delete last.end;
          else S.period.cycles = S.period.cycles.filter((c) => c !== last);
          save();
          R();
        },
        psetp: () => {
          const a = Math.max(15, Math.min(60, +v("plen") || 28)),
            b = Math.max(1, Math.min(15, +v("pplen") || 5));
          S.period = S.period || { cycles: [], len: 28, plen: 5, daily: {} };
          S.period.len = a;
          S.period.plen = b;
          save();
          R();
        },
        pdaySet: (val) => {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(val || "")) return;
          pday = val;
          R();
        },
        pdayPick: (val) => {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(val || "")) return;
          pday = val;
          R();
        },
        pdaily: (date, field, val) => {
          S.period = S.period || { cycles: [], len: 28, plen: 5, daily: {} };
          S.period.daily = S.period.daily || {};
          const d = (S.period.daily[date] = S.period.daily[date] || {});
          if (field === "pain" || field === "stress") d[field] = val === "" ? "" : +val;
          else d[field] = val;
          save();
        },
        pdailyClear: (date) => {
          if (!S.period || !S.period.daily) return;
          delete S.period.daily[date];
          save();
          R();
        },
        pset: (k, x) => {
          (S.plan[cd] = S.plan[cd] || {})[k] = x;
          if (k === "g") {
            const j = (S.jr[cd] = S.jr[cd] || {});
            (j.am = j.am || {}).goal = x;
          }
          save();
        },
        ps: (h, x) => {
          const P = (S.plan[cd] = S.plan[cd] || {});
          (P.s = P.s || {})[h] = x;
          save();
        },
        pl: (k, i, f, x) => {
          if (k === "pri" && f === "d") return WL_PLAN.priDone(cd, i, x);
          const P = (S.plan[cd] = S.plan[cd] || {});
          P[k] = P[k] || [{}, {}, {}, {}];
          P[k][i][f] = x;
          save();
        },
        plPriPick: (i, val) => WL_PLAN.priPick(cd, i, val),
        aptToggleForm: (forceOpen) => {
          aptFormOpen = forceOpen === true ? true : !aptFormOpen;
          R();
          if (aptFormOpen)
            setTimeout(() => document.getElementById("apt-t")?.focus(), 40);
        },
        aptPickTask: (tid) => {
          const t = (S.tasks || []).find((x) => x.id === tid);
          const inp = document.getElementById("apt-t");
          if (t && inp && !inp.value.trim()) inp.value = taskDisplayTitle(t);
        },
        aptAdd: () => {
          const tid = document.getElementById("apt-task")?.value || "";
          const linked = tid
            ? (S.tasks || []).find((x) => x.id === tid)
            : null;
          const title = (
            document.getElementById("apt-t")?.value ||
            (linked ? taskDisplayTitle(linked) : "")
          ).trim();
          if (!title) return alert("Enter an appointment title or pick a task.");
          const d = document.getElementById("apt-d")?.value || cd || td();
          const start = document.getElementById("apt-start")?.value || "";
          const end =
            document.getElementById("apt-end")?.value ||
            (start ? addOneHourHHMM(start) : "");
          const P = ensurePlanDay(d);
          if (!Array.isArray(P.apt)) P.apt = [];
          P.apt.push({
            id: id(),
            t: title,
            time: start,
            end,
            taskId: linked ? linked.id : "",
            d: false,
          });
          if (linked) {
            linked.pl = d;
            if (start) {
              linked.tstart = start;
              linked.tend = end || addOneHourHHMM(start);
            }
            delete linked.autoDeferredFrom;
          }
          cd = d;
          cm = new Date(d + "T12:00:00");
          aptFormOpen = false;
          save();
          R();
        },
        aptTog: (d, idx, checked) => {
          const P = S.plan[d];
          if (!P?.apt?.[idx]) return;
          P.apt[idx].d = !!checked;
          save();
          R();
        },
        aptDel: (d, idx) => {
          if (!sure(`apt:${d}:${idx}`)) return;
          const P = S.plan[d];
          if (!P?.apt) return;
          P.apt.splice(idx, 1);
          save();
          R();
        },
        tlevel: (lvl) => {
          selectedTaskLevel =
            !lvl || selectedTaskLevel === lvl ? null : lvl;
          R();
        },
        bwx: (i) => {
          const p = pgs()[pg];
          p.f.wx = p.f.wx === i ? null : i;
          save();
          R();
        },
        openGuidePop: () => {
          openGuidePop(false);
        },
        waterAdd: () => {
          S.water[fd] = (S.water[fd] || 0) + 1;
          xp(1);
          save();
          R();
        },
        wset: (n) => {
          const c = S.water[fd] || 0;
          S.water[fd] = Math.max(0, c == n ? n - 1 : n);
          if (S.water[fd] > c) xp(1);
          save();
          R();
        },
        mf: (k, x) => {
          (S.mj[md] = S.mj[md] || {})[k] = x;
          save();
        },
        mtog: (k) => {
          const f = (S.mj[md] = S.mj[md] || {});
          f[k] = !f[k];
          if (f[k]) xp(3);
          save();
          R();
        },
        mmood: (n) => {
          const f = (S.mj[md] = S.mj[md] || {});
          f.moods = f.moods || [];
          const i = f.moods.indexOf(n);
          i < 0 ? f.moods.push(n) : f.moods.splice(i, 1);
          save();
          R();
        },
        mrate: (n) => {
          const f = (S.mj[md] = S.mj[md] || {});
          f.rate = f.rate === n ? null : n;
          save();
          R();
        },
        mshuf: (k) => {
          const f = (S.mj[md] = S.mj[md] || {});
          f[k] = (f[k] || 0) + 1;
          save();
          R();
        },
        mday: (n) => {
          md = dayoff(md, n);
          R();
        },
        mdate: (x) => {
          md = x || td();
          R();
        },
        aadd: () => {
          const a = v("afn").trim();
          if (a) {
            S.affs.push(a);
            save();
            R();
          }
        },
        adel: (i) => {
          S.affs.splice(i, 1);
          save();
          R();
        },
        vgadd: () => {
          const n = v("vgn").trim();
          if (n) {
            S.vg.push({ id: id(), n, d: v("vgd"), p: 0, w: "" });
            xp(2);
            save();
            R();
          }
        },
        vgdel: (i) => {
          if (sure(i)) {
            S.vg = S.vg.filter((g) => g.id != i);
            save();
            R();
          }
        },
        vgset: (i, k, x) => {
          S.vg.find((g) => g.id == i)[k] = x;
          save();
          if (k == "p") R();
        },
        wadd: () => {
          const t = v("wnt").trim();
          if (t) {
            S.wins.push({ id: id(), d: td(), t });
            xp(5);
            save();
            R();
          }
        },
        wdel: (i) => {
          S.wins = S.wins.filter((w) => w.id != i);
          save();
          R();
        },
        wfrom: () => {
          const t = ((S.mj[md] || {}).win || "").trim();
          if (t && !S.wins.some((w) => w.t == t && w.d == md)) {
            S.wins.push({ id: id(), d: md, t });
            xp(5);
            save();
            R();
          }
        },
        tnew: () => {
          const categories = ensureTaskCategories();
          if (!categories.some((category) => category.id === selectedTaskCategory))
            selectedTaskCategory = categories[0].id;
          const typed = v("tn").trim();
          let pl = v("tpl").trim();
          let tstart = v("tstart").trim();
          let tend = v("tend").trim();
          if ((tstart || tend) && !pl) pl = cd || td();
          if (tstart && (!tend || parseMinsOf(tend) <= parseMinsOf(tstart)))
            tend = addOneHourHHMM(tstart);
          const t = {
            id: id(),
            n: typed || "New task",
            cat: selectedTaskCategory,
            dl: "",
            pl,
            ...(tstart ? { tstart } : {}),
            ...(tend ? { tend } : {}),
            rp: "none",
            rpi: 1,
            ef: 2,
            im: 3,
            ur: 1,
            no: "",
          };
          S.tasks.push(t);
          collapsedTasks.delete(t.id);
          tx = t.id;
          taskSection = "tasks";
          taskPage = "category";
          save();
          R();
          setTimeout(() => {
            const sel = typed ? `[data-task="${t.id}"] .tq-notes textarea` : `[data-task="${t.id}"] .tq-name`;
            const e = document.querySelector(sel);
            if (e) {
              e.scrollIntoView({ block: "center", behavior: "smooth" });
              e.focus();
              e.select();
            }
          }, 80);
        },
        resize: (dw, dh) => {
          if (!selK) return alert("Tap a furniture first.");
          const [sx, sy] = S.size[selK] || [1, 1],
            cl = (x) => Math.max(0.4, Math.min(2.5, +x.toFixed(2)));
          let nx = cl(sx + dw),
            ny = cl(sy + dh);
          if (lockAspect) {
            if (dw) ny = cl(sy * (nx / sx));
            else if (dh) nx = cl(sx * (ny / sy));
          }
          S.size[selK] = [nx, ny];
          applyPos();
          save();
        },
        rsize: () => {
          if (!selK) return alert("Tap a furniture first.");
          S.size[selK] = [1, 1];
          applyPos();
          save();
        },
        lockToggle: () => {
          lockAspect = !lockAspect;
          updateLock();
        },
        moveL: (dx, dy) => {
          if (!selK) return alert("Tap a furniture first.");
          const p = S.labelPos[selK] || [0, 0];
          S.labelPos[selK] = [p[0] + dx, p[1] + dy];
          applyPos();
          save();
        },
        fontL: (d) => {
          if (!selK) return alert("Tap a furniture first.");
          const f =
            S.labelFont[selK] ||
            (selK == "trpct" ? { s: 10 } : { s: 17, f: "Dancing Script" });
          f.s = Math.max(9, Math.min(40, f.s + d));
          S.labelFont[selK] = f;
          applyPos();
          save();
        },
        fontF: (f) => {
          if (!selK) return alert("Tap a furniture first.");
          const o = S.labelFont[selK] || { s: selK == "trpct" ? 10 : 17 };
          S.labelFont[selK] = { ...o, f };
          applyPos();
          save();
        },
        resetL: () => {
          if (!selK) return alert("Tap a furniture first.");
          delete S.labelPos[selK];
          delete S.labelFont[selK];
          delete S.labelHide[selK];
          applyPos();
          updateHide();
          save();
        },
        hideL: () => {
          if (!selK) return alert("Tap a furniture first.");
          S.labelHide[selK] = !S.labelHide[selK];
          applyPos();
          updateHide();
          save();
        },
        hideF: () => {
          if (!selK) return alert("Tap a furniture first.");
          S.hideF = S.hideF || {};
          S.hideF[selK] = !S.hideF[selK];
          applyPos();
          updateHide();
          save();
        },
        showF: (k) => {
          if (!k || !S.hideF) return;
          delete S.hideF[k];
          applyPos();
          if (selK === k) updateHide();
          save();
        },
        moveRoom: () => {
          if (!selK) return alert("Tap a furniture first.");
          const gymSvg = document.getElementById("sv-gym");
          if (!gymSvg) {
            return alert("Open Gym room once first so both rooms are ready.");
          }
          S.roomMap = S.roomMap || {};
          const curRoom = S.roomMap[selK] || homeSvgMap.get(selK) || "main";
          const nextRoom = curRoom === "gym" ? "main" : "gym";
          S.roomMap[selK] = nextRoom;
          S.pos[selK] = [0, 0];
          applyPos();
          updateHide();
          save();
        },
        autoReschedule: () => {
          const d = cd || td();
          autoSlotTasksForDate(d, true);
          save();
          R();
        },
        zmove: (d) => {
          if (!selK) return alert("Tap a furniture first.");
          const root = roomSvgFor(),
            o = zOrder(root),
            i = o.indexOf(selK);
          if (i < 0) return;
          let j;
          if (d == "top") j = o.length - 1;
          else if (d == "bot") j = 0;
          else {
            // step to just past the next furniture it actually overlaps, so a tap always changes what you see
            const me = zEl(selK);
            j = i + d;
            while (j >= 0 && j < o.length && !overlap(me, zEl(o[j]))) j += d;
            j = Math.max(0, Math.min(o.length - 1, j));
          }
          o.splice(i, 1);
          o.splice(j, 0, selK);
          if (root === sv) S.zo = o;
          else S.zoGym = o;
          applyZ(root);
          updZ();
          save();
        },
        zreset: () => {
          const root = roomSvgFor();
          if (root === sv) S.zo = [];
          else S.zoGym = [];
          applyZ(root);
          updZ();
          save();
        },
        rlay: () => {
          S.pos = {};
          S.hideF = {};
          S.roomMap = {};
          save();
          applyPos();
        },
        pname: (x) => {
          S.prof.name = x.trim();
          save();
          badge();
        },
        pbday: (x) => {
          S.prof.birthday = /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : "";
          const today = td();
          if (S.dailyBriefs?.[today]?.morning) delete S.dailyBriefs[today].morning;
          save();
          R();
          if (curF === vBrief) {
            fetchBriefSection("morning", true);
          }
        },
        briefTab: (tab) => {
          briefTab = tab === "discipline" ? "discipline" : "brief";
          R();
          const sec = activeBriefSection();
          fetchBriefSection(sec, false).then(() => {
            if (sec === "evening") fetchBriefSection("morning", false);
          });
        },
        briefRefresh: () => {
          const sec = activeBriefSection();
          fetchBriefSection(sec, true).then(() => {
            if (sec === "evening") fetchBriefSection("morning", true);
          });
        },
        briefToggleOutlook: () => {
          briefOutlookOpen = !briefOutlookOpen;
          R();
          const today = td(),
            mData = S.dailyBriefs?.[today]?.morning?.data,
            needsPros = S.prof?.birthday && !mData?.horoscopePros;
          if (briefOutlookOpen && (!mData || needsPros) && !briefLoading) {
            fetchBriefSection("morning", !!needsPros);
          }
        },
        briefToggleLoc: () => {
          briefLocOpen = !briefLocOpen;
          R();
        },
        briefCitySearch: async (inputId) => {
          const q = (document.getElementById(inputId)?.value || "").trim();
          if (!q) return;
          try {
            const res = await fetch(
              `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`,
            );
            const data = res.ok ? await res.json() : null;
            window.__briefCityResults = (data?.results || []).map((r) => ({
              name: r.name,
              lat: r.latitude,
              lon: r.longitude,
              label: `${r.name}${r.admin1 ? `, ${r.admin1}` : ""}${r.country_code ? ` (${r.country_code})` : ""}`,
            }));
            if (!window.__briefCityResults.length) alert("No matching city found. Try another spelling.");
            R();
          } catch {
            alert("Could not search cities right now. Check connection or try GPS.");
          }
        },
        briefPickCity: (idx) => {
          const pick = (window.__briefCityResults || [])[idx];
          if (!pick) return;
          S.weatherLoc = { name: pick.name, lat: pick.lat, lon: pick.lon, useGps: false };
          window.__briefCityResults = [];
          briefLocOpen = false;
          const today = td();
          if (S.dailyBriefs?.[today]) delete S.dailyBriefs[today];
          save();
          R();
          if (curF === vBrief) fetchBriefSection(activeBriefSection(), true);
        },
        briefGps: () => {
          if (!navigator.geolocation) return alert("GPS is unavailable in this browser.");
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              const lat = +pos.coords.latitude.toFixed(4),
                lon = +pos.coords.longitude.toFixed(4);
              S.weatherLoc = {
                name: `My location (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
                lat,
                lon,
                useGps: true,
              };
              window.__briefCityResults = [];
              briefLocOpen = false;
              const today = td();
              if (S.dailyBriefs?.[today]) delete S.dailyBriefs[today];
              save();
              R();
              if (curF === vBrief) fetchBriefSection(activeBriefSection(), true);
            },
            () => alert("Location permission denied or unavailable. Search for your city instead."),
            { timeout: 8000 },
          );
        },
        rereadAdd: () => {
          const el = $("#rr-in"),
            txt = (el?.value || "").trim();
          if (!txt) return;
          ensureRereadNotes().unshift({
            id: id(),
            text: txt,
            source: "Personal reminder",
            pinned: true,
            createdAt: Date.now(),
          });
          if (el) el.value = "";
          save();
          R();
        },
        rereadSaveText: (text, source) => {
          const clean = String(text || "").trim();
          if (!clean) return;
          const list = ensureRereadNotes();
          if (!list.some((x) => x.text === clean)) {
            list.unshift({
              id: id(),
              text: clean,
              source: source || "Gemini reflection",
              pinned: false,
              createdAt: Date.now(),
            });
            save();
          }
          R();
        },
        rereadPin: (rid) => {
          const r = ensureRereadNotes().find((x) => x.id === rid);
          if (!r) return;
          r.pinned = !r.pinned;
          save();
          R();
        },
        rereadDel: (rid) => {
          if (!sure("rr:" + rid)) return;
          S.rereadNotes = ensureRereadNotes().filter((x) => x.id !== rid);
          save();
          R();
        },
        logout: async () => A.driveDisconnect(),
        ppic: (i) => {
          const f = i.files[0];
          if (!f) return;
          const im = new Image();
          im.onload = () => {
            const c = document.createElement("canvas");
            c.width = c.height = 96;
            const q = Math.min(im.width, im.height);
            c.getContext("2d").drawImage(
              im,
              (im.width - q) / 2,
              (im.height - q) / 2,
              q,
              q,
              0,
              0,
              96,
              96,
            );
            S.prof.img = c.toDataURL("image/jpeg", 0.7);
            save();
            R();
          };
          im.src = URL.createObjectURL(f);
        },
        inst: async () => {
          if (dip) {
            dip.prompt();
          } else
            alert(
              "On iPhone/iPad: tap Share, then Add to Home Screen. On Android: open the browser menu and tap Install app.",
            );
        },
        // timer: editable durations, presets and device notifications
        budgetAdd: () => {
          const name = v("budgetname").trim(), hours = Math.max(0.1, Math.min(24, +v("budgethours") || 4));
          if (!name) return alert("Name the activity first.");
          const b = budgetData(); b.items.push({id:id(), name, limit:Math.round(hours*3600), remaining:Math.round(hours*3600), running:false}); save(); R();
        },
        budgetToggle: (i) => {
          const b=budgetData(), x=b.items.find(y=>y.id==i); if(!x || (!x.remaining && !x.running)) return;
          b.items.forEach(y=>y.running=false); x.running=!x.running; budgetLast=budgetSyncAt=Date.now();
          if(x.running && !budgetIv) budgetIv=setInterval(budgetTick,1000); else if(!x.running){clearInterval(budgetIv);budgetIv=0;}
          save(); R();
        },
        budgetReset: (i) => { const x=budgetData().items.find(y=>y.id==i); if(x){x.remaining=x.limit;x.running=false;save();R();} },
        budgetDel: (i) => { const b=budgetData(); b.items=b.items.filter(x=>x.id!=i); if(!b.items.some(x=>x.running)){clearInterval(budgetIv);budgetIv=0;} save();R(); },
        tsetdur: (k, x) => {
          const n = Math.max(1, Math.min(180, +x || (k == "f" ? 25 : 5)));
          S.timer = S.timer || { f: 25, b: 5 };
          S.timer[k] = n;
          if (T.m == k && !T.run) T.left = dur(k);
          save();
          R();
        },
        remSave: async () => {
          const enabled = $("#rem-enabled").checked,
            time = $("#rem-time").value;
          if (enabled && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))
            return alert("Choose a reminder time first.");
          let permission = "unsupported";
          let permissionError = false;
          if (typeof Notification !== "undefined") {
            permission = Notification.permission;
            if (enabled && permission === "default") {
              try {
                permission = await Notification.requestPermission();
              } catch (error) {
                console.error("Could not request notification permission:", error);
                permissionError = true;
              }
            }
          }
          const changed =
            enabled !== S.reminder.enabled || time !== S.reminder.time;
          S.reminder = {
            ...S.reminder,
            enabled,
            time,
            lastDate: changed ? "" : S.reminder.lastDate,
          };
          save();
          R();
          if (
            enabled &&
            (permission === "unsupported" ||
              permission === "denied" ||
              permissionError)
          )
            alert(
              "Browser notifications are unavailable. The reminder will appear inside Wonderland when you open it.",
            );
        },
        notif: async () => {
          if (typeof Notification === "undefined")
            return alert("This browser does not support notifications.");
          try {
            await Notification.requestPermission();
          } catch {}
          R();
        },
        tpadd: () => {
          const n = v("tpname").trim(),
            f = Math.max(1, Math.min(180, +v("tpf") || 25)),
            b = Math.max(1, Math.min(180, +v("tpb") || 5));
          if (!n) return alert("Give the preset a name.");
          S.presets = S.presets || [];
          S.presets.push({ id: id(), n, f, b });
          save();
          R();
        },
        tpload: (i) => {
          const p = (S.presets || []).find((x) => x.id == i);
          if (!p) return;
          clearInterval(T.iv);
          T.run = 0;
          T.m = "f";
          S.timer = { f: p.f, b: p.b };
          T.left = dur("f");
          save();
          R();
        },
        tpdel: (i) => {
          S.presets = (S.presets || []).filter((p) => p.id != i);
          save();
          R();
        },
        // calendar: repeat a schedule hour daily / every N days / weekly / monthly / yearly
        psr: (h, mode) => {
          const s = (S.plan[cd] || {}).s || {};
          let text = s[h];
          const w = isWorkSlot(cd, +h);
          const cat = slotCatFor(cd, +h);
          const catId = (S.plan[cd]?.slotCat && S.plan[cd].slotCat[h]) || cat?.id || "";
          if (text === undefined) {
            const r = repFor(+h);
            text = r ? r.t : "";
          }
          const prev = repFor(+h);
          S.calRep = (S.calRep || []).filter(
            (r) => !(r.h == +h && r.from <= cd),
          );
          if (mode != "none" && (text || w || catId)) {
            const entry = {
              id: id(),
              h: +h,
              t: text || "",
              work: w,
              catId,
              taskCatId: prev?.taskCatId || "",
              rep: mode,
              from: cd,
            };
            if (mode === "everyN")
              entry.every = Math.max(2, +prev?.every || slotRepEveryN || 2);
            S.calRep.push(entry);
          }
          save();
          R();
        },
        psrN: (h, n) => {
          const every = Math.max(2, Math.min(365, Math.round(+n || 2)));
          slotRepEveryN = every;
          const hit = (S.calRep || []).find(
            (r) => r.h == +h && r.from <= cd && r.rep === "everyN",
          );
          if (hit) hit.every = every;
          save();
          R();
        },
        stats: () => show("📊 Your stats", vStats),
        statTab: (t) => {
          statTab = t;
          R();
        },
        statScope: (sc) => {
          statScope = sc;
          R();
        },
        recalc: () => {
          statChecked = Date.now();
          const a = auditStats();
          R();
          alert(a.fixed ? `Auto-corrected ${a.fixed} attribute${a.fixed == 1 ? "" : "s"} from your logs. ✓` : "All five attributes match the raw logs. ✓");
        },
        stat: (k) => {
          const a = calcStats().attrs.find((x) => x.k === k);
          if (a) show(`${a.icon} ${k} guide`, () => vStatGuide(k));
        },
        sync: () => A.driveSyncAll(),
        // manual cleanup hook (overridden by addon.js exportX(1))
        clean: () => R(),
        tmode: (k) => {
          clearInterval(T.iv);
          T.run = 0;
          T.m = k;
          T.left = dur(k);
          R();
        },
        trs: () => {
          clearInterval(T.iv);
          T.run = 0;
          T.left = dur(T.m);
          R();
        },
        tgo: () => {
          try {
            if (typeof Notification !== "undefined" && Notification.permission == "default") {
              const p = Notification.requestPermission();
              p?.catch?.(() => {});
            }
            if (window.AudioContext || window.webkitAudioContext) {
              const C = window.AudioContext || window.webkitAudioContext;
              ac = ac || new C();
              ac.resume?.();
            }
          } catch {}
          if (T.run) {
            clearInterval(T.iv);
            T.run = 0;
            T.left = Math.ceil((T.end - Date.now()) / 1000);
          } else {
            T.end = Date.now() + T.left * 1000;
            T.run = 1;
            T.iv = setInterval(tick2, 500);
          }
          R();
        },
        vadd: () => {
          const n = v("vn").trim();
          if (n) {
            S.tv.push({ id: id(), n, k: v("vk"), s: 0 });
            save();
            R();
          }
        },
        vnext: (i) => {
          const x = S.tv.find((y) => y.id == i);
          x.s = (x.s + 1) % 3;
          if (x.s == 2) xp(5);
          save();
          R();
        },
        vdel: (i) => {
          S.tv = S.tv.filter((x) => x.id != i);
          save();
          R();
        },
        oadd: () => {
          const n = v("rdn").trim();
          let u = v("rdu").trim();
          if (!n || !u) return;
          if (!/^https?:\/\//i.test(u)) u = "https://" + u;
          S.radio.push({ id: id(), n, u });
          save();
          R();
        },
        odel: (i) => {
          S.radio = S.radio.filter((x) => x.id != i);
          save();
          R();
        },
        rdel: (i) => {
          S.rewards = S.rewards.filter((x) => x.id != i);
          save();
          R();
        },
      };
      renderOneThingBar();
      $("#bd")?.addEventListener("click", (e) => {
        if (e.target.closest("button, a, input, select, textarea, summary, label")) return;
        const graphEl = e.target.closest(
          ".jt-mini, .hb-wm-card, .hb-hero-svg, .hb-bars.is-hero, .wc-graph-card, .sb-chart-box, .dx-bars, .bt-bar-card, .bt-donut-card, .shop-pie-wrap, .gtv-card, .fd-sum-pie",
        );
        if (!graphEl) return;
        if (graphEl.classList.contains("gtv-card") && !graphEl.querySelector("svg, .gtv-bars, .dx-bars")) return;
        openGraphZoom(graphEl);
      });
      setTimeout(() => bootEntryFlow(), 0);
      checkReminder();
      setInterval(checkReminder, 15000);
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) checkReminder();
      });
      document
        .querySelectorAll(".f")
        .forEach((g) => (g.onkeydown = (e) => e.key == "Enter" && g.onclick()));
      document.addEventListener("keydown", (e) => {
        if (e.key != "Escape") return;
        const qPop = $("#quick-pop");
        if (qPop && !qPop.hidden && quickPopAllowBackdrop) {
          closeQuickPop();
          return;
        }
        const gPop = $("#guide");
        if (gPop && !gPop.hidden) {
          closeGuidePop();
          return;
        }
        if ($("#m").hidden) return;
        const statPop = $("#g-stat-pop");
        if (statPop && !statPop.hidden && statPop.style.display != "none") return;
        A.close();
      });
      window.addEventListener("online", () => {
        if (driveAccessToken && S.driveAutoSync !== false && dirty) scheduleDrivePush(1500);
      });
      // ---------- Pure Google Drive & Calendar only (offline-first IndexedDB + localStorage; no Firebase)
      if (driveLinked && driveEmail) {
        driveMsg = `Signed in as ${driveEmail} · Tap Sync All Now when ready to refresh Drive & Calendar.`;
      }
      // ---------- optional background image for the room and the page (dimmed; default if missing)
      (function () {
        const candidates = [
          "asset/bg.jpg",
          "assets/bg.png",
          "assets/background.jpg",
        ];
        const apply = (src) => {
          const imageUrl = new URL(src, document.baseURI).href;
          document.body.style.setProperty("--bg", 'url("' + imageUrl + '")');
          const room = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "image",
          );
          room.setAttribute("x", "0");
          room.setAttribute("y", "0");
          room.setAttribute("width", "400");
          room.setAttribute("height", "600");
          room.setAttribute("preserveAspectRatio", "xMidYMid slice");
          room.setAttribute("pointer-events", "none");
          room.setAttribute("href", imageUrl);
          const floor = [...sv.querySelectorAll("rect")].find(
            (r) => r.getAttribute("y") == "350",
          );
          if (floor) floor.after(room);
          else sv.prepend(room);
        };
        const tryNext = (i) => {
          if (i >= candidates.length) return;
          const im = new Image();
          im.onload = () => apply(candidates[i]);
          im.onerror = () => tryNext(i + 1);
          im.src = candidates[i];
        };
        tryNext(0);
      })();
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .register("sw.js", { updateViaCache: "none" })
          .then((reg) => reg.update && reg.update().catch(() => {}))
          .catch(() => {});
      }
