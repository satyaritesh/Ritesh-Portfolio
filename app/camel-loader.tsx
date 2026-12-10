"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";

const strideDuration = 1.3;
const stanceFraction = 0.65;
const walkingSpeed = 33;
const strideReach = walkingSpeed * strideDuration * stanceFraction / 2;
const ground = 117;
const camelWidth = 271;
const camelHeight = 128;

function drawLeg(
  context: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  time: number,
  phaseOffset: number,
  hind: boolean,
  far: boolean,
) {
  const phase = (time / strideDuration + 1 - phaseOffset) % 1;
  const swing = Math.max(0, (phase - stanceFraction) / (1 - stanceFraction));
  const planted = phase < stanceFraction;
  const advance = planted ? 1 - 2 * phase / stanceFraction : -Math.cos(swing * Math.PI);
  const lift = Math.sin(swing * Math.PI);
  const footX = hipX + advance * strideReach + (hind ? -3 : 1);
  const footY = ground - (far ? 2 : 0) - lift * (hind ? 12 : 16);
  const upperX = hipX + (hind ? 9 : -4) + advance * 3;
  const upperY = hipY + (hind ? 19 : 15);
  const jointX = upperX * .50 + footX * .50 - (hind ? 9 : 3) - lift * 9;
  const jointY = hipY + (footY - hipY) * (hind ? .59 : .57);
  const rootWidth = hind ? 9 : 6.7;

  context.fillStyle = far ? "#805537" : hind ? "#c28b55" : "#d7a46a";
  context.beginPath();
  context.moveTo(hipX - rootWidth, hipY - 6);
  context.quadraticCurveTo(upperX - 7, upperY - 4, jointX - 3.4, jointY);
  context.lineTo(footX - 2.2, footY - 4);
  context.quadraticCurveTo(footX - 3, footY, footX - .5, footY);
  context.lineTo(footX + 5.5, footY);
  context.quadraticCurveTo(footX + 7.5, footY - 1, footX + 4, footY - 4);
  context.quadraticCurveTo(footX + 2, footY - 8, jointX + 3, jointY);
  context.quadraticCurveTo(upperX + 5, upperY + 4, hipX + rootWidth, hipY - 6);
  context.closePath();
  context.fill();

  if (!far) {
    context.strokeStyle = "#f2bf803b";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(jointX + 1.6, jointY + 1);
    context.quadraticCurveTo(footX + 1, footY - 11, footX + 2.5, footY - 4);
    context.stroke();
  }
}

function WalkingCamel({ still }: { still: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;

    const torso = new Path2D("M33 51 C35 43 45 41 52 37 C58 34 59 21 70 20 C79 19 84 28 90 34 C97 42 106 43 115 45 C125 49 126 60 119 68 C111 75 101 76 91 75 C79 74 74 68 63 69 C55 70 51 75 43 72 C33 69 30 61 33 51 Z");
    const neck = new Path2D("M111 48 C119 46 124 40 128 31 C133 21 136 14 144 12 L150 12 Q150 7 154 7 Q157 8 155 12 C157 13 160 16 164 17 L171 19 Q175 20 173 23 L170 26 L160 26 C154 23 148 25 145 31 C139 41 138 52 132 61 Q125 71 115 72 C104 68 103 55 111 48 Z");
    const backLight = new Path2D("M37 50 C44 43 52 44 59 36 C64 29 64 23 71 22 C82 22 83 35 95 41 C80 34 80 27 71 27 C66 26 66 34 61 39 C56 45 46 45 37 50 Z");
    const chestShade = new Path2D("M108 69 C115 64 119 60 122 53 C126 46 132 39 137 32 C132 47 131 55 125 65 C122 70 116 72 108 69 Z");
    const coat = context.createLinearGradient(42, 14, 44, 78);
    coat.addColorStop(0, "#f1c68c");
    coat.addColorStop(.48, "#d7a66c");
    coat.addColorStop(1, "#9b6039");
    const started = performance.now();
    let frame = 0;

    function draw(now: number) {
      if (!context) return;
      const time = still ? .28 : ((now - started) / 1000) % 2.42;
      const walk = time * Math.PI * 2 / strideDuration;
      const bodyY = Math.sin(walk * 2 - .6) * 1.1;

      context.setTransform(2, 0, 0, 2, 0, 0);
      context.clearRect(0, 0, camelWidth, camelHeight);
      context.translate(still ? 50 : 13 + time * walkingSpeed, 0);
      context.globalAlpha = still ? 1 : Math.min(1, .48 + time * 4, (2.42 - time) * 4.5);
      context.fillStyle = "#bf874b30";
      context.beginPath();
      context.ellipse(84, 118, 62, 2.7, 0, 0, Math.PI * 2);
      context.fill();

      // The forefoot follows the hindfoot on each side in a pace-like walk.
      drawLeg(context, 51, 60 + bodyY, time, .5, true, true);
      drawLeg(context, 114, 61 + bodyY, time, .61, false, true);
      drawLeg(context, 43, 60 + bodyY, time, 0, true, false);
      drawLeg(context, 111, 61 + bodyY, time, .11, false, false);
      context.translate(0, bodyY);
      context.lineCap = "round";
      const tailX = 27 + 3.7 * Math.sin(walk - .7);
      context.strokeStyle = "#ba8656";
      context.lineWidth = 2.5;
      context.beginPath();
      context.moveTo(35, 48);
      context.bezierCurveTo(29, 52, tailX + 4, 66, tailX, 74);
      context.stroke();
      context.strokeStyle = "#895839";
      context.lineWidth = 3.1;
      context.beginPath();
      context.moveTo(tailX, 73);
      context.lineTo(tailX - 1.5, 78);
      context.stroke();

      context.fillStyle = coat;
      context.fill(torso);
      context.fillStyle = "#ffddb081";
      context.fill(backLight);
      context.strokeStyle = "#b57b48a1";
      context.lineWidth = .85;
      for (let strand = 0; strand < 12; strand++) {
        const x = 54 + strand * 2.8;
        const y = 36 + Math.abs(6 - strand) * 1.22;
        context.beginPath();
        context.moveTo(x, y);
        context.quadraticCurveTo(x + 1.8, y + 2.8, x + 2.6, y + 4.4);
        context.stroke();
      }

      context.translate(113, 60);
      context.rotate(Math.sin(walk - .38) * .038);
      context.translate(-113, -60);
      context.fillStyle = coat;
      context.fill(neck);
      context.fillStyle = "#89512d51";
      context.fill(chestShade);
      context.fillStyle = "#45301f";
      context.beginPath();
      context.ellipse(155.5, 17.1, 1.55, .85, -.08, 0, Math.PI * 2);
      context.ellipse(168.8, 20.6, 1.05, .65, .2, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "#75492eac";
      context.lineWidth = .8;
      context.beginPath();
      context.moveTo(164, 24);
      context.quadraticCurveTo(168, 23, 171, 23.4);
      context.stroke();

      if (!still) frame = requestAnimationFrame(draw);
    }

    draw(started);
    return () => cancelAnimationFrame(frame);
  }, [still]);

  return <canvas ref={canvas} className="camel-canvas" width={camelWidth * 2} height={camelHeight * 2} aria-hidden="true" />;
}

export function CamelLoader({ loading, still }: { loading: boolean; still: boolean }) {
  return (
    <AnimatePresence>
      {loading && (
        <motion.div className="camel-loader fixed inset-0 grid place-items-center" exit={{ opacity: 0 }}
          transition={{ duration: still ? 0 : 0.7, ease: [0.25, 0.6, 0.35, 1] }}>
          <div className="loader-content grid justify-items-center">
            <div className="camel-scene"><WalkingCamel still={still} /></div>
            <div className="loading-track" aria-hidden="true"><span /></div>
            <p className="micro-label" role="status">Loading the desert</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
