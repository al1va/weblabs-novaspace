// Перевірка синтаксису JavaScript перед деплоєм (запуск: npm run check:js).
// Скрипти сайту — звичайні браузерні (не модулі), тому парсимо їх через vm.Script:
// код лише компілюється, але не виконується. Перевіряються файли js/*.js і inline <script> у *.html.
import { readdirSync, readFileSync } from 'node:fs';
import { Script } from 'node:vm';

let errors = 0;
let checked = 0;

function check(code, filename) {
  checked++;
  try {
    new Script(code, { filename });
  } catch (error) {
    errors++;
    console.error(`✖ ${filename}: ${error.message}`);
    // Перший рядок стеку містить позицію помилки (файл:рядок).
    if (error.stack) console.error('  ' + error.stack.split('\n')[0]);
  }
}

for (const file of readdirSync('js').filter((f) => f.endsWith('.js'))) {
  check(readFileSync(`js/${file}`, 'utf8'), `js/${file}`);
}

// Inline-скрипти без src і без нестандартного type (наприклад, application/ld+json).
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)(?![^>]*\btype="(?!text\/javascript)[^"]*")[^>]*>([\s\S]*?)<\/script>/g;

for (const page of readdirSync('.').filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(page, 'utf8');
  for (const match of html.matchAll(INLINE_SCRIPT)) {
    const line = html.slice(0, match.index).split('\n').length;
    check(match[1], `${page}:${line} (inline)`);
  }
}

if (errors > 0) {
  console.error(`\nСинтаксичні помилки JS: ${errors} з ${checked}.`);
  process.exit(1);
}
console.log(`✔ JS: синтаксис коректний (${checked} фрагментів).`);
