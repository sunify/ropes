import './style.css';
import runWithFps from 'run-with-fps';

import { Rope } from './rope';
import { buildBezierPath, getPointAtDistance } from './path';

const width = 800;
const height = 500;

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
canvas.width = width;
canvas.height = height;
canvas.style.width = width + 'px';
canvas.style.height = height + 'px';

function renderSegments(segments) {
  segments.forEach((segment) => {
    ctx.beginPath();
    ctx.moveTo(segment.p1.x, segment.p1.y);
    ctx.lineTo(segment.p2.x, segment.p2.y);
    ctx.strokeStyle = 'red';
    ctx.stroke();
  });
}

function renderCatmullRom(catmullRom) {
  ctx.beginPath();
  catmullRom.forEach(([type, ...coords]) => {
    if (type === 'M') {
      ctx.moveTo(...coords);
    } else if (type === 'C') {
      ctx.bezierCurveTo(...coords);
    }
  });
  ctx.strokeStyle = 'green';
  ctx.stroke();
}

const rope = new Rope(
  [
    { x: 150, y: 0, pinned: true },
    { x: 200, y: 40 },
    { x: 250, y: 100 },
    { x: 300, y: 40 },
    { x: 350, y: 0 },
    { x: 400, y: 40 },
    { x: 450, y: 100 },
    { x: 500, y: 40 },
    { x: 550, y: 0, pinned: true },
  ],
  { friction: 0.95 }
);

const colors = [
  'rgb(10, 200, 200)',
  'rgb(255, 180, 20)',
  'rgb(20, 155, 80)',
  'rgb(255, 30, 30)',
  'rgb(120, 0, 255)',
];

function normalFromTangent(tangent) {
  return {
    x: -tangent.y,
    y: tangent.x,
  };
}

let colorOffset = 0;
setInterval(() => {
  colorOffset += 1;
}, 200);
runWithFps(() => {
  rope.update();
  canvas.width = canvas.width;
  // renderSegments(rope.segments);
  const catmullRom = rope.catmullRom;
  const pathData = buildBezierPath(catmullRom);
  renderCatmullRom(catmullRom);
  let i = 0;
  for (let d = 5; d < pathData.totalLength; d += 10.9) {
    const { point, tangent } = getPointAtDistance(pathData, d);
    const normal = normalFromTangent(tangent);
    ctx.fillStyle = colors[(i + colorOffset) % colors.length];
    ctx.beginPath();
    const offset = i % 2 ? -4 : 4;
    const angle = Math.atan2(normal.y, normal.x);
    ctx.arc(
      point.x + normal.x * offset,
      point.y + normal.y * offset,
      5,
      0,
      Math.PI * 2
    );
    ctx.fill();
    i += 1;
  }
}, 60);

document.addEventListener('click', (e) => {
  // rope.points[7].y = 170;
  rope.points.forEach((p) => {
    p.push(10);
  });
});
