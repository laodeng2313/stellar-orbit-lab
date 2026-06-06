const canvas = document.querySelector("#sky");
const ctx = canvas.getContext("2d");
const density = document.querySelector("#density");
const gravity = document.querySelector("#gravity");
const trails = document.querySelector("#trails");
const starCount = document.querySelector("#starCount");
const linkCount = document.querySelector("#linkCount");
const spark = document.querySelector("#spark");
const reset = document.querySelector("#reset");

const pointer = { x: 0, y: 0, active: false };
let stars = [];
let bursts = [];
let width = 0;
let height = 0;
let dpr = 1;

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pointer.x = width * 0.52;
  pointer.y = height * 0.48;
  rebuild();
}

function makeStar() {
  const angle = randomBetween(0, Math.PI * 2);
  const speed = randomBetween(0.12, 0.72);
  return {
    x: randomBetween(0, width),
    y: randomBetween(0, height),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: randomBetween(0.8, 2.2),
    hue: randomBetween(155, 375),
    phase: randomBetween(0, Math.PI * 2)
  };
}

function rebuild() {
  const target = Number(density.value);
  stars = Array.from({ length: target }, makeStar);
  starCount.textContent = String(stars.length);
}

function addBurst(x = pointer.x, y = pointer.y) {
  const points = Array.from({ length: 28 }, () => {
    const angle = randomBetween(0, Math.PI * 2);
    const speed = randomBetween(1.2, 4.5);
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: randomBetween(38, 78),
      maxLife: 78,
      hue: randomBetween(30, 190)
    };
  });
  bursts.push(...points);
}

function moveStar(star) {
  const dx = pointer.x - star.x;
  const dy = pointer.y - star.y;
  const distSq = Math.max(dx * dx + dy * dy, 80);
  const force = (Number(gravity.value) / 100) * 70 / distSq;

  if (pointer.active) {
    star.vx += dx * force;
    star.vy += dy * force;
  }

  star.vx *= 0.992;
  star.vy *= 0.992;
  star.x += star.vx;
  star.y += star.vy;

  if (star.x < -20) star.x = width + 20;
  if (star.x > width + 20) star.x = -20;
  if (star.y < -20) star.y = height + 20;
  if (star.y > height + 20) star.y = -20;
}

function drawConnections() {
  let links = 0;
  const maxDistance = Math.min(132, Math.max(72, width / 9));

  for (let i = 0; i < stars.length; i += 1) {
    for (let j = i + 1; j < stars.length; j += 1) {
      const a = stars[i];
      const b = stars[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.hypot(dx, dy);

      if (distance < maxDistance) {
        const alpha = (1 - distance / maxDistance) * 0.23;
        ctx.strokeStyle = `rgba(105, 230, 217, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        links += 1;
      }
    }
  }

  linkCount.textContent = String(links);
}

function drawStars(time) {
  for (const star of stars) {
    moveStar(star);
    const twinkle = 0.58 + Math.sin(time * 0.003 + star.phase) * 0.32;
    ctx.fillStyle = `hsla(${star.hue}, 85%, 72%, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBursts() {
  bursts = bursts.filter((point) => point.life > 0);

  for (const point of bursts) {
    point.x += point.vx;
    point.y += point.vy;
    point.vx *= 0.96;
    point.vy *= 0.96;
    point.life -= 1;
    const alpha = Math.max(point.life / point.maxLife, 0);

    ctx.fillStyle = `hsla(${point.hue}, 95%, 68%, ${alpha})`;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 2.4 * alpha, 0, Math.PI * 2);
    ctx.fill();
  }
}

function render(time = 0) {
  const fade = 1 - Number(trails.value) / 100;
  ctx.fillStyle = `rgba(7, 16, 21, ${fade})`;
  ctx.fillRect(0, 0, width, height);

  drawConnections();
  drawStars(time);
  drawBursts();
  requestAnimationFrame(render);
}

canvas.addEventListener("pointermove", (event) => {
  const bounds = canvas.getBoundingClientRect();
  pointer.x = event.clientX - bounds.left;
  pointer.y = event.clientY - bounds.top;
  pointer.active = true;
});

canvas.addEventListener("pointerleave", () => {
  pointer.active = false;
});

canvas.addEventListener("click", (event) => {
  const bounds = canvas.getBoundingClientRect();
  addBurst(event.clientX - bounds.left, event.clientY - bounds.top);
});

density.addEventListener("input", rebuild);
spark.addEventListener("click", () => addBurst());
reset.addEventListener("click", rebuild);
window.addEventListener("resize", resize);

resize();
render();
