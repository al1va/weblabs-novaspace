// Перемикач світлої/темної теми.
// Початкову тему ставить inline-скрипт у <head> ще до завантаження CSS (без миготіння),
// цей файл лише синхронізує кнопку, зберігає вибір і стежить за системною темою.
(() => {
  'use strict';

  const STORAGE_KEY = 'theme'; // 'dark' | 'light'; відсутній ключ — тема як у системі
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const buttons = document.querySelectorAll('[data-theme-toggle]');

  // localStorage може бути недоступний (приватний режим, заборона cookies) — тоді працюємо без збереження.
  function readStored() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function store(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (error) {
      // Вибір діятиме лише до перезавантаження сторінки.
    }
  }

  // Застосовує тему й оновлює стан кнопок (aria-pressed="true" — темна тема увімкнена).
  function apply(isDark) {
    root.classList.toggle('dark', isDark);
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(isDark)));
  }

  // Синхронізуємо кнопку з темою, яку вже поставив inline-скрипт.
  apply(root.classList.contains('dark'));

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const isDark = !root.classList.contains('dark');
      apply(isDark);
      store(isDark ? 'dark' : 'light');
    });
  });

  // Поки користувач не обрав тему вручну, вона змінюється разом із системною.
  media.addEventListener('change', (event) => {
    if (!readStored()) {
      apply(event.matches);
    }
  });
})();
