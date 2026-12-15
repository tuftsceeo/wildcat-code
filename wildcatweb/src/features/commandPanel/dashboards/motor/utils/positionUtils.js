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

/**
 * Angle as the dial shows it: a multiple of 45 from -135 to 180
 *
 * @param {number} degrees - Any angle
 * @returns {number} Signed angle
 */
export const toSignedPosition = (degrees) => {
    const snapped = Math.round((Number(degrees) || 0) / POSITION_STEP) * POSITION_STEP;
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
