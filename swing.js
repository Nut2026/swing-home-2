/*
Web slinging logic:
A. Shooting: Pick an anchor point and shoot a web there. Swing.
B. Falling: Release. Fall.
C. Swinging: Pick another anchor point. Pull up a little *while* swinging.
Swing again.
*/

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

let state = "falling";

const anchor = {
    x: width * 0.55,
    y: 0,
    shootProgress: 0
};

function pickAnchor() {
  anchor.x = Math.min(width - 60, Math.max(60, hero.x + width * 0.22));
  anchor.y = 0;
  anchor.shootProgress = 0;
}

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

  const SHOOT_SPEED = 3.5;

  if (state === "falling") {
    if (hero.y > height * 0.35 && hero.vy > 0) {
      pickAnchor();
      state = "shooting";
    }
  } else if (state === "shooting") {
    anchor.shootProgress += SHOOT_SPEED * scaledDt;
    if (anchor.shootProgress >= 1) {
      anchor.shootProgress = 1;
      state = "swinging";
    }
  }
}

function draw() {
  heroDot.setAttribute("cx", hero.x);
  heroDot.setAttribute("cy", hero.y);

  if (state === "shooting" || state === "swinging") {
    const t = state === "swinging" ? 1 : anchor.shootProgress;
    const tipX = hero.x + (anchor.x - hero.x) * t;
    const tipY = hero.y + (anchor.y - hero.y) * t;

    webLine.setAttribute("opacity", "1");
    webLine.setAttribute("x1", hero.x);
    webLine.setAttribute("y1", hero.y);
    webLine.setAttribute("x2", tipX);
    webLine.setAttribute("y2", tipY);
  } else {
    webLine.setAttribute("opacity", "0");
  }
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
