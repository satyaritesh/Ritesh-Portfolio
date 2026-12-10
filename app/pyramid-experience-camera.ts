import { MathUtils, type PerspectiveCamera } from "three";
import { experienceStairs, experienceWall, experienceWallDistance } from "./experience";
import { tombRoomCenter } from "./projects";

const ease = MathUtils.smoothstep;
const halfTurn = Math.PI / 2;

export function positionExperienceCamera(camera: PerspectiveCamera, progress: number) {
  const { x, y, z } = camera.position;
  const back = ease(progress, .025, .36);
  const align = ease(progress, .045, .245);
  const faceHall = ease(progress, .31, .475);
  const toStairs = ease(progress, .43, .54);
  const climb = ease(progress, .535, .744);
  const landing = ease(progress, .735, .853);
  const turn = ease(progress, .805, .985);
  const { startZ, count, tread, rise } = experienceStairs;
  const topZ = startZ - count * tread;
  const step = climb * count;
  const stepIndex = Math.floor(step);
  const stepPhase = step - stepIndex;
  const floor = rise * (stepIndex + ease(stepPhase, 0, .71));
  const climbBob = Math.sin(stepPhase * Math.PI) * Math.sin(climb * Math.PI) * .042;
  const backwardBob = Math.sin(back * 8 * Math.PI) * Math.sin(back * Math.PI) * .023;
  const hallBob = Math.sin((toStairs * 3 + landing * 5) * Math.PI)
    * (Math.sin(toStairs * Math.PI) + Math.sin(landing * Math.PI)) * .022;
  const distance = experienceWallDistance(camera.aspect, camera.fov);
  const eyeHeight = 1.59 + experienceWall.baseY;
  const lookAtY = experienceWall.baseY + experienceWall.height * .492;

  camera.position.set(
    x * (1 - back) + (experienceWall.x - distance) * turn,
    y + (1.59 - y) * back + floor + backwardBob + climbBob + hallBob,
    z + (tombRoomCenter.z - z) * align
      + (startZ - tombRoomCenter.z) * toStairs
      + (topZ - startZ) * climb + (experienceWall.z - topZ) * landing,
  );
  camera.rotation.set(
    -.027 * back * (1 - climb) + Math.atan2(lookAtY - eyeHeight, distance) * turn,
    halfTurn * (1 - faceHall - turn),
    (backwardBob + hallBob) * .18,
    "YXZ",
  );
}
