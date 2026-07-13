/* =========================================================
   INTERACCIÓN PRINCIPAL
   Sobre animado, mariposas, slider de fotos y cuenta regresiva
   ========================================================= */

const BUTTERFLY_SVG = (fill) => `
<svg viewBox="0 0 26 22" xmlns="http://www.w3.org/2000/svg">
  <g class="wing left" fill="${fill}">
    <path d="M13 11 C 6 -2, -6 2, 2 12 C 6 16, 11 14, 13 11 Z"/>
  </g>
  <g class="wing right" fill="${fill}">
    <path d="M13 11 C 20 -2, 32 2, 24 12 C 20 16, 15 14, 13 11 Z"/>
  </g>
  <line x1="13" y1="6" x2="13" y2="17" stroke="${fill}" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
</svg>`;

const BUTTERFLY_COLORS = ["#E8A0BF", "#C56A8F", "#D4AF87", "#F7C6DA"];

/* ---------- Apertura del sobre ---------- */

function initEnvelope() {
  const envelope = document.getElementById("envelope");
  const envelopeScreen = document.getElementById("envelope-screen");
  const invitationScreen = document.getElementById("invitation-screen");
  const burstLayer = document.getElementById("butterflies-layer");

  envelope.addEventListener("click", () => {
    if (envelope.classList.contains("is-open")) return;
    envelope.classList.add("is-open");

    burstButterflies(burstLayer, envelope);

    setTimeout(() => {
      envelopeScreen.classList.add("hidden");
      invitationScreen.classList.remove("hidden");
      startAmbientButterflies();
      initSlider();
      renderCalendar();
      initCountdown();
    }, 1500);
  });

  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      envelope.click();
    }
  });
}

function burstButterflies(layer, envelope) {
  const rect = envelope.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height * 0.35;
  const count = 14;

  for (let i = 0; i < count; i++) {
    const b = document.createElement("div");
    b.className = "butterfly";
    const color = BUTTERFLY_COLORS[i % BUTTERFLY_COLORS.length];
    b.innerHTML = BUTTERFLY_SVG(color);

    const angle = (Math.random() * 140 - 70) * (Math.PI / 180);
    const distance = 260 + Math.random() * 340;
    const dx = Math.sin(angle) * distance;
    const dy = -Math.abs(Math.cos(angle) * distance) - 120;
    const rot = (Math.random() * 60 - 30).toFixed(0) + "deg";
    const delay = (Math.random() * 0.35).toFixed(2) + "s";
    const duration = (1.4 + Math.random() * 0.9).toFixed(2) + "s";

    b.style.left = `${originX - 13}px`;
    b.style.top = `${originY - 11}px`;
    b.style.setProperty("--dx", `${dx}px`);
    b.style.setProperty("--dy", `${dy}px`);
    b.style.setProperty("--rot", rot);
    b.style.animation = `fly-up ${duration} ease-out ${delay} forwards`;

    layer.appendChild(b);
    setTimeout(() => b.remove(), 3200);
  }
}

/* ---------- Mariposas ambientales (flotando en la invitación) ---------- */

function startAmbientButterflies() {
  const layer = document.getElementById("butterflies-ambient");
  const count = 5;

  for (let i = 0; i < count; i++) {
    const b = document.createElement("div");
    b.className = "butterfly-ambient";
    const color = BUTTERFLY_COLORS[i % BUTTERFLY_COLORS.length];
    b.innerHTML = BUTTERFLY_SVG(color);

    const startX = Math.random() * 100;
    const dx = (Math.random() * 40 - 20) + "vw";
    const duration = 12 + Math.random() * 10;
    const delay = Math.random() * -duration;

    b.style.left = `${startX}vw`;
    b.style.setProperty("--dx", dx);
    b.style.animationDuration = `${duration}s`;
    b.style.animationDelay = `${delay}s`;

    layer.appendChild(b);
  }
}

/* ---------- Slider de fotos (hero) ---------- */

function initSlider() {
  const slides = document.querySelectorAll("#photo-slider .slide");
  const dots = document.querySelectorAll(".slider-dots .dot");
  let current = 0;
  let timer = null;

  function goTo(index) {
    slides[current].classList.remove("active");
    dots[current].classList.remove("active");
    current = index;
    slides[current].classList.add("active");
    dots[current].classList.add("active");
  }

  function next() {
    goTo((current + 1) % slides.length);
  }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(next, 4200);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      goTo(i);
      resetTimer();
    });
  });

  resetTimer();
}

const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DIAS_SEMANA = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];

function renderCalendar() {
  const eventDate = new Date(CONFIG.EVENT_DATE_ISO);
  const year = eventDate.getFullYear();
  const month = eventDate.getMonth();
  const eventDay = eventDate.getDate();

  document.getElementById("calendar-month").textContent = MESES[month];
  document.getElementById("calendar-year").textContent = year;
  document.getElementById("calendar-daylabel").textContent = `${DIAS_SEMANA[eventDate.getDay()]} ${eventDay}`;

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const body = document.getElementById("calendar-body");
  body.innerHTML = "";

  let day = 1;
  for (let row = 0; row < 6 && day <= daysInMonth; row++) {
    const tr = document.createElement("tr");
    for (let col = 0; col < 7; col++) {
      const td = document.createElement("td");
      if ((row === 0 && col < firstWeekday) || day > daysInMonth) {
        td.textContent = "";
      } else {
        if (day === eventDay) {
          td.classList.add("is-day");
          td.innerHTML = `<span class="day-heart">${day}</span>`;
        } else {
          td.textContent = day;
        }
        day++;
      }
      tr.appendChild(td);
    }
    body.appendChild(tr);
    if (day > daysInMonth) break;
  }
}

/* ---------- Cuenta regresiva ---------- */

function initCountdown() {
  const target = new Date(CONFIG.EVENT_DATE_ISO).getTime();
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minEl = document.getElementById("cd-min");
  const secEl = document.getElementById("cd-sec");

  function pad(n) {
    return n.toString().padStart(2, "0");
  }

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      daysEl.textContent = hoursEl.textContent = minEl.textContent = secEl.textContent = "00";
      clearInterval(interval);
      return;
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minEl.textContent = pad(mins);
    secEl.textContent = pad(secs);
  }

  tick();
  const interval = setInterval(tick, 1000);
}

document.addEventListener("DOMContentLoaded", initEnvelope);
