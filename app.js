const numberGrid = document.querySelector("#numberGrid");
const generateButton = document.querySelector("#generateButton");
const countButtons = [...document.querySelectorAll("[data-count]")];
const historyList = document.querySelector("#historyList");
const panelList = document.querySelector("#panelList");
const historyPanel = document.querySelector("#historyPanel");
const clearHistoryButton = document.querySelector("#clearHistory");

let selectedCount = 5;
let history = JSON.parse(localStorage.getItem("lotto645-history") || "[]");

function generateNumbers() {
  const pool = Array.from({ length: 45 }, (_, index) => index + 1);
  const numbers = [];

  while (numbers.length < 6) {
    const position = Math.floor(Math.random() * pool.length);
    numbers.push(pool.splice(position, 1)[0]);
  }

  return numbers.sort((a, b) => a - b);
}

function numberRange(number) {
  return Math.ceil(number / 10);
}

function starIcon() {
  return `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3.5z"/>
    </svg>
  `;
}

function renderRows(rows, saveRow = true) {
  numberGrid.innerHTML = rows.map((numbers, index) => `
    <div class="number-row">
      <span class="row-label">${String(index + 1).padStart(2, "0")}</span>
      <div class="numbers">
        ${numbers.map(number => `
          <span class="lotto-ball" data-range="${numberRange(number)}">${number}</span>
        `).join("")}
      </div>
      ${saveRow ? `
        <button class="row-save" type="button" aria-label="${index + 1}번 조합 저장" data-row="${index}">
          ${starIcon()}
        </button>
      ` : ""}
    </div>
  `).join("");

  document.querySelectorAll(".row-save").forEach(button => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.row);
      const numbers = rows[index];
      saveHistory(numbers);
      button.classList.toggle("saved", true);
    });
  });
}

function generateRows(count) {
  const rows = Array.from({ length: count }, generateNumbers);
  renderRows(rows);
  saveHistory(rows);
  return rows;
}

function formatTime(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("ko-KR", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function saveHistory(numbers) {
  const entries = Array.isArray(numbers[0]) ? numbers : [numbers];

  entries.forEach(entry => {
    history.unshift({
      numbers: entry,
      createdAt: new Date().toISOString(),
    });
  });

  history = history.slice(0, 30);
  localStorage.setItem("lotto645-history", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  if (!history.length) {
    historyList.innerHTML = `<div class="history-empty">아직 추출 기록이 없습니다.</div>`;
    panelList.innerHTML = `<div class="history-empty">아직 저장된 기록이 없습니다.</div>`;
    return;
  }

  historyList.innerHTML = history.slice(0, 5).map(item => `
    <div class="history-item">
      <time class="history-time">${formatTime(item.createdAt)}</time>
      <div class="history-numbers">
        ${item.numbers.map(number => `<span>${number}</span>`).join("")}
      </div>
    </div>
  `).join("");

  panelList.innerHTML = history.map(item => `
    <div class="panel-item">
      <time class="history-time">${formatTime(item.createdAt)}</time>
      <div class="history-numbers">
        ${item.numbers.map(number => `<span>${number}</span>`).join("")}
      </div>
    </div>
  `).join("");
}

function setNextDrawDate() {
  const now = new Date();
  const day = now.getDay();
  const daysUntilSaturday = (6 - day + 7) % 7;
  const draw = new Date(now);
  draw.setDate(now.getDate() + (daysUntilSaturday === 0 && now.getHours() >= 21 ? 7 : daysUntilSaturday));
  draw.setHours(20, 45, 0, 0);

  document.querySelector("#drawDate").textContent =
    new Intl.DateTimeFormat("ko-KR", {
      month: "long",
      day: "numeric",
      weekday: "short",
    }).format(draw);
}

countButtons.forEach(button => {
  button.addEventListener("click", () => {
    countButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    selectedCount = Number(button.dataset.count);
    generateRows(selectedCount);
  });
});

generateButton.addEventListener("click", () => generateRows(selectedCount));

document.querySelector("#historyButton").addEventListener("click", () => {
  historyPanel.classList.add("open");
  historyPanel.setAttribute("aria-hidden", "false");
});

document.querySelector("#closeHistory").addEventListener("click", closeHistory);
document.querySelector("#panelBackdrop").addEventListener("click", closeHistory);

function closeHistory() {
  historyPanel.classList.remove("open");
  historyPanel.setAttribute("aria-hidden", "true");
}

clearHistoryButton.addEventListener("click", () => {
  history = [];
  localStorage.removeItem("lotto645-history");
  renderHistory();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeHistory();
});

setNextDrawDate();
renderHistory();
generateRows(selectedCount);
