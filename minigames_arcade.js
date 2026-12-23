// =========================================================
// 7-DAY ROTATING CHILL MINI-GAMES ARCADE (SELF-CONTAINED)
// =========================================================
(function () {
  const ARCADE_GAMES = [
    {
      day: 1,
      key: "minesweeper",
      icon: "💣",
      name: "Math Minesweeper (6×6)",
      desc: "Clear all safe cells without hitting the 6 hidden mines. No timer!",
    },
    {
      day: 2,
      key: "sudoku",
      icon: "🔢",
      name: "Mini Sudoku (6×6)",
      desc: "Fill every row, column & 2×3 box with digits 1–6. Chill mode!",
    },
    {
      day: 3,
      key: "solver24",
      icon: "🧮",
      name: "24-Point Target Solver",
      desc: "Combine the 4 numbers using +, −, ×, ÷ to make exactly 24!",
    },
    {
      day: 4,
      key: "mastermind",
      icon: "🔐",
      name: "Mastermind Codebreaker",
      desc: "Crack the 4-digit secret code in 8 tries using Bulls & Cows!",
    },
    {
      day: 5,
      key: "sliding15",
      icon: "🧩",
      name: "15-Sliding Number Puzzle",
      desc: "Slide tiles into order from 1 to 15. Take your time!",
    },
    {
      day: 6,
      key: "quickcalc",
      icon: "⚡",
      name: "Quick-Calc True/False",
      desc: "Solve 12 fast mental math checks in 30 seconds!",
    },
    {
      day: 7,
      key: "memory",
      icon: "🧠",
      name: "Memory Matrix Grid",
      desc: "Memorize the glowing tiles for 3 seconds and tap them back!",
    },
  ];

  let activeGameKey = null;

  function getTodayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function getDailyArcadeState() {
    const today = getTodayStr();
    if (typeof playerProfile !== "undefined") {
      if (
        !playerProfile.arcadeDaily ||
        playerProfile.arcadeDaily.date !== today
      ) {
        playerProfile.arcadeDaily = { date: today, winsToday: 0 };
      }
      return playerProfile.arcadeDaily;
    }
    const raw = JSON.parse(localStorage.getItem("AK_ARCADE_DAILY") || "{}");
    if (raw.date !== today) {
      const fresh = { date: today, winsToday: 0 };
      localStorage.setItem("AK_ARCADE_DAILY", JSON.stringify(fresh));
      return fresh;
    }
    return raw;
  }

  function getTodayScheduledGame() {
    const jsDay = new Date().getDay();
    const mappedDay = jsDay === 0 ? 7 : jsDay;
    return ARCADE_GAMES.find((g) => g.day === mappedDay) || ARCADE_GAMES[0];
  }

  function awardArcadeWin() {
    const st = getDailyArcadeState();
    let rewardMsg =
      "🎉 Victory! (Daily 3/3 Medal limit reached — Free Practice Win!)";
    if (st.winsToday < 3) {
      st.winsToday += 1;
      if (typeof playerProfile !== "undefined") playerProfile.arcadeDaily = st;
      localStorage.setItem("AK_ARCADE_DAILY", JSON.stringify(st));
      if (typeof playerProfile !== "undefined") {
        playerProfile.rankMedals = (playerProfile.rankMedals || 0) + 100;
        if (typeof saveProfile === "function") saveProfile();
      }
      rewardMsg = `🎉 Victory! +100 🎖️ Rank Medals Earned! (${st.winsToday}/3 Daily Wins)`;
    }
    renderLobbyArcadeCard();
    return rewardMsg;
  }

  function renderLobbyArcadeCard() {
    const host = document.getElementById("miniGamesLobbyCard");
    if (!host) return;
    const todayGame = getTodayScheduledGame();
    const st = getDailyArcadeState();
    const devMode = typeof isDevUnlocked === "function" && isDevUnlocked();

    const devSwitcher = devMode
      ? `<div style="margin-top:10px;padding-top:8px;border-top:1px dashed rgba(244,114,182,0.4);">
           <div style="font-size:0.72rem;color:#f472b6;font-weight:700;margin-bottom:6px;">🛠️ DEV TEST ALL 7 MINI-GAMES:</div>
           <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;">
             ${ARCADE_GAMES.map(
               (g) =>
                 `<button type="button" class="mini-btn" style="font-size:0.72rem;padding:4px 8px;" onclick="openMiniGameModal('${g.key}')">${g.icon} ${g.name.split(" ")[0]}</button>`,
             ).join("")}
           </div>
         </div>`
      : "";

    host.innerHTML = `
      <div style="background:rgba(15,23,42,0.68);border:1.5px solid rgba(56,189,248,0.4);border-radius:14px;padding:12px 14px;margin-top:12px;text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="text-align:left;flex:1;min-width:190px;">
            <div style="font-size:0.72rem;color:#38bdf8;font-weight:800;letter-spacing:0.6px;text-transform:uppercase;">
              🎮 Today's Chill Mini-Game • Daily Rewards: ${st.winsToday}/3
            </div>
            <div style="font-size:0.98rem;font-weight:800;color:#f8fafc;margin-top:2px;">
              ${todayGame.icon} ${todayGame.name}
            </div>
            <div style="font-size:0.76rem;color:#94a3b8;">
              ${st.winsToday < 3 ? "Win to earn +100 🎖️ Rank Medals (No stress!)" : "Daily 3/3 Medal bonus claimed • Unlimited Free Play!"}
            </div>
          </div>
          <button type="button" class="secondary-btn" style="padding:8px 14px;font-size:0.84rem;border-color:#38bdf8;color:#38bdf8;font-weight:800;" onclick="openMiniGameModal('${todayGame.key}')">
            Play ${todayGame.icon}
          </button>
        </div>
        ${devSwitcher}
      </div>
    `;
  }

  function injectArcadeSlot() {
    const startBtn =
      document.getElementById("openWizardBtn") ||
      document.getElementById("startQuizBtn") ||
      document.querySelector("#lobbyScreen .primary-btn");
    if (!startBtn || document.getElementById("miniGamesLobbyCard")) return;
    const lobby = document.getElementById("lobbyScreen");
    if (lobby) {
      lobby.style.display = "flex";
      lobby.style.flexDirection = "column";
      lobby.style.gap = "18px";
    }
    const outerBox = startBtn.parentElement || startBtn;
    const slot = document.createElement("div");
    slot.id = "miniGamesLobbyCard";
    slot.style.cssText = "max-width:560px;width:100%;margin:0 auto;";
    outerBox.insertAdjacentElement("afterend", slot);
    renderLobbyArcadeCard();
  }

  window.openMiniGameModal = function (gameKey) {
    activeGameKey = gameKey;
    const meta = ARCADE_GAMES.find((g) => g.key === gameKey) || ARCADE_GAMES[0];
    let modal = document.getElementById("miniGameArcadeModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "miniGameArcadeModal";
      modal.style.cssText =
        "position:fixed;inset:0;background:rgba(2,6,23,0.9);backdrop-filter:blur(6px);z-index:99997;display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto;";
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div style="max-width:440px;width:100%;background:#0f172a;border:1.5px solid #38bdf8;border-radius:16px;padding:18px;text-align:center;box-shadow:0 0 40px rgba(56,189,248,0.3);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h3 style="color:#38bdf8;margin:0;font-size:1.05rem;">${meta.icon} ${meta.name}</h3>
          <button type="button" class="mini-btn" style="border-color:#ef4444;color:#f87171;padding:4px 10px;" onclick="closeMiniGameModal()">✖ Close</button>
        </div>
        <p style="color:#cbd5e1;font-size:0.8rem;margin:0 0 12px;">${meta.desc}</p>
        <div id="miniGameStageHost"></div>
      </div>
    `;

    const host = document.getElementById("miniGameStageHost");
    if (gameKey === "minesweeper") launchMinesweeper(host);
    else if (gameKey === "sudoku") launchMiniSudoku(host);
    else if (gameKey === "solver24") launch24Solver(host);
    else if (gameKey === "mastermind") launchMastermind(host);
    else if (gameKey === "sliding15") launchSliding15(host);
    else if (gameKey === "quickcalc") launchQuickCalc(host);
    else if (gameKey === "memory") launchMemoryMatrix(host);
  };

  window.closeMiniGameModal = function () {
    activeGameKey = null;
    document.getElementById("miniGameArcadeModal")?.remove();
  };
  // ---------------- 1. MINESWEEPER (6x6, 6 Mines) ----------------
  function launchMinesweeper(host) {
    const size = 6;
    const mines = 6;
    const grid = Array.from({ length: size * size }, () => ({
      mine: false,
      open: false,
      flag: false,
      count: 0,
    }));

    let placed = 0;
    while (placed < mines) {
      const idx = Math.floor(Math.random() * grid.length);
      if (!grid[idx].mine) {
        grid[idx].mine = true;
        placed++;
      }
    }

    const neighbors = (i) => {
      const r = Math.floor(i / size);
      const c = i % size;
      const res = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            res.push(nr * size + nc);
          }
        }
      }
      return res;
    };

    grid.forEach((cell, i) => {
      cell.count = neighbors(i).filter((n) => grid[n].mine).length;
    });

    let flagMode = false;
    let over = false;
    let status = "Tap safe tiles! Toggle Flag Mode to mark mines.";

    function reveal(i) {
      if (grid[i].open || grid[i].flag) return;
      grid[i].open = true;
      if (grid[i].count === 0 && !grid[i].mine) {
        neighbors(i).forEach(reveal);
      }
    }

    function draw() {
      host.innerHTML = `
        <div style="margin-bottom:8px;display:flex;justify-content:center;gap:8px;">
          <button type="button" id="msFlagBtn" class="mini-btn" style="border-color:${flagMode ? "#fbbf24" : "#475569"};color:${flagMode ? "#fbbf24" : "#cbd5e1"};">
            🚩 Flag Mode: ${flagMode ? "ON" : "OFF"}
          </button>
          <button type="button" id="msResetBtn" class="mini-btn">🔄 New Board</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px;max-width:280px;margin:0 auto;">
          ${grid
            .map((c, idx) => {
              let txt = "";
              let bg = "#1e293b";
              let col = "#f8fafc";
              if (c.open) {
                bg = c.mine ? "#7f1d1d" : "#0f172a";
                txt = c.mine ? "💣" : c.count > 0 ? c.count : "";
                col =
                  ["#38bdf8", "#34d399", "#fbbf24", "#f87171", "#c084fc"][
                    c.count - 1
                  ] || "#f8fafc";
              } else if (c.flag) {
                txt = "🚩";
              }
              return `<button type="button" data-idx="${idx}" class="ms-cell" style="height:40px;background:${bg};border:1px solid #334155;border-radius:8px;color:${col};font-weight:900;font-size:1rem;cursor:pointer;">${txt}</button>`;
            })
            .join("")}
        </div>
        <p style="color:#fbbf24;font-size:0.82rem;font-weight:700;margin:10px 0 0;">${status}</p>
      `;

      host.querySelector("#msFlagBtn").onclick = () => {
        flagMode = !flagMode;
        draw();
      };
      host.querySelector("#msResetBtn").onclick = () => launchMinesweeper(host);
      host.querySelectorAll(".ms-cell").forEach((btn) => {
        btn.onclick = () => {
          if (over) return;
          const idx = Number(btn.dataset.idx);
          if (flagMode) {
            if (!grid[idx].open) grid[idx].flag = !grid[idx].flag;
          } else {
            if (grid[idx].flag) return;
            if (grid[idx].mine) {
              over = true;
              grid.forEach((c) => {
                if (c.mine) c.open = true;
              });
              status = "💥 Boom! You hit a mine. Tap New Board to retry!";
            } else {
              reveal(idx);
              const safeOpened = grid.filter((c) => !c.mine && c.open).length;
              if (safeOpened === size * size - mines) {
                over = true;
                status = awardArcadeWin();
              }
            }
          }
          draw();
        };
      });
    }

    draw();
  }
  // ---------------- 2. MINI SUDOKU (6x6) ----------------
  // ---------------- 2. PRO 9x9 SUDOKU (REAL RANDOM SHUFFLE + HIGHLIGHTS) ----------------
  function launchMiniSudoku(host) {
    // Base valid 9x9 grid, then shuffle bands, rows, cols, transpose & digits 1-9
    let grid = Array.from({ length: 9 }, (_, r) =>
      Array.from(
        { length: 9 },
        (_, c) => ((r * 3 + Math.floor(r / 3) + c) % 9) + 1,
      ),
    );
    const shuffle3 = (arr) => {
      for (let b = 0; b < 3; b++) {
        const group = [arr[b * 3], arr[b * 3 + 1], arr[b * 3 + 2]].sort(
          () => Math.random() - 0.5,
        );
        arr[b * 3] = group[0];
        arr[b * 3 + 1] = group[1];
        arr[b * 3 + 2] = group[2];
      }
      const bands = [
        [arr[0], arr[1], arr[2]],
        [arr[3], arr[4], arr[5]],
        [arr[6], arr[7], arr[8]],
      ].sort(() => Math.random() - 0.5);
      return bands.flat();
    };

    grid = shuffle3(grid);
    grid = grid[0].map((_, c) => grid.map((r) => r[c])); // transpose
    grid = shuffle3(grid);
    if (Math.random() < 0.5)
      grid = grid[0].map((_, c) => grid.map((r) => r[c]));

    const dMap = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
    const sol = grid.map((r) => r.map((v) => dMap[v - 1]));

    // Remove ~42 cells for balanced medium-pro 9x9 puzzle
    const board = sol.map((r) => r.map((v) => (Math.random() < 0.52 ? 0 : v)));
    const fixed = board.map((r) => r.map((v) => v !== 0));

    let sel = null;
    let mistakes = 0;
    let over = false;
    let status = "Tap any cell or number to highlight matching digits!";

    function draw() {
      const selVal = sel ? board[sel[0]][sel[1]] : 0;
      const remCounts = {};
      for (let n = 1; n <= 9; n++) remCounts[n] = 9;
      board.forEach((r) =>
        r.forEach((v) => {
          if (v >= 1 && v <= 9) remCounts[v] = Math.max(0, remCounts[v] - 1);
        }),
      );

      host.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:#94a3b8;margin-bottom:6px;padding:0 4px;">
          <span>Grid: <strong style="color:#38bdf8;">9×9 Classic</strong></span>
          <span>Mistakes: <strong style="color:${mistakes >= 2 ? "#f87171" : "#fbbf24"};">${mistakes} / 3</strong></span>
          <button type="button" id="sdNewTopBtn" class="mini-btn" style="padding:2px 8px;font-size:0.72rem;">🔄 New</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(9,1fr);gap:1px;max-width:340px;margin:0 auto 10px;background:#38bdf8;border:2px solid #38bdf8;border-radius:8px;overflow:hidden;">
          ${board
            .map((row, r) =>
              row
                .map((val, c) => {
                  const isSel = sel && sel[0] === r && sel[1] === c;
                  const sameNum = selVal > 0 && val === selVal;
                  const sameLineOrBox =
                    sel &&
                    (sel[0] === r ||
                      sel[1] === c ||
                      (Math.floor(sel[0] / 3) === Math.floor(r / 3) &&
                        Math.floor(sel[1] / 3) === Math.floor(c / 3)));

                  let bg = "#0f172a";
                  if (isSel) bg = "#0284c7";
                  else if (sameNum) bg = "rgba(16, 185, 129, 0.35)";
                  else if (sameLineOrBox) bg = "#1e293b";

                  const isWrong = val > 0 && !fixed[r][c] && val !== sol[r][c];
                  const col = isWrong
                    ? "#f87171"
                    : fixed[r][c]
                      ? "#f8fafc"
                      : "#38bdf8";

                  const bRight =
                    c === 2 || c === 5 ? "2px solid #38bdf8" : "none";
                  const bBot =
                    r === 2 || r === 5 ? "2px solid #38bdf8" : "none";

                  return `<button type="button" data-r="${r}" data-c="${c}" class="sd-cell" style="aspect-ratio:1/1;background:${bg};border:none;border-right:${bRight};border-bottom:${bBot};color:${col};font-weight:900;font-size:0.95rem;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;">${val || ""}</button>`;
                })
                .join(""),
            )
            .join("")}
        </div>

        ${
          !over
            ? `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;max-width:340px;margin:0 auto 8px;">
                                  ${[1, 2, 3, 4, 5, 6, 7, 8, 9]
                                    .map((n) => {
                                      const rem = remCounts[n];
                                      return `<button type="button" class="mini-btn sd-num" data-n="${n}" style="position:relative;height:42px;padding:0;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1rem;opacity:${rem === 0 ? "0.4" : "1"};">
                               ${n}
                               <span style="position:absolute;top:2px;right:4px;font-size:0.62rem;color:#38bdf8;font-weight:700;">${rem}</span>
                             </button>`;
                                    })
                                    .join("")}
                 <button type="button" class="mini-btn" id="sdEraseBtn" style="height:42px;padding:0;display:flex;align-items:center;justify-content:center;font-size:0.74rem;white-space:nowrap;border-color:#f87171;color:#f87171;">🧹 Erase</button>

               </div>`
            : `<button type="button" class="primary-btn" id="sdPlayAgainBtn" style="margin-bottom:8px;">🔄 Play New 9×9 Board</button>`
        }
        <p style="color:#fbbf24;font-size:0.8rem;font-weight:700;margin:0;">${status}</p>
      `;

      host.querySelector("#sdNewTopBtn").onclick = () => launchMiniSudoku(host);
      if (over) {
        host.querySelector("#sdPlayAgainBtn").onclick = () =>
          launchMiniSudoku(host);
        return;
      }

      host.querySelectorAll(".sd-cell").forEach((b) => {
        b.onclick = () => {
          const r = Number(b.dataset.r);
          const c = Number(b.dataset.c);
          if (sel && sel[0] === r && sel[1] === c) {
            sel = null;
          } else {
            sel = [r, c];
          }
          draw();
        };
      });

      host.querySelectorAll(".sd-num").forEach((b) => {
        b.onclick = () => {
          if (!sel) {
            status = "Tap an empty cell first!";
            return draw();
          }
          const [r, c] = sel;
          if (fixed[r][c]) return;
          const num = Number(b.dataset.n);
          board[r][c] = num;

          if (num !== sol[r][c]) {
            mistakes++;
            if (mistakes >= 3) {
              over = true;
              status = "💥 3 Mistakes! Game Over — Tap Play New 9×9 Board!";
            } else {
              status = `❌ Wrong number! (${mistakes}/3 Mistakes)`;
            }
          } else {
            const won = board.every((row, ri) =>
              row.every((v, ci) => v === sol[ri][ci]),
            );
            if (won) {
              over = true;
              status = awardArcadeWin();
            } else {
              status = "✅ Clean move!";
            }
          }
          draw();
        };
      });

      host.querySelector("#sdEraseBtn").onclick = () => {
        if (!sel) return;
        const [r, c] = sel;
        if (!fixed[r][c]) {
          board[r][c] = 0;
          draw();
        }
      };
    }

    draw();
  }

  // ---------------- 3. 24-POINT SOLVER ----------------
  function launch24Solver(host) {
    const sets = [
      "2,3,4,6",
      "1,4,5,6",
      "3,4,5,6",
      "2,4,6,8",
      "2,2,6,6",
      "3,3,6,6",
      "1,3,4,6",
      "1,2,6,8",
    ].map((s) => s.split(",").map(Number));

    const nums = sets[Math.floor(Math.random() * sets.length)];
    let status = `Use all 4 numbers (${nums.join(", ")}) once to equal 24!`;

    function draw() {
      host.innerHTML = `
        <div style="display:flex;justify-content:center;gap:10px;margin-bottom:12px;">
          ${nums
            .map(
              (n) =>
                `<span style="background:#1e293b;border:2px solid #38bdf8;border-radius:10px;padding:10px 16px;font-size:1.3rem;font-weight:900;color:#fde047;">${n}</span>`,
            )
            .join("")}
        </div>
        <input type="text" id="inp24" placeholder="e.g. (6 - 3) * (4 + 4)" style="width:100%;background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:8px;padding:10px;text-align:center;font-family:monospace;font-size:1rem;margin-bottom:10px;" />
        <div style="display:flex;gap:8px;justify-content:center;">
          <button type="button" class="primary-btn" id="btnCheck24">⚡ Check Answer</button>
          <button type="button" class="secondary-btn" id="btnNew24">🔄 New Numbers</button>
        </div>
        <p style="color:#fbbf24;font-size:0.82rem;font-weight:700;margin:10px 0 0;">${status}</p>
      `;

      host.querySelector("#btnNew24").onclick = () => launch24Solver(host);
      host.querySelector("#btnCheck24").onclick = () => {
        const expr = host.querySelector("#inp24").value.trim();
        if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
          status = "❌ Use only numbers and +, -, *, /, ( )!";
          return draw();
        }
        const used = (expr.match(/\d+/g) || [])
          .map(Number)
          .sort((a, b) => a - b);
        const target = [...nums].sort((a, b) => a - b);
        if (JSON.stringify(used) !== JSON.stringify(target)) {
          status = `❌ You must use each of [${nums.join(", ")}] exactly once!`;
          return draw();
        }
        try {
          const val = Function(`"use strict"; return (${expr});`)();
          if (Math.abs(val - 24) < 1e-6) {
            status = awardArcadeWin();
          } else {
            status = `❌ Your expression equals ${Number(val.toFixed(2))}, not 24!`;
          }
        } catch (e) {
          status = "❌ Invalid math expression!";
        }
        draw();
      };
    }

    draw();
  }

  // ---------------- 4. MASTERMIND CODEBREAKER ----------------
  function launchMastermind(host) {
    const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]
      .sort(() => Math.random() - 0.5)
      .slice(0, 4)
      .join("");
    const history = [];
    let over = false;
    let status = "Enter 4 unique digits (0–9). Max 8 tries!";

    function draw() {
      host.innerHTML = `
        <div style="max-height:170px;overflow-y:auto;margin-bottom:10px;display:flex;flex-direction:column;gap:4px;">
          ${history
            .map(
              (h, i) =>
                `<div style="background:#1e293b;padding:5px 10px;border-radius:7px;display:flex;justify-content:space-between;font-family:monospace;font-size:0.88rem;">
                   <span>#${i + 1}: <strong style="color:#fde047;">${h.guess}</strong></span>
                   <span>🟢 ${h.bulls} Bulls • 🟡 ${h.cows} Cows</span>
                 </div>`,
            )
            .join("")}
        </div>
        ${
          !over
            ? `<div style="display:flex;gap:8px;justify-content:center;">
                 <input type="text" id="mmGuessInp" maxlength="4" placeholder="1234" style="width:120px;background:#1e293b;color:#fde047;border:1px solid #475569;border-radius:8px;padding:8px;text-align:center;font-family:monospace;font-size:1.1rem;letter-spacing:3px;" />
                 <button type="button" class="primary-btn" id="mmTryBtn">Guess</button>
               </div>`
            : `<button type="button" class="secondary-btn" id="mmResetBtn">🔄 Play Again</button>`
        }
        <p style="color:#fbbf24;font-size:0.82rem;font-weight:700;margin:10px 0 0;">${status}</p>
      `;

      if (over) {
        host.querySelector("#mmResetBtn").onclick = () =>
          launchMastermind(host);
        return;
      }

      host.querySelector("#mmTryBtn").onclick = () => {
        const g = host.querySelector("#mmGuessInp").value.trim();
        if (!/^\d{4}$/.test(g) || new Set(g).size !== 4) {
          status = "❌ Enter 4 DIFFERENT digits (e.g. 2986)!";
          return draw();
        }
        let bulls = 0;
        let cows = 0;
        for (let i = 0; i < 4; i++) {
          if (g[i] === digits[i]) bulls++;
          else if (digits.includes(g[i])) cows++;
        }
        history.push({ guess: g, bulls, cows });
        if (bulls === 4) {
          over = true;
          status = awardArcadeWin();
        } else if (history.length >= 8) {
          over = true;
          status = `❌ Out of tries! Secret code was ${digits}.`;
        } else {
          status = `Tries left: ${8 - history.length}/8`;
        }
        draw();
      };
    }

    draw();
  }
  // ---------------- 5. 15-SLIDING PUZZLE ----------------
  function launchSliding15(host) {
    let tiles = Array.from({ length: 16 }, (_, i) => (i + 1) % 16);
    for (let s = 0; s < 120; s++) {
      const z = tiles.indexOf(0);
      const r = Math.floor(z / 4);
      const c = z % 4;
      const opts = [];
      if (r > 0) opts.push(z - 4);
      if (r < 3) opts.push(z + 4);
      if (c > 0) opts.push(z - 1);
      if (c < 3) opts.push(z + 1);
      const pick = opts[Math.floor(Math.random() * opts.length)];
      [tiles[z], tiles[pick]] = [tiles[pick], tiles[z]];
    }
    let status = "Slide numbers into order 1 to 15!";

    function draw() {
      host.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:250px;margin:0 auto 10px;">
          ${tiles
            .map((v, idx) =>
              v === 0
                ? `<div style="height:50px;background:#090d16;border-radius:8px;"></div>`
                : `<button type="button" data-idx="${idx}" class="sl-tile" style="height:50px;background:#1e293b;border:1.5px solid #38bdf8;border-radius:8px;color:#f8fafc;font-weight:900;font-size:1.1rem;cursor:pointer;">${v}</button>`,
            )
            .join("")}
        </div>
        <p style="color:#fbbf24;font-size:0.82rem;font-weight:700;margin:0;">${status}</p>
      `;

      host.querySelectorAll(".sl-tile").forEach((b) => {
        b.onclick = () => {
          const i = Number(b.dataset.idx);
          const z = tiles.indexOf(0);
          const dist =
            Math.abs(Math.floor(i / 4) - Math.floor(z / 4)) +
            Math.abs((i % 4) - (z % 4));
          if (dist === 1) {
            [tiles[i], tiles[z]] = [tiles[z], tiles[i]];
            if (tiles.slice(0, 15).every((v, idx) => v === idx + 1)) {
              status = awardArcadeWin();
            }
            draw();
          }
        };
      });
    }

    draw();
  }

  // ---------------- 6. QUICK-CALC REFLEX (30s) ----------------
  function launchQuickCalc(host) {
    let score = 0;
    let timeLeft = 30;
    let over = false;
    let cur = makeEq();

    function makeEq() {
      const a = Math.floor(Math.random() * 18) + 4;
      const b = Math.floor(Math.random() * 15) + 3;
      const real = a + b;
      const isTrue = Math.random() < 0.5;
      const shown = isTrue ? real : real + (Math.random() < 0.5 ? 2 : -2);
      return { text: `${a} + ${b} = ${shown}`, isTrue };
    }

    const iv = setInterval(() => {
      if (!activeGameKey || activeGameKey !== "quickcalc" || over) {
        return clearInterval(iv);
      }
      timeLeft--;
      if (timeLeft <= 0) {
        over = true;
        clearInterval(iv);
      }
      draw();
    }, 1000);

    function draw() {
      if (over) {
        const msg =
          score >= 12
            ? awardArcadeWin()
            : `⏱️ Time Up! Score: ${score}/12 (Need 12 to win!)`;
        host.innerHTML = `<p style="color:#fbbf24;font-weight:800;font-size:0.95rem;">${msg}</p><button type="button" class="secondary-btn" id="qcRetry">🔄 Try Again</button>`;
        host.querySelector("#qcRetry").onclick = () => launchQuickCalc(host);
        return;
      }

      host.innerHTML = `
        <div style="display:flex;justify-content:space-between;font-size:0.84rem;color:#38bdf8;font-weight:800;margin-bottom:10px;">
          <span>⏱️ ${timeLeft}s</span><span>🎯 Score: ${score} / 12</span>
        </div>
        <div style="background:#1e293b;border-radius:12px;padding:18px;font-size:1.6rem;font-weight:900;color:#fde047;margin-bottom:12px;">${cur.text}</div>
        <div style="display:flex;gap:10px;justify-content:center;">
          <button type="button" class="primary-btn" id="qcTrue" style="flex:1;">✅ TRUE</button>
          <button type="button" class="secondary-btn" id="qcFalse" style="flex:1;border-color:#ef4444;color:#f87171;">❌ FALSE</button>
        </div>
      `;

      const ans = (choice) => {
        if (choice === cur.isTrue) {
          score++;
          if (score >= 12) {
            over = true;
            clearInterval(iv);
          } else {
            cur = makeEq();
          }
        } else {
          score = Math.max(0, score - 1);
          cur = makeEq();
        }
        draw();
      };

      host.querySelector("#qcTrue").onclick = () => ans(true);
      host.querySelector("#qcFalse").onclick = () => ans(false);
    }

    draw();
  }
  // ---------------- 7. MEMORY MATRIX GRID ----------------
  function launchMemoryMatrix(host) {
    const total = 16;
    const targetCount = 5;
    const targets = new Set();
    while (targets.size < targetCount) {
      targets.add(Math.floor(Math.random() * total));
    }
    const picked = new Set();
    let phase = "preview";
    let status = "Memorize the 5 glowing cyan tiles...";

    function draw() {
      host.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:240px;margin:0 auto 10px;">
          ${Array.from({ length: total })
            .map((_, idx) => {
              const showGlow = phase === "preview" && targets.has(idx);
              const isHit = picked.has(idx) && targets.has(idx);
              const isMiss = picked.has(idx) && !targets.has(idx);
              const bg =
                showGlow || isHit ? "#0284c7" : isMiss ? "#7f1d1d" : "#1e293b";
              return `<button type="button" data-idx="${idx}" class="mm-tile" style="height:50px;background:${bg};border:1px solid #334155;border-radius:8px;cursor:pointer;"></button>`;
            })
            .join("")}
        </div>
        <p style="color:#fbbf24;font-size:0.82rem;font-weight:700;margin:0;">${status}</p>
      `;

      if (phase === "play") {
        host.querySelectorAll(".mm-tile").forEach((b) => {
          b.onclick = () => {
            const idx = Number(b.dataset.idx);
            if (picked.has(idx)) return;
            picked.add(idx);
            if (!targets.has(idx)) {
              phase = "over";
              status = "❌ Wrong tile! Tap below to retry.";
              draw();
              host.insertAdjacentHTML(
                "beforeend",
                `<button type="button" class="secondary-btn" id="memRetry" style="margin-top:8px;">🔄 Retry</button>`,
              );
              host.querySelector("#memRetry").onclick = () =>
                launchMemoryMatrix(host);
              return;
            }
            if (picked.size === targetCount) {
              phase = "over";
              status = awardArcadeWin();
            }
            draw();
          };
        });
      }
    }

    draw();
    setTimeout(() => {
      if (activeGameKey === "memory" && phase === "preview") {
        phase = "play";
        status = "Now tap the 5 tiles from memory!";
        draw();
      }
    }, 2800);
  }

  document.addEventListener("DOMContentLoaded", injectArcadeSlot);
  setTimeout(injectArcadeSlot, 600);
})();
