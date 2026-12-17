// Ініціалізація всіх інтерактивних елементів після завантаження DOM.
// Typed.js підключається через CDN у index.html (defer).
// Swiper і Fancybox (JS + CSS) підвантажуються ліниво — лише коли відповідна секція
// наближається до області перегляду. Це прибирає їх із критичного шляху завантаження.
const SWIPER_CSS = 'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css';
const SWIPER_JS = 'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js';
const FANCYBOX_CSS = 'https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.css';
const FANCYBOX_JS = 'https://cdn.jsdelivr.net/npm/@fancyapps/ui@5.0/dist/fancybox/fancybox.umd.js';

// Помилка стилів не блокує ініціалізацію бібліотеки, тому resolve в обох випадках.
function loadCss(href) {
  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = resolve;
    link.onerror = resolve;
    document.head.appendChild(link);
  });
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

// Викликає callback один раз, коли елемент опиняється в межах ~400px від екрана.
// Без підтримки IntersectionObserver — викликає одразу.
function whenNearViewport(el, callback) {
  if (!el) return;
  if (!('IntersectionObserver' in window)) {
    callback();
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      observer.disconnect();
      callback();
    }
  }, { rootMargin: '400px 0px' });
  observer.observe(el);
}

// Коли фокус переходить усередину iframe (відео, карта), сам iframe у цьому документі не отримує :focus,
// тому CSS не може показати індикатор. Підсвічуємо обгортку iframe, поки фокус усередині нього.
function trackIframeFocus() {
  const clear = () => {
    document.querySelectorAll('.iframe-focused').forEach((el) => el.classList.remove('iframe-focused'));
  };

  // blur вікна спрацьовує, коли фокус іде в iframe; activeElement оновлюється в наступному такті.
  window.addEventListener('blur', () => {
    setTimeout(() => {
      clear();
      const active = document.activeElement;
      if (active && active.tagName === 'IFRAME' && active.parentElement) {
        active.parentElement.classList.add('iframe-focused');
      }
    });
  });
  window.addEventListener('focus', clear);
}

trackIframeFocus();

document.addEventListener('DOMContentLoaded', () => {
  // 1) Hero-секція: ефект друку Typed.js — 3 слогани, loop.
  if (window.Typed && document.getElementById('typed-slogans')) {
    new Typed('#typed-slogans', {
      strings: [
        'Створюємо продумані інтер\'єри та архітектуру.',
        'Простори, що відображають характер людей і брендів.',
        'Від ідеї до готового простору — з нами.'
      ],
      typeSpeed: 50,
      backSpeed: 30,
      loop: true
    });
  }

  // 2) Карусель відгуків Swiper v11 — autoplay 3500 мс, pauseOnMouseEnter, breakpoints.
  whenNearViewport(document.getElementById('reviews'), () => {
    Promise.all([loadCss(SWIPER_CSS), loadScript(SWIPER_JS)]).then(initSwiper).catch(() => {});
  });

  function initSwiper() {
    if (!window.Swiper || !document.querySelector('.reviews-swiper')) return;
    new Swiper('.reviews-swiper', {
      loop: true,
      slidesPerView: 1,
      spaceBetween: 24,
      autoplay: {
        delay: 3500,
        pauseOnMouseEnter: true
      },
      pagination: {
        el: '.swiper-pagination',
        clickable: true
      },
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev'
      },
      // Слайди — це <li> у <ul>: зберігаємо семантику списку замість типової role="group".
      a11y: {
        slideRole: 'listitem'
      },
      // Точки переривання: 320 → 1 слайд, 768 → 2, 1024 → 3.
      breakpoints: {
        320: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 }
      }
    });
  }

  // 3) Галерея Fancybox v5 — перехід fade, зум до 3x.
  whenNearViewport(document.getElementById('gallery'), () => {
    Promise.all([loadCss(FANCYBOX_CSS), loadScript(FANCYBOX_JS)]).then(initFancybox).catch(() => {});
  });

  function initFancybox() {
    if (!window.Fancybox) return;
    Fancybox.bind('[data-fancybox="gallery"]', {
      animated: true,
      showClass: 'fancybox-fade',
      hideClass: 'fancybox-fade',
      // Увімкнення зуму з максимальним коефіцієнтом збільшення 3x.
      zoom: true,
      zoomOpacity: true,
      Hash: false,
      Toolbar: {
        display: { left: [], middle: [], right: ['zoomIn', 'zoomOut', 'toggle1to1', 'close'] }
      },
      Images: {
        zoom: true,
        maxScale: 3
      }
    });
  }
});
