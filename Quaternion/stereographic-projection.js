/*jshint esversion: 6 */
// @ts-check

let canvas = /** @type {HTMLCanvasElement} */ (document.getElementById("canvas"));
let ctx = canvas.getContext("2d");

let circleCenter = { x: 178, y: 146 };
let circleRadius = 82;

let lineCenter = { x: 545, y: 138 };
let lineScale = 30;
let lineHalfHeight = 74;
let pointAngle = degToRad(35);
let dragging = false;

function degToRad(d) {
  return d * Math.PI / 180;
}

function circlePoint(angle) {
  return {
    x: Math.cos(angle),
    y: Math.sin(angle)
  };
}

// Project from the north pole (-1, 0) to the y-axis x=0.
function projectToLine(p) {
  return p.y / (p.x + 1);
}

function toCircleScreen(p) {
  return {
    x: circleCenter.x + p.x * circleRadius,
    y: circleCenter.y - p.y * circleRadius
  };
}

function toLineScreen(u) {
  return {
    x: lineCenter.x,
    y: lineCenter.y - u * lineScale
  };
}

function pointOnCanvas(pos, pad = 0) {
  return pos.x >= pad && pos.x <= canvas.width - pad &&
    pos.y >= pad && pos.y <= canvas.height - pad;
}

function linePointVisible(u) {
  return Math.abs(u * lineScale) <= lineHalfHeight;
}

function formatCoord(v) {
  return v.toFixed(2);
}

function drawPoint(pos, color, label, dx = 8, dy = -8) {
  if (!ctx) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#111";
  ctx.fillText(label, pos.x + dx, pos.y + dy);
}

function drawMaybePoint(pos, color, label, dx = 8, dy = -8) {
  if (!pointOnCanvas(pos)) {
    return;
  }
  drawPoint(pos, color, label, dx, dy);
}

function drawValueLabel(pos, text, dx = 10, dy = 18) {
  if (!ctx || !pointOnCanvas(pos, 6)) return;
  ctx.fillStyle = "#333";
  ctx.fillText(text, pos.x + dx, pos.y + dy);
}

function drawArrow(x1, y1, x2, y2) {
  if (!ctx) return;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  let ang = Math.atan2(y2 - y1, x2 - x1);
  let len = 8;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - len * Math.cos(ang - 0.35), y2 - len * Math.sin(ang - 0.35));
  ctx.lineTo(x2 - len * Math.cos(ang + 0.35), y2 - len * Math.sin(ang + 0.35));
  ctx.closePath();
  ctx.fill();
}

function drawSegment(a, b, color, width = 2, dash = []) {
  if (!ctx) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  ctx.restore();
}

function draw() {
  if (!ctx) return;

  let p = circlePoint(pointAngle);
  let u = projectToLine(p);
  let yAxisHit = { x: 0, y: u };
  let sYAxisHit = toCircleScreen(yAxisHit);
  let leftIntersectionVisible = pointOnCanvas(sYAxisHit, 6);
  let projectionVisible = linePointVisible(u);
  let sPoint = toCircleScreen(p);
  let lPoint = toLineScreen(u);
  let yText = `y = ${formatCoord(u)}`;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#111";
  ctx.font = "14px sans-serif";

  ctx.fillText("Circle", 160, 28);
  ctx.fillText("Projection line", 500, 28);

  ctx.strokeStyle = "#cccccc";
  ctx.fillStyle = "#cccccc";
  ctx.lineWidth = 2;

  drawArrow(circleCenter.x - circleRadius - 28, circleCenter.y, circleCenter.x + circleRadius + 28, circleCenter.y);
  drawArrow(circleCenter.x, circleCenter.y + circleRadius + 28, circleCenter.x, circleCenter.y - circleRadius - 28);
  ctx.fillText("x", circleCenter.x + circleRadius + 18, circleCenter.y - 8);
  ctx.fillText("y", circleCenter.x + 8, circleCenter.y - circleRadius - 18);

  ctx.beginPath();
  ctx.arc(circleCenter.x, circleCenter.y, circleRadius, 0, Math.PI * 2);
  ctx.strokeStyle = "#bbbbbb";
  ctx.stroke();

  drawArrow(lineCenter.x, lineCenter.y + lineHalfHeight + 18, lineCenter.x, lineCenter.y - lineHalfHeight - 18);
  ctx.fillText("u", lineCenter.x + 10, 64);

  let north = toCircleScreen({ x: -1, y: 0 });
  drawPoint(north, "#cc3333", "north pole", -70, -10);

  let lineTop = { x: lineCenter.x, y: lineCenter.y - lineHalfHeight };
  let lineBottom = { x: lineCenter.x, y: lineCenter.y + lineHalfHeight };
  drawSegment(lineTop, lineBottom, "#888888", 2);

  drawSegment(north, sPoint, "#999999", 1.5, [6, 5]);

  if (leftIntersectionVisible) {
    drawPoint(sYAxisHit, "#7b61ff", "", 10, -10);
    drawValueLabel(sYAxisHit, yText, 10, 18);
  } else {
    let leftEdgeY = u > 0 ? circleCenter.y - circleRadius - 28 : circleCenter.y + circleRadius + 28;
    ctx.fillStyle = "#666";
    ctx.fillText(yText, circleCenter.x + 12, u > 0 ? leftEdgeY - 8 : leftEdgeY + 16);
  }

  if (projectionVisible) {
    drawMaybePoint(lPoint, "#7b61ff", "", 10, -10);
    drawValueLabel(lPoint, yText, 10, 18);
  } else {
    ctx.fillStyle = "#666";
    ctx.fillText("projection heads off to infinity", 398, 260);
    ctx.fillText(yText, lineCenter.x - 18, u > 0 ? 60 : 236);
  }

  drawPoint(sPoint, "#f39c12", "point", 10, -10);

}

function eventPos(evt) {
  let rect = canvas.getBoundingClientRect();
  return {
    x: evt.clientX - rect.left,
    y: evt.clientY - rect.top
  };
}

function updateAngleFromEvent(evt) {
  let pos = eventPos(evt);
  let dx = pos.x - circleCenter.x;
  let dy = circleCenter.y - pos.y;
  pointAngle = Math.atan2(dy, dx);
  draw();
}

canvas.addEventListener("pointerdown", (evt) => {
  let pos = eventPos(evt);
  let point = toCircleScreen(circlePoint(pointAngle));
  let dx = pos.x - point.x;
  let dy = pos.y - point.y;
  if (dx * dx + dy * dy <= 14 * 14) {
    dragging = true;
    canvas.setPointerCapture(evt.pointerId);
    updateAngleFromEvent(evt);
  }
});

canvas.addEventListener("pointermove", (evt) => {
  if (!dragging) return;
  updateAngleFromEvent(evt);
});

function endDrag(evt) {
  if (!dragging) return;
  dragging = false;
  if (canvas.hasPointerCapture(evt.pointerId)) {
    canvas.releasePointerCapture(evt.pointerId);
  }
}

canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

draw();
