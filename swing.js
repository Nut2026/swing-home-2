"use strict";

const svg = document.getElementById("scene");
const webLine = document.getElementById("web");
const heroDot = document.getElementById("hero");

let width = window.innerWidth;
let height = window.innerHeight;

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
}

window.addEventListener("resize", resize);
resize();

// controls overall speed
const MOTION_SCALE = 0.25;

// controls floating and drifting, i.e. moonwalking
const GRAVITY = 1150 * 0.5;

// controls horizontal and vertical speed
const AIR_DRAG = 0.05;

const GROUND_FRICTION = 3.5;

const hero = {
  // controls the starting position of the dot
  x: width * 0.28,
  y: height * 0.25,
  // controls the dot's motion, v as in velocity
  vx: 250 * 0.5,
  vy: 0
};

function update(dt) {
  const scaledDt = dt * MOTION_SCALE;

  const drag = Math.max(0, 1 - AIR_DRAG * scaledDt);
  hero.vx *= drag;
  hero.vy = hero.vy * drag + GRAVITY * scaledDt;

  hero.x += hero.vx * scaledDt;
  hero.y += hero.vy * scaledDt;

  const onGround = hero.y >= height - 24;

  // left collision
  if (hero.x < 24) {
    hero.x = 24;
    // bounce factors controlling how bunny it is
    hero.vx = Math.abs(hero.vx) * 0.75;
  // right collision
  } else if (hero.x > width - 24) {
    hero.x = width - 24;
    hero.vx = -Math.abs(hero.vx) * 0.75;
  }

  // bottom collision
  if (hero.y > height - 24) {
    hero.y = height - 24;
    hero.vy = -Math.abs(hero.vy) * 0.45;
  }

  if (onGround) {
    const groundDamping = Math.max(0, 1 - GROUND_FRICTION * scaledDt);
    hero.vx *= groundDamping;
    if (Math.abs(hero.vx) < 0.5) {
      hero.vx = 0;
    }
  }
}

function draw() {
  webLine.setAttribute("opacity", "0");
  heroDot.setAttribute("cx", hero.x);
  heroDot.setAttribute("cy", hero.y);
}

let lastTime = performance.now();

function gameLoop(currentTime) {
  const dt = Math.min((currentTime - lastTime) / 1000, 1 / 30);
  lastTime = currentTime;

  update(dt);
  draw();

  requestAnimationFrame(gameLoop);
}

draw()
requestAnimationFrame(gameLoop);
