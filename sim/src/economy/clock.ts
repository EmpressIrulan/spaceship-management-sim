export const STEPS_PER_SECOND = 20;
export const STEP_SECONDS = 1 / STEPS_PER_SECOND;

export function toSteps(seconds: number): number {
  return Math.ceil(seconds * STEPS_PER_SECOND - 1e-9);
}
