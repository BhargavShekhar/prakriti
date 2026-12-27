import { useEffect, useRef } from "react";

// Moving crests and reflected light travel independently of the banks.
// Draw only the water overlay at CSS resolution to keep mobile cost bounded.
export function Water({ overhead = false, rain = false }: { overhead?: boolean; rain?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const scene = canvas.parentElement!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const rings: { x: number; y: number; born: number }[] = [];
    function splash(e: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      if (!reduced.matches && (overhead || y > .38)) rings.push({ x, y, born: performance.now() });
    }
    let frame = 0;
    let last = 0;
    function draw(now: number) {
      if (!reduced.matches) frame = requestAnimationFrame(draw);
      if (now - last < 33 && last) return;
      last = now;
      const w = canvas.width, h = canvas.height;
      const t = now / 1000;
      ctx!.clearRect(0, 0, w, h);
      const horizon = overhead ? 0 : .38;
      for (let i = 0; i < Math.min(440, w * h / 930); i++) {
        const depth = (i * .61803 + t * .022) % 1;
        const y = h * (horizon + depth * (1 - horizon));
        const phase = t * (1.6 + (i % 3) * .35) + i * 22.4;
        const x = w * ((i * .34771 + t * .012) % 1) + 8 * Math.sin(phase);
        const length = (5 + (i % 13)) * (overhead ? 1.5 : .4 + depth * 1.75);
        const light = (1 + Math.sin(phase)) / 2;
        ctx!.globalAlpha = light * (i % 7 ? .29 : .82);
        ctx!.lineWidth = i % 4 ? 1 : 1.7;
        ctx!.strokeStyle = i % 3 === 0 ? "#066c7d" : i % 7 === 0 ? "#fffbd4" : "#b1fff4";
        ctx!.beginPath();
        ctx!.moveTo(x, y);
        ctx!.quadraticCurveTo(x + length * .5, y + Math.sin(phase) * 4, x + length * light, y + 1);
        ctx!.stroke();
      }
      if (rain) {
        ctx!.globalAlpha = .45;
        ctx!.strokeStyle = "#efffff";
        ctx!.beginPath();
        for (let i = 0; i < 80; i++) {
          const x = (i * 71 + t * 80) % w;
          const y = (i * 137 + t * (370 + i)) % h;
          ctx!.moveTo(x, y);
          ctx!.lineTo(x + 2, y + 10);
        }
        ctx!.stroke();
      }
      while (rings.length && now - rings[0].born > 730) rings.shift();
      for (const ring of rings) {
        // A pointer event can occur just after the current frame timestamp.
        const p = Math.max(0, now - ring.born) / 730;
        ctx!.strokeStyle = "#efffff";
        ctx!.globalAlpha = 1 - p;
        ctx!.lineWidth = 2 - p;
        const x = ring.x * w, y = ring.y * h;
        for (const radius of [32, 53]) {
          ctx!.beginPath();
          ctx!.ellipse(x, y, radius * p, radius * p * (overhead ? .8 : .34), 0, 0, Math.PI * 2);
          ctx!.stroke();
        }
        for (let i = -3; i <= 3 && p < .65; i++) {
          ctx!.beginPath();
          ctx!.arc(x + i * 19 * p, y - (140 + Math.cos(i * 4) * 34) * p + 242 * p * p, 2, 0, Math.PI * 2);
          ctx!.stroke();
        }
      }
      ctx!.globalAlpha = 1;
    }
    function restart() {
      cancelAnimationFrame(frame);
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      last = 0;
      draw(performance.now());
    }
    const observer = new ResizeObserver(restart);
    observer.observe(canvas);
    reduced.addEventListener("change", restart);
    scene.addEventListener("pointerdown", splash);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", restart);
      scene.removeEventListener("pointerdown", splash);
    };
  }, [overhead, rain]);
  return <canvas className={overhead ? "gg-water gg-channel" : "gg-water"} ref={ref} aria-hidden />;
}
