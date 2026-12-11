import { BoxGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, type Material, type Texture } from "three";
import { certificationGallery, certificationHallEnd } from "./certifications";
import { experienceWall } from "./experience";
import { buildFlames, buildSconces } from "./pyramid-fire";

export function buildCertificationRoom(surfaces: { floor: Material; side: Material; ceiling: Material; trim: Material }) {
  const room = new Group();
  const lighting = new Group();
  room.add(lighting);
  const geometry: (BoxGeometry | PlaneGeometry)[] = [];
  const { x, z, width, height } = certificationGallery;
  const { baseY } = experienceWall;
  const hallStart = experienceWall.z - experienceWall.width / 2 - .32;
  const hallEnd = certificationHallEnd;
  const hallHeight = experienceWall.height;
  const doorwayHalf = 1.45;
  const doorHeight = 3.11;
  const left = -2;
  const roomDepth = left - x;

  function block(w: number, h: number, d: number, px: number, py: number, pz: number, material: Material) {
    const shape = new BoxGeometry(w, h, d);
    geometry.push(shape);
    const mesh = new Mesh(shape, material);
    mesh.position.set(px, py, pz);
    room.add(mesh);
  }

  const hallMiddle = (hallStart + hallEnd) / 2;
  block(4, .25, hallStart - hallEnd, 0, baseY - .125, hallMiddle, surfaces.floor);
  block(4.2, .25, hallStart - hallEnd, 0, baseY + hallHeight + .125, hallMiddle, surfaces.ceiling);
  block(.28, hallHeight, hallStart - hallEnd, 1.98, baseY + hallHeight / 2, hallMiddle, surfaces.side);

  const nearJamb = z + doorwayHalf;
  const farJamb = z - doorwayHalf;
  block(.28, hallHeight, hallStart - nearJamb, left, baseY + hallHeight / 2, (hallStart + nearJamb) / 2, surfaces.side);
  block(.28, hallHeight, farJamb - hallEnd, left, baseY + hallHeight / 2, (farJamb + hallEnd) / 2, surfaces.side);
  for (const offset of [-doorwayHalf, doorwayHalf]) {
    block(.70, doorHeight, .48, left, baseY + doorHeight / 2, z + offset, surfaces.trim);
    block(.79, .19, .54, left, baseY + .095, z + offset, surfaces.trim);
  }
  block(.72, hallHeight - doorHeight, doorwayHalf * 2 + .48, left, baseY + (hallHeight + doorHeight) / 2, z, surfaces.side);
  block(.80, .43, doorwayHalf * 2 + .54, left, baseY + doorHeight + .135, z, surfaces.trim);
  block(.70, .044, doorwayHalf * 2 - .36, left, baseY + .022, z, surfaces.trim);

  const roomCenter = (left + x) / 2;
  block(roomDepth, .25, width + .42, roomCenter, baseY - .125, z, surfaces.floor);
  block(roomDepth, .25, width + .42, roomCenter, baseY + height + .125, z, surfaces.ceiling);
  block(.25, height, width + .35, x - .125, baseY + height / 2, z, surfaces.side);
  for (const side of [-1, 1]) {
    const edge = z + side * (width / 2 + .16);
    block(roomDepth, height, .29, roomCenter, baseY + height / 2, edge, surfaces.side);
    const nearCorner = side < 0 ? hallEnd : hallStart;
    block(.28, height, Math.abs(edge - nearCorner), left - .15, baseY + height / 2, (edge + nearCorner) / 2, surfaces.side);
  }

  const backing = new MeshBasicMaterial({ color: "#57371f" });
  const plane = new PlaneGeometry(width, height);
  geometry.push(plane);
  const wall = new Mesh(plane, backing);
  wall.position.set(x + .01, baseY + height / 2, z);
  wall.rotation.y = Math.PI / 2;
  wall.visible = false;
  room.add(wall);
  const braziers = buildFlames([.104, .895].map((across) => ({
    x: (across - .5) * width, y: height * .291, z: 0, width: .94, height: 1.27,
  })));
  braziers.mesh.position.set(x + .035, baseY, z);
  braziers.mesh.rotation.y = Math.PI / 2;
  braziers.mesh.visible = false;
  room.add(braziers.mesh);

  const lamp = new PointLight(0xffb166, 28, 8, 2);
  lamp.position.set(1.55, baseY + 2.36, z + 1.55);
  const warmRoom = new PointLight(0xffb46c, 42, 12, 2);
  warmRoom.position.set(-5.8, baseY + 3.1, z);
  lighting.add(lamp, warmRoom);
  const sconce = buildSconces([{ x: 1.56, z: z + 1.55, side: 1 }]);
  sconce.group.position.y = baseY;
  lighting.add(sconce.group);

  let desktopArt: Texture | undefined;
  let mobileArt: Texture | undefined;
  let mobile = false;

  function applyArt() {
    const artwork = mobile ? mobileArt : desktopArt;
    if (!artwork || backing.map === artwork) return;
    backing.map = artwork;
    backing.color.set("#ecd2b0");
    backing.needsUpdate = true;
    wall.visible = true;
    braziers.mesh.visible = true;
  }

  function setArt(artwork: Texture, forMobile: boolean) {
    if (forMobile) mobileArt = artwork;
    else desktopArt = artwork;
    applyArt();
  }

  function setMobile(forMobile: boolean) {
    mobile = forMobile;
    applyArt();
  }

  function flicker(time: number) {
    sconce.flicker(time);
    braziers.flicker(time);
    lamp.intensity = 28 * (1 + Math.sin(time * 9.6) * .11 + Math.sin(time * 15.1) * .05);
  }

  function dispose() {
    geometry.forEach((shape) => shape.dispose());
    backing.dispose();
    sconce.dispose();
    braziers.dispose();
  }

  return { room, lighting, setArt, setMobile, flicker, dispose };
}
