// Виведення проєктів і статей із data.json.
// Дані завантажуються через fetch (async/await), а картки будуються через createElement і textContent —
// без innerHTML, тож текст із JSON ніколи не інтерпретується як розмітка.
//
// Контейнер на сторінці: <ul data-content="projects|articles" data-view="card|full">.
//   card — короткі картки на головній (заголовок h3, посилання на окрему сторінку);
//   full — повний опис на projects.html / blog.html (заголовок h2, id для якорів).
(() => {
  'use strict';

  const DATA_URL = 'data.json';
  const CARD_SHADOW = 'shadow-[0_1rem_2.5rem_rgb(27_31_31_/_10%)]';

  const MESSAGES = {
    projects: {
      loading: 'Завантажуємо проєкти…',
      error: 'Не вдалося завантажити проєкти.'
    },
    articles: {
      loading: 'Завантажуємо статті…',
      error: 'Не вдалося завантажити статті.'
    }
  };

  const lists = Array.from(document.querySelectorAll('[data-content]'));

  // На сторінках без списків (services.html, privacy.html тощо) скрипт тихо завершується.
  if (lists.length === 0) {
    return;
  }

  // ---------- Допоміжні функції ----------

  // Створює елемент із класами та (необов'язково) текстом.
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // "2026-01-15" → "15.01.2026".
  function formatDate(iso) {
    const [year, month, day] = String(iso).split('-');
    return `${day}.${month}.${year}`;
  }

  function createImage(image, className, lazy) {
    const img = el('img', className);
    img.src = image.src;
    img.width = image.width;
    img.height = image.height;
    img.alt = image.alt;
    img.decoding = 'async';
    if (lazy) img.loading = 'lazy';
    return img;
  }

  function createTime(iso) {
    const p = el('p', 'font-mono text-sm text-secondary-dark dark:text-secondary-light');
    const time = el('time', '', formatDate(iso));
    time.dateTime = iso;
    p.append(time);
    return p;
  }

  // ---------- Проєкти ----------

  // Коротка картка для головної сторінки.
  function renderProjectCard(project) {
    const li = el('li');
    const article = el('article', `h-full rounded-md bg-white p-6 ${CARD_SHADOW} transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-night-card`);
    const figure = el('figure', 'flex h-full flex-col');
    const caption = el('figcaption', 'flex flex-1 flex-col items-start gap-3');
    const link = el('a', 'mt-auto font-bold text-primary-dark underline underline-offset-4 hover:text-dark dark:text-primary-light dark:hover:text-white', 'Переглянути проєкт');
    link.href = `projects.html#${project.id}`;

    caption.append(
      el('p', 'font-mono text-xs uppercase tracking-widest text-primary-dark dark:text-primary-light', project.category),
      el('h3', 'font-heading text-2xl font-bold', project.title),
      link
    );
    figure.append(
      createImage(project.image, 'mb-6 -mx-6 -mt-6 h-56 w-[calc(100%+3rem)] max-w-none object-cover', true),
      caption
    );
    article.append(figure);
    li.append(article);
    return li;
  }

  // Повний опис для projects.html; id статті — ціль якоря (projects.html#project-hillside).
  function renderProjectFull(project, index) {
    const li = el('li');
    const article = el('article', `grid scroll-mt-8 items-center gap-8 rounded-md bg-white p-6 ${CARD_SHADOW} md:p-10 lg:grid-cols-2 lg:gap-12 dark:bg-night-card`);
    article.id = project.id;
    article.setAttribute('aria-labelledby', `${project.id}-title`);

    const body = el('div', 'flex flex-col items-start gap-4');
    const title = el('h2', 'font-heading text-3xl font-bold md:text-4xl', project.title);
    title.id = `${project.id}-title`;

    body.append(el('p', 'font-mono text-xs uppercase tracking-widest text-primary-dark dark:text-primary-light', project.category), title);
    project.description.forEach((text) => body.append(el('p', 'text-muted dark:text-gray', text)));

    const facts = el('dl', 'grid w-full grid-cols-3 gap-4 border-t border-gray pt-4');
    project.facts.forEach(({ label, value }) => {
      const item = el('div');
      item.append(el('dt', 'text-sm text-muted dark:text-gray', label), el('dd', 'font-heading text-xl font-bold', value));
      facts.append(item);
    });
    body.append(facts);

    // Перше зображення видно одразу — без lazy, решта завантажуються ліниво.
    article.append(createImage(project.image, 'h-72 w-full rounded-md object-cover lg:h-full', index > 0), body);
    li.append(article);
    return li;
  }

  // ---------- Статті ----------

  function renderArticleCard(item) {
    const li = el('li');
    const article = el('article', `flex h-full flex-col gap-4 rounded-md bg-white p-6 ${CARD_SHADOW} transition duration-300 hover:-translate-y-1 dark:bg-night-card`);
    const heading = el('h3', 'font-heading text-2xl font-bold');
    const link = el('a', 'hover:text-primary-dark dark:hover:text-primary-light', item.title);
    link.href = `blog.html#${item.id}`;
    heading.append(link);

    article.append(createTime(item.date), heading, el('p', 'text-muted dark:text-gray', item.excerpt));
    li.append(article);
    return li;
  }

  function renderArticleFull(item) {
    const li = el('li');
    const article = el('article', `scroll-mt-8 rounded-md bg-white p-6 ${CARD_SHADOW} md:p-10 dark:bg-night-card`);
    article.id = item.id;
    article.setAttribute('aria-labelledby', `${item.id}-title`);

    const title = el('h2', 'mt-3 font-heading text-3xl font-bold', item.title);
    title.id = `${item.id}-title`;

    const body = el('div', 'mt-6 grid gap-4 text-muted dark:text-gray');
    item.body.forEach((block) => {
      if (block.type === 'list') {
        const ul = el('ul', 'grid list-disc gap-2 pl-6');
        block.items.forEach((text) => ul.append(el('li', '', text)));
        body.append(ul);
      } else {
        body.append(el('p', '', block.text));
      }
    });

    article.append(createTime(item.date), title, body);
    li.append(article);
    return li;
  }

  const RENDERERS = {
    projects: { card: renderProjectCard, full: renderProjectFull },
    articles: { card: renderArticleCard, full: renderArticleFull }
  };

  // ---------- Завантаження даних ----------

  async function loadData() {
    const response = await fetch(DATA_URL, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} під час завантаження ${DATA_URL}`);
    }

    const data = await response.json();
    if (!Array.isArray(data.projects) || !Array.isArray(data.articles)) {
      throw new Error(`${DATA_URL}: очікуються масиви "projects" і "articles"`);
    }
    return data;
  }

  // ---------- Стани списку ----------

  // Для кожного списку — область статусу перед ним. role="status" оголошує зміни скринрідерам.
  const entries = lists.map((list) => {
    const status = el('div', 'mb-6');
    status.setAttribute('role', 'status');
    list.before(status);
    return { list, status, type: list.dataset.content, view: list.dataset.view || 'card' };
  });

  function showLoading({ list, status, type }) {
    list.setAttribute('aria-busy', 'true');
    // Текст лише для скринрідерів: місце під картки вже зарезервоване в css/style.css,
    // а видимий рядок, що з'являється й зникає, зсував би сторінку.
    status.replaceChildren(el('p', 'sr-only', MESSAGES[type].loading));
  }

  function showError({ list, status, type }) {
    list.setAttribute('aria-busy', 'false');
    list.replaceChildren();

    const box = el('div', 'flex flex-col items-start gap-4 rounded-md border-l-4 border-secondary-dark bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:bg-night-card');
    const retry = el('button', 'rounded-full bg-primary-dark px-5 py-3 font-bold text-white transition-colors hover:bg-dark focus:outline-none focus:ring-4 focus:ring-accent', 'Спробувати ще раз');
    retry.type = 'button';
    retry.addEventListener('click', () => run(true));

    box.append(el('p', 'text-dark dark:text-light', `${MESSAGES[type].error} Перевірте з'єднання та спробуйте ще раз.`), retry);
    status.replaceChildren(box);
  }

  function showData({ list, status, type, view }, data) {
    const render = RENDERERS[type] && RENDERERS[type][view];
    if (!render) {
      console.warn(`content.js: невідомий тип "${type}" або вигляд "${view}".`);
      return;
    }
    list.replaceChildren(...data[type].map(render));
    list.setAttribute('aria-busy', 'false');
    status.replaceChildren();
  }

  // ---------- Якорі ----------

  // Браузер шукає ціль якоря одразу після завантаження HTML, коли карток ще немає,
  // або ціль зсувається, коли над нею з'являються картки. Тому прокручуємо ще раз після рендеру.
  function scrollToHash() {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView();
    }
  }

  // ---------- Запуск ----------

  async function run(isRetry = false) {
    entries.forEach(showLoading);

    try {
      const data = await loadData();
      entries.forEach((entry) => showData(entry, data));
      scrollToHash();

      // Після повторної спроби кнопка зникла — переводимо фокус на перше посилання
      // (або на першу статтю, якщо посилань немає), щоб він не загубився.
      if (isRetry) {
        let first = entries[0].list.querySelector('a');
        if (!first) {
          first = entries[0].list.querySelector('article');
          if (first) first.tabIndex = -1;
        }
        if (first) first.focus();
      }
    } catch (error) {
      console.error('content.js:', error);
      entries.forEach(showError);
      if (isRetry) {
        const retry = entries[0].status.querySelector('button');
        if (retry) retry.focus();
      }
    }
  }

  run();
})();
