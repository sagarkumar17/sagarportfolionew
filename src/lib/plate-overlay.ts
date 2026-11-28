/**
 * Map object-fit:cover + object-position into the rendered image rectangle
 * inside a stage box. Marker overlays must use this rect so image % anchors
 * stay on buildings after crop.
 */

export type CoverRect = {
  width: number;
  height: number;
  left: number;
  top: number;
};

export const PLATE_NATIVE = { width: 1024, height: 576 } as const;

/** Default object-position — show city + keep Sagar/Whisky in frame. */
export const PLATE_OBJECT_POSITION = { x: 42, y: 70 } as const;

export function computeCoverRect(
  boxW: number,
  boxH: number,
  imgW: number,
  imgH: number,
  posX = PLATE_OBJECT_POSITION.x,
  posY = PLATE_OBJECT_POSITION.y,
): CoverRect {
  if (boxW <= 0 || boxH <= 0 || imgW <= 0 || imgH <= 0) {
    return { width: boxW, height: boxH, left: 0, top: 0 };
  }

  const boxAspect = boxW / boxH;
  const imgAspect = imgW / imgH;

  let width: number;
  let height: number;
  if (imgAspect > boxAspect) {
    // Image wider than box → crop left/right
    height = boxH;
    width = boxH * imgAspect;
  } else {
    // Image taller than box → crop top/bottom
    width = boxW;
    height = boxW / imgAspect;
  }

  const left = (boxW - width) * (posX / 100);
  const top = (boxH - height) * (posY / 100);
  return { width, height, left, top };
}
