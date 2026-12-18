# Nova Space

Навчальний проєкт з дисципліни «Технології веб-розробки та дизайну» на тему "Архітектурне бюро «Новий Простір» («Nova Space»)". Сайт-лендинг для бізнесу "Nova Space"

## Посилання

- Netlify: https://lab6-lopashchenko.netlify.app/
- GitHub Pages: https://al1va.github.io/weblabs-novaspace/
- Vercel: https://weblabs-novaspace.vercel.app/

## Технології

- HTML5 (семантична розмітка, ARIA)
- CSS, Tailwind CSS 3 (збірка через CLI, `darkMode: 'class'`)
- JavaScript (vanilla, без фреймворків): `fetch` + `async/await`, `localStorage`
- Бібліотеки з CDN: Typed.js, Swiper, Fancybox
- Git, GitHub, GitHub Actions (перевірки та деплой)
- Vercel (основний деплой та Web Analytics), GitHub Pages, Netlify

## Можливості

- 6 сторінок зі спільними header і footer: головна, проєкти, послуги з калькулятором вартості, блог, політика конфіденційності, умови використання
- Проєкти та статті зберігаються в `data.json` і виводяться через `fetch` зі станами завантаження й помилки
- Калькулятор орієнтовної вартості (`services.html#calculator`)
- Форма зворотного зв'язку з клієнтською валідацією та модальним вікном
- Світла й темна тема: перемикач у header, збереження вибору, врахування системної теми, без миготіння при завантаженні
- Адаптивна верстка (перевірено на ширині 375 px), навігація з клавіатури, видимий фокус

## Структура

- `index.html` - головна сторінка
- `projects.html`, `services.html`, `blog.html` - проєкти, послуги з калькулятором, статті
- `privacy.html`, `terms.html` - правова інформація (навчальні тексти)
- `data.json` - дані проєктів і статей; картки виводить `js/content.js` через `fetch`
- `css/` - CSS стилі (`tailwind.input.css` → зібраний `tailwind.css`, власні стилі в `style.css`)
- `js/` - скрипти:
  - `content.js` - картки проєктів і статей із `data.json`
  - `validation.js` - валідація форми та модальне вікно
  - `widget.js` - калькулятор вартості
  - `theme.js` - перемикач темної теми
  - `main.js` - Typed.js, Swiper, Fancybox (ліниве завантаження)
- `scripts/` - перевірки перед деплоєм (синтаксис JS, внутрішні посилання)
- `.github/workflows/deploy.yml` - перевірки та деплой на Vercel
- `assets/` - використані ресурси

## Локальний запуск

Проєкти та статті завантажуються з `data.json` через `fetch`. Якщо відкрити `index.html` подвійним кліком (адреса `file:///...`), браузер заблокує запит і на місці карток з'явиться повідомлення про помилку. Тому сайт потрібно відкривати через локальний сервер.

1. Клонувати репозиторій: `git clone https://github.com/al1va/weblabs-novaspace.git`
2. Встановити залежності: `npm install`
3. Запустити сервер одним зі способів:
   - `npm run dev` - Vite, сайт відкриється на http://localhost:5173/
   - `npx serve .` - статичний сервер без встановлення залежностей
   - `python -m http.server 8000` - якщо встановлено Python, сайт на http://localhost:8000/
   - VS Code: розширення Live Server → «Open with Live Server»
4. Після змін у класах Tailwind перезібрати стилі: `npm run build:css` (або `npm run watch:css` під час роботи).

## Перевірки перед деплоєм

`npm run check` запускає ті самі перевірки, що й GitHub Actions перед деплоєм на Vercel (потрібен Node 22+):

- `npm run check:html` - валідація HTML (html-validate, налаштування в `.htmlvalidate.json`);
- `npm run check:js` - синтаксис `js/*.js` та inline-скриптів (`scripts/check-js.mjs`);
- `npm run check:links` - внутрішні посилання, якорі, `data.json`, дублікати id (`scripts/check-links.mjs`).

Якщо будь-яка перевірка падає, job `deploy` у `.github/workflows/deploy.yml` не запускається.
