export function rng(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}
