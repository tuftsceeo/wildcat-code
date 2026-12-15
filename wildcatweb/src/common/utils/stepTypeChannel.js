/**
 * @file stepTypeChannel.js
 * @description A small link between the Command Panel, which owns the
 * ACTION / SENSE choice, and the Code Track, whose empty step mirrors those
 * two buttons. The panel publishes its state (type, subtype and whether the
 * buttons are offered); the Code Track reads it to show the current state and can
 * ask the panel to choose a type. Requests go through the panel's own handler,
 * so mission rules still apply.
 */

const EMPTY = { type: null, subtype: null, subtypeName: null, available: false };
const KEYS = Object.keys(EMPTY);
let state = EMPTY;
const stateListeners = new Set();
const requestListeners = new Set();

/**
 * The Command Panel's current choice
 *
 * @returns {{type: (string|null), subtype: (string|null), subtypeName: (string|null), available: boolean}}
 * type is "action", "input" or null; subtype is the chosen step (e.g.
 * "button") and subtypeName its name (e.g. "Button"), or null; available is
 * false when the ACTION / SENSE buttons are not offered (not editing, or a
 * mission hides or locks them)
 */
export const getStepTypeState = () => state;

/**
 * Publish the Command Panel's choice (called by the Command Panel)
 *
 * @param {Object} next - New state, as getStepTypeState returns; missing
 * keys count as null (false for available)
 */
export const publishStepTypeState = (next) => {
    const full = Object.fromEntries(KEYS.map((key) => [key, next[key] ?? EMPTY[key]]));
    if (KEYS.every((key) => full[key] === state[key])) return;
    state = full;
    stateListeners.forEach((listener) => listener(state));
};

/**
 * Listen for changes to the choice
 *
 * @param {Function} listener - Called with the new state
 * @returns {Function} Stops listening
 */
export const subscribeStepTypeState = (listener) => {
    stateListeners.add(listener);
    return () => stateListeners.delete(listener);
};

/**
 * Ask the Command Panel to choose a type (called by the Code Track)
 *
 * @param {string} type - "action" or "input"
 */
export const requestStepType = (type) => {
    requestListeners.forEach((listener) => listener(type));
};

/**
 * Handle requests (called by the Command Panel)
 *
 * @param {Function} listener - Called with the requested type
 * @returns {Function} Stops handling
 */
export const onStepTypeRequest = (listener) => {
    requestListeners.add(listener);
    return () => requestListeners.delete(listener);
};
