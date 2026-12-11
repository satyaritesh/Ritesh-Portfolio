import { Matrix4, Vector4, type PerspectiveCamera } from "three";

export function mountWallProjection(
  element: HTMLElement,
  wallDepth: number,
  centerAlongWall: number,
  opening?: { width: number; height: number; centerY: number; rightSign?: 1 | -1 },
  axis: "x" | "z" = "x",
) {
  const viewProjection = new Matrix4();
  const origin = new Vector4();
  const right = new Vector4();
  const down = new Vector4();
  let width = 0;
  let height = 0;
  let left = 0;
  let top = 0;
  let panelWidth = 0;
  let panelHeight = 0;
  let horizontalScale = 0;
  let verticalScale = 0;
  const facesForward = axis === "z";
  const rightSign = opening?.rightSign ?? (facesForward ? 1 : -1);

  function measure(viewWidth: number, viewHeight: number, focusDistance: number, fieldOfView: number) {
    width = viewWidth;
    height = viewHeight;
    left = element.offsetLeft;
    top = element.offsetTop;
    panelWidth = element.offsetWidth;
    panelHeight = element.offsetHeight;
    const viewSpan = 2 * focusDistance * Math.tan(fieldOfView * Math.PI / 360);
    const wallScale = Math.min(viewSpan / height, 7.65 / panelWidth);
    horizontalScale = opening ? opening.width / panelWidth : wallScale;
    verticalScale = opening ? opening.height / panelHeight : wallScale;
  }

  function render(camera: PerspectiveCamera, inChamber: boolean, center = centerAlongWall) {
    viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const start = center - rightSign * panelWidth * horizontalScale / 2;
    const across = rightSign * horizontalScale;
    origin.set(
      facesForward ? start : wallDepth,
      opening ? opening.centerY + opening.height / 2 : 1.585 + (height / 2 - top) * verticalScale,
      facesForward ? wallDepth : start,
      1,
    ).applyMatrix4(viewProjection);
    right.set(facesForward ? across : 0, 0, facesForward ? 0 : across, 0).applyMatrix4(viewProjection);
    down.set(0, -verticalScale, 0, 0).applyMatrix4(viewProjection);

    // Ignore the projection when all four corners lie outside the same side of the view.
    const maxCorner = (value: number, across: number, below: number) =>
      value + Math.max(0, across * panelWidth) + Math.max(0, below * panelHeight);
    const inView = inChamber && width > 0
      && maxCorner(origin.x + origin.w, right.x + right.w, down.x + down.w) > 0
      && maxCorner(origin.w - origin.x, right.w - right.x, down.w - down.x) > 0
      && maxCorner(origin.y + origin.w, right.y + right.w, down.y + down.w) > 0
      && maxCorner(origin.w - origin.y, right.w - right.y, down.w - down.y) > 0
      && maxCorner(origin.w, right.w, down.w) > .045;
    element.style.setProperty("--wall-visibility", inView ? "visible" : "hidden");
    if (!inView) return;

    // Map local CSS pixels to the wall in clip space, then to viewport pixels.
    // The final row preserves perspective as the wall rotates into and out of view.
    const column = ({ x, y, w }: Vector4) => [
      width / 2 * x + (width / 2 - left) * w,
      -height / 2 * y + (height / 2 - top) * w,
      0,
      w,
    ];
    element.style.setProperty("--wall-projection",
      `matrix3d(${[...column(right), ...column(down), 0, 0, 1, 0, ...column(origin)].join(",")})`);
  }

  return { measure, render };
}
