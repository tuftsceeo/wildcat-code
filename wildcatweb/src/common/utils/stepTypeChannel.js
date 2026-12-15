/**
 * @file stepTypeChannel.js
 * @description A small link between the Command Panel, which owns the
 * ACTION / SENSE choice, and the Code Track, whose empty step mirrors those
 * two buttons. The panel publishes its state; the Code Track reads it and can
 * ask the panel to choose a type. Requests go through the panel's own handler,
 * so mission rules still apply.
 */

let state = { type: null, available: false };
const stateListeners = new Set();
const requestListeners = new Set();

/**
 * The Command Panel's current choice
 *
 * @returns {{type: (string|null), available: boolean}} type is "action",
 * "input" or null; available is false when the ACTION / SENSE buttons are not
 * offered (not editing, or a mission hides or locks them)
 */
export const getStepTypeState = () => state;

/**
 * Publish the Command Panel's choice (called by the Command Panel)
 *
 * @param {{type: (string|null), available: boolean}} next - New state
 */
export const publishStepTypeState = (next) => {
    if (next.type === state.type && next.available === state.available) return;
    state = { type: next.type, available: next.available };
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
