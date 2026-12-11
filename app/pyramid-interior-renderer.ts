import {
  AmbientLight, BoxGeometry, Color, FogExp2, Mesh, MeshLambertMaterial, PerspectiveCamera,
  PlaneGeometry, PointLight, RepeatWrapping, Scene, SRGBColorSpace, Texture, TextureLoader,
  WebGLRenderer,
} from "three";
import { mountWallProjection } from "./pyramid-wall-projection";
import { buildTechRoom } from "./pyramid-tech-room";
import { stationOffset, techGroups, techRoomCenter, techTableX, techTableY } from "./tech-stack";
import { buildSconces } from "./pyramid-fire";
import { buildTombRoom } from "./pyramid-tomb-room";
import { positionProjectCamera } from "./pyramid-project-camera";
import { getProjectStop, projects, tombFrameOpening, tombOffset, tombRevealProgress, tombRoomCenter } from "./projects";
import { buildExperienceRoom } from "./pyramid-experience-room";
import { positionExperienceCamera } from "./pyramid-experience-camera";
import { experienceReveal, experienceWall, experienceWallDistance } from "./experience";
import {
  certificationGallery, certificationGalleryArt, certificationMobileArt, certificationMobileMedia, certificationReveal, certificationView,
} from "./certifications";
import { positionCertificationCamera } from "./pyramid-certification-camera";
import { buildCertificationRoom } from "./pyramid-certification-room";
import { contactArtwork, contactDistance, contactExit, contactPortraitArtwork, contactPortraitMedia, contactReveal, contactWideMedia } from "./contact";
import { positionContactCamera } from "./pyramid-contact-camera";
import { buildContactRoom } from "./pyramid-contact-room";

const halfTurn = Math.PI / 2;
const floorY = 0;
const ceilingY = 3.45;
const doorwayZ = -3.65;
const chamberLeft = -4.5;
const chamberRight = 2.9;
const secondDoorwayZ = -13.4;
const readingZ = -8.43;
const inscriptionX = chamberLeft + .027;
const techEnd = 2 + techGroups.length;
const projectEnd = techEnd + projects.length;
const experienceEnd = projectEnd + 1;
const certificationEnd = experienceEnd + 1;

function unit(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smooth(value: number) {
  const t = unit(value);
  return t * t * (3 - 2 * t);
}

export async function buildPyramidInterior(canvas: HTMLCanvasElement, about: HTMLElement, project: HTMLElement, experience: HTMLElement, certifications: HTMLElement, contact: HTMLElement) {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "low-power" });
  if (!context) return null;

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.outputColorSpace = SRGBColorSpace;
  const scene = new Scene();
  scene.background = new Color("#160e09");
  scene.fog = new FogExp2("#24180e", 0.043);
  const camera = new PerspectiveCamera(49, 1, 0.045, 48);
  const wallProjection = mountWallProjection(about, inscriptionX, readingZ);
  const projectProjection = mountWallProjection(project, tombFrameOpening.planeX, tombRoomCenter.z, tombFrameOpening);
  const experienceOpening = { width: 4.56, height: 2.17, centerY: experienceWall.baseY + .472 * experienceWall.height, rightSign: 1 as const };
  const experienceProjection = mountWallProjection(experience, experienceWall.x - .021, experienceWall.z, experienceOpening);
  const gallery = certificationGallery;
  const galleryCenterY = experienceWall.baseY + gallery.height / 2;
  const galleryOpening = { width: gallery.width, height: gallery.height, centerY: galleryCenterY };
  const galleryProjection = mountWallProjection(certifications, gallery.x + .024, gallery.z, galleryOpening);
  const contactOpening = { width: contactExit.width, height: contactExit.height, centerY: experienceWall.baseY + contactExit.height / 2 };
  const contactProjection = mountWallProjection(contact, contactExit.z + .024, 0, contactOpening, "z");
  const loader = new TextureLoader();
  const [stoneResult, inscriptionResult, referenceResult, chamberResult, tombResult, lidResult, experienceResult] = await Promise.allSettled([
    loader.loadAsync("/scene/pyramid-masonry.webp"),
    loader.loadAsync("/scene/about-wall.webp"),
    loader.loadAsync("/scene/tech-stack-reference.webp"),
    loader.loadAsync("/scene/tech-chamber-unlit.webp"),
    loader.loadAsync("/scene/projects-chamber.webp"),
    loader.loadAsync("/scene/sarcophagus-relief.webp"),
    loader.loadAsync("/scene/experience-carved-wall.webp"),
  ]);
  const reference = referenceResult.status === "fulfilled" ? referenceResult.value : null;
  const chamber = chamberResult.status === "fulfilled" ? chamberResult.value : null;
  const tombBackdrop = tombResult.status === "fulfilled" ? tombResult.value : null;
  const tombLid = lidResult.status === "fulfilled" ? lidResult.value : null;
  const experienceBackdrop = experienceResult.status === "fulfilled" ? experienceResult.value : null;
  if (stoneResult.status !== "fulfilled" || inscriptionResult.status !== "fulfilled") {
    if (stoneResult.status === "fulfilled") stoneResult.value.dispose();
    if (inscriptionResult.status === "fulfilled") inscriptionResult.value.dispose();
    reference?.dispose();
    chamber?.dispose();
    tombBackdrop?.dispose();
    tombLid?.dispose();
    experienceBackdrop?.dispose();
    renderer.dispose();
    return null;
  }
  const stone = stoneResult.value;
  const inscription = inscriptionResult.value;
  const textures: Texture[] = [stone, inscription];
  if (reference) textures.push(reference);
  if (chamber) textures.push(chamber);
  if (tombBackdrop) textures.push(tombBackdrop);
  if (tombLid) textures.push(tombLid);
  if (experienceBackdrop) textures.push(experienceBackdrop);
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
    slab(.72, 2.64, .38, -1.88, 1.32, tombRoomCenter.z + sideOfDoor * 1.51, stoneTrim);
  }
  slab(.30, ceilingY, 15.61, -1.91, ceilingY / 2, -21.45, side);
  slab(.30, ceilingY, .24, -1.91, ceilingY / 2, -32.37, side);
  slab(.73, .83, 3.43, -1.88, 3.035, tombRoomCenter.z, stoneTrim);
  slab(.69, .082, 2.99, -1.90, .041, tombRoomCenter.z, stoneTrim);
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

  const lights: { source: PointLight; power: number }[] = [];
  const light = (x: number, y: number, z: number, power: number, range: number) => {
    const source = new PointLight(0xffb66c, power, range, 2);
    source.position.set(x, y, z);
    scene.add(source);
    lights.push({ source, power });
  };
  scene.add(new AmbientLight(0xf5d8b6, 0.62));
  light(-.93, 2.45, 1.2, 17, 12);
  light(.68, 2.3, -3.14, 22, 13);
  light(-2.42, 2.55, -7.62, 43, 13);
  light(.87, 2.65, -12.02, 15, 9);
  light(-.60, 2.54, -17.16, 18, 10);
  light(.38, 2.26, -22.08, 17, 10);
  light(1.04, 2.17, -28.37, 15, 7);
  const sconces = buildSconces([
    { x: -1.62, z: 1.00, side: -1 }, { x: 1.62, z: -2.18, side: 1 },
    { x: 2.60, z: -6.05, side: 1 }, { x: 2.60, z: -10.38, side: 1 },
    { x: -1.58, z: -15.18, side: -1 }, { x: 1.58, z: -19.06, side: 1 },
    { x: -1.57, z: -22.83, side: -1 }, { x: 1.58, z: -28.54, side: 1 },
  ]);
  scene.add(sconces.group);
  const techRoom = buildTechRoom(stone, reference, chamber);
  scene.add(techRoom.room);
  const tombRoom = buildTombRoom(stone, tombBackdrop, tombLid);
  scene.add(tombRoom.room);
  const experienceRoom = buildExperienceRoom(experienceBackdrop, { floor, side, ceiling, trim: stoneTrim });
  scene.add(experienceRoom.room);
  const certificationRoom = buildCertificationRoom({ floor, side, ceiling, trim: stoneTrim });
  certificationRoom.lighting.visible = false;
  scene.add(certificationRoom.room);
  const contactRoom = buildContactRoom({ floor, side, ceiling, trim: stoneTrim });
  contactRoom.room.visible = false;
  contactRoom.lighting.visible = false;
  scene.add(contactRoom.room);

  let lastRendered = -1;
  let disposed = false;
  function loadRoomArt(path: string, setArt: (texture: Texture) => void) {
    void loader.loadAsync(path).then((artwork) => {
      if (disposed) {
        artwork.dispose();
        return;
      }
      artwork.colorSpace = SRGBColorSpace;
      artwork.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      textures.push(artwork);
      setArt(artwork);
    }, () => {});
  }
  const requestedGalleryArt = new Set<string>();
  const requestedContactArt = new Set<string>();
  let bufferWidth = 0;
  let bufferHeight = 0;

  function resize(width: number, height: number) {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.35, 1750 / Math.max(width, height));
    if (width !== bufferWidth || height !== bufferHeight || pixelRatio !== renderer.getPixelRatio()) {
      renderer.setDrawingBufferSize(width, height, pixelRatio);
      bufferWidth = width;
      bufferHeight = height;
    }
    const focusX = camera.aspect < .8 ? -.38 : -.12;
    wallProjection.measure(width, height, focusX - inscriptionX, camera.fov);
    projectProjection.measure(width, height, 0, camera.fov);
    const distance = experienceWallDistance(camera.aspect, camera.fov);
    const viewHeight = 2 * distance * Math.tan(camera.fov * Math.PI / 360);
    const viewWidth = viewHeight * camera.aspect;
    const compact = camera.aspect < 1.17;
    const shortLandscape = !compact && height < 500;
    experienceOpening.width = Math.min(shortLandscape ? 4.98 : 4.65, viewWidth * (compact ? .815 : .755));
    experienceOpening.height = compact || shortLandscape ? 2.40 : 2.27;
    experience.style.setProperty("--inscription-width", `${experienceOpening.width * height / viewHeight}px`);
    experience.style.setProperty("--inscription-height", `${experienceOpening.height * height / viewHeight}px`);
    experienceProjection.measure(width, height, 0, camera.fov);
    experienceRoom.resize(compact, viewWidth);
    const mobileGallery = window.matchMedia(certificationMobileMedia).matches;
    const galleryArt = mobileGallery ? certificationMobileArt : certificationGalleryArt;
    certificationRoom.setMobile(mobileGallery);
    if (!requestedGalleryArt.has(galleryArt)) {
      requestedGalleryArt.add(galleryArt);
      loadRoomArt(galleryArt, (artwork) => certificationRoom.setArt(artwork, mobileGallery));
    }
    const galleryView = certificationView(camera.aspect, camera.fov);
    const galleryScale = height / galleryView.viewHeight;
    galleryOpening.width = galleryView.compact ? Math.min(5.2, width * .88 / galleryScale) : gallery.width;
    galleryOpening.height = galleryView.compact ? (mobileGallery ? 3.17 : 3.56) : gallery.height;
    galleryOpening.centerY = galleryView.compact ? experienceWall.baseY + gallery.height * (mobileGallery ? .453 : .443) : galleryCenterY;
    certifications.style.setProperty("--gallery-width", `${galleryOpening.width * galleryScale}px`);
    certifications.style.setProperty("--gallery-height", `${galleryOpening.height * galleryScale}px`);
    galleryProjection.measure(width, height, 0, camera.fov);
    const exitScale = height / (2 * contactDistance(camera.aspect, camera.fov) * Math.tan(camera.fov * Math.PI / 360));
    const portraitExit = window.matchMedia(contactPortraitMedia).matches;
    const wideExit = window.matchMedia(contactWideMedia).matches;
    const exitArt = portraitExit ? contactPortraitArtwork : contactArtwork;
    contactOpening.width = wideExit ? contactExit.width : Math.min(contactExit.width, width * 1.015 / exitScale);
    contactRoom.setFraming(portraitExit, contactOpening.width);
    if (!requestedContactArt.has(exitArt)) {
      requestedContactArt.add(exitArt);
      loadRoomArt(exitArt, (artwork) => contactRoom.setArt(artwork, portraitExit));
    }
    contact.style.setProperty("--exit-width", `${contactOpening.width * exitScale}px`);
    contact.style.setProperty("--exit-height", `${contactExit.height * exitScale}px`);
    contactProjection.measure(width, height, 0, camera.fov);
    contactRoom.setPortraitLighting(width <= 700 && width <= height);
    lastRendered = -1;
  }

  function render(scroll: number, timestamp?: number) {
    const table = Math.max(0, Math.min(techEnd, scroll) - 3);
    const station = Math.floor(table);
    const scan = station + smooth((table - station - .16) / .68);
    const progress = scroll > techEnd ? scroll : scroll > 3 ? 3 + scan : scroll > .88 && scroll < 1.19 ? .88 : scroll;
    const moved = progress !== lastRendered;
    if (!moved && timestamp === undefined) return;
    lastRendered = progress;
    if (timestamp !== undefined) {
      const t = (timestamp / 1000) % 1024;
      sconces.flicker(t);
      lights.forEach(({ source, power }, i) => {
        source.intensity = power * (1 + Math.sin(t * 9.3 + i * 2.1) * .055 + Math.sin(t * 14 + i) * .035);
      });
      if (techRoom.room.visible) techRoom.flicker(t);
      if (tombRoom.room.visible) tombRoom.flicker(t);
      if (experienceRoom.lighting.visible) experienceRoom.flicker(t);
      if (certificationRoom.lighting.visible) certificationRoom.flicker(t);
      if (contactRoom.lighting.visible) contactRoom.flicker(t);
    }
    if (!moved) {
      renderer.render(scene, camera);
      return;
    }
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
    if (progress > 2 && progress <= techEnd) {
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
    const projectArrival = unit(progress - techEnd);
    const projectStops = Math.max(0, Math.min(projectEnd, progress) - techEnd - 1);
    const experienceProgress = unit(progress - projectEnd);
    const certificationProgress = unit(progress - experienceEnd);
    const contactProgress = unit(progress - certificationEnd);
    if (progress > techEnd) {
      const pose = positionProjectCamera(camera, projectArrival, projectStops);
      tombRoom.pose(pose.base, pose.open, pose.nextOpen);
      techRoom.illuminate(techGroups.length - 1, 1 - smooth(projectArrival / .18));
    }
    if (experienceProgress > 0) positionExperienceCamera(camera, experienceProgress);
    if (certificationProgress > 0) positionCertificationCamera(camera, certificationProgress);
    if (contactProgress > 0) positionContactCamera(camera, contactProgress);
    techRoom.room.visible = progress >= 2.10 && projectArrival < .51;
    tombRoom.room.visible = projectArrival >= .52 && experienceProgress < .55;
    experienceRoom.lighting.visible = progress >= techEnd + .42 && certificationProgress < .68;
    certificationRoom.room.visible = experienceProgress >= .62;
    certificationRoom.lighting.visible = certificationProgress >= .14 && contactProgress < .78;
    contactRoom.room.visible = certificationProgress >= .25;
    contactRoom.lighting.visible = contactProgress >= .16;
    if (progress <= 2) techRoom.illuminate(0, 0);
    renderer.render(scene, camera);
    wallProjection.render(camera, camera.position.z < doorwayZ - 1.04 && camera.position.z > secondDoorwayZ);
    const { index, inspecting } = getProjectStop(projectStops);
    projectProjection.render(camera, projectArrival >= tombRevealProgress && experienceProgress < .025 && inspecting,
      tombRoomCenter.z - tombOffset(index));
    experienceProjection.render(camera, experienceProgress >= experienceReveal && certificationProgress < .36);
    galleryProjection.render(camera, certificationProgress >= certificationReveal && contactProgress < .40);
    contactProjection.render(camera, contactProgress >= contactReveal);
  }

  function dispose() {
    disposed = true;
    for (const shape of geometry) shape.dispose();
    for (const surface of materials) surface.dispose();
    for (const texture of textures) texture.dispose();
    techRoom.dispose();
    tombRoom.dispose();
    experienceRoom.dispose();
    certificationRoom.dispose();
    contactRoom.dispose();
    sconces.dispose();
    renderer.dispose();
  }

  return { resize, render, dispose };
}
