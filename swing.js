"use strict";

const svg = document.getElementById("scene");
const webLine = document.getElementById("web");
const heroDot = document.getElementById("hero");

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
}

window.addEventListener("resize", resize);
resize();
