"use client";
import { useEffect, useId, useRef, useState, type RefObject } from "react";

const BEZEL = 16;
const STRENGTH = 34;

/**
 * Bends the map at the rim of a glass element, as thick glass does. Only Chromium can apply an SVG filter
 * to what lies behind an element. Other browsers keep the plain blurred glass.
 */
export function Lens({ of }: { of: RefObject<HTMLElement | null> }) {
  const id = `lens-${useId().replace(/[^a-z0-9]/gi, "")}`;
  const [map, setMap] = useState<{ width: number; height: number; image: string } | null>(null);
  const last = useRef("");
  useEffect(() => {
    const element = of.current;
    const calm = window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
    if (!element || calm || !("userAgentData" in navigator)) return;
    const observer = new ResizeObserver(() => {
      const [width, height] = [element.offsetWidth, element.offsetHeight];
      if (!width || !height || last.current === `${width}x${height}`) return;
      last.current = `${width}x${height}`;
      const image = drawBend(width, height, Math.min(Number.parseFloat(getComputedStyle(element).borderRadius) || 0, width / 2, height / 2));
      if (image) setMap({ width, height, image });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [of]);
  useEffect(() => {
    if (map) of.current?.style.setProperty("--lens", `url(#${id})`);
  }, [map, of, id]);
  if (!map) return null;
  return (
    <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
      <filter id={id} x="0" y="0" width={map.width} height={map.height} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage href={map.image} x="0" y="0" width={map.width} height={map.height} preserveAspectRatio="none" result="bend" />
        <feDisplacementMap in="SourceGraphic" in2="bend" scale={STRENGTH} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

/** Red and green say how far each pixel looks sideways: nothing in the middle, most at the rim. */
function drawBend(width: number, height: number, radius: number): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const picture = context.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Distance to the rounded rectangle's edge, and the direction towards it.
      const px = x + 0.5 - width / 2;
      const py = y + 0.5 - height / 2;
      const qx = Math.abs(px) - (width / 2 - radius);
      const qy = Math.abs(py) - (height / 2 - radius);
      const corner = qx > 0 && qy > 0;
      const length = Math.hypot(qx, qy) || 1;
      const depth = radius - (corner ? length : Math.max(qx, qy));
      const nx = (corner ? qx / length : qx > qy ? 1 : 0) * Math.sign(px);
      const ny = (corner ? qy / length : qx > qy ? 0 : 1) * Math.sign(py);
      const bend = depth < BEZEL ? (1 - Math.max(0, depth) / BEZEL) ** 2 : 0;
      picture.data.set([128 - nx * bend * 127, 128 - ny * bend * 127, 128, 255], (y * width + x) * 4);
    }
  }
  context.putImageData(picture, 0, 0);
  return canvas.toDataURL();
}
