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

  return <div className="mx-auto w-full max-w-[520px] text-center text-white">
    <canvas ref={canvas} width={1200} height={675} role="img" aria-label={caption}
      className="block w-full h-auto border-4 border-ink shadow-toon" />
    <div className="share">
      <button type="button" className="download" onClick={download}>Save PNG</button>
      <button type="button" className="link" onClick={copy}>Copy post</button>
    </div>
    <p role="status" className="mt-2 min-h-6 break-words">{status}</p>
  </div>;
}
