/** `count` stars as [x, y, radius], spread evenly but without a pattern. `x` and `y` go from 0 to 1, and are the same every time. */
export const scatter = (count) => Array.from({ length: count }, (_, i) => [((i + 1) * 0.754877) % 1, ((i + 1) * 0.569840) % 1, i % 5 ? 0.7 : 1.1]);
