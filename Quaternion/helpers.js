/*jshint esversion: 6 */
// @ts-check

import * as T from "three";

export function degToRad(degrees) {
  return (degrees * Math.PI) / 180;
}

export function pageScene(divname) {
  let toyDiv = document.getElementById(divname);

  let renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setSize(760, 380);
  toyDiv.appendChild(renderer.domElement);

  let scene = new T.Scene();
  let camera = new T.PerspectiveCamera(20, 760 / 380, 1, 1000);
  camera.position.set(0, 9, 19);
  camera.lookAt(0, 0, 0);

  scene.add(new T.AmbientLight("white", 0.35));

  let pointLight = new T.PointLight("white", 1.2, 0, 0);
  pointLight.position.set(18, 12, 14);
  scene.add(pointLight);

  let dirLight = new T.DirectionalLight("white", 1);
  dirLight.position.set(-1, 2, 1);
  scene.add(dirLight);

  let ground = new T.Mesh(
    new T.BoxGeometry(18, 0.1, 12),
    new T.MeshStandardMaterial({ color: 0x888888 })
  );
  ground.position.y = -3;
  scene.add(ground);

  let worldAxes = new T.AxesHelper(1.8);
  worldAxes.position.y = -2.49;
  scene.add(worldAxes);

  return {
    div: toyDiv,
    scene: scene,
    camera: camera,
    renderer: renderer
  };
}

export function spinnableObject() {
  let group = new T.Group();

  let frame = new T.AxesHelper(1);
  group.add(frame);

  let cube = new T.BoxGeometry(0.5, 0.5, 0.5);
  let c0 = new T.Mesh(cube, new T.MeshStandardMaterial({ color: "white" }));
  group.add(c0);

  let cx = new T.Mesh(cube, new T.MeshStandardMaterial({ color: "red" }));
  cx.position.x = 1;
  group.add(cx);

  let cy = new T.Mesh(cube, new T.MeshStandardMaterial({ color: "green" }));
  cy.position.y = 1;
  group.add(cy);

  let cz = new T.Mesh(cube, new T.MeshStandardMaterial({ color: "blue" }));
  cz.position.z = 1;
  group.add(cz);

  return group;
}
