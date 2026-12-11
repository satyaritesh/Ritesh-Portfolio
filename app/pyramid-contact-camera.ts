import { MathUtils, type PerspectiveCamera } from "three";
import { certificationGallery } from "./certifications";
import { contactDistance, contactExit } from "./contact";
import { experienceWall } from "./experience";

const ease = MathUtils.smoothstep;

export function positionContactCamera(camera: PerspectiveCamera, progress: number) {
  const unframe = ease(progress, .02, .34);
  const lookForward = ease(progress, .21, .48);
  const walk = ease(progress, .40, 1);
  const distance = contactDistance(camera.aspect, camera.fov);
  const focus = ease(walk, .24, .95);
  const eyeY = experienceWall.baseY + 1.59;
  const pitch = Math.atan2(experienceWall.baseY + contactExit.height * .48 - eyeY, distance);
  const backStep = Math.sin(unframe * 8 * Math.PI) * Math.sin(unframe * Math.PI);
  const forwardStep = Math.sin(walk * 12 * Math.PI) * Math.sin(walk * Math.PI);

  camera.position.set(
    camera.position.x * (1 - unframe) + Math.sin(walk * 6 * Math.PI) * Math.sin(walk * Math.PI) * .035,
    eyeY + .024 * (backStep + forwardStep),
    MathUtils.lerp(certificationGallery.z, contactExit.z + distance, walk),
  );
  camera.rotation.set(
    camera.rotation.x * (1 - lookForward) + pitch * focus,
    Math.PI / 2 * (1 - lookForward),
    .004 * (backStep + forwardStep),
    "YXZ",
  );
}
