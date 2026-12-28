import { RiStarFill, RiSparklingFill } from "@remixicon/react";

export function Brand() {
  return (
    <span className="brand">
      <img src="/sprout.svg" alt="" width="40" height="40" />
      Prakriti
    </span>
  );
}

export function Celebration() {
  return (
    <div className="celebrate" aria-hidden>
      <img src="/sprout.svg" alt="" width="76" height="76" />
      {Array.from({ length: 10 }, (_, i) => {
        const Icon = i % 2 ? RiStarFill : RiSparklingFill;
        return (
          <span key={i} style={{ transform: "rotate(" + i * 36 + "deg)" }}>
            <Icon size={i % 2 ? 14 : 19} />
          </span>
        );
      })}
    </div>
  );
}
