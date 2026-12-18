/**
 * @file positionUtils.js
 * @description Motor position steps (#38). A step saves, for each motor it
 * moves, an angle measured from the motor's 0 mark: [{port, position}].
 * Angles are multiples of 45 from -135 to 180 (positive is clockwise).
 */

import { toConfigArray } from "../../../../../common/utils/actionSubtypes";

/** Dial steps snap to this many degrees */
export const POSITION_STEP = 45;

/** Speed for position moves (degrees per second): the "medium" speed */
export const POSITION_SPEED = 660;

/** Degrees per dial step for the "Dial steps" display option */
export const DIAL_STEP_DEGREES = { quarter: 90, eighth: 45 };

/**
 * Angle as the dial shows it: a multiple of the step (45 by default) from
 * -180 to 180, with -180 shown as 180
 *
 * @param {number} degrees - Any angle
 * @param {number} [step=POSITION_STEP] - Snap to this many degrees (45 or 90)
 * @returns {number} Signed angle
 */
export const toSignedPosition = (degrees, step = POSITION_STEP) => {
    const snapped = Math.round((Number(degrees) || 0) / step) * step;
    const wrapped = ((snapped % 360) + 360) % 360;
    return wrapped > 180 ? wrapped - 360 : wrapped;
};

/**
 * Angle to send to the hub. The hub reads absolute positions from -180 to
 * 179, so 180 is sent as -180 (the same spot).
 *
 * @param {number} position - Saved angle
 * @returns {number} Angle for motor.run_to_absolute_position
 */
export const toSpikePosition = (position) => {
    const signed = toSignedPosition(position);
    return signed === 180 ? -180 : signed;
};

/**
 * Text for an angle, e.g. "+90°", "−45°", "0°"
 *
 * @param {number} position - Saved angle
 * @returns {string} Angle text
 */
export const formatPosition = (position) => {
    const signed = toSignedPosition(position);
    if (signed > 0) return `+${signed}°`;
    if (signed < 0) return `−${-signed}°`;
    return "0°";
};

const FRACTIONS = { 45: "⅛", 90: "¼", 135: "⅜", 180: "½" };

/**
 * An angle as a fraction of a turn and a direction, e.g. -90 gives
 * {fraction: "¼", direction: "ccw"}. 0 gives {fraction: "0", direction: null}.
 *
 * @param {number} position - Saved angle
 * @returns {{fraction: string, direction: "cw"|"ccw"|null}} Fraction parts
 */
export const positionFraction = (position) => {
    const signed = toSignedPosition(position);
    if (signed === 0) return { fraction: "0", direction: null };
    return { fraction: FRACTIONS[Math.abs(signed)], direction: signed > 0 ? "cw" : "ccw" };
};

/**
 * Where a motor was sent by the latest Position step before this one
 *
 * @param {Array} slotData - All steps
 * @param {number} slotIndex - This step's index
 * @param {string} port - Motor port
 * @returns {number|null} Angle, or null when no earlier step moves that motor
 */
export const priorPosition = (slotData, slotIndex, port) => {
    for (let i = (slotIndex ?? 0) - 1; i >= 0; i -= 1) {
        const slot = slotData?.[i];
        if (slot?.type === "action" && slot.subtype === "position") {
            const entry = toConfigArray(slot.configuration).find((config) => config.port === port);
            if (entry && typeof entry.position === "number") return toSignedPosition(entry.position);
        }
    }
    return null;
};
