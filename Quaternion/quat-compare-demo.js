/*jshint esversion: 6 */
// @ts-check

import * as T from "three";
import {
  makeBoxDiv,
  makeFlexDiv,
  makeButton,
  makeHead,
  makeParagraph,
  LabelSlider
} from "CS559/inputHelpers.js";
import { degToRad, pageScene, spinnableObject } from "./helpers.js";

let page = pageScene("div1");

let labelRow = makeFlexDiv(page.div);
let labelLeft = makeBoxDiv({ width: 350, padding: 8 }, labelRow);
let labelRight = makeBoxDiv({ width: 350, padding: 8 }, labelRow);
labelLeft.innerHTML = "<b>Object A</b><br>Euler lerp";
labelRight.innerHTML = "<b>Object B</b><br>Quaternion slerp";

let objLeft = spinnableObject();
objLeft.position.x = -3.5;
page.scene.add(objLeft);

let objRight = spinnableObject();
objRight.position.x = 3.5;
page.scene.add(objRight);

let startEuler = new T.Euler(0, 0, 0, "XYZ");
let endEuler = new T.Euler(0, 0, 0, "XYZ");
let startQ = new T.Quaternion();
let endQ = new T.Quaternion();

let controls = makeFlexDiv(page.div);
let startDiv = makeBoxDiv({ width: 240, padding: 10 }, controls);
let endDiv = makeBoxDiv({ width: 240, padding: 10 }, controls);
let playDiv = makeBoxDiv({ width: 240, padding: 10 }, controls);

makeHead("Start Euler", startDiv, { tight: true });
makeHead("End Euler", endDiv, { tight: true });
makeHead("Controls", playDiv, { tight: true });

let sx, sy, sz, ex, ey, ez, tSlider;

function allowTyping(slider, min, max) {
  slider.text.removeAttribute("readonly");
  slider.text.onchange = function() {
    let v = Number(slider.text.value);
    if (Number.isNaN(v)) {
      slider.update();
      return;
    }
    if (v < min) v = min;
    if (v > max) v = max;
    slider.set(v);
  };
}

sx = new LabelSlider("X", { width: 190, min: -180, max: 180, step: 1, oninput: draw });
sy = new LabelSlider("Y", { width: 190, min: -180, max: 180, step: 1, oninput: draw });
sz = new LabelSlider("Z", { width: 190, min: -180, max: 180, step: 1, oninput: draw });
startDiv.appendChild(sx.div);
startDiv.appendChild(sy.div);
startDiv.appendChild(sz.div);

ex = new LabelSlider("X", { width: 190, min: -180, max: 180, step: 1, oninput: draw });
ey = new LabelSlider("Y", { width: 190, min: -180, max: 180, step: 1, oninput: draw });
ez = new LabelSlider("Z", { width: 190, min: -180, max: 180, step: 1, oninput: draw });
endDiv.appendChild(ex.div);
endDiv.appendChild(ey.div);
endDiv.appendChild(ez.div);

allowTyping(sx, -180, 180);
allowTyping(sy, -180, 180);
allowTyping(sz, -180, 180);
allowTyping(ex, -180, 180);
allowTyping(ey, -180, 180);
allowTyping(ez, -180, 180);

tSlider = new LabelSlider("Interpolation T", {
  width: 190,
  min: 0,
  max: 1,
  step: 0.001,
  oninput: draw
});
playDiv.appendChild(tSlider.div);

let playing = false;
let playT = 0;
let lastTime = 0;
let playButton = makeButton("Play", playDiv);
playButton.onclick = function() {
  playT = 0;
  tSlider.set(0);
  playing = true;
  lastTime = 0;
  playButton.innerHTML = "Playing...";
};

let samePoseButton = makeButton("Preset: Same Pose", playDiv);
samePoseButton.onclick = function() {
  sx.set(-180);
  sy.set(-140);
  sz.set(180);
  ex.set(180);
  ey.set(-140);
  ez.set(-180);
  playing = false;
  lastTime = 0;
  playButton.innerHTML = "Play";
  playT = 0;
  tSlider.set(0);
};

function draw() {
  if (!sx || !sy || !sz || !ex || !ey || !ez || !tSlider) {
    return;
  }

  let x0 = degToRad(sx.value());
  let y0 = degToRad(sy.value());
  let z0 = degToRad(sz.value());

  let x1 = degToRad(ex.value());
  let y1 = degToRad(ey.value());
  let z1 = degToRad(ez.value());

  let t = tSlider.value();

  startEuler.set(x0, y0, z0, "XYZ");
  endEuler.set(x1, y1, z1, "XYZ");

  objLeft.rotation.set(
    T.MathUtils.lerp(x0, x1, t),
    T.MathUtils.lerp(y0, y1, t),
    T.MathUtils.lerp(z0, z1, t),
    "XYZ"
  );

  startQ.setFromEuler(startEuler);
  endQ.setFromEuler(endEuler);
  objRight.quaternion.slerpQuaternions(startQ, endQ, t);

  page.renderer.render(page.scene, page.camera);
}

function animate(time) {
  requestAnimationFrame(animate);

  if (playing) {
    if (!lastTime) {
      lastTime = time;
    }
    let dt = (time - lastTime) / 1000;
    lastTime = time;

    playT += dt * 0.35;
    if (playT >= 1) {
      playT = 1;
      playing = false;
      playButton.innerHTML = "Play";
    }

    tSlider.set(playT);
  } else {
    lastTime = 0;
    page.renderer.render(page.scene, page.camera);
  }
}

sx.set(0);
sy.set(0);
sz.set(0);
ex.set(90);
ey.set(90);
ez.set(90);
tSlider.set(0);
playT = 0;

draw();
animate();
