/**
 * A demo just handed over by the site (`adoptDemoHandoff`) on the address of one game: if the free plan keeps that
 * game closed, the first thing the child sees is its galaxy, not the «closed» window. Lives for this page load only.
 */
let arrived = false;

export const markDemoArrival = (): void => {
  arrived = true;
};

/** Whether a demo was just begun on this load (asked for at render — React may render twice — so forgotten apart). */
export const demoArrived = (): boolean => arrived;

export const forgetDemoArrival = (): void => {
  arrived = false;
};
