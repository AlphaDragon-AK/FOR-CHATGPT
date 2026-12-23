// --- DEFAULT CONFIG & LOCALSTORAGE ---
const ALL_TOPICS = Object.keys(TOPIC_GENERATORS);

const defaultConfig = {
  preset: "easy",
  gameMode: "survival",
  perQTime: 25,
  initialTime: 360,
  bonusTime: 15,
  penaltyTime: 10,
  waveReward: 300,
  maxWaves: 10,
  selectedTopics: [...ALL_TOPICS],
};

let savedData = JSON.parse(localStorage.getItem("mathsQuizProConfig"));
let config = savedData
  ? {
      ...defaultConfig,
      ...savedData,
      selectedTopics: Array.isArray(savedData.selectedTopics)
        ? savedData.selectedTopics.filter((t) => ALL_TOPICS.includes(t))
        : [...ALL_TOPICS],
    }
  : { ...defaultConfig };

// --- UNICODE MATH SUPERSCRIPT & FRACTION FORMATTER ---
// --- UNICODE MATH SUPERSCRIPT & SUBSCRIPT FORMATTER ---
function formatMath(text) {
  if (!text) return "";
  if (typeof translateMathText === "function") text = translateMathText(text);
  return String(text)
    .replace(/\^\(([^)]+)\)/g, "<sup>$1</sup>")
    .replace(/\^([0-9xn+-]+)/g, "<sup>$1</sup>")
    .replace(/_\(([^)]+)\)/g, "<sub>$1</sub>")
    .replace(/_([a-zA-Z0-9]+)/g, "<sub>$1</sub>");
}

// --- DOM ELEMENTS ---
const startScreen = document.getElementById("startScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");

const wizardStep1 = document.getElementById("wizardStep1");
const wizardStep2 = document.getElementById("wizardStep2");
const wizardStep3 = document.getElementById("wizardStep3");

const topicsGrid = document.getElementById("topicsGrid");
const selectedCountBadge = document.getElementById("selectedCountBadge");
const topicErrorMsg = document.getElementById("topicErrorMsg");
const selectAllBtn = document.getElementById("selectAllBtn");
const deselectAllBtn = document.getElementById("deselectAllBtn");

const toStep2Btn = document.getElementById("toStep2Btn");
const backToStep1Btn = document.getElementById("backToStep1Btn");
const toStep3Btn = document.getElementById("toStep3Btn");
const backToStep2Btn = document.getElementById("backToStep2Btn");

const initTimeInput = document.getElementById("initTimeInput");
const bonusTimeInput = document.getElementById("bonusTimeInput");
const penaltyTimeInput = document.getElementById("penaltyTimeInput");
const waveRewardInput = document.getElementById("waveRewardInput");
const maxWavesInput = document.getElementById("maxWavesInput");
const presetBtns = document.querySelectorAll(".preset-btn[data-preset]");
const gameModeBtns = document.querySelectorAll("#gameModeGrid .preset-btn");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const savePdfBtn = document.getElementById("savePdfBtn");

const qCounter = document.getElementById("qCounter");
const topicBadge = document.getElementById("topicBadge");
const timerText = document.getElementById("timerText");
const timeBonus = document.getElementById("timeBonus");
const timerBar = document.getElementById("timerBar");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");

const checkpointBox = document.getElementById("checkpointBox");
const checkpointTitle = document.getElementById("checkpointTitle");
const checkpointStats = document.getElementById("checkpointStats");
const nextWaveBtn = document.getElementById("nextWaveBtn");
const cashOutBtn = document.getElementById("cashOutBtn");

// --- STATE VARIABLES ---
let quizQuestions = [];
let currentIndex = 0;
let wave = 1;
let timeLeft = config.initialTime;
let totalSurvivedSeconds = 0;
let questionStartTime = 0;
let timerId = null;
let userResults = [];

// --- SAVE CONFIG HELPER ---
let _cfgCloudSyncTimer = null;
function saveConfig() {
  localStorage.setItem("mathsQuizProConfig", JSON.stringify(config));
  clearTimeout(_cfgCloudSyncTimer);
  _cfgCloudSyncTimer = setTimeout(() => {
    if (typeof syncProfileToCloud === "function") syncProfileToCloud();
  }, 800);
}

function isUserLoggedIn() {
  return (
    (typeof fbAuth !== "undefined" && !!fbAuth.currentUser) ||
    (typeof currentCloudUser !== "undefined" && !!currentCloudUser)
  );
}

function getAllowedTopicsForUser() {
  if (isUserLoggedIn()) return [...ALL_TOPICS];
  if (typeof GUEST_FREE_TOPICS !== "undefined") {
    return ALL_TOPICS.filter((t) => GUEST_FREE_TOPICS.has(t));
  }
  return [...ALL_TOPICS];
}

// --- STEP 1: RENDER DYNAMIC MAIN SYLLABUS CHAPTERS & SUB-TOPICS ---
function renderTopicCheckboxes() {
  const isEn =
    typeof window.APP_LANG !== "undefined" && window.APP_LANG === "en";
  const loggedIn = isUserLoggedIn();
  const allowedSet = new Set(getAllowedTopicsForUser());

  const lobbyH1 = document.querySelector("#lobbyScreen h1");
  if (lobbyH1)
    lobbyH1.textContent = isEn
      ? "A/L Combined Maths Quiz"
      : "උසස් පෙළ සංයුක්ත ගණිත අභියෝගය";
  const lobbySub = document.querySelector("#lobbyScreen .subtitle");
  if (lobbySub)
    lobbySub.textContent = isEn
      ? "Master Combined Maths Topics under High-Speed Exam Pressure"
      : "විභාග පීඩනය යටතේ සංයුක්ත ගණිත ගැටලු වේගයෙන් විසඳීමට පුහුණු වන්න";
  const startQuizBtn = document.getElementById("homeStartQuizBtn");
  if (startQuizBtn)
    startQuizBtn.innerHTML = isEn ? "START QUIZ 🚀" : "අභියෝගය අරඹන්න 🚀";

  const s1H2 = wizardStep1?.querySelector("h2");
  if (s1H2)
    s1H2.textContent = isEn
      ? "Select Your Challenge Topics"
      : "ඔබේ අභියෝග පාඩම් තෝරන්න";
  const s1Sub = wizardStep1?.querySelector(".subtitle");
  if (s1Sub)
    s1Sub.textContent = isEn
      ? `Choose the A/L Combined Maths topics you want to master (${ALL_TOPICS.length} Available).`
      : `ඔබට ප්‍රගුණ කිරීමට අවශ්‍ය සංයුක්ත ගණිත පාඩම් තෝරන්න (පාඩම් ${ALL_TOPICS.length}ක් ඇත).`;

  if (selectAllBtn)
    selectAllBtn.textContent = isEn ? "Select All" : "සියල්ල තෝරන්න";
  if (deselectAllBtn)
    deselectAllBtn.textContent = isEn ? "Clear All" : "සියල්ල ඉවත් කරන්න";
  const backLobBtn = document.getElementById("wizardBackLobbyBtn");
  if (backLobBtn) backLobBtn.textContent = isEn ? "← Lobby" : "← මුල් පිටුව";
  if (toStep2Btn)
    toStep2Btn.textContent = isEn
      ? "Next: Configure Timer →"
      : "ඊළඟට: කාලය සකසන්න →";

  topicsGrid.style.display = "flex";
  topicsGrid.style.flexDirection = "column";
  topicsGrid.style.gap = "10px";
  topicsGrid.innerHTML = "";

  const chapters =
    typeof SYLLABUS_CHAPTERS !== "undefined"
      ? SYLLABUS_CHAPTERS
      : [{ id: "all", title: "All Combined Maths Topics", topics: ALL_TOPICS }];

  chapters.forEach((ch, chIdx) => {
    const validTopics = ch.topics.filter((t) => ALL_TOPICS.includes(t));
    if (validTopics.length === 0) return;

    const freeTopicsInCh = validTopics.filter((t) => allowedSet.has(t));
    const selectedInCh = validTopics.filter((t) =>
      config.selectedTopics.includes(t),
    );
    const hasFree = freeTopicsInCh.length > 0;
    const chDisplayTitle = !isEn && ch.titleSi ? ch.titleSi : ch.title;

    const chCard = document.createElement("div");
    chCard.style.cssText =
      "background:rgba(15,23,42,0.72);border:1px solid rgba(56,189,248,0.32);border-radius:12px;overflow:hidden;";

    const header = document.createElement("div");
    header.style.cssText =
      "display:flex;justify-content:space-between;align-items:center;padding:11px 14px;cursor:pointer;background:rgba(30,41,59,0.7);gap:8px;";
    header.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;text-align:left;">
        <span class="ch-arrow" style="color:var(--accent-light);font-size:0.8rem;">${chIdx < 2 ? "▼" : "▶"}</span>
        <strong style="color:#f8fafc;font-size:0.94rem;">${chDisplayTitle}</strong>
        ${!loggedIn && !hasFree ? `<span style="font-size:0.72rem;color:#fbbf24;background:rgba(251,191,36,0.14);border:1px solid rgba(251,191,36,0.4);padding:2px 7px;border-radius:999px;">🔒 ${isEn ? "Login" : "පිවිසෙන්න"}</span>` : ""}
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="font-size:0.78rem;color:#94a3b8;font-family:monospace;">${selectedInCh.length}/${validTopics.length}</span>
        ${
          hasFree
            ? `<button type="button" class="mini-btn ch-toggle-all" style="padding:3px 8px;font-size:0.74rem;">${selectedInCh.length > 0 ? (isEn ? "Clear" : "ඉවත් කරන්න") : isEn ? "Select All" : "සියල්ල"}</button>`
            : ""
        }
      </div>
    `;

    const body = document.createElement("div");
    body.style.cssText = `display:${chIdx < 2 ? "grid" : "none"};grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;padding:10px 12px;border-top:1px solid rgba(148,163,184,0.14);`;

    validTopics.forEach((topic) => {
      const isLocked = !allowedSet.has(topic);
      const isChecked = !isLocked && config.selectedTopics.includes(topic);
      const label = document.createElement("label");
      label.className = `topic-checkbox-card ${isChecked ? "checked" : ""}`;
      if (isLocked) {
        label.style.opacity = "0.62";
        label.style.borderStyle = "dashed";
      }

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = isChecked;
      checkbox.disabled = isLocked;

      checkbox.addEventListener("change", () => {
        if (isLocked) return;
        if (checkbox.checked) {
          if (!config.selectedTopics.includes(topic)) {
            config.selectedTopics.push(topic);
          }
          label.classList.add("checked");
        } else {
          config.selectedTopics = config.selectedTopics.filter(
            (t) => t !== topic,
          );
          label.classList.remove("checked");
        }
        saveConfig();
        updateSelectedTopicCount();
        header.querySelector("span[style*='monospace']").textContent =
          `${validTopics.filter((t) => config.selectedTopics.includes(t)).length}/${validTopics.length}`;
      });

      const dispTopic =
        typeof getTopicDisplayName === "function"
          ? getTopicDisplayName(topic)
          : topic;
      const span = document.createElement("span");
      span.innerHTML = isLocked ? `🔒 ${dispTopic}` : dispTopic;

      label.appendChild(checkbox);
      label.appendChild(span);
      if (isLocked) {
        label.addEventListener("click", (e) => {
          e.preventDefault();
          if (typeof signInWithGoogle === "function") signInWithGoogle();
        });
      }
      body.appendChild(label);
    });

    header.addEventListener("click", (e) => {
      if (e.target.closest(".ch-toggle-all")) return;
      const isOpen = body.style.display !== "none";
      body.style.display = isOpen ? "none" : "grid";
      header.querySelector(".ch-arrow").textContent = isOpen ? "▶" : "▼";
    });

    const toggleBtn = header.querySelector(".ch-toggle-all");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const anySelected = selectedInCh.length > 0;
        if (anySelected) {
          config.selectedTopics = config.selectedTopics.filter(
            (t) => !freeTopicsInCh.includes(t),
          );
        } else {
          freeTopicsInCh.forEach((t) => {
            if (!config.selectedTopics.includes(t))
              config.selectedTopics.push(t);
          });
        }
        saveConfig();
        renderTopicCheckboxes();
      });
    }

    chCard.appendChild(header);
    chCard.appendChild(body);
    topicsGrid.appendChild(chCard);
  });

  if (!loggedIn) {
    const cta = document.createElement("div");
    cta.style.cssText =
      "background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.45);border-radius:10px;padding:10px 14px;text-align:center;margin-top:4px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;";
    cta.innerHTML = isEn
      ? `<span style="font-size:0.84rem;color:#e2e8f0;">🔒 <strong>Guest Preview:</strong> Sign in with Google (100% Free) to unlock <strong>All ${ALL_TOPICS.length} Syllabus Topics</strong>!</span>
         <button type="button" class="primary-btn" style="padding:6px 14px;font-size:0.8rem;" onclick="signInWithGoogle()">🔐 Google Login</button>`
      : `<span style="font-size:0.84rem;color:#e2e8f0;">🔒 <strong>ආගන්තුක පෙරදසුන:</strong> <strong>සියලුම පාඩම් ${ALL_TOPICS.length}ම</strong> නොමිලේ විවෘත කරගැනීමට Google ගිණුමෙන් පිවිසෙන්න!</span>
         <button type="button" class="primary-btn" style="padding:6px 14px;font-size:0.8rem;" onclick="signInWithGoogle()">🔐 Google Login</button>`;
    topicsGrid.appendChild(cta);
  }

  updateSelectedTopicCount();
}

function updateSelectedTopicCount() {
  const isEn =
    typeof window.APP_LANG !== "undefined" && window.APP_LANG === "en";
  const count = config.selectedTopics.length;
  const maxAvail = getAllowedTopicsForUser().length;
  selectedCountBadge.innerText = isUserLoggedIn()
    ? isEn
      ? `${count} / ${ALL_TOPICS.length} Topics Selected`
      : `පාඩම් ${count} / ${ALL_TOPICS.length} ක් තෝරා ඇත`
    : isEn
      ? `${count} / ${maxAvail} Free Topics (${ALL_TOPICS.length} Total)`
      : `නොමිලේ පාඩම් ${count} / ${maxAvail} (මුළු ${ALL_TOPICS.length})`;
  if (count > 0) topicErrorMsg.hidden = true;
}

selectAllBtn.addEventListener("click", () => {
  config.selectedTopics = getAllowedTopicsForUser();
  saveConfig();
  renderTopicCheckboxes();
});

deselectAllBtn.addEventListener("click", () => {
  config.selectedTopics = [];
  saveConfig();
  renderTopicCheckboxes();
});

// --- STEP 2: PRESET MODES & CONFIG INPUTS SYNC ---
function getQuestionsPerWave() {
  const count = config.selectedTopics.length;
  return count >= 10 ? count : 10;
}
function applyGameMode(mode) {
  const loggedIn = isUserLoggedIn();
  const isOnlyTrigId =
    config.selectedTopics.length === 1 &&
    config.selectedTopics[0] === "Trig Identities";
  let gauntletBtn = document.getElementById("trigGauntletModeBtn");
  const modeGrid = document.getElementById("gameModeGrid");

  if (isOnlyTrigId && modeGrid) {
    if (!gauntletBtn) {
      gauntletBtn = document.createElement("button");
      gauntletBtn.type = "button";
      gauntletBtn.id = "trigGauntletModeBtn";
      gauntletBtn.className = "preset-btn";
      gauntletBtn.style.cssText =
        "grid-column:1 / -1;border:1.5px solid #f472b6;background:linear-gradient(135deg,rgba(244,114,182,0.18),rgba(56,189,248,0.14));color:#fde047;font-weight:800;margin-top:4px;";
      gauntletBtn.onclick = () => applyGameMode("trig_gauntlet");
      modeGrid.appendChild(gauntletBtn);
    }
    const isEnL =
      typeof window.APP_LANG !== "undefined" && window.APP_LANG === "en";
    gauntletBtn.innerHTML = isEnL
      ? "🎯 Master All 30 Identities (4 Mins • 0 XP)"
      : "🎯 සර්වසාම්‍ය 30ම පරීක්ෂාව (මිනිත්තු 4 • 0 XP)";

    gauntletBtn.classList.toggle("active", mode === "trig_gauntlet");
  } else {
    if (gauntletBtn) gauntletBtn.remove();
    if (mode === "trig_gauntlet") mode = "survival";
  }
  config.gameMode =
    mode === "trig_gauntlet"
      ? "trig_gauntlet"
      : loggedIn
        ? mode || "survival"
        : "survival";
  if (!loggedIn && config.preset !== "easy" && config.preset !== "medium") {
    config.preset = "medium";
  }

  gameModeBtns.forEach((btn) => {
    if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
    const isLockedMode = !loggedIn && btn.dataset.mode !== "survival";
    btn.innerHTML = isLockedMode
      ? `🔒 ${btn.dataset.origHtml}`
      : btn.dataset.origHtml;
    btn.classList.toggle("active", btn.dataset.mode === config.gameMode);
    btn.style.opacity = isLockedMode ? "0.52" : "1";
    btn.title = isLockedMode ? "🔒 Sign in with Google to unlock!" : "";
  });

  presetBtns.forEach((btn) => {
    if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
    const p = btn.dataset.preset;
    const isLockedDiff = !loggedIn && p !== "easy" && p !== "medium";
    btn.innerHTML = isLockedDiff
      ? `🔒 ${btn.dataset.origHtml}`
      : btn.dataset.origHtml;
    btn.style.opacity = isLockedDiff ? "0.52" : "1";
    btn.title = isLockedDiff ? "🔒 Sign in with Google to unlock!" : "";
  });

  [
    initTimeInput,
    bonusTimeInput,
    penaltyTimeInput,
    waveRewardInput,
    maxWavesInput,
  ].forEach((inp) => {
    if (inp) {
      inp.disabled = !loggedIn;
      inp.style.opacity = loggedIn ? "1" : "0.6";
    }
  });

  const initCard = initTimeInput?.closest(".config-item");
  const bonusCard = bonusTimeInput?.closest(".config-item");
  const penCard = penaltyTimeInput?.closest(".config-item");
  const rewCard = waveRewardInput?.closest(".config-item");
  const waveCard = maxWavesInput?.closest(".config-item");

  const cfgGrid = document.querySelector("#wizardStep2 .config-grid");
  if (cfgGrid) {
    cfgGrid.classList.toggle(
      "exam-collapsed",
      config.gameMode === "exam" || config.gameMode === "trig_gauntlet",
    );
  }

  if (config.gameMode === "survival") {
    if (initCard) {
      initCard.classList.remove("item-hidden");
      initCard.querySelector("label").innerText = "Initial Time (60s - 900s)";
    }
    bonusCard?.classList.remove("item-hidden");
    penCard?.classList.remove("item-hidden");
    rewCard?.classList.remove("item-hidden");
    if (waveCard) {
      waveCard.classList.remove("item-hidden");
      waveCard.style.gridColumn = "1 / -1";
    }
  } else if (config.gameMode === "perq") {
    if (initCard) {
      initCard.classList.remove("item-hidden");
      initCard.querySelector("label").innerText =
        "Initial Time — Per One Question (10s - 90s)";
    }
    bonusCard?.classList.add("item-hidden");
    penCard?.classList.add("item-hidden");
    rewCard?.classList.add("item-hidden");
    if (waveCard) {
      waveCard.classList.remove("item-hidden");
      waveCard.style.gridColumn = "auto";
    }
  }
  if (config.gameMode === "trig_gauntlet") {
    config.initialTime = 240;
    config.bonusTime = 0;
    config.penaltyTime = 0;
    config.waveReward = 0;
    config.maxWaves = 1;
  } else {
    config.maxWaves = 1;
  }

  saveConfig();
  renderRules();
}

gameModeBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!isUserLoggedIn() && btn.dataset.mode !== "survival") {
      if (typeof signInWithGoogle === "function") signInWithGoogle();
      return;
    }
    applyGameMode(btn.dataset.mode);
    applyPreset(config.preset);
  });
});

function applyPreset(presetName) {
  if (config.gameMode === "trig_gauntlet") return;

  config.preset = presetName;
  const q = getQuestionsPerWave();

  const presets = {
    veryeasy: { init: 25 * q, perQ: 45, bonus: 20, penalty: 5, reward: 20 * q },
    easy: { init: 18 * q, perQ: 30, bonus: 15, penalty: 10, reward: 15 * q },
    medium: { init: 12 * q, perQ: 20, bonus: 10, penalty: 15, reward: 10 * q },
    hard: { init: 6 * q, perQ: 15, bonus: 8, penalty: 15, reward: 6 * q },
    veryhard: { init: 3 * q, perQ: 12, bonus: 5, penalty: 20, reward: 3 * q },
  };

  if (presets[presetName]) {
    config.perQTime = presets[presetName].perQ;
    config.initialTime =
      config.gameMode === "perq"
        ? presets[presetName].perQ
        : Math.min(900, Math.max(60, presets[presetName].init));
    config.bonusTime = presets[presetName].bonus;
    config.penaltyTime = presets[presetName].penalty;
    config.waveReward = presets[presetName].reward;
  }

  updatePresetButtonsUI();
  syncInputsWithConfig();
  saveConfig();
  renderRules();
}

function updatePresetButtonsUI() {
  presetBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.preset === config.preset);
  });
}

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = btn.dataset.preset;
    if (!isUserLoggedIn() && p !== "easy" && p !== "medium") {
      if (typeof signInWithGoogle === "function") signInWithGoogle();
      return;
    }
    applyPreset(p);
  });
});

function syncInputsWithConfig() {
  initTimeInput.value = config.initialTime;
  bonusTimeInput.value = config.bonusTime;
  penaltyTimeInput.value = config.penaltyTime;
  waveRewardInput.value = config.waveReward;
  maxWavesInput.value = config.maxWaves;
  updatePresetButtonsUI();
}

function updateConfigFromInputs(isManualEdit = false) {
  let initT = parseInt(initTimeInput.value);
  let bonusT = parseInt(bonusTimeInput.value);
  let penaltyT = parseInt(penaltyTimeInput.value);
  let rewardT = parseInt(waveRewardInput.value);
  let waves = parseInt(maxWavesInput.value);

  if (isNaN(initT)) initT = defaultConfig.initialTime;
  if (isNaN(bonusT)) bonusT = 0;
  if (isNaN(penaltyT)) penaltyT = 0;
  if (isNaN(rewardT)) rewardT = 0;
  if (isNaN(waves)) waves = defaultConfig.maxWaves;

  if (config.gameMode === "perq") {
    config.perQTime = Math.min(90, Math.max(10, initT));
    config.initialTime = config.perQTime;
  } else {
    config.initialTime = Math.min(900, Math.max(60, initT));
  }

  config.bonusTime = Math.min(60, Math.max(0, bonusT));
  config.penaltyTime = Math.max(0, penaltyT);
  config.waveReward = Math.min(600, Math.max(0, rewardT));
  config.maxWaves = Math.min(20, Math.max(1, waves));

  if (isManualEdit) {
    config.preset = "custom";
  }

  syncInputsWithConfig();
  saveConfig();
  renderRules();
}

[initTimeInput, bonusTimeInput, penaltyTimeInput, waveRewardInput].forEach(
  (input) => {
    input.addEventListener("change", () => updateConfigFromInputs(true));
  },
);

maxWavesInput.addEventListener("change", () => updateConfigFromInputs(false));
// --- STEP 3: DYNAMIC RULES RENDERER (WITH WAVE CLEAR REWARD) ---
function renderRules() {
  const isEn =
    typeof window.APP_LANG !== "undefined" && window.APP_LANG === "en";
  const rulesList = document.getElementById("rulesList");
  const topicCount = config.selectedTopics.length;
  const qsPerWave = topicCount >= 10 ? topicCount : 10;

  const s3H2 = wizardStep3?.querySelector("h2");
  if (s3H2)
    s3H2.textContent = isEn
      ? "Mission Briefing & Rules"
      : "මෙහෙයුම් විස්තරය සහ නීති රීති";
  const s3Sub = wizardStep3?.querySelector(".subtitle");
  if (s3Sub)
    s3Sub.textContent = isEn
      ? "Review your custom challenge parameters before launch."
      : "අභියෝගය ආරම්භ කිරීමට පෙර ඔබ තෝරාගත් නීති රීති පරීක්ෂා කරන්න.";
  if (backToStep2Btn) backToStep2Btn.textContent = isEn ? "← Back" : "← ආපසු";
  if (startBtn)
    startBtn.innerHTML = isEn ? "Launch Challenge 🚀" : "අභියෝගය අරඹන්න 🚀";
  if (config.gameMode === "trig_gauntlet") {
    rulesList.innerHTML = isEn
      ? `<li>🎯 <strong>All 30 Trig Identities:</strong> Every single identity from the A/L syllabus shuffled into one mastery queue!</li>` +
        `<li>⏱️ <strong>Fixed 4-Minute Clock (240s):</strong> No bonus seconds added, no penalty seconds deducted.</li>` +
        `<li>🚫 <strong>No Lifelines:</strong> Time Boost, 50/50, and Switch Question lifelines are disabled in this mode.</li>` +
        `<li>🔒 <strong>No Escape Until 100% Mastered:</strong> Any missed identity goes to the back of the queue — there is no escape until you answer all 30 correctly!</li>` +
        `<li>🧘 <strong>Pure Practice Mode:</strong> Grants <strong>0 XP, 0 Wave Medals, and 0 Rank Medals</strong> — zero rank pressure!</li>`
      : `<li>🎯 <strong>ත්‍රිකෝණමිතික සර්වසාම්‍ය 30ම:</strong> විෂය නිර්දේශයේ ඇති සියලුම සර්වසාම්‍ය 30ම අහඹු පිළිවෙළකට ලැබේ!</li>` +
        `<li>⏱️ <strong>ස්ථාවර මිනිත්තු 4ක කාලය (240s):</strong> අමතර කාලය එකතු වීමක් හෝ වැරදි පිළිතුරුවලට කාලය අඩු වීමක් නැත.</li>` +
        `<li>🚫 <strong>Lifelines නොමැත:</strong> මෙම මාදිලියේදී Time Boost, 50/50, හෝ Switch Q භාවිතා කළ නොහැක.</li>` +
        `<li>🔒 <strong>ගැලවීමක් නැත (No Escape):</strong> වැරදෙන සෑම සර්වසාම්‍යයක්ම නැවත අවසානයට එකතු වේ — සියලුම 30ටම නිවැරදිව පිළිතුරු දෙන තුරු ගැලවීමක් නැත!</li>` +
        `<li>🧘 <strong>නිදහස් පුහුණු මාදිලිය:</strong> මෙහිදී <strong>XP හෝ පදක්කම් (0 XP / 0 Medals)</strong> එකතු වීමක් හෝ අඩු වීමක් සිදු නොවේ.</li>`;
    return;
  }

  if (config.gameMode === "exam") {
    const examMins = Math.round(
      ({
        veryeasy: 1800,
        easy: 1500,
        medium: 1200,
        hard: 900,
        veryhard: 600,
        custom: 1200,
      }[config.preset] || 1200) / 60,
    );
    rulesList.innerHTML = isEn
      ? `<li>📚 <strong>Topic Scope:</strong> <strong>${topicCount} Topics</strong> active (<strong>${qsPerWave} Questions</strong> in Exam Paper).</li>` +
        `<li>📝 <strong>Fixed Exam Clock:</strong> You have <strong>${examMins} Minutes</strong> to complete the entire paper.</li>` +
        `<li>🧭 <strong>Free Navigation &amp; Flagging:</strong> Jump freely between Q1–Q${qsPerWave}, flag tough questions for later, and submit when ready.</li>` +
        `<li>⚡ <strong>Speed Multiplier:</strong> Finish fast (≤ 15s/Q) for up to <strong>1.5× Bonus XP</strong>! Unanswered questions deduct XP.</li>`
      : `<li>📚 <strong>පාඩම් සීමාව:</strong> <strong>පාඩම් ${topicCount}ක්</strong> සක්‍රීයයි (ප්‍රශ්න පත්‍රයේ <strong>ප්‍රශ්න ${qsPerWave}ක්</strong> ඇත).</li>` +
        `<li>📝 <strong>ස්ථාවර විභාග කාලය:</strong> සම්පූර්ණ ප්‍රශ්න පත්‍රය සඳහා <strong>මිනිත්තු ${examMins}ක</strong> කාලයක් ලැබේ.</li>` +
        `<li>🧭 <strong>නිදහස් සැරිසැරීම සහ සලකුණු කිරීම:</strong> Q1–Q${qsPerWave} අතර ඕනෑම ප්‍රශ්නයකට මාරු වීමටත්, අමාරු ප්‍රශ්න Flag කිරීමටත් පුළුවන.</li>` +
        `<li>⚡ <strong>වේග ගුණකය:</strong> වේගයෙන් (≤ 15s/Q) අවසන් කළොත් <strong>1.5× අමතර XP</strong> ලැබේ! පිළිතුරු නොදුන් ප්‍රශ්න සඳහා XP අඩු වේ.</li>`;
    return;
  }

  if (config.gameMode === "perq") {
    rulesList.innerHTML = isEn
      ? `<li>📚 <strong>Topic Scope:</strong> <strong>${topicCount} Topics</strong> active (<strong>${qsPerWave} Questions</strong> per wave).</li>` +
        `<li>⚡ <strong>Per-Question Timer:</strong> Strictly <strong>${config.perQTime} Seconds</strong> per single question — timer resets on every question!</li>` +
        `<li>⏰ <strong>Auto-Advance:</strong> If time runs out on a question, it marks as <em>Unanswered</em> and moves to the next question.</li>` +
        `<li>🌊 <strong>${config.maxWaves} Wave${config.maxWaves > 1 ? "s" : ""}:</strong> Complete each wave to earn XP &amp; Medals.</li>`
      : `<li>📚 <strong>පාඩම් සීමාව:</strong> <strong>පාඩම් ${topicCount}ක්</strong> සක්‍රීයයි (වටයකට <strong>ප්‍රශ්න ${qsPerWave}ක්</strong>).</li>` +
        `<li>⚡ <strong>එක් ප්‍රශ්නයකට කාලය:</strong> එක් ප්‍රශ්නයක් සඳහා <strong>තත්පර ${config.perQTime}ක්</strong> පමණක් ලැබේ — සෑම ප්‍රශ්නයකදීම කාලය නැවත අලුත් වේ!</li>` +
        `<li>⏰ <strong>ස්වයංක්‍රීයව ඊළඟ ප්‍රශ්නයට:</strong> කාලය අවසන් වුවහොත් <em>පිළිතුරු නොදුන්</em> ලෙස සටහන් වී ඊළඟ ප්‍රශ්නයට යයි.</li>` +
        `<li>🌊 <strong>වට ${config.maxWaves}ක්:</strong> XP සහ පදක්කම් දිනා ගැනීමට සෑම වටයක්ම සම්පූර්ණ කරන්න.</li>`;
    return;
  }

  const mins = (config.initialTime / 60).toFixed(
    config.initialTime % 60 === 0 ? 0 : 1,
  );
  const isBlitz = config.bonusTime === 0 && config.penaltyTime === 0;
  const rewardVal = config.waveReward !== undefined ? config.waveReward : 300;
  const bonusRule = isBlitz
    ? isEn
      ? "<li>⚡ <strong>Pure Blitz Mode:</strong> No time added or deducted — solve as many as possible before zero!</li>"
      : "<li>⚡ <strong>Pure Blitz මාදිලිය:</strong> කාලය එකතු වීමක් හෝ අඩු වීමක් නැත — කාලය අවසන් වීමට පෙර හැකි තරම් විසඳන්න!</li>"
    : isEn
      ? `<li>✅ <strong>Correct Answer:</strong> Earn <strong>+${config.bonusTime} Seconds</strong> bonus time.</li>` +
        `<li>❌ <strong>Wrong Answer:</strong> Lose <strong>-${config.penaltyTime} Seconds</strong> penalty time.</li>`
      : `<li>✅ <strong>නිවැරදි පිළිතුර:</strong> අමතර <strong>තත්පර +${config.bonusTime}ක්</strong> කාලයට එකතු වේ.</li>` +
        `<li>❌ <strong>වැරදි පිළිතුර:</strong> ඔබේ කාලයෙන් <strong>තත්පර -${config.penaltyTime}ක්</strong> අඩු වේ.</li>`;

  rulesList.innerHTML = isEn
    ? `<li>📚 <strong>Topic Scope:</strong> <strong>${topicCount} Topics</strong> active (<strong>${qsPerWave} Questions</strong> per wave).</li>` +
      `<li>⏱️ <strong>Initial Time:</strong> Start with <strong>${mins} Minute${mins > 1 ? "s" : ""} (${config.initialTime}s)</strong> on the clock.</li>` +
      bonusRule +
      `<li>🎁 <strong>Wave Clear Reward:</strong> Earn up to <strong>+${rewardVal} Seconds</strong> after each wave (scaled by your wave accuracy %).</li>` +
      `<li>🌊 <strong>${config.maxWaves} Wave${config.maxWaves > 1 ? "s" : ""} (${config.maxWaves * qsPerWave} Total Questions):</strong> Checkpoint pause after each wave to <em>Continue</em> or <em>Cash Out</em>.</li>`
    : `<li>📚 <strong>පාඩම් සීමාව:</strong> <strong>පාඩම් ${topicCount}ක්</strong> සක්‍රීයයි (වටයකට <strong>ප්‍රශ්න ${qsPerWave}ක්</strong>).</li>` +
      `<li>⏱️ <strong>ආරම්භක කාලය:</strong> <strong>මිනිත්තු ${mins}ක (තත්පර ${config.initialTime}ක)</strong> කාලයකින් අභියෝගය ඇරඹේ.</li>` +
      bonusRule +
      `<li>🎁 <strong>වටය අවසන් කිරීමේ ත්‍යාගය:</strong> සෑම වටයක්ම අවසානයේ නිරවද්‍යතාවය අනුව <strong>තත්පර +${rewardVal}ක්</strong> දක්වා අමතර කාලය ලැබේ.</li>` +
      `<li>🌊 <strong>වට ${config.maxWaves}ක් (මුළු ප්‍රශ්න ${config.maxWaves * qsPerWave}ක්):</strong> සෑම වටයක්ම අවසානයේ <em>ඉදිරියට යාමට</em> හෝ <em>අවසන් කිරීමට</em> හැකිය.</li>`;
}

// --- SMOOTH WIZARD NAVIGATION (SLIDE LEFT / RIGHT FADE) ---
function switchWizardStep(fromEl, toEl, direction, newTitle) {
  const outClass =
    direction === "forward" ? "slide-out-left" : "slide-out-right";
  const inClass = direction === "forward" ? "slide-in-right" : "slide-in-left";

  fromEl.classList.add(outClass);
  fromEl.addEventListener(
    "animationend",
    () => {
      fromEl.classList.remove(outClass);
      fromEl.hidden = true;

      document.title = newTitle;
      toEl.hidden = false;
      toEl.classList.add(inClass);
      toEl.addEventListener(
        "animationend",
        () => {
          toEl.classList.remove(inClass);
        },
        { once: true },
      );
    },
    { once: true },
  );
}

toStep2Btn.addEventListener("click", () => {
  if (config.selectedTopics.length === 0) {
    topicErrorMsg.hidden = false;
    return;
  }
  applyGameMode(config.gameMode);
  if (config.preset !== "custom") applyPreset(config.preset);
  switchWizardStep(
    wizardStep1,
    wizardStep2,
    "forward",
    "Customize Game Parameters",
  );
});

backToStep1Btn.addEventListener("click", () => {
  switchWizardStep(
    wizardStep2,
    wizardStep1,
    "backward",
    "Select Your Challenge Topics",
  );
});

toStep3Btn.addEventListener("click", () => {
  updateConfigFromInputs();
  switchWizardStep(
    wizardStep2,
    wizardStep3,
    "forward",
    "Mission Briefing & Rules",
  );
});

backToStep2Btn.addEventListener("click", () => {
  switchWizardStep(
    wizardStep3,
    wizardStep2,
    "backward",
    "Customize Game Parameters",
  );
});

// Initialize Onboarding UI
renderTopicCheckboxes();
syncInputsWithConfig();
renderRules();

// --- QUIZ & CHECKPOINT CONTROLS ---
startBtn.addEventListener("click", startQuiz);

restartBtn.addEventListener("click", () => {
  clearInterval(timerId);
  resultScreen.hidden = true;
  quizScreen.hidden = true;
  startScreen.hidden = false;

  wizardStep1.hidden = false;
  wizardStep2.hidden = true;
  wizardStep3.hidden = true;
  document.title = "Select Your Challenge Topics";
});

savePdfBtn.addEventListener("click", () => {
  const originalTitle = document.title;
  const now = new Date();
  const datePart = new Intl.DateTimeFormat("en-CA").format(now);
  const timePart = now.toTimeString().split(" ")[0].replace(/:/g, "-");

  document.title = "Survival Report " + datePart + "_" + timePart;
  window.print();
  document.title = originalTitle;
});

nextWaveBtn.addEventListener("click", () => {
  checkpointBox.hidden = true;
  questionText.hidden = false;
  optionsContainer.hidden = false;

  quizQuestions = generateWaveQuestions(config.selectedTopics, config.preset);
  checkpointBox.style.display = "";
  examAnswers = new Array(quizQuestions.length).fill(null);
  examFlags = new Array(quizQuestions.length).fill(false);
  currentIndex = 0;
  wave++;

  startGlobalTimer();
  loadQuestion();
});

cashOutBtn.addEventListener("click", () => {
  checkpointBox.hidden = true;
  showResults();
});
// =========================================================
// REAL-TIME WALL-CLOCK MATCH AUTO-SAVE & RESUME ENGINE
// =========================================================
const LIVE_MATCH_KEY = "AL_MATHS_LIVE_MATCH_V1";

function saveLiveMatchState() {
  if (quizScreen.hidden || !quizQuestions || quizQuestions.length === 0) return;
  const snap = {
    quizQuestions,
    currentIndex,
    wave,
    totalSurvivedSeconds,
    userResults,
    examAnswers,
    examFlags,
    config: { ...config },
    endTimestamp: Date.now() + timeLeft * 1000,
    isCheckpoint: !checkpointBox.hidden,
  };

  localStorage.setItem(LIVE_MATCH_KEY, JSON.stringify(snap));
}

function clearLiveMatchState() {
  localStorage.removeItem(LIVE_MATCH_KEY);
}

window.addEventListener("DOMContentLoaded", () => {
  try {
    const raw = localStorage.getItem(LIVE_MATCH_KEY);
    if (!raw) return;
    const snap = JSON.parse(raw);
    if (!snap || !snap.quizQuestions || !snap.endTimestamp) {
      clearLiveMatchState();
      return;
    }

    const realRemaining = Math.floor((snap.endTimestamp - Date.now()) / 1000);
    Object.assign(config, snap.config || {});
    if (!config.gameMode) config.gameMode = "survival";
    quizQuestions = snap.quizQuestions;
    currentIndex = snap.currentIndex || 0;
    wave = snap.wave || 1;
    totalSurvivedSeconds = snap.totalSurvivedSeconds || 0;
    userResults = snap.userResults || [];
    examAnswers = Array.isArray(snap.examAnswers)
      ? snap.examAnswers
      : new Array(quizQuestions.length).fill(null);
    examFlags = Array.isArray(snap.examFlags)
      ? snap.examFlags
      : new Array(quizQuestions.length).fill(false);

    const lobby = document.getElementById("lobbyScreen");
    const appBox = document.getElementById("mainAppContainer");
    if (lobby) lobby.hidden = true;
    if (appBox) appBox.hidden = false;
    startScreen.hidden = true;

    if (realRemaining <= 0) {
      timeLeft = 0;
      clearLiveMatchState();
      showResults();
      return;
    }

    timeLeft = realRemaining;
    resultScreen.hidden = true;
    quizScreen.hidden = false;
    document.title = "A/L Maths Survival Challenge (Resumed)";
    updateTimerUI();

    if (snap.isCheckpoint) {
      questionText.hidden = true;
      optionsContainer.hidden = true;
      checkpointBox.hidden = false;
      checkpointTitle.innerText = `🎉 Wave ${wave} Complete! (Resumed)`;
      checkpointStats.innerHTML = `⏱️ Updated Time Bank: <strong>${timeLeft}s</strong> • Push into Wave ${wave + 1} or cash out now?`;
      nextWaveBtn.innerText = `Continue to Wave ${wave + 1} 🚀`;
    } else {
      checkpointBox.hidden = true;
      questionText.hidden = false;
      optionsContainer.hidden = false;
      startGlobalTimer();
      loadQuestion();
    }
  } catch (e) {
    clearLiveMatchState();
  }
});
var examAnswers = [];
var examFlags = [];

function appendRemainingUnanswered(reasonText = "⏰ Unanswered (Time Out)") {
  if (!quizQuestions || quizQuestions.length === 0) return;

  if (config.gameMode === "exam") {
    quizQuestions.forEach((q, idx) => {
      const chosen = examAnswers[idx];
      const isAnswered = chosen !== null && chosen !== undefined;
      userResults.push({
        qNumber: userResults.length + 1,
        topic: q.topic,
        question: q.question,
        options: q.options,
        selectedAnswer: isAnswered ? chosen : "⏰ Unanswered (Skipped)",
        correctAnswer: q.answer,
        steps: q.steps || "Step-by-step solution available.",
        isCorrect: isAnswered ? chosen === q.answer : false,
        isUnanswered: !isAnswered,
        timeTaken: Math.max(
          1,
          Math.round(totalSurvivedSeconds / quizQuestions.length),
        ),
      });
    });
    return;
  }

  for (let i = currentIndex; i < quizQuestions.length; i++) {
    const remQ = quizQuestions[i];
    userResults.push({
      qNumber: userResults.length + 1,
      topic: remQ.topic,
      question: remQ.question,
      options: remQ.options,
      selectedAnswer: reasonText,
      correctAnswer: remQ.answer,
      steps: remQ.steps || "Step-by-step solution available.",
      isCorrect: false,
      isUnanswered: true,
      timeTaken: 0,
    });
  }
}

function renderExamNavigator() {
  let nav = document.getElementById("examPaperNavBox");
  if (config.gameMode !== "exam") {
    if (nav) nav.remove();
    return;
  }
  if (!nav) {
    nav = document.createElement("div");
    nav.id = "examPaperNavBox";
    nav.style.cssText =
      "background:rgba(15,23,42,0.75);border:1px solid rgba(56,189,248,0.35);border-radius:12px;padding:10px;margin-bottom:12px;";
    questionText.insertAdjacentElement("beforebegin", nav);
  }

  const answeredCount = examAnswers.filter((a) => a !== null).length;
  nav.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:#94a3b8;margin-bottom:8px;">
      <span>📝 Wave ${wave}/${config.maxWaves} Paper • Answered: <strong style="color:#34d399;">${answeredCount}/${quizQuestions.length}</strong></span>
      <button type="button" id="examFlagBtn" class="mini-btn" style="padding:3px 9px;font-size:0.75rem;border-color:#fbbf24;color:#fbbf24;">
        ${examFlags[currentIndex] ? "🚩 Unflag Q" + (currentIndex + 1) : "🏳️ Flag for Later"}
      </button>
    </div>
    <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;margin-bottom:8px;">
            ${quizQuestions
              .map((_, idx) => {
                const isCur = idx === currentIndex;
                const isAns = examAnswers[idx] !== null;
                const isFlg = examFlags[idx];
                let bg = "#1e293b";
                let border = "1px solid #334155";
                let col = "#f8fafc";
                if (isAns) {
                  bg = "color-mix(in srgb, var(--accent) 30%, #1e293b)";
                  border =
                    "1px solid color-mix(in srgb, var(--accent) 65%, transparent)";
                }
                if (isFlg) {
                  bg = "rgba(239, 68, 68, 0.34)";
                  border = "1.5px solid #ef4444";
                  col = "#fecaca";
                }
                if (isCur) {
                  bg = "var(--accent)";
                  border = "2px solid var(--accent-glow)";
                  col = "#000";
                }
                const curScale = isCur
                  ? "transform:scale(1.05);box-shadow:0 0 10px var(--accent-glow);"
                  : "";
                return `<button type="button" class="exam-jump-btn" data-qidx="${idx}" style="width:32px;height:30px;background:${bg};border:${border};border-radius:7px;color:${col};font-weight:900;font-size:0.84rem;cursor:pointer;transition:transform 0.15s ease;${curScale}">
              ${idx + 1}
            </button>`;

                return `<button type="button" class="exam-jump-btn" data-qidx="${idx}" style="width:32px;height:30px;background:${bg};border:${border};border-radius:7px;color:${col};font-weight:800;font-size:0.82rem;cursor:pointer;">
            ${idx + 1}
          </button>`;
              })
              .join("")}

    </div>
    <div style="display:flex;justify-content:space-between;gap:8px;">
      <button type="button" id="examPrevBtn" class="secondary-btn" style="padding:5px 10px;font-size:0.78rem;" ${currentIndex === 0 ? "disabled" : ""}>⬅ Prev</button>
      <button type="button" id="examSubmitWaveBtn" class="primary-btn" style="padding:5px 14px;font-size:0.8rem;">📤 Submit Wave ${wave}</button>
      <button type="button" id="examNextBtn" class="secondary-btn" style="padding:5px 10px;font-size:0.78rem;" ${currentIndex >= quizQuestions.length - 1 ? "disabled" : ""}>Next ➡</button>
    </div>
  `;

  nav.querySelectorAll(".exam-jump-btn").forEach((b) => {
    b.onclick = () => {
      currentIndex = Number(b.dataset.qidx);
      loadQuestion();
    };
  });
  nav.querySelector("#examFlagBtn").onclick = () => {
    const wasFlagged = examFlags[currentIndex];
    examFlags[currentIndex] = !wasFlagged;
    if (!wasFlagged && currentIndex < quizQuestions.length - 1) {
      currentIndex++;
      loadQuestion();
    } else {
      renderExamNavigator();
      saveLiveMatchState();
    }
  };

  nav.querySelector("#examPrevBtn").onclick = () => {
    if (currentIndex > 0) {
      currentIndex--;
      loadQuestion();
    }
  };
  nav.querySelector("#examNextBtn").onclick = () => {
    if (currentIndex < quizQuestions.length - 1) {
      currentIndex++;
      loadQuestion();
    }
  };
  nav.querySelector("#examSubmitWaveBtn").onclick = () => {
    if (
      answeredCount < quizQuestions.length &&
      !confirm(
        `You still have ${quizQuestions.length - answeredCount} unanswered question(s) in Wave ${wave}.\n\nSubmit Wave anyway? (Unanswered questions deduct small XP)`,
      )
    ) {
      return;
    }
    finishCurrentWave();
  };
}

const EXAM_FIXED_DURATIONS = {
  veryeasy: 1800,
  easy: 1500,
  medium: 1200,
  hard: 900,
  veryhard: 600,
  custom: 1200,
};

// --- 1. START SURVIVAL / PER-Q / EXAM QUIZ ---
function startQuiz() {
  updateConfigFromInputs();
  clearInterval(timerId);

  quizQuestions = generateWaveQuestions(config.selectedTopics, config.preset);
  if (
    config.gameMode === "trig_gauntlet" &&
    typeof trigIdentities !== "undefined"
  ) {
    quizQuestions = [...trigIdentities]
      .sort(() => Math.random() - 0.5)
      .map((item) => ({
        topic: "Trig Identities",
        question: item.q,
        options: makeOptions(item.ans, item.wrongs),
        answer: item.ans,
        steps: item.steps,
      }));
    config.maxWaves = 1;
    timeLeft = 240;
  }

  examAnswers = new Array(quizQuestions.length).fill(null);
  examFlags = new Array(quizQuestions.length).fill(false);
  currentIndex = 0;
  wave = 1;
  timeLeft =
    config.gameMode === "trig_gauntlet"
      ? 240
      : config.gameMode === "exam"
        ? EXAM_FIXED_DURATIONS[config.preset] || 1200
        : config.gameMode === "perq"
          ? config.perQTime
          : config.initialTime;

  totalSurvivedSeconds = 0;
  userResults = [];
  timeBonus.innerText = "";

  document.title =
    config.gameMode === "exam"
      ? "A/L Maths Exam Paper Mode"
      : "A/L Maths Survival Challenge";
  startScreen.hidden = true;
  resultScreen.hidden = true;
  quizScreen.hidden = false;

  checkpointBox.hidden = true;
  questionText.hidden = false;
  optionsContainer.hidden = false;

  updateTimerUI();
  startGlobalTimer();
  loadQuestion();
}

// --- 2. GLOBAL / PER-Q / EXAM FIXED TIMER ---
function startGlobalTimer() {
  clearInterval(timerId);
  timerId = setInterval(() => {
    totalSurvivedSeconds++;
    timeLeft--;
    updateTimerUI();

    if (timeLeft <= 0) {
      timeLeft = 0;
      updateTimerUI();
      clearInterval(timerId);

      if (config.gameMode === "exam") {
        document.getElementById("examEndPromptModal")?.remove();
        finishCurrentWave();
      } else if (config.gameMode === "perq") {
        const curQ = quizQuestions[currentIndex];
        userResults.push({
          qNumber: userResults.length + 1,
          topic: curQ.topic,
          question: curQ.question,
          options: curQ.options,
          selectedAnswer: "⏰ Unanswered (Time Out)",
          correctAnswer: curQ.answer,
          steps: curQ.steps || "Step-by-step solution available.",
          isCorrect: false,
          isUnanswered: true,
          timeTaken: config.perQTime,
        });
        currentIndex++;
        if (currentIndex >= quizQuestions.length) {
          finishCurrentWave();
        } else {
          timeLeft = config.perQTime;
          updateTimerUI();
          startGlobalTimer();
          loadQuestion();
        }
      } else {
        appendRemainingUnanswered("⏰ Unanswered (Time Out)");
        showResults();
      }
    }
  }, 1000);
}

function updateTimerUI() {
  if (config.gameMode === "exam") {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    timerText.innerText = `📝 ${m}m ${s < 10 ? "0" : ""}${s}s`;
    const maxExamT = EXAM_FIXED_DURATIONS[config.preset] || 1200;
    const pct = Math.min(100, (timeLeft / maxExamT) * 100);
    timerBar.style.width = pct + "%";
    if (timeLeft <= 120) {
      timerBar.style.backgroundColor = "#ef4444";
      timerText.style.color = "#f87171";
    } else {
      timerBar.style.backgroundColor = "#38bdf8";
      timerText.style.color = "#38bdf8";
    }
    return;
  }

  const maxT =
    config.gameMode === "perq" ? config.perQTime : config.initialTime;
  timerText.innerText = timeLeft + "s";
  const percent = Math.min(100, (timeLeft / Math.max(1, maxT)) * 100);
  timerBar.style.width = percent + "%";

  const lowThresh = config.gameMode === "perq" ? 5 : 20;
  if (timeLeft <= lowThresh) {
    timerBar.style.backgroundColor = "#ef4444";
    timerText.style.color = "#f87171";
  } else {
    timerBar.style.backgroundColor = "#10b981";
    timerText.style.color = "#34d399";
  }
}

function showBonusPopup(text, color) {
  timeBonus.innerText = text;
  timeBonus.style.color = color;
  setTimeout(() => {
    timeBonus.innerText = "";
  }, 900);
}
// --- 3. LOAD QUESTION ---
function loadQuestion() {
  window._qSlideDir =
    typeof window._prevQIndex === "number" && currentIndex < window._prevQIndex
      ? "backward"
      : "forward";
  window._prevQIndex = currentIndex;

  const currentQ = quizQuestions[currentIndex];
  questionStartTime = totalSurvivedSeconds;

  if (config.gameMode === "perq") {
    timeLeft = config.perQTime;
    updateTimerUI();
  }

  const qNumDisplay =
    config.gameMode === "exam" ? currentIndex + 1 : userResults.length + 1;
  const isEnLang =
    typeof window.APP_LANG !== "undefined" && window.APP_LANG === "en";
  qCounter.innerText = isEnLang
    ? `Q #${qNumDisplay} (Wave ${wave}/${config.maxWaves})`
    : `ප්‍රශ්නය #${qNumDisplay} (වටය ${wave}/${config.maxWaves})`;
  topicBadge.innerText =
    typeof getTopicDisplayName === "function"
      ? getTopicDisplayName(currentQ.topic)
      : currentQ.topic;

  questionText.hidden = false;
  optionsContainer.hidden = false;
  questionText.style.opacity = "1";
  optionsContainer.style.opacity = "1";

  questionText.innerHTML = formatMath(currentQ.question);

  renderExamNavigator();
  let giveUpBtn = document.getElementById("midQuizGiveUpBtn");
  if (!giveUpBtn && timerText?.parentElement) {
    giveUpBtn = document.createElement("button");
    giveUpBtn.type = "button";
    giveUpBtn.id = "midQuizGiveUpBtn";
    giveUpBtn.className = "mini-btn";
    giveUpBtn.style.cssText =
      "border-color:#ef4444;color:#f87171;padding:4px 10px;font-size:0.75rem;font-weight:800;margin-left:8px;";
    timerText.parentElement.appendChild(giveUpBtn);
  }
  if (giveUpBtn) {
    const isEnG =
      typeof window.APP_LANG !== "undefined" && window.APP_LANG === "en";
    giveUpBtn.textContent = isEnG ? "🏳️ Give Up" : "🏳️ අත්හරින්න";
    giveUpBtn.onclick = () => {
      if (config.gameMode === "trig_gauntlet") {
        clearInterval(timerId);
        clearLiveMatchState();
        quizScreen.hidden = true;
        startScreen.hidden = false;
        return;
      }
      const maxDur =
        config.gameMode === "exam"
          ? EXAM_FIXED_DURATIONS[config.preset] || 1200
          : config.gameMode === "perq"
            ? config.perQTime
            : config.initialTime;
      const pctLeft = (timeLeft / Math.max(1, maxDur)) * 100;
      const isPenalized = pctLeft < 50;
      const warnMsg = isPenalized
        ? isEnG
          ? `⚠️ DANGER: Your remaining time is below 50% (${Math.round(pctLeft)}%).\n\nGiving up now will record this run as a FAILED/UNANSWERED match and apply FULL Rank XP Penalties!\n\nAre you sure you want to Give Up?`
          : `⚠️ අවවාදයයි: ඔබේ ඉතිරි කාලය 50% ට වඩා අඩුයි (${Math.round(pctLeft)}%).\n\nදැන් අත්හැරියහොත් ඉතිරි ප්‍රශ්න සියල්ල වැරදි/මඟහැරිය ලෙස සටහන් වී සම්පූර්ණ Rank XP දඩය අය කෙරේ!\n\nඅත්හැරීමට විශ්වාසද?`
        : isEnG
          ? `🏳️ Safe Exit (${Math.round(pctLeft)}% time left):\n\nSince ≥ 50% time remains, you can exit safely with 0 XP Gain and 0 XP Penalty.\n\nExit match now?`
          : `🏳️ ආරක්ෂිත පිටවීම (කාලය ${Math.round(pctLeft)}% ක් ඉතිරිව ඇත):\n\n50% ට වඩා කාලය ඉතිරිව ඇති බැවින් කිසිදු XP දඩයකින් තොරව (0 XP) පිටවිය හැක.\n\nදැන් පිටවීමට අවශ්‍යද?`;

      if (!confirm(warnMsg)) return;
      clearInterval(timerId);
      clearLiveMatchState();
      if (isPenalized) {
        appendRemainingUnanswered("🏳️ Gave Up (<50% Time)");
        showResults();
      } else {
        quizScreen.hidden = true;
        startScreen.hidden = false;
      }
    };
  }

  const lifeBar = document.getElementById("lifelinesBar");

  if (lifeBar)
    lifeBar.style.display =
      config.gameMode === "exam" || config.gameMode === "trig_gauntlet"
        ? "none"
        : "";

  optionsContainer.innerHTML = "";
  currentQ.options.forEach((option) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.dataset.rawOpt = option;
    btn.innerText =
      typeof translateMathText === "function"
        ? translateMathText(option)
        : option;
    if (config.gameMode === "exam" && examAnswers[currentIndex] === option) {
      btn.style.borderColor = "#38bdf8";
      btn.style.background = "rgba(56,189,248,0.22)";
    }
    btn.addEventListener("click", () => handleAnswer(option, btn));
    optionsContainer.appendChild(btn);
  });
  if (typeof onQuestionLoaded === "function") onQuestionLoaded(currentQ);
  saveLiveMatchState();
}

function finishCurrentWave() {
  clearInterval(timerId);
  if (config.gameMode === "exam") {
    appendRemainingUnanswered();
  }

  document.getElementById("examPaperNavBox")?.remove();
  const lifeBar = document.getElementById("lifelinesBar");

  if (lifeBar) lifeBar.style.display = "";

  if (wave >= config.maxWaves) {
    showResults();
    return;
  }

  const waveQs = userResults.slice(-quizQuestions.length);
  const waveCorrect = waveQs.filter((r) => r.isCorrect).length;
  const waveAcc = Math.round((waveCorrect / quizQuestions.length) * 100);

  let rewardMsg = "";
  if (config.gameMode === "survival") {
    const waveBonusSecs = Math.round((waveAcc / 100) * config.waveReward);
    timeLeft += waveBonusSecs;
    updateTimerUI();
    const bMins = Math.floor(waveBonusSecs / 60);
    const bSecs = waveBonusSecs % 60;
    const bonusStr = bMins > 0 ? bMins + "m " + bSecs + "s" : bSecs + "s";
    rewardMsg = `🎁 <strong>Wave Clear Reward: +${bonusStr} (+${waveBonusSecs}s)</strong><br>⏱️ Updated Time Bank: <strong>${timeLeft}s</strong> • `;
  }

  questionText.hidden = true;
  optionsContainer.hidden = true;
  checkpointBox.hidden = false;
  checkpointBox.style.display = "block";
  checkpointTitle.innerText =
    "🎉 Wave " + wave + " Complete! (" + waveAcc + "% Accuracy)";
  checkpointStats.innerHTML =
    rewardMsg + "Push into Wave " + (wave + 1) + " or cash out now?";
  nextWaveBtn.innerText = "Continue to Wave " + (wave + 1) + " 🚀";
  saveLiveMatchState();
}
function showExamEndPrompt() {
  const unansIdx = examAnswers.findIndex((a) => a === null);
  const flagIdx = examFlags.findIndex((f) => f === true);
  const unansCount = examAnswers.filter((a) => a === null).length;
  const flagCount = examFlags.filter((f) => f === true).length;

  let modal = document.getElementById("examEndPromptModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "examEndPromptModal";
    modal.style.cssText =
      "position:fixed;inset:0;background:rgba(2,6,23,0.85);backdrop-filter:blur(6px);z-index:99998;display:flex;align-items:center;justify-content:center;padding:20px;";
    document.body.appendChild(modal);
  }

  const hasPending = unansCount > 0 || flagCount > 0;
  const targetIdx = flagIdx !== -1 ? flagIdx : unansIdx;

  modal.innerHTML = `
    <div style="max-width:410px;width:100%;background:#0f172a;border:1.5px solid ${hasPending ? "#fbbf24" : "#34d399"};border-radius:16px;padding:24px;text-align:center;box-shadow:0 0 35px rgba(56,189,248,0.3);">
      <div style="font-size:2.3rem;margin-bottom:8px;">${hasPending ? "🚩📝" : "✅🚀"}</div>
      <h3 style="color:${hasPending ? "#fbbf24" : "#34d399"};margin:0 0 8px;">
        ${hasPending ? "Pending Questions Found!" : "All Questions Answered!"}
      </h3>
      <p style="color:#cbd5e1;font-size:0.9rem;line-height:1.5;margin-bottom:16px;">
        ${
          hasPending
            ? `You still have <strong>${flagCount} Flagged</strong> and <strong>${unansCount} Unanswered</strong> question(s) in Wave ${wave}.`
            : `Every single question in Wave ${wave} is answered! Ready to submit your paper?`
        }
      </p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        ${
          hasPending
            ? `<button type="button" class="secondary-btn" style="flex:1;" id="examReviewPendingBtn">🔍 Review Q${targetIdx + 1}</button>`
            : `<button type="button" class="secondary-btn" style="flex:1;" onclick="document.getElementById('examEndPromptModal').remove()">Stay &amp; Check</button>`
        }
        <button type="button" class="primary-btn" style="flex:1;" id="examConfirmSubmitBtn">📤 Submit Wave ${wave}</button>
      </div>
    </div>
  `;

  if (hasPending) {
    modal.querySelector("#examReviewPendingBtn").onclick = () => {
      modal.remove();
      currentIndex = targetIdx;
      loadQuestion();
    };
  }
  modal.querySelector("#examConfirmSubmitBtn").onclick = () => {
    modal.remove();
    finishCurrentWave();
  };
}

// --- 4. HANDLE ANSWER ---
function handleAnswer(selectedOption, clickedBtn) {
  if (config.gameMode === "exam") {
    examAnswers[currentIndex] = selectedOption;
    if (currentIndex < quizQuestions.length - 1) {
      currentIndex++;
      loadQuestion();
    } else {
      optionsContainer.querySelectorAll(".option-btn").forEach((b) => {
        const isPicked = b.innerText === selectedOption;
        b.style.borderColor = isPicked ? "#38bdf8" : "";
        b.style.background = isPicked ? "rgba(56,189,248,0.22)" : "";
      });
      renderExamNavigator();
      saveLiveMatchState();
      showExamEndPrompt();
    }
    return;
  }

  const currentQ = quizQuestions[currentIndex];
  const timeTaken = Math.max(1, totalSurvivedSeconds - questionStartTime);
  const rawOpt = clickedBtn?.dataset?.rawOpt || selectedOption;
  const isCorrect = selectedOption === currentQ.answer;

  const allBtns = optionsContainer.querySelectorAll(".option-btn");
  allBtns.forEach((btn) => {
    btn.disabled = true;
    if ((btn.dataset.rawOpt || btn.innerText) === currentQ.answer) {
      btn.classList.add("correct");
    } else if (btn === clickedBtn && !isCorrect) {
      btn.classList.add("wrong");
    }
  });

  if (config.gameMode === "survival") {
    if (isCorrect) {
      if (config.bonusTime > 0) {
        timeLeft += config.bonusTime;
        showBonusPopup("+" + config.bonusTime + "s", "#34d399");
      }
    } else {
      if (config.penaltyTime > 0) {
        timeLeft = Math.max(0, timeLeft - config.penaltyTime);
        showBonusPopup("-" + config.penaltyTime + "s", "#f87171");
      }
    }
    updateTimerUI();
  }

  userResults.push({
    qNumber: userResults.length + 1,
    topic: currentQ.topic,
    question: currentQ.question,
    options: currentQ.options,
    selectedAnswer: selectedOption,
    correctAnswer: currentQ.answer,
    steps: currentQ.steps || "Step-by-step solution available.",
    isCorrect: isCorrect,
    isUnanswered: false,
    timeTaken: timeTaken,
  });

  if (config.gameMode === "trig_gauntlet" && !isCorrect) {
    quizQuestions.push({
      ...currentQ,
      options: [...currentQ.options].sort(() => Math.random() - 0.5),
    });
  }

  if (config.gameMode === "survival" && timeLeft <= 0) {
    clearInterval(timerId);
    appendRemainingUnanswered("⏰ Unanswered (Time Out)");
    setTimeout(showResults, 400);
    return;
  }

  setTimeout(() => {
    currentIndex++;
    if (currentIndex >= quizQuestions.length) {
      finishCurrentWave();
      return;
    }
    loadQuestion();
  }, 400);
}

// --- HELPER: STAT CARD THEME APPLIER ---
function applyCardTheme(cardEl, level) {
  const themes = {
    green: {
      bg: "rgba(16, 185, 129, 0.14)",
      border: "rgba(16, 185, 129, 0.45)",
      text: "#34d399",
    },
    amber: {
      bg: "rgba(251, 191, 36, 0.14)",
      border: "rgba(251, 191, 36, 0.45)",
      text: "#fbbf24",
    },
    red: {
      bg: "rgba(239, 68, 68, 0.14)",
      border: "rgba(239, 68, 68, 0.45)",
      text: "#f87171",
    },
  };

  const t = themes[level];
  cardEl.style.backgroundColor = t.bg;
  cardEl.style.borderColor = t.border;
  cardEl.querySelector(".stat-label").style.color = t.text;
  cardEl.querySelector(".stat-value").style.color = t.text;
}
// --- 5. FINAL SURVIVAL REPORT ---
function showResults() {
  clearLiveMatchState();
  clearInterval(timerId);
  quizScreen.hidden = true;
  resultScreen.hidden = false;
  document.title = "Performance & Weakness Report";

  const isEn =
    typeof window.APP_LANG !== "undefined" && window.APP_LANG === "en";
  const resTitleEl = document.querySelector("#resultScreen h2");
  if (resTitleEl)
    resTitleEl.textContent = isEn
      ? "Performance & Weakness Report"
      : "කාර්යසාධන සහ දුර්වලතා වාර්තාව";
  document.querySelector("#scoreCard .stat-label").textContent = isEn
    ? "Score"
    : "ලකුණු";
  document.querySelector("#accuracyCard .stat-label").textContent = isEn
    ? "Accuracy"
    : "නිරවද්‍යතාව";
  document.querySelector("#timeTakenCard .stat-label").textContent = isEn
    ? "Time Taken"
    : "ගතවූ කාලය";
  document.querySelector("#remainingTimeCard .stat-label").textContent = isEn
    ? "Time Remaining"
    : "ඉතිරි කාලය";

  const scoreCard = document.getElementById("scoreCard");
  const accuracyCard = document.getElementById("accuracyCard");
  const timeTakenCard = document.getElementById("timeTakenCard");
  const remainingTimeCard = document.getElementById("remainingTimeCard");

  const scoreText = document.getElementById("scoreText");
  const accuracyText = document.getElementById("accuracyText");
  const totalTimeText = document.getElementById("totalTimeText");
  const remainingTimeText = document.getElementById("remainingTimeText");
  const weaknessBox = document.getElementById("weaknessBox");
  const reviewList = document.getElementById("reviewList");

  const totalAttempted = userResults.length;
  const correctCount = userResults.filter((r) => r.isCorrect).length;
  const accuracy =
    totalAttempted > 0 ? Math.round((correctCount / totalAttempted) * 100) : 0;

  scoreText.innerText = correctCount + " / " + totalAttempted;
  accuracyText.innerText = accuracy + "%";

  let accLevel = "red";
  if (accuracy > 70) accLevel = "green";
  else if (accuracy >= 40) accLevel = "amber";

  applyCardTheme(scoreCard, accLevel);
  applyCardTheme(accuracyCard, accLevel);

  const mins = Math.floor(totalSurvivedSeconds / 60);
  const secs = totalSurvivedSeconds % 60;
  totalTimeText.innerText = mins > 0 ? mins + "m " + secs + "s" : secs + "s";

  const answeredResults = userResults.filter((r) => !r.isUnanswered);
  const answeredTotalTime = answeredResults.reduce(
    (s, r) => s + (r.timeTaken || 0),
    0,
  );
  const avgTimePerQ =
    answeredResults.length > 0 ? answeredTotalTime / answeredResults.length : 0;

  let speedLevel = "green";
  if (avgTimePerQ > 60 || accuracy < 40) speedLevel = "red";
  else if (avgTimePerQ > 30 || accuracy <= 70) speedLevel = "amber";
  applyCardTheme(timeTakenCard, speedLevel);

  const remMins = Math.floor(timeLeft / 60);
  const remSecs = timeLeft % 60;
  remainingTimeText.innerText =
    remMins > 0 ? remMins + "m " + remSecs + "s" : remSecs + "s";

  let remLevel = "red";
  if (timeLeft >= 90) remLevel = "green";
  else if (timeLeft >= 30) remLevel = "amber";
  applyCardTheme(remainingTimeCard, remLevel);

  weaknessBox.style.backgroundColor = "transparent";
  weaknessBox.style.border = "none";
  weaknessBox.style.padding = "0";

  if (totalAttempted === 0) {
    weaknessBox.innerHTML =
      '<div style="background: rgba(30, 41, 59, 0.8); border: 1px solid #334155; border-radius: 10px; padding: 16px; color: #cbd5e1;">⏰ Time\'s up! No questions were answered.</div>';
    reviewList.innerHTML = "";
    return;
  }

  const topicMap = {};
  const unansweredCounts = {};
  userResults.forEach((r) => {
    if (r.isUnanswered) {
      unansweredCounts[r.topic] = (unansweredCounts[r.topic] || 0) + 1;
      return;
    }
    if (!topicMap[r.topic]) topicMap[r.topic] = { total: 0, correct: 0 };
    topicMap[r.topic].total++;
    if (r.isCorrect) topicMap[r.topic].correct++;
  });

  const strongTopics = [];
  const weakTopics = [];

  for (const [topic, stats] of Object.entries(topicMap)) {
    if (stats.total < 2) continue; // Minimum 2 attempted questions required for Mastery/Weakness verdict!
    const topicAcc = Math.round((stats.correct / stats.total) * 100);
    const label =
      topic +
      " — <strong>" +
      topicAcc +
      "%</strong> (" +
      stats.correct +
      "/" +
      stats.total +
      ")";
    if (topicAcc >= 80) strongTopics.push(label);
    else if (topicAcc < 60) weakTopics.push(label);
  }

  const speedPool = answeredResults.length > 0 ? answeredResults : userResults;
  const slowestQ = speedPool.reduce((prev, curr) =>
    curr.timeTaken > prev.timeTaken ? curr : prev,
  );
  const fastestQ = speedPool.reduce((prev, curr) =>
    curr.timeTaken < prev.timeTaken ? curr : prev,
  );

  let grandMasterBadge = "";
  if (wave === config.maxWaves && currentIndex >= quizQuestions.length) {
    if (totalAttempted >= 200) {
      grandMasterBadge =
        '<p style="color: #fbbf24; margin-bottom: 8px;">👑 <strong>LEGENDARY 200-QUESTION GRAND MASTER!</strong> Conquered all 20 waves!</p>';
    } else if (totalAttempted >= 100) {
      grandMasterBadge =
        '<p style="color: #38bdf8; margin-bottom: 8px;">🏆 <strong>' +
        totalAttempted +
        "-QUESTION CENTURY MASTER!</strong> Conquered all " +
        config.maxWaves +
        " waves!</p>";
    } else {
      grandMasterBadge =
        '<p style="color: #34d399; margin-bottom: 8px;">🎖️ <strong>WAVE CHAMPION!</strong> You conquered all ' +
        config.maxWaves +
        " configured waves!</p>";
    }
  }

  const modeLabel =
    config.gameMode === "exam"
      ? "Exam Paper Mode (Fixed Timer)"
      : config.gameMode === "perq"
        ? "Per-Question Timer (" + config.perQTime + "s/Q)"
        : config.bonusTime === 0 && config.penaltyTime === 0
          ? "Pure Blitz Mode (No Bonus/Penalty)"
          : "+" +
            config.bonusTime +
            "s Bonus / -" +
            config.penaltyTime +
            "s Penalty";

  const telemetryItems =
    answeredResults.length > 0
      ? "<li><strong>Average Pace:</strong> " +
        avgTimePerQ.toFixed(1) +
        "s per answered question</li>" +
        "<li><strong>Fastest Solve:</strong> #" +
        fastestQ.qNumber +
        " " +
        fastestQ.topic +
        " (" +
        fastestQ.timeTaken +
        "s)</li>" +
        "<li><strong>Slowest Solve:</strong> #" +
        slowestQ.qNumber +
        " " +
        slowestQ.topic +
        " (" +
        slowestQ.timeTaken +
        "s)</li>"
      : "<li><strong>Speed Telemetry:</strong> No questions were answered in time.</li>";

  const neutralCardHTML =
    '<div style="background: rgba(30, 41, 59, 0.85); border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 10px; padding: 16px; color: #e2e8f0; margin-bottom: 14px;">' +
    grandMasterBadge +
    '<p style="margin-bottom: 8px;">🔥 <strong>Run Stats:</strong> Reached <strong>Wave ' +
    wave +
    " / " +
    config.maxWaves +
    "</strong> and solved <strong>" +
    correctCount +
    " / " +
    totalAttempted +
    "</strong> questions correctly!</p>" +
    '<p style="margin-bottom: 10px; font-size: 0.92rem; color: #94a3b8;">⚙️ <strong>Run Settings:</strong> ' +
    modeLabel +
    " &nbsp;|&nbsp; Active Topics: <strong>" +
    config.selectedTopics.length +
    "</strong></p>" +
    '<div style="padding-top: 10px; border-top: 1px solid rgba(148, 163, 184, 0.2);">' +
    '<strong style="color: #38bdf8;">⏱️ Speed Telemetry:</strong>' +
    '<ul style="margin: 6px 0 0 22px; line-height: 1.6; color: #cbd5e1;">' +
    telemetryItems +
    "</ul></div></div>";

  const strongCardHTML =
    strongTopics.length > 0
      ? '<div style="background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.45); border-radius: 10px; padding: 16px; color: #a7f3d0; margin-bottom: 14px;">' +
        '<strong style="color: #34d399;">🏆 Mastered Topics (≥ 80% Accuracy, 2+ Qs):</strong>' +
        '<ul style="margin: 6px 0 0 22px; line-height: 1.6;">' +
        strongTopics.map((item) => "<li>" + item + "</li>").join("") +
        "</ul></div>"
      : "";

  let weakCardHTML = "";
  if (weakTopics.length > 0) {
    const isSevere = weakTopics.length >= 4;
    const wBg = isSevere
      ? "rgba(239, 68, 68, 0.14)"
      : "rgba(251, 191, 36, 0.14)";
    const wBorder = isSevere
      ? "rgba(239, 68, 68, 0.45)"
      : "rgba(251, 191, 36, 0.45)";
    const wTitle = isSevere ? "#f87171" : "#fbbf24";
    const wText = isSevere ? "#fecaca" : "#fde68a";

    weakCardHTML =
      '<div style="background: ' +
      wBg +
      "; border: 1px solid " +
      wBorder +
      "; border-radius: 10px; padding: 16px; color: " +
      wText +
      '; margin-bottom: 14px;">' +
      '<strong style="color: ' +
      wTitle +
      ';">⚠️ Weak Areas (&lt; 60% Accuracy, 2+ Qs — Needs Practice):</strong>' +
      '<ul style="margin: 6px 0 0 22px; line-height: 1.6;">' +
      weakTopics.map((item) => "<li>" + item + "</li>").join("") +
      "</ul></div>";
  } else {
    weakCardHTML =
      '<div style="background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.45); border-radius: 10px; padding: 14px 16px; color: #34d399; margin-bottom: 14px;">' +
      "✨ <strong>Zero Weak Areas!</strong> Every topic with 2+ questions scored 60% or above!</div>";
  }

  const unansweredEntries = Object.entries(unansweredCounts);
  const unansweredCardHTML =
    unansweredEntries.length > 0
      ? '<div style="background: rgba(100, 116, 139, 0.16); border: 1px solid rgba(148, 163, 184, 0.45); border-radius: 10px; padding: 14px 16px; color: #cbd5e1;">' +
        '<div style="margin-bottom:8px;"><strong style="color: #e2e8f0;">⏰ Unanswered / Skipped Topics (' +
        unansweredEntries.length +
        "):</strong></div>" +
        '<div style="display:flex;flex-wrap:wrap;gap:7px;">' +
        unansweredEntries
          .map(
            ([t, cnt]) =>
              '<span style="background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.35);color:#e2e8f0;padding:4px 10px;border-radius:999px;font-size:0.8rem;font-weight:600;">' +
              t +
              ' <span style="color:#fbbf24;">(' +
              cnt +
              " Q)</span></span>",
          )
          .join("") +
        "</div></div>"
      : "";

  weaknessBox.innerHTML =
    neutralCardHTML + strongCardHTML + weakCardHTML + unansweredCardHTML;

  const timeTagText = (res) => {
    if (res.isUnanswered) return "⏰ Unanswered";
    if (
      config.gameMode !== "survival" ||
      (config.bonusTime === 0 && config.penaltyTime === 0)
    ) {
      return res.isCorrect ? "✅ Correct" : "❌ Wrong";
    }
    return res.isCorrect
      ? "✅ +" + config.bonusTime + "s"
      : "❌ -" + config.penaltyTime + "s";
  };

  reviewList.innerHTML = "";
  userResults.forEach((res) => {
    const card = document.createElement("div");
    card.className =
      "review-card " +
      (res.isUnanswered
        ? "card-unanswered"
        : res.isCorrect
          ? "card-correct"
          : "card-wrong");
    const dispTopic =
      typeof getTopicDisplayName === "function"
        ? getTopicDisplayName(res.topic)
        : res.topic;
    const dispSel =
      typeof translateMathText === "function"
        ? translateMathText(res.selectedAnswer)
        : res.selectedAnswer;
    const dispAns =
      typeof translateMathText === "function"
        ? translateMathText(res.correctAnswer)
        : res.correctAnswer;
    const wrongExtra = !res.isCorrect
      ? ` | ${isEn ? "Correct Answer" : "නිවැරදි පිළිතුර"}: <strong>${dispAns}</strong>`
      : "";
    const timeSuffix = res.isUnanswered ? "" : " (" + res.timeTaken + "s)";

    card.innerHTML =
      '<div class="review-header">' +
      "<span><strong>#" +
      res.qNumber +
      " • " +
      dispTopic +
      "</strong></span>" +
      "<span>" +
      timeTagText(res) +
      timeSuffix +
      " 🔍</span></div>" +
      '<p class="review-q">' +
      formatMath(res.question) +
      "</p>" +
      '<p class="review-ans">' +
      (isEn ? "Your Answer" : "ඔබේ පිළිතුර") +
      ": <strong>" +
      dispSel +
      "</strong>" +
      wrongExtra +
      "</p>";

    card.addEventListener("click", () => openSolutionModal(res));
    reviewList.appendChild(card);
  });

  const unansweredCount = userResults.filter((r) => r.isUnanswered).length;
  if (
    config.gameMode !== "trig_gauntlet" &&
    typeof onQuizFinished === "function"
  )
    onQuizFinished({
      preset: config.preset,
      gameMode: config.gameMode || "survival",
      unansweredCount,
      topicCount: config.selectedTopics.length,
      totalAttempted,
      correctCount,
      accuracy,
      wavesCompleted: currentIndex >= quizQuestions.length ? wave : wave - 1,
      initialTime: config.initialTime,
      bonusTime: config.bonusTime,
      penaltyTime: config.penaltyTime,
      timeLeft,
      avgPace: avgTimePerQ,
      isBlitz: config.bonusTime === 0 && config.penaltyTime === 0,
      userResults,
    });
}
// --- 6. INTERACTIVE SOLUTION & PRACTICE MODAL ---
const solutionModal = document.getElementById("solutionModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const newExampleBtn = document.getElementById("newExampleBtn");
let activeModalTopic = "";

closeModalBtn.addEventListener("click", () => {
  solutionModal.hidden = true;
});

solutionModal.addEventListener("click", (e) => {
  if (e.target === solutionModal) solutionModal.hidden = true;
});

newExampleBtn.addEventListener("click", () => {
  if (activeModalTopic) loadInteractivePractice(activeModalTopic);
});

function openSolutionModal(res) {
  activeModalTopic = res.topic;
  solutionModal.hidden = false;

  document.getElementById("modalTopic").innerText =
    "#" + res.qNumber + " • " + res.topic;
  document.getElementById("modalQuestion").innerHTML = formatMath(res.question);

  const modalOptions = document.getElementById("modalOptions");
  modalOptions.innerHTML = "";
  res.options.forEach((opt) => {
    const pill = document.createElement("div");
    pill.className = "modal-opt-pill";
    if (opt === res.correctAnswer) pill.classList.add("opt-correct");
    else if (opt === res.selectedAnswer && !res.isCorrect)
      pill.classList.add("opt-wrong");
    pill.innerText = opt;
    modalOptions.appendChild(pill);
  });

  document.getElementById("modalMeta").innerHTML =
    "⏱️ Time Taken: <strong>" +
    res.timeTaken +
    "s</strong> &nbsp;|&nbsp; Your Choice: <strong>" +
    res.selectedAnswer +
    "</strong> &nbsp;|&nbsp; Correct Answer: <strong>" +
    res.correctAnswer +
    "</strong>";

  const stepsBox = document.getElementById("modalSteps");
  if (res.isCorrect) {
    stepsBox.innerText =
      "🎉 Great job! You nailed this in " +
      res.timeTaken +
      "s!\n\n" +
      formatMath(res.steps) +
      "\n\n💡 Keep pushing your speed on " +
      res.topic +
      " to build an even bigger time bank!";
  } else {
    stepsBox.innerHTML = formatMath(res.steps);
  }

  loadInteractivePractice(res.topic);
}

function loadInteractivePractice(topicName) {
  const genFn = TOPIC_GENERATORS[topicName];
  if (!genFn) return;

  const practiceQ = genFn();
  const qEl = document.getElementById("modalExampleQ");
  const optsEl = document.getElementById("modalExampleOptions");
  const stepsEl = document.getElementById("modalExampleSteps");
  const nl = String.fromCharCode(10);

  qEl.innerHTML = formatMath(practiceQ.question);
  stepsEl.hidden = true;
  stepsEl.innerHTML =
    "📝 Solution Breakdown:" + nl + formatMath(practiceQ.steps);

  optsEl.innerHTML = "";
  practiceQ.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.style.padding = "10px";
    btn.style.fontSize = "0.95rem";
    btn.innerText = opt;

    btn.addEventListener("click", () => {
      const allPracticeBtns = optsEl.querySelectorAll(".option-btn");
      allPracticeBtns.forEach((b) => {
        b.disabled = true;
        if (b.innerText === practiceQ.answer) b.classList.add("correct");
        else if (b === btn && opt !== practiceQ.answer)
          b.classList.add("wrong");
      });
      stepsEl.hidden = false;
    });

    optsEl.appendChild(btn);
  });
}
// --- RPG SYSTEM AUTO-HOOKS (100% MATCHED TO CONFIG & STATE) ---
window.QUIZ_BRIDGE = {
  addTime: (sec) => {
    timeLeft += sec;
    updateTimerUI();
    saveLiveMatchState();
    showBonusPopup(`+${sec}s ⏳`, "#38bdf8");
  },

  getState: () => ({
    timeLeft,
    bonusTime: config.bonusTime,
    penaltyTime: config.penaltyTime,
    currentQ: quizQuestions[currentIndex],
    activePreset: config.preset,
    selectedTopics: config.selectedTopics,
    wavesCompleted: currentIndex >= quizQuestions.length ? wave : wave - 1,
  }),
  replaceQuestion: () => {
    const curTopic = quizQuestions[currentIndex]?.topic;
    if (curTopic && TOPIC_GENERATORS[curTopic]) {
      quizQuestions[currentIndex] = TOPIC_GENERATORS[curTopic]();
    }
    loadQuestion();
  },
};
