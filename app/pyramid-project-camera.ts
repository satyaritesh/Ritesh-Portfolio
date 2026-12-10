import { MathUtils, type PerspectiveCamera } from "three";
import { projects, tombFrameOpening, tombOffset, tombRevealProgress, tombRoomCenter, tombWallX } from "./projects";
import { stationOffset, techGroups, techRoomCenter, techTableX, techTableY } from "./tech-stack";

const halfTurn = Math.PI / 2;
const ease = MathUtils.smoothstep;

export function positionProjectCamera(camera: PerspectiveCamera, arrival: number, stops: number) {
  const narrow = camera.aspect < .8;
  const horizontalSpan = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
  const distance = camera.aspect <= 1.2 ? 2.95 : 2.77;
  const readingX = Math.max(tombWallX + distance, tombFrameOpening.planeX + tombFrameOpening.width / (horizontalSpan * .91));
  const chamberApproachX = Math.max(readingX, -6.15);
  const lastTech = stationOffset(techGroups.length - 1);
  if (arrival < 1) {
    const tableX = narrow ? 6.06 : 6.73;
    const tableY = narrow ? 2.55 : 2.36;
    const tablePitch = Math.atan2(tableY - techTableY - .11, techTableX - tableX);
    const raise = ease(arrival, 0, .17);
    const center = ease(arrival, 0, .18);
    const back = ease(arrival, .038, .32);
    const faceHall = ease(arrival, .28, .43);
    const walk = ease(arrival, .42, .61);
    const faceTombs = ease(arrival, .60, .72);
    const enter = ease(arrival, .69, .846);
    const sidestep = ease(arrival, .78, .92);
    const inspect = ease(arrival, .858, 1);
    const bob = Math.sin((back * 7 + walk * 6 + enter * 7) * Math.PI)
      * (Math.sin(back * Math.PI) + Math.sin(walk * Math.PI) + Math.sin(enter * Math.PI)) * .024;
    camera.position.set(
      tableX * (1 - back) + chamberApproachX * enter + (readingX - chamberApproachX) * inspect,
      1.59 + (tableY - 1.59) * (1 - raise) - inspect * .07 + bob,
      techRoomCenter.z + lastTech * (1 - center) + (tombRoomCenter.z - techRoomCenter.z) * walk - tombOffset(0) * sidestep,
    );
    camera.rotation.set(-tablePitch * (1 - raise) - .024 * raise + inspect * .024,
      -halfTurn * (1 - faceHall) + halfTurn * faceTombs, .007 * bob, "YXZ");
    return { base: 0, open: ease(arrival, .84, tombRevealProgress), nextOpen: 0 };
  }

  const base = Math.min(projects.length - 1, Math.floor(stops));
  const fraction = stops - base;
  const retreat = ease(fraction, .06, .24) * (1 - ease(fraction, .73, .99));
  const slide = ease(fraction, .20, .79);
  camera.position.set(
    readingX + retreat * 2.05,
    1.52 + .09 * retreat,
    tombRoomCenter.z - tombOffset(base + slide),
  );
  camera.rotation.set(-.026 * retreat, halfTurn - .06 * Math.sin(Math.PI * slide), 0, "YXZ");
  return { base, open: 1 - ease(fraction, .13, .37), nextOpen: ease(fraction, .61, .91) };
}
