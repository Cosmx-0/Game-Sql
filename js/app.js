import { CHAPTERS, CASES } from "./cases.js";
import { getSuggestions, explainSqlErrorThai, validateStrictSql, highlightSql } from "./sql-helper.js";

const STORAGE_KEY = "sql_detective_th_progress_v2";
const LEGACY_STORAGE_KEY = "sql_detective_th_progress_v1";

let SQL = null;
let db = null;
let currentCaseIndex = 0;
let currentSchema = {};
let hintLevel = 0;
let solvedSet = new Set();
let topZ = 20;
let savedWindowLayout = null;
let queryTabsByCase = {};

// 5 SQL Query Tabs (just like Database Detective!)
let queryTabs = ["", "", "", "", ""];
let activeQueryTab = 0;
let queryHistory = [];

// Autocomplete state
let acItems = [];
let acSelected = 0;
let acReplaceStart = 0;

const el = {
  crtOverlay: document.getElementById("crt-overlay"),
  desktopTableIcons: document.getElementById("desktop-table-icons"),
  caseList: document.getElementById("case-list"),
  rankName: document.getElementById("rank-name"),
  rankPill: document.getElementById("rank-pill"),
  progressFill: document.getElementById("progress-fill"),
  progressText: document.getElementById("progress-text"),
  caseCode: document.getElementById("case-code"),
  caseConcept: document.getElementById("case-concept"),
  caseDifficulty: document.getElementById("case-difficulty"),
  caseTitle: document.getElementById("case-title"),
  caseBriefing: document.getElementById("case-briefing"),
  caseClues: document.getElementById("case-clues"),
  lessonSummary: document.getElementById("lesson-summary"),
  lessonSyntax: document.getElementById("lesson-syntax"),
  lessonPoints: document.getElementById("lesson-points"),
  lessonExample: document.getElementById("lesson-example"),
  hintBox: document.getElementById("hint-box"),
  btnHint: document.getElementById("btn-hint"),
  hintBtnLabel: document.getElementById("hint-btn-label"),
  editor: document.getElementById("sql-editor"),
  highlight: document.getElementById("sql-highlight"),
  lineNumbers: document.getElementById("line-numbers"),
  acPopup: document.getElementById("ac-popup"),
  acHeader: document.getElementById("ac-header"),
  acList: document.getElementById("ac-list"),
  resultMeta: document.getElementById("result-meta"),
  resultBody: document.getElementById("result-body"),
  schemaList: document.getElementById("schema-list"),
  historyList: document.getElementById("history-list"),
  caseQuestion: document.getElementById("case-question"),
  answerInput: document.getElementById("answer-input"),
  answerFeedback: document.getElementById("answer-feedback"),
  solvedModal: document.getElementById("solved-modal"),
  modalTitle: document.getElementById("modal-title"),
  modalDesc: document.getElementById("modal-desc"),
  osClock: document.getElementById("os-clock"),
  assistantBubble: document.getElementById("assistant-bubble"),
  assistantText: document.getElementById("assistant-text"),
};

// ==================== Adaptive Responsive & Window Manager ====================
function isCompactViewport() {
  return window.innerWidth < 1024 || window.innerHeight < 600;
}

let lastCompactState = null;

function applyResponsiveMode(forceReset = false) {
  const compact = isCompactViewport();
  document.body.classList.toggle("compact-mode", compact);

  if (compact) {
    // In compact mode (mobile / tablet / short landscape), keep only 1 active window visible at a time
    if (forceReset || lastCompactState !== true) {
      document.querySelectorAll(".win95-window:not(.modal-win)").forEach(w => {
        w.classList.remove("maximized");
        w.classList.add("hidden");
      });
      openWindow("win-briefing");
    }
  } else if (forceReset || lastCompactState !== false) {
    // Restore user's saved desktop window layout if available, otherwise apply default layout
    if (savedWindowLayout && restoreWindowLayout(savedWindowLayout)) {
      syncTaskbarState();
    } else {
      tileDefaultLayout(false);
    }
  }
  lastCompactState = compact;
}

function captureWindowLayout() {
  if (isCompactViewport()) return;
  const layout = {};
  document.querySelectorAll(".win95-window:not(.modal-win)").forEach(w => {
    layout[w.id] = {
      left: w.offsetLeft,
      top: w.offsetTop,
      width: w.offsetWidth,
      height: w.offsetHeight,
      hidden: w.classList.contains("hidden"),
      maximized: w.classList.contains("maximized"),
      zIndex: Number(w.style.zIndex) || 20
    };
  });
  savedWindowLayout = layout;
  saveProgress();
}

function restoreWindowLayout(layout) {
  if (!layout || typeof layout !== "object") return false;
  const W = window.innerWidth;
  const H = window.innerHeight - 44;
  let restored = 0;
  for (const [id, st] of Object.entries(layout)) {
    const win = document.getElementById(id);
    if (!win || !st) continue;
    const w = Math.max(280, Math.min(W - 20, st.width || 400));
    const h = Math.max(170, Math.min(H - 10, st.height || 300));
    const l = Math.max(0, Math.min(W - 120, st.left ?? 100));
    const t = Math.max(0, Math.min(H - 60, st.top ?? 20));
    win.style.left = `${l}px`;
    win.style.top = `${t}px`;
    win.style.width = `${w}px`;
    win.style.height = `${h}px`;
    if (st.zIndex) {
      win.style.zIndex = st.zIndex;
      if (st.zIndex > topZ) topZ = st.zIndex;
    }
    win.classList.toggle("hidden", !!st.hidden);
    win.classList.toggle("maximized", !!st.maximized);
    const mb = win.querySelector(`[data-max-win="${id}"]`);
    if (mb) mb.textContent = st.maximized ? "❐" : "□";
    restored++;
  }
  return restored > 0;
}

function toggleMaximizeWindow(id) {
  if (isCompactViewport()) return;
  const win = document.getElementById(id);
  if (!win || win.classList.contains("modal-win")) return;
  bringToFront(win);

  const btn = win.querySelector(`[data-max-win="${id}"]`);
  if (win.classList.contains("maximized")) {
    win.classList.remove("maximized");
    if (btn) btn.textContent = "□";
  } else {
    win.classList.add("maximized");
    if (btn) btn.textContent = "❐";
  }
  if (id === "win-sql" && acItems.length > 0) positionAutocomplete();
  captureWindowLayout();
}

function bringToFront(win) {
  if (!win) return;
  document.querySelectorAll(".win95-window").forEach(w => w.classList.remove("focused"));
  win.style.zIndex = ++topZ;
  win.classList.add("focused");
}

function openWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  if (isCompactViewport() && !win.classList.contains("modal-win")) {
    // Switch cleanly to this single full-screen window on small screens
    document.querySelectorAll(".win95-window:not(.modal-win)").forEach(w => {
      if (w.id !== id) w.classList.add("hidden");
    });
    hideAutocomplete();
  }
  win.classList.remove("hidden");
  bringToFront(win);
  syncTaskbarState();
  captureWindowLayout();
}

function closeWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  win.classList.add("hidden");
  if (id === "win-sql") hideAutocomplete();
  syncTaskbarState();
  captureWindowLayout();
}

function toggleWindow(id) {
  const win = document.getElementById(id);
  if (!win) return;
  if (win.classList.contains("hidden")) {
    openWindow(id);
  } else if (!win.classList.contains("focused") && !isCompactViewport()) {
    bringToFront(win);
  } else {
    closeWindow(id);
  }
}

function syncTaskbarState() {
  document.querySelectorAll("[data-toggle-win]").forEach(btn => {
    const win = document.getElementById(btn.dataset.toggleWin);
    btn.classList.toggle("active", win && !win.classList.contains("hidden"));
  });
}

function tileDefaultLayout(saveAfter = true) {
  const W = window.innerWidth;
  const H = window.innerHeight - 44; // minus Win11 bottom taskbar
  const pad = 14;
  const topY = 16;
  const fullH = Math.max(460, H - topY - pad);

  // Reset maximized states
  document.querySelectorAll(".win95-window").forEach(w => {
    w.classList.remove("maximized");
    const mb = w.querySelector("[data-max-win]");
    if (mb) mb.textContent = "□";
  });

  // User's preferred 3-column layout:
  // Col 1 (Left): Top-Left Icons + Briefing (top-right of icons), Bottom: Arrest (left) + Schema (right)
  // Col 2 (Center): Full-height SQL Terminal
  // Col 3 (Right): Full-height Results Table
  const leftColW = Math.min(620, Math.max(430, Math.round(W * 0.34)));
  const iconsW = 178;
  const briefX = iconsW + pad;
  const briefW = Math.max(260, leftColW - iconsW);
  const briefH = Math.min(340, Math.max(240, Math.round(fullH * 0.36)));

  const bottomY = topY + briefH + pad;
  const bottomH = Math.max(220, fullH - briefH - pad);
  const arrestW = Math.max(195, Math.round((leftColW - pad) * 0.43));
  const schemaW = Math.max(220, leftColW - arrestW - pad);

  const remW = Math.max(460, W - (pad + leftColW + pad) - pad * 2);
  const sqlX = pad + leftColW + pad;
  const sqlW = Math.round(remW * 0.54);
  const resX = sqlX + sqlW + pad;
  const resW = Math.max(260, remW - sqlW - pad);

  setWinRect("win-briefing", briefX, topY, briefW, briefH, true);
  setWinRect("win-arrest", pad, bottomY, arrestW, bottomH, true);
  setWinRect("win-schema", pad + arrestW + pad, bottomY, schemaW, bottomH, true);

  setWinRect("win-sql", sqlX, topY + 14, sqlW, fullH - 14, true);
  setWinRect("win-results", resX, topY + 14, resW, fullH - 14, true);

  setWinRect("win-manual", Math.round((W - 560) / 2), 48, Math.min(560, W - 40), Math.min(430, H - 60), false);
  setWinRect("win-cases", Math.round((W - 540) / 2), 36, Math.min(540, W - 40), Math.min(560, H - 50), false);
  setWinRect("win-history", Math.round((W - 480) / 2), 70, Math.min(480, W - 40), 360, false);

  bringToFront(document.getElementById("win-sql"));
  syncTaskbarState();
  if (saveAfter) captureWindowLayout();
}

function setWinRect(id, x, y, w, h, show) {
  const win = document.getElementById(id);
  if (!win) return;
  win.style.left = `${x}px`;
  win.style.top = `${y}px`;
  win.style.width = `${w}px`;
  win.style.height = `${h}px`;
  if (show) win.classList.remove("hidden");
  else win.classList.add("hidden");
}

function initWindowDragging() {
  const dirs = ["n", "s", "e", "w", "nw", "ne", "sw", "se"];

  document.querySelectorAll(".win95-window:not(.modal-win)").forEach(win => {
    win.addEventListener("mousedown", () => bringToFront(win));

    // Inject 8-direction real Windows 11 edge & corner resize handles
    for (const dir of dirs) {
      const rh = document.createElement("div");
      rh.className = `win-rh win-rh-${dir}`;
      rh.addEventListener("mousedown", (e) => {
        if (isCompactViewport() || win.classList.contains("maximized")) return;
        e.preventDefault();
        e.stopPropagation();
        bringToFront(win);

        const startX = e.clientX;
        const startY = e.clientY;
        const startL = win.offsetLeft;
        const startT = win.offsetTop;
        const startW = win.offsetWidth;
        const startH = win.offsetHeight;
        const minW = 280;
        const minH = 170;
        const maxH = window.innerHeight - 44;

        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          let newL = startL, newT = startT, newW = startW, newH = startH;

          if (dir.includes("e")) newW = Math.max(minW, startW + dx);
          if (dir.includes("s")) newH = Math.max(minH, Math.min(maxH - startT, startH + dy));
          if (dir.includes("w")) {
            const clampedDx = Math.min(dx, startW - minW);
            newL = startL + clampedDx;
            newW = startW - clampedDx;
          }
          if (dir.includes("n")) {
            const clampedDy = Math.max(-startT, Math.min(dy, startH - minH));
            newT = startT + clampedDy;
            newH = startH - clampedDy;
          }

          win.style.left = `${newL}px`;
          win.style.top = `${newT}px`;
          win.style.width = `${newW}px`;
          win.style.height = `${newH}px`;
          if (win.id === "win-sql" && acItems.length > 0) positionAutocomplete();
        };
        const onUp = () => {
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          captureWindowLayout();
        };
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", onUp);
      });
      win.appendChild(rh);
    }

    const handle = win.querySelector("[data-drag-handle]");
    if (!handle) return;

    // Double-click titlebar to maximize / restore (just like real Windows 11!)
    handle.addEventListener("dblclick", (e) => {
      if (e.target.closest("button")) return;
      toggleMaximizeWindow(win.id);
    });

    handle.addEventListener("mousedown", (e) => {
      if (isCompactViewport() || e.target.closest("button")) return;
      bringToFront(win);

      // If dragging a maximized window, restore it first under the cursor like real Windows 11!
      if (win.classList.contains("maximized")) {
        toggleMaximizeWindow(win.id);
        const restoredW = win.offsetWidth;
        win.style.left = `${Math.max(0, Math.round(e.clientX - restoredW / 2))}px`;
        win.style.top = `${Math.max(0, e.clientY - 18)}px`;
      }

      const startX = e.clientX;
      const startY = e.clientY;
      const origLeft = win.offsetLeft;
      const origTop = win.offsetTop;

      const onMove = (ev) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        const maxX = window.innerWidth - 100;
        const maxY = window.innerHeight - 76;
        win.style.left = `${Math.max(-160, Math.min(maxX, origLeft + dx))}px`;
        win.style.top = `${Math.max(0, Math.min(maxY, origTop + dy))}px`;
        if (win.id === "win-sql" && acItems.length > 0) positionAutocomplete();
      };
      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        captureWindowLayout();
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });
  });
}

// ==================== Progress, SQL Drafts & Window Layout Persistence ====================
function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      solvedSet = new Set(data.solved || []);
      if (typeof data.lastCase === "number" && data.lastCase >= 0 && data.lastCase < CASES.length) {
        currentCaseIndex = data.lastCase;
      }
      if (data.windowLayout && typeof data.windowLayout === "object") {
        savedWindowLayout = data.windowLayout;
      }
      if (data.queryTabsByCase && typeof data.queryTabsByCase === "object") {
        queryTabsByCase = data.queryTabsByCase;
      }
      if (Array.isArray(data.queryHistory)) {
        queryHistory = data.queryHistory.slice(0, 30);
      }
      if (data.crtEnabled) {
        el.crtOverlay.classList.remove("hidden");
      }
    }
  } catch {}
}

function saveProgress() {
  try {
    const curCase = CASES[currentCaseIndex];
    if (curCase) {
      queryTabsByCase[curCase.id] = queryTabs.slice();
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      solved: Array.from(solvedSet),
      lastCase: currentCaseIndex,
      windowLayout: savedWindowLayout,
      queryTabsByCase,
      queryHistory: queryHistory.slice(0, 30),
      crtEnabled: !el.crtOverlay.classList.contains("hidden")
    }));
  } catch {}
}

function getRank(count) {
  if (count >= 36) return "ยอดนักสืบฐานข้อมูล (Legend)";
  if (count >= 30) return "ผู้บัญชาการสืบสวน";
  if (count >= 24) return "ผู้กำกับการสืบสวน";
  if (count >= 18) return "สารวัตรสืบสวน";
  if (count >= 12) return "รองสารวัตร";
  if (count >= 6) return "ร้อยเวรฝึกหัด";
  return "นักเรียนนายร้อย";
}

function updateRankUI() {
  const count = solvedSet.size;
  const rank = getRank(count);
  const pct = Math.round((count / CASES.length) * 100);
  el.rankName.textContent = rank;
  el.rankPill.textContent = `${rank} • ${count}/${CASES.length}`;
  el.progressFill.style.width = `${pct}%`;
  el.progressText.textContent = `ปิดคดีแล้ว ${count} / ${CASES.length}`;
}

function renderCaseList() {
  el.caseList.innerHTML = "";
  for (const ch of CHAPTERS) {
    const header = document.createElement("div");
    header.className = "chapter-header";
    header.textContent = ch.title;
    el.caseList.appendChild(header);

    for (const c of CASES.filter(x => x.chapter === ch.id)) {
      const idx = CASES.indexOf(c);
      const isSolved = solvedSet.has(c.id);
      const isActive = idx === currentCaseIndex;
      const btn = document.createElement("button");
      btn.className = `case-item${isActive ? " active" : ""}${isSolved ? " solved" : ""}`;
      btn.innerHTML = `
        <span class="case-status">${isSolved ? "✓" : c.id}</span>
        <div>
          <div class="case-item-title">${c.title}</div>
          <div class="case-item-concept">${c.concept}</div>
        </div>
      `;
      btn.addEventListener("click", () => {
        loadCase(idx);
        closeWindow("win-cases");
        openWindow("win-briefing");
      });
      el.caseList.appendChild(btn);
    }
  }
  updateRankUI();
}

// ==================== SQLite, Schema & Desktop Table Icons ====================
function extractSchema() {
  currentSchema = {};
  const tablesRes = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
  if (!tablesRes.length) return;
  for (const row of tablesRes[0].values) {
    const tName = row[0];
    const colRes = db.exec(`PRAGMA table_info("${tName}")`);
    currentSchema[tName] = colRes.length ? colRes[0].values.map(r => r[1]) : [];
  }
}

function renderSchemaAndDesktopTables() {
  el.schemaList.innerHTML = "";
  el.desktopTableIcons.innerHTML = "";

  for (const [tName, cols] of Object.entries(currentSchema)) {
    // 1. Live Desktop Table Icon (just like cops / timesheet icons with padlock!)
    const iconBtn = document.createElement("button");
    iconBtn.className = "desk-icon";
    iconBtn.type = "button";
    iconBtn.title = `ดับเบิลคลิกหรือคลิกเพื่อดูตัวอย่างตาราง ${tName}`;
    iconBtn.innerHTML = `
      <span class="desk-svg">
        <svg width="36" height="36" viewBox="0 0 32 32" shape-rendering="crispEdges">
          <rect x="5" y="3" width="19" height="25" fill="#FFF" stroke="#000" stroke-width="1.5"/>
          <rect x="7" y="6" width="15" height="3" fill="#DC2626"/>
          <line x1="7" y1="12" x2="22" y2="12" stroke="#9CA3AF" stroke-width="1.5"/>
          <line x1="7" y1="16" x2="22" y2="16" stroke="#9CA3AF" stroke-width="1.5"/>
          <line x1="7" y1="20" x2="22" y2="20" stroke="#9CA3AF" stroke-width="1.5"/>
          <rect x="20" y="20" width="8" height="7" fill="#FACC15" stroke="#000" stroke-width="1.2"/>
        </svg>
      </span>
      <span class="desk-label">${tName}</span>
    `;
    iconBtn.addEventListener("click", () => {
      openWindow("win-sql");
      el.editor.value = `SELECT * FROM ${tName} LIMIT 15`;
      queryTabs[activeQueryTab] = el.editor.value;
      updateLineNumbers();
      runQuery();
    });
    el.desktopTableIcons.appendChild(iconBtn);

    // 2. Schema Window Card
    const box = document.createElement("div");
    box.className = "schema-table";
    box.innerHTML = `
      <div class="schema-table-head">
        <span class="schema-table-name" title="คลิกเพื่อแทรกชื่อตาราง">${tName}</span>
        <button class="win95-btn btn-xs preview-btn" type="button">ดูตัวอย่าง</button>
      </div>
      <div class="schema-cols"></div>
    `;
    box.querySelector(".schema-table-name").addEventListener("click", () => {
      openWindow("win-sql");
      insertAtCursor(tName + " ");
    });
    box.querySelector(".preview-btn").addEventListener("click", () => {
      openWindow("win-sql");
      el.editor.value = `SELECT * FROM ${tName} LIMIT 15`;
      queryTabs[activeQueryTab] = el.editor.value;
      updateLineNumbers();
      runQuery();
    });

    const colsWrap = box.querySelector(".schema-cols");
    for (const col of cols) {
      const chip = document.createElement("span");
      chip.className = "col-chip";
      chip.textContent = col;
      chip.addEventListener("click", () => {
        openWindow("win-sql");
        insertAtCursor(col);
      });
      colsWrap.appendChild(chip);
    }
    el.schemaList.appendChild(box);
  }
}

function switchQueryTab(idx) {
  queryTabs[activeQueryTab] = el.editor.value;
  activeQueryTab = idx;
  document.querySelectorAll(".qtab").forEach((b, i) => b.classList.toggle("active", i === idx));
  el.editor.value = queryTabs[activeQueryTab];
  updateLineNumbers();
  hideAutocomplete();
  el.editor.focus();
}

function renderHistory() {
  if (!queryHistory.length) {
    el.historyList.innerHTML = `<div class="empty-state">ยังไม่มีประวัติคำสั่งในคดีนี้</div>`;
    return;
  }
  el.historyList.innerHTML = "";
  for (const q of queryHistory) {
    const btn = document.createElement("button");
    btn.className = "history-item";
    btn.textContent = q;
    btn.addEventListener("click", () => {
      openWindow("win-sql");
      el.editor.value = q;
      queryTabs[activeQueryTab] = q;
      updateLineNumbers();
      closeWindow("win-history");
      el.editor.focus();
    });
    el.historyList.appendChild(btn);
  }
}

function loadCase(index) {
  currentCaseIndex = Math.max(0, Math.min(CASES.length - 1, index));
  const c = CASES[currentCaseIndex];
  saveProgress();

  if (db) db.close();
  db = new SQL.Database();
  db.run(c.setupSql);
  extractSchema();

  el.caseCode.textContent = c.code;
  el.caseConcept.textContent = c.concept;
  el.caseDifficulty.textContent = c.difficulty;
  el.caseTitle.textContent = c.title;

  el.caseBriefing.innerHTML = c.briefing;
  el.caseClues.innerHTML = c.clues.map(cl => `<li>${cl}</li>`).join("");

  el.lessonSummary.innerHTML = c.lesson.summary;
  el.lessonSyntax.textContent = c.lesson.syntax;
  el.lessonPoints.innerHTML = c.lesson.points.map(p => `<li>${p}</li>`).join("");
  el.lessonExample.textContent = c.lesson.example;

  hintLevel = 0;
  el.hintBtnLabel.textContent = `ขอคำใบ้ (0/${c.hints.length})`;
  el.hintBox.classList.add("hidden");
  el.hintBox.textContent = "";

  // Restore saved SQL drafts for this case (or start empty)
  const savedTabs = queryTabsByCase[c.id];
  queryTabs = (Array.isArray(savedTabs) && savedTabs.length === 5) ? savedTabs.slice() : ["", "", "", "", ""];
  activeQueryTab = 0;
  document.querySelectorAll(".qtab").forEach((b, i) => b.classList.toggle("active", i === 0));
  el.editor.value = queryTabs[0];
  updateLineNumbers();
  hideAutocomplete();

  el.resultMeta.textContent = "พร้อมทำงาน";
  el.resultBody.innerHTML = `<div class="empty-state">พิมพ์คำสั่ง SQL แล้วกด "ส่งคำสั่ง" หรือคลิกไอคอนตารางทางซ้ายเพื่อดูข้อมูลตัวอย่าง</div>`;

  el.caseQuestion.textContent = c.question;
  el.answerInput.value = "";
  el.answerInput.placeholder = c.answerPlaceholder;
  el.answerFeedback.classList.add("hidden");

  el.assistantText.innerHTML = `สวัสดีนักสืบ! ผมเด็กฝึกงานแผนกมนุษย์ตุ่นครับ คดีนี้ฝึกคำสั่ง <code>${c.concept}</code> ถ้าติดขัดกดเปิด <b>คู่มือ SQL</b> หรือขอคำใบ้ได้เลย!`;

  renderSchemaAndDesktopTables();
  renderCaseList();
}

function runQuery() {
  const sql = el.editor.value.trim();
  queryTabs[activeQueryTab] = el.editor.value;
  hideAutocomplete();
  openWindow("win-results");

  if (!sql) {
    el.resultMeta.textContent = "ยังไม่ได้พิมพ์คำสั่ง";
    el.resultBody.innerHTML = `<div class="empty-state">กรุณาพิมพ์คำสั่ง SQL ก่อนกดส่งคำสั่งครับ</div>`;
    return;
  }

  // Record in history
  if (queryHistory[0] !== sql) {
    queryHistory.unshift(sql);
    if (queryHistory.length > 25) queryHistory.pop();
    renderHistory();
  }

  // Strict ANSI SQL Check
  const strictErr = validateStrictSql(sql, currentSchema);
  if (strictErr) {
    el.resultMeta.textContent = "ไม่ผ่านมาตรฐาน SQL";
    el.resultBody.innerHTML = `
      <div class="error-box">
        <div class="error-title">⚠ ${escapeHtml(strictErr.title)}</div>
        <div class="error-detail">${escapeHtml(strictErr.detail)}</div>
        <div class="error-fix">แนะนำ: ${escapeHtml(strictErr.fix)}</div>
      </div>
    `;
    return;
  }

  const t0 = performance.now();
  try {
    const res = db.exec(sql);
    const ms = (performance.now() - t0).toFixed(1);

    if (!res.length) {
      el.resultMeta.textContent = `0 แถว (${ms} ms)`;
      el.resultBody.innerHTML = `<div class="empty-state">ไม่พบข้อมูลที่ตรงตามเงื่อนไข ลองเช็กค่าใน WHERE อีกครั้งครับ</div>`;
      return;
    }

    const { columns, values } = res[0];
    el.resultMeta.textContent = `พบ ${values.length} แถว • ${columns.length} คอลัมน์ (${ms} ms)`;

    const table = document.createElement("table");
    table.className = "data-table";
    table.innerHTML = `<thead><tr>${columns.map(col => `<th>${escapeHtml(col)}</th>`).join("")}</tr></thead>`;

    const tbody = document.createElement("tbody");
    for (const row of values) {
      const tr = document.createElement("tr");
      for (const cell of row) {
        const td = document.createElement("td");
        if (cell === null || cell === undefined) {
          td.textContent = "NULL";
          td.className = "null-val";
        } else {
          td.textContent = String(cell);
          td.title = "คลิกเพื่อใส่ค่านี้ลงหน้าต่างออกหมายจับ";
          td.addEventListener("click", () => {
            openWindow("win-arrest");
            el.answerInput.value = String(cell);
            el.answerInput.focus();
          });
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    table.appendChild(tbody);
    el.resultBody.innerHTML = "";
    el.resultBody.appendChild(table);
  } catch (err) {
    const info = explainSqlErrorThai(sql, err.message, currentSchema);
    el.resultMeta.textContent = "SQL Error";
    el.resultBody.innerHTML = `
      <div class="error-box">
        <div class="error-title">⚠ ${escapeHtml(info.title)}</div>
        <div class="error-detail">${escapeHtml(info.detail)}</div>
        <div class="error-fix">แนะนำ: ${escapeHtml(info.fix)}</div>
      </div>
    `;
  }
}

function showNextHint() {
  const c = CASES[currentCaseIndex];
  if (hintLevel < c.hints.length) hintLevel++;
  el.hintBtnLabel.textContent = `ขอคำใบ้ (${hintLevel}/${c.hints.length})`;
  el.hintBox.textContent = c.hints.slice(0, hintLevel).join("\n\n");
  el.hintBox.classList.remove("hidden");
  openWindow("win-briefing");
}

function submitAnswer() {
  const c = CASES[currentCaseIndex];
  const userAns = el.answerInput.value.trim().replace(/,/g, "");
  const expected = c.expectedAnswer.trim().replace(/,/g, "");

  if (!userAns) {
    showFeedback("กรุณาพิมพ์คำตอบ (หรือคลิกที่ชื่อผู้ต้องสงสัยในตารางผลลัพธ์)", false);
    return;
  }

  if (userAns.toLowerCase() === expected.toLowerCase()) {
    solvedSet.add(c.id);
    saveProgress();
    renderCaseList();
    showFeedback("ถูกต้อง! ปิดคดีสำเร็จ", true);

    el.modalTitle.textContent = `ปิดคดี ${c.code} สำเร็จ!`;
    el.modalDesc.textContent = currentCaseIndex < CASES.length - 1
      ? `จับกุม "${c.expectedAnswer}" เรียบร้อย! พร้อมลุยคดีต่อไปหรือยังนักสืบ?`
      : `สุดยอด! คุณพิชิตครบทั้ง ${CASES.length} คดีและได้เลื่อนยศเป็น "ยอดนักสืบฐานข้อมูล" แล้ว!`;
    document.getElementById("btn-modal-next").style.display = currentCaseIndex < CASES.length - 1 ? "" : "none";
    el.solvedModal.classList.remove("hidden");
  } else {
    showFeedback("ยังไม่ถูกต้องครับ ลองเช็กเบาะแสหรือกดขอคำใบ้ดูนะ", false);
  }
}

function showFeedback(msg, isOk) {
  el.answerFeedback.textContent = msg;
  el.answerFeedback.className = `feedback ${isOk ? "ok" : "err"}`;
}

// ==================== GLOBAL Fixed Autocomplete ====================
function positionAutocomplete() {
  const rect = el.editor.getBoundingClientRect();
  const popupW = Math.min(520, window.innerWidth - 24);
  const popupH = Math.min(285, el.acPopup.offsetHeight || 250);
  let left = Math.max(12, Math.min(rect.left + 8, window.innerWidth - popupW - 12));
  let top = rect.bottom + 4;
  if (top + popupH > window.innerHeight - 42) {
    top = Math.max(8, rect.top - popupH - 4);
  }
  el.acPopup.style.left = `${left}px`;
  el.acPopup.style.top = `${top}px`;
  el.acPopup.style.width = `${popupW}px`;
}

function updateAutocomplete(forceOpen = false) {
  const text = el.editor.value;
  const caret = el.editor.selectionStart;
  const res = getSuggestions(text, caret, currentSchema, forceOpen);
  acItems = res.items;
  acReplaceStart = res.replaceStart;
  acSelected = 0;

  if (!acItems.length) {
    hideAutocomplete();
    return;
  }

  el.acHeader.textContent = res.dotTable
    ? `SQL IntelliSense — คอลัมน์ในตาราง ${res.dotTable}`
    : `SQL IntelliSense — ตัวช่วยเขียน SQL (${Object.keys(currentSchema).length} ตารางในคดีนี้)`;

  renderAutocompleteList();
  el.acPopup.classList.remove("hidden");
  positionAutocomplete();
}

function renderAutocompleteList() {
  el.acList.innerHTML = "";
  acItems.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = `ac-item${idx === acSelected ? " selected" : ""}`;
    row.innerHTML = `
      <span class="ac-badge ac-badge-${item.kind}">${item.kind}</span>
      <span class="ac-label">${escapeHtml(item.label)}</span>
      <span class="ac-desc">${escapeHtml(item.desc)}</span>
    `;
    row.addEventListener("mousedown", (e) => {
      e.preventDefault();
      applyAutocomplete(item);
    });
    el.acList.appendChild(row);
  });
}

function applyAutocomplete(item) {
  const text = el.editor.value;
  const caret = el.editor.selectionStart;
  const newText = text.slice(0, acReplaceStart) + item.insert + text.slice(caret);
  const newCaret = acReplaceStart + item.insert.length - (item.back || 0);
  el.editor.value = newText;
  queryTabs[activeQueryTab] = newText;
  el.editor.focus();
  el.editor.setSelectionRange(newCaret, newCaret);
  updateLineNumbers();
  hideAutocomplete();
}

function hideAutocomplete() {
  acItems = [];
  el.acPopup.classList.add("hidden");
}

function insertAtCursor(str) {
  const start = el.editor.selectionStart;
  const end = el.editor.selectionEnd;
  const text = el.editor.value;
  el.editor.value = text.slice(0, start) + str + text.slice(end);
  queryTabs[activeQueryTab] = el.editor.value;
  const pos = start + str.length;
  el.editor.focus();
  el.editor.setSelectionRange(pos, pos);
  updateLineNumbers();
}

function updateLineNumbers() {
  const val = el.editor.value;
  const lines = val.split("\n").length;
  let out = "";
  for (let i = 1; i <= Math.max(lines, 6); i++) out += i + "\n";
  el.lineNumbers.textContent = out;
  if (el.highlight) {
    el.highlight.innerHTML = highlightSql(val, currentSchema);
    el.highlight.scrollTop = el.editor.scrollTop;
  }
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function updateClock() {
  const now = new Date();
  el.osClock.textContent = now.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
}

// ==================== Events & Boot ====================
function bindEvents() {
  document.querySelectorAll("[data-open-win]").forEach(btn => {
    btn.addEventListener("click", () => openWindow(btn.dataset.openWin));
  });
  document.querySelectorAll("[data-min-win]").forEach(btn => {
    btn.addEventListener("click", () => closeWindow(btn.dataset.minWin));
  });
  document.querySelectorAll("[data-max-win]").forEach(btn => {
    btn.addEventListener("click", () => toggleMaximizeWindow(btn.dataset.maxWin));
  });
  document.querySelectorAll("[data-close-win]").forEach(btn => {
    btn.addEventListener("click", () => closeWindow(btn.dataset.closeWin));
  });
  document.querySelectorAll("[data-toggle-win]").forEach(btn => {
    btn.addEventListener("click", () => toggleWindow(btn.dataset.toggleWin));
  });
  document.querySelectorAll(".qtab").forEach(btn => {
    btn.addEventListener("click", () => switchQueryTab(Number(btn.dataset.qtab)));
  });

  document.getElementById("btn-tile-layout").addEventListener("click", () => {
    if (isCompactViewport()) {
      document.querySelectorAll(".win95-window:not(.modal-win)").forEach(w => w.classList.add("hidden"));
      syncTaskbarState();
    } else {
      tileDefaultLayout();
    }
  });
  document.getElementById("btn-start-tile").addEventListener("click", () => {
    if (isCompactViewport()) {
      // Toggle desktop app grid in compact mode
      const anyOpen = [...document.querySelectorAll(".win95-window:not(.modal-win)")].some(w => !w.classList.contains("hidden"));
      if (anyOpen) {
        document.querySelectorAll(".win95-window:not(.modal-win)").forEach(w => w.classList.add("hidden"));
        syncTaskbarState();
      } else {
        openWindow("win-briefing");
      }
    } else {
      tileDefaultLayout();
    }
  });
  document.getElementById("btn-crt-toggle").addEventListener("click", () => {
    el.crtOverlay.classList.toggle("hidden");
    saveProgress();
  });
  document.getElementById("btn-history").addEventListener("click", () => {
    renderHistory();
    openWindow("win-history");
  });

  el.btnHint.addEventListener("click", showNextHint);

  document.getElementById("btn-try-example").addEventListener("click", () => {
    openWindow("win-sql");
    el.editor.value = CASES[currentCaseIndex].lesson.example;
    queryTabs[activeQueryTab] = el.editor.value;
    updateLineNumbers();
    el.editor.focus();
  });

  document.getElementById("btn-run").addEventListener("click", runQuery);
  document.getElementById("btn-clear").addEventListener("click", () => {
    el.editor.value = "";
    queryTabs[activeQueryTab] = "";
    updateLineNumbers();
    hideAutocomplete();
    el.editor.focus();
  });
  document.getElementById("btn-autocomplete").addEventListener("click", () => {
    el.editor.focus();
    updateAutocomplete(true);
  });

  document.getElementById("btn-submit").addEventListener("click", submitAnswer);
  el.answerInput.addEventListener("keydown", (e) => { if (e.key === "Enter") submitAnswer(); });

  document.getElementById("btn-prev-case").addEventListener("click", () => loadCase(currentCaseIndex - 1));
  document.getElementById("btn-next-case").addEventListener("click", () => loadCase(currentCaseIndex + 1));

  document.getElementById("btn-modal-stay").addEventListener("click", () => el.solvedModal.classList.add("hidden"));
  document.getElementById("btn-modal-next").addEventListener("click", () => {
    el.solvedModal.classList.add("hidden");
    loadCase(currentCaseIndex + 1);
  });

  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    if (confirm("ต้องการรีเซ็ตความคืบหน้าทุกคดีใช่ไหม?")) {
      solvedSet.clear();
      saveProgress();
      loadCase(0);
    }
  });

  // Peeking Detective Moleman
  document.getElementById("btn-assistant").addEventListener("click", () => {
    el.assistantBubble.classList.toggle("hidden");
  });
  document.getElementById("btn-assist-close").addEventListener("click", () => {
    el.assistantBubble.classList.add("hidden");
  });
  document.getElementById("btn-assist-manual").addEventListener("click", () => {
    el.assistantBubble.classList.add("hidden");
    openWindow("win-manual");
  });
  document.getElementById("btn-assist-hint").addEventListener("click", () => {
    el.assistantBubble.classList.add("hidden");
    showNextHint();
  });

  // Editor keyboard & autocomplete
  el.editor.addEventListener("input", () => {
    queryTabs[activeQueryTab] = el.editor.value;
    saveProgress();
    updateLineNumbers();
    updateAutocomplete(false);
  });
  el.editor.addEventListener("scroll", () => {
    if (el.highlight) el.highlight.scrollTop = el.editor.scrollTop;
    el.lineNumbers.scrollTop = el.editor.scrollTop;
  });

  el.editor.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.key === "Enter") { e.preventDefault(); runQuery(); return; }
    if (e.ctrlKey && e.code === "Space") { e.preventDefault(); updateAutocomplete(true); return; }

    if (acItems.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault(); acSelected = (acSelected + 1) % acItems.length; renderAutocompleteList(); return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault(); acSelected = (acSelected - 1 + acItems.length) % acItems.length; renderAutocompleteList(); return;
      }
      if (e.key === "Tab" || e.key === "Enter") {
        e.preventDefault(); applyAutocomplete(acItems[acSelected]); return;
      }
      if (e.key === "Escape") {
        e.preventDefault(); hideAutocomplete(); return;
      }
    }
  });

  el.editor.addEventListener("blur", () => setTimeout(hideAutocomplete, 130));
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    if (acItems.length > 0) positionAutocomplete();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => applyResponsiveMode(false), 120);
  });
}

async function init() {
  loadProgress();
  bindEvents();
  initWindowDragging();
  applyResponsiveMode(true);
  updateClock();
  setInterval(updateClock, 15000);

  SQL = await window.initSqlJs({ locateFile: file => `lib/${file}` });
  loadCase(currentCaseIndex);
}

init();
