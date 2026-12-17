(() => {
  'use strict';

  // ---------- Константи бізнес-логики ----------
  const MIN_AREA = 10;
  const MAX_AREA = 1000;
  const DEFAULT_RATE = 400; // безпечне значення за замовчуванням: квартира

  const RATES = {
    apartment: 400,      // квартира
    house: 500,          // приватний будинок
    commercial: 600      // комерційний об'єкт (бізнес)
  };

  const VIZ_PRICE = 5000;       // 3D-візуалізація (фіксовано)
  const SUPERVISION_PRICE = 8000; // авторський нагляд (фіксовано)

  const ERROR_TEXT = 'Введіть площу від 10 до 1000 м²';

  // ---------- DOM-елементи ----------
  const areaRange = document.getElementById('area');        // слайдер
  const areaNumber = document.getElementById('area-number'); // числове поле
  const typeSelect = document.getElementById('project-type');
  const vizInput = document.getElementById('viz-opt');
  const supervisionInput = document.getElementById('supervision-opt');
  const totalOutput = document.getElementById('total-price');
  const areaError = document.getElementById('error-area');

  // Перед роботою перевіряємо, що всі елементи існують.
  // Якщо чогось немає — виводимо попередження і не «падаємо».
  const elements = {
    'input#area': areaRange,
    'input#area-number': areaNumber,
    'select#project-type': typeSelect,
    'checkbox#viz-opt': vizInput,
    'checkbox#supervision-opt': supervisionInput,
    'output#total-price': totalOutput,
    'span#error-area': areaError
  };

  const missing = Object.keys(elements).filter((name) => !elements[name]);

  // Калькулятора на сторінці немає взагалі (наприклад, blog.html) — тихо завершуємо роботу.
  if (missing.length === Object.keys(elements).length) {
    return;
  }

  if (missing.length > 0) {
    console.warn(
      'Калькулятор вартості: не знайдено елементи DOM — ' +
      missing.join(', ') +
      '. Скрипт не запускається.'
    );
    return;
  }

  // ---------- Допоміжні функції ----------

  // Форматування суми за uk-UA без копійок: 73 000 грн.
  function formatPrice(value) {
    return value.toLocaleString('uk-UA', {
      maximumFractionDigits: 0,
      useGrouping: true
    }) + ' грн';
  }

  function showAreaError() {
    areaNumber.classList.add('border-red-500');
    areaNumber.setAttribute('aria-invalid', 'true');

    areaError.textContent = ERROR_TEXT;
    areaError.classList.remove('hidden');

    // У блоці результату замість суми — символ «—».
    totalOutput.textContent = '—';
  }

  function clearAreaError() {
    areaNumber.classList.remove('border-red-500');
    areaNumber.setAttribute('aria-invalid', 'false');

    areaError.textContent = '';
    areaError.classList.add('hidden');
  }

  // Тариф за м². Якщо значення select некоректне — безпечне за замовчуванням.
  function getRate() {
    return Object.prototype.hasOwnProperty.call(RATES, typeSelect.value)
      ? RATES[typeSelect.value]
      : DEFAULT_RATE;
  }

  // ---------- Розрахунок ----------
  // Джерело істини для валідації — числове поле.
  // Слайдер завжди містить останнє валідне значення.

  function calculate() {
    const raw = String(areaNumber.value || '').trim();

    // Порожнє поле.
    if (raw === '') {
      showAreaError();
      return;
    }

    // Явне перетворення на число та перевірка Number.isNaN / isFinite.
    const num = Number(raw);
    if (Number.isNaN(num) || !Number.isFinite(num)) {
      showAreaError();
      return;
    }

    // Дробові числа округляємо до цілого (обраний варіант захисту).
    const area = Math.round(num);

    // Перевірка діапазону 10–1000 (криє 0 та від'ємні числа).
    if (area < MIN_AREA || area > MAX_AREA) {
      showAreaError();
      return;
    }

    clearAreaError();

    // Синхронізація: числове поле → слайдер.
    areaRange.value = String(area);
    areaRange.setAttribute('aria-valuenow', String(area));

    const total =
      area * getRate() +
      (vizInput.checked ? VIZ_PRICE : 0) +
      (supervisionInput.checked ? SUPERVISION_PRICE : 0);

    // Вивід лише через textContent, ніколи NaN / undefined / технічні помилки.
    totalOutput.textContent = formatPrice(total);
  }

  // ---------- Ініціалізація ----------

  // Слайдер → числове поле → розрахунок.
  areaRange.addEventListener('input', () => {
    areaNumber.value = areaRange.value;
    calculate();
  });

  // Числове поле → слайдер (усередині calculate) → розрахунок.
  // Поки користувач друкує, текст поля не переписуємо, щоб не зсувати каретку.
  areaNumber.addEventListener('input', calculate);

  // Після втрати фокуса нормалізуємо текст поля (наприклад, 50.6 → 51).
  areaNumber.addEventListener('blur', () => {
    if (areaNumber.getAttribute('aria-invalid') === 'false') {
      areaNumber.value = areaRange.value;
    }
  });

  typeSelect.addEventListener('change', calculate);
  vizInput.addEventListener('change', calculate);
  supervisionInput.addEventListener('change', calculate);

  // Початковий розрахунок.
  calculate();

  // Кнопки «Розрахувати» немає — форма не відправляється.
  const form = areaRange.closest('form');
  if (form) {
    form.addEventListener('submit', (event) => event.preventDefault());
  }
})();
