import type { CSSProperties, ReactNode } from "react";

type StageProps = {
  /** Width of the illustration as drawn in Figma (px). */
  width: number;
  /** Height of the illustration as drawn in Figma (px). */
  height: number;
  /** Smallest scale allowed before the stage starts cropping instead of shrinking. */
  minScale?: number;
  /** Where the stage anchors when it is cropped. */
  anchor?: "left" | "center" | "right";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * Renders Figma-sized artwork at its exact pixel size, then scales it to the
 * container width (never above 1, never below `minScale`). Anything that still
 * does not fit is cropped, like the art frames in Figma.
 *
 * Pure CSS — no measuring — so the server render already has the right size and
 * nothing jumps when the island hydrates:
 * - the wrapper is a size container whose height follows `aspect-ratio`, clamped
 *   to [minScale × height, height];
 * - the scale is `clamp(minScale, 100cqw / width, 1)`, using the
 *   `tan(atan2(a, b))` idiom to divide two lengths into a plain number.
 */
export function Stage({
  width,
  height,
  minScale = 0.62,
  anchor = "left",
  className,
  style,
  children,
}: StageProps) {
  const scale = `clamp(${minScale}, tan(atan2(100cqw, ${width}px)), 1)`;
  const origin = anchor === "center" ? "top center" : anchor === "right" ? "top right" : "top left";

  const inner: CSSProperties = {
    position: "absolute",
    top: 0,
    width,
    height,
    transformOrigin: origin,
    ...(anchor === "center"
      ? { left: "50%", transform: `translateX(-50%) scale(${scale})` }
      : anchor === "right"
        ? { right: 0, transform: `scale(${scale})` }
        : { left: 0, transform: `scale(${scale})` }),
  };

  return (
    <div
      className={className}
      style={{
        position: "relative",
        overflow: "hidden",
        width: "100%",
        containerType: "inline-size",
        aspectRatio: `${width} / ${height}`,
        minHeight: height * minScale,
        maxHeight: height,
        ...style,
      }}
    >
      <div style={inner}>{children}</div>
    </div>
  );
}
