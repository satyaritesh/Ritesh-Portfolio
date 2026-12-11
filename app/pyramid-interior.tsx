"use client";

import type { MotionValue } from "framer-motion";
import { useEffect, useRef, type RefObject } from "react";
import type { buildPyramidInterior } from "./pyramid-interior-renderer";

type InteriorRenderer = NonNullable<Awaited<ReturnType<typeof buildPyramidInterior>>>;

export function PyramidInterior({ enabled, animate, progress, onReady, aboutLayout, projectLayout, experienceLayout, certificationLayout, contactLayout }: {
  enabled: boolean;
  animate: boolean;
  progress: MotionValue<number>;
  onReady: (ready: boolean) => void;
  aboutLayout: RefObject<HTMLDivElement | null>;
  projectLayout: RefObject<HTMLDivElement | null>;
  experienceLayout: RefObject<HTMLDivElement | null>;
  certificationLayout: RefObject<HTMLDivElement | null>;
  contactLayout: RefObject<HTMLDivElement | null>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const animation = useRef(animate);
  const wake = useRef<(() => void) | null>(null);

  useEffect(() => {
    animation.current = animate;
    wake.current?.();
  }, [animate]);

  useEffect(() => {
    const target = canvas.current;
    const carving = aboutLayout.current;
    const project = projectLayout.current;
    const experience = experienceLayout.current;
    const certifications = certificationLayout.current;
    const contact = contactLayout.current;
    if (!enabled || !target || !carving || !project || !experience || !certifications || !contact) return;

    let active = true;
    let contextLost = false;
    let frame = 0;
    let renderer: InteriorRenderer | null = null;

    const invalidate = () => {
      if (frame || !renderer || contextLost || document.hidden) return;
      frame = requestAnimationFrame((time) => {
        frame = 0;
        renderer?.render(progress.get(), animation.current ? time : undefined);
        if (animation.current) invalidate();
      });
    };
    wake.current = invalidate;
    document.addEventListener("visibilitychange", invalidate);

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

    async function prepare(element: HTMLCanvasElement, wall: HTMLElement, panel: HTMLElement, relief: HTMLElement, gallery: HTMLElement, exit: HTMLElement) {
      try {
        const { buildPyramidInterior } = await import("./pyramid-interior-renderer");
        if (!active) return;
        const result = await buildPyramidInterior(element, wall, panel, relief, gallery, exit);
        if (!active) {
          result?.dispose();
          return;
        }
        if (!result) return;
        renderer = result;
        watcher.observe(element);
        watcher.observe(exit);
        resize();
        renderer.render(progress.get());
        onReady(!contextLost);
      } catch {
        if (active) onReady(false);
      }
    }
    void prepare(target, carving, project, experience, certifications, contact);

    return () => {
      active = false;
      wake.current = null;
      document.removeEventListener("visibilitychange", invalidate);
      watcher.disconnect();
      unsubscribe();
      cancelAnimationFrame(frame);
      target.removeEventListener("webglcontextlost", loseContext);
      target.removeEventListener("webglcontextrestored", restoreContext);
      renderer?.dispose();
      carving.style.removeProperty("--wall-projection");
      carving.style.removeProperty("--wall-visibility");
      project.style.removeProperty("--wall-projection");
      project.style.removeProperty("--wall-visibility");
      experience.style.removeProperty("--wall-projection");
      experience.style.removeProperty("--wall-visibility");
      experience.style.removeProperty("--inscription-width");
      experience.style.removeProperty("--inscription-height");
      certifications.style.removeProperty("--wall-projection");
      certifications.style.removeProperty("--wall-visibility");
      certifications.style.removeProperty("--gallery-width");
      certifications.style.removeProperty("--gallery-height");
      contact.style.removeProperty("--wall-projection");
      contact.style.removeProperty("--wall-visibility");
      contact.style.removeProperty("--exit-width");
      contact.style.removeProperty("--exit-height");
      contact.style.removeProperty("--exit-narrow-width");
      onReady(false);
    };
  }, [aboutLayout, certificationLayout, contactLayout, enabled, experienceLayout, onReady, progress, projectLayout]);

  return <canvas ref={canvas} className="pyramid-interior absolute inset-0 size-full" aria-hidden="true" />;
}
