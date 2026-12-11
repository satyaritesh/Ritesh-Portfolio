import { MathUtils, type PerspectiveCamera } from "three";
import { certificationGallery, certificationView } from "./certifications";
import { experienceWall } from "./experience";

const ease = MathUtils.smoothstep;

function footfall(distance: number, steps: number) {
  return Math.sin(distance * steps * 2 * Math.PI) * Math.sin(distance * Math.PI);
}

export function positionCertificationCamera(camera: PerspectiveCamera, progress: number) {
  const retreat = ease(progress, .03, .31);
  const faceHall = ease(progress, .20, .39);
  const walk = ease(progress, .35, .65);
  const faceLeft = ease(progress, .62, .80);
  const enter = ease(progress, .764, 1);
  const inspect = ease(progress, .81, 1);
  const gallery = certificationGallery;
  const { distance } = certificationView(camera.aspect, camera.fov);
  const eyeY = experienceWall.baseY + 1.59;
  const pitch = Math.atan2(experienceWall.baseY + gallery.height * .46 - eyeY, distance);
  const gait = footfall(retreat, 3) + footfall(walk, 5) + footfall(enter, 4);

  camera.position.set(
    camera.position.x * (1 - retreat) + (gallery.x + distance) * enter,
    eyeY + .023 * gait,
    MathUtils.lerp(experienceWall.z, gallery.z, walk),
  );
  camera.rotation.set(
    camera.rotation.x * (1 - faceHall) - .018 * Math.sin(walk * Math.PI) + pitch * inspect,
    Math.PI / 2 * (-1 + faceHall + faceLeft),
    .004 * gait,
    "YXZ",
  );
}
