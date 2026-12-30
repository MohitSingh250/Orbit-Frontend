/** A point on a round dial with its middle at 0,0. 0 degrees is at the top, and it goes round like a clock. */
export const pointAt = (radius, angle) => {
  const turn = ((angle - 90) * Math.PI) / 180;
  return [radius * Math.cos(turn), radius * Math.sin(turn)].map((n) => Math.round(n * 100) / 100);
};

/** The path of a round line from one angle to another. */
export const arcOf = (radius, from, to) => `M${pointAt(radius, from)}A${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${pointAt(radius, to)}`;
