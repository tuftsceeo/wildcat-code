/**
 * @file actionSubtypes.js
 * @description Shared facts about the action step types, so code that checks
 * for "a step that drives motors" covers every motor step, not only Speed.
 */

/** Action subtypes whose configuration lists motor ports */
export const MOTOR_ACTION_SUBTYPES = ["motor", "cw", "ccw", "motorStop", "position"];

/**
 * Whether a step drives motors (Speed, Clockwise, Counterclockwise, Stop, Position)
 *
 * @param {string} type - Step type
 * @param {string} subtype - Step subtype
 * @returns {boolean} True for a motor step
 */
export const isMotorAction = (type, subtype) =>
    type === "action" && MOTOR_ACTION_SUBTYPES.includes(subtype);

/**
 * A step's configuration as an array (steps save one object or an array)
 *
 * @param {Object|Array|null} configuration - Saved configuration
 * @returns {Array} Configurations, without empty entries
 */
export const toConfigArray = (configuration) => {
    if (!configuration) return [];
    return (Array.isArray(configuration) ? configuration : [configuration]).filter(Boolean);
};
