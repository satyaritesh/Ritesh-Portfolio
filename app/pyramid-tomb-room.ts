import {
  BoxGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  MeshPhongMaterial, PlaneGeometry, PointLight, Vector2, type BufferGeometry, type Material, type Texture,
} from "three";
import { projects, tombFrameOpening, tombFrameRail, tombOffset, tombRoomCenter, tombWallX } from "./projects";
import { buildFlames } from "./pyramid-fire";

export function buildTombRoom(stone: Texture, artwork: Texture | null, relief: Texture | null) {
  const room = new Group();
  room.position.set(tombRoomCenter.x, 0, tombRoomCenter.z);
  room.rotation.y = Math.PI / 2;
  const limestone = new MeshLambertMaterial({ map: stone, color: "#a4764e" });
  const darkStone = new MeshLambertMaterial({ map: stone, color: "#523623" });
  const bronze = new MeshPhongMaterial({ map: stone, color: "#9b692c", specular: "#fac17a", shininess: 45 });
  const velvet = new MeshLambertMaterial({ color: "#5e3325", map: stone, emissive: "#a35d3b", emissiveIntensity: .14 });
  const backdrop = new MeshBasicMaterial({ map: artwork, color: artwork ? "#e8c19f" : "#352317" });
  const pharaoh = new MeshBasicMaterial({ map: relief, alphaTest: .30, color: "#d0b79e" });
  const materials = [limestone, darkStone, bronze, velvet, backdrop, pharaoh];
  const shapes: BufferGeometry[] = [];
  const lids: Group[] = [];

  function place(shape: BufferGeometry, surface: Material, x: number, y: number, z: number, parent = room) {
    const mesh = new Mesh(shape, surface);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function box(width: number, height: number, depth: number, x: number, y: number, z: number, surface: Material, parent = room) {
    const shape = new BoxGeometry(width, height, depth);
    shapes.push(shape);
    return place(shape, surface, x, y, z, parent);
  }

  box(15.05, .32, 12.4, 0, -.168, -.08, darkStone);
  box(15.05, .30, 12.4, 0, 4.93, -.08, darkStone);
  box(.35, 4.82, 12.4, -7.34, 2.41, -.08, limestone);
  box(.35, 4.82, 12.4, 7.34, 2.41, -.08, limestone);
  for (const side of [-1, 1]) box(6.07, 4.80, .36, side * 4.55, 2.4, 5.62, limestone);
  box(3.01, 2.16, .36, 0, 3.72, 5.62, limestone);
  const panorama = new PlaneGeometry(14.78, 4.81);
  shapes.push(panorama);
  place(panorama, backdrop, 0, 2.405, -5.92);

  const plinth = new BoxGeometry(2.40, .22, 1.84);
  const column = new CylinderGeometry(.13, .18, 2.64, 15);
  const trim = new BoxGeometry(.095, 2.40, .09);
  const lid = new BoxGeometry(2.23, 2.42, .12);
  const plate = new PlaneGeometry(.93, 2.24);
  shapes.push(plinth, column, trim, lid, plate);
  const back = tombWallX - tombRoomCenter.x - .025;
  const face = back + 1.14;
  projects.forEach((_, index) => {
    const x = tombOffset(index);
    place(plinth, darkStone, x, .124, face - .40);
    box(2.37, .19, 1.32, x, 2.69, face - .60, limestone);
    box(2.24, 2.47, .19, x, 1.43, back - .096, darkStone);
    box(2.17, 1.99, .025, x, 1.43, back + .014, velvet);
    for (const side of [-1, 1]) {
      box(.12, 2.42, 1.31, x + side * 1.145, 1.432, face - .60, limestone);
      place(column, bronze, x + side * 1.169, 1.43, face + .02);
      box(2.14, tombFrameRail.thickness, .051, x, tombFrameOpening.centerY + side * tombFrameRail.verticalOffset, back + .046, bronze);
      box(tombFrameRail.thickness, 1.99, .052, x + side * tombFrameRail.horizontalOffset, tombFrameOpening.centerY, back + .047, bronze);
    }
    const pivot = new Group();
    pivot.position.set(x - 1.112, 1.43, face + .073);
    room.add(pivot);
    place(lid, darkStone, 1.112, 0, 0, pivot);
    for (const side of [-1, 1]) {
      place(trim, bronze, 1.112 + side * 1.025, 0, .077, pivot);
      box(2.06, .052, .10, 1.112, side * 1.153, .070, bronze, pivot);
    }
    if (relief) {
      place(plate, pharaoh, 1.112, 0, .077, pivot);
    } else {
      box(.72, 1.86, .20, 1.112, -.12, .16, bronze, pivot);
      place(column, bronze, 1.112, 0, .12, pivot);
    }
    lids.push(pivot);
  });

  const brazierBowl = new LatheGeometry([
    new Vector2(0, -.12), new Vector2(.14, -.11), new Vector2(.25, -.04),
    new Vector2(.36, .04), new Vector2(.36, .07), new Vector2(.29, .048), new Vector2(0, -.053),
  ], 24);
  shapes.push(brazierBowl);
  const stations = [-6.52, -3.984, -1.33, 1.33, 3.984, 6.52];
  stations.forEach((x) => {
    box(.41, .84, .43, x, .42, -.96, darkStone);
    box(.54, .10, .57, x, .83, -.96, bronze);
    place(brazierBowl, bronze, x, .99, -.96);
  });
  const flames = buildFlames(stations.map((x) => ({ x, y: 1.028, z: -.96, width: .72, height: .97, billboard: true })));
  room.add(flames.mesh);
  const lights = [-4.85, 0, 4.85].map((x) => {
    const source = new PointLight(0xffa655, 29, 8, 2);
    source.position.set(x, 2.73, 1.2);
    room.add(source);
    return source;
  });

  function pose(index: number, open: number, nextOpen: number) {
    lids.forEach((door, position) => {
      const openness = position === index ? open : position === index + 1 ? nextOpen : 0;
      door.rotation.y = -1.97 * openness;
    });
  }

  function flicker(seconds: number) {
    flames.flicker(seconds);
    lights.forEach((source, i) => {
      source.intensity = 29 + Math.sin(seconds * 9.8 + i * 2) * 2 + Math.sin(seconds * 14.6 + i) * 1.6;
    });
  }

  function dispose() {
    flames.dispose();
    shapes.forEach((shape) => shape.dispose());
    materials.forEach((material) => material.dispose());
  }
  return { room, pose, flicker, dispose };
}
