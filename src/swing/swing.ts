/*
Web slinging logic:
A. Shooting: Pick an anchor point and shoot a web there. Swing.
B. Falling: Release. Fall.
C. Swinging: Pick another anchor point. Pull up a little *while* swinging.
Swing again.
*/

"use strict";

import webShootingSound from "../assets/audio/web-shooting.mp3";

type SwingState = "falling" | "shooting" | "swinging" | "pulling";

function requireElement<T extends Element>(
  root: ParentNode,
  selector: string
): T {
  const element = root.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing required element: ${selector}`);
  }
  return element;
}

// controls overall speed
const MOTION_SCALE = 0.25;
// controls floating and drifting, i.e. moonwalking
const GRAVITY = 1150;
// controls horizontal and vertical speed
const AIR_DRAG = 0.2;
const GROUND_FRICTION = 3.5;

const SHOOT_SPEED = 3.5;

// controls the springiness of the web-
// the lower the more artificial; any higher it rockets
const WEB_STIFFNESS = 45;
// 'damp' out in-and-out radial bouncing
// the higher the more clean (and artificial) the swing;
// i also realised the higher it is the more heavy the dot seems, i.e.
// the dot is incapable of pulling itself up
const WEB_DAMPING = 7;
// -and releases when the web stretches past this length
const BASE_REST_LENGTH = 170;
// pixels per scaled second pulled in while swinging
const REEL_SPEED = 30;

// this fixes a bug where the dot loops forever
// but, could be adjusted soon to condone 'a few loops' as, hey, it's cool
// and definitely possible to loop - just not ten or twenty times
const MAX_SWING_TIME = 1.6;

// how hard it reflects
const OBSTACLE_BOUNCE = 0.75;
// how hard is it to break it
const BREAK_SPEED_THRESHOLD = 1000;

// should it slow down when crashing through them?
// the lower the slower
const BREAK_MOMENTUM_KEEP = 0.85;

// hauling force of the 'winch' - i.e. the anchor
// so the dot can pull and win over gravity even when stationary
const BASE_WINCH = GRAVITY * 1.2;

// how much web tension is required to break a block
// when dot and block's in contact
const BREAK_TENSION_THRESHOLD = 500;
const BREAK_TENSION_TIME = 0.4;
// how closely the pull must aim into the block
const BREAK_TENSION_ALIGNMENT = 0.5;

const STUCK_X_TOLERANCE = 20;
const STUCK_Y_TOLERANCE = 20;
// number of times hero shoots
// before understanding it's stuck
const STUCK_SHOOT_TOLERANCE = 3;

const VERTICAL_STUCK_TOLERANCE = 12;
const VERTICAL_STUCK_STREAK_LIMIT = 3;
// gained pull height that will be converted to downward slam speed
const SLAM_FORCE_PER_PIXEL = 8;
// never slam softer than this, so blocks that are completely trapped
// still break - e.g., trapped off-screen.
const MIN_SLAM_SPEED = 350;

const POWER_DECAY_PER_SHOOT = 0.12;

const START_X = 48;
const START_Y = -14;

const WEB_PIXEL = 2;
const MAX_DEFLECTION_ANGLE = Math.PI * 0.38;

// Bresenham's line algorithm
// feel free to understand history's history here
// https://en.wikipedia.org/wiki/Bresenham's_line_algorithm
function pixelWebPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  step: number
): string {
  let x = Math.round(x1 / step);
  let y = Math.round(y1 / step);
  const tx = Math.round(x2 / step);
  const ty = Math.round(y2 / step);

  const dx = Math.abs(tx - x);
  const sx = x < tx ? 1 : -1;
  const dy = -Math.abs(ty - y);
  const sy = y < ty ? 1 : -1;
  let err = dx + dy;

  let d = `M ${x * step} ${y * step}`;

  while (x !== tx || y !== ty) {
    const e2 = 2 * err;

    if (e2 >= dy) {
      err += dy;
      x += sx;
      d += ` H ${x * step}`;
    }

    if (e2 <= dx) {
      err += dx;
      y += sy;
      d += ` V ${y * step}`;
    }
  }

  return d;
}

function runSwingers(
  scene: SVGSVGElement,
  pairs: Array<{
    hero: SVGImageElement;
    web: SVGPathElement;
    initialVx: number;
  }>,
  playShootSound: () => void
): () => void {
  const svg = scene;

  let width = window.innerWidth;
  let height = window.innerHeight;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  }

  window.addEventListener("resize", resize);
  resize();

  function createHeroSwinger(
    heroDot: SVGImageElement,
    webLine: SVGPathElement,
    initialVx: number
  ) {
    const hero = {
      x: START_X,
      y: START_Y,
      vx: initialVx,
      vy: 0,
    };

    let state: SwingState = "falling";

    const anchor = {
      x: width * 0.55,
      y: 0,
      shootProgress: 0,
      ropeLength: BASE_REST_LENGTH,
    };

    function pickAnchor() {
      const randomAngle = (Math.random() * 2 - 1) * MAX_DEFLECTION_ANGLE;
      const rawAnchorX = hero.x + hero.y * Math.tan(randomAngle);
      anchor.x = Math.min(width - 24, Math.max(24, rawAnchorX));
      anchor.y = 0;
      anchor.shootProgress = 0;
      anchor.ropeLength = Math.max(
        90,
        Math.min(
          BASE_REST_LENGTH,
          Math.hypot(anchor.x - hero.x, anchor.y - hero.y)
        )
      );
    }

    let beforeShootX = hero.x;
    let beforeShootY = hero.y;
    let stuckShootStreak = 0;
    let waitingForBreak = false;
    let power = 1;

    let lastStuckY: number | null = null;
    let verticalStuckStreak = 0;
    let slamPending = false;
    let slamPrimed = false;
    let slamRiseStartY = 0;

    function clearActiveSquare(el: SVGGraphicsElement) {
      el.style.fill = "";
      el.setAttribute("fill", "#D8F3FF");
      el.removeAttribute("data-active");
      delete el.dataset.tension;
      waitingForBreak = false;
      stuckShootStreak = 0;
      power = Math.max(1, power - 0.35);
    }

    function noteStuckCycle() {
      const withinX = Math.abs(hero.x - beforeShootX) <= STUCK_X_TOLERANCE;
      const withinY = Math.abs(hero.y - beforeShootY) <= STUCK_Y_TOLERANCE;

      if (withinX || withinY) {
        stuckShootStreak += 1;
        if (stuckShootStreak >= STUCK_SHOOT_TOLERANCE) {
          waitingForBreak = true;
        }

        if (
          lastStuckY !== null &&
          Math.abs(hero.y - lastStuckY) <= VERTICAL_STUCK_TOLERANCE
        ) {
          verticalStuckStreak += 1;
        } else {
          verticalStuckStreak = 0;
        }
        lastStuckY = hero.y;

        if (verticalStuckStreak >= VERTICAL_STUCK_STREAK_LIMIT) {
          slamPending = true;
          verticalStuckStreak = 0;
          waitingForBreak = true;
        }
      } else {
        stuckShootStreak = 0;
        waitingForBreak = false;
        verticalStuckStreak = 0;
        lastStuckY = null;
      }
    }

    function collideWithActiveSquares(dt: number) {
      const mosaicSvg = document.querySelector<SVGSVGElement>(
        ".obstacle-mosaic svg"
      );
      if (!mosaicSvg) return;

      const activeEls = mosaicSvg.querySelectorAll<SVGGraphicsElement>(
        '[data-active="true"]'
      );
      const effectiveBreakThreshold = BREAK_SPEED_THRESHOLD / power;

      const webActive = state === "swinging" || state === "pulling";
      let webTension = 0;
      let webDirX = 0;
      let webDirY = 0;
      if (webActive) {
        const wdx = anchor.x - hero.x;
        const wdy = anchor.y - hero.y;
        const wdist = Math.hypot(wdx, wdy) || 1;
        const stretch = Math.max(0, wdist - anchor.ropeLength);
        webTension = stretch * WEB_STIFFNESS * power;
        webDirX = wdx / wdist;
        webDirY = wdy / wdist;
      }

      for (const el of activeEls) {
        const box = el.getBoundingClientRect();
        if (box.width <= 0 || box.height <= 0) continue;

        const closestX = Math.max(box.left, Math.min(hero.x, box.right));
        const closestY = Math.max(box.top, Math.min(hero.y, box.bottom));

        const dx = hero.x - closestX;
        const dy = hero.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < 10 * 10) {
          const toBlockX = closestX - hero.x;
          const toBlockY = closestY - hero.y;
          const toBlockLen = Math.hypot(toBlockX, toBlockY) || 1;
          const alignment =
            (webDirX * toBlockX + webDirY * toBlockY) / toBlockLen;

          if (
            webTension >= BREAK_TENSION_THRESHOLD &&
            alignment > BREAK_TENSION_ALIGNMENT
          ) {
            const held = Number(el.dataset.tension ?? 0) + dt;
            if (held >= BREAK_TENSION_TIME) {
              clearActiveSquare(el);
              continue;
            }
            el.dataset.tension = String(held);
          } else {
            el.dataset.tension = "0";
          }

          const overlapLeft = Math.abs(hero.x + 10 - box.left);
          const overlapRight = Math.abs(box.right - (hero.x - 10));
          const overlapTop = Math.abs(hero.y + 10 - box.top);
          const overlapBottom = Math.abs(box.bottom - (hero.y - 10));

          const minHorizontal = Math.min(overlapLeft, overlapRight);
          const minVertical = Math.min(overlapTop, overlapBottom);

          if (minHorizontal <= minVertical) {
            const hittingLeftSide = hero.x < box.left + box.width / 2;
            const impactSpeed = hittingLeftSide
              ? Math.max(0, hero.vx)
              : Math.max(0, -hero.vx);

            if (impactSpeed >= effectiveBreakThreshold) {
              hero.vx *= BREAK_MOMENTUM_KEEP;
              hero.vy *= BREAK_MOMENTUM_KEEP;
              clearActiveSquare(el);
              continue;
            }

            if (hittingLeftSide) {
              hero.x = box.left - 10;
              hero.vx = -Math.abs(hero.vx) * OBSTACLE_BOUNCE;
            } else {
              hero.x = box.right + 10;
              hero.vx = Math.abs(hero.vx) * OBSTACLE_BOUNCE;
            }
          } else {
            const hittingTopSide = hero.y < box.top + box.height / 2;
            const impactSpeed = hittingTopSide
              ? Math.max(0, hero.vy)
              : Math.max(0, -hero.vy);

            if (impactSpeed >= effectiveBreakThreshold) {
              hero.vx *= BREAK_MOMENTUM_KEEP;
              hero.vy *= BREAK_MOMENTUM_KEEP;
              clearActiveSquare(el);
              continue;
            }

            if (hittingTopSide) {
              hero.y = box.top - 10;
              hero.vy = -Math.abs(hero.vy) * 0.45;
            } else {
              hero.y = box.bottom + 10;
              hero.vy = Math.abs(hero.vy) * 0.45;
            }
          }
        }
      }
    }

    let swingTime = 0;
    let fallingTime = 0;

    function update(dt: number) {
      const scaledDt = dt * MOTION_SCALE;

      const drag = Math.max(0, 1 - AIR_DRAG * scaledDt);
      hero.vx *= drag;
      hero.vy = hero.vy * drag + GRAVITY * scaledDt;

      hero.x += hero.vx * scaledDt;
      hero.y += hero.vy * scaledDt;

      const onGround = hero.y >= height - 24;

      if (hero.x < 24) {
        hero.x = 24;
        hero.vx = Math.abs(hero.vx) * 0.75;
      } else if (hero.x > width - 24) {
        hero.x = width - 24;
        hero.vx = -Math.abs(hero.vx) * 0.75;
      }

      if (hero.y > height - 24) {
        hero.y = height - 24;
        hero.vy = -Math.abs(hero.vy) * 0.45;
      }

      collideWithActiveSquares(scaledDt);

      if (onGround) {
        const groundDamping = Math.max(0, 1 - GROUND_FRICTION * scaledDt);
        hero.vx *= groundDamping;
        if (Math.abs(hero.vx) < 0.5) {
          hero.vx = 0;
        }
      }

      if (state === "falling") {
        fallingTime += dt;
        if ((hero.y > height * 0.35 && hero.vy > 0) || fallingTime > 8) {
          beforeShootX = hero.x;
          beforeShootY = hero.y;
          if (waitingForBreak) {
            power = Math.min(2.2, power + 0.15);
          } else if (stuckShootStreak === 0) {
            power = Math.max(1, power - POWER_DECAY_PER_SHOOT);
          }
          pickAnchor();
          if (slamPending) {
            anchor.x = Math.min(width - 24, Math.max(24, hero.x));
            anchor.y = 0;
            anchor.shootProgress = 0;
            anchor.ropeLength = Math.max(
              90,
              Math.min(BASE_REST_LENGTH, hero.y)
            );
          }
          fallingTime = 0;
          state = "shooting";
          playShootSound();
        }
      } else if (state === "shooting") {
        anchor.shootProgress += SHOOT_SPEED * scaledDt;
        if (anchor.shootProgress >= 1) {
          anchor.shootProgress = 1;
          swingTime = 0;

          if (slamPending) {
            slamPrimed = true;
            slamRiseStartY = hero.y;
            state = "pulling";
          } else {
            const dist = Math.hypot(anchor.x - hero.x, anchor.y - hero.y);
            const nearRoof = hero.y < 130;
            const nearAnchor = dist < BASE_REST_LENGTH * 0.8;
            const rightBeneathAnchor = Math.abs(hero.x - anchor.x) < 40;
            const slow = Math.hypot(hero.vx, hero.vy) < 120;

            state =
              nearRoof || nearAnchor || rightBeneathAnchor || slow
                ? "pulling"
                : "swinging";
          }
        }
      } else if (state === "swinging") {
        swingTime += scaledDt;
        if (waitingForBreak) {
          power = Math.min(2.2, power + 0.65 * scaledDt);
        }

        const dx = anchor.x - hero.x;
        const dy = anchor.y - hero.y;
        const dist = Math.hypot(dx, dy);

        if (dist > anchor.ropeLength && dist > 0.001) {
          const nx = dx / dist;
          const ny = dy / dist;
          const stretch = dist - anchor.ropeLength;
          const alongVel = hero.vx * nx + hero.vy * ny;
          const pull = stretch * WEB_STIFFNESS * power - alongVel * WEB_DAMPING;
          hero.vx += nx * pull * scaledDt;
          hero.vy += ny * pull * scaledDt;
        }

        const releasedOnUpswing =
          swingTime > 0.35 && hero.vy < 0 && Math.abs(hero.x - anchor.x) > 20;
        const releasedByTimeout = swingTime >= MAX_SWING_TIME;

        if (releasedOnUpswing || releasedByTimeout) {
          noteStuckCycle();
          state = "falling";
        }
      } else if (state === "pulling") {
        swingTime += scaledDt;

        const dx = anchor.x - hero.x;
        const dy = anchor.y - hero.y;
        const dist = Math.hypot(dx, dy) || 1;

        anchor.ropeLength = Math.min(anchor.ropeLength, dist - 1);
        anchor.ropeLength = Math.max(
          0,
          anchor.ropeLength - REEL_SPEED * power * scaledDt
        );

        const nx = dx / dist;
        const ny = dy / dist;
        const alongVel = hero.vx * nx + hero.vy * ny;
        const stretch = Math.max(0, dist - anchor.ropeLength);
        const pull =
          (stretch * WEB_STIFFNESS + BASE_WINCH) * power - alongVel * WEB_DAMPING;

        hero.vx += nx * pull * scaledDt;
        hero.vy += ny * pull * scaledDt;

        const arrived = dist <= 4 && swingTime > 0.2;
        if (arrived || swingTime >= MAX_SWING_TIME) {
          if (slamPrimed) {
            const climbed = Math.max(0, slamRiseStartY - hero.y);
            const slamSpeed = Math.max(
              MIN_SLAM_SPEED,
              climbed * SLAM_FORCE_PER_PIXEL
            );
            hero.vy = Math.max(hero.vy, slamSpeed);
            power = Math.min(2.2, power + 0.6);
            slamPrimed = false;
            slamPending = false;
          } else {
            noteStuckCycle();
          }
          state = "falling";
        }
      }
    }

    function draw() {
      heroDot.setAttribute("x", String(hero.x - 10));
      heroDot.setAttribute("y", String(hero.y - 10));

      if (state === "shooting" || state === "swinging" || state === "pulling") {
        const t = state === "shooting" ? anchor.shootProgress : 1;
        const tipX = hero.x + (anchor.x - hero.x) * t;
        const tipY = hero.y + (anchor.y - hero.y) * t;

        webLine.setAttribute("opacity", "1");
        webLine.setAttribute(
          "d",
          pixelWebPath(hero.x, hero.y, tipX, tipY, WEB_PIXEL)
        );
      } else {
        webLine.setAttribute("opacity", "0");
      }
    }

    return { update, draw };
  }

  const swingers = pairs.map(({ hero, web, initialVx }) =>
    createHeroSwinger(hero, web, initialVx)
  );

  let lastTime = performance.now();
  let frameId = 0;
  let running = true;

  function gameLoop(currentTime: number) {
    if (!running) return;

    const dt = Math.min((currentTime - lastTime) / 1000, 1 / 30);
    lastTime = currentTime;

    for (const swinger of swingers) {
      swinger.update(dt);
    }
    for (const swinger of swingers) {
      swinger.draw();
    }

    frameId = requestAnimationFrame(gameLoop);
  }

  for (const swinger of swingers) {
    swinger.draw();
  }
  frameId = requestAnimationFrame(gameLoop);

  return () => {
    running = false;
    cancelAnimationFrame(frameId);
    window.removeEventListener("resize", resize);
  };
}

function createShootPlayer(isMuted?: () => boolean) {
  const shootSound = new Audio(webShootingSound);
  shootSound.preload = "auto";
  return () => {
    if (isMuted?.()) return;
    const sound = shootSound.cloneNode(true) as HTMLAudioElement;
    sound.volume = 0.6;
    void sound.play().catch(() => {});
  };
}

export function startSwing(
  scene: SVGSVGElement,
  isMuted?: () => boolean
): () => void {
  const hero = requireElement<SVGImageElement>(scene, "#hero");
  const web = requireElement<SVGPathElement>(scene, "#web");
  return runSwingers(
    scene,
    [{ hero, web, initialVx: 120 }],
    createShootPlayer(isMuted)
  );
}

export function startSidekicks(
  scene: SVGSVGElement,
  isMuted?: () => boolean
): () => void {
  const pairs: Array<{
    hero: SVGImageElement;
    web: SVGPathElement;
    initialVx: number;
  }> = [];

  const hero1 = scene.querySelector<SVGImageElement>("#hero-1");
  const web1 = scene.querySelector<SVGPathElement>("#web-1");
  if (hero1 && web1) {
    pairs.push({ hero: hero1, web: web1, initialVx: 145 });
  }

  const hero2 = scene.querySelector<SVGImageElement>("#hero-2");
  const web2 = scene.querySelector<SVGPathElement>("#web-2");
  if (hero2 && web2) {
    pairs.push({ hero: hero2, web: web2, initialVx: 95 });
  }

  if (pairs.length === 0) {
    return () => {};
  }

  return runSwingers(scene, pairs, createShootPlayer(isMuted));
}
