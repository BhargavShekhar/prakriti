export function Sprite({ index }: { index: number }) {
  return <span aria-hidden className="gg-sprite"
    style={{ backgroundPosition: (index % 3) * 50 + "% " + Math.floor(index / 3) * 50 + "%" }} />;
}
