"use client";

import type { MotionValue } from "framer-motion";
import { useEffect, useRef, type RefObject } from "react";
import type { buildPyramidInterior } from "./pyramid-interior-renderer";

type InteriorRenderer = NonNullable<Awaited<ReturnType<typeof buildPyramidInterior>>>;

export function PyramidInterior({ enabled, progress, onReady, aboutLayout }: {
  enabled: boolean;
  progress: MotionValue<number>;
  onReady: (ready: boolean) => void;
  aboutLayout: RefObject<HTMLDivElement | null>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    const carving = aboutLayout.current;
    if (!enabled || !target || !carving) return;

    let active = true;
    let contextLost = false;
    let frame = 0;
    let renderer: InteriorRenderer | null = null;

    const invalidate = () => {
      if (frame || !renderer || contextLost) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        renderer?.render(progress.get());
      });
    };

    const resize = () => {
      const bounds = target.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      renderer?.resize(bounds.width, bounds.height);
      invalidate();
    };
    const watcher = new ResizeObserver(resize);
    const unsubscribe = progress.on("change", invalidate);
    const loseContext = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      cancelAnimationFrame(frame);
      frame = 0;
      onReady(false);
    };
    const restoreContext = () => {
      contextLost = false;
      if (!renderer) return;
      resize();
      onReady(true);
    };
    target.addEventListener("webglcontextlost", loseContext);
    target.addEventListener("webglcontextrestored", restoreContext);

    async function prepare(element: HTMLCanvasElement, wall: HTMLElement) {
      try {
        const { buildPyramidInterior } = await import("./pyramid-interior-renderer");
        if (!active) return;
        const result = await buildPyramidInterior(element, wall);
        if (!active) {
          result?.dispose();
          return;
        }
        if (!result) return;
        renderer = result;
        watcher.observe(element);
        resize();
        renderer.render(progress.get());
        onReady(!contextLost);
      } catch {
        if (active) onReady(false);
      }
    }
    void prepare(target, carving);

    return () => {
      active = false;
      watcher.disconnect();
      unsubscribe();
      cancelAnimationFrame(frame);
      target.removeEventListener("webglcontextlost", loseContext);
      target.removeEventListener("webglcontextrestored", restoreContext);
      renderer?.dispose();
      carving.style.removeProperty("--wall-projection");
      carving.style.removeProperty("--wall-visibility");
      onReady(false);
    };
  }, [aboutLayout, enabled, onReady, progress]);

  return <canvas ref={canvas} className="pyramid-interior absolute inset-0 size-full" aria-hidden="true" />;
}
