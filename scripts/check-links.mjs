// Перевірка внутрішніх посилань перед деплоєм (запуск: npm run check:links).
// Для кожної сторінки *.html перевіряє:
//   - href/src/srcset на локальні файли — файл існує;
//   - якорі (#id і page.html#id) — елемент із таким id є на цільовій сторінці.
// Картки проєктів і статей рендерить js/content.js із data.json, тому їхні id
// беруться з data.json для сторінок, де є список data-view="full".
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const pages = readdirSync('.').filter((f) => f.endsWith('.html'));
const errors = [];

// data.json має бути валідним — інакше картки не з'являться.
let data = { projects: [], articles: [] };
try {
  data = JSON.parse(readFileSync('data.json', 'utf8'));
  if (!Array.isArray(data.projects) || !Array.isArray(data.articles)) {
    errors.push('data.json: очікуються масиви "projects" і "articles"');
  }
} catch (error) {
  errors.push(`data.json: ${error.message}`);
}

// Збираємо id кожної сторінки: статичні з HTML + динамічні з data.json.
const idsByPage = new Map();
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

  for (const type of ['projects', 'articles']) {
    if (new RegExp(`data-content="${type}"[^>]*data-view="full"`).test(html)) {
      (data[type] || []).forEach((item) => {
        ids.add(item.id);
        ids.add(`${item.id}-title`);
      });
    }
  }
  idsByPage.set(page, ids);
}

const isExternal = (url) => /^(https?:|mailto:|tel:|data:|\/\/)/i.test(url);

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const refs = [];

  for (const m of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    refs.push({ attr: m[1], url: m[2], index: m.index });
  }
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) {
    m[1].split(',').forEach((part) => refs.push({ attr: 'srcset', url: part.trim().split(/\s+/)[0], index: m.index }));
  }

  for (const { attr, url, index } of refs) {
    if (!url || isExternal(url)) continue;
    // Маршрути, які створює сам Vercel (наприклад, /_vercel/insights), у репозиторії не лежать.
    if (url.startsWith('/_vercel/')) continue;

    const line = html.slice(0, index).split('\n').length;
    const [pathPart, hash] = url.split('#');
    const target = pathPart.replace(/^\.?\//, '').split('?')[0] || page;

    if (target && !existsSync(target)) {
      errors.push(`${page}:${line} ${attr}="${url}" → файл "${target}" не існує`);
      continue;
    }
    if (hash && target.endsWith('.html')) {
      const ids = idsByPage.get(target);
      if (!ids || !ids.has(decodeURIComponent(hash))) {
        errors.push(`${page}:${line} ${attr}="${url}" → на "${target}" немає id="${hash}"`);
      }
    }
  }

  // Дублікати id ламають якорі й зв'язки aria-*.
  const all = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const duplicates = [...new Set(all.filter((id, i) => all.indexOf(id) !== i))];
  duplicates.forEach((id) => errors.push(`${page}: id="${id}" повторюється`));
}

if (errors.length > 0) {
  errors.forEach((e) => console.error('✖ ' + e));
  console.error(`\nПроблем із посиланнями: ${errors.length}.`);
  process.exit(1);
}
console.log(`✔ Посилання: усі внутрішні посилання та якорі коректні (${pages.length} сторінок).`);
