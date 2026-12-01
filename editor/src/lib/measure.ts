// Text width in px, so pills can animate to the exact width of their next line.
// Uses a canvas in the browser (Studio / render); falls back to an estimate in node (QA).
let ctx: CanvasRenderingContext2D | null | undefined;

export const textWidth = (text: string, size: number, weight: number, family: string, tracking = 0) => {
  const estimate = text.length * size * 0.56 + tracking * text.length;
  if (typeof document === "undefined") return estimate;
  if (ctx === undefined) ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return estimate;
  ctx.font = `${weight} ${size}px ${family}`;
  return ctx.measureText(text).width + tracking * text.length;
};
