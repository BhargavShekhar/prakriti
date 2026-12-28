// Include the position so consecutive signals for the same buoy are announced separately.
export function signalCue(sequence: number[], position: number) {
  return `Signal ${position + 1} of ${sequence.length}. Buoy ${sequence[position] + 1}.`;
}

// Pipe exits use one bit per compass direction, clockwise from north.
export function turn(mask: number) {
  return ((mask << 1) & 15) | (mask >> 3);
}
export function flow(board: number[]) {
  const wet = new Set<number>();
  let i = 3, inlet = 8;
  while (board[i] & inlet && !wet.has(i)) {
    wet.add(i);
    const exit = board[i] ^ inlet;
    if (i === 5 && exit === 2) return { wet, connected: true };
    if ((i % 3 === 2 && exit === 2) || (i % 3 === 0 && exit === 8)) break;
    i += exit === 1 ? -3 : exit === 2 ? 1 : exit === 4 ? 3 : -1;
    inlet = exit > 2 ? exit >> 2 : exit << 2;
  }
  return { wet, connected: false };
}

export function pipeBoard(stage: number) {
  // Top/bottom detours, then an S bend. Scramble rotations, never the shape.
  const plan = stage === 1 ? [6,10,12,9,5,3,3,5,9] :
    stage === 4 ? [5,3,9,12,5,6,3,10,9] : [6,12,5,9,5,6,10,3,9];
  return plan.map((mask, i) => (stage + i) % 3 ? turn(mask) : turn(turn(mask)));
}

export const stepsBetween = (a: number, b: number, width: number) =>
  Math.abs(a % width - b % width) + Math.abs(Math.floor(a / width) - Math.floor(b / width));

export function channel(stage: number) {
  if (stage === 3) return { nets: [6, 8, 11, 12], moves: 6 };
  if (stage === 5) return { nets: [3, 6, 8, 11], moves: 8 };
  return { nets: [1, 6, 8, 13, 14], moves: 8 };
}
