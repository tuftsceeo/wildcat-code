/**
 * @file runPhase.js
 * @description What the running step is doing, for its sign on the board
 * (run-state option A): a sensor step waits for the child, every other
 * step (motor, stop, timer) plays.
 */

/** @typedef {"playing"|"waiting"} RunPhase */

/** Tag text on the running step, by phase */
export const RUN_TAG = {
    playing: "PLAYING",
    waiting: "YOUR TURN",
};

/** Words added to the running step's screen-reader label, by phase */
export const RUN_SPOKEN = {
    playing: "playing",
    waiting: "your turn",
};

/**
 * @param {Object|null|undefined} step - Board step (see model.js)
 * @returns {RunPhase|null} The phase of this step while it runs, or null for no step
 */
export const runPhaseFor = (step) => {
    if (!step) return null;
    return step.kind === "color" || step.kind === "button" ? "waiting" : "playing";
};
