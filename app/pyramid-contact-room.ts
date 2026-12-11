import { BoxGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, type Material, type Texture } from "three";
import { certificationHallEnd } from "./certifications";
import { contactExit } from "./contact";
import { experienceWall } from "./experience";
import { buildFlames, buildSconces } from "./pyramid-fire";

export function buildContactRoom(surfaces: { floor: Material; side: Material; ceiling: Material; trim: Material }) {
  const room = new Group();
  const lighting = new Group();
  room.add(lighting);
  const geometry: (BoxGeometry | PlaneGeometry)[] = [];
  const { z, width, height } = contactExit;
  const { baseY, height: hallHeight } = experienceWall;
  const gateway = certificationHallEnd - .95;
  const neckLength = certificationHallEnd - gateway;
  const neckCenter = (certificationHallEnd + gateway) / 2;
  const chamberLength = gateway - z;
  const chamberCenter = (gateway + z) / 2;

  function block(w: number, h: number, d: number, px: number, py: number, pz: number, material: Material) {
    const shape = new BoxGeometry(w, h, d);
    geometry.push(shape);
    const mesh = new Mesh(shape, material);
    mesh.position.set(px, py, pz);
    room.add(mesh);
  }

  block(4, .25, neckLength, 0, baseY - .125, neckCenter, surfaces.floor);
  block(4.2, .25, neckLength, 0, baseY + hallHeight + .125, neckCenter, surfaces.ceiling);
  block(width + .42, .25, chamberLength, 0, baseY - .125, chamberCenter, surfaces.floor);
  block(width + .42, .25, chamberLength, 0, baseY + height + .125, chamberCenter, surfaces.ceiling);
  block(width + .42, height, .25, 0, baseY + height / 2, z - .125, surfaces.side);
  for (const direction of [-1, 1]) {
    block(.28, hallHeight, neckLength, direction * 1.98, baseY + hallHeight / 2, neckCenter, surfaces.side);
    block(.32, height, chamberLength, direction * (width / 2 + .16), baseY + height / 2, chamberCenter, surfaces.side);
    block(3.96, height, .36, direction * 3.53, baseY + height / 2, gateway, surfaces.side);
    block(.39, 3.52, .52, direction * 1.56, baseY + 1.76, gateway + .11, surfaces.trim);
  }
  block(3.78, .52, .57, 0, baseY + 3.57, gateway + .10, surfaces.trim);
  block(3.17, height - 3.62, .35, 0, baseY + (height + 3.62) / 2, gateway, surfaces.side);

  const backdrop = new MeshBasicMaterial({ color: "#3c2110" });
  const plane = new PlaneGeometry(width, height);
  geometry.push(plane);
  const exit = new Mesh(plane, backdrop);
  exit.position.set(0, baseY + height / 2, z + .01);
  room.add(exit);

  const braziers = buildFlames([.064, .936].map((across) => ({
    x: (across - .5) * width, y: height * .31, z: 0, width: .88, height: 1.23,
  })));
  braziers.mesh.position.set(0, baseY, z + .035);
  braziers.mesh.visible = false;
  room.add(braziers.mesh);

  const sconce = buildSconces([{ x: -1.63, z: gateway + .63, side: -1 }]);
  sconce.group.position.y = baseY;
  lighting.add(sconce.group);
  const lantern = new PointLight(0xffad63, 24, 8, 2);
  lantern.position.set(-1.54, baseY + 2.16, gateway + .63);
  const sunlight = new PointLight(0xffc679, 78, 14, 2);
  sunlight.position.set(0, baseY + 1.55, z + 1.6);
  const floorReflection = new PointLight(0xffb379, 30, 9, 2);
  floorReflection.position.set(0, baseY + 1.26, chamberCenter + .55);
  floorReflection.visible = false;
  lighting.add(lantern, sunlight, floorReflection);

  let wideArt: Texture | undefined;
  let portraitArt: Texture | undefined;
  let portrait = false;

  function applyArt() {
    const artwork = portrait ? portraitArt : wideArt;
    if (!artwork || backdrop.map === artwork) return;
    backdrop.map = artwork;
    backdrop.color.set("#f0d4a7");
    backdrop.needsUpdate = true;
  }

  function setArt(artwork: Texture, forPortrait: boolean) {
    if (forPortrait) {
      // Keep the plaques and scarab in frame, using less of the long foreground floor.
      artwork.repeat.y = .72;
      artwork.offset.y = .20;
      portraitArt = artwork;
    } else wideArt = artwork;
    applyArt();
    braziers.mesh.visible = !portrait && Boolean(wideArt);
  }

  function setFraming(forPortrait: boolean, artworkWidth: number) {
    portrait = forPortrait;
    exit.scale.x = artworkWidth / width;
    braziers.mesh.scale.x = exit.scale.x;
    braziers.mesh.visible = !portrait && Boolean(wideArt);
    applyArt();
  }

  function flicker(time: number) {
    sconce.flicker(time);
    braziers.flicker(time);
    lantern.intensity = 24 * (1 + Math.sin(time * 9.6) * .10 + Math.sin(time * 16.1) * .06);
  }

  function setPortraitLighting(portrait: boolean) {
    floorReflection.visible = portrait;
  }

  function dispose() {
    geometry.forEach((shape) => shape.dispose());
    backdrop.dispose();
    sconce.dispose();
    braziers.dispose();
  }

  return { room, lighting, setArt, setFraming, flicker, setPortraitLighting, dispose };
}
