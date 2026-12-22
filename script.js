const cosmos = document.getElementById("cosmos");
const modal = document.getElementById("letter-modal");
const letterTitle = document.getElementById("letter-title");
const letterDate = document.getElementById("letter-date");
const letterMessage = document.getElementById("letter-message");
const closeButtons = modal.querySelectorAll("[data-close-modal]");
const entryScreen = document.getElementById("entry-screen");
const entryForm = document.getElementById("entry-form");
const passwordInput = document.getElementById("password");
const entryError = document.getElementById("entry-error");
const mainUniverse = document.getElementById("main-universe");
const spotifyPlayer = document.getElementById("spotify-player");
const constellationSvg = document.getElementById("constellations");
const finalLetterLink = document.getElementById("final-letter-link");

let lastFocusedElement = null;

if (finalLetterLink) {
  const finalLink = finalLetterLink.querySelector("a");
  finalLink.addEventListener("click", (event) => {
    const unlocked = getReadCards().length >= cartas.length;
    if (!unlocked) {
      event.preventDefault();
      finalLetterLink.classList.remove("is-shaking");
      void finalLetterLink.offsetWidth;
      finalLetterLink.classList.add("is-shaking");
      finalLetterLink.querySelector("small").textContent =
        `Primero descubre las ${cartas.length - getReadCards().length} cartas restantes`;
    }
  });
}

function renderCards() {
  cartas.forEach((carta) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cosmic-card";
    button.style.setProperty("--x", `${carta.x}%`);
    button.style.setProperty("--y", `${carta.y}%`);
    button.dataset.title = carta.titulo;
    button.dataset.cardId = carta.id;
    if (getReadCards().includes(String(carta.id))) {
      button.classList.add("is-read");
    }
    button.setAttribute("aria-label", `Abrir carta: ${carta.titulo}`);
    button.addEventListener("click", (event) => openLetter(carta, event.currentTarget));
    cosmos.appendChild(button);
  });
}

function getReadCards() {
  try {
    return JSON.parse(localStorage.getItem("cartasLeidas") || "[]");
  } catch {
    return [];
  }
}

function saveReadCard(cardId) {
  const readCards = getReadCards();
  if (!readCards.includes(String(cardId))) {
    readCards.push(String(cardId));
  }
  localStorage.setItem("cartasLeidas", JSON.stringify(readCards));
  document.querySelector(`[data-card-id="${cardId}"]`)?.classList.add("is-read");
  updateDiscoveryCounter();
  drawConstellations();
}

function updateDiscoveryCounter() {
  const counter = document.getElementById("discovery-counter");
  if (!counter) return;
  const count = getReadCards().length;
  counter.textContent = `${count} / ${cartas.length} estrellas descubiertas`;
  updateReadingGuide();
  updateFinalLetterState();
}

function updateFinalLetterState() {
  if (!finalLetterLink) return;
  const unlocked = getReadCards().length >= cartas.length;
  finalLetterLink.classList.toggle("is-unlocked", unlocked);
  const link = finalLetterLink.querySelector("a");
  link.setAttribute("aria-disabled", String(!unlocked));
  const instruction = finalLetterLink.querySelector("small");
  instruction.textContent = unlocked
    ? "Disponible ahora"
    : "Abrir después de leer todas las cartas";
}

function updateReadingGuide() {
  const guide = document.getElementById("reading-order");
  if (!guide) return;

  const readCards = getReadCards();
  const nextCard = cartas.find((carta) => !readCards.includes(String(carta.id)));
  guide.replaceChildren();

  cartas.forEach((carta) => {
    const item = document.createElement("li");
    item.classList.toggle("is-read", readCards.includes(String(carta.id)));
    item.classList.toggle("is-next", nextCard?.id === carta.id);
    item.title = carta.titulo;

    const number = document.createElement("span");
    number.className = "guide-number";
    number.textContent = String(carta.id);
    number.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.textContent = carta.titulo.length > 22
      ? `${carta.titulo.slice(0, 22)}...`
      : carta.titulo;

    item.append(number, label);
    guide.appendChild(item);
  });
}

function openLetter(carta, cardButton) {
  lastFocusedElement = document.activeElement;
  const rect = cardButton.getBoundingClientRect();
  createRipple(rect.left + rect.width / 2, rect.top + rect.height / 2);
  createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2);

  window.setTimeout(() => {
    letterTitle.textContent = carta.titulo;
    letterDate.textContent = carta.fecha;
    letterDate.setAttribute("datetime", carta.fecha);
    letterMessage.textContent = carta.mensaje;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("letter-open");
    document.body.style.overflow = "";
    saveReadCard(carta.id);
    modal.querySelector(".close-button").focus();
  }, 120);
}

function closeLetter() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("letter-open");
  document.body.style.overflow = "";
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

closeButtons.forEach((button) => {
  button.addEventListener("click", closeLetter);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("is-open")) {
    closeLetter();
  }
});

renderCards();
updateDiscoveryCounter();

function drawConstellations() {
  constellationSvg.replaceChildren();
  const rect = cosmos.getBoundingClientRect();
  constellationSvg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);

  const cardButtons = [...cosmos.querySelectorAll(".cosmic-card")];
  const connections = [[0, 1], [1, 2], [2, 5], [5, 4], [4, 3], [3, 0], [1, 4], [3, 5]];
  const readCards = getReadCards();

  connections.forEach(([startIndex, endIndex]) => {
    const startCard = cardButtons[startIndex];
    const endCard = cardButtons[endIndex];
    if (!startCard || !endCard) return;

    const cartaStart = cartas[startIndex];
    const cartaEnd = cartas[endIndex];
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", cartaStart.x / 100 * rect.width);
    line.setAttribute("y1", cartaStart.y / 100 * rect.height);
    line.setAttribute("x2", cartaEnd.x / 100 * rect.width);
    line.setAttribute("y2", cartaEnd.y / 100 * rect.height);
    if (readCards.includes(String(cartaStart.id)) || readCards.includes(String(cartaEnd.id))) {
      line.classList.add("is-read");
    }
    line.dataset.start = startIndex;
    line.dataset.end = endIndex;
    constellationSvg.appendChild(line);
  });
}

drawConstellations();

entryForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (passwordInput.value === "1505") {
    entryError.textContent = "";
    entryScreen.classList.add("is-hidden");
    mainUniverse.classList.add("is-visible");
    mainUniverse.setAttribute("aria-hidden", "false");
    spotifyPlayer.classList.add("is-visible");
    sessionStorage.setItem("universoDesbloqueado", "true");
  } else {
    entryError.textContent = "Esa no es nuestra fecha. Inténtalo otra vez.";
    const entryCard = entryScreen.querySelector(".entry-card");
    entryCard.classList.remove("shake");
    void entryCard.offsetWidth;
    entryCard.classList.add("shake");
    passwordInput.select();
  }
});

if (sessionStorage.getItem("universoDesbloqueado") === "true") {
  entryScreen.classList.add("is-hidden");
  mainUniverse.classList.add("is-visible");
  mainUniverse.setAttribute("aria-hidden", "false");
  spotifyPlayer.classList.add("is-visible");
}

const canvas = document.getElementById("starfield");
const context = canvas.getContext("2d");
let stars = [];
let meteors = [];
let particles = [];
let ripples = [];
let trail = [];
let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2, px: 0, py: 0, lastTrail: 0 };

function createStars() {
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = window.innerWidth * pixelRatio;
  canvas.height = window.innerHeight * pixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const starCount = Math.min(240, Math.max(120, Math.floor(window.innerWidth * window.innerHeight / 6500)));
  stars = Array.from({ length: starCount }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.25 + 0.25,
    alpha: Math.random() * 0.55 + 0.25,
    speed: Math.random() * 0.012 + 0.004,
    phase: Math.random() * Math.PI * 2,
    depth: 0.35 + Math.random() * 0.65
  }));
}

function createParticles(x, y) {
  if (particles.length > 70) particles.splice(0, particles.length - 70);
  for (let i = 0; i < 28; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.2 + Math.random() * 4.2;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.018 + Math.random() * 0.012,
      radius: 0.8 + Math.random() * 1.8,
      gold: Math.random() > 0.55
    });
  }
}

function createReturnParticles(x, y, target) {
  for (let i = 0; i < 16; i += 1) {
    particles.push({
      x,
      y,
      targetX: target.left + target.width / 2,
      targetY: target.top + target.height / 2,
      life: 1,
      decay: 0.025,
      radius: 1 + Math.random() * 1.4,
      returning: true
    });
  }
}

function createRipple(x, y) {
  ripples.push({ x, y, radius: 8, life: 1 });
}

function spawnMeteor() {
  if (document.hidden || meteors.length >= 3) return;
  meteors.push({
    x: Math.random() * window.innerWidth * 0.75,
    y: -30 - Math.random() * 180,
    vx: 5.5 + Math.random() * 3.5,
    vy: 3.2 + Math.random() * 2.2,
    life: 1
  });
}

let ambientTime = 0;

function drawStars(time = ambientTime) {
  ambientTime += 16;
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const parallaxX = pointer.px * 10;
  const parallaxY = pointer.py * 10;
  const musicPulse = document.body.classList.contains("music-reactive")
    ? 0.12 * Math.sin(time * 0.004)
    : 0;

  stars.forEach((star) => {
    const shimmer = 0.55 + Math.sin(time * star.speed + star.phase) * 0.45 + musicPulse;
    const x = star.x + parallaxX * star.depth;
    const y = star.y + parallaxY * star.depth;
    context.beginPath();
    context.arc(x, y, star.radius, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 248, 252, ${Math.max(0.16, star.alpha * shimmer)})`;
    context.fill();
  });

  for (let i = trail.length - 1; i >= 0; i -= 1) {
    const point = trail[i];
    point.life -= 0.028;
    if (point.life <= 0) {
      trail.splice(i, 1);
      continue;
    }
    context.beginPath();
    context.arc(point.x, point.y, 1.1 * point.life, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 224, 240, ${point.life * 0.68})`;
    context.fill();
  }

  meteors.forEach((meteor) => {
    meteor.x += meteor.vx;
    meteor.y += meteor.vy;
    meteor.life -= 0.006;
    context.beginPath();
    context.moveTo(meteor.x, meteor.y);
    context.lineTo(meteor.x - meteor.vx * 11, meteor.y - meteor.vy * 11);
    context.strokeStyle = `rgba(255, 239, 248, ${Math.max(0, meteor.life * 0.82)})`;
    context.lineWidth = 1.2;
    context.stroke();
  });
  meteors = meteors.filter((meteor) => meteor.life > 0 && meteor.y < window.innerHeight + 120);

  particles.forEach((particle) => {
    if (particle.returning) {
      particle.vx = (particle.targetX - particle.x) * 0.045;
      particle.vy = (particle.targetY - particle.y) * 0.045;
    }
    particle.x += particle.vx || 0;
    particle.y += particle.vy || 0;
    particle.life -= particle.decay;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius * particle.life, 0, Math.PI * 2);
    context.fillStyle = particle.gold
      ? `rgba(255, 211, 139, ${particle.life})`
      : `rgba(255, 238, 247, ${particle.life})`;
    context.fill();
  });
  particles = particles.filter((particle) => particle.life > 0);

  ripples.forEach((ripple) => {
    ripple.radius += 3.2;
    ripple.life -= 0.032;
    context.beginPath();
    context.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
    context.strokeStyle = `rgba(255, 225, 239, ${Math.max(0, ripple.life * 0.72)})`;
    context.lineWidth = 1;
    context.stroke();
  });
  ripples = ripples.filter((ripple) => ripple.life > 0);

}

function updateCardMagnetism() {
  const cardButtons = [...cosmos.querySelectorAll(".cosmic-card")];
  const constellationLines = [...constellationSvg.querySelectorAll("line")];
  let nearCardIndex = null;

  cardButtons.forEach((card, index) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = pointer.x - cx;
    const dy = pointer.y - cy;
    const distance = Math.hypot(dx, dy);
    if (distance < 115) {
      const force = (115 - distance) / 115;
      card.style.setProperty("--mx", `${dx * force * 0.075}px`);
      card.style.setProperty("--my", `${dy * force * 0.075}px`);
      card.classList.add("is-near");
      nearCardIndex = index;
    } else {
      card.style.setProperty("--mx", "0px");
      card.style.setProperty("--my", "0px");
      card.classList.remove("is-near");
    }
  });

  constellationLines.forEach((line) => {
    const start = Number(line.dataset.start);
    const end = Number(line.dataset.end);
    line.classList.toggle("is-near", nearCardIndex === start || nearCardIndex === end);
  });

  const nebulaOne = document.querySelector(".nebula-one");
  const nebulaTwo = document.querySelector(".nebula-two");
  if (nebulaOne) nebulaOne.style.marginLeft = `${pointer.px * -18}px`;
  if (nebulaTwo) nebulaTwo.style.marginRight = `${pointer.px * -12}px`;
}

window.addEventListener("pointermove", (event) => {
  pointer.px = (event.clientX / window.innerWidth - 0.5) * 2;
  pointer.py = (event.clientY / window.innerHeight - 0.5) * 2;
  pointer.x = event.clientX;
  pointer.y = event.clientY;

  if (event.timeStamp - pointer.lastTrail > 28) {
    trail.push({ x: event.clientX, y: event.clientY, life: 1 });
    if (trail.length > 24) trail.shift();
    pointer.lastTrail = event.timeStamp;
  }
  updateCardMagnetism();
});

window.addEventListener("deviceorientation", (event) => {
  if (event.gamma == null || event.beta == null) return;
  pointer.px = Math.max(-1, Math.min(1, event.gamma / 20));
  pointer.py = Math.max(-1, Math.min(1, (event.beta - 45) / 30));
});

spotifyPlayer.addEventListener("pointerenter", () => document.body.classList.add("music-reactive"));
spotifyPlayer.addEventListener("pointerleave", () => document.body.classList.remove("music-reactive"));
spotifyPlayer.addEventListener("pointerdown", () => document.body.classList.add("music-reactive"));
window.addEventListener("pointerup", () => {
  window.setTimeout(() => {
    if (!spotifyPlayer.matches(":hover")) document.body.classList.remove("music-reactive");
  }, 900);
});

const letterCard = document.querySelector(".letter-card");
letterCard.addEventListener("pointermove", (event) => {
  if (!modal.classList.contains("is-open")) return;
  const rect = letterCard.getBoundingClientRect();
  const rotateY = ((event.clientX - rect.left) / rect.width - 0.5) * 5;
  const rotateX = ((event.clientY - rect.top) / rect.height - 0.5) * -5;
  letterCard.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
});
letterCard.addEventListener("pointerleave", () => {
  letterCard.style.transform = "";
});

closeLetter = ((originalClose) => function closeWithParticles() {
  if (modal.classList.contains("is-open") && lastFocusedElement) {
    const rect = lastFocusedElement.getBoundingClientRect();
    const modalRect = letterCard.getBoundingClientRect();
    createReturnParticles(modalRect.left + modalRect.width / 2, modalRect.top + modalRect.height / 2, rect);
  }
  originalClose();
})(closeLetter);

createStars();
drawStars();
window.setInterval(drawStars, 32);
window.setInterval(spawnMeteor, 5200);

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    createStars();
    drawConstellations();
  }, 120);
});
