export function worryChange(before: number, after: number) {
  return after - before;
}

export function sitLine(planned: number, sat: number, before: number, after: number) {
  return `Sat ${sat} of ${planned}. Worry change ${worryChange(before, after)}.`;
}

export function changeTone(before: number, after: number) {
  const change = worryChange(before, after);
  if (change < 0) return "change-down";
  if (change > 0) return "change-up";
  return "change-flat";
}
