
const canvas = document.getElementById("flow-canvas");
const ctx = canvas.getContext("2d");

let width, height, dpr;
let mouse = { x: -1000, y: -1000 };
let scrollPosition = 0;
let animationFrame;

function resizeCanvas() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

window.addEventListener("mousemove", (event) => {
  mouse.x = event.clientX;
  mouse.y = event.clientY;
});

window.addEventListener("scroll", () => {
  scrollPosition = window.scrollY;
});

const lines = [];
const lineCount = 19;

for (let i = 0; i < lineCount; i++) {
  lines.push({
    offset: i * 0.34,
    speed: 0.00035 + Math.random() * 0.00025,
    amplitude: 45 + Math.random() * 85,
    frequency: 0.002 + Math.random() * 0.002,
    phase: Math.random() * Math.PI * 2
  });
}

const particles = Array.from({ length: 65 }, () => ({
  x: Math.random() * 1600,
  y: Math.random() * 1000,
  speed: 0.25 + Math.random() * 0.8,
  size: 0.5 + Math.random() * 1.5,
  phase: Math.random() * Math.PI * 2
}));

function drawFlow(time) {
  ctx.clearRect(0, 0, width, height);

  const scrollShift = scrollPosition * 0.12;
  const centerX = width * 0.53;
  const centerY = height * 0.5;

  lines.forEach((line, index) => {
    ctx.beginPath();

    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const progress = i / steps;
      const x = progress * width;

      const wave =
        Math.sin(progress * 5 + time * line.speed * 1000 + line.phase) *
        line.amplitude;

      const secondaryWave =
        Math.cos(progress * 8 - time * line.speed * 600 + line.offset) *
        25;

      let y =
        centerY +
        wave +
        secondaryWave +
        (index - lineCount / 2) * 13 +
        Math.sin(progress * 3 + line.offset) * 35;

      y += Math.sin(scrollShift * 0.01 + progress * 4) * 22;

      const dx = x - mouse.x;
      const dy = y - mouse.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 190) {
        const force = (190 - distance) / 190;
        y += (dy / (distance || 1)) * force * 35;
      }

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    const alpha = 0.12 + (index % 5) * 0.035;
    ctx.strokeStyle = `rgba(200, 255, 66, ${alpha})`;
    ctx.lineWidth = index % 5 === 0 ? 1.5 : 0.7;
    ctx.stroke();
  });

  // Moving particles
  particles.forEach((particle) => {
    particle.x += particle.speed;
    particle.y += Math.sin(time * 0.001 + particle.phase) * 0.25;

    if (particle.x > width + 10) {
      particle.x = -10;
      particle.y = Math.random() * height;
    }

    const dx = particle.x - mouse.x;
    const dy = particle.y - mouse.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    let alpha = 0.25 + Math.sin(time * 0.002 + particle.phase) * 0.2;
    if (distance < 150) alpha += 0.4;

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(225, 255, 175, ${Math.min(alpha, 0.9)})`;
    ctx.fill();
  });

  // Soft central glow
  const glow = ctx.createRadialGradient(
    centerX, centerY, 0,
    centerX, centerY, Math.max(width, height) * 0.45
  );
  glow.addColorStop(0, "rgba(200,255,66,0.025)");
  glow.addColorStop(1, "rgba(200,255,66,0)");

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  animationFrame = requestAnimationFrame(drawFlow);
}

requestAnimationFrame(drawFlow);

// Cursor glow
const cursorGlow = document.querySelector(".cursor-glow");

window.addEventListener("mousemove", (event) => {
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
});

// Time-based interaction
const startTime = Date.now();
const progressBar = document.getElementById("time-progress");
const timeMessage = document.getElementById("time-message");
const timeCounter = document.getElementById("time-counter");

function updateTimeExperience() {
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const minutes = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const seconds = String(elapsed % 60).padStart(2, "0");

  timeCounter.textContent = `${minutes}:${seconds}`;
  progressBar.style.width = `${Math.min(elapsed / 60 * 100, 100)}%`;

  if (elapsed < 15) {
    timeMessage.textContent = "Time is passing. The archive is changing with you.";
  } else if (elapsed < 30) {
    timeMessage.textContent = "You are no longer just looking. You are part of the experience.";
  } else if (elapsed < 60) {
    timeMessage.textContent = "Every interaction creates a different path. Nothing stays the same.";
  } else {
    timeMessage.textContent = "You have spent a moment here. The archive has become part of your time.";
  }
}

setInterval(updateTimeExperience, 1000);
updateTimeExperience();

// Reveal sections as they enter the screen
const revealTargets = document.querySelectorAll(
  ".section-meta, .intro-heading, .path, .content-grid, .flow-word, .about-copy, .time-line"
);

revealTargets.forEach((element) => element.classList.add("reveal"));

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

revealTargets.forEach((element) => observer.observe(element));

// Highlight the selected exploration path
document.querySelectorAll(".path").forEach((path) => {
  path.addEventListener("mouseenter", () => {
    document.body.dataset.activePath = path.dataset.path;
  });

  path.addEventListener("mouseleave", () => {
    delete document.body.dataset.activePath;
  });
});
