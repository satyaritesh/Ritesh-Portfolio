import {
  BoxGeometry, BufferGeometry, CanvasTexture, CylinderGeometry, ExtrudeGeometry, Group, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, MeshPhongMaterial, PlaneGeometry, PointLight, Shape,
  SRGBColorSpace, type Material, type Texture,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { stationOffset, techGroups, techRoomCenter, techTableX, techTableY } from "./tech-stack";
import { buildFlames } from "./pyramid-fire";

const rightAngle = Math.PI / 2;
const tableZ = techRoomCenter.x - techTableX;
const tableWidth = 11.86;

function dagger() {
  const shape = new Shape();
  shape.moveTo(0, .43);
  shape.quadraticCurveTo(.134, .30, .125, -.045);
  shape.lineTo(.19, -.07);
  shape.lineTo(.18, -.13);
  shape.lineTo(.066, -.15);
  shape.lineTo(.05, -.35);
  shape.quadraticCurveTo(0, -.42, -.055, -.35);
  shape.lineTo(-.067, -.15);
  shape.lineTo(-.18, -.13);
  shape.lineTo(-.19, -.07);
  shape.lineTo(-.126, -.043);
  shape.quadraticCurveTo(-.119, .285, 0, .43);
  return shape;
}

function sickle() {
  const shape = new Shape();
  shape.moveTo(-.045, -.41);
  shape.lineTo(.048, -.41);
  shape.lineTo(.046, -.14);
  shape.quadraticCurveTo(.30, .09, .18, .41);
  shape.quadraticCurveTo(.125, .29, -.025, .24);
  shape.quadraticCurveTo(-.205, .12, -.10, -.14);
  shape.lineTo(-.066, -.17);
  shape.closePath();
  return shape;
}

function shield() {
  const shape = new Shape();
  shape.moveTo(0, -.29);
  shape.quadraticCurveTo(-.218, -.145, -.214, .14);
  shape.quadraticCurveTo(-.214, .271, 0, .292);
  shape.quadraticCurveTo(.214, .271, .214, .14);
  shape.quadraticCurveTo(.218, -.145, 0, -.29);
  return shape;
}

export function buildTechRoom(stone: Texture, reference: Texture | null, artwork: Texture | null) {
  const room = new Group();
  room.position.set(techRoomCenter.x, 0, techRoomCenter.z);
  room.rotation.y = -rightAngle;
  const materials: Material[] = [];
  const geometry: BufferGeometry[] = [];
  const textures: Texture[] = [];
  const batch = new Map<Material, BufferGeometry[]>();

  function add(shape: BufferGeometry, surface: Material, x: number, y: number, z: number, tilt = 0, turn = 0) {
    const mesh = new Mesh(shape, surface);
    mesh.position.set(x, y, z);
    mesh.rotation.set(tilt, turn, 0, "YXZ");
    mesh.updateMatrix();
    const transformed = shape.index ? shape.toNonIndexed() : shape.clone();
    transformed.applyMatrix4(mesh.matrix);
    const parts = batch.get(surface) ?? [];
    if (!batch.has(surface)) batch.set(surface, parts);
    parts.push(transformed);
  }

  function box(width: number, height: number, depth: number, surface: Material, x: number, y: number, z: number) {
    const shape = new BoxGeometry(width, height, depth);
    add(shape, surface, x, y, z);
    shape.dispose();
  }

  function grain(textile: boolean) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const context = canvas.getContext("2d");
    if (context) {
      const image = context.createImageData(256, 256);
      let seed = 317;
      for (let y = 0; y < 256; y++) {
        for (let x = 0; x < 256; x++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          const random = (seed >>> 24) / 255;
          const mottling = Math.sin(x * .087 + Math.sin(y * .075)) * Math.cos(y * .061 + x * .067);
          const fiber = textile ? Math.sin(y * 1.9 + .4 * Math.sin(x * .06)) * 13 : mottling * 18;
          const value = 213 + fiber + (random - .5) * (textile ? 34 : 55);
          const i = (y * 256 + x) * 4;
          image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
          image.data[i + 3] = 255;
        }
      }
      context.putImageData(image, 0, 0);
    }
    const texture = new CanvasTexture(canvas);
    textures.push(texture);
    return texture;
  }

  const metalGrain = grain(false);
  const textileGrain = grain(true);
  const limestone = new MeshLambertMaterial({ color: "#ad7c51", map: stone });
  const paving = new MeshLambertMaterial({ color: "#896547", map: stone });
  const backdrop = new MeshBasicMaterial({ map: artwork, color: artwork ? "#e6bc98" : "#352315" });
  const cloth = new MeshPhongMaterial({ color: "#47201c", map: textileGrain, bumpMap: textileGrain, bumpScale: .012, shininess: 7 });
  const agedGold = new MeshPhongMaterial({
    color: "#8c6335", map: metalGrain, bumpMap: metalGrain, bumpScale: .018, specular: "#e6b577", shininess: 39,
  });
  const brightGold = new MeshPhongMaterial({ color: "#bf8a46", map: metalGrain, specular: "#ffddab", shininess: 54 });
  const darkBronze = new MeshPhongMaterial({
    color: "#5c3c2c", map: metalGrain, bumpMap: metalGrain, bumpScale: .021, specular: "#bf9469", shininess: 34,
  });
  const burnishedSteel = new MeshPhongMaterial({
    color: "#8a867a", map: metalGrain, bumpMap: metalGrain, bumpScale: .014, specular: "#ffe6b5", shininess: 63,
  });
  materials.push(limestone, paving, backdrop, cloth, agedGold, brightGold, darkBronze, burnishedSteel);

  box(13.7, .27, 12.40, paving, 0, -.14, .06);
  box(.35, 5.67, 11.95, limestone, -6.84, 2.83, .09);
  box(.35, 5.67, 11.95, limestone, 6.84, 2.83, .09);
  box(13.7, .30, 12.1, paving, 0, 5.75, .07);
  box(5.58, 5.65, .48, limestone, -4.28, 2.82, 5.69);
  box(5.58, 5.65, .48, limestone, 4.28, 2.82, 5.69);
  box(3.05, 2.82, .52, limestone, 0, 4.19, 5.69);
  const rear = new PlaneGeometry(13.65, 5.68);
  add(rear, backdrop, 0, 2.84, -5.84);
  rear.dispose();

  for (const side of [-1, 1]) {
    box(.64, 4.95, .72, limestone, side * 6.51, 2.48, -4.87);
    box(.84, .29, .83, limestone, side * 6.51, .15, -4.87);
    box(.45, 3.0, .56, limestone, side * 1.53, 1.51, 5.59);
  }
  box(tableWidth, .24, 2.22, limestone, 0, .70, tableZ);
  for (const x of [-4.45, 0, 4.45]) {
    box(.56, .76, 1.58, limestone, x, .38, tableZ);
    box(.76, .18, 1.84, paving, x, .12, tableZ);
  }
  box(tableWidth - .08, .105, 2.14, cloth, 0, techTableY - .056, tableZ);
  box(tableWidth, .035, .029, agedGold, 0, techTableY - .031, tableZ + 1.11);
  for (const side of [-1, 1]) {
    box(tableWidth - .16, .013, .025, brightGold, 0, techTableY, tableZ + side * .965);
  }

  if (reference) {
    const runner = reference.clone();
    runner.repeat.set(.60, .115);
    runner.offset.set(.202, .089);
    textures.push(runner);
    const textile = new MeshPhongMaterial({ map: runner, color: "#af785c", shininess: 9 });
    materials.push(textile);
    const apron = new PlaneGeometry(tableWidth - .14, .43);
    add(apron, textile, 0, .679, tableZ + 1.115);
    apron.dispose();
  }

  const marks = document.createElement("canvas");
  marks.width = marks.height = 1024;
  const context = marks.getContext("2d");
  const markMap = new CanvasTexture(marks);
  markMap.colorSpace = SRGBColorSpace;
  textures.push(markMap);
  const markSurface = new MeshBasicMaterial({ map: markMap, transparent: true, depthWrite: false, alphaTest: .03 });
  const shadow = document.createElement("canvas");
  shadow.width = shadow.height = 64;
  const shadowContext = shadow.getContext("2d");
  if (shadowContext) {
    const gradient = shadowContext.createRadialGradient(32, 32, 7, 32, 32, 32);
    gradient.addColorStop(0, "#130701de");
    gradient.addColorStop(.57, "#13070188");
    gradient.addColorStop(1, "#13070100");
    shadowContext.fillStyle = gradient;
    shadowContext.fillRect(0, 0, 64, 64);
  }
  const shadowMap = new CanvasTexture(shadow);
  const shadowSurface = new MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false, opacity: .85 });
  textures.push(shadowMap);
  materials.push(shadowSurface);
  materials.push(markSurface);
  const relief = [shield(), dagger(), sickle()].map((shape) => new ExtrudeGeometry(shape, {
    depth: .029, bevelEnabled: true, bevelThickness: .008, bevelSize: .010, bevelSegments: 2, curveSegments: 16,
  }));
  const rim = new CylinderGeometry(.131, .137, .020, 28);
  const boss = new CylinderGeometry(.111, .116, .012, 28);
  const rivet = new CylinderGeometry(.014, .019, .012, 7);
  const contactShadow = new PlaneGeometry(.65, 1.06);
  let markIndex = 0;
  techGroups.forEach(({ tools }, index) => {
    const station = stationOffset(index);
    tools.forEach((tool, item) => {
      const pair = Math.min(tools.length - Math.floor(item / 2) * 2, 2);
      const x = station + (pair === 1 ? 0 : (item % 2 === 0 ? -.28 : .28));
      const z = tableZ + (tools.length <= 2 ? 0 : item < 2 ? -.49 : .40);
      const kind = (item + index) % relief.length;
      const angle = (item % 2 === 0 ? -.17 : .12) + (kind === 2 ? .06 : 0);
      const body = [darkBronze, burnishedSteel, agedGold][kind];
      add(contactShadow, shadowSurface, x + .023, techTableY + .0005, z + .038, -rightAngle, angle);
      add(relief[kind], body, x, techTableY + .014, z, -rightAngle, angle);
      const markZ = z - .010;
      add(rim, brightGold, x, techTableY + .058, markZ);
      add(boss, agedGold, x, techTableY + .073, markZ);
      for (const side of [-1, 1]) add(rivet, brightGold, x + side * .113, techTableY + .074, markZ);

      if (!context) return;
      const column = markIndex % 8;
      const row = Math.floor(markIndex++ / 8);
      const cell = 128;
      context.save();
      context.translate(column * cell + 64, row * cell + 64);
      function engrave(dx: number, dy: number, color: string) {
        if (!context) return;
        context.save();
        context.translate(dx, dy);
        context.fillStyle = color;
        if (tool.path) {
          context.translate(-43, -43);
          context.scale(86 / 24, 86 / 24);
          context.fill(new Path2D(tool.path));
        } else {
          context.font = `bold ${tool.monogram === "λ" ? 88 : 34}px Georgia`;
          context.textAlign = "center";
          context.textBaseline = "middle";
          context.fillText(tool.monogram ?? tool.name, 0, 0, 104);
        }
        context.restore();
      }
      engrave(1.3, 2.8, "#ffdea0");
      engrave(0, -.8, "#231208");
      context.restore();

      const badge = new PlaneGeometry(.225, .225);
      const uv = badge.attributes.uv;
      for (let vertex = 0; vertex < uv.count; vertex++) {
        uv.setXY(vertex, (column + uv.getX(vertex)) / 8, 1 - (row + 1 - uv.getY(vertex)) / 8);
      }
      add(badge, markSurface, x, techTableY + .081, markZ, -rightAngle);
      badge.dispose();
    });
  });
  markMap.needsUpdate = true;
  for (const shape of [...relief, rim, boss, rivet, contactShadow]) shape.dispose();

  for (const [surface, parts] of batch) {
    const merged = mergeGeometries(parts);
    parts.forEach((part) => part.dispose());
    if (!merged) continue;
    geometry.push(merged);
    room.add(new Mesh(merged, surface));
  }

  function addLight(x: number, y: number, z: number, color: number, intensity: number, distance: number) {
    const light = new PointLight(color, intensity, distance, 2);
    light.position.set(x, y, z);
    room.add(light);
  }
  addLight(0, 2.81, 3.75, 0xffba77, 30, 9);
  addLight(0, 4.46, -2, 0xffd9a1, 48, 11);
  addLight(-4.7, 2.42, .72, 0xffbe76, 33, 9);
  addLight(4.7, 2.42, .72, 0xffbe76, 35, 9);
  const lamp = new PointLight(0xffc979, 0, 4.5, 2);
  lamp.position.set(0, 2.55, tableZ + 1.1);
  room.add(lamp);

  // The rear wall plate contains the four bronze bowls. Place the flames at their rims.
  const bowlFlames = buildFlames([
    [.013, .725], [.223, .673], [.778, .673], [.985, .725],
  ].map(([x, y]) => ({
    x: (x - .5) * 13.65, y: (1 - y) * 5.68, z: -5.811,
    width: .62, height: .70,
  })));
  room.add(bowlFlames.mesh);

  function illuminate(station: number, lean: number) {
    lamp.position.x = stationOffset(station);
    lamp.intensity = 8.5 * lean;
  }

  function dispose() {
    bowlFlames.dispose();
    geometry.forEach((shape) => shape.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
  }
  return { room, illuminate, flicker: bowlFlames.flicker, dispose };
}
