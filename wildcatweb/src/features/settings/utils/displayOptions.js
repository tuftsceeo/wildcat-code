/**
 * @file displayOptions.js
 * @description What text and numbers students see on each step. Less is the
 * default: students with developing reading or math skills, or limited
 * executive functioning, see pictures first, and a teacher turns words and
 * numbers on. Hidden text stays in screen-reader labels.
 *
 * Every change and every loaded value goes through normalizeDisplayOptions.
 */

/** Position step: how the angle is shown */
export const POSITION_ANGLE_MODES = ["hidden", "fraction", "degrees"];

/** Position step: how far one dial step turns */
export const POSITION_DIAL_STEPS = ["quarter", "eighth"];

export const DEFAULT_DISPLAY_OPTIONS = {
    position: {
        angle: "hidden",
        steps: "quarter",
        statusText: false, // "Turn the dial" and "No change"
        leaveOut: false, // ✕ to leave a motor out of the step
    },
};

const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
const flag = (value, fallback) => (typeof value === "boolean" ? value : fallback);

/**
 * Fill in missing values and drop unknown ones
 *
 * @param {Object} options - Raw options (for example from localStorage)
 * @returns {Object} Valid display options
 */
export const normalizeDisplayOptions = (options) => {
    const source = options && typeof options === "object" ? options : {};
    const position = source.position && typeof source.position === "object" ? source.position : {};
    const defaults = DEFAULT_DISPLAY_OPTIONS.position;

    return {
        position: {
            angle: pick(position.angle, POSITION_ANGLE_MODES, defaults.angle),
            steps: pick(position.steps, POSITION_DIAL_STEPS, defaults.steps),
            statusText: flag(position.statusText, defaults.statusText),
            leaveOut: flag(position.leaveOut, defaults.leaveOut),
        },
    };
};

/**
 * Change one value in one group
 *
 * @param {Object} options - Current options
 * @param {string} group - Group key, e.g. "position"
 * @param {string} key - Option key, e.g. "angle"
 * @param {*} value - New value (ignored if not valid)
 * @returns {Object} New options
 */
export const setDisplayOption = (options, group, key, value) => {
    const current = normalizeDisplayOptions(options);
    if (!current[group] || !(key in current[group])) return current;
    return normalizeDisplayOptions({ ...current, [group]: { ...current[group], [key]: value } });
};
