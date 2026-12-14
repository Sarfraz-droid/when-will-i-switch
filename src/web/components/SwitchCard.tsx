import { drawForecast } from "./drawForecast";
import { useLayoutEffect, useRef, useState } from "react";
import { CURRENCIES, type Verdict } from "../../shared/types";

export function SwitchCard({ verdict: v }: { verdict: Verdict }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState("");
  const salary = CURRENCIES[v.currency].format(v.packageLikely);
  const caption = `When Will I Switch? My ${v.demo ? "demo " : ""}prediction is ${v.switchDate} at around ${salary}.`;

  // Render the preview at export resolution so the PNG uses the same artwork.
  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    drawForecast(ctx, v, salary);
  }, [v, salary]);

  function download() {
    const link = document.createElement("a");
    link.download = "when-will-i-switch.png";
    link.href = canvas.current!.toDataURL();
    link.click();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(caption);
      setStatus("Post copied.");
    } catch {
      setStatus(caption);
    }
  }

  return <div className="mx-auto max-w-[520px] text-center text-white">
    <canvas ref={canvas} width={1200} height={675} role="img" aria-label={caption}
      className="block w-full shadow-lg" />
    <div className="mt-4 flex items-center justify-center gap-5">
      <button className="download text-ink" onClick={download}>Save PNG ↓</button>
      <button className="font-bold underline underline-offset-4" onClick={copy}>Copy post</button>
    </div>
    <p role="status" className="mt-2">{status}</p>
  </div>;
}
