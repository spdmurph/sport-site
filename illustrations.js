/* =========================================================================
   FitnessUp — сгенерированные SVG-иллюстрации упражнений
   Пока нет настоящих картинок: каждая карточка получает пиктограмму
   по ОСНОВНОЙ группе мышц (цвет + поза) и бейдж снаряда.
   Используется только когда exercise.image пустое.
   Заменить на фото просто: заполните поле image в exercises-data.js.
   ========================================================================= */
(function () {
  // цвет акцента и мягкий фон по группе мышц
  const GROUP = {
    "Ноги":  { c: "#6d28d9", bg: "#efe9fb" },
    "Грудь": { c: "#db2777", bg: "#fce7f1" },
    "Руки":  { c: "#2563eb", bg: "#e6effd" },
    "Пресс": { c: "#ea580c", bg: "#fdece1" },
    "Спина": { c: "#059669", bg: "#e3f5ef" },
  };
  const DEFAULT = { c: "#7c3aed", bg: "#efe9fb" };

  // фигурки (толстый «stick figure» с круглыми концами), локальные координаты
  const FIG = {
    "Ноги": `<circle cx="120" cy="58" r="11"/><path d="M120 69 v34 M120 80 l-22 10 M120 80 l22 10 M120 103 l-20 30 M120 103 l20 30 M100 133 l-6 14 M140 133 l6 14"/>`,
    "Грудь": `<circle cx="78" cy="92" r="11"/><path d="M89 96 h70 M159 96 v22 M159 118 q-4 8 -12 8 M120 96 v24 M120 120 q-4 8 -12 8 M89 96 q-4 8 -12 8"/>`,
    "Руки": `<circle cx="120" cy="56" r="11"/><path d="M120 67 v40 M120 78 l-20 -2 l-6 -16 M120 78 l20 -2 l6 -16 M120 107 l-16 30 M120 107 l16 30"/>`,
    "Пресс": `<circle cx="74" cy="96" r="11"/><path d="M85 99 q26 -6 50 -2 M135 97 l24 4 M135 97 l-6 26 M159 101 l-4 24 M129 123 l-10 14 M155 125 l4 16"/>`,
    "Спина": `<circle cx="86" cy="64" r="11"/><path d="M94 71 q24 6 40 22 M134 93 v34 M134 110 l-22 6 M134 110 l22 6 M134 127 l-12 14 M134 127 l12 14"/>`,
  };

  // бейдж снаряда (мини-иконка)
  const EQUIP = {
    "Гантели": `<path d="M5 9 h2 v6 h-2z M19 9 h2 v6 h-2z M7 11 h12 v2 h-12z M3 10 h2 v4 h-2z M21 10 h2 v4 h-2z" fill="currentColor" stroke="none"/>`,
    "Гиря":    `<path d="M9 7a3 3 0 0 1 6 0" fill="none"/><path d="M8 9 q-2 0 -2 4 q0 5 6 5 q6 0 6-5 q0-4-2-4z" fill="currentColor" stroke="none"/>`,
    "Коврик":  `<path d="M4 7 h16 v10 h-16z M7 7 q-1 5 0 10 M4 7 q-2 1 -2 5 q0 4 2 5"/>`,
    "Скакалка":`<path d="M6 5 v3 M18 5 v3 M6 9 q6 12 12 0" fill="none"/><circle cx="6" cy="4" r="1.6" fill="currentColor" stroke="none"/><circle cx="18" cy="4" r="1.6" fill="currentColor" stroke="none"/>`,
    "Без снаряда": `<circle cx="12" cy="7" r="3"/><path d="M7 19 q0-5 5-5 q5 0 5 5"/>`,
  };

  window.exIllustration = function (ex, opts) {
    opts = opts || {};
    const big = opts.big;
    const main = (ex.muscles && ex.muscles[0]) || "";
    const g = GROUP[main] || DEFAULT;
    const fig = FIG[main] || FIG["Пресс"];
    const eq = EQUIP[ex.equipment] || EQUIP["Без снаряда"];

    return `
      <svg viewBox="0 0 240 200" width="100%" ${big ? 'style="max-width:360px"' : ''}
           xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${ex.name}">
        <rect x="0" y="0" width="240" height="200" rx="12" fill="${g.bg}"/>
        <g fill="none" stroke="${g.c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
          ${fig.replace(/<circle([^>]*)\/>/g, '<circle$1 fill="' + g.c + '" stroke="none"/>')}
        </g>
        <g transform="translate(196,156)">
          <circle cx="12" cy="12" r="16" fill="#fff"/>
          <g transform="translate(0,0)" fill="none" stroke="${g.c}" stroke-width="1.6"
             stroke-linecap="round" stroke-linejoin="round">${eq}</g>
        </g>
      </svg>`;
  };
})();

/* =========================================================================
   Загрузка реальных картинок упражнений из папки images/.
   Соглашение об именах: images/<id>.<ext>, где id — из exercises-data.js
   (например images/planka.jpg). Поддерживаются jpg, jpeg, png, webp.
   Положили/заменили файл в папке → картинка обновится на странице.
   Если файла нет — остаётся сгенерированная SVG-иллюстрация.
   ========================================================================= */
window.EX_IMAGE_DIR = "images/";
window.EX_IMAGE_EXTS = ["jpg", "jpeg", "png", "webp"];

window.loadExImage = function (id, onFound) {
  const exts = window.EX_IMAGE_EXTS.slice();
  (function tryNext() {
    if (!exts.length) return;                 // ничего не нашли → оставляем SVG
    const url = window.EX_IMAGE_DIR + id + "." + exts.shift();
    const img = new Image();
    img.onload = () => onFound(url);
    img.onerror = tryNext;
    img.src = url;
  })();
};
