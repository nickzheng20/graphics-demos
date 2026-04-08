import * as T from "three";

import {
  makeBoxDiv,
  makeFlexDiv,
  makeButton,
  makeHead,
  makeParagraph,
  LabelSlider
} from "CS559/inputHelpers.js";

import { spinnableObject, degToRad, etScene } from "./et-helpers.js";

let et = etScene("div1");

makeHead("Euler Lerp vs Quaternion Slerp", et.div);
makeParagraph("Left object uses Euler angle lerp. Right object uses quaternion slerp.", et.div);
makeParagraph("Both start and end in the same orientation. The difference is the path in between.", et.div);

let objLeft = spinnableObject();
objLeft.position.x = -2.5;
et.scene.add(objLeft);

let objRight = spinnableObject();
objRight.position.x = 2.5;
et.scene.add(objRight);

let startQ = new T.Quaternion();
let endQ = new T.Quaternion();
let startEuler = new T.Euler(0, 0, 0, "XYZ");
let endEuler = new T.Euler(0, 0, 0, "XYZ");

let sx, sy, sz;
let ex, ey, ez;
let tSlider;

let panels = makeFlexDiv(et.div);
let startDiv = makeBoxDiv({ width: 250, padding: 10 }, panels);
let endDiv = makeBoxDiv({ width: 250, padding: 10 }, panels);
let animDiv = makeBoxDiv({ width: 250, padding: 10 }, panels);

makeHead("Start", startDiv, { tight: true });
makeHead("End", endDiv, { tight: true });
makeHead("Animation", animDiv, { tight: true });

sx = new LabelSlider("Start X", { width: 220, min: -180, max: 180, step: 5, oninput: draw });
startDiv.appendChild(sx.div);
sy = new LabelSlider("Start Y", { width: 220, min: -180, max: 180, step: 5, oninput: draw });
startDiv.appendChild(sy.div);
sz = new LabelSlider("Start Z", { width: 220, min: -180, max: 180, step: 5, oninput: draw });
startDiv.appendChild(sz.div);

ex = new LabelSlider("End X", { width: 220, min: -180, max: 180, step: 5, oninput: draw });
endDiv.appendChild(ex.div);
ey = new LabelSlider("End Y", { width: 220, min: -180, max: 180, step: 5, oninput: draw });
endDiv.appendChild(ey.div);
ez = new LabelSlider("End Z", { width: 220, min: -180, max: 180, step: 5, oninput: draw });
endDiv.appendChild(ez.div);

tSlider = new LabelSlider("Interpolation T", { width: 220, min: 0, max: 1, step: 0.01, oninput: draw });
animDiv.appendChild(tSlider.div);

let preset = makeButton("Preset Extreme", animDiv);
preset.onclick = function() {
  sx.set(0);
  sy.set(0);
  sz.set(0);

  ex.set(180);
  ey.set(-180);
  ez.set(180);

  tSlider.set(0);
  draw();
};

let reset = makeButton("Reset", animDiv);
reset.onclick = function() {
  sx.set(0);
  sy.set(0);
  sz.set(0);

  ex.set(0);
  ey.set(0);
  ez.set(0);

  tSlider.set(0);
  draw();
};

let note = document.createElement("div");
note.innerHTML = "Object A: Euler Lerp<br>Object B: Quaternion Slerp<br>Order: XYZ";
note.style.marginTop = "10px";
animDiv.appendChild(note);

function draw() {
  if (!sx || !sy || !sz || !ex || !ey || !ez || !tSlider) {
    return;
  }

  let x0 = degToRad(Number(sx.value()));
  let y0 = degToRad(Number(sy.value()));
  let z0 = degToRad(Number(sz.value()));

  let x1 = degToRad(Number(ex.value()));
  let y1 = degToRad(Number(ey.value()));
  let z1 = degToRad(Number(ez.value()));

  let t = Number(tSlider.value());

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

  et.renderer.render(et.scene, et.camera);
}

sx.set(0);
sy.set(0);
sz.set(0);
ex.set(90);
ey.set(90);
ez.set(90);
tSlider.set(0.5);

draw();
