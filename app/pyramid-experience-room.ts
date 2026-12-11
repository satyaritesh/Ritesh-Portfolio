import { BoxGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, PointLight, type Material, type Texture } from "three";
import { experienceStairs, experienceWall } from "./experience";
import { buildFlames, buildSconces } from "./pyramid-fire";

export function buildExperienceRoom(
  wallArt: Texture | null,
  surfaces: { floor: Material; side: Material; ceiling: Material; trim: Material },
) {
  const room = new Group();
  const geometry: (BoxGeometry | PlaneGeometry)[] = [];
  const { startZ, count, tread, rise } = experienceStairs;
  const { x, z, width, height, baseY } = experienceWall;

  function block(w: number, h: number, d: number, px: number, py: number, pz: number, material: Material) {
    const shape = new BoxGeometry(w, h, d);
    geometry.push(shape);
    const mesh = new Mesh(shape, material);
    mesh.position.set(px, py, pz);
    room.add(mesh);
  }

  for (let i = 0; i < count; i++) {
    const top = (i + 1) * rise;
    const stepZ = startZ - tread * (i + .5);
    block(3.83, top + .14, tread + .004, 0, (top - .14) / 2, stepZ, surfaces.floor);
    block(3.83, .039, .076, 0, top - .0195, stepZ + tread * .44, surfaces.trim);
  }

  const landingStart = startZ - count * tread;
  const back = z - width / 2 - .32;
  const landingDepth = landingStart - back;
  const landingZ = (landingStart + back) / 2;
  const roomWidth = x + 2.05;
  const roomCenterX = (x - 2.05) / 2;
  const wallHeight = baseY + height;
  block(roomWidth, .25, landingDepth, roomCenterX, baseY - .125, landingZ, surfaces.floor);
  block(roomWidth + .15, .25, landingDepth + .12, roomCenterX, wallHeight + .125, landingZ, surfaces.ceiling);
  block(3.8, .26, startZ - landingStart + .24, 0, 3.59 + baseY, (startZ + landingStart) / 2, surfaces.ceiling);
  const stairWallStart = startZ + .16;
  block(.26, wallHeight, stairWallStart - back, -1.98, wallHeight / 2, (stairWallStart + back) / 2, surfaces.side);
  block(.26, 4.77, startZ - landingStart + .22, 1.99, 2.385, (startZ + landingStart) / 2, surfaces.side);
  const chamberEnd = 1.98;
  block(x - chamberEnd, height, .28, (x + chamberEnd) / 2, baseY + height / 2, back, surfaces.side);
  block(x - 1.92, height, .23, (x + 1.92) / 2, baseY + height / 2, landingStart, surfaces.side);
  block(.28, height, width + .3, x + .14, baseY + height / 2, z, surfaces.side);

  const artwork = new MeshBasicMaterial({ map: wallArt, color: wallArt ? "#ddbc9b" : "#553828" });
  const plane = new PlaneGeometry(width, height);
  geometry.push(plane);
  const wall = new Mesh(plane, artwork);
  wall.position.set(x - .008, baseY + height / 2, z);
  wall.rotation.y = -Math.PI / 2;
  room.add(wall);

  const bowls = [
    { across: .133, down: .376 },
    { across: .878, down: .376 },
  ];
  const flames = buildFlames(bowls.map(({ across, down }) => ({
    x: (across - .5) * width, y: (1 - down) * height,
    z: 0, width: .67, height: 1.02,
  })));
  flames.mesh.position.set(x - .035, baseY, z);
  flames.mesh.rotation.y = -Math.PI / 2;
  room.add(flames.mesh);

  const compactTorches = [-1, 1].map(() => {
    const sconce = buildSconces([{ x: x - .29, z: 0, side: 1 }]);
    sconce.group.position.y = baseY + 1.1;
    sconce.group.visible = false;
    room.add(sconce.group);
    return sconce;
  });

  const lighting = new Group();
  const stairLight = new PointLight(0xffb06b, 34, 9, 2);
  stairLight.position.set(.95, 3.05, startZ - 1.85);
  lighting.add(stairLight);
  const landingLight = new PointLight(0xffb569, 27, 10, 2);
  landingLight.position.set(2.30, 4.05, z);
  lighting.add(landingLight);
  const fireLights = [-1, 1].map((side) => {
    const light = new PointLight(0xffa24f, 13, 5.1, 2);
    light.position.set(x - .54, baseY + 3.07, z + side * 2.94);
    lighting.add(light);
    return light;
  });
  room.add(lighting);

  function resize(compact: boolean, visibleWidth: number) {
    flames.mesh.visible = !compact;
    const edge = visibleWidth * .452;
    compactTorches.forEach((torch, index) => {
      torch.group.visible = compact;
      torch.group.scale.set(1, .78, .42);
      torch.group.position.z = z + (index === 0 ? -edge : edge);
      fireLights[index].position.z = z + (index === 0 ? -(compact ? edge : 2.94) : compact ? edge : 2.94);
    });
  }

  function flicker(seconds: number) {
    flames.flicker(seconds);
    compactTorches.forEach((torch) => torch.flicker(seconds));
    fireLights.forEach((light, index) => {
      light.intensity = 13 * (1 + Math.sin(seconds * 8.2 + index * 3.2) * .13 + Math.sin(seconds * 13 + index) * .055);
    });
  }

  function dispose() {
    artwork.dispose();
    flames.dispose();
    compactTorches.forEach((torch) => torch.dispose());
    geometry.forEach((shape) => shape.dispose());
  }

  return { room, lighting, resize, flicker, dispose };
}
