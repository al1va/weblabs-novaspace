# Nova Space

Навчальний проєкт з дисципліни «Технології веб-розробки та дизайну» на тему "Архітектурне бюро «Новий Простір» («Nova Space»)". Сайт-лендинг для бізнесу "Nova Space"

## Посилання

- Netlify: https://lab6-lopashchenko.netlify.app/
- GitHub Pages: https://al1va.github.io/weblabs-novaspace/
- Vercel: https://weblabs-novaspace.vercel.app/

## Технології

- HTML5
- CSS, Tailwind CSS
- Git, Github
- GitHub Pages, Netlify (деплой)

## Структура

- `index.html` - головна сторінка
- `projects.html`, `services.html`, `blog.html` - проєкти, послуги з калькулятором, статті
- `privacy.html`, `terms.html` - правова інформація (навчальні тексти)
- `data.json` - дані проєктів і статей; картки виводить `js/content.js` через `fetch`
- `css/` - CSS стилі
- `js/` - скрипти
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
