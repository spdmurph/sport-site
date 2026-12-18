/* =========================================================================
   FitnessUp — общий скрипт для всех страниц
   Глобальная навигация, уведомления, чат-помощник, диалог приглашения —
   всё рендерится из одного места.
   ========================================================================= */

// порядок пунктов глобальной навигации (без «Дашборд»)
const NAV = [
  { id: "exercises", label: "Справочник упражнений", href: "exercises.html" },
  { id: "plan",      label: "План тренировок",        href: "plan-result.html" },
  { id: "progress",  label: "Динамика изменений",     href: "progress.html" },
];

const DEMO_LOGIN = "sportman@ya.ru";

/* ---------- авторизация (демо) ---------- */
const Auth = {
  isAuthed: () => sessionStorage.getItem("fu_auth") === "1",
  login(email) {
    if (email.trim().toLowerCase() === DEMO_LOGIN) {
      sessionStorage.setItem("fu_auth", "1");
      sessionStorage.setItem("fu_user", email.trim());
      return true;
    }
    return false;
  },
  logout() {
    sessionStorage.removeItem("fu_auth");
    location.href = "login.html";
  },
};

/* ---------- SVG-иконки ---------- */
const I = {
  bell:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>`,
  gear:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  user:  `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-5 0-9 2.5-9 6v1h18v-1c0-3.5-4-6-9-6Z"/></svg>`,
  dumbbell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6.5 6.5 11 11M21 21l-1-1M3 3l1 1M18 22l4-4M2 6l4-4M3 10l7-7M14 21l7-7"/></svg>`,
  robot: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="8" width="16" height="11" rx="3"/><circle cx="9" cy="13.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="13.5" r="1.3" fill="currentColor" stroke="none"/><path d="M12 4v4M8 19v2M16 19v2"/></svg>`,
  send:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  burger:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
};

/* ---------- дата по-русски (для уведомления) ---------- */
const MONTHS_GEN = ["января","февраля","марта","апреля","мая","июня",
  "июля","августа","сентября","октября","ноября","декабря"];
function todayLabel() {
  const d = new Date();
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
}

/* ---------- топбар ---------- */
const MINIMAL_TOPBAR = ["survey"]; // страницы для незарегистрированных — только логотип

function renderTopbar() {
  const mount = document.getElementById("topbar");
  if (!mount) return;
  const active = document.body.dataset.page;

  // минимальная шапка (только логотип, ведёт на лендинг)
  if (MINIMAL_TOPBAR.includes(active)) {
    mount.outerHTML = `<header class="topbar"><a class="topbar__logo" href="start.html">FitnessUp</a></header>`;
    return;
  }

  const links = NAV.map(n =>
    `<a class="topbar__link ${n.id === active ? "is-active" : ""}" href="${n.href}">${n.label}</a>`
  ).join("");

  mount.outerHTML = `
    <header class="topbar">
      <button class="topbar__burger" aria-label="Меню" onclick="document.querySelector('.topbar__nav').classList.toggle('is-open')">${I.burger}</button>
      <a class="topbar__logo" href="index.html">FitnessUp</a>
      <nav class="topbar__nav">${links}</nav>
      <span class="topbar__spacer"></span>
      <div class="topbar__icons">
        <div class="noti has-noti" id="noti">
          <button class="icon-btn noti__btn" id="notiBtn" aria-label="Уведомления">${I.bell}<span class="noti__dot"></span></button>
          <div class="noti__panel" id="notiPanel"></div>
        </div>
        <button class="icon-btn" aria-label="Настройки" onclick="Auth.logout()" title="Выйти (демо)">${I.gear}</button>
      </div>
      <button class="topbar__avatar" aria-label="Профиль" onclick="location.href='index.html'">${I.user}</button>
    </header>`;

  initNotifications();
}

/* ---------- уведомления ---------- */
function initNotifications() {
  const noti = document.getElementById("noti");
  const btn = document.getElementById("notiBtn");
  const panel = document.getElementById("notiPanel");
  let hasNotification = true;

  function renderPanel() {
    panel.innerHTML = hasNotification
      ? `<div class="noti__title">Сегодня у вас тренировка, не пропускайте!</div>
         <div class="noti__date">${todayLabel()}</div>
         <div class="noti__actions">
           <button class="btn btn--soft btn--sm" id="notiSnooze">Отложить</button>
           <button class="btn btn--primary btn--sm" id="notiClose">Закрыть</button>
         </div>`
      : `<div class="noti__empty">Сейчас нет уведомлений</div>`;

    if (hasNotification) {
      panel.querySelector("#notiSnooze").onclick = () => noti.classList.remove("is-open");
      panel.querySelector("#notiClose").onclick = () => {
        hasNotification = false;          // прячем фиолетовую точку
        noti.classList.remove("has-noti");
        renderPanel();                    // в списке теперь «Сейчас нет уведомлений»
      };
    }
  }
  renderPanel();

  btn.addEventListener("click", e => { e.stopPropagation(); noti.classList.toggle("is-open"); });
  panel.addEventListener("click", e => e.stopPropagation());
  document.addEventListener("click", () => noti.classList.remove("is-open"));
}

/* ---------- FAB + чат-помощник ---------- */
function renderFab() {
  if (document.querySelector(".fab")) return;

  const fab = document.createElement("button");
  fab.className = "fab";
  fab.setAttribute("aria-label", "Помощник");
  fab.innerHTML = I.robot;
  document.body.appendChild(fab);

  const pop = document.createElement("div");
  pop.className = "chat-pop";
  pop.id = "chatPop";
  pop.innerHTML = `
    <button class="chat-pop__close" id="chatClose" aria-label="Закрыть">${I.close}</button>
    <div class="chat-pop__robot">${I.robot}</div>
    <div class="chat-msgs" id="chatMsgs">
      <div class="chat-bubble">Нужен совет по поводу спорта или питания? Спросите меня!</div>
    </div>
    <div class="chat-input-row">
      <input class="chat-input" id="chatInput" placeholder="Напишите сообщение…">
      <button class="chat-send" id="chatSend" aria-label="Отправить">${I.send}</button>
    </div>`;
  document.body.appendChild(pop);

  const msgs = pop.querySelector("#chatMsgs");
  const input = pop.querySelector("#chatInput");

  // ── Groq ─────────────────────────────────────────────────────────────────
  // Вставьте ваш ключ из console.groq.com → API Keys → Create API key
  const GROQ_KEY = "process.env.GROQ_API_KEY";

  // История сообщений для передачи контекста между вопросами
  const chatHistory = [];

  // Системный промпт — коуч знает все упражнения из базы
  function buildSystemPrompt() {
    // Берём список упражнений из глобального массива (exercises-data.js)
    const exercises = window.EXERCISES || [];
    const exList = exercises.map(e =>
      `- ${e.name} (мышцы: ${e.muscles.join(", ")}; снаряд: ${e.equipment}; тип: ${e.attributes.join(", ")})`
    ).join("\n");

    // Данные пользователя и его программа — сохраняются в sessionStorage
    // на странице анкеты (survey.html) после генерации плана
    const storedProfile = sessionStorage.getItem("fu_profile");
    const storedProgram = sessionStorage.getItem("fu_program");

    const profile = storedProfile
      ? `Данные пользователя: ${storedProfile}`
      : "Данные пользователя пока не заполнены.";

    const plan = storedProgram
      ? `Текущая программа тренировок пользователя:\n${storedProgram}`
      : "План тренировок ещё не сформирован.";

    return `Ты — персональный фитнес-коуч приложения FitnessUp. Ты помогаешь пользователям разобраться в их программе домашних тренировок, объясняешь пользу упражнений, отвечаешь на вопросы о питании и восстановлении. Отвечай по-русски, дружелюбно и кратко — не длиннее 3–4 предложений, если вопрос не требует развёрнутого ответа.

${profile}

${plan}

База упражнений приложения:
${exList}

Важно: ты работаешь только с домашними тренировками. Не советуй упражнения на тренажёрах или уличные активности. Если вопрос совсем не по теме фитнеса — мягко перенаправь разговор.`;
  }

  async function callGroq(userText) {
    // Добавляем сообщение пользователя в историю
    chatHistory.push({ role: "user", content: userText });

    const body = {
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: buildSystemPrompt() },
        ...chatHistory,
      ],
      max_tokens: 400,
      temperature: 0.7,
    };

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_KEY}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) throw new Error(`Groq API error: ${res.status}`);

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content || "Не удалось получить ответ.";

    // Добавляем ответ модели в историю
    chatHistory.push({ role: "assistant", content: reply });

    return reply;
  }

  async function send() {
    const text = input.value.trim();
    if (!text) return;

    // Сообщение пользователя
    msgs.insertAdjacentHTML("beforeend", `<div class="chat-bubble chat-bubble--user"></div>`);
    msgs.lastElementChild.textContent = text;
    input.value = "";
    msgs.scrollTop = msgs.scrollHeight;

    // Индикатор загрузки
    msgs.insertAdjacentHTML("beforeend", `<div class="chat-bubble chat-bubble--loading" id="loadingBubble">…</div>`);
    msgs.scrollTop = msgs.scrollHeight;

    try {
      const reply = await callGroq(text);
      document.getElementById("loadingBubble")?.remove();
      msgs.insertAdjacentHTML("beforeend", `<div class="chat-bubble"></div>`);
      msgs.lastElementChild.textContent = reply;
    } catch (err) {
      document.getElementById("loadingBubble")?.remove();
      msgs.insertAdjacentHTML("beforeend",
        `<div class="chat-bubble">Ошибка соединения. Проверьте API-ключ или попробуйте позже.</div>`);
      console.error("Gemini error:", err);
    }

    msgs.scrollTop = msgs.scrollHeight;
  }

  fab.addEventListener("click", e => {
    e.stopPropagation();
    pop.classList.toggle("is-open");
    if (pop.classList.contains("is-open")) setTimeout(() => input.focus(), 50);
  });
  pop.addEventListener("click", e => e.stopPropagation());
  pop.querySelector("#chatClose").addEventListener("click", () => pop.classList.remove("is-open"));
  pop.querySelector("#chatSend").addEventListener("click", send);
  input.addEventListener("keydown", e => { if (e.key === "Enter") send(); });
  document.addEventListener("click", () => pop.classList.remove("is-open"));
}

/* ---------- общий диалог приглашения + выпадающие списки плана ---------- */
function injectPlanInvite() {
  if (document.getElementById("planInviteModal")) return;
  const html = `
    <div class="modal-overlay" id="planInviteModal">
      <div class="modal" style="max-width:560px;">
        <button class="modal__close" id="inviteClose" aria-label="Закрыть">${I.close}</button>
        <h2 style="font-size:22px;line-height:1.3;">Укажите имейл, на который мы вышлем вам приглашение на тренировку</h2>
        <div class="field" style="margin-top:8px;">
          <input class="input" id="inviteEmail" type="email" placeholder="you@example.com" autocomplete="email">
        </div>
        <div class="modal__footer">
          <button class="btn btn--primary" id="inviteDone">Готово</button>
        </div>
      </div>
    </div>`;
  document.body.insertAdjacentHTML("beforeend", html);

  const modal = document.getElementById("planInviteModal");
  const close = () => modal.classList.remove("is-open");
  const finish = () => { location.href = "login.html"; };  // анкета → логин → план
  document.getElementById("inviteClose").onclick = close;
  document.getElementById("inviteDone").onclick = finish;
  document.getElementById("inviteEmail").addEventListener("keydown", e => { if (e.key === "Enter") finish(); });
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
}

function openPlanInvite() {
  const modal = document.getElementById("planInviteModal");
  modal.classList.add("is-open");
  setTimeout(() => document.getElementById("inviteEmail").focus(), 50);
}

// связать любой .dropdown[data-plan-dropdown] на странице
function initPlanDropdowns() {
  const all = [...document.querySelectorAll("[data-plan-dropdown]")];
  all.forEach(dd => {
    const toggle = dd.querySelector("[data-plan-toggle]");
    toggle.addEventListener("click", e => { e.stopPropagation(); dd.classList.toggle("is-open"); });
    dd.querySelector(".dropdown__menu").addEventListener("click", e => e.stopPropagation());
    const home = dd.querySelector("[data-plan-home]");
    if (home) home.addEventListener("click", () => { dd.classList.remove("is-open"); openPlanInvite(); });
  });
  if (all.length) document.addEventListener("click", () => all.forEach(d => d.classList.remove("is-open")));
}

/* ---------- инициализация ---------- */
const PUBLIC_PAGES = ["login", "start", "survey"]; // доступны без авторизации

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;

  // уже вошли и открыли логин → сразу в план
  if (page === "login" && Auth.isAuthed()) { location.href = "plan-result.html"; return; }

  // защищённые страницы требуют входа
  if (!PUBLIC_PAGES.includes(page) && !Auth.isAuthed()) { location.href = "login.html"; return; }

  // лендинг — без общей шапки и попапов
  if (page === "start") return;

  renderTopbar();
  if (page !== "login") {
    renderFab();
    injectPlanInvite();
    initPlanDropdowns();
  }
});

window.Auth = Auth;
window.FU_ICONS = I;
window.openPlanInvite = openPlanInvite;
