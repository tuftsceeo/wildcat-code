/**
 * @file paperToSlots.js
 * @description Turns paper-mode board steps (see ../model.js) into wildcatweb
 * slot objects that generatePythonCode understands.
 */
import {
    DEVICE_TYPES,
    isMotorType,
} from "../../features/bluetooth/context/BLEContext";
import { incompleteIndexes, isIncomplete } from "../model";

/** Motor speeds for the speed cards; a motor step with no speed card is medium */
export const SPEEDS = { fast: 1000, medium: 660, slow: 330 };
export const DEFAULT_SPEED = "medium";

/**
 * Sign per port so "forward" drives a robot forward when motors face each other
 * on opposite sides. ASSUMPTION: A/C/E are on the negative side and B/D/F on
 * the positive side. Hardware must confirm which side is negative.
 */
export const SIDE_SIGN = { A: -1, C: -1, E: -1, B: 1, D: 1, F: 1 };

/** Colour sensor value the generator uses for "no colour" */
export const NO_COLOR_VALUE = "unknown";

const PORTS = ["A", "B", "C", "D", "E", "F"];
const FALLBACK_PORT = "A";

const deviceTypeOf = (state) => state && (state.deviceType ?? state.type);

/** Connected motor ports, in port order */
export const motorPorts = (portStates) =>
    PORTS.filter((p) => isMotorType(deviceTypeOf(portStates?.[p])));

/** First port with the given device type, or port A */
export const sensorPort = (portStates, deviceType) =>
    PORTS.find((p) => deviceTypeOf(portStates?.[p]) === deviceType) ||
    FALLBACK_PORT;

/** Motor ports to use; port A when none is connected */
const usableMotorPorts = (portStates) => {
    const ports = motorPorts(portStates);
    return ports.length > 0 ? ports : [FALLBACK_PORT];
};

/**
 * One board step to one slot
 *
 * @param {Object} step - A non-null paper step
 * @param {Object} portStates - Port states from BLEContext
 * @returns {Object|null} Slot, or null for an unknown step
 */
export const stepToSlot = (step, portStates) => {
    if (isIncomplete(step)) return null;
    switch (step.kind) {
        case "motor": {
            const s = SPEEDS[step.speed] || SPEEDS[DEFAULT_SPEED];
            const dir = step.direction === "backward" ? -1 : 1;
            return {
                type: "action",
                subtype: "motor",
                configuration: usableMotorPorts(portStates).map((port) => ({
                    port,
                    speed: dir * s * SIDE_SIGN[port],
                })),
            };
        }
        case "stop":
            return {
                type: "action",
                subtype: "motorStop",
                configuration: usableMotorPorts(portStates).map((port) => ({
                    port,
                    stop: true,
                })),
            };
        case "time":
            return {
                type: "input",
                subtype: "time",
                configuration: { seconds: step.seconds },
            };
        case "color":
            return {
                type: "input",
                subtype: "color",
                configuration: {
                    port: sensorPort(portStates, DEVICE_TYPES.COLOR_SENSOR),
                    color: step.color === "no-color" ? NO_COLOR_VALUE : step.color,
                },
            };
        case "button":
            return {
                type: "input",
                subtype: "button",
                configuration: {
                    port: sensorPort(portStates, DEVICE_TYPES.FORCE_SENSOR),
                    waitCondition: step.button === "not-pressed" ? "released" : "pressed",
                },
            };
        default:
            return null;
    }
};

/**
 * Board steps to slots. Empty steps are skipped.
 *
 * @param {Array} steps - Board steps
 * @param {Object} portStates - Port states from BLEContext
 * @returns {{slots: Object[], stepIndexBySlot: number[]}} Slots, and the board
 *   step index for each slot index
 */
export const paperToSlots = (steps, portStates) => {
    const slots = [];
    const stepIndexBySlot = [];
    (steps || []).forEach((step, i) => {
        if (!step) return;
        const slot = stepToSlot(step, portStates);
        if (!slot) return;
        slots.push(slot);
        stepIndexBySlot.push(i);
    });
    return { slots, stepIndexBySlot };
};

/**
 * Whether the board can run: no step is incomplete (spec 6b). Go checks this
 * and makes the incomplete spots breathe instead of running.
 *
 * @returns {{ok:boolean, incomplete:number[]}}
 */
export const runCheck = (steps) => {
    const incomplete = incompleteIndexes(steps);
    return { ok: incomplete.length === 0, incomplete };
};

export default paperToSlots;
