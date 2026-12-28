import { useId } from "react";
import { frames } from "./fieldbook";

export function FieldArt({ index, label }: { index: number; label?: string }) {
  const [x, y, w, h, path] = frames[index];
  const id = useId();
  return (
    <svg
      className="nature-art"
      viewBox={[x, y, w, h].join(" ")}
      aria-label={label}
      aria-hidden={!label}
      role={label ? "img" : undefined}
    >
      <clipPath id={id}>
        <path d={path} />
      </clipPath>
      <image href="/fieldbook.webp" width="1254" height="1254" clipPath={`url(#${id})`} />
    </svg>
  );
}

export function HabitatArt({ slug }: { slug: string }) {
  return <FieldArt index={slug === "mountain" ? 0 : slug === "varanasi" ? 3 : 1} />;
}
