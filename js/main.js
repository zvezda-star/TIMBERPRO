// main.js — все скрипты для сайта TIMBERPRO
// написал Алексей, 2025

// Открытие и закрытие мобильного меню
function openNav(s) {
  const v = document.getElementById("nav-view");
  v.classList.toggle("active", s);
  document.body.style.overflow = s ? "hidden" : "";
}

// Объект для хранения данных слайдеров
const sliderMap = {};

// Инициализация слайдеров
function initSliders() {
  document.querySelectorAll(".media-holder").forEach((m) => {
    const id = m.id;
    const track = m.querySelector(".slider-track");
    const count = track.children.length;
    const dots = m.querySelector(".dots-group");

    // Создаём точки-индикаторы
    for (let i = 0; i < count; i++) {
      const d = document.createElement("div");
      d.className = i === 0 ? "dot-node active" : "dot-node";
      dots.appendChild(d);
    }

    // Сохраняем состояние
    sliderMap[id] = { cur: 0, max: count };
    // Автопрокрутка каждые 4 секунды
    setInterval(() => moveSlide(id, 1), 4000);
  });
}

// Переключение слайда
function moveSlide(id, d) {
  const data = sliderMap[id];
  const box = document.getElementById(id);
  if (!box) return;
  const track = box.querySelector(".slider-track");
  const dots = box.querySelectorAll(".dot-node");
  if (!track || !dots.length) return;

  data.cur = (data.cur + d + data.max) % data.max;
  track.style.transform = `translateX(-${data.cur * 100}%)`;
  dots.forEach((dot, idx) => dot.classList.toggle("active", idx === data.cur));
}

// Анимация появления блоков при скролле
function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("active");
      });
    },
    { threshold: 0.15 },
  );

  document.querySelectorAll(".reveal-row").forEach((r) => observer.observe(r));
}

// Хедер: изменение при скролле
function initHeaderScroll() {
  window.addEventListener("scroll", () => {
    const h = document.getElementById("main-header");
    if (window.scrollY > 80) h.classList.add("scrolled");
    else h.classList.remove("scrolled");
  });
}

// Калькулятор стоимости
function initCalculator() {
  const typeSelect = document.getElementById("buildingType");
  const areaInput = document.getElementById("areaInput");
  const materialSelect = document.getElementById("materialQuality");
  const priceSpan = document.getElementById("totalPrice");
  const recalcBtn = document.getElementById("recalcBtn");

  if (!typeSelect || !areaInput || !materialSelect || !priceSpan) return;

  // Цены за квадратный метр
  const priceMatrix = {
    house: { standard: 26000, comfort: 32000, premium: 42000 },
    banya: { standard: 24000, comfort: 30000, premium: 38000 },
    besedka: { standard: 15000, comfort: 20000, premium: 27000 },
    dom: { standard: 28000, comfort: 35000, premium: 45000 },
  };

  // Форматирование цены с пробелами
  function formatPrice(amount) {
    if (!amount || amount < 0) return "0";
    return Math.round(amount)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  // Обновление цены
  function updatePrice() {
    const building = typeSelect.value;
    const quality = materialSelect.value;
    let area =
      areaInput.value.trim() === "" ? NaN : parseFloat(areaInput.value);

    if (isNaN(area) || area <= 0) {
      priceSpan.innerText = "0";
      return;
    }

    if (area > 1000) area = 1000;
    if (area < 1) area = 1;

    const pricePerM2 = priceMatrix[building]?.[quality] ?? 26000;
    const total = area * pricePerM2;
    priceSpan.innerText = formatPrice(total);
  }

  // События
  typeSelect.addEventListener("change", updatePrice);
  materialSelect.addEventListener("change", updatePrice);
  areaInput.addEventListener("input", updatePrice);
  recalcBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    updatePrice();
  });

  // Корректировка ввода
  areaInput.addEventListener("blur", function () {
    let val = this.value.trim();
    if (val === "") {
      updatePrice();
      return;
    }
    let num = parseFloat(val);
    if (isNaN(num)) {
      this.value = "";
      updatePrice();
      return;
    }
    if (num > 1000) this.value = 1000;
    else if (num < 1) this.value = 1;
    else this.value = Math.round(num);
    updatePrice();
  });

  areaInput.value = "";
  updatePrice();
}

// Анимированный счётчик
function initCounters() {
  const counters = document.querySelectorAll(".counter-item .number");
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute("data-target"));
          if (!target) return;
          const duration = 2000;
          const startTime = performance.now();

          function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);
            el.textContent = current + "+";
            if (progress < 1) requestAnimationFrame(updateCounter);
            else el.textContent = target + "+";
          }
          requestAnimationFrame(updateCounter);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.3 },
  );

  counters.forEach((el) => observer.observe(el));
}

// Копирайт с текущим годом
function setCopyright() {
  const el = document.getElementById("copyrightYear");
  if (el) {
    el.innerHTML = `© ${new Date().getFullYear()} Все права защищены / TIMBER PRO`;
  }
}

// Запуск всего при загрузке
document.addEventListener("DOMContentLoaded", function () {
  initSliders();
  initScrollReveal();
  initHeaderScroll();
  initCalculator();
  initCounters();
  setCopyright();
});

// Функции глобальными для использования в HTML
window.openNav = openNav;
window.moveSlide = moveSlide;
