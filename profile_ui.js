// =========================================================
// PROFILE_UI.JS — PART 1: STORAGE, COSMETICS & HUD RENDERER
// =========================================================
// =========================================================
// STEGANOGRAPHIC SCHEMA-VERSION CIPHER & 10s RESTORE SHIELD
// =========================================================
const _CIPHER_ALPHA = "QWERTYUIOPASDFGHJKLZXCVBNM0123456789";

function encodeSchemaKey(p) {
  const cleanName = String(p.name || "PLAYER")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "X");
  const shiftedName = cleanName
    .split("")
    .map((ch, idx) => {
      const pos = _CIPHER_ALPHA.indexOf(ch);
      return pos === -1
        ? "Z"
        : _CIPHER_ALPHA[(pos + 7 + idx * 3) % _CIPHER_ALPHA.length];
    })
    .join("");

  const nums = [
    p.xp || 0,
    p.waveMedals || 0,
    p.rankMedals || 0,
    p.totalFaced || 0,
    p.totalCorrect || 0,
    p.totalWaves || 0,
    p.streakDays || 0,
  ].map((n) => (Number(n) + 137).toString(36).toUpperCase());

  return "v2." + shiftedName + "-" + nums.join(".");
}

function decodeSchemaKey(keyStr) {
  try {
    if (!keyStr || !keyStr.startsWith("v2.")) return null;
    const body = keyStr.slice(3);
    const dashIdx = body.indexOf("-");
    if (dashIdx === -1) return null;

    const shiftedName = body.slice(0, dashIdx);
    const parts = body.slice(dashIdx + 1).split(".");
    if (parts.length !== 7) return null;

    const origName = shiftedName
      .split("")
      .map((ch, idx) => {
        const pos = _CIPHER_ALPHA.indexOf(ch);
        if (pos === -1) return "A";
        const origPos =
          (pos -
            ((7 + idx * 3) % _CIPHER_ALPHA.length) +
            _CIPHER_ALPHA.length) %
          _CIPHER_ALPHA.length;
        return _CIPHER_ALPHA[origPos];
      })
      .join("");

    const vals = parts.map((tok) => parseInt(tok, 36) - 137);
    if (vals.some((v) => Number.isNaN(v) || v < 0)) return null;

    return {
      name: origName,
      xp: vals[0],
      waveMedals: vals[1],
      rankMedals: vals[2],
      totalFaced: vals[3],
      totalCorrect: vals[4],
      totalWaves: vals[5],
      streakDays: vals[6],
    };
  } catch (e) {
    return null;
  }
}

function triggerCheatRestoreModal(tamperedData, trueStats) {
  let modal = document.getElementById("antiCheatModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "antiCheatModal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.92);z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;";
    document.body.appendChild(modal);
  }

  let secs = 10;
  modal.innerHTML = `
    <div style="max-width:460px;width:100%;background:#0f172a;border:2px solid #ef4444;border-radius:16px;padding:26px;text-align:center;box-shadow:0 0 45px rgba(239,68,68,0.45);">
      <div style="font-size:2.6rem;margin-bottom:8px;">🚨🛡️</div>
      <h2 style="color:#f87171;margin:0 0 10px;">TAMPERING DETECTED!</h2>
      <p style="color:#e2e8f0;font-size:0.95rem;line-height:1.5;margin-bottom:14px;">
        You modified the save file values and tried to cheat! Save integrity check failed.
      </p>
      <div style="background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.4);border-radius:10px;padding:12px;color:#fca5a5;font-weight:700;">
        True stats will be automatically restored in <span id="cheatCountdownNum" style="font-size:1.3rem;color:#fef08a;">10</span>s...
      </div>
    </div>
  `;

  const timer = setInterval(() => {
    secs--;
    const numEl = document.getElementById("cheatCountdownNum");
    if (numEl) numEl.textContent = secs;
    if (secs <= 0) {
      clearInterval(timer);
      Object.assign(tamperedData, trueStats);
      tamperedData.schemaVersion = encodeSchemaKey(tamperedData);
      playerProfile = { ...DEFAULT_PROFILE, ...tamperedData };
      saveProfile();
      renderAllHUDs();
      modal.remove();
    }
  }, 1000);
}

const PROFILE_STORAGE_KEY = "al_maths_rpg_profile_v1";
const DEFAULT_PROFILE = {
  name: "Guest Player",
  xp: 0,
  waveMedals: 0,
  rankMedals: 0,
  totalFaced: 0,
  totalCorrect: 0,
  totalWaves: 0,
  streakDays: 0,
  lastPlayDate: "",
  claimedStreaks: [],
  claimedBonusStreakDay: 30,
  claimedRanks: [],
  equippedAvatar: "av_sigma",
  equippedAura: "aura_none",
  equippedTheme: "theme_emerald",
  freeNameUsed: false,
  customRgb: "#ec4899",
  equippedFont: "default",
  equippedEffect: "fx_none",
  equippedTitle: "Unranked Guest",
  ownedAvatars: ["av_sigma"],
  ownedAuras: ["aura_none"],
  ownedThemes: ["theme_emerald"],
  ownedFonts: ["default"],
  ownedEffects: ["fx_none"],
  unlockedTitles: [],
  unlockedAchievements: [],
  activeGiftCode: null,
  usedGiftCodes: [],
  giftCodesClaimed: 0,
  recentRuns: [],
  equippedEmblem: "emb_default",
  ownedEmblems: ["emb_default"],
  equippedBg: "bg_void",
  ownedBgs: ["bg_void"],
};

let playerProfile = loadProfile();

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_PROFILE);
    return { ...structuredClone(DEFAULT_PROFILE), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_PROFILE);
  }
}
function showAchievementToast(title, medals) {
  let stack = document.getElementById("toastStack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "toastStack";
    stack.className = "toast-stack";
    document.body.appendChild(stack);
  }
  const toast = document.createElement("div");
  toast.className = "ach-toast-item";
  toast.textContent = `🏆 Achievement: "${title}" (+${medals} 🎖️)`;
  stack.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

function grantNewTitle(title) {
  if (!title) return;
  if (!playerProfile.newTitles) playerProfile.newTitles = [];
  if (!playerProfile.unlockedTitles.includes(title)) {
    playerProfile.unlockedTitles.push(title);
    if (!playerProfile.newTitles.includes(title)) {
      playerProfile.newTitles.push(title);
    }
  }
}

function checkAllAchievements(runMeta = null) {
  let unlockedAny = false;
  [...REGULAR_ACHIEVEMENTS, ...HIDDEN_ACHIEVEMENTS].forEach((ach) => {
    if (
      !playerProfile.unlockedAchievements.includes(ach.id) &&
      ach.req(playerProfile, runMeta)
    ) {
      playerProfile.unlockedAchievements.push(ach.id);
      playerProfile.rankMedals = playerProfile.rankMedals + ach.medals;
      if (ach.title) grantNewTitle(ach.title);
      showAchievementToast(ach.name, ach.medals);
      unlockedAny = true;
    }
  });
  if (unlockedAny) {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(playerProfile));
    renderAllHUDs();
  }
}

function saveProfile() {
  playerProfile.schemaVersion = encodeSchemaKey(playerProfile);
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(playerProfile));
  renderAllHUDs();
  checkAllAchievements(window._latestRunMeta || null);
  if (typeof syncProfileToCloud === "function") syncProfileToCloud();
}

function getCurrentRankInfo(xp = playerProfile.xp) {
  let idx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (xp >= RANK_TIERS[i].minXp) idx = i;
  }
  const current = RANK_TIERS[idx];
  const next = RANK_TIERS[idx + 1] || null;
  const pct = next
    ? Math.min(
        100,
        Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100),
      )
    : 100;
  return { current, next, pct, idx };
}

function applyCosmetics() {
  const themeObj =
    SHOP_ITEMS.themes.find((t) => t.id === playerProfile.equippedTheme) ||
    SHOP_ITEMS.themes[0];
  const accent =
    themeObj.id === "theme_rgb" ? playerProfile.customRgb : themeObj.accent;
  document.documentElement.style.setProperty("--accent", accent);
  document.documentElement.style.setProperty("--accent-light", accent);
  document.documentElement.style.setProperty("--accent-glow", `${accent}55`);

  const fontObj =
    SHOP_ITEMS.fonts.find((f) => f.id === playerProfile.equippedFont) ||
    SHOP_ITEMS.fonts[0];
  document.documentElement.style.setProperty("--app-font", fontObj.family);

  const bgObj = SHOP_ITEMS.backgrounds?.find(
    (b) => b.id === playerProfile.equippedBg,
  ) || { mode: "none" };
  document.body.classList.toggle("bg-cybergrid", bgObj.mode === "grid");
  document.body.classList.toggle("bg-nebula", bgObj.mode === "aurora");
  window._activeBgMode = bgObj.mode;
}

function renderAllHUDs() {
  applyCosmetics();
  const { current, next, pct } = getCurrentRankInfo();
  const isGuest = typeof fbAuth === "undefined" || !fbAuth.currentUser;
  const displayRankName = isGuest ? "Unranked (Guest)" : current.name;

  const svgHtml = getCustomEmblemSVG(
    playerProfile.equippedEmblem,
    current.league,
    current.div,
    46,
  );
  const auraObj = SHOP_ITEMS.auras.find(
    (a) => a.id === playerProfile.equippedAura,
  );
  const auraCls = auraObj ? auraObj.cssClass : "";
  const fxObj = SHOP_ITEMS.textEffects.find(
    (f) => f.id === playerProfile.equippedEffect,
  );
  const fxCls = fxObj ? fxObj.cssClass : "";
  const avObj =
    SHOP_ITEMS.avatars.find((a) => a.id === playerProfile.equippedAvatar) ||
    SHOP_ITEMS.avatars[0];

  const totalAcc =
    playerProfile.totalFaced > 0
      ? Math.round(
          (playerProfile.totalCorrect / playerProfile.totalFaced) * 100,
        )
      : 0;

  const hudEmblem = document.getElementById("hudEmblemBox");
  if (hudEmblem) {
    hudEmblem.innerHTML = svgHtml;
    hudEmblem.className = `hud-emblem ${auraCls}`;
  }
  const hudName = document.getElementById("hudPlayerName");
  if (hudName) {
    hudName.textContent = playerProfile.name;
    hudName.className = `hud-name ${fxCls}`;
  }
  const hudTitle = document.getElementById("hudTitlePill");
  if (hudTitle) hudTitle.textContent = playerProfile.equippedTitle;

  const hudXpFill = document.getElementById("hudXpFill");
  if (hudXpFill) hudXpFill.style.width = `${pct}%`;

  const hudXpText = document.getElementById("hudXpText");
  if (hudXpText)
    hudXpText.textContent = next
      ? `${playerProfile.xp}/${next.minXp} XP`
      : `${playerProfile.xp} XP`;

  if (document.getElementById("hudFacedCount"))
    document.getElementById("hudFacedCount").textContent =
      playerProfile.totalFaced;
  if (document.getElementById("hudRightCount"))
    document.getElementById("hudRightCount").textContent =
      playerProfile.totalCorrect;
  if (document.getElementById("hudAccText"))
    document.getElementById("hudAccText").textContent = `${totalAcc}%`;
  if (document.getElementById("hudStreakNum"))
    document.getElementById("hudStreakNum").textContent =
      `🔥 ${playerProfile.streakDays} Day Streak`;
  if (document.getElementById("hudRankBadge"))
    document.getElementById("hudRankBadge").textContent = displayRankName;
  if (document.getElementById("lobbyWaveMedals"))
    document.getElementById("lobbyWaveMedals").textContent =
      playerProfile.waveMedals;
  if (document.getElementById("lobbyRankMedals"))
    document.getElementById("lobbyRankMedals").textContent =
      playerProfile.rankMedals;

  if (document.getElementById("hubAvatarBox"))
    document.getElementById("hubAvatarBox").textContent = avObj.label;
  const hubEmblem = document.getElementById("hubEmblemBox");
  if (hubEmblem) {
    hubEmblem.innerHTML = svgHtml;
    hubEmblem.className = `player-emblem ${auraCls}`;
  }
  const hubName = document.getElementById("hubPlayerName");
  if (hubName) {
    hubName.textContent = playerProfile.name;
    hubName.className = `hub-name-text ${fxCls}`;
  }
  if (document.getElementById("hubTitleBanner"))
    document.getElementById("hubTitleBanner").textContent =
      playerProfile.equippedTitle;
  if (document.getElementById("hubRankLabel"))
    document.getElementById("hubRankLabel").textContent = displayRankName;
  if (document.getElementById("hubXpLabel"))
    document.getElementById("hubXpLabel").textContent = next
      ? `${playerProfile.xp} / ${next.minXp} XP`
      : `${playerProfile.xp} XP (MAX)`;
  if (document.getElementById("hubXpFill"))
    document.getElementById("hubXpFill").style.width = `${pct}%`;
  if (document.getElementById("hubWaveMedals"))
    document.getElementById("hubWaveMedals").textContent =
      playerProfile.waveMedals;
  if (document.getElementById("hubRankMedals"))
    document.getElementById("hubRankMedals").textContent =
      playerProfile.rankMedals;
  if (document.getElementById("hubStreakPill"))
    document.getElementById("hubStreakPill").textContent =
      `🔥 ${playerProfile.streakDays} Day Streak`;

  const tMeta = getTitleMeta(playerProfile.equippedTitle);
  [hudTitle, document.getElementById("hubTitleBanner")].forEach((el) => {
    if (!el) return;
    el.removeAttribute("style");
    el.className = `player-title-pill ${tMeta.cls}`;
  });

  const tDot = document.getElementById("hubTitlesDot");
  if (tDot)
    tDot.style.display =
      (playerProfile.newTitles?.length || 0) > 0 ? "inline-block" : "none";
  const inboxKey =
    "AK_GIFT_INBOX_" +
    (typeof currentCloudUser !== "undefined" && currentCloudUser?.uid
      ? currentCloudUser.uid
      : "guest");
  const inboxArr = JSON.parse(localStorage.getItem(inboxKey) || "[]");

  const hasUnclaimedGift = inboxArr.some(
    (g) =>
      !(playerProfile.usedGiftCodes || []).includes(g.code) &&
      (!g.expiresAt || g.expiresAt > Date.now()),
  );
  const giftNavBtn = document.querySelector(
    '.hub-nav-item[data-hubtab="gifts"]',
  );
  if (giftNavBtn) {
    let gDot = giftNavBtn.querySelector(".new-red-dot");
    if (hasUnclaimedGift && !gDot) {
      giftNavBtn.insertAdjacentHTML(
        "beforeend",
        `<span class="new-red-dot" style="position:static;margin-left:auto;"></span>`,
      );
    } else if (!hasUnclaimedGift && gDot) {
      gDot.remove();
    }
  }
}

// =========================================================
// PROFILE_UI.JS — PART 2: POST-MATCH REWARDS, GIFT DROP & FANFARE
// =========================================================
function animateCounter(el, target, prefix = "", suffix = "") {
  let current = 0;
  const step = Math.max(1, Math.ceil(Math.abs(target) / 25));
  const timer = setInterval(() => {
    if (target >= 0) {
      current = Math.min(target, current + step);
    } else {
      current = Math.max(target, current - step);
    }
    el.textContent = `${prefix}${current >= 0 ? "+" + current : current}${suffix}`;
    if (current === target) clearInterval(timer);
  }, 28);
}

window.onQuizFinished = function (runStats) {
  const oldRank = getCurrentRankInfo().current;
  if (typeof fbAuth === "undefined" || !fbAuth.currentUser) {
    const banner = document.getElementById("runRewardsBanner");
    if (banner) {
      banner.innerHTML = `<span style="color:#fbbf24;">🔒 Guest Mode: Sign in with Google to earn XP, Medals, Rank &amp; +1,500 🎖️ Welcome Bonus!</span>
        <button type="button" class="primary-btn" style="padding:5px 12px;font-size:0.8rem;" onclick="signInWithGoogle()">🔐 Google Login</button>`;
    }
    return;
  }

  playerProfile.totalFaced += runStats.totalAttempted;
  playerProfile.totalCorrect += runStats.correctCount;
  playerProfile.totalWaves += runStats.wavesCompleted;

  const today = new Date().toISOString().slice(0, 10);
  if (runStats.wavesCompleted >= 1 && playerProfile.lastPlayDate !== today) {
    const yesterday = new Date(Date.now() - 86400000)
      .toISOString()
      .slice(0, 10);
    if (playerProfile.lastPlayDate === yesterday) {
      playerProfile.streakDays += 1;
    } else {
      playerProfile.streakDays = 1;
      playerProfile.claimedBonusStreakDay = 30;
    }
    if (playerProfile.streakDays > (playerProfile.longestStreak || 0)) {
      playerProfile.longestStreak = playerProfile.streakDays;
    }
    playerProfile.lastPlayDate = today;
  }

  const xpDelta = calculateRunXP(runStats);
  playerProfile.xp = Math.max(0, playerProfile.xp + xpDelta);

  let waveMedalsEarned = 0;
  let rankMedalsEarned = 0;
  if (
    runStats.topicCount >= 10 &&
    runStats.accuracy >= 90 &&
    runStats.wavesCompleted >= 1
  ) {
    if (playerProfile.waveMedals < 10) {
      waveMedalsEarned = 1;
      playerProfile.waveMedals += 1;
    }

    const { current } = getCurrentRankInfo();
    if (current.medalRate > 0) {
      rankMedalsEarned = current.medalRate * runStats.wavesCompleted;
      playerProfile.rankMedals = playerProfile.rankMedals + rankMedalsEarned;
    }
  }

  playerProfile.recentRuns.unshift({
    date: new Date().toLocaleString(),
    preset: runStats.preset,
    score: `${runStats.correctCount}/${runStats.totalAttempted}`,
    accuracy: runStats.accuracy,
    waves: runStats.wavesCompleted,
    xpDelta,
    results: runStats.userResults,
  });
  if (playerProfile.recentRuns.length > 10) playerProfile.recentRuns.pop();

  const runMeta = {
    ...runStats,
    lifelinesUsed:
      (window._runLifelines?.boost ? 1 : 0) +
      (window._runLifelines?.f5050 ? 1 : 0) +
      (window._runLifelines?.sw ? 1 : 0),
    usedBoost: !!window._runLifelines?.boost,
    used5050: !!window._runLifelines?.f5050,
    usedSwitch: !!window._runLifelines?.sw,
    hadClutchRecovery: !!window._hadClutchRecovery,
    fastestSolve:
      runStats.userResults.length > 0
        ? Math.min(...runStats.userResults.map((r) => r.timeTaken || 99))
        : 99,
  };

  [...REGULAR_ACHIEVEMENTS, ...HIDDEN_ACHIEVEMENTS].forEach((ach) => {
    if (
      !playerProfile.unlockedAchievements.includes(ach.id) &&
      ach.req(playerProfile, runMeta)
    ) {
      playerProfile.unlockedAchievements.push(ach.id);
      playerProfile.rankMedals = playerProfile.rankMedals + ach.medals;
      if (ach.title && !playerProfile.unlockedTitles.includes(ach.title)) {
        playerProfile.unlockedTitles.push(ach.title);
      }
      showAchievementToast(ach.name, ach.medals);
    }
  });

  const banner = document.getElementById("runRewardsBanner");
  if (banner) {
    banner.innerHTML = `<span id="animXpSpan" style="color:${xpDelta >= 0 ? "#34d399" : "#f87171"}">⚡ 0 XP</span> <span id="animWaveMedalSpan" style="color:#38bdf8">🏅 +0 Wave Medal</span> <span id="animRankMedalSpan" style="color:#fbbf24">🎖️ +0 Rank Medals</span>`;
    animateCounter(
      document.getElementById("animXpSpan"),
      xpDelta,
      "⚡ ",
      " XP",
    );
    animateCounter(
      document.getElementById("animWaveMedalSpan"),
      waveMedalsEarned,
      "🏅 ",
      " Wave Medal",
    );
    animateCounter(
      document.getElementById("animRankMedalSpan"),
      rankMedalsEarned,
      "🎖️ ",
      " Rank Medals",
    );
  }

  const highModes = ["medium", "hard", "veryhard"];
  const giftBanner = document.getElementById("giftDropBanner");
  if (
    giftBanner &&
    highModes.includes(runStats.preset) &&
    runStats.topicCount >= 10 &&
    runStats.wavesCompleted >= 5 &&
    runStats.accuracy === 100 &&
    Math.random() < 0.7
  ) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 8; i++)
      code += chars[Math.floor(Math.random() * chars.length)];
    window._pendingGiftCode = code;
    giftBanner.hidden = false;
    document.getElementById("giftCodeBlurBox").textContent = code;
    document.getElementById("giftCodeBlurBox").classList.add("blurred");
    document.getElementById("revealGiftCodeBtn").hidden = false;
    document.getElementById("copyGiftCodeBtn").hidden = true;
  } else if (giftBanner) {
    giftBanner.hidden = true;
  }

  saveProfile();

  const oldRankInfo = getCurrentRankInfo(playerProfile.xp - xpDelta);
  const newRankInfo = getCurrentRankInfo(playerProfile.xp);

  if (newRankInfo.idx > oldRankInfo.idx) {
    // Rank Up Only!
    grantNewTitle(newRankInfo.current.name);
    saveProfile();
    setTimeout(() => {
      document.querySelector(".rankup-tag").textContent = "⚡ RANK UP! ⚡";
      document.querySelector(".rankup-tag").style.color = "#fbbf24";
      document.getElementById("rankUpEmblem").innerHTML = getRankSVG(
        newRankInfo.current.league,
        newRankInfo.current.div,
        72,
      );
      document.getElementById("rankUpNewName").textContent =
        newRankInfo.current.name;
      document.getElementById("rankUpRewardsText").innerHTML =
        `Free Rank Emblem Equipped!<br>Unlocked Title: <strong>"${newRankInfo.current.name}"</strong>`;
      const closeBtn = document.getElementById("closeRankUpBtn");
      if (closeBtn) closeBtn.textContent = "Awesome! 🚀";
      document.getElementById("rankUpOverlay").hidden = false;
    }, 850);
  } else if (newRankInfo.idx < oldRankInfo.idx) {
    // Rank Demoted (Dynamic Rank Penalty XP Loss) — No Rewards Granted!
    const reqAcc =
      typeof getRankPenaltyThreshold === "function"
        ? getRankPenaltyThreshold(oldRankInfo.current.minXp)
        : 30;
    setTimeout(() => {
      document.querySelector(".rankup-tag").textContent = "⚠️ RANK DEMOTED ⚠️";
      document.querySelector(".rankup-tag").style.color = "#f87171";
      document.getElementById("rankUpEmblem").innerHTML = getRankSVG(
        newRankInfo.current.league,
        newRankInfo.current.div,
        72,
      );
      document.getElementById("rankUpNewName").textContent =
        newRankInfo.current.name;
      document.getElementById("rankUpRewardsText").innerHTML =
        `Accuracy dropped below ${reqAcc}%!<br>Demoted to <strong>${newRankInfo.current.name}</strong>`;
      const closeBtn = document.getElementById("closeRankUpBtn");
      if (closeBtn) closeBtn.textContent = "I'll Bounce Back 💪";
      document.getElementById("rankUpOverlay").hidden = false;
    }, 850);
  }
};
// =========================================================
// PROFILE_UI.JS — PART 3: IN-QUIZ FOGGY COOLDOWN LIFELINES
// =========================================================
let _qTimerInterval = null;
let _qSecondsSpent = 0;

window.onQuestionLoaded = function () {
  _qSecondsSpent = 0;
  if (_qTimerInterval) clearInterval(_qTimerInterval);

  if (!window._runLifelines) {
    window._runLifelines = { boost: false, f5050: false, sw: false };
  }

  const st = window.QUIZ_BRIDGE
    ? window.QUIZ_BRIDGE.getState()
    : { penaltyTime: 10, bonusTime: 15, timeLeft: 120 };

  if (st.timeLeft <= 20) window._hadClutchRecovery = true;

  const boostReq = Math.max(5, st.penaltyTime || 10);
  const f5050Req = 10;
  const switchReq = Math.max(5, st.bonusTime || 15);

  const updateLifelineOverlays = () => {
    const curState = window.QUIZ_BRIDGE ? window.QUIZ_BRIDGE.getState() : st;
    const hasMedal = playerProfile.waveMedals >= 1;

    // 1. Time Boost (spend >= penaltyTime OR remaining time < 30s)
    const bBtn = document.getElementById("lifeBoostBtn");
    const bOv = document.getElementById("lifeBoostOverlay");
    if (bBtn && bOv) {
      const remBoost = Math.max(0, boostReq - _qSecondsSpent);
      const unlocked =
        !window._runLifelines.boost &&
        hasMedal &&
        (remBoost === 0 || curState.timeLeft < 30);
      bBtn.classList.toggle("locked", !unlocked);
      bBtn.disabled = !unlocked;
      bOv.textContent = window._runLifelines.boost
        ? "USED"
        : !hasMedal
          ? "0 🏅"
          : `${remBoost}s`;
    }

    // 2. 50/50 (spend >= 10s)
    const fBtn = document.getElementById("life5050Btn");
    const fOv = document.getElementById("life5050Overlay");
    if (fBtn && fOv) {
      const rem50 = Math.max(0, f5050Req - _qSecondsSpent);
      const unlocked = !window._runLifelines.f5050 && hasMedal && rem50 === 0;
      fBtn.classList.toggle("locked", !unlocked);
      fBtn.disabled = !unlocked;
      fOv.textContent = window._runLifelines.f5050
        ? "USED"
        : !hasMedal
          ? "0 🏅"
          : `${rem50}s`;
    }

    // 3. Switch Question (spend >= bonusTime)
    const sBtn = document.getElementById("lifeSwitchBtn");
    const sOv = document.getElementById("lifeSwitchOverlay");
    if (sBtn && sOv) {
      const remSw = Math.max(0, switchReq - _qSecondsSpent);
      const unlocked = !window._runLifelines.sw && hasMedal && remSw === 0;
      sBtn.classList.toggle("locked", !unlocked);
      sBtn.disabled = !unlocked;
      sOv.textContent = window._runLifelines.sw
        ? "USED"
        : !hasMedal
          ? "0 🏅"
          : `${remSw}s`;
    }
  };

  updateLifelineOverlays();
  _qTimerInterval = setInterval(() => {
    _qSecondsSpent += 1;
    updateLifelineOverlays();
  }, 1000);
};

// =========================================================
// CONTINUOUS IN-QUIZ LIFELINE HEARTBEAT & RESULT OBSERVER
// =========================================================
if (playerProfile.waveMedals < 10 && playerProfile.xp >= 10000) {
  playerProfile.waveMedals = 10;
  saveProfile();
}

let _trackedQLabel = "";
let _qElapsed = 0;

setInterval(() => {
  const qScreen = document.getElementById("quizScreen");
  if (!qScreen || qScreen.hidden) {
    _trackedQLabel = "";
    _qElapsed = 0;
    return;
  }

  const curLabel = document.getElementById("qCounter")?.textContent || "";
  if (curLabel !== _trackedQLabel) {
    _trackedQLabel = curLabel;
    _qElapsed = 0;
  } else {
    _qElapsed += 1;
  }

  const st = window.QUIZ_BRIDGE
    ? window.QUIZ_BRIDGE.getState()
    : { penaltyTime: 10, bonusTime: 15, timeLeft: 120 };
  const penaltyReq = Math.max(5, st.penaltyTime || 10);
  const bonusReq = Math.max(5, st.bonusTime || 15);
  const hasMedal = playerProfile.waveMedals >= 1;
  const used = window._runLifelines || {
    boost: false,
    f5050: false,
    sw: false,
  };

  // 1. Time Boost
  const bBtn = document.getElementById("lifeBoostBtn");
  const bOv = document.getElementById("lifeBoostOverlay");
  if (bBtn && bOv) {
    const rem = Math.max(0, penaltyReq - _qElapsed);
    const ok = !used.boost && hasMedal && (rem === 0 || st.timeLeft < 30);
    bBtn.classList.toggle("locked", !ok);
    bBtn.disabled = !ok;
    bOv.textContent = used.boost ? "USED" : !hasMedal ? "0 🏅" : `${rem}s`;
  }

  // 2. 50/50
  const fBtn = document.getElementById("life5050Btn");
  const fOv = document.getElementById("life5050Overlay");
  if (fBtn && fOv) {
    const rem = Math.max(0, 10 - _qElapsed);
    const ok = !used.f5050 && hasMedal && rem === 0;
    fBtn.classList.toggle("locked", !ok);
    fBtn.disabled = !ok;
    fOv.textContent = used.f5050 ? "USED" : !hasMedal ? "0 🏅" : `${rem}s`;
  }

  // 3. Switch Question
  const sBtn = document.getElementById("lifeSwitchBtn");
  const sOv = document.getElementById("lifeSwitchOverlay");
  if (sBtn && sOv) {
    const rem = Math.max(0, bonusReq - _qElapsed);
    const ok = !used.sw && hasMedal && rem === 0;
    sBtn.classList.toggle("locked", !ok);
    sBtn.disabled = !ok;
    sOv.textContent = used.sw ? "USED" : !hasMedal ? "0 🏅" : `${rem}s`;
  }
}, 1000);

// =========================================================
// PROFILE_UI.JS — PART 4: HUB TABS & GOLDEN PATH TRACK
// =========================================================
const STREAK_NODES = [
  { day: 3, label: "Day 3", reward: "+100 🎖️ & +1 🏅", medals: 100, wave: 1 },
  {
    day: 7,
    label: "Day 7",
    reward: "+250 🎖️ & Title",
    medals: 250,
    title: "Dedicated Scholar",
  },
  {
    day: 14,
    label: "Day 14",
    reward: "+500 🎖️ & Frost Aura",
    medals: 500,
    aura: "aura_frost",
  },
  {
    day: 21,
    label: "Day 21",
    reward: "+800 🎖️ & Title",
    medals: 800,
    title: "Unbroken Will",
  },
  {
    day: 30,
    label: "Day 30",
    reward: "+2000 🎖️ & Cosmic FX",
    medals: 2000,
    wave: 5,
    effect: "fx_cosmic",
    title: "30-Day Immortal",
  },
];

function renderHubTab(tabName) {
  document.querySelectorAll(".hub-nav-item[data-hubtab]").forEach((b) => {
    b.classList.toggle("active", b.dataset.hubtab === tabName);
  });
  const panel = document.getElementById("hubContentPanel");
  if (!panel) return;

  if (tabName === "profile") {
    const totalAcc =
      playerProfile.totalFaced > 0
        ? Math.round(
            (playerProfile.totalCorrect / playerProfile.totalFaced) * 100,
          )
        : 0;
    const bestStreak = Math.max(
      playerProfile.streakDays || 0,
      playerProfile.longestStreak || 0,
    );
    const totalShopItems =
      (SHOP_ITEMS.avatars?.length || 0) +
      (SHOP_ITEMS.emblems?.length || 0) +
      (SHOP_ITEMS.auras?.length || 0) +
      (SHOP_ITEMS.themes?.length || 0) +
      (SHOP_ITEMS.fonts?.length || 0) +
      (SHOP_ITEMS.textEffects?.length || 0) +
      (SHOP_ITEMS.backgrounds?.length || 0);
    const ownedShopItems =
      (playerProfile.ownedAvatars?.length || 0) +
      (playerProfile.ownedEmblems?.length || 0) +
      (playerProfile.ownedAuras?.length || 0) +
      (playerProfile.ownedThemes?.length || 0) +
      (playerProfile.ownedFonts?.length || 0) +
      (playerProfile.ownedEffects?.length || 0) +
      (playerProfile.ownedBgs?.length || 0);
    const totalVaultMax = totalShopItems + 41 + 46;
    const ownedVaultTotal =
      ownedShopItems +
      playerProfile.unlockedAchievements.length +
      playerProfile.unlockedTitles.length;
    const cosmeticsPct =
      totalVaultMax > 0
        ? Math.round((ownedVaultTotal / totalVaultMax) * 100)
        : 0;

    panel.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <h3 style="color:var(--accent-light);margin:0;">📊 Player Progress</h3>
        ${
          typeof currentCloudUser !== "undefined" && currentCloudUser
            ? `<button type="button" class="secondary-btn" style="padding:5px 12px;font-size:0.8rem;" onclick="signOutGoogle()">🚪 Log Out</button>`
            : ""
        }
      </div>

      <div class="progress-dl-card">
        <ul style="list-style-type:disc;padding-left:20px;margin:0;line-height:1.85;font-size:0.93rem;">
          <li style="margin-bottom:12px;">
            <strong style="color:#38bdf8;font-size:1rem;">Match Progress</strong>
            <ul style="list-style-type:circle;padding-left:22px;margin-top:4px;color:#cbd5e1;">
              <li>Total XP Earned: <strong style="color:#f8fafc;">${playerProfile.xp} XP</strong></li>
              <li>Questions Faced: <strong style="color:#f8fafc;">${playerProfile.totalFaced}</strong></li>
              <li>Questions Solved: <strong style="color:#f8fafc;">${playerProfile.totalCorrect}</strong></li>
              <li>Overall Accuracy: <strong style="color:#f8fafc;">${totalAcc}%</strong></li>
              <li>Waves Completed: <strong style="color:#f8fafc;">${playerProfile.totalWaves || 0}</strong></li>
              <li>Current Streak: <strong style="color:#f8fafc;">🔥 ${playerProfile.streakDays || 0} Days</strong></li>
              <li>Longest Streak: <strong style="color:#f8fafc;">🏆 ${bestStreak} Days</strong></li>
            </ul>
          </li>
          <li>
              <strong style="color:#fbbf24;font-size:1rem;">Cosmetics (${cosmeticsPct}%)</strong>
            <ul style="list-style-type:circle;padding-left:22px;margin-top:4px;color:#cbd5e1;">
              <li>Achievements Unlocked: <strong style="color:#f8fafc;">${playerProfile.unlockedAchievements.length} / 41</strong></li>
              <li>Titles Earned: <strong style="color:#f8fafc;">${playerProfile.unlockedTitles.length} / ${46 + (playerProfile.customCreatorTitles || []).length}</strong></li>
              <li>Themes Owned: <strong style="color:#f8fafc;">${playerProfile.ownedThemes.length} / ${SHOP_ITEMS.themes.length}</strong></li>
              <li>Backgrounds Owned: <strong style="color:#f8fafc;">${(playerProfile.ownedBgs || []).length} / ${SHOP_ITEMS.backgrounds.length}</strong></li>
              <li>Emblems &amp; Auras: <strong style="color:#f8fafc;">${(playerProfile.ownedEmblems?.length || 0) + playerProfile.ownedAuras.length} / ${SHOP_ITEMS.emblems.length + SHOP_ITEMS.auras.length}</strong></li>
              <li>Avatars &amp; Fonts: <strong style="color:#f8fafc;">${playerProfile.ownedAvatars.length + playerProfile.ownedFonts.length} / ${SHOP_ITEMS.avatars.length + SHOP_ITEMS.fonts.length}</strong></li>
              <li>Total Shop Collection: <strong style="color:#f8fafc;">${ownedShopItems} / ${totalShopItems}</strong></li>
            </ul>
          </li>  ${
            typeof currentCloudUser !== "undefined" && currentCloudUser
              ? `<div class="progress-dl-card" style="margin-top:14px;border-color:rgba(248,113,113,0.4);">
           <h4 style="color:#f87171;margin:0 0 10px;">🔐 Account Management</h4>
           <div style="display:flex;gap:10px;flex-wrap:wrap;">
             <button type="button" class="secondary-btn" style="flex:1;min-width:140px;padding:9px 14px;font-size:0.86rem;" onclick="signOutGoogle()">🚪 Log Out</button>
             <button type="button" class="mini-btn" style="flex:1;min-width:160px;padding:9px 14px;font-size:0.86rem;border-color:#ef4444;color:#f87171;" onclick="deleteMyQuizAccount()">🗑️ Delete My Account</button>
           </div>
         </div>`
              : ""
          }

        </ul>
      </div>
    `;
  } else if (tabName === "titles") {
    const newList = playerProfile.newTitles || [];
    const grouped = {};
    playerProfile.unlockedTitles.forEach((t) => {
      const meta = getTitleMeta(t);
      if (!grouped[meta.tier])
        grouped[meta.tier] = {
          order: meta.order,
          color: meta.color,
          cls: meta.cls,
          items: [],
        };
      grouped[meta.tier].items.push(t);
    });

    const titlesHtml = Object.entries(grouped)
      .sort((a, b) => a[1].order - b[1].order)
      .map(([tierLabel, grp]) => {
        const btns = grp.items
          .map((t) => {
            const isNew = newList.includes(t);
            const dotHtml = isNew ? `<span class="new-red-dot"></span>` : "";
            const isEq = t === playerProfile.equippedTitle;
            return `<span class="title-btn-wrap"><button type="button" class="player-title-pill ${grp.cls}" style="cursor:pointer;" onclick="equipTitle('${t}')">${isEq ? "✔ " : ""}${t}</button>${dotHtml}</span>`;
          })
          .join("");
        return `<div style="margin-bottom:14px;"><div style="font-size:0.8rem;font-weight:800;color:${grp.color};margin-bottom:6px;">${tierLabel}</div><div style="display:flex;flex-wrap:wrap;gap:10px;">${btns}</div></div>`;
      })
      .join("");

    panel.innerHTML = `
      <h3 style="color:#38bdf8;margin-bottom:12px;">🎖️ Unlocked Titles (${playerProfile.unlockedTitles.length}) — Click to Equip</h3>
      <div class="ach-scroll-list">${titlesHtml}</div>
    `;
  } else if (tabName === "backup") {
    panel.innerHTML = `
      <h3 style="color:#38bdf8;margin-bottom:10px;">💾 Save Backup &amp; Restore</h3>
      <p class="subtitle" style="margin-bottom:16px;">Export your encrypted profile file to keep your XP, Medals, Titles, and Cosmetics safe across devices.</p>
      <div class="progress-dl-card" style="max-width:520px;">
        <h4 style="color:var(--accent-light);">🔐 Protected JSON Vault</h4>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;">
          <button type="button" class="primary-btn" onclick="exportProfileJSON()">📥 Export Profile JSON</button>
          <button type="button" class="secondary-btn" onclick="document.getElementById('hubImportFile').click()">📤 Import Profile JSON</button>
          <input type="file" id="hubImportFile" accept=".json" hidden onchange="importProfileJSON(event)" />
        </div>
      </div>
    `;
  } else if (tabName === "help") {
    const isEn =
      typeof window.APP_LANG !== "undefined" && window.APP_LANG === "en";
    panel.innerHTML = `
      <h3 style="color:#fbbf24;margin-bottom:14px;">${isEn ? "❓ Quiz Guide &amp; Rules" : "❓ ක්‍රීඩා මාර්ගෝපදේශය සහ නීති රීති"}</h3>

      <div class="progress-dl-card" style="margin-bottom:14px;border-color:rgba(56,189,248,0.45);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <h4 style="color:#38bdf8;margin:0 0 4px;">🌐 Language Settings / භාෂා සැකසුම්</h4>
            <p class="subtitle" style="font-size:0.82rem;margin:0;">
              ${isEn ? "Active Language:" : "දැනට භාවිතා වන භාෂාව:"} <strong style="color:#fde047;">${isEn ? "English (English Medium)" : "සිංහල (Sinhala Medium)"}</strong>
            </p>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="${!isEn ? "primary-btn" : "secondary-btn"}" style="padding:7px 14px;font-size:0.82rem;" onclick="setAppLanguage('si')">🇱🇰 සිංහල</button>
            <button type="button" class="${isEn ? "primary-btn" : "secondary-btn"}" style="padding:7px 14px;font-size:0.82rem;" onclick="setAppLanguage('en')">🇬🇧 English</button>
          </div>
        </div>
      </div>

      <div class="help-acc-item open">
        <button type="button" class="help-acc-header" onclick="this.parentElement.classList.toggle('open')">
          <span>${isEn ? "🎮 1. Game Modes (Survival, Per-Question &amp; Exam Paper)" : "🎮 1. ක්‍රීඩා මාදිලි 3 (Survival, Per-Question සහ Exam Paper)"}</span>
          <span class="help-acc-arrow">▶</span>
        </button>
        <div class="help-acc-body">
          ${
            isEn
              ? `<ul style="margin:6px 0 0 18px;padding:0;line-height:1.75;">
                   <li><strong>⏱️ Survival Mode (Shared Clock):</strong> One shared countdown timer across all waves. Correct answers add bonus time, wrong answers deduct penalty time, and clearing a wave grants bonus seconds based on accuracy!</li>
                   <li><strong>⚡ Per-Question Mode:</strong> Each question has its own independent timer. When time runs out, it marks as <em>Unanswered</em> and advances automatically.</li>
                   <li><strong>📝 Exam Paper Mode:</strong> Fixed exam wall-clock timer where you can freely jump between questions, flag tough ones for review, and earn up to <strong>1.5× Speed Multiplier XP</strong>!</li>
                 </ul>`
              : `<ul style="margin:6px 0 0 18px;padding:0;line-height:1.75;">
                   <li><strong>⏱️ Survival මාදිලිය (Shared Clock):</strong> සියලුම වට සඳහා පොදු කාල ගණකයක් ක්‍රියාත්මක වේ. නිවැරදි පිළිතුරුවලට අමතර කාලය එකතු වන අතර වැරදි පිළිතුරුවලට කාලය අඩු වේ. වටයක් අවසානයේ නිරවද්‍යතාවය අනුව අමතර කාල ත්‍යාගයක් ලැබේ!</li>
                   <li><strong>⚡ Per-Question මාදිලිය:</strong> සෑම ප්‍රශ්නයකටම වෙනම ස්වාධීන කාලයක් ලැබේ. කාලය අවසන් වුවහොත් <em>පිළිතුරු නොදුන්</em> ලෙස සටහන් වී ඊළඟ ප්‍රශ්නයට යයි.</li>
                   <li><strong>📝 Exam Paper මාදිලිය:</strong> ස්ථාවර විභාග කාලයක් තුළ ඕනෑම ප්‍රශ්නයකට නිදහසේ මාරු වීමටත්, අමාරු ප්‍රශ්න Flag කර තැබීමටත් හැකිය. වේගයෙන් අවසන් කළොත් <strong>1.5× වේග ගුණක XP</strong> ලැබේ!</li>
                 </ul>`
          }
        </div>
      </div>

      <div class="help-acc-item">
        <button type="button" class="help-acc-header" onclick="this.parentElement.classList.toggle('open')">
          <span>${isEn ? "💰 2. Unlimited XP, Medals &amp; Rank Penalty Rules" : "💰 2. අසීමිත XP, පදක්කම් සහ Rank Penalty නීති"}</span>
          <span class="help-acc-arrow">▶</span>
        </button>
        <div class="help-acc-body">
          ${
            isEn
              ? `<ul style="margin:6px 0 0 18px;padding:0;line-height:1.75;">
                   <li><strong>🏅 Wave Medals (Max 10):</strong> Select <strong>10+ Topics</strong> and clear a wave with <strong>90%+ Accuracy</strong> to earn <strong>+1 Wave Medal</strong> for In-Quiz Lifelines.</li>
                   <li><strong>🎖️ Rank Medals (Unlimited):</strong> From <strong>Veteran League</strong> upward, clearing waves with <strong>10+ Topics &amp; 90%+ Accuracy</strong> awards <strong>25 to 400+ Rank Medals</strong> per wave with no upper cap!</li>
                   <li><strong>📉 Dynamic Rank Penalty &amp; Unanswered Deduction:</strong> Each rank requires a minimum accuracy threshold (from <strong>20% in Rookie</strong> up to <strong>85% in Grand Master III</strong>). Falling below your rank's threshold or skipping/timing out on questions deducts XP.</li>
                   <li><strong>👑 Grand Master III Endgame (10,000+ XP):</strong> Above 10,000 XP, you must achieve <strong>95%+ Accuracy</strong> to gain further XP!</li>
                 </ul>`
              : `<ul style="margin:6px 0 0 18px;padding:0;line-height:1.75;">
                   <li><strong>🏅 Wave පදක්කම් (උපරිම 10):</strong> <strong>පාඩම් 10ක් හෝ ඊට වැඩියෙන්</strong> තෝරා <strong>90%+ නිරවද්‍යතාවයකින්</strong> වටයක් අවසන් කළ විට In-Quiz Lifelines සඳහා <strong>+1 Wave පදක්කමක්</strong> ලැබේ.</li>
                   <li><strong>🎖️ Rank පදක්කම් (අසීමිතයි):</strong> <strong>Veteran League</strong> සිට ඉහළට පාඩම් 10+ සහ 90%+ නිරවද්‍යතාවයෙන් වට අවසන් කරන විට <strong>Rank පදක්කම් 25 සිට 400+ දක්වා</strong> අසීමිතව උපයා ගත හැක!</li>
                   <li><strong>📉 Rank Penalty සහ Unanswered අඩු කිරීම්:</strong> සෑම Rank එකකටම අවම නිරවද්‍යතා සීමාවක් ඇත (<strong>Rookie 20%</strong> සිට <strong>Grand Master III 85%</strong> දක්වා). එම සීමාවට වඩා අඩු වුවහොත් හෝ ප්‍රශ්න මඟහැරියොත් XP අඩු වේ.</li>
                   <li><strong>👑 Grand Master III (10,000+ XP):</strong> 10,000 XP පසු කළ පසු තවදුරටත් XP ලබා ගැනීමට <strong>95%+ නිරවද්‍යතාවයක්</strong> අවශ්‍ය වේ!</li>
                 </ul>`
          }
        </div>
      </div>

      <div class="help-acc-item">
        <button type="button" class="help-acc-header" onclick="this.parentElement.classList.toggle('open')">
          <span>${isEn ? "🆘 3. In-Quiz Lifelines &amp; Cooldowns" : "🆘 3. ප්‍රශ්න අතරතුර භාවිතා කළ හැකි Lifelines"}</span>
          <span class="help-acc-arrow">▶</span>
        </button>
        <div class="help-acc-body">
          ${
            isEn
              ? `<ul style="margin:6px 0 0 18px;padding:0;line-height:1.75;">
                   <li><strong>⏳ Time Boost (1 🏅):</strong> Unlocks after spending the penalty-time cooldown on a question (or immediately when remaining time drops below 30s). Adds <strong>3× Penalty Time</strong> to your clock!</li>
                   <li><strong>✂️ 50 / 50 (1 🏅):</strong> Unlocks after 10s on a question and removes <strong>2 wrong options</strong>.</li>
                   <li><strong>🔄 Switch Question (1 🏅):</strong> Unlocks after the bonus-time cooldown and replaces the current question with a brand-new problem from the same topic.</li>
                 </ul>`
              : `<ul style="margin:6px 0 0 18px;padding:0;line-height:1.75;">
                   <li><strong>⏳ Time Boost (1 🏅):</strong> ප්‍රශ්නයක් මත අදාළ තත්පර ගණන ගත වූ පසු (හෝ ඉතිරි කාලය තත්පර 30ට වඩා අඩු වූ විට) සක්‍රීය වේ. ඔබේ කාලයට <strong>Penalty කාලය මෙන් 3 ගුණයක්</strong> එකතු කරයි!</li>
                   <li><strong>✂️ 50 / 50 (1 🏅):</strong> ප්‍රශ්නයට තත්පර 10ක් ගත වූ පසු සක්‍රීය වී <strong>වැරදි පිළිතුරු 2ක් ඉවත් කරයි</strong>.</li>
                   <li><strong>🔄 Switch Q (1 🏅):</strong> Bonus කාලය ගත වූ පසු සක්‍රීය වී එම පාඩමෙන්ම <strong>අලුත් ප්‍රශ්නයක්</strong> ලබා දෙයි.</li>
                 </ul>`
          }
        </div>
      </div>

      <div class="help-acc-item">
        <button type="button" class="help-acc-header" onclick="this.parentElement.classList.toggle('open')">
          <span>${isEn ? "🎮 4. 7-Day Chill Brain Mini-Games" : "🎮 4. දින 7 මොළය සැහැල්ලු කරන Mini-Games"}</span>
          <span class="help-acc-arrow">▶</span>
        </button>
        <div class="help-acc-body">
          ${
            isEn
              ? `Sign in with Google to unlock a rotating daily math/logic mini-game in the Lobby! Win up to <strong>3 times per day</strong> to earn <strong>+100 🎖️ Rank Medals</strong> per win without any exam pressure.`
              : `Google ගිණුමෙන් පිවිසුණු විට මුල් පිටුවේ (Lobby) දිනපතා මාරු වන ගණිත හා තර්කන Mini-Game එකක් විවෘත වේ! දිනකට <strong>3 වතාවක් දක්වා</strong> ජයග්‍රහණය කර සෑම ජයග්‍රහණයකටම <strong>+100 🎖️ Rank පදක්කම්</strong> දිනා ගත හැක.`
          }
        </div>
      </div>
    `;
  } else if (tabName === "path") {
    const streakPct = Math.min(
      100,
      Math.round((playerProfile.streakDays / 30) * 100),
    );
    const rankPct = Math.min(100, Math.round((playerProfile.xp / 10000) * 100));
    const lastBonusDay = playerProfile.claimedBonusStreakDay || 30;
    const bonusDaysReady =
      playerProfile.streakDays > lastBonusDay
        ? playerProfile.streakDays - lastBonusDay
        : 0;

    const hasReadyStreak =
      STREAK_NODES.some(
        (n) =>
          !playerProfile.claimedStreaks.includes(n.day) &&
          playerProfile.streakDays >= n.day,
      ) || bonusDaysReady > 0;

    const claimCls = hasReadyStreak
      ? "primary-btn claim-btn-ready"
      : "primary-btn claim-btn-idle";

    const streakNodesHtml = STREAK_NODES.map((n) => {
      const claimed = playerProfile.claimedStreaks.includes(n.day);
      const ready = !claimed && playerProfile.streakDays >= n.day;
      const stTxt = claimed ? "✅ Claimed" : ready ? "✨ Ready!" : "🔒 Locked";
      const stCol = claimed ? "#34d399" : ready ? "#fbbf24" : "#64748b";
      return `<div class="path-node-card ${claimed ? "claimed" : ready ? "ready" : ""}"><strong>${n.label}</strong><div style="margin:6px 0;color:#cbd5e1;">${n.reward}</div><span style="font-size:0.75rem;color:${stCol};">${stTxt}</span></div>`;
    }).join("");

    const bonusNodeHtml = `
      <div class="path-node-card ${bonusDaysReady > 0 ? "ready" : playerProfile.streakDays >= 30 ? "claimed" : ""}">
        <strong>Day 30+ (Each Day)</strong>
        <div style="margin:6px 0;color:#cbd5e1;">+100 🎖️ &amp; +1 🏅</div>
        <span style="font-size:0.75rem;color:${bonusDaysReady > 0 ? "#fbbf24" : playerProfile.streakDays >= 30 ? "#34d399" : "#64748b"};">
          ${bonusDaysReady > 0 ? `✨ ${bonusDaysReady}d Ready!` : playerProfile.streakDays >= 30 ? "✅ Active Daily" : "🔒 Unlocks Day 31"}
        </span>
      </div>
    `;

    const curRankId = getCurrentRankInfo().current.id;
    const rankNodesHtml = RANK_TIERS.map((r) => {
      const unlocked = playerProfile.xp >= r.minXp;
      const isCur = r.id === curRankId;
      return `<div class="path-node-card ${unlocked ? "claimed" : ""} ${isCur ? "current-rank" : ""}">${getRankSVG(r.league, r.div, 38)}<div style="font-weight:700;margin-top:4px;">${r.name}</div><div style="font-size:0.74rem;color:#94a3b8;">${r.minXp} XP</div></div>`;
    }).join("");

    panel.innerHTML = `
      <div class="path-section">
        <div class="path-header">
          <h3 style="color:#fbbf24;margin:0;">${
            playerProfile.streakDays >= 30
              ? `🔥 Golden Streak Completed! (Current: ${playerProfile.streakDays} Days | 🏆 Best: ${Math.max(playerProfile.streakDays, playerProfile.longestStreak || 0)} Days)`
              : `🔥 30-Day Golden Streak Path (${playerProfile.streakDays}/30 Days) — 🏆 Best: ${Math.max(playerProfile.streakDays, playerProfile.longestStreak || 0)} Days`
          }</h3>
          <button type="button" class="${claimCls}" ${hasReadyStreak ? "" : "disabled"} style="padding:7px 16px;font-size:0.86rem;" onclick="claimAllStreaks()">CLAIM ALL</button>
        </div>
        <div class="path-track-scroll"><div class="path-cards-row">${streakNodesHtml}${bonusNodeHtml}</div></div>
        <div class="path-progress-bar"><div class="path-progress-fill" style="width:${streakPct}%;"></div></div>
      </div>
      <div class="path-section" style="border-color:rgba(56,189,248,0.4);">
        <div class="path-header"><h3 style="color:#38bdf8;margin:0;">🏆 18-Tier Rank Ladder (${playerProfile.xp} / 10,000 XP)</h3></div>
        <div class="path-track-scroll"><div class="path-cards-row">${rankNodesHtml}</div></div>
        <div class="path-progress-bar"><div class="path-progress-fill" style="width:${rankPct}%;background:linear-gradient(90deg,#10b981,#38bdf8);"></div></div>
      </div>
    `;
  } else if (tabName === "shop") {
    renderShopCategory("avatars");
  } else if (tabName === "achievements") {
    window.renderAchCategory = function (cat) {
      const list =
        cat === "hidden" ? HIDDEN_ACHIEVEMENTS : REGULAR_ACHIEVEMENTS;
      const cardsHtml = list
        .map((a) => {
          const unlocked = playerProfile.unlockedAchievements.includes(a.id);
          const isHid = cat === "hidden";
          return `<div class="ach-card ${unlocked ? "unlocked" : isHid ? "hidden-mystery" : ""}">
            <div>
              <strong>${unlocked ? "★ " + a.name : isHid ? "❓ Secret Achievement" : "🔒 " + a.name}</strong>
              <p class="subtitle" style="margin:2px 0 0;font-size:0.84rem;">${unlocked || !isHid ? a.desc || a.clue : a.clue}</p>
            </div>
            <span class="badge-pill">${unlocked || !isHid ? "+" + a.medals + " 🎖️" : "???"}</span>
          </div>`;
        })
        .join("");

      panel.innerHTML = `
        <h3 style="color:#fbbf24;margin-bottom:12px;">🏆 Achievements (${playerProfile.unlockedAchievements.length} / 41 Total)</h3>
        <div class="rpg-sub-tabs" style="margin-bottom:14px;">
          <button type="button" class="rpg-tab-btn ${cat === "regular" ? "active" : ""}" onclick="renderAchCategory('regular')">🏆 Regular (${REGULAR_ACHIEVEMENTS.filter((a) => playerProfile.unlockedAchievements.includes(a.id)).length} / 31)</button>
          <button type="button" class="rpg-tab-btn ${cat === "hidden" ? "active" : ""}" onclick="renderAchCategory('hidden')">🕵️ Hidden (${HIDDEN_ACHIEVEMENTS.filter((a) => playerProfile.unlockedAchievements.includes(a.id)).length} / 10)</button>
        </div>
        <div class="ach-scroll-list">${cardsHtml}</div>
      `;
    };
    renderAchCategory("regular");
  } else if (tabName === "gifts") {
    const active =
      playerProfile.activeGiftCode &&
      playerProfile.activeGiftCode.expiresAt > Date.now()
        ? playerProfile.activeGiftCode
        : null;
    const hrsLeft = active
      ? Math.max(1, Math.round((active.expiresAt - Date.now()) / 3600000))
      : 0;
    const activeHtml = active
      ? `<div class="gift-drop-banner"><div class="gift-drop-title">⏳ Active 24-Hour Mystery Code</div><div class="gift-code-pill" style="display:inline-block;margin:8px 0;">${active.code}</div><div style="font-size:0.82rem;color:#cbd5e1;">Expires in ${hrsLeft} hours</div></div>`
      : "";

    panel.innerHTML = `
      <h3 style="color:#e879f9;margin-bottom:12px;">🎁 Mystery Gift Vault</h3>
      ${activeHtml}
      <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;">
        <input type="text" id="giftCodeInput" placeholder="Enter Gift Code..." style="flex:1;min-width:200px;background:#0f172a;color:#fde047;border:1px solid #475569;border-radius:8px;padding:10px 14px;font-family:monospace;font-size:1.05rem;text-transform:uppercase;" />
        <button type="button" class="primary-btn" onclick="redeemGiftCode()">Get Your Reward 🎁</button>
      </div>
      <p id="giftClaimMsg" style="margin-top:10px;font-weight:700;"></p>
      <div id="creatorGiftInboxList"></div>

    `;
    if (typeof renderGiftInboxSection === "function") renderGiftInboxSection();
  } else if (tabName === "history") {
    const runsHtml =
      playerProfile.recentRuns.length === 0
        ? `<p style="color:#94a3b8;">No completed runs yet. Play a challenge to record history!</p>`
        : playerProfile.recentRuns
            .map((r, i) => {
              const xpSign = r.xpDelta >= 0 ? `+${r.xpDelta}` : `${r.xpDelta}`;
              const xpColor = r.xpDelta < 0 ? "#f87171" : "var(--accent)";
              return `<div class="ach-card">
                <div>
                  <strong>Run #${i + 1} (${r.preset.toUpperCase()})</strong> — Score: ${r.score} (${r.accuracy}%) | Waves: ${r.waves}
                  <div class="subtitle" style="font-size:0.8rem;">${r.date}</div>
                </div>
                <span class="badge-pill" style="color:${xpColor};border-color:${xpColor};">${xpSign} XP</span>
              </div>`;
            })
            .join("");

    panel.innerHTML = `<h3 style="color:#38bdf8;margin-bottom:14px;">📜 Recent Match Reports (Last 10)</h3><div class="ach-scroll-list">${runsHtml}</div>`;
  } else if (
    tabName === "leaderboard" &&
    typeof renderLeaderboardTab === "function"
  ) {
    renderLeaderboardTab(panel);
  } else if (
    tabName === "developer" &&
    typeof renderDeveloperTab === "function"
  ) {
    renderDeveloperTab(panel);
  }
}

// =========================================================
// PROFILE_UI.JS — PART 5A: SHOP RENDERER & STREAK CLAIM
// =========================================================
window.renderShopCategory = function (cat) {
  const panel = document.getElementById("hubContentPanel");
  const leagueOrder = {
    rookie: 1,
    veteran: 2,
    pro: 3,
    master: 4,
    legend: 5,
    gm: 6,
  };
  const curOrder = leagueOrder[getCurrentRankInfo().current.league] || 1;

  const tabsHtml = `
    <div class="rpg-tabs">
      <button type="button" class="rpg-tab-btn ${cat === "avatars" ? "active" : ""}" onclick="renderShopCategory('avatars')">🖼️ Avatars</button>
      <button type="button" class="rpg-tab-btn ${cat === "emblems" ? "active" : ""}" onclick="renderShopCategory('emblems')">🛡️ Emblems</button>
      <button type="button" class="rpg-tab-btn ${cat === "auras" ? "active" : ""}" onclick="renderShopCategory('auras')">✨ Emblem Auras</button>
      <button type="button" class="rpg-tab-btn ${cat === "themes" ? "active" : ""}" onclick="renderShopCategory('themes')">🎨 Themes</button>
      <button type="button" class="rpg-tab-btn ${cat === "backgrounds" ? "active" : ""}" onclick="renderShopCategory('backgrounds')">🌌 Backgrounds</button>
      <button type="button" class="rpg-tab-btn ${cat === "fonts" ? "active" : ""}" onclick="renderShopCategory('fonts')">🔤 Fonts</button>
      <button type="button" class="rpg-tab-btn ${cat === "textEffects" ? "active" : ""}" onclick="renderShopCategory('textEffects')">💫 Name Effects</button>
    </div>
  `;

  const ownedMap = {
    avatars: "ownedAvatars",
    auras: "ownedAuras",
    themes: "ownedThemes",
    fonts: "ownedFonts",
    textEffects: "ownedEffects",
    emblems: "ownedEmblems",
    backgrounds: "ownedBgs",
  };
  const eqMap = {
    avatars: "equippedAvatar",
    auras: "equippedAura",
    themes: "equippedTheme",
    fonts: "equippedFont",
    textEffects: "equippedEffect",
    emblems: "equippedEmblem",
    backgrounds: "equippedBg",
  };

  const itemsHtml = SHOP_ITEMS[cat]
    .map((item) => {
      const owned = playerProfile[ownedMap[cat]].includes(item.id);
      const equipped = playerProfile[eqMap[cat]] === item.id;
      const rankUnlocked = curOrder >= (leagueOrder[item.reqLeague] || 1);

      let btnHtml = "";
      if (equipped) {
        btnHtml = `<span style="color:var(--accent-light);font-weight:700;font-size:0.84rem;">✔ Equipped</span>`;
      } else if (owned) {
        btnHtml = `<button type="button" class="mini-btn" onclick="equipShopItem('${cat}','${item.id}')">Equip</button>`;
      } else if (!rankUnlocked) {
        btnHtml = `<span style="color:#94a3b8;font-size:0.8rem;">🔒 ${item.reqLeague.toUpperCase()}</span>`;
      } else {
        btnHtml = `<button type="button" class="primary-btn" style="padding:6px 12px;font-size:0.82rem;" onclick="buyShopItem('${cat}','${item.id}',${item.cost})">${item.cost} 🎖️</button>`;
      }

      return `<div class="shop-card ${equipped ? "equipped" : !rankUnlocked && !owned ? "rank-locked" : ""}">
      <div><strong class="${cat === "fonts" ? "font-preview-label" : ""}" style="${cat === "fonts" ? `--preview-font:${item.family};` : ""}">${item.label ? item.label + " — " : ""}${item.name}</strong>
<div style="font-size:0.76rem;color:#94a3b8;">Req: ${item.reqLeague.toUpperCase()}</div></div>
      ${btnHtml}
    </div>`;
    })
    .join("");

  const rgbPicker =
    cat === "themes" && playerProfile.ownedThemes.includes("theme_rgb")
      ? `<div style="margin-bottom:10px;">Custom RGB Color: <input type="color" value="${playerProfile.customRgb}" onchange="playerProfile.customRgb=this.value;saveProfile();" /></div>`
      : "";

  panel.innerHTML = `${tabsHtml}${rgbPicker}<div class="shop-grid">${itemsHtml}</div>`;
};

window.buyShopItem = function (cat, id, cost) {
  if (typeof fbAuth === "undefined" || !fbAuth.currentUser)
    return alert("🔐 Sign in with Google to unlock Rewards, Shop & Titles!");

  if (playerProfile.rankMedals < cost)
    return alert("Not enough Rank Medals 🎖️!");
  const ownedMap = {
    avatars: "ownedAvatars",
    auras: "ownedAuras",
    themes: "ownedThemes",
    fonts: "ownedFonts",
    textEffects: "ownedEffects",
    emblems: "ownedEmblems",
    backgrounds: "ownedBgs",
  };
  playerProfile.rankMedals -= cost;
  playerProfile[ownedMap[cat]].push(id);
  equipShopItem(cat, id);
};

window.equipShopItem = function (cat, id) {
  if (typeof fbAuth === "undefined" || !fbAuth.currentUser)
    return alert("🔐 Sign in with Google to unlock Rewards, Shop & Titles!");
  const prevScroll = document.querySelector(".shop-grid")?.scrollTop || 0;
  const eqMap = {
    avatars: "equippedAvatar",
    auras: "equippedAura",
    themes: "equippedTheme",
    fonts: "equippedFont",
    textEffects: "equippedEffect",
    emblems: "equippedEmblem",
    backgrounds: "equippedBg",
  };
  playerProfile[eqMap[cat]] = id;
  saveProfile();
  renderShopCategory(cat);
  const newGrid = document.querySelector(".shop-grid");
  if (newGrid) newGrid.scrollTop = prevScroll;
};

window.equipTitle = function (title) {
  if (typeof fbAuth === "undefined" || !fbAuth.currentUser)
    return alert("🔐 Sign in with Google to unlock Rewards, Shop & Titles!");
  playerProfile.equippedTitle = title;
  if (playerProfile.newTitles) {
    playerProfile.newTitles = playerProfile.newTitles.filter(
      (t) => t !== title,
    );
  }
  saveProfile();
  renderHubTab("titles");
};

window.claimAllStreaks = function () {
  if (typeof fbAuth === "undefined" || !fbAuth.currentUser)
    return alert("🔐 Sign in with Google to unlock Rewards, Shop & Titles!");

  let claimedAny = false;
  STREAK_NODES.forEach((n) => {
    if (
      !playerProfile.claimedStreaks.includes(n.day) &&
      playerProfile.streakDays >= n.day
    ) {
      playerProfile.claimedStreaks.push(n.day);

      if (n.title) grantNewTitle(n.title);
      if (n.aura && !playerProfile.ownedAuras.includes(n.aura))
        playerProfile.ownedAuras.push(n.aura);
      if (n.effect && !playerProfile.ownedEffects.includes(n.effect))
        playerProfile.ownedEffects.push(n.effect);
      claimedAny = true;
    }
  });

  const lastBonusDay = playerProfile.claimedBonusStreakDay || 30;
  if (playerProfile.streakDays > lastBonusDay) {
    const extraDays = playerProfile.streakDays - lastBonusDay;
    playerProfile.rankMedals = playerProfile.rankMedals + extraDays * 100;
    playerProfile.waveMedals = Math.min(
      10,
      playerProfile.waveMedals + extraDays * 1,
    );
    playerProfile.claimedBonusStreakDay = playerProfile.streakDays;
    claimedAny = true;
  }

  if (claimedAny) {
    saveProfile();
    renderHubTab("path");
  }
};

// =========================================================
// PROFILE_UI.JS — PART 5B: GIFT REDEEM & JSON BACKUP
// =========================================================

window.showGiftClaimToast2s = function (titleTxt, detailTxt) {
  const old = document.getElementById("giftClaimFlashBox");
  if (old) old.remove();
  const box = document.createElement("div");
  box.id = "giftClaimFlashBox";
  box.className = "gift-claim-flash";
  box.innerHTML = `<div style="font-size:2.2rem;margin-bottom:4px;">🎁✨</div><div style="font-size:1.1rem;font-weight:800;color:var(--accent-light);margin-bottom:4px;">${titleTxt}</div><div style="font-size:0.88rem;color:#cbd5e1;">${detailTxt}</div>`;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2150);
};

window.redeemGiftCode = async function () {
  if (typeof fbAuth === "undefined" || !fbAuth.currentUser)
    return alert("🔐 Sign in with Google to unlock Rewards, Shop & Titles!");

  const input = document.getElementById("giftCodeInput");
  const msg = document.getElementById("giftClaimMsg");
  const code = (input?.value || "").trim().toUpperCase();
  if (!code) return;
  if (
    typeof _decodeSecretToken === "function" &&
    code === _decodeSecretToken(_ENC_DEV_KEY)
  ) {
    if (typeof openCreator5StepVault === "function") openCreator5StepVault();
    return;
  }

  // 1. Check 3 Exclusive Creator Codes (Zero XP + Wave Medal Overflow Allowed!)
  if (CREATOR_CODES[code] && !playerProfile.usedGiftCodes.includes(code)) {
    const cc = CREATOR_CODES[code];
    playerProfile.usedGiftCodes.push(code);
    playerProfile.rankMedals = playerProfile.rankMedals + cc.rankMedals;
    playerProfile.waveMedals += cc.waveMedals; // Overflow allowed above 10!
    playerProfile.giftCodesClaimed += 1;

    if (cc.unlockAllCosmetics) {
      playerProfile.ownedAuras = SHOP_ITEMS.auras.map((i) => i.id);
      playerProfile.ownedEffects = SHOP_ITEMS.textEffects.map((i) => i.id);
      playerProfile.ownedThemes = SHOP_ITEMS.themes.map((i) => i.id);
      if (SHOP_ITEMS.backgrounds)
        playerProfile.ownedBgs = SHOP_ITEMS.backgrounds.map((i) => i.id);
    }
    if (
      cc.grantItems.aura &&
      !playerProfile.ownedAuras.includes(cc.grantItems.aura)
    ) {
      playerProfile.ownedAuras.push(cc.grantItems.aura);
    }
    if (
      cc.grantItems.effect &&
      !playerProfile.ownedEffects.includes(cc.grantItems.effect)
    ) {
      playerProfile.ownedEffects.push(cc.grantItems.effect);
    }
    if (
      cc.grantItems.theme &&
      !playerProfile.ownedThemes.includes(cc.grantItems.theme)
    ) {
      playerProfile.ownedThemes.push(cc.grantItems.theme);
    }
    if (
      cc.grantItems.bg &&
      !playerProfile.ownedBgs.includes(cc.grantItems.bg)
    ) {
      playerProfile.ownedBgs.push(cc.grantItems.bg);
    }

    if (cc.grantItems.title) grantNewTitle(cc.grantItems.title);

    saveProfile();
    msg.style.color = "#34d399";
    msg.textContent = `🎉 ${cc.label} Unlocked! +${cc.rankMedals} 🎖️, +${cc.waveMedals} 🏅 (Overflow Enabled) & Exclusive Cosmetics!`;
    if (typeof showGiftClaimToast2s === "function")
      showGiftClaimToast2s("Mystery Gift Claimed!", msg.textContent);

    return;
  }

  // 2. Check Active 24-Hour Earned RNG Gift Code (Wave Medal Overflow Allowed!)
  const active = playerProfile.activeGiftCode;
  if (active && active.code === code && active.expiresAt > Date.now()) {
    playerProfile.usedGiftCodes.push(code);
    playerProfile.activeGiftCode = null;
    playerProfile.giftCodesClaimed += 1;

    const wGain = Math.random() < 0.5 ? 1 : 2;
    const rGain = Math.floor(Math.random() * 301) + 200;
    playerProfile.waveMedals += wGain; // Overflow allowed above 10!
    playerProfile.rankMedals = playerProfile.rankMedals + rGain;

    let bonusTxt = "";
    if (Math.random() < 0.01) {
      const locked = SHOP_ITEMS.auras.filter(
        (a) => !playerProfile.ownedAuras.includes(a.id),
      );
      if (locked.length > 0) {
        const pick = locked[Math.floor(Math.random() * locked.length)];
        playerProfile.ownedAuras.push(pick.id);
        bonusTxt = ` + 🌟 ULTRA-RARE UNLOCK: ${pick.name}!`;
      }
    }

    saveProfile();
    msg.style.color = "#fde047";
    msg.textContent = `🎁 Claimed! +${wGain} 🏅 Wave Medals & +${rGain} 🎖️ Rank Medals${bonusTxt}`;
    return;
  }
  if (typeof tryRedeemCloudGiftCode === "function") {
    const claimedCloud = await tryRedeemCloudGiftCode(code, msg);
    if (claimedCloud) return;
  }

  msg.style.color = "#f87171";
  msg.textContent = "❌ Invalid or Expired Gift Code!";
};

window.exportProfileJSON = function () {
  saveProfile();
  const blob = new Blob([JSON.stringify(playerProfile, null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${playerProfile.name.replace(/\s+/g, "_")}_AL_Maths_Profile.json`;
  a.click();
};

window.importProfileJSON = function (e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(ev.target.result);
      const truth = decodeSchemaKey(parsed.schemaVersion);
      if (!truth) {
        alert("🚨 Invalid or corrupted save signature! Import rejected.");
        return;
      }
      const isTampered =
        parsed.xp !== truth.xp ||
        parsed.waveMedals !== truth.waveMedals ||
        parsed.rankMedals !== truth.rankMedals ||
        parsed.totalFaced !== truth.totalFaced ||
        parsed.totalCorrect !== truth.totalCorrect ||
        parsed.totalWaves !== truth.totalWaves ||
        parsed.streakDays !== truth.streakDays;

      if (isTampered) {
        triggerCheatRestoreModal(parsed, truth);
        return;
      }

      playerProfile = { ...structuredClone(DEFAULT_PROFILE), ...parsed };
      saveProfile();
      renderHubTab("profile");
      alert("✅ Profile Restored Successfully!");
    } catch {
      alert("❌ Invalid JSON Profile File!");
    }
  };
  reader.readAsText(file);
};
// =========================================================
// PROFILE_UI.JS — PART 5C: LOBBY & HUB EVENT LISTENERS
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  renderAllHUDs();
  setupLifelineClicks();

  const lobby = document.getElementById("lobbyScreen");
  const hub = document.getElementById("profileHubScreen");
  const appBox = document.getElementById("mainAppContainer");

  if (lobby) lobby.hidden = false;
  if (hub) hub.hidden = true;
  if (appBox) appBox.hidden = true;

  document.getElementById("lobbyProfileHud")?.addEventListener("click", () => {
    lobby.hidden = true;
    hub.hidden = false;
    renderHubTab("profile");
  });

  document.getElementById("lobbyStreakBtn")?.addEventListener("click", () => {
    lobby.hidden = true;
    hub.hidden = false;
    renderHubTab("path");
  });

  document.getElementById("backToLobbyBtn")?.addEventListener("click", () => {
    hub.hidden = true;
    lobby.hidden = false;
    renderAllHUDs();
  });

  document.getElementById("homeStartQuizBtn")?.addEventListener("click", () => {
    window._runLifelines = { boost: false, f5050: false, sw: false };
    window._hadClutchRecovery = false;
    lobby.hidden = true;
    appBox.hidden = false;
  });

  document
    .getElementById("wizardBackLobbyBtn")
    ?.addEventListener("click", () => {
      appBox.hidden = true;
      lobby.hidden = false;
      renderAllHUDs();
    });

  document.getElementById("goHomeBtn")?.addEventListener("click", () => {
    document.title = "A/L Combined Maths Quiz";
    appBox.hidden = true;
    document.getElementById("resultScreen").hidden = true;
    document.getElementById("startScreen").hidden = false;
    lobby.hidden = false;
    renderAllHUDs();
  });

  document.getElementById("editNameBtn")?.addEventListener("click", () => {
    if (typeof fbAuth === "undefined" || !fbAuth.currentUser) {
      return alert(
        "🔐 Please sign in with Google first to set your Player Name & claim +1,500 🎖️!",
      );
    }

    const isFree = !playerProfile.freeNameUsed;

    if (isFree) {
      const newName = prompt(
        "🎁 First Name Change is FREE! Enter your Player Name (Max 20 chars):",
        playerProfile.name,
      );
      if (newName && newName.trim()) {
        playerProfile.name = newName.trim().slice(0, 20);
        playerProfile.freeNameUsed = true;
        saveProfile();
      }
      return;
    }

    if (playerProfile.rankMedals < 2000) {
      alert(
        `❌ Free name change already used!\nYou need 2,000 🎖️ Rank Medals to rename your profile (Current: ${playerProfile.rankMedals} 🎖️).`,
      );
      return;
    }

    const newName = prompt(
      "✏️ Rename Profile (Cost: 2,000 🎖️ Rank Medals)\nEnter your new Player Name:",
      playerProfile.name,
    );
    if (newName && newName.trim() && newName.trim() !== playerProfile.name) {
      if (
        confirm(
          `Confirm spending 2,000 🎖️ Rank Medals to rename to "${newName.trim().slice(0, 20)}"?`,
        )
      ) {
        playerProfile.rankMedals -= 2000;
        playerProfile.name = newName.trim().slice(0, 20);
        playerProfile.freeNameUsed = true;
        saveProfile();
      }
    }
  });

  document.querySelectorAll(".hub-nav-item[data-hubtab]").forEach((btn) => {
    btn.addEventListener("click", () => renderHubTab(btn.dataset.hubtab));
  });

  document
    .getElementById("revealGiftCodeBtn")
    ?.addEventListener("click", () => {
      if (!window._pendingGiftCode) return;
      playerProfile.activeGiftCode = {
        code: window._pendingGiftCode,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000,
        revealed: true,
      };
      saveProfile();
      document.getElementById("giftCodeBlurBox").classList.remove("blurred");
      document.getElementById("revealGiftCodeBtn").hidden = true;
      document.getElementById("copyGiftCodeBtn").hidden = false;
    });

  document.getElementById("copyGiftCodeBtn")?.addEventListener("click", () => {
    if (!window._pendingGiftCode) return;
    navigator.clipboard.writeText(window._pendingGiftCode);
    document.getElementById("copyGiftCodeBtn").textContent = "Copied! ✅";
  });

  document.getElementById("closeRankUpBtn")?.addEventListener("click", () => {
    document.getElementById("rankUpOverlay").hidden = true;
  });
});

function setupLifelineClicks() {
  // 1. TIME BOOST (3x Penalty Time, Max 120s)
  document.getElementById("lifeBoostBtn")?.addEventListener("click", () => {
    if (playerProfile.waveMedals < 1 || window._runLifelines.boost) return;
    if (typeof timeLeft === "undefined") return;

    const pen = Math.max(
      5,
      parseInt(document.getElementById("penaltyTimeInput")?.value, 10) || 10,
    );
    const addSec = Math.min(120, Math.max(15, pen * 3));

    playerProfile.waveMedals -= 1;
    window._runLifelines.boost = true;
    saveProfile();

    timeLeft += addSec;
    if (typeof updateTimerUI === "function") updateTimerUI();
    if (typeof showBonusPopup === "function")
      showBonusPopup(`+${addSec}s ⏳`, "#38bdf8");
  });

  // 2. 50 / 50 (Removes 2 Wrong Options using quizQuestions[currentIndex])
  document.getElementById("life5050Btn")?.addEventListener("click", () => {
    if (playerProfile.waveMedals < 1 || window._runLifelines.f5050) return;
    const qObj =
      typeof quizQuestions !== "undefined" ? quizQuestions[currentIndex] : null;
    if (!qObj) return;

    const btns = Array.from(
      document.querySelectorAll("#optionsContainer .option-btn"),
    );
    const wrongBtns = btns.filter(
      (b) => !b.disabled && b.innerText.trim() !== String(qObj.answer).trim(),
    );
    if (wrongBtns.length < 2) return;

    playerProfile.waveMedals -= 1;
    window._runLifelines.f5050 = true;
    saveProfile();

    wrongBtns
      .sort(() => Math.random() - 0.5)
      .slice(0, 2)
      .forEach((b) => {
        b.disabled = true;
        b.style.opacity = "0.22";
        b.style.pointerEvents = "none";
      });
  });

  // 3. SWITCH QUESTION (Replaces quizQuestions[currentIndex] with a fresh question)
  document.getElementById("lifeSwitchBtn")?.addEventListener("click", () => {
    if (playerProfile.waveMedals < 1 || window._runLifelines.sw) return;
    if (
      typeof quizQuestions === "undefined" ||
      typeof loadQuestion !== "function"
    )
      return;

    const curTopic = quizQuestions[currentIndex]?.topic;
    if (
      curTopic &&
      typeof TOPIC_GENERATORS !== "undefined" &&
      TOPIC_GENERATORS[curTopic]
    ) {
      let nextQ = TOPIC_GENERATORS[curTopic]();
      if (nextQ.question === quizQuestions[currentIndex].question) {
        nextQ = TOPIC_GENERATORS[curTopic]();
      }
      quizQuestions[currentIndex] = nextQ;
    }

    playerProfile.waveMedals -= 1;
    window._runLifelines.sw = true;
    saveProfile();

    _qElapsed = 0;
    loadQuestion();
  });
}

// =========================================================
// LIVE CANVAS BACKGROUND ENGINE & SHOP EQUIP OVERRIDE
// =========================================================
window.equipShopItem = function (cat, id) {
  const prevScroll = document.querySelector(".shop-grid")?.scrollTop || 0;
  const eqMap = {
    avatars: "equippedAvatar",
    emblems: "equippedEmblem",
    auras: "equippedAura",
    themes: "equippedTheme",
    fonts: "equippedFont",
    textEffects: "equippedEffect",
    backgrounds: "equippedBg",
  };
  if (eqMap[cat]) playerProfile[eqMap[cat]] = id;
  saveProfile();
  renderShopCategory(cat);
  const newGrid = document.querySelector(".shop-grid");
  if (newGrid) newGrid.scrollTop = prevScroll;
};
// =========================================================
// LIVE WALLPAPER CANVAS ENGINE (12 DISTINCT LIVE EFFECTS)
// =========================================================
// =========================================================
// FINAL VIBRANT WALLPAPERS & 3D RAINDROP CANVAS ENGINE
// =========================================================
// =========================================================
// FINAL COSMETICS + LIVE WALLPAPER CANVAS ENGINE (COMPLETE)
// =========================================================
// =========================================================
// PART A: COSMETICS & WALLPAPER ENGINE (MODES 1 - 5)
// =========================================================
// =========================================================
// FINAL COSMETICS + CLEAN NEON STRIP & LIVE CANVAS ENGINE
// =========================================================
window.applyCosmetics = function () {
  const themeObj =
    SHOP_ITEMS.themes.find((t) => t.id === playerProfile.equippedTheme) ||
    SHOP_ITEMS.themes[0];
  const accent =
    themeObj.id === "theme_rgb" ? playerProfile.customRgb : themeObj.accent;
  document.documentElement.style.setProperty("--accent", accent);
  document.documentElement.style.setProperty("--accent-light", accent);
  document.documentElement.style.setProperty("--accent-glow", `${accent}55`);

  const fontObj =
    SHOP_ITEMS.fonts.find((f) => f.id === playerProfile.equippedFont) ||
    SHOP_ITEMS.fonts[0];
  document.documentElement.style.setProperty("--app-font", fontObj.family);

  const bgObj = SHOP_ITEMS.backgrounds?.find(
    (b) => b.id === playerProfile.equippedBg,
  ) || { mode: "none" };
  document.body.classList.toggle("bg-cybergrid", bgObj.mode === "grid");
  document.body.classList.toggle("bg-hslprism", bgObj.mode === "hslprism");
  document.body.classList.toggle("bg-default", bgObj.mode === "none");

  window._activeBgMode = bgObj.mode;
};
applyCosmetics();

(function initBgCanvasEngine() {
  let canvas = document.getElementById("bgFxCanvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "bgFxCanvas";
    canvas.style.cssText =
      "position:fixed;top:0;left:0;width:100vw;height:100vh;pointer-events:none;z-index:0;";
    document.body.prepend(canvas);
  }
  const ctx = canvas.getContext("2d");
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);
  const mouse = { x: -999, y: -999 };

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  const pts = Array.from({ length: 85 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 1.1,
    vy: (Math.random() - 0.5) * 1.1,
    r: Math.random() * 2.5 + 1.2,
  }));

  const mathSymbols = Array.from({ length: 32 }, (_, idx) => {
    const depth = Math.random();
    return {
      x: ((idx + 0.5) / 32) * w + (Math.random() - 0.5) * 35,
      y: Math.random() * h,
      speed: 0.5 + depth * 2.4,
      size: Math.round(16 + depth * 22),
      alpha: 0.25 + depth * 0.55,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.035,
      ch: ["∑", "∫", "π", "∞", "√", "Δ", "θ", "λ", "∂", "Ω"][idx % 10],
    };
  });

  function drawNeonStripBorder(colors, shadowCol, tick) {
    ctx.save();
    const pad = 22;
    ctx.beginPath();
    ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 36);
    const grad =
      typeof ctx.createConicGradient === "function"
        ? ctx.createConicGradient((tick * 0.025) % (Math.PI * 2), w / 2, h / 2)
        : ctx.createLinearGradient(0, 0, w, h);
    colors.forEach((c, idx) => grad.addColorStop(idx / (colors.length - 1), c));
    ctx.strokeStyle = grad;
    ctx.lineWidth = 5;
    ctx.shadowColor = shadowCol;
    ctx.shadowBlur = 22;
    ctx.stroke();
    ctx.restore();
  }

  let tick = 0;
  function drawFrame() {
    tick++;
    ctx.clearRect(0, 0, w, h);
    const mode = window._activeBgMode || "none";
    const accent =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--accent")
        .trim() || "#10b981";

    if (mode === "none" || mode === "grid" || mode === "hslprism") {
      requestAnimationFrame(drawFrame);
      return;
    }

    // 1. Rotating Neon Border Strips (Water, Fire, RGB)
    if (mode === "waterstrip") {
      drawNeonStripBorder(
        ["#0284c7", "#38bdf8", "#a5f3fc", "#0ea5e9", "#1d4ed8", "#0284c7"],
        "#38bdf8",
        tick,
      );
    } else if (mode === "firestrip") {
      drawNeonStripBorder(
        ["#dc2626", "#f97316", "#facc15", "#fef08a", "#ea580c", "#dc2626"],
        "#f97316",
        tick,
      );
    } else if (mode === "rgbring") {
      drawNeonStripBorder(
        [
          "#ff0000",
          "#ffff00",
          "#00ff00",
          "#00ffff",
          "#0000ff",
          "#ff00ff",
          "#ff0000",
        ],
        `hsl(${(tick * 2) % 360}, 100%, 55%)`,
        tick,
      );
    }

    // 2. Cinema Spectrum Bars (Grand Master Top Prize)
    if (mode === "spectrum") {
      const cols = 42;
      const bw = w / cols;
      for (let i = 0; i < cols; i++) {
        const hue = ((i / cols) * 360 + tick * 0.8) % 360;
        const pulse = 0.22 + 0.18 * Math.sin(tick * 0.05 + i * 0.4);
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "transparent");
        bg.addColorStop(0.5, `hsla(${hue}, 95%, 55%, ${pulse})`);
        bg.addColorStop(1, "transparent");
        ctx.fillStyle = bg;
        ctx.fillRect(i * bw, 0, bw - 2, h);
      }
    }

    // 3. Midnight Milky Way
    if (mode === "milkyway") {
      pts.forEach((p, i) => {
        ctx.fillStyle = `rgba(248, 250, 252, ${0.4 + 0.6 * Math.abs(Math.sin(tick * 0.03 + i))})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 4. Festive Bokeh Lights
    if (mode === "bokeh") {
      const cols = [
        "rgba(251,191,36,0.28)",
        "rgba(56,189,248,0.28)",
        "rgba(236,72,153,0.26)",
        "rgba(249,115,22,0.28)",
        "rgba(167,139,250,0.25)",
      ];
      pts.forEach((p, idx) => {
        p.y -= 0.35;
        p.x += Math.sin(tick * 0.01 + idx) * 0.3;
        if (p.y < -40) {
          p.y = h + 40;
          p.x = Math.random() * w;
        }
        ctx.fillStyle = cols[idx % cols.length];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 9, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 5. 3D Parallax Rotating Math Symbol Rain
    if (mode === "matrix") {
      mathSymbols.forEach((m) => {
        m.y += m.speed;
        m.angle += m.spin;
        if (m.y > h + 40) m.y = -40;
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.rotate(m.angle);
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = accent;
        ctx.font = `bold ${m.size}px monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(m.ch, 0, 0);
        ctx.restore();
      });
    }

    // 6. Arctic Snowfall Live
    if (mode === "snow") {
      const edge = ctx.createRadialGradient(
        w / 2,
        h / 2,
        w * 0.34,
        w / 2,
        h / 2,
        w * 0.68,
      );
      edge.addColorStop(0, "transparent");
      edge.addColorStop(1, "rgba(186, 230, 253, 0.22)");
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, w, h);
      pts.forEach((p, i) => {
        p.y += 1.35;
        p.x += Math.sin(tick * 0.02 + i) * 0.7;
        if (p.y > h) {
          p.y = 0;
          p.x = Math.random() * w;
        }
        ctx.fillStyle = "rgba(240, 249, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 1.15, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 7. Quantum Nexus Web
    if (mode === "prism") {
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < 180) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${1 - md / 180})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(p.x - pts[j].x, p.y - pts[j].y);
          if (d < 125) {
            ctx.strokeStyle = `${accent}44`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
    }

    requestAnimationFrame(drawFrame);
  }
  drawFrame();
})();
// =========================================================
// AUTO QUESTION CARD LEFT-EXIT / RIGHT-ENTER ANIMATOR
// =========================================================
(function initQuestionSlideAnimator() {
  const qBox = document.querySelector(".question-box");
  const optBox = document.getElementById("optionsContainer");
  const qText = document.getElementById("questionText");
  if (!qBox || !optBox || !qText) return;

  // 1. Trigger quick left exit when an option is clicked
  optBox.addEventListener("click", (e) => {
    if (
      e.target.closest(".option-btn") &&
      (typeof config === "undefined" || config.gameMode !== "exam")
    ) {
      setTimeout(() => {
        qBox.classList.remove("question-slide-in");
        optBox.classList.remove("options-slide-in");
        qBox.classList.add("question-slide-out");
        optBox.classList.add("question-slide-out");
      }, 220);
    }
  });

  // 2. Trigger right entrance whenever new question text renders
  new MutationObserver(() => {
    const isBack = window._qSlideDir === "backward";
    qBox.classList.remove(
      "question-slide-out",
      "question-slide-in",
      "question-slide-in-left",
    );
    optBox.classList.remove(
      "question-slide-out",
      "options-slide-in",
      "options-slide-in-left",
    );
    void qBox.offsetWidth;
    qBox.classList.add(isBack ? "question-slide-in-left" : "question-slide-in");
    optBox.classList.add(isBack ? "options-slide-in-left" : "options-slide-in");
  }).observe(qText, { childList: true, characterData: true, subtree: true });
})();
// Click Outside Hub Box to Return to Lobby
// Click Anywhere Outside .hub-screen Box to Return to Lobby
document.addEventListener("click", (e) => {
  const hub = document.getElementById("profileHubScreen");
  if (!hub || hub.hidden) return;
  if (e.target.closest("#lobbyProfileHud, #lobbyStreakBtn")) return;
  if (!e.target.closest(".hub-screen") && e.target.isConnected) {
    document.getElementById("backToLobbyBtn")?.click();
  }
});
