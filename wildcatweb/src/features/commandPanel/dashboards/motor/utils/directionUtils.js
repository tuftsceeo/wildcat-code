/**
 * @file directionUtils.js
 * @description Clockwise and Counterclockwise steps (#36). The step type sets
 * the direction; students pick only the speed.
 *
 * Sign convention: Clockwise saves the same sign as a right-side ("clockwise")
 * bar on the Speed dashboard, and Counterclockwise the sign of a left-side bar.
 * The Speed dashboard saves negative speeds for its right-side bars, so
 * Clockwise is negative here.
 */

import { SPEED_CONSTANTS, validateSpeed } from "./motorSpeedUtils";

/** Speed levels, slowest first */
export const DIRECTION_LEVELS = ["slow", "medium", "fast"];

/** Speed (without sign) for each level */
export const LEVEL_SPEEDS = {
    slow: SPEED_CONSTANTS.SLOW_THRESHOLD,
    medium: SPEED_CONSTANTS.MEDIUM_THRESHOLD,
    fast: SPEED_CONSTANTS.MAX_SPEED,
};

/**
 * Sign saved for a direction subtype
 *
 * @param {string} subtype - "cw" or "ccw"
 * @returns {number} -1 for clockwise, 1 for counterclockwise
 */
export const directionSign = (subtype) => (subtype === "cw" ? -1 : 1);

/**
 * Saved speed for a direction and level
 *
 * @param {string} subtype - "cw" or "ccw"
 * @param {string} level - "slow", "medium" or "fast"
 * @returns {number} Signed speed
 */
export const directionSpeed = (subtype, level) => directionSign(subtype) * LEVEL_SPEEDS[level];

/**
 * Speed level of a saved speed
 *
 * @param {number} speed - Saved speed
 * @returns {string|null} "slow", "medium", "fast", or null when 0 or missing
 */
export const speedLevel = (speed) => {
    const abs = Math.abs(validateSpeed(speed));
    if (abs === 0) return null;
    if (abs <= SPEED_CONSTANTS.SLOW_THRESHOLD) return "slow";
    if (abs <= SPEED_CONSTANTS.MEDIUM_THRESHOLD) return "medium";
    return "fast";
};

/**
 * Speed to send to the motor for a direction step. The subtype decides the
 * sign, whatever sign was stored.
 *
 * @param {string} subtype - "cw" or "ccw"
 * @param {number} speed - Saved speed
 * @returns {number} Signed speed
 */
export const directionRunSpeed = (subtype, speed) => directionSign(subtype) * Math.abs(validateSpeed(speed));

/**
 * Speed for a picture of the motor turning (positive spins clockwise on screen)
 *
 * @param {string} subtype - "cw" or "ccw"
 * @param {number} speed - Saved speed
 * @returns {number} Speed whose sign matches the direction on screen
 */
export const directionPictureSpeed = (subtype, speed) =>
    (subtype === "cw" ? 1 : -1) * Math.abs(validateSpeed(speed));
