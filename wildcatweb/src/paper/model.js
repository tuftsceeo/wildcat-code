/**
 * @file model.js
 * @description Shared data shapes for paper mode (the Orbit planning board).
 * Every paper module reads and writes steps in this shape. Steps are turned
 * into wildcatweb slotData only when the program runs (see run/paperToSlots.js).
 */

/** The board always has six step slots, like the paper board */
export const STEP_COUNT = 6;

/** Card types, in tray order. Each can be hidden and given a picture level. */
export const CARD_TYPES = ["direction", "speed", "color", "button", "time"];

/** Glyph names per card type, as named in assets.js */
export const DIRECTIONS = ["forward", "backward", "stop-motor"];
export const SPEEDS = ["fast", "medium", "slow"];
export const COLORS = ["red", "yellow", "blue", "purple", "green", "pink", "black", "white", "no-color"];
export const BUTTONS = ["press", "not-pressed"];

/** Timer range (handoff 5.10) */
export const TIMER_MIN = 1;
export const TIMER_MAX = 99;
export const TIMER_DEFAULT = 3;

/** Picture levels; only paper and paper-color have artwork */
export const LEVELS = ["photo", "aac", "paper", "paper-color", "app"];
export const AVAILABLE_LEVELS = ["paper", "paper-color"];

/**
 * Step kinds. A step is null (empty) or one of:
 *   { kind: "motor",  direction: "forward" | "backward", speed: "fast" | "medium" | "slow" | null }
 *   { kind: "stop" }                                   (the stop-motor glyph)
 *   { kind: "time",   seconds: 1..99 }
 *   { kind: "color",  color: one of COLORS | null }
 *   { kind: "button", button: "press" | "not-pressed" | null }
 * A null colour/button is a sensor card with an empty value spot; it only
 * happens with Component icons on, and the step is incomplete (spec 6b).
 */
export const STEP_KINDS = ["motor", "stop", "time", "color", "button"];

/** @returns {Array<null>} An empty board */
export const emptySteps = (count = STEP_COUNT) => Array(count).fill(null);

/**
 * Fit steps to the app's step count: extra steps are dropped, missing ones are empty.
 * @param {Array} steps
 * @param {number} count
 * @returns {Array} Steps of length count (the same array when it already fits)
 */
export const fitSteps = (steps, count) =>
    steps.length === count ? steps : Array.from({ length: count }, (_, i) => steps[i] || null);

/**
 * The step a tray tile makes when dropped on an empty slot
 *
 * @param {string} cardType - One of CARD_TYPES
 * @param {string} value - Glyph name
 * @returns {Object|null} New step, or null if the tile can't start a step (speed)
 */
export const stepFromTile = (cardType, value) => {
    switch (cardType) {
        case "direction":
            return value === "stop-motor"
                ? { kind: "stop" }
                : { kind: "motor", direction: value, speed: null };
        case "time":
            return { kind: "time", seconds: TIMER_DEFAULT };
        case "color":
            return { kind: "color", color: value };
        case "button":
            return { kind: "button", button: value };
        default:
            return null;
    }
};

/** Card types that are VALUE cards (half size); the rest are THING cards (spec 2) */
export const VALUE_CARD_TYPES = ["speed", "color", "button"];
export const isValueCard = (cardType) => VALUE_CARD_TYPES.includes(cardType);

/** @returns {boolean} A sensor step whose value spot is empty (spec 6b) */
export const isIncomplete = (step) =>
    !!step &&
    ((step.kind === "color" && !step.color) || (step.kind === "button" && !step.button));

/** @returns {number[]} Indexes of incomplete steps */
export const incompleteIndexes = (steps) =>
    (steps || []).reduce((acc, step, i) => (isIncomplete(step) ? [...acc, i] : acc), []);

/**
 * Whether a step has a value spot (spec 3)
 *
 * @param {Object|null} step
 * @param {Object} [opts] - { componentIcons, hidden }
 * @returns {boolean}
 */
export const hasValueSpot = (step, opts = {}) => {
    if (!step) return false;
    switch (step.kind) {
        case "motor":
            return !(opts.hidden && opts.hidden.speed);
        case "time":
            return true;
        case "color":
        case "button":
            return !!opts.componentIcons;
        default:
            return false;
    }
};

/**
 * The value card sitting in a step, as a tray-like source, or null
 *
 * @returns {{cardType:string, value:string}|null}
 */
export const valueOf = (step) => {
    if (!step) return null;
    if (step.kind === "motor" && step.speed) return { cardType: "speed", value: step.speed };
    if (step.kind === "color" && step.color) return { cardType: "color", value: step.color };
    if (step.kind === "button" && step.button) return { cardType: "button", value: step.button };
    return null;
};
