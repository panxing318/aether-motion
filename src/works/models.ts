// Educational primitives. Positive observations in the tail model represent losses.
export function tailMean(losses: number[], fraction = 0.025) {
  if (!losses.length || !(fraction > 0 && fraction <= 1))
    throw new RangeError('Expected losses and a tail fraction in (0, 1]');
  const tail = [...losses].sort((a, b) => b - a).slice(0, Math.ceil(losses.length * fraction));
  return tail.reduce((a, b) => a + b, 0) / tail.length;
}
export function garch(shocks: number[], omega = 0.025, alpha = 0.12, beta = 0.84) {
  let variance = omega / (1 - alpha - beta);
  return shocks.map((s) => (variance = omega + alpha * s * s + beta * variance));
}
export function forward(prior: number[], transition: number[][], likelihood: number[]) {
  const mass = likelihood.map((v, j) => v * prior.reduce((sum, p, i) => sum + p * transition[i][j], 0));
  const total = mass.reduce((a, b) => a + b, 0);
  if (!(total > 0)) throw new RangeError('No supported state');
  return mass.map((p) => p / total);
}
export const hawkes = (time: number, events: number[], base: number, gain: number, decay: number) =>
  events.reduce((rate, x) => (x < time ? rate + gain * Math.exp(-decay * (time - x)) : rate), base);
export function normalUpdate(mean: number, variance: number, observation: number, noise: number) {
  const gain = variance / (variance + noise);
  return { mean: mean + gain * (observation - mean), variance: (1 - gain) * variance };
}
export function kalman(observations: number[], process: number, noise: number) {
  let state = { mean: 0, variance: 1 };
  return observations.map((z) => {
    state = normalUpdate(state.mean, state.variance + process, z, noise);
    return state.mean;
  });
}
export const impact = (signal: number, noise: number, slope: number) => slope * (signal + noise);
export const imbalance = (bidChange: number, askChange: number) => bidChange - askChange;
export const reservation = (mid: number, inventory: number, risk: number, volatility: number, left: number) =>
  mid - inventory * risk * volatility ** 2 * left;
export const remaining = (fraction: number, k: number) =>
  Math.abs(k) < 1e-7 ? 1 - fraction : Math.sinh(k * (1 - fraction)) / Math.sinh(k);
