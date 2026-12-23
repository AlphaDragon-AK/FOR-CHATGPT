// =========================================================
// FIREBASE ONLINE AUTH, GLOBAL LEADERBOARD & CREATOR DEV VAULT
// =========================================================
const firebaseConfig = {
  apiKey: "AIzaSyBTGxnvR3aL-2q1cEvBHlNdp0m2w4aG6wQ",
  authDomain: "ak-al-maths-quiz.firebaseapp.com",
  projectId: "ak-al-maths-quiz",
  storageBucket: "ak-al-maths-quiz.firebasestorage.app",
  messagingSenderId: "769609681438",
  appId: "1:769609681438:web:a65a357d5e6847b9af3c0f",
  measurementId: "G-6XX0BWKNC2",
};

firebase.initializeApp(firebaseConfig);
const fbAuth = firebase.auth();
fbAuth
  .setPersistence(firebase.auth.Auth.Persistence.LOCAL)
  .catch(() => fbAuth.setPersistence(firebase.auth.Auth.Persistence.SESSION));

const fbDb = firebase.firestore();

let currentCloudUser = null;
let cloudSyncReady = false;
let cachedLeaderboard = [];
let cachedActiveCodes = [];
let lastClaimedGlobalGiftId = localStorage.getItem("AK_LAST_GLOBAL_GIFT") || "";

function _decodeSecretToken(enc) {
  try {
    return atob(enc)
      .split("")
      .map((c) => String.fromCharCode(c.charCodeAt(0) ^ 7))
      .join("");
  } catch (e) {
    return "";
  }
}
const _ENC_DEV_KEY = "RkxDQlEwMA==";
const _MASTER_EMAIL_B64 = "YWtpbmRhYXBzYXJhQGdtYWlsLmNvbQ==";

function isDevUnlocked() {
  return localStorage.getItem("AK_CREATOR_DEV_MODE") === "1";
}

function updateDevNavVisibility() {
  const devBtn = document.getElementById("hubDevTabBtn");
  if (devBtn) devBtn.style.display = isDevUnlocked() ? "flex" : "none";
}

let _loginInProgress = false;

window.signInWithGoogle = async function () {
  // Already authenticated? Do not open Google login again.
  if (fbAuth.currentUser || currentCloudUser) {
    currentCloudUser = fbAuth.currentUser || currentCloudUser;
    updateAuthButtonsUI();
    return;
  }

  if (_loginInProgress) return;

  _loginInProgress = true;

  try {
    const provider = new firebase.auth.GoogleAuthProvider();

    await fbAuth.signInWithPopup(provider);

    localStorage.removeItem("AK_EXPLICIT_LOGOUT");

    updateAuthButtonsUI();
  } catch (err) {
    if (err.code === "auth/popup-blocked") {
      await fbAuth.signInWithRedirect(new firebase.auth.GoogleAuthProvider());
    } else if (
      err.code !== "auth/cancelled-popup-request" &&
      err.code !== "auth/popup-closed-by-user"
    ) {
      alert("Google Sign-In Error: " + err.message);
    }
  } finally {
    _loginInProgress = false;
  }
};

window.signOutGoogle = function () {
  let modal = document.getElementById("customAuthActionModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "customAuthActionModal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.86);backdrop-filter:blur(6px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="max-width:400px;width:100%;background:#0f172a;border:1.5px solid #38bdf8;border-radius:16px;padding:24px;text-align:center;box-shadow:0 0 35px rgba(56,189,248,0.35);">
      <div style="font-size:2.4rem;margin-bottom:8px;">🚪🔐</div>
      <h3 style="color:#38bdf8;margin:0 0 8px;">Log Out of Account?</h3>
      <p style="color:#cbd5e1;font-size:0.9rem;line-height:1.5;margin-bottom:18px;">
        Don't worry — all your XP, Medals, Rank &amp; Cosmetics are safely saved in the cloud!
      </p>
      <div style="display:flex;gap:10px;justify-content:center;">
        <button type="button" class="secondary-btn" style="flex:1;" onclick="document.getElementById('customAuthActionModal').remove()">Cancel</button>
        <button type="button" class="primary-btn" style="flex:1;" onclick="executeConfirmedSignOut()">Yes, Log Out</button>
      </div>
    </div>
  `;
};

window.executeConfirmedSignOut = async function (skipSave = false) {
  const modal = document.getElementById("customAuthActionModal");
  const uidToClear = currentCloudUser?.uid || "guest";

  if (!skipSave) {
    if (!currentCloudUser || !cloudSyncReady) {
      alert("❌ Your cloud profile is not ready. Please try again.");
      return;
    }

    const logoutBtn = modal?.querySelector(".primary-btn");

    if (logoutBtn) {
      logoutBtn.disabled = true;
      logoutBtn.textContent = "Saving Progress...";
    }

    try {
      const saved = await syncProfileToCloud();

      if (!saved) {
        throw new Error("Cloud save could not be verified.");
      }
    } catch (error) {
      if (logoutBtn) {
        logoutBtn.disabled = false;
        logoutBtn.textContent = "Yes, Log Out";
      }

      alert(
        "❌ Logout cancelled!\n\n" +
          "Your progress could not be safely saved.\n" +
          "Please check your internet connection and try again.",
      );

      console.error("Safe logout failed:", error);
      return;
    }
  }

  try {
    if (modal) modal.remove();

    localStorage.setItem("AK_EXPLICIT_LOGOUT", "1");

    cloudSyncReady = false;

    await fbAuth.signOut();

    localStorage.removeItem(PROFILE_STORAGE_KEY);
    localStorage.removeItem("AK_GIFT_INBOX_" + uidToClear);
    localStorage.removeItem("AK_LAST_GLOBAL_GIFT");
    localStorage.removeItem("AK_CREATOR_DEV_MODE");

    playerProfile = structuredClone(DEFAULT_PROFILE);

    updateDevNavVisibility();

    if (typeof renderAllHUDs === "function") {
      renderAllHUDs();
    }

    location.reload();
  } catch (error) {
    localStorage.removeItem("AK_EXPLICIT_LOGOUT");

    console.error("Logout error:", error);

    alert("❌ Logout failed: " + error.message);
  }
};

window.deleteMyQuizAccount = function () {
  if (!currentCloudUser) return;
  let modal = document.getElementById("customAuthActionModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "customAuthActionModal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.88);backdrop-filter:blur(6px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="max-width:420px;width:100%;background:#0f172a;border:2px solid #ef4444;border-radius:16px;padding:24px;text-align:center;box-shadow:0 0 40px rgba(239,68,68,0.4);">
      <div style="font-size:2.4rem;margin-bottom:8px;">⚠️🗑️</div>
      <h3 style="color:#f87171;margin:0 0 8px;">Delete Account Permanently?</h3>
      <p style="color:#cbd5e1;font-size:0.88rem;line-height:1.5;margin-bottom:12px;">
        This will permanently erase your <strong>Player Name, XP, Medals, Titles &amp; Leaderboard Rank</strong>. Type <strong>DELETE</strong> below to confirm:
      </p>
      <input type="text" id="confirmDeleteAccountInput" placeholder="Type DELETE here..." style="width:100%;background:#1e293b;color:#f87171;border:1px solid #ef4444;border-radius:8px;padding:10px;text-align:center;font-weight:800;letter-spacing:1.5px;margin-bottom:14px;" />
      <p id="confirmDeleteErrorMsg" style="color:#fbbf24;font-size:0.8rem;margin:0 0 10px;"></p>
      <div style="display:flex;gap:10px;justify-content:center;">
        <button type="button" class="secondary-btn" style="flex:1;" onclick="document.getElementById('customAuthActionModal').remove()">Cancel</button>
        <button type="button" class="primary-btn" style="flex:1;background:#ef4444 !important;color:#fff !important;" onclick="executeConfirmedAccountDelete()">Delete Forever</button>
      </div>
    </div>
  `;
};

window.executeConfirmedAccountDelete = async function () {
  const val = document
    .getElementById("confirmDeleteAccountInput")
    ?.value.trim();

  const errEl = document.getElementById("confirmDeleteErrorMsg");

  if (val !== "DELETE") {
    if (errEl) {
      errEl.textContent =
        "❌ Please type DELETE in capital letters to confirm.";
    }
    return;
  }

  try {
    if (!currentCloudUser) {
      throw new Error("No signed-in account found.");
    }

    const uid = currentCloudUser.uid;

    cloudSyncReady = false;

    await fbDb.collection("players").doc(uid).delete();

    // IMPORTANT: Skip cloud saving because the account data was deleted.
    await executeConfirmedSignOut(true);
  } catch (error) {
    console.error("Account deletion failed:", error);

    if (errEl) {
      errEl.textContent = "❌ Error: " + error.message;
    }
  }
};

window.syncProfileToCloud = async function () {
  if (!cloudSyncReady) {
    console.warn("Cloud sync blocked until profile restore is complete.");
    return false;
  }

  if (!currentCloudUser || typeof playerProfile === "undefined") {
    return false;
  }

  if (
    playerProfile.name === "Guest Player" &&
    (playerProfile.xp || 0) === 0 &&
    (playerProfile.totalFaced || 0) === 0 &&
    !playerProfile._firstLoginGranted
  ) {
    return false;
  }

  try {
    const user = currentCloudUser;
    const profileJson = JSON.stringify(playerProfile);

    const totalAcc =
      playerProfile.totalFaced > 0
        ? Math.round(
            (playerProfile.totalCorrect / playerProfile.totalFaced) * 100,
          )
        : 0;

    const rankObj =
      typeof getCurrentRankInfo === "function"
        ? getCurrentRankInfo().current
        : { name: "Rookie I", league: "Rookie", div: 1 };

    await fbDb
      .collection("players")
      .doc(user.uid)
      .set(
        {
          uid: user.uid,
          email: user.email || "",
          photoURL: user.photoURL || "",
          name: playerProfile.name || user.displayName || "Player",

          xp: playerProfile.xp || 0,

          rankName: rankObj.name,
          league: rankObj.league,
          div: rankObj.div,

          equippedTitle: playerProfile.equippedTitle || "Math Initiate",
          equippedEmblem: playerProfile.equippedEmblem || "emb_default",
          equippedAura: playerProfile.equippedAura || "aura_none",
          equippedEffect: playerProfile.equippedEffect || "fx_none",

          totalFaced: playerProfile.totalFaced || 0,
          totalCorrect: playerProfile.totalCorrect || 0,
          accuracy: totalAcc,

          totalWaves: playerProfile.totalWaves || 0,
          streakDays: playerProfile.streakDays || 0,

          longestStreak: Math.max(
            playerProfile.streakDays || 0,
            playerProfile.longestStreak || 0,
          ),

          waveMedals: playerProfile.waveMedals || 0,
          rankMedals: playerProfile.rankMedals || 0,

          unlockedTitlesCount: (playerProfile.unlockedTitles || []).length,

          unlockedAchievementsCount: (playerProfile.unlockedAchievements || [])
            .length,

          isDeveloper: isDevUnlocked(),

          fullSaveJson: profileJson,

          savedSelectedTopics:
            typeof config !== "undefined" ? config.selectedTopics : [],

          schemaVersion: playerProfile.schemaVersion || "",

          lastActive: firebase.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true },
      );

    // Firestore write completed successfully.
    return true;
  } catch (error) {
    console.warn("Cloud sync failed:", error);

    const box = document.getElementById("lobbyCloudAuthBox");

    if (box && !box.dataset.warned) {
      box.dataset.warned = "1";

      box.insertAdjacentHTML(
        "beforeend",
        `<span style="color:#f87171;font-size:0.72rem;display:block;">
          ⚠️ Cloud Save Failed
        </span>`,
      );
    }

    return false;
  }
};

let _nullAuthGraceTimer = null;

fbAuth.onAuthStateChanged(async (user) => {
  // 1. If user is temporarily null (tab wake / slow IndexedDB), wait 2.5s before treating as logged out
  if (!user) {
    if (fbAuth.currentUser) {
      currentCloudUser = fbAuth.currentUser;
      updateAuthButtonsUI();
      return;
    }
    const explicitOut = localStorage.getItem("AK_EXPLICIT_LOGOUT") === "1";
    if (!explicitOut && !_nullAuthGraceTimer) {
      _nullAuthGraceTimer = setTimeout(() => {
        _nullAuthGraceTimer = null;
        if (!fbAuth.currentUser) {
          cloudSyncReady = false;
          currentCloudUser = null;
          updateAuthButtonsUI();
          if (typeof renderTopicCheckboxes === "function")
            renderTopicCheckboxes();
          if (typeof renderAllHUDs === "function") renderAllHUDs();
        }
      }, 2500);
      return;
    }
    if (!explicitOut) return;
  } else {
    clearTimeout(_nullAuthGraceTimer);
    _nullAuthGraceTimer = null;
    localStorage.removeItem("AK_EXPLICIT_LOGOUT");
  }

  cloudSyncReady = false;
  currentCloudUser = user;
  updateAuthButtonsUI();

  if (user && !window._fbTokenKeepAlive) {
    window._fbTokenKeepAlive = setInterval(
      () => {
        if (fbAuth.currentUser && navigator.onLine) {
          fbAuth.currentUser.getIdToken(false).catch(() => {});
        }
      },
      25 * 60 * 1000,
    );
  }

  if (typeof renderTopicCheckboxes === "function") renderTopicCheckboxes();
  if (typeof applyGameMode === "function") applyGameMode(config.gameMode);
  updateDevNavVisibility();

  if (user) {
    cloudSyncReady = false;
    try {
      const docSnap = await fbDb.collection("players").doc(user.uid).get();

      if (docSnap.exists) {
        const cData = docSnap.data();

        // 1. Banned Check
        if (cData.isBanned && !isDevUnlocked()) {
          document.body.innerHTML = `
            <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#090d16;color:#f8fafc;padding:24px;text-align:center;">
              <div style="max-width:440px;background:#0f172a;border:2px solid #ef4444;border-radius:18px;padding:28px;">
                <h2 style="color:#f87171;">🚫 Account Suspended</h2>
                <p style="color:#cbd5e1;">${cData.banReason || "Suspended by Creator."}</p>
                <button type="button" class="secondary-btn" onclick="signOutGoogle()">Sign Out</button>
              </div>
            </div>`;
          return;
        }

        // 2. Restore Cloud Save -> Unlock Gate
        if (cData.fullSaveJson) {
          const cloudProf = JSON.parse(cData.fullSaveJson);
          playerProfile = {
            ...structuredClone(DEFAULT_PROFILE),
            ...cloudProf,
            _firstLoginGranted: true,
          };
          if (cData.forcedName) playerProfile.name = cData.forcedName;
          localStorage.setItem(
            PROFILE_STORAGE_KEY,
            JSON.stringify(playerProfile),
          );
          if (typeof renderAllHUDs === "function") renderAllHUDs();
          if (typeof renderHubTab === "function") renderHubTab("profile");
          cloudSyncReady = true;
        }
        if (
          Array.isArray(cData.savedSelectedTopics) &&
          typeof config !== "undefined"
        ) {
          config.selectedTopics = cData.savedSelectedTopics.filter((t) =>
            ALL_TOPICS.includes(t),
          );
          if (typeof saveConfig === "function") saveConfig();
          if (typeof renderTopicCheckboxes === "function")
            renderTopicCheckboxes();
        }
      } else {
        // 3. Brand-New Account -> Grant Starter Bonus -> Unlock Gate
        playerProfile._firstLoginGranted = true;
        playerProfile.waveMedals += 5;
        grantNewTitle("Rookie I");
        playerProfile.equippedTitle = "Rookie I";
        cloudSyncReady = true;
        saveProfile();
      }
    } catch (e) {
      console.warn("Temporary network glitch during profile check:", e.message);
      currentCloudUser = user;
      updateAuthButtonsUI();
      setTimeout(() => {
        if (fbAuth.currentUser) {
          fbAuth.currentUser.getIdToken(true).catch(() => {});
        }
      }, 5000);
    }

    if (cloudSyncReady) await syncProfileToCloud();
    listenForCreatorGifts(user.uid);
  }
});

function updateAuthButtonsUI() {
  const lobbyAuthBox = document.getElementById("lobbyCloudAuthBox");
  if (!lobbyAuthBox) return;

  // Firebase is the source of truth.
  const activeUser = fbAuth.currentUser;

  if (activeUser) {
    currentCloudUser = activeUser;

    const displayName = activeUser.displayName?.split(" ")[0] || "Online";

    lobbyAuthBox.innerHTML = `
      <span style="font-size:0.78rem;color:#34d399;font-weight:700;">
        🟢 ${displayName}
      </span>
    `;
  } else {
    currentCloudUser = null;

    lobbyAuthBox.innerHTML = `
      <button
        type="button"
        class="primary-btn"
        style="padding:5px 12px;font-size:0.78rem;"
        onclick="signInWithGoogle()"
      >
        🔐 Google Login
      </button>
    `;
  }
}

// =========================================================
// 2. LIVE INCOMING CREATOR GIFT LISTENER (DIRECT & GLOBAL)
// =========================================================
function listenForCreatorGifts(uid) {
  fbDb
    .collection("players")
    .doc(uid)
    .onSnapshot((doc) => {
      const data = doc.data();
      if (!data) return;
      if (data.isBanned && !isDevUnlocked()) {
        location.reload();
        return;
      }
      if (data.forcedName && data.forcedName !== playerProfile.name) {
        playerProfile.name = data.forcedName;
        saveProfile();
      }
      if (data.pendingGift && data.pendingGift.code) {
        const g = data.pendingGift;
        saveReceivedGiftToInbox(g.code, g.note, g.expiresAt);
        showCreatorGiftPopup(
          g.code,
          g.note || "Exclusive Direct Reward from the Creator!",
        );
        fbDb
          .collection("players")
          .doc(uid)
          .update({ pendingGift: firebase.firestore.FieldValue.delete() });
      }
      if (data.isApprovedDev && !isDevUnlocked()) {
        localStorage.setItem("AK_CREATOR_DEV_MODE", "1");
        updateDevNavVisibility();
        alert("👑 Master Creator approved your Co-Developer Access!");
      } else if (data.isApprovedDev === false && isDevUnlocked()) {
        const curEmail = (currentCloudUser?.email || "").toLowerCase();
        const masterEmail = atob(_MASTER_EMAIL_B64).toLowerCase();
        if (curEmail !== masterEmail) {
          localStorage.removeItem("AK_CREATOR_DEV_MODE");
          updateDevNavVisibility();
        }
      }
    });

  fbDb
    .collection("globalGifts")
    .doc("latest")
    .onSnapshot((doc) => {
      const g = doc.data();
      if (
        !isDevUnlocked() &&
        g &&
        g.id &&
        g.id !== lastClaimedGlobalGiftId &&
        g.code
      ) {
        lastClaimedGlobalGiftId = g.id;
        localStorage.setItem("AK_LAST_GLOBAL_GIFT", g.id);
        saveReceivedGiftToInbox(g.code, g.note, g.expiresAt);
        showCreatorGiftPopup(
          g.code,
          g.note || "Global Creator Drop for All Global Players!",
        );
      }
    });

  if (isDevUnlocked()) {
    fbDb
      .collection("devRequests")
      .where("status", "==", "pending")
      .onSnapshot(
        (snap) => {
          window._pendingDevRequests = [];
          snap.forEach((d) => window._pendingDevRequests.push(d.data()));
          const devBtn = document.getElementById("hubDevTabBtn");
          if (devBtn) {
            let dot = devBtn.querySelector(".new-red-dot");
            if (window._pendingDevRequests.length > 0 && !dot) {
              devBtn.insertAdjacentHTML(
                "beforeend",
                `<span class="new-red-dot" style="position:static;margin-left:auto;"></span>`,
              );
            } else if (window._pendingDevRequests.length === 0 && dot) {
              dot.remove();
            }
          }
        },
        (err) => {
          console.warn("devRequests listener skipped:", err.code);
        },
      );
  }
}

function showCreatorGiftPopup(code, note) {
  let pop = document.getElementById("creatorGiftToastModal");
  if (!pop) {
    pop = document.createElement("div");
    pop.id = "creatorGiftToastModal";
    pop.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.86);z-index:99998;display:flex;align-items:center;justify-content:center;padding:20px;";
    document.body.appendChild(pop);
  }
  pop.innerHTML = `
    <div style="max-width:420px;width:100%;background:#0f172a;border:2px solid #f472b6;border-radius:16px;padding:24px;text-align:center;box-shadow:0 0 40px rgba(244,114,182,0.45);">
      <div style="font-size:2.6rem;margin-bottom:6px;">🎁👑</div>
      <h3 style="color:#f472b6;margin:0 0 8px;">Creator Gift Arrived!</h3>
      <p style="color:#cbd5e1;font-size:0.9rem;margin-bottom:12px;">${note}</p>
      <div style="background:#1e293b;border:1px dashed #fde047;border-radius:10px;padding:10px;font-family:monospace;font-size:1.3rem;font-weight:900;color:#fde047;letter-spacing:2px;margin-bottom:14px;">
        ${code}
      </div>
            <button type="button" class="primary-btn" onclick="document.getElementById('creatorGiftToastModal').remove(); document.getElementById('lobbyScreen').hidden=true; document.getElementById('mainAppContainer').hidden=true; document.getElementById('profileHubScreen').hidden=false; if(typeof renderHubTab==='function') renderHubTab('gifts');">Awesome! Claim in Vault 🚀</button>
    </div>
  `;
}
// =========================================================
// 3. GLOBAL LEADERBOARD RENDERER (TOP 50 PLAYERS)
// =========================================================
window.renderLeaderboardTab = async function (panel) {
  panel.innerHTML = `<h3 style="color:#38bdf8;margin-bottom:12px;">🌍 Global Leaderboard</h3><p class="subtitle">Loading live rankings from cloud...</p>`;
  try {
    const qRef = fbDb.collection("players").orderBy("xp", "desc");
    const snap = isDevUnlocked()
      ? await qRef.get()
      : await qRef.limit(50).get();

    cachedLeaderboard = [];
    snap.forEach((doc) => cachedLeaderboard.push(doc.data()));
    const visiblePlayers = cachedLeaderboard.filter(
      (p) =>
        !p.isDeveloper &&
        !p.isDev &&
        !p.isApprovedDev &&
        (p.email || "").toLowerCase() !== atob(_MASTER_EMAIL_B64).toLowerCase(),
    );

    const loginBanner = !currentCloudUser
      ? `<div style="background:rgba(56,189,248,0.12);border:1px solid #38bdf8;border-radius:10px;padding:10px 14px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
           <span style="font-size:0.86rem;color:#e2e8f0;">Sign in with Google to appear on the Global Leaderboard!</span>
           <button type="button" class="primary-btn" style="padding:6px 14px;font-size:0.82rem;" onclick="signInWithGoogle()">🔐 Sign in with Google</button>
         </div>`
      : "";

    const rowsHtml =
      visiblePlayers.length === 0
        ? `<p class="subtitle">No players synced yet. Be the first to log in and claim #1!</p>`
        : visiblePlayers
            .map((p, idx) => {
              const medal =
                idx === 0
                  ? "🥇"
                  : idx === 1
                    ? "🥈"
                    : idx === 2
                      ? "🥉"
                      : `#${idx + 1}`;
              const tMeta =
                typeof getTitleMeta === "function"
                  ? getTitleMeta(p.equippedTitle)
                  : { cls: "" };
              const embSvg =
                typeof getCustomEmblemSVG === "function"
                  ? getCustomEmblemSVG(
                      p.equippedEmblem || "emb_default",
                      (p.league || "rookie").toLowerCase(),
                      p.div || 1,
                      32,
                    )
                  : "";

              const clickAttr = isDevUnlocked()
                ? `style="cursor:pointer;" title="Click to Inspect & Moderate Player" onclick="inspectCloudPlayer('${p.uid}')"`
                : "";

              return `
                <div class="ach-card" ${clickAttr}>
                  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                    <strong style="min-width:32px;color:#fbbf24;font-size:1rem;">${medal}</strong>
                    <div>${embSvg}</div>
                    <div>
                      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <strong style="color:#f8fafc;">${p.name}</strong>
                        <span class="player-title-pill ${tMeta.cls}" style="font-size:0.68rem;padding:2px 8px;">${p.equippedTitle}</span>
                      </div>
                      <div class="subtitle" style="font-size:0.78rem;">${p.rankName} • Acc: ${p.accuracy || 0}% • 🔥 ${p.streakDays || 0}d</div>
                    </div>
                  </div>
                  <span class="badge-pill" style="font-weight:900;">${p.xp || 0} XP</span>
                </div>
              `;
            })
            .join("");

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h3 style="color:#38bdf8;margin:0;">🌍 Global Leaderboard (${isDevUnlocked() ? `All ${visiblePlayers.length} Players` : "Top 50"})</h3>

        <button type="button" class="secondary-btn" style="padding:5px 12px;font-size:0.8rem;" onclick="renderHubTab('leaderboard')">🔄 Refresh</button>
      </div>
      ${loginBanner}
      <div class="ach-scroll-list">${rowsHtml}</div>
    `;
  } catch (e) {
    panel.innerHTML = `<h3 style="color:#f87171;">⚠️ Leaderboard Error</h3><p class="subtitle">${e.message}</p>`;
  }
};

// =========================================================
// 4A. PLAYER INSPECTOR & MODERATION (RENAME / WIPE / BAN)
// =========================================================
window.inspectCloudPlayer = function (uid) {
  const p = cachedLeaderboard.find((x) => x.uid === uid);
  if (!p) return;
  let modal = document.getElementById("devInspectorModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "devInspectorModal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.88);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div style="max-width:480px;width:100%;background:#0f172a;border:2px solid #38bdf8;border-radius:16px;padding:22px;">
      <h3 style="color:#38bdf8;margin:0 0 10px;">🕵️ Creator Player Inspector &amp; Moderation</h3>
      <p style="color:#cbd5e1;font-size:0.86rem;margin-bottom:12px;">
        <strong>${p.name}</strong> (${p.email || "No Email"})
        ${p.isBanned ? '<span style="color:#ef4444;font-weight:800;"> [BANNED]</span>' : ""}
      </p>
      <ul style="list-style-type:circle;padding-left:20px;color:#e2e8f0;font-size:0.88rem;line-height:1.8;">
        <li>Rank &amp; XP: <strong>${p.rankName} (${p.xp} XP)</strong></li>
        <li>Questions Faced / Solved: <strong>${p.totalFaced} / ${p.totalCorrect} (${p.accuracy}%)</strong></li>
        <li>Waves &amp; Streak: <strong>${p.totalWaves} Waves • 🔥 ${p.streakDays}d (Best: ${p.longestStreak}d)</strong></li>
        <li>Medals: <strong>🏅 ${p.waveMedals} Wave / 🎖️ ${p.rankMedals} Rank</strong></li>
        <li>Anti-Cheat Sig: <code style="color:#34d399;font-size:0.75rem;">${p.schemaVersion || "N/A"}</code></li>
      </ul>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;">
        <button type="button" class="mini-btn" onclick="devForceRenamePlayer('${p.uid}','${p.name.replace(/'/g, "")}')">✏️ Force Rename</button>
        <button type="button" class="mini-btn" style="border-color:#f59e0b;color:#fbbf24;" onclick="devWipePlayerData('${p.uid}','${p.name.replace(/'/g, "")}')">🧹 Wipe Progress</button>
        <button type="button" class="mini-btn" style="border-color:#ef4444;color:#f87171;" onclick="devToggleBanPlayer('${p.uid}','${p.name.replace(/'/g, "")}',${!!p.isBanned})">
          ${p.isBanned ? "✅ Unban Player" : "🚫 Ban / Block"}
        </button>
      </div>
      <div style="text-align:right;margin-top:14px;">
        <button type="button" class="primary-btn" onclick="document.getElementById('devInspectorModal').remove()">Close</button>
      </div>
    </div>
  `;
};

window.devForceRenamePlayer = async function (uid, oldName) {
  const newName = prompt(
    `Enter new clean name for "${oldName}" (Max 20 chars):`,
    "Challenger",
  );
  if (!newName || !newName.trim()) return;
  const clean = newName.trim().slice(0, 20);
  await fbDb
    .collection("players")
    .doc(uid)
    .update({ name: clean, forcedName: clean });
  alert(`✅ Renamed to "${clean}"!`);
  document.getElementById("devInspectorModal")?.remove();
  renderHubTab("leaderboard");
};

window.devWipePlayerData = async function (uid, name) {
  if (
    !confirm(`⚠️ Reset ALL XP, Medals, Titles & Cloud Data for "${name}" to 0?`)
  )
    return;
  await fbDb.collection("players").doc(uid).update({
    xp: 0,
    rankName: "Rookie I",
    league: "rookie",
    div: 1,
    equippedTitle: "Math Initiate",
    totalFaced: 0,
    totalCorrect: 0,
    accuracy: 0,
    totalWaves: 0,
    streakDays: 0,
    waveMedals: 5,
    rankMedals: 25,
    fullSaveJson: firebase.firestore.FieldValue.delete(),
    forceWipeAt: Date.now(),
  });
  alert(`🧹 Wiped all cloud progress for "${name}"!`);
  document.getElementById("devInspectorModal")?.remove();
  renderHubTab("leaderboard");
};

window.devToggleBanPlayer = async function (uid, name, currentlyBanned) {
  if (currentlyBanned) {
    await fbDb
      .collection("players")
      .doc(uid)
      .update({ isBanned: false, banReason: "" });
    alert(`✅ Unbanned "${name}"!`);
  } else {
    const reason = prompt(
      `Ban reason for "${name}":`,
      "Inappropriate name / violation of game rules.",
    );
    if (reason === null) return;
    await fbDb
      .collection("players")
      .doc(uid)
      .update({ isBanned: true, banReason: reason });
    alert(`🚫 "${name}" has been banned and hidden from the Leaderboard!`);
  }
  document.getElementById("devInspectorModal")?.remove();
  renderHubTab("leaderboard");
};

// =========================================================
// 4B. CUSTOM GIFT DESIGNER (WITH BG, THEME, FONT & EXPIRY)
// =========================================================
window.renderDeveloperTab = async function (panel) {
  const playerOpts = cachedLeaderboard
    .map(
      (p) =>
        `<option value="${p.uid}">${p.name} (${p.xp} XP)${p.isBanned ? " [BANNED]" : ""}</option>`,
    )
    .join("");

  const bgOpts = (
    typeof SHOP_ITEMS !== "undefined" ? SHOP_ITEMS.backgrounds : []
  )
    .filter((b) => b.id !== "bg_void")
    .map((b) => `<option value="${b.id}">${b.name}</option>`)
    .join("");

  const themeOpts = (typeof SHOP_ITEMS !== "undefined" ? SHOP_ITEMS.themes : [])
    .filter((t) => t.id !== "theme_emerald")
    .map((t) => `<option value="${t.id}">${t.name}</option>`)
    .join("");

  const fontOpts = (typeof SHOP_ITEMS !== "undefined" ? SHOP_ITEMS.fonts : [])
    .filter((f) => f.id !== "default")
    .map((f) => `<option value="${f.id}">${f.name}</option>`)
    .join("");

  const pendingReqs = window._pendingDevRequests || [];
  const reqQueueHtml =
    pendingReqs.length > 0
      ? `<div class="progress-dl-card" style="margin-bottom:16px;border-color:#fbbf24;">
         <h4 style="color:#fbbf24;margin:0 0 10px;">🔔 Pending Co-Developer Requests (${pendingReqs.length})</h4>
         ${pendingReqs
           .map(
             (r) => `
           <div class="ach-card" style="padding:8px 12px;">
             <div>
               <strong style="color:#f8fafc;">${r.name}</strong>
               <div class="subtitle" style="font-size:0.78rem;">${r.email}</div>
             </div>
             <div style="display:flex;gap:6px;">
               <button type="button" class="primary-btn" style="padding:4px 10px;font-size:0.78rem;" onclick="approveCoDev('${r.uid}')">✅ Approve</button>
               <button type="button" class="mini-btn" style="border-color:#ef4444;color:#f87171;" onclick="rejectCoDev('${r.uid}')">❌ Reject</button>
             </div>
           </div>`,
           )
           .join("")}
       </div>`
      : "";

  panel.innerHTML = `
    <h3 style="color:#f472b6;margin-bottom:12px;">🛠️ Creator Live-Ops Console</h3>
    ${reqQueueHtml}    <div class="progress-dl-card" style="margin-bottom:16px;">
      <h4 style="color:#fbbf24;">🎁 Create &amp; Broadcast Custom Gift Code</h4>
      <div style="display:flex;flex-direction:column;gap:10px;">
        <select id="devGiftTarget" style="background:#0f172a;color:#f8fafc;border:1px solid #475569;border-radius:8px;padding:9px;">
          <option value="ALL">🌍 All Online Players (Global Drop)</option>
          ${playerOpts}
        </select>
        <div style="display:grid;grid-template-columns:2fr 1fr;gap:8px;">
          <input type="text" id="devGiftCodeText" placeholder="Gift Code (e.g. FASTRUNNER)" style="background:#0f172a;color:#fde047;border:1px solid #475569;border-radius:8px;padding:9px;font-family:monospace;text-transform:uppercase;" />
          <input type="number" id="devGiftMins" value="60" min="1" title="Expiry in Minutes" placeholder="Mins (60)" style="background:#0f172a;color:#38bdf8;border:1px solid #475569;border-radius:8px;padding:9px;" />
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <div>
            <label style="font-size:0.75rem;color:#94a3b8;">⚡ XP Reward</label>
            <input type="number" id="devGiftXp" value="0" min="0" style="width:100%;background:#0f172a;color:#34d399;border:1px solid #475569;border-radius:8px;padding:8px;" />
          </div>
          <div>
            <label style="font-size:0.75rem;color:#94a3b8;">🏅 Wave Medals</label>
            <input type="number" id="devGiftWave" value="0" min="0" style="width:100%;background:#0f172a;color:#38bdf8;border:1px solid #475569;border-radius:8px;padding:8px;" />
          </div>
          <div>
            <label style="font-size:0.75rem;color:#94a3b8;">🎖️ Rank Medals</label>
            <input type="number" id="devGiftRank" value="0" min="0" style="width:100%;background:#0f172a;color:#fbbf24;border:1px solid #475569;border-radius:8px;padding:8px;" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <select id="devGiftBg" style="background:#0f172a;color:#cbd5e1;border:1px solid #475569;border-radius:8px;padding:8px;font-size:0.8rem;">
            <option value="">🌌 No Background</option>
            ${bgOpts}
          </select>
          <select id="devGiftTheme" style="background:#0f172a;color:#cbd5e1;border:1px solid #475569;border-radius:8px;padding:8px;font-size:0.8rem;">
            <option value="">🎨 No Theme</option>
            ${themeOpts}
          </select>
          <select id="devGiftFont" style="background:#0f172a;color:#cbd5e1;border:1px solid #475569;border-radius:8px;padding:8px;font-size:0.8rem;">
            <option value="">🔤 No Font</option>
            ${fontOpts}
          </select>
        </div>
        <input type="text" id="devGiftTitleText" placeholder="Custom Title to Unlock (Optional, e.g. Arena Pioneer)" style="background:#0f172a;color:#f472b6;border:1px solid #475569;border-radius:8px;padding:9px;" />
        <input type="text" id="devGiftNoteText" placeholder="Popup Message (e.g. Special Reward from Akinda!)" style="background:#0f172a;color:#f8fafc;border:1px solid #475569;border-radius:8px;padding:9px;" />
        <button type="button" class="primary-btn" onclick="sendLiveCreatorGift()">🚀 Create &amp; Send Gift Code</button>
        <p id="devGiftStatus" style="margin:0;font-size:0.85rem;font-weight:700;"></p>
      </div>
    </div>

    <div class="progress-dl-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h4 style="color:#38bdf8;margin:0;">📡 Active &amp; Recent Custom Gift Codes</h4>
        <button type="button" class="mini-btn" onclick="loadDevActiveCodes()">🔄 Refresh</button>
      </div>
      <div id="devActiveCodesList"><p class="subtitle" style="font-size:0.84rem;">Loading active codes...</p></div>
    </div>

        <div class="progress-dl-card" style="margin-top:16px;">
      <h4 style="color:#f87171;margin:0 0 10px;">🛡️ All Cloud Players &amp; Ban Manager</h4>
      <div id="adminPlayersList" style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;">
        <p class="subtitle" style="font-size:0.82rem;">Loading cloud players...</p>
      </div>
    </div>
  `;

  loadDevActiveCodes();
  loadAdminPlayersAndCodes();

  async function loadAdminPlayersAndCodes() {
    const playersList = document.getElementById("adminPlayersList");
    if (!playersList) return;

    const isMaster =
      (currentCloudUser?.email || "").toLowerCase() ===
      atob(_MASTER_EMAIL_B64).toLowerCase();

    try {
      const pSnap = await fbDb
        .collection("players")
        .orderBy("xp", "desc")
        .limit(100)
        .get();
      const allP = [];
      pSnap.forEach((d) => allP.push({ uid: d.id, ...d.data() }));
      cachedLeaderboard = allP;

      const others = allP.filter((p) => p.uid !== currentCloudUser?.uid);
      if (others.length === 0) {
        playersList.innerHTML = `<p class="subtitle">No other cloud players found yet.</p>`;
      } else {
        playersList.innerHTML = others
          .map((p) => {
            const isCoDev = !!p.isApprovedDev;
            const badge = p.isBanned
              ? `<span style="color:#f87171;font-weight:800;font-size:0.78rem;"> [🚫 BANNED]</span>`
              : isCoDev
                ? `<span style="color:#f472b6;font-weight:800;font-size:0.78rem;"> [👑 Co-Developer]</span>`
                : `<span style="color:#34d399;font-size:0.78rem;"> [Active]</span>`;
            const revokeBtn =
              isMaster && isCoDev
                ? `<button type="button" class="mini-btn" style="border-color:#fbbf24;color:#fbbf24;" onclick="rejectCoDev('${p.uid}')">🚫 Revoke Dev</button>`
                : "";
            const safeName = (p.name || "Challenger").replace(/'/g, "");
            return `
            <div class="ach-card" style="padding:8px 12px;">
              <div>
                <strong style="color:#f8fafc;">${p.name || "Challenger"}</strong>${badge}
                <div class="subtitle" style="font-size:0.75rem;">${p.email || "No Email"} • ${p.xp || 0} XP</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${revokeBtn}
                <button type="button" class="mini-btn" onclick="devForceRenamePlayer('${p.uid}','${safeName}')">✏️ Rename</button>
                <button type="button" class="mini-btn" style="border-color:#ef4444;color:#f87171;" onclick="devToggleBanPlayer('${p.uid}','${safeName}',${!!p.isBanned}).then(()=>loadAdminPlayersAndCodes())">${p.isBanned ? "✅ Unban" : "🚫 Ban"}</button>
              </div>
            </div>`;
          })
          .join("");
      }
    } catch (e) {
      playersList.innerHTML = `<p class="subtitle" style="color:#f87171;">⚠️ ${e.message}</p>`;
    }
  }
};

// =========================================================
// 4C. ACTIVE CUSTOM CODES MANAGER (EDIT / TIMER / CLAIMS / DELETE)
// =========================================================
window.loadDevActiveCodes = async function () {
  const host = document.getElementById("devActiveCodesList");
  if (!host) return;
  try {
    const snap = await fbDb
      .collection("customCodes")
      .orderBy("createdAtMs", "desc")
      .limit(30)
      .get();
    cachedActiveCodes = [];
    snap.forEach((d) => cachedActiveCodes.push(d.data()));

    if (cachedActiveCodes.length === 0) {
      host.innerHTML = `<p class="subtitle" style="font-size:0.84rem;">No custom gift codes created yet.</p>`;
      return;
    }

    host.innerHTML = `<div style="display:flex;flex-direction:column;gap:10px;">
      ${cachedActiveCodes
        .map((c) => {
          const remMs = (c.expiresAt || 0) - Date.now();
          const isExp = remMs <= 0;
          const minsLeft = Math.max(0, Math.ceil(remMs / 60000));
          const createdStr = c.createdAtMs
            ? new Date(c.createdAtMs).toLocaleString()
            : "N/A";
          const claimedList = Array.isArray(c.claimedBy) ? c.claimedBy : [];

          const rewardParts = [];
          if (c.xp > 0) rewardParts.push(`+${c.xp} XP`);
          if (c.waveMedals > 0) rewardParts.push(`+${c.waveMedals} 🏅`);
          if (c.rankMedals > 0) rewardParts.push(`+${c.rankMedals} 🎖️`);
          if (c.title) rewardParts.push(`Title: "${c.title}"`);
          if (c.bgId) rewardParts.push(`BG: ${c.bgId}`);
          if (c.themeId) rewardParts.push(`Theme: ${c.themeId}`);
          if (c.fontId) rewardParts.push(`Font: ${c.fontId}`);

          return `
            <div class="ach-card" style="flex-direction:column;align-items:stretch;gap:8px;opacity:${isExp ? "0.65" : "1"};">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                <div>
                  <strong style="font-family:monospace;font-size:1.08rem;color:#fde047;letter-spacing:1.5px;">${c.code}</strong>
                  <span style="font-size:0.75rem;margin-left:8px;color:${isExp ? "#f87171" : "#34d399"};font-weight:700;">
                    ${isExp ? "⌛ EXPIRED" : `⏳ ${minsLeft}m left`}
                  </span>
                </div>
                <span class="badge-pill" style="font-size:0.76rem;" title="${claimedList.join(", ") || "No claims yet"}">
                  👥 Claimed: ${claimedList.length}
                </span>
              </div>
              <div style="font-size:0.8rem;color:#cbd5e1;">🎁 ${rewardParts.join(" • ") || "Cosmetic Gift"}</div>
              <div style="font-size:0.74rem;color:#94a3b8;">🕒 Created: ${createdStr} ${claimedList.length > 0 ? `• By: ${claimedList.join(", ")}` : ""}</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
                <button type="button" class="mini-btn" onclick="devEditCustomCode('${c.code}')">✏️ Edit Code / Rewards</button>
                <button type="button" class="mini-btn" style="border-color:#38bdf8;color:#38bdf8;" onclick="devChangeCodeExpiry('${c.code}')">⏱️ Change Expiry</button>
                <button type="button" class="mini-btn" style="border-color:#ef4444;color:#f87171;" onclick="devDeleteCustomCode('${c.code}')">🗑️ Delete</button>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>`;
  } catch (e) {
    host.innerHTML = `<p style="color:#f87171;font-size:0.84rem;">Error loading codes: ${e.message}</p>`;
  }
};

window.devChangeCodeExpiry = async function (code) {
  const minsStr = prompt(
    `Enter new expiry duration in MINUTES from now for "${code}" (e.g. 30, 60, 1440):`,
    "60",
  );
  if (!minsStr) return;
  const mins = Math.max(1, parseInt(minsStr, 10) || 60);
  await fbDb
    .collection("customCodes")
    .doc(code)
    .update({ expiresAt: Date.now() + mins * 60 * 1000 });
  loadDevActiveCodes();
};

window.devDeleteCustomCode = async function (code) {
  if (!confirm(`🗑️ Permanently delete & revoke Gift Code "${code}"?`)) return;
  await fbDb.collection("customCodes").doc(code).delete();
  loadDevActiveCodes();
};

window.devEditCustomCode = async function (oldCode) {
  const c = cachedActiveCodes.find((x) => x.code === oldCode);
  if (!c) return;
  const newCodeRaw = prompt("Edit Gift Code Letters:", c.code);
  if (!newCodeRaw || !newCodeRaw.trim()) return;
  const newCode = newCodeRaw.trim().toUpperCase();

  const newXp = Math.max(
    0,
    parseInt(prompt("Edit XP Reward:", c.xp || 0), 10) || 0,
  );
  const newWave = Math.max(
    0,
    parseInt(prompt("Edit Wave Medals:", c.waveMedals || 0), 10) || 0,
  );
  const newRank = Math.max(
    0,
    parseInt(prompt("Edit Rank Medals:", c.rankMedals || 0), 10) || 0,
  );
  const newTitle =
    prompt(
      "Edit Custom Title (leave empty for none):",
      c.title || "",
    )?.trim() || "";

  const updatedObj = {
    ...c,
    code: newCode,
    xp: newXp,
    waveMedals: newWave,
    rankMedals: newRank,
    title: newTitle,
  };

  await fbDb.collection("customCodes").doc(newCode).set(updatedObj);
  if (newCode !== oldCode) {
    await fbDb.collection("customCodes").doc(oldCode).delete();
  }
  loadDevActiveCodes();
};

window.sendLiveCreatorGift = async function () {
  const target = document.getElementById("devGiftTarget")?.value || "ALL";
  const code = document
    .getElementById("devGiftCodeText")
    ?.value.trim()
    .toUpperCase();
  const mins = Math.max(
    1,
    parseInt(document.getElementById("devGiftMins")?.value, 10) || 60,
  );
  const xp = Math.max(
    0,
    parseInt(document.getElementById("devGiftXp")?.value, 10) || 0,
  );
  const waveMedals = Math.max(
    0,
    parseInt(document.getElementById("devGiftWave")?.value, 10) || 0,
  );
  const rankMedals = Math.max(
    0,
    parseInt(document.getElementById("devGiftRank")?.value, 10) || 0,
  );
  const bgId = document.getElementById("devGiftBg")?.value || "";
  const themeId = document.getElementById("devGiftTheme")?.value || "";
  const fontId = document.getElementById("devGiftFont")?.value || "";
  const title = document.getElementById("devGiftTitleText")?.value.trim() || "";
  const note =
    document.getElementById("devGiftNoteText")?.value.trim() ||
    "Exclusive Reward from the Creator!";
  const statusEl = document.getElementById("devGiftStatus");
  if (!code) return;

  try {
    const nowMs = Date.now();
    const expTime = nowMs + mins * 60 * 1000;

    await fbDb.collection("customCodes").doc(code).set({
      code,
      targetUid: target,
      xp,
      waveMedals,
      rankMedals,
      bgId,
      themeId,
      fontId,
      title,
      claimedBy: [],
      createdAtMs: nowMs,
      expiresAt: expTime,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    });

    if (target === "ALL") {
      await fbDb
        .collection("globalGifts")
        .doc("latest")
        .set({
          id: "GIFT_" + nowMs,
          code,
          note,
          expiresAt: expTime,
          sentAt: firebase.firestore.FieldValue.serverTimestamp(),
        });
    } else {
      await fbDb
        .collection("players")
        .doc(target)
        .update({
          pendingGift: { code, note, expiresAt: expTime, sentAt: nowMs },
        });
    }

    if (statusEl) {
      statusEl.style.color = "#34d399";
      statusEl.textContent = `✅ Gift Code "${code}" created & sent (${mins}m timer)!`;
    }
    loadDevActiveCodes();
  } catch (e) {
    if (statusEl) {
      statusEl.style.color = "#f87171";
      statusEl.textContent = "❌ Error: " + e.message;
    }
  }
};

// =========================================================
// 5. CLOUD GIFT REDEMPTION (WITH BG/THEME/FONT UNLOCK & CLAIM COUNTER)
// =========================================================
window.tryRedeemCloudGiftCode = async function (code, msgEl) {
  try {
    const snap = await fbDb.collection("customCodes").doc(code).get();
    if (!snap.exists) return false;
    const g = snap.data();

    if (g.expiresAt && Date.now() > g.expiresAt) {
      if (msgEl) {
        msgEl.style.color = "#f87171";
        msgEl.textContent = "⏳ This Creator Gift Code has expired!";
      }
      return true;
    }

    if (
      g.targetUid &&
      g.targetUid !== "ALL" &&
      (!currentCloudUser || currentCloudUser.uid !== g.targetUid)
    ) {
      if (msgEl) {
        msgEl.style.color = "#f87171";
        msgEl.textContent =
          "❌ This Creator Gift Code is assigned to another player!";
      }
      return true;
    }

    const claimKey = `${code}_${g.expiresAt || g.createdAtMs || 0}`;

    if ((playerProfile.usedGiftCodes || []).includes(claimKey)) {
      if (msgEl) {
        msgEl.style.color = "#f87171";
        msgEl.textContent = "❌ You have already claimed this Gift Drop!";
      }
      return true;
    }

    playerProfile.usedGiftCodes.push(claimKey);
    playerProfile.giftCodesClaimed = (playerProfile.giftCodesClaimed || 0) + 1;

    if (g.xp > 0) playerProfile.xp += g.xp;
    if (g.waveMedals > 0) playerProfile.waveMedals += g.waveMedals;
    if (g.rankMedals > 0)
      playerProfile.rankMedals = playerProfile.rankMedals + g.rankMedals;

    if (g.bgId) {
      playerProfile.ownedBgs = playerProfile.ownedBgs || ["bg_void"];
      if (!playerProfile.ownedBgs.includes(g.bgId))
        playerProfile.ownedBgs.push(g.bgId);
    }
    if (g.themeId) {
      playerProfile.ownedThemes = playerProfile.ownedThemes || [
        "theme_emerald",
      ];
      if (!playerProfile.ownedThemes.includes(g.themeId))
        playerProfile.ownedThemes.push(g.themeId);
    }
    if (g.fontId) {
      playerProfile.ownedFonts = playerProfile.ownedFonts || ["default"];
      if (!playerProfile.ownedFonts.includes(g.fontId))
        playerProfile.ownedFonts.push(g.fontId);
    }
    if (g.title) {
      playerProfile.customCreatorTitles =
        playerProfile.customCreatorTitles || [];
      if (!playerProfile.customCreatorTitles.includes(g.title))
        playerProfile.customCreatorTitles.push(g.title);
      if (typeof grantNewTitle === "function") grantNewTitle(g.title);
    }

    // Track Claim Counter & Player Name in Firestore
    const claimerName =
      playerProfile.name || currentCloudUser?.displayName || "Player";
    await fbDb
      .collection("customCodes")
      .doc(code)
      .update({
        claimedBy: firebase.firestore.FieldValue.arrayUnion(claimerName),
      });

    saveProfile();
    renderGiftInboxSection();

    const summary = `🎁 Creator Gift "${code}" Claimed! +${g.xp} XP, +${g.waveMedals} 🏅, +${g.rankMedals} 🎖️${g.title ? ` & Title "${g.title}"` : ""}!`;
    if (msgEl) {
      msgEl.style.color = "#34d399";
      msgEl.textContent = summary;
    }
    if (typeof showGiftClaimToast2s === "function") {
      showGiftClaimToast2s("Creator Gift Claimed!", summary);
    }
    return true;
  } catch (e) {
    return false;
  }
};

// =========================================================
// 6. GIFT INBOX HISTORY & LIVE EXPIRY COUNTDOWN IN GIFT TAB
// =========================================================
function saveReceivedGiftToInbox(code, note, expiresAt) {
  let inbox = JSON.parse(
    localStorage.getItem(
      "AK_GIFT_INBOX_" + (currentCloudUser?.uid || "guest"),
    ) || "[]",
  );
  inbox = inbox.filter((g) => g.code !== code);
  inbox.unshift({
    code,
    dropKey: `${code}_${expiresAt || 0}`,
    note: note || "Special Gift from the Creator!",
    expiresAt: expiresAt || Date.now() + 60 * 60 * 1000,
  });
  localStorage.setItem(
    "AK_GIFT_INBOX_" + (currentCloudUser?.uid || "guest"),
    JSON.stringify(inbox.slice(0, 15)),
  );

  renderGiftInboxSection();
  if (typeof renderAllHUDs === "function") renderAllHUDs();
}

window.clearClaimedGifts = function () {
  const inbox = JSON.parse(
    localStorage.getItem(
      "AK_GIFT_INBOX_" + (currentCloudUser?.uid || "guest"),
    ) || "[]",
  );
  const activeOnly = inbox.filter(
    (g) =>
      !(playerProfile.usedGiftCodes || []).includes(g.code) &&
      (!g.expiresAt || g.expiresAt > Date.now()),
  );
  localStorage.setItem(
    "AK_GIFT_INBOX_" + (currentCloudUser?.uid || "guest"),
    JSON.stringify(activeOnly),
  );
  renderGiftInboxSection();
};

window.renderGiftInboxSection = function () {
  const host = document.getElementById("creatorGiftInboxList");
  if (!host) return;
  let inbox = JSON.parse(
    localStorage.getItem(
      "AK_GIFT_INBOX_" + (currentCloudUser?.uid || "guest"),
    ) || "[]",
  );

  const now = Date.now();
  const filtered = inbox.filter((g) => {
    const isClaimed = (playerProfile.usedGiftCodes || []).includes(
      g.dropKey || g.code,
    );

    if (isClaimed && g.claimedAt && now - g.claimedAt > 5 * 60 * 1000)
      return false;
    return true;
  });
  if (filtered.length !== inbox.length) {
    inbox = filtered;
    localStorage.setItem(
      "AK_GIFT_INBOX_" + (currentCloudUser?.uid || "guest"),
      JSON.stringify(inbox),
    );
  }

  if (inbox.length === 0) {
    host.innerHTML = `<p class="subtitle" style="font-size:0.84rem;margin-top:14px;">No active Creator Gifts in your inbox.</p>`;
    return;
  }

  host.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0 10px;">
      <h4 style="color:#f472b6;margin:0;">📬 Creator Gift Inbox</h4>
      <button type="button" class="mini-btn" style="font-size:0.76rem;padding:4px 10px;" onclick="clearClaimedGifts()">🧹 Clear Claimed / Expired</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px;">
      ${inbox
        .map((g) => {
          const claimed =
            playerProfile.usedGiftCodes &&
            playerProfile.usedGiftCodes.includes(g.dropKey || g.code);

          if (claimed && !g.claimedAt) {
            g.claimedAt = now;
            localStorage.setItem(
              "AK_GIFT_INBOX_" + (currentCloudUser?.uid || "guest"),
              JSON.stringify(inbox),
            );
          }
          const remMs = (g.expiresAt || 0) - now;
          const expired = !claimed && remMs <= 0;
          const mins = Math.max(0, Math.floor(remMs / 60000));
          const secs = Math.max(0, Math.floor((remMs % 60000) / 1000));

          let statusHtml = "";
          if (claimed) {
            statusHtml = `<span style="color:#34d399;font-weight:700;font-size:0.82rem;">✅ Claimed</span>`;
          } else if (expired) {
            statusHtml = `<span style="color:#f87171;font-weight:700;font-size:0.82rem;">⌛ Expired</span>`;
          } else {
            statusHtml = `
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="color:#fbbf24;font-size:0.8rem;font-weight:700;">⏳ ${mins}m ${secs}s left</span>
                <button type="button" class="primary-btn" style="padding:4px 10px;font-size:0.78rem;"
                  onclick="document.getElementById('giftCodeInput').value='${g.code}'; redeemGiftCode();">
                  ⚡ Claim
                </button>
              </div>`;
          }

          return `
            <div class="ach-card" style="opacity:${expired ? "0.55" : "1"};">
              <div>
                <div style="font-family:monospace;font-size:1rem;font-weight:900;color:#fde047;letter-spacing:1.5px;">${g.code}</div>
                <div class="subtitle" style="font-size:0.8rem;">${g.note}</div>
              </div>
              ${statusHtml}
            </div>
          `;
        })
        .join("")}
    </div>
  `;
};

setInterval(() => {
  if (document.getElementById("creatorGiftInboxList")) renderGiftInboxSection();
}, 1000);
// =========================================================
// 7. 5-STEP CRYPTOGRAPHIC VAULT & CO-DEV APPROVAL QUEUE

window.openCreator5StepVault = function () {
  const lockUntil = Number(localStorage.getItem("AK_DEV_LOCKOUT_UNTIL") || 0);
  if (Date.now() < lockUntil) {
    const hrs = Math.ceil((lockUntil - Date.now()) / 3600000);
    alert(`🚫 Security Lockout Active! Try again in ~${hrs} hour(s).`);
    return;
  }

  let modal = document.getElementById("creator5StepVaultModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "creator5StepVaultModal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.92);backdrop-filter:blur(8px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;";
    document.body.appendChild(modal);
  }

  let step = 2;
  let tries = 0;

  function failAttempt(reason) {
    tries++;
    if (tries >= 3) {
      localStorage.setItem(
        "AK_DEV_LOCKOUT_UNTIL",
        String(Date.now() + 24 * 60 * 60 * 1000),
      );
      modal.remove();
      alert(
        "🚨 3 Failed Verification Attempts! Developer Vault locked for 24 hours.",
      );
      return;
    }
    const errEl = document.getElementById("devVaultStepErr");
    if (errEl) {
      errEl.textContent = `❌ ${reason} (${3 - tries} attempt(s) left before 24h lockout)`;
    }
  }

  function renderStep() {
    let title = "";
    let promptHtml = "";
    let placeholder = "";

    if (step === 2) {
      title = "Step 2 / 5 — Temporal Math Cipher";
      promptHtml = `Compute the current 10-minute window cipher:<br><code style="color:#38bdf8;font-size:1rem;">[(h - m)²]  10[h + m]</code> <span style="color:#94a3b8;font-size:0.82rem;">(XXX XXX)</span>`;
      placeholder = "XXX XXX";
    } else if (step === 3) {
      title = "Step 3 / 5 — Human Verification";
      promptHtml = `Given <strong style="color:#fde047;">x = 12</strong> and <strong style="color:#fde047;">y = 29</strong>,<br>if <strong>x + y = z</strong>, find <strong>z</strong>:<br><span style="font-size:0.78rem;color:#94a3b8;">(Confirm you are not a robot / Human verification)</span>`;
      placeholder = "Enter z...";
    } else if (step === 4) {
      title = "Step 4 / 5 — Mathematical Constants";
      promptHtml = `<em>"Pin and ear have 3 letters without dot. Then Phillips took 4 from them. What is the remaining?"</em>`;
      placeholder = "XXXXXXXXXX";
    } else if (step === 5) {
      title = "Step 5 / 5 — Final Security Clearance";
      promptHtml = `You have passed all verification checks.<br>Type <strong style="color:#f472b6;">UNLOCK</strong> below to unlock the verification tab:`;
      placeholder = "Enter final key...";
    }

    modal.innerHTML = `
      <div style="max-width:430px;width:100%;background:#0f172a;border:2px solid #f472b6;border-radius:16px;padding:24px;text-align:center;box-shadow:0 0 45px rgba(244,114,182,0.4);">
        <div style="font-size:2.2rem;margin-bottom:6px;">🕵️‍♂️🔐</div>
        <h3 style="color:#f472b6;margin:0 0 10px;">${title}</h3>
        <p style="color:#e2e8f0;font-size:0.92rem;line-height:1.55;margin-bottom:14px;">${promptHtml}</p>
        <input type="text" id="devVaultStepInput" placeholder="${placeholder}" autocomplete="off"
          style="width:100%;background:#1e293b;color:#fde047;border:1px solid #f472b6;border-radius:8px;padding:10px;text-align:center;font-family:monospace;font-size:1.1rem;font-weight:800;letter-spacing:2px;margin-bottom:10px;" />
        <p id="devVaultStepErr" style="color:#f87171;font-size:0.8rem;min-height:18px;margin:0 0 12px;"></p>
        <div style="display:flex;gap:10px;justify-content:center;">
          <button type="button" class="secondary-btn" style="flex:1;" onclick="document.getElementById('creator5StepVaultModal').remove()">Abort</button>
          <button type="button" class="primary-btn" style="flex:1;" id="devVaultVerifyBtn">Verify ➔</button>
        </div>
      </div>
    `;

    const inp = document.getElementById("devVaultStepInput");
    inp.focus();
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter")
        document.getElementById("devVaultVerifyBtn").click();
    });

    document.getElementById("devVaultVerifyBtn").onclick = () => {
      const raw = inp.value.trim();
      if (!raw) return;

      if (step === 2) {
        const now = new Date();
        const h = Math.floor(now.getHours() / 10);
        const m = Math.floor(now.getMinutes() / 10);
        const p1 = String((h - m) * (h - m)).padStart(3, "0");
        const p2 = String(10 * (h + m)).padStart(3, "0");
        if (raw.replace(/\s+/g, "") === p1 + p2) {
          step = 3;
          renderStep();
        } else {
          failAttempt("Temporal cipher mismatch.");
        }
      } else if (step === 3) {
        if (raw === _decodeSecretToken("NTc3Pg==")) {
          step = 4;
          renderStep();
        } else {
          failAttempt("Human verification failed.");
        }
      } else if (step === 4) {
        if (raw === _decodeSecretToken("NDYzNTA2NjE2Pw==")) {
          step = 5;
          renderStep();
        } else {
          failAttempt("Incorrect constants sequence.");
        }
      } else if (step === 5) {
        const up = raw.toUpperCase();
        if (
          up === _decodeSecretToken("TERIS0lS") ||
          up === _decodeSecretToken("RkxOSUNG")
        ) {
          modal.remove();
          const curEmail = (currentCloudUser?.email || "").toLowerCase();
          const masterEmail = atob(_MASTER_EMAIL_B64).toLowerCase();
          const msg = document.getElementById("giftClaimMsg");

          if (curEmail && curEmail === masterEmail) {
            localStorage.setItem("AK_CREATOR_DEV_MODE", "1");
            if (typeof updateDevNavVisibility === "function")
              updateDevNavVisibility();
            if (typeof syncProfileToCloud === "function") syncProfileToCloud();
            if (msg) {
              msg.style.color = "#f472b6";
              msg.textContent = "👑 Master Creator Console Unlocked!";
            }
          } else if (currentCloudUser) {
            fbDb
              .collection("devRequests")
              .doc(currentCloudUser.uid)
              .set({
                uid: currentCloudUser.uid,
                name:
                  playerProfile.name ||
                  currentCloudUser.displayName ||
                  "Challenger",
                email: currentCloudUser.email || "",
                requestedAt: Date.now(),
                status: "pending",
              });
            if (msg) {
              msg.style.color = "#fbbf24";
              msg.textContent =
                "⏳ Verification Passed! Request sent to Master Creator for manual approval.";
              alert(
                "⏳ Verification Passed!\n\nYour Co-Developer request has been sent to the Master Creator. Please wait for manual approval!",
              );
            }
          } else {
            alert(
              "🔐 Please sign in with Google first to verify Developer Identity!",
            );
          }
        } else {
          failAttempt("Final clearance rejected.");
        }
      }
    };
  }

  renderStep();
};

window.approveCoDev = async function (uid) {
  await fbDb
    .collection("players")
    .doc(uid)
    .set({ isApprovedDev: true }, { merge: true });
  await fbDb.collection("devRequests").doc(uid).delete();
  renderHubTab("developer");
};

window.rejectCoDev = async function (uid) {
  await fbDb
    .collection("players")
    .doc(uid)
    .set({ isApprovedDev: false }, { merge: true });
  await fbDb.collection("devRequests").doc(uid).delete();
  renderHubTab("developer");
};
