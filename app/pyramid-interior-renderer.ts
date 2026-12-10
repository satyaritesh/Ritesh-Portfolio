import {
  AmbientLight, BoxGeometry, Color, FogExp2, Mesh, MeshLambertMaterial, PerspectiveCamera,
  PlaneGeometry, PointLight, RepeatWrapping, Scene, SRGBColorSpace, Texture, TextureLoader,
  WebGLRenderer,
} from "three";
import { mountWallProjection } from "./pyramid-wall-projection";
import { buildTechRoom } from "./pyramid-tech-room";
import { stationOffset, techRoomCenter, techTableX, techTableY } from "./tech-stack";

const halfTurn = Math.PI / 2;
const floorY = 0;
const ceilingY = 3.45;
const doorwayZ = -3.65;
const chamberLeft = -4.5;
const chamberRight = 2.9;
const secondDoorwayZ = -13.4;
const readingZ = -8.43;
const inscriptionX = chamberLeft + .027;

function unit(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smooth(value: number) {
  const t = unit(value);
  return t * t * (3 - 2 * t);
}

export async function buildPyramidInterior(canvas: HTMLCanvasElement, about: HTMLElement) {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power" });
  if (!context) return null;

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  scene.background = new Color("#160e09");
  scene.fog = new FogExp2("#24180e", 0.043);
  const camera = new PerspectiveCamera(49, 1, 0.045, 48);
  const wallProjection = mountWallProjection(about, inscriptionX, readingZ);
  const loader = new TextureLoader();
  const [stoneResult, inscriptionResult, referenceResult, chamberResult] = await Promise.allSettled([
    loader.loadAsync("/scene/pyramid-masonry.webp"),
    loader.loadAsync("/scene/about-wall.webp"),
    loader.loadAsync("/scene/tech-stack-reference.webp"),
    loader.loadAsync("/scene/tech-chamber.webp"),
  ]);
  const reference = referenceResult.status === "fulfilled" ? referenceResult.value : null;
  const chamber = chamberResult.status === "fulfilled" ? chamberResult.value : null;
  if (stoneResult.status !== "fulfilled" || inscriptionResult.status !== "fulfilled") {
    if (stoneResult.status === "fulfilled") stoneResult.value.dispose();
    if (inscriptionResult.status === "fulfilled") inscriptionResult.value.dispose();
    reference?.dispose();
    chamber?.dispose();
    renderer.dispose();
    return null;
  }
  const stone = stoneResult.value;
  const inscription = inscriptionResult.value;
  const textures: Texture[] = [stone, inscription];
  if (reference) textures.push(reference);
  if (chamber) textures.push(chamber);
  const materials: MeshLambertMaterial[] = [];
  const geometry: (BoxGeometry | PlaneGeometry)[] = [];

  for (const texture of textures) {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  }

  // Stone color comes from the texture. This keeps the cut between the hall and room consistent.
  function material(repeatX: number, repeatY: number, tint: string) {
    const map = stone.clone();
    map.wrapS = map.wrapT = RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    textures.push(map);
    const surface = new MeshLambertMaterial({ map, color: tint });
    materials.push(surface);
    return surface;
  }
  const side = material(3.5, 1.16, "#e2c195");
  const distantSide = material(3, 1.08, "#d0a577");
  const stoneTrim = material(1.15, 1, "#d6ac79");
  const floor = material(2.7, 10.7, "#b39170");
  const ceiling = material(2.6, 10.2, "#81684f");
  const corridorEnd = material(1.4, 1, "#674c3a");
  inscription.repeat.set(0.83, 0.84);
  inscription.offset.set(0.063, 0.065);
  const engraved = new MeshLambertMaterial({ map: inscription, color: "#f1cb99" });
  materials.push(engraved);

  function slab(width: number, height: number, depth: number, x: number, y: number, z: number, surface: MeshLambertMaterial) {
    const shape = new BoxGeometry(width, height, depth);
    geometry.push(shape);
    const mesh = new Mesh(shape, surface);
    mesh.position.set(x, y, z);
    scene.add(mesh);
  }

  function facing(width: number, height: number, x: number, y: number, z: number, rotation: number, surface: MeshLambertMaterial) {
    const shape = new PlaneGeometry(width, height);
    geometry.push(shape);
    const mesh = new Mesh(shape, surface);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotation;
    scene.add(mesh);
  }

  const floorWidth = chamberRight - chamberLeft + .6;
  const floorX = (chamberLeft + chamberRight) / 2;
  slab(floorWidth, .25, 41, floorX, floorY - .125, -12.6, floor);
  slab(floorWidth, .26, 41, floorX, ceilingY + .13, -12.6, ceiling);
  slab(.27, ceilingY, 11.1, -2.07, ceilingY / 2, 1.09, side);
  slab(.27, ceilingY, 11.1, 2.07, ceilingY / 2, 1.09, side);
  slab(.3, ceilingY, 9.5, chamberLeft - .15, ceilingY / 2, -8.95, distantSide);
  slab(.3, ceilingY, 9.5, chamberRight + .15, ceilingY / 2, -8.95, distantSide);
  slab(3.32, ceilingY, .68, -2.87, ceilingY / 2, secondDoorwayZ, distantSide);
  slab(1.72, ceilingY, .68, 2.07, ceilingY / 2, secondDoorwayZ, distantSide);
  slab(2.46, .93, .69, .02, 2.985, secondDoorwayZ, stoneTrim);
  slab(2.43, ceilingY, .4, -3.26, ceilingY / 2, -4.57, stoneTrim);
  slab(1.02, ceilingY, .4, 2.54, ceilingY / 2, -4.57, stoneTrim);
  facing(8.26, 3.43, chamberLeft + .012, 1.72, -8.61, halfTurn, engraved);

  for (const sideOfDoor of [-1, 1]) {
    slab(.88, 2.66, .82, sideOfDoor * 1.54, 1.33, doorwayZ, stoneTrim);
    slab(.17, 2.56, .2, sideOfDoor * 1.22, 1.28, doorwayZ + .43, stoneTrim);
    slab(.18, 3.15, .35, sideOfDoor * 1.92, 1.575, -1.55, stoneTrim);
    slab(.44, 2.54, .63, .02 + sideOfDoor * 1.37, 1.27, secondDoorwayZ + .33, stoneTrim);
    slab(.17, 2.51, .20, .02 + sideOfDoor * 1.19, 1.255, secondDoorwayZ + .68, stoneTrim);
    slab(.39, 2.68, .64, sideOfDoor * 1.56, 1.34, -21.05, stoneTrim);
    slab(.72, 2.56, .37, 1.88, 1.28, techRoomCenter.z + sideOfDoor * 1.51, stoneTrim);
  }
  slab(.30, ceilingY, 18.75, -1.91, ceilingY / 2, -23.02, side);
  slab(.30, ceilingY, 10.37, 1.91, ceilingY / 2, -18.82, side);
  slab(.30, ceilingY, 5.55, 1.91, ceilingY / 2, -29.72, side);
  slab(.73, .92, 3.43, 1.88, 2.99, techRoomCenter.z, stoneTrim);
  slab(.69, .09, 3.02, 1.90, .045, techRoomCenter.z, stoneTrim);
  slab(4.15, .82, .84, 0, 3.07, doorwayZ, stoneTrim);
  slab(2.33, .14, .82, 0, .07, doorwayZ, stoneTrim);
  slab(4.07, .37, .45, 0, 3.26, -1.55, stoneTrim);
  slab(3.27, .33, .64, .02, 2.70, secondDoorwayZ + .32, stoneTrim);
  slab(2.44, .09, .93, .02, .045, secondDoorwayZ + .08, stoneTrim);
  slab(3.78, .79, .65, 0, 3.075, -21.05, stoneTrim);
  slab(2.74, .045, .63, 0, .0225, -21.05, stoneTrim);
  slab(3.8, ceilingY, .30, 0, ceilingY / 2, -32.46, corridorEnd);

  const light = (x: number, y: number, z: number, power: number, range: number) => {
    const source = new PointLight(0xffb66c, power, range, 2);
    source.position.set(x, y, z);
    scene.add(source);
  };
  scene.add(new AmbientLight(0xf5d8b6, 0.62));
  light(-.93, 2.45, 1.2, 17, 12);
  light(.68, 2.3, -3.14, 22, 13);
  light(-2.42, 2.55, -7.62, 43, 13);
  light(.87, 2.65, -12.02, 15, 9);
  light(-.60, 2.54, -17.16, 18, 10);
  light(.38, 2.26, -22.08, 17, 10);
  const techRoom = buildTechRoom(stone, reference, chamber);
  scene.add(techRoom.room);

  let lastRendered = -1;

  function resize(width: number, height: number) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35, 1750 / Math.max(width, height)));
    renderer.setSize(width, height, false);
    const focusX = camera.aspect < .8 ? -.38 : -.12;
    wallProjection.measure(width, height, focusX - inscriptionX, camera.fov);
    lastRendered = -1;
  }

  function render(scroll: number) {
    const station = Math.floor(Math.max(0, scroll - 3));
    const scan = station + smooth((Math.max(0, scroll - 3) - station - .16) / .68);
    const progress = scroll > 3 ? 3 + scan : scroll > .88 && scroll < 1.19 ? .88 : scroll;
    if (progress === lastRendered) return;
    lastRendered = progress;
    // Walk in a straight line first. The shoulder and head motion follow distance traveled.
    const walk = unit(progress / 0.54);
    const turn = smooth((progress - .56) / .32);
    const faceForward = smooth((progress - 1.19) / .36);
    const onward = smooth((progress - 1.55) / .45);
    const stepEnvelope = smooth(walk / .1) * (1 - smooth((walk - .87) / .13))
      + smooth(onward / .13) * (1 - smooth((onward - .85) / .15));
    const footfall = (walk * 9 + onward * 9) * Math.PI;
    const lookLeft = turn - faceForward;
    const narrow = camera.aspect < .8;
    camera.position.set(
      Math.sin(footfall * .5) * .055 * stepEnvelope - lookLeft * (narrow ? .38 : .12),
      1.59 + Math.sin(footfall) * .027 * stepEnvelope,
      4.65 - 11.83 * walk - turn * 1.25 - faceForward * .48 - onward * 9.73,
    );
    camera.rotation.set(-.031 + .025 * lookLeft, halfTurn * lookLeft,
      Math.sin(footfall * .5) * .009 * stepEnvelope, "YXZ");
    if (progress > 2) {
      const approach = smooth((progress - 2) / .37);
      const lookRight = smooth((progress - 2.37) / .22);
      const enter = smooth((progress - 2.56) / .30);
      const lean = smooth((progress - 2.79) / .21);
      const gait = Math.sin((approach * 7 + enter * 6) * Math.PI);
      const walking = Math.sin(approach * Math.PI) + Math.sin(enter * Math.PI);
      const focusX = narrow ? 6.06 : 6.73;
      const focusY = narrow ? 2.55 : 2.36;
      const pitch = Math.atan2(focusY - techTableY - .11, techTableX - focusX);
      techRoom.illuminate(scan, lean);
      camera.position.set(
        5.3 * enter + (focusX - 5.3) * lean,
        1.59 + (focusY - 1.59) * lean + gait * .026 * walking,
        -18.64 + (techRoomCenter.z + 18.64) * approach + stationOffset(scan) * lean,
      );
      camera.rotation.set(-.031 - (pitch - .031) * lean, -halfTurn * lookRight, gait * walking * .006, "YXZ");
    }
    techRoom.room.visible = progress >= 2.10;
    if (progress <= 2) techRoom.illuminate(0, 0);
    renderer.render(scene, camera);
    wallProjection.render(camera, camera.position.z < doorwayZ - 1.04 && camera.position.z > secondDoorwayZ);
  }

  function dispose() {
    for (const shape of geometry) shape.dispose();
    for (const surface of materials) surface.dispose();
    for (const texture of textures) texture.dispose();
    techRoom.dispose();
    renderer.dispose();
  }

  return { resize, render, dispose };
}
